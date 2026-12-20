import { useCallback, useEffect, useState } from 'react';

export function useCountdown() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (seconds <= 0) return undefined;
    const timer = setTimeout(() => {
      setSeconds((current) => Math.max(0, current - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  const start = useCallback((value = 60) => setSeconds(value), []);
  const stop = useCallback(() => setSeconds(0), []);

  return { seconds, start, stop };
}
