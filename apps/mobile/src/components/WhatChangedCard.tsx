import { useIsFocused } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import type { RateChange } from '@pmi/shared';
import { apiPost } from '../services/api';
import { usePortfolio } from '../store/portfolio';
import { usePreferences } from '../store/preferences';
import { colors, spacing } from '../theme';
import { formatSignedRs, parseNumber } from '../utils/format';
import { Segmented } from './Segmented';

type Period = '1' | '7';

export function WhatChangedCard() {
  const { holdings, taxRate } = usePortfolio();
  const { preferences } = usePreferences();
  const focused = useIsFocused();

  const [period, setPeriod] = useState<Period>('1');
  const [changes, setChanges] = useState<RateChange[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const taxValue = parseNumber(taxRate);
  const taxForApi = taxRate.trim() !== '' && taxValue >= 0 && taxValue <= 100 ? taxValue : null;

  useEffect(() => {
    if (!focused) return;

    let active = true;
    setLoading(true);
    setError(null);

    apiPost<{ data: RateChange[] }>('/api/v1/changes/recent', {
      days: Number(period),
      holdings: holdings.map((holding) => ({
        id: holding.id,
        productId: holding.productId,
        amount: holding.amount
      })),
      taxRate: taxForApi
    })
      .then((response) => {
        if (active) setChanges(response.data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Something went wrong');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [period, holdings, taxForApi, focused, reloadKey]);

  const ratesOff = !preferences.bank_rate && !preferences.national_savings_rate;
  const visible = (changes ?? []).filter((change) =>
    change.providerType === 'national_savings'
      ? preferences.national_savings_rate
      : preferences.bank_rate
  );

  return (
    <View style={styles.card}>
      <Text style={styles.title}>What changed</Text>
      <Segmented
        options={[
          { label: 'Today', value: '1' },
          { label: 'Last 7 days', value: '7' }
        ]}
        value={period}
        onChange={setPeriod}
      />

      {loading ? <ActivityIndicator color={colors.primary} /> : null}

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.error}>Could not load changes: {error}</Text>
          <Pressable onPress={() => setReloadKey((key) => key + 1)}>
            <Text style={styles.link}>Try again</Text>
          </Pressable>
        </View>
      ) : null}

      {ratesOff ? (
        <Text style={styles.muted}>Rate-change alerts are turned off in Settings.</Text>
      ) : null}

      {!ratesOff && !loading && !error && visible.length === 0 ? (
        <Text style={styles.muted}>No rate changes in this period.</Text>
      ) : null}

      {!ratesOff
        ? visible.map((change) => {
            const up = change.newRate > change.oldRate;
            const impact = preferences.portfolio_impact ? change.portfolioImpact : null;
            const impactValue = impact ? (impact.annualImpactNet ?? impact.annualImpactGross) : 0;

            return (
              <View key={change.id} style={styles.item}>
                <Text style={styles.muted}>{change.providerName}</Text>
                <Text style={styles.name}>{change.productName}</Text>
                <Text style={up ? styles.up : styles.down}>
                  {change.oldRate}% to {change.newRate}% (effective {change.effectiveFrom})
                </Text>
                {impact ? (
                  <Text style={styles.text}>
                    Your holding: about {formatSignedRs(impactValue)} per year{' '}
                    {impact.annualImpactNet !== null ? 'after tax' : 'before tax'}.
                  </Text>
                ) : null}
              </View>
            );
          })
        : null}

      <Text style={styles.muted}>
        Changes are shown when we detect them. Impact figures are estimates.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm
  },
  title: { fontSize: 18, fontWeight: '600', color: colors.text },
  item: { gap: 2, marginTop: spacing.xs },
  name: { color: colors.text, fontSize: 16, fontWeight: '600' },
  text: { color: colors.text, fontSize: 13 },
  up: { color: colors.primary, fontWeight: '600' },
  down: { color: '#B3261E', fontWeight: '600' },
  muted: { color: colors.textMuted, fontSize: 12 },
  errorBox: { gap: spacing.xs },
  error: { color: '#B3261E' },
  link: { color: colors.primary, fontWeight: '600' }
});