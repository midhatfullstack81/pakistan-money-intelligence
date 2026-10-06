import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react';

const STORAGE_KEY = 'pmi.preferences.v1';

export type NotificationCategory =
  | 'bank_rate'
  | 'national_savings_rate'
  | 'portfolio_impact'
  | 'petrol'
  | 'diesel'
  | 'usd_pkr'
  | 'gold'
  | 'sbp_rate'
  | 'kibor';

export const NOTIFICATION_CATEGORIES: {
  key: NotificationCategory;
  label: string;
  available: boolean;
}[] = [
  { key: 'bank_rate', label: 'Bank rate changes', available: true },
  { key: 'national_savings_rate', label: 'National Savings rate changes', available: true },
  { key: 'portfolio_impact', label: 'Portfolio impact', available: true },
  { key: 'petrol', label: 'Petrol price', available: false },
  { key: 'diesel', label: 'Diesel price', available: false },
  { key: 'usd_pkr', label: 'USD/PKR', available: false },
  { key: 'gold', label: 'Gold', available: false },
  { key: 'sbp_rate', label: 'SBP policy rate', available: false },
  { key: 'kibor', label: 'KIBOR', available: false }
];

type Preferences = Record<NotificationCategory, boolean>;

function defaults(): Preferences {
  return Object.fromEntries(
    NOTIFICATION_CATEGORIES.map((category) => [category.key, category.available])
  ) as Preferences;
}

interface PreferencesContextValue {
  preferences: Preferences;
  loaded: boolean;
  setPreference: (key: NotificationCategory, value: boolean) => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [preferences, setPreferences] = useState<Preferences>(defaults);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!active || !raw) return;
        const parsed: unknown = JSON.parse(raw);
        if (typeof parsed !== 'object' || parsed === null) return;
        const saved = parsed as Record<string, unknown>;

        setPreferences((current) => {
          const next = { ...current };
          for (const category of NOTIFICATION_CATEGORIES) {
            const value = saved[category.key];
            if (typeof value === 'boolean') next[category.key] = value;
          }
          return next;
        });
      })
      .catch(() => {
        // Unreadable storage: keep the defaults.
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
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(preferences)).catch(() => {
      // Saving failed; the choices still apply for this session.
    });
  }, [preferences, loaded]);

  const setPreference = useCallback((key: NotificationCategory, value: boolean) => {
    setPreferences((current) => ({ ...current, [key]: value }));
  }, []);

  const value = useMemo(
    () => ({ preferences, loaded, setPreference }),
    [preferences, loaded, setPreference]
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): PreferencesContextValue {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error('usePreferences must be used inside PreferencesProvider');
  return context;
}