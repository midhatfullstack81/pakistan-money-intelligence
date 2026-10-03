import { useEffect, useState } from 'react';
import type { TaxRule } from '@pmi/shared';
import { apiGet } from '../services/api';

export function useTaxRules() {
  const [rules, setRules] = useState<TaxRule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    apiGet<{ data: TaxRule[] }>('/api/v1/tax-rules')
      .then((response) => {
        if (active) setRules(response.data);
      })
      .catch(() => {
        // The Planner still works with a manually entered rate.
        if (active) setRules([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { rules, loading };
}