import { useState, useCallback } from 'react';

export function useMutation(mutFn) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const mutate = useCallback(async vars => {
    setLoading(true);
    setError(null);
    try {
      const r = await mutFn(vars);
      setLoading(false);
      return r;
    } catch (e) {
      setError(e);
      setLoading(false);
      throw e;
    }
  }, []);

  return { mutate, loading, error };
}
