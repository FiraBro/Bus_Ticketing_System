import { useState, useEffect, useCallback } from 'react';

export function useQuery(key, fetcher) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const keyStr = JSON.stringify(key);

  useEffect(() => {
    let c = false;
    setLoading(true);
    setError(null);
    fetcher()
      .then(d => { if (!c) { setData(d); setLoading(false); } })
      .catch(e => { if (!c) { setError(e); setLoading(false); } });
    return () => { c = true; };
  }, [keyStr]);

  const refetch = useCallback(() => {
    setLoading(true);
    fetcher()
      .then(d => { setData(d); setLoading(false); })
      .catch(e => { setError(e); setLoading(false); });
  }, [keyStr]);

  return { data, loading, error, refetch };
}
