import { useEffect, useState } from 'react';

/** Asks the local server whether OpenAI is configured. Falls back to offline. */
export function useBackend() {
  const [openai, setOpenai] = useState<boolean | null>(null);
  useEffect(() => {
    let alive = true;
    fetch('/api/status')
      .then((r) => (r.ok ? r.json() : { openai: false }))
      .then((d: { openai?: boolean }) => alive && setOpenai(Boolean(d.openai)))
      .catch(() => alive && setOpenai(false));
    return () => {
      alive = false;
    };
  }, []);
  return openai;
}
