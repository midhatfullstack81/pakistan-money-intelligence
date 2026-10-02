import { useCallback, useEffect, useState } from 'react';
import { apiGet } from '../services/api';

type HealthState =
  | { status: 'loading' }
  | { status: 'ok' }
  | { status: 'error'; message: string };

export function useApiHealth() {
  const [state, setState] = useState<HealthState>({ status: 'loading' });

  const check = useCallback(async () => {
    setState({ status: 'loading' });
    try {
      await apiGet<{ ok: boolean; database: string }>('/health/db');
      setState({ status: 'ok' });
    } catch (err) {
      setState({
        status: 'error',
        message: err instanceof Error ? err.message : 'Unknown error'
      });
    }
  }, []);

  useEffect(() => {
    void check();
  }, [check]);

  return { state, check };
}