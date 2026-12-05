import fs from 'node:fs';
import path from 'node:path';
import { PersistedTransitionState, TransitionStorageAdapter } from './yearTransitionEngine.js';

/**
 * Adaptador de persistência em disco para ambientes Node.js (testes, scripts CLI e servidor).
 * Isolado deste módulo para manter `yearTransitionEngine.ts` 100% compatível com o bundle do navegador.
 */
export function createFileStorageAdapter(filePath: string): TransitionStorageAdapter {
  const resolvedPath = path.resolve(filePath);

  return {
    load(): PersistedTransitionState | null {
      try {
        if (!fs.existsSync(resolvedPath)) return null;
        const raw = fs.readFileSync(resolvedPath, 'utf-8');
        if (!raw.trim()) return null;
        return JSON.parse(raw) as PersistedTransitionState;
      } catch {
        return null;
      }
    },
    save(state: PersistedTransitionState): void {
      const dir = path.dirname(resolvedPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const serialized = JSON.stringify(
        state,
        (_k, v) => (v === Infinity ? null : v),
        2
      );
      fs.writeFileSync(resolvedPath, serialized, 'utf-8');
    },
  };
}
