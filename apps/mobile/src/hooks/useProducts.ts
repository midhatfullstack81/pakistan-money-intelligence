import { useEffect, useState } from 'react';
import type { Product } from '@pmi/shared';
import { apiGet } from '../services/api';

export type ComplianceFilter = 'all' | 'islamic' | 'conventional';

export function useProducts(compliance: ComplianceFilter, query: string) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    const parts: string[] = [];
    if (compliance !== 'all') parts.push(`compliance=${compliance}`);
    if (query.trim()) parts.push(`q=${encodeURIComponent(query.trim())}`);
    const path = `/api/v1/products${parts.length > 0 ? `?${parts.join('&')}` : ''}`;

    // Wait briefly after typing so we don't call the API on every keystroke.
    const timer = setTimeout(() => {
      apiGet<{ data: Product[] }>(path)
        .then((response) => {
          if (active) setProducts(response.data);
        })
        .catch((err) => {
          if (active) setError(err instanceof Error ? err.message : 'Something went wrong');
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [compliance, query, reloadKey]);

  return { products, loading, error, reload: () => setReloadKey((key) => key + 1) };
}