import { loadServerlessTransitionManager } from './_stateStore.js';

interface VercelLikeRequest {
  method?: string;
}

interface VercelLikeResponse {
  status(code: number): VercelLikeResponse;
  setHeader(name: string, value: string): void;
  json(body: unknown): void;
}

export default async function handler(req: VercelLikeRequest, res: VercelLikeResponse) {
  if (req.method && req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const now = new Date();
  const { manager, persistenceMode } = await loadServerlessTransitionManager(now);
  const runtime = manager.getRuntimeContext(now);

  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=30');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  return res.status(200).json({
    serverTimestamp: now.toISOString(),
    timezone: runtime.timezone,
    saoPauloNow: runtime.saoPauloNow,
    transitionScheduledAt: runtime.transitionScheduledAt,
    baseYear: runtime.baseYear,
    displayBaseYear: runtime.displayBaseYear,
    isPostTransition: runtime.isPostTransition,
    versionId: runtime.versionId,
    persistenceMode,
    bannerPrimary: runtime.bannerPrimary,
    bannerComparative: runtime.bannerComparative,
    effectiveParameters: runtime.effectiveParameters,
    pending2027Count: runtime.pending2027Parameters.length,
    pending2027Parameters: runtime.pending2027Parameters,
    lastMonitorCheck: runtime.lastMonitorCheck,
  });
}
