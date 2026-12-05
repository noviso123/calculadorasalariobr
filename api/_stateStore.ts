import os from 'node:os';
import path from 'node:path';
import {
  MemoryStorageAdapter,
  PersistedTransitionState,
  SaoPauloDateParts,
  TransitionStateManager,
} from '../src/config/yearTransitionEngine.js';
import { createFileStorageAdapter } from '../src/config/nodeTransitionStorage.js';

export type PersistenceMode = 'persistent_kv' | 'persistent_file' | 'ephemeral_tmp';

export type ServerlessFetchLike = (
  input: string,
  init?: RequestInit
) => Promise<{
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
}>;

export interface StateStoreOptions {
  env?: Record<string, string | undefined>;
  fetchImpl?: ServerlessFetchLike;
  kvKey?: string;
}

export const DEFAULT_KV_KEY = 'calculadorasalariobr:transition_state_v1';

function resolveKvConfig(env: Record<string, string | undefined>) {
  const url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL || '';
  const token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN || '';
  if (url && token) {
    return { url: url.replace(/\/+$/, ''), token };
  }
  return null;
}

async function kvCommand(
  kv: { url: string; token: string },
  command: unknown[],
  fetchImpl: ServerlessFetchLike
): Promise<unknown> {
  const res = await fetchImpl(kv.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${kv.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
  });
  if (!res.ok) {
    throw new Error(`KV HTTP ${res.status}`);
  }
  const payload = (await res.json()) as { result?: unknown; error?: string };
  if (payload?.error) {
    throw new Error(`KV error: ${payload.error}`);
  }
  return payload?.result ?? null;
}

class PreloadedMemoryStorage extends MemoryStorageAdapter {
  constructor(initial: PersistedTransitionState | null) {
    super();
    if (initial) this.save(initial);
  }
}

export async function loadServerlessTransitionManager(
  now: Date = new Date(),
  options: StateStoreOptions = {}
): Promise<{
  manager: TransitionStateManager;
  persistenceMode: PersistenceMode;
  stateLocation: string;
}> {
  const env = options.env ?? process.env;
  const fetchImpl = options.fetchImpl ?? (globalThis.fetch as unknown as ServerlessFetchLike);
  const kv = resolveKvConfig(env);
  const kvKey = options.kvKey ?? DEFAULT_KV_KEY;

  if (kv && fetchImpl) {
    try {
      const rawResult = await kvCommand(kv, ['GET', kvKey], fetchImpl);
      const parsed =
        typeof rawResult === 'string' && rawResult.trim()
          ? (JSON.parse(rawResult) as PersistedTransitionState)
          : null;
      return {
        manager: new TransitionStateManager(new PreloadedMemoryStorage(parsed), now),
        persistenceMode: 'persistent_kv',
        stateLocation: `kv:${kvKey}`,
      };
    } catch {
      // Fallback seguro para arquivo local/tmp se KV falhar momentaneamente
    }
  }

  const configuredFile = env.TRANSITION_STATE_FILE?.trim();
  const filePath = configuredFile
    ? path.resolve(configuredFile)
    : path.join(os.tmpdir(), 'csbr-transition-state.json');

  const adapter = createFileStorageAdapter(filePath);
  return {
    manager: new TransitionStateManager(adapter, now),
    persistenceMode: configuredFile ? 'persistent_file' : 'ephemeral_tmp',
    stateLocation: filePath,
  };
}

export async function persistServerlessTransitionManager(
  manager: TransitionStateManager,
  persistenceMode: PersistenceMode,
  options: StateStoreOptions = {}
): Promise<boolean> {
  const snapshot = manager.getStateSnapshot();
  const serialized = JSON.stringify(snapshot, (_k, v) => (v === Infinity ? null : v), 2);
  const env = options.env ?? process.env;
  const fetchImpl = options.fetchImpl ?? (globalThis.fetch as unknown as ServerlessFetchLike);
  const kv = resolveKvConfig(env);
  const kvKey = options.kvKey ?? DEFAULT_KV_KEY;

  if (persistenceMode === 'persistent_kv' && kv && fetchImpl) {
    try {
      await kvCommand(kv, ['SET', kvKey, serialized], fetchImpl);
      return true;
    } catch {
      return false;
    }
  }

  const configuredFile = env.TRANSITION_STATE_FILE?.trim();
  const filePath = configuredFile
    ? path.resolve(configuredFile)
    : path.join(os.tmpdir(), 'csbr-transition-state.json');
  createFileStorageAdapter(filePath).save(snapshot);
  return true;
}

export function shouldTriggerDeployHook(params: {
  deployHookUrl?: string;
  isPostTransition: boolean;
  transitionedNow: boolean;
  saoPauloNow: SaoPauloDateParts;
  persistenceMode: PersistenceMode;
  deployHookLastTriggeredVersion?: string | null;
  targetVersionId: string;
}): { allowed: boolean; reason: string } {
  if (!params.deployHookUrl) {
    return { allowed: false, reason: 'no_deploy_hook_configured' };
  }
  if (!params.isPostTransition) {
    return { allowed: false, reason: 'pre_transition_2026' };
  }
  if (!params.transitionedNow) {
    return { allowed: false, reason: 'transition_already_activated' };
  }
  if (params.deployHookLastTriggeredVersion === params.targetVersionId) {
    return { allowed: false, reason: 'already_triggered_for_version' };
  }
  // Proteção anti-loop: sem KV/arquivo persistente entre cold starts serverless,
  // impede re-disparos diários ao longo de 2027 permitindo apenas na janela de 01/01/2027.
  if (params.persistenceMode === 'ephemeral_tmp') {
    const isExactTransitionDay =
      params.saoPauloNow.year === 2027 &&
      params.saoPauloNow.month === 1 &&
      params.saoPauloNow.day === 1;
    if (!isExactTransitionDay) {
      return { allowed: false, reason: 'ephemeral_outside_transition_day' };
    }
  }
  return { allowed: true, reason: 'eligible_for_transition_rebuild' };
}
