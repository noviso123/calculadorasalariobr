import {
  loadServerlessTransitionManager,
  persistServerlessTransitionManager,
  shouldTriggerDeployHook,
} from './_stateStore.js';
import {
  runOfficialSourcesMonitor,
  toMonitorCheckRecord,
} from '../src/services/officialSourcesMonitor.js';

interface VercelLikeRequest {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
}

interface VercelLikeResponse {
  status(code: number): VercelLikeResponse;
  setHeader(name: string, value: string): void;
  json(body: unknown): void;
}

/**
 * Endpoint agendado pelo Vercel Cron (00:01 America/Sao_Paulo = 03:01 UTC).
 * Carrega estado persistente (Vercel KV/Upstash quando configurado ou arquivo/tmp com guarda anti-loop),
 * avalia a virada de ano de forma idempotente e executa o monitor real de fontes oficiais.
 */
export default async function handler(req: VercelLikeRequest, res: VercelLikeResponse) {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) {
    return res.status(500).json({ error: 'CRON_SECRET is not configured' });
  }
  const authHeader = req.headers?.authorization;
  const bearer = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  if (bearer !== `Bearer ${cronSecret}`) {
    return res.status(401).json({ error: 'Unauthorized cron invocation' });
  }

  const now = new Date();
  const { manager, persistenceMode, stateLocation } = await loadServerlessTransitionManager(now);
  const transition = manager.evaluateTransition(now);
  const monitorReport = await runOfficialSourcesMonitor({ includeHtmlPortals: true });
  manager.recordMonitorCheck(toMonitorCheckRecord(monitorReport));

  const runtimeBeforeHook = manager.getRuntimeContext(now);
  const stateSnapshot = manager.getStateSnapshot();
  const deployHookUrl = process.env.VERCEL_DEPLOY_HOOK_URL;
  const hookDecision = shouldTriggerDeployHook({
    deployHookUrl,
    isPostTransition: runtimeBeforeHook.isPostTransition,
    transitionedNow: transition.transitionedNow,
    saoPauloNow: runtimeBeforeHook.saoPauloNow,
    persistenceMode,
    deployHookLastTriggeredVersion: stateSnapshot.deployHookLastTriggeredVersion ?? null,
    targetVersionId: runtimeBeforeHook.versionId,
  });

  let rebuildTriggered = false;
  if (hookDecision.allowed && deployHookUrl) {
    try {
      const hookRes = await fetch(deployHookUrl, { method: 'POST' });
      rebuildTriggered = hookRes.ok;
      if (rebuildTriggered) {
        manager.markDeployHookTriggered(runtimeBeforeHook.versionId, now);
      }
    } catch {
      rebuildTriggered = false;
    }
  }

  const statePersisted = await persistServerlessTransitionManager(manager, persistenceMode);
  const runtime = manager.getRuntimeContext(now);
  res.setHeader('Cache-Control', 'no-store');

  return res.status(200).json({
    ok: true,
    executedAt: now.toISOString(),
    timezone: runtime.timezone,
    saoPauloNow: runtime.saoPauloNow,
    persistenceMode,
    stateLocation,
    statePersisted,
    transition,
    rebuildTriggered,
    deployHookGuardReason: hookDecision.reason,
    monitorSummary: {
      success: monitorReport.success,
      sourcesChecked: monitorReport.sourcesChecked,
      sourcesFailed: monitorReport.sourcesFailed,
      bcbIndicators: monitorReport.bcbIndicators,
      errors: monitorReport.errors,
    },
    pending2027Count: runtime.pending2027Parameters.length,
    versionId: runtime.versionId,
  });
}
