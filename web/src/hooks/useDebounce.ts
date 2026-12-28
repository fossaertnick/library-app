import { useEffect, useState } from 'react';

/** Follows a value, but waits until the user stops typing. */
export function useDebounce<T>(value: T, delay = 250): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return settled;
}
