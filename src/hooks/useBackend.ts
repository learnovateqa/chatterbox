import { useEffect, useState } from 'react';
import { keyStore } from '../ai/openaiClient';

export type Backend = 'byok' | 'server' | 'offline';

/**
 * Decides which brain to use: the learner's own key (in this browser),
 * the local server's OPENAI_API_KEY, or the offline demo engine.
 * Pass a changing `version` to re-check after the key is saved or removed.
 */
export function useBackend(version: number): Backend | null {
  const [server, setServer] = useState<boolean | null>(null);
  useEffect(() => {
    let alive = true;
    fetch('/api/status')
      .then((r) => (r.ok ? r.json() : { openai: false }))
      .then((d: { openai?: boolean }) => alive && setServer(Boolean(d.openai)))
      .catch(() => alive && setServer(false));
    return () => {
      alive = false;
    };
  }, []);
  void version;
  if (keyStore.get()) return 'byok';
  if (server === null) return null;
  return server ? 'server' : 'offline';
}
