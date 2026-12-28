import { useCallback, useEffect, useRef, useState } from 'react';

/** Loads data when the screen opens and when one of "inputs" changes; "reload" fetches it again, e.g. after a change. */
export function useLoad<T>(fetchData: () => Promise<T>, inputs: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loadError, setLoadError] = useState('');
  const latest = useRef(0);
  const fetchLatest = useRef(fetchData);
  fetchLatest.current = fetchData;

  const reload = useCallback(async (): Promise<void> => {
    const request = ++latest.current;
    try {
      const result = await fetchLatest.current();
      // an older answer must not replace a newer one
      if (request === latest.current) setData(result);
      setLoadError('');
    } catch (e) {
      if (request === latest.current) setLoadError((e as Error).message);
    }
  }, []);

  useEffect(() => void reload(), inputs);
  return { data, setData, loadError, reload };
}
