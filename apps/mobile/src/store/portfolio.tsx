import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react';

const STORAGE_KEY = 'pmi.portfolio.v1';

export interface Holding {
  id: string;
  productId: string;
  productName: string;
  providerName: string;
  amount: number;
  /** The product's rate (%) when the holding was saved. */
  savedRate: number | null;
  savedAt: string;
}

export interface NewHolding {
  productId: string;
  productName: string;
  providerName: string;
  amount: number;
  savedRate: number | null;
}

interface PortfolioContextValue {
  holdings: Holding[];
  taxRate: string;
  loaded: boolean;
  addHolding: (holding: NewHolding) => void;
  updateAmount: (id: string, amount: number) => void;
  removeHolding: (id: string) => void;
  setTaxRate: (text: string) => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

function isHolding(value: unknown): value is Holding {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === 'string' &&
    typeof v.productId === 'string' &&
    typeof v.productName === 'string' &&
    typeof v.providerName === 'string' &&
    typeof v.amount === 'number' &&
    v.amount > 0 &&
    (v.savedRate === null || typeof v.savedRate === 'number') &&
    typeof v.savedAt === 'string'
  );
}

function newId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [taxRate, setTaxRate] = useState('');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!active || !raw) return;
        const parsed: unknown = JSON.parse(raw);
        if (typeof parsed !== 'object' || parsed === null) return;
        const data = parsed as { holdings?: unknown; taxRate?: unknown };
        if (Array.isArray(data.holdings)) setHoldings(data.holdings.filter(isHolding));
        if (typeof data.taxRate === 'string') setTaxRate(data.taxRate);
      })
      .catch(() => {
        // Unreadable storage: start with an empty portfolio.
      })
      .finally(() => {
        if (active) setLoaded(true);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ holdings, taxRate })).catch(() => {
      // Saving failed; the in-memory portfolio still works for this session.
    });
  }, [holdings, taxRate, loaded]);

  const addHolding = useCallback((holding: NewHolding) => {
    setHoldings((current) => [
      ...current,
      { ...holding, id: newId(), savedAt: new Date().toISOString() }
    ]);
  }, []);

  const updateAmount = useCallback((id: string, amount: number) => {
    setHoldings((current) =>
      current.map((holding) => (holding.id === id ? { ...holding, amount } : holding))
    );
  }, []);

  const removeHolding = useCallback((id: string) => {
    setHoldings((current) => current.filter((holding) => holding.id !== id));
  }, []);

  const value = useMemo(
    () => ({ holdings, taxRate, loaded, addHolding, updateAmount, removeHolding, setTaxRate }),
    [holdings, taxRate, loaded, addHolding, updateAmount, removeHolding]
  );

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio(): PortfolioContextValue {
  const context = useContext(PortfolioContext);
  if (!context) throw new Error('usePortfolio must be used inside PortfolioProvider');
  return context;
}