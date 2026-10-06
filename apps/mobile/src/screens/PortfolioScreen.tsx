import { useIsFocused } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { PortfolioSummary, PortfolioSummaryItem } from '@pmi/shared';
import { Field } from '../components/Field';
import { apiPost } from '../services/api';
import { type Holding, usePortfolio } from '../store/portfolio';
import { colors, spacing } from '../theme';
import { formatRs, formatSignedRs, parseNumber } from '../utils/format';

function impactText(item: PortfolioSummaryItem): string | null {
  if (item.rateChange === null) return null;
  if (Math.abs(item.rateChange) < 0.005) return 'No rate change since you saved this holding.';

  const direction = item.rateChange > 0 ? 'rose' : 'fell';
  const points = Math.abs(item.rateChange).toFixed(2);
  const impact = item.annualImpactNet ?? item.annualImpactGross ?? 0;
  const kind = item.annualImpactNet !== null ? 'after tax' : 'before tax';
  return `The rate ${direction} ${points} points since you saved it: about ${formatSignedRs(impact)} per year (${kind}).`;
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, strong && styles.strong]}>{value}</Text>
    </View>
  );
}

function orDash(value: number | null | undefined): string {
  return value === null || value === undefined ? '-' : formatRs(value);
}

export function PortfolioScreen() {
  const { holdings, taxRate, loaded, setTaxRate, updateAmount, removeHolding } = usePortfolio();
  const focused = useIsFocused();

  const [summary, setSummary] = useState<PortfolioSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [editError, setEditError] = useState<string | null>(null);

  const taxValue = parseNumber(taxRate);
  const taxForApi = taxRate.trim() !== '' && taxValue >= 0 && taxValue <= 100 ? taxValue : null;

  // Refresh when the tab is opened, when holdings or the tax rate change, or on retry.
  useEffect(() => {
    if (!loaded || !focused) return;
    if (holdings.length === 0) {
      setSummary(null);
      setError(null);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    const timer = setTimeout(() => {
      apiPost<{ data: PortfolioSummary }>('/api/v1/portfolio/summary', {
        holdings: holdings.map((holding) => ({
          id: holding.id,
          productId: holding.productId,
          amount: holding.amount,
          savedRate: holding.savedRate
        })),
        taxRate: taxForApi
      })
        .then((response) => {
          if (active) setSummary(response.data);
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
  }, [holdings, taxForApi, loaded, focused, reloadKey]);

  function startEdit(holding: Holding) {
    setEditingId(holding.id);
    setDraft(String(holding.amount));
    setEditError(null);
  }

  function saveEdit(id: string) {
    const value = parseNumber(draft);
    if (!(value > 0)) {
      setEditError('Enter an amount greater than 0.');
      return;
    }
    updateAmount(id, value);
    setEditingId(null);
    setEditError(null);
  }

  function confirmRemove(holding: Holding) {
    Alert.alert('Remove holding', `Remove ${holding.productName} from your portfolio?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removeHolding(holding.id) }
    ]);
  }

  const totals = summary?.totals;
  const unpriced = totals ? totals.amount - totals.pricedAmount : 0;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.muted}>
        Holdings are saved on this phone only. All figures are estimates at the latest verified
        rates.
      </Text>

      <View style={styles.card}>
        <Field
          label="Tax rate on profit (%)"
          value={taxRate}
          onChangeText={setTaxRate}
          placeholder="e.g. 15"
          hint="Used for the net figures across all holdings. Enter the rate that applies to you."
        />
      </View>

      {loaded && holdings.length === 0 ? (
        <View style={styles.card}>
          <Text style={styles.title}>No holdings yet</Text>
          <Text style={styles.muted}>
            Run a comparison in the Planner and tap "Save to portfolio" on a product.
          </Text>
        </View>
      ) : null}

      {loading ? <ActivityIndicator color={colors.primary} /> : null}

      {error ? (
        <View style={styles.card}>
          <Text style={styles.error}>Could not update figures: {error}</Text>
          <Pressable onPress={() => setReloadKey((key) => key + 1)}>
            <Text style={styles.link}>Try again</Text>
          </Pressable>
        </View>
      ) : null}

      {totals ? (
        <View style={styles.card}>
          <Text style={styles.title}>Portfolio</Text>
          <Row label="Total amount" value={formatRs(totals.amount)} strong />
          <Row label="Gross profit per year" value={formatRs(totals.grossAnnual)} />
          <Row label="Estimated tax per year" value={orDash(totals.taxAnnual)} />
          <Row label="Net profit per year" value={orDash(totals.netAnnual)} strong />
          <Row label="Net profit per month" value={orDash(totals.netMonthly)} strong />
          {totals.netAnnual === null ? (
            <Text style={styles.muted}>Enter a tax rate above to see net figures.</Text>
          ) : null}
          {unpriced > 0 ? (
            <Text style={styles.muted}>
              {formatRs(unpriced)} is in holdings without a verified rate and is not included in
              the income figures.
            </Text>
          ) : null}
        </View>
      ) : null}

      {holdings.map((holding) => {
        const item = summary?.items.find((candidate) => candidate.id === holding.id);
        const impact = item ? impactText(item) : null;
        const editing = editingId === holding.id;

        return (
          <View key={holding.id} style={styles.card}>
            <Text style={styles.muted}>{holding.providerName}</Text>
            <Text style={styles.title}>{holding.productName}</Text>
            <Row label="Amount" value={formatRs(holding.amount)} strong />

            {item ? (
              <>
                <Text style={styles.muted}>{item.share.toFixed(1)}% of your portfolio</Text>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, { width: `${Math.min(100, item.share)}%` }]} />
                </View>

                {item.currentRate !== null ? (
                  <Text style={styles.muted}>
                    Current rate {item.currentRate}%
                    {item.rateEffectiveFrom ? ` (effective ${item.rateEffectiveFrom})` : ''}
                    {holding.savedRate !== null ? ` · saved at ${holding.savedRate}%` : ''}
                  </Text>
                ) : (
                  <Text style={styles.muted}>No verified rate for this product right now.</Text>
                )}

                {impact ? (
                  <Text
                    style={
                      (item.rateChange ?? 0) < 0 ? styles.impactDown : styles.impactUp
                    }
                  >
                    {impact}
                  </Text>
                ) : null}

                {item.netAnnual !== null ? (
                  <Text style={styles.text}>
                    Estimated net: {formatRs(item.netAnnual)} per year ·{' '}
                    {orDash(item.netMonthly)} per month
                  </Text>
                ) : item.grossAnnual !== null ? (
                  <Text style={styles.text}>
                    Estimated profit before tax: {formatRs(item.grossAnnual)} per year
                  </Text>
                ) : null}

                {item.sourceUrl ? (
                  <Pressable onPress={() => void Linking.openURL(item.sourceUrl as string)}>
                    <Text style={styles.link}>Rate source</Text>
                  </Pressable>
                ) : null}
              </>
            ) : null}

            {editing ? (
              <View style={styles.editBox}>
                <Field
                  label="New amount (Rs.)"
                  value={draft}
                  onChangeText={setDraft}
                  placeholder="e.g. 5000000"
                />
                {editError ? <Text style={styles.error}>{editError}</Text> : null}
                <View style={styles.actions}>
                  <Pressable onPress={() => saveEdit(holding.id)}>
                    <Text style={styles.link}>Save</Text>
                  </Pressable>
                  <Pressable onPress={() => setEditingId(null)}>
                    <Text style={styles.mutedLink}>Cancel</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <View style={styles.actions}>
                <Pressable onPress={() => startEdit(holding)}>
                  <Text style={styles.link}>Edit amount</Text>
                </Pressable>
                <Pressable onPress={() => confirmRemove(holding)}>
                  <Text style={styles.removeLink}>Remove</Text>
                </Pressable>
              </View>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, gap: spacing.md },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm
  },
  title: { fontSize: 18, fontWeight: '600', color: colors.text },
  text: { color: colors.text },
  muted: { color: colors.textMuted, fontSize: 12 },
  error: { color: '#B3261E' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  rowLabel: { color: colors.textMuted },
  rowValue: { color: colors.text },
  strong: { fontWeight: '700' },
  barTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.border,
    overflow: 'hidden'
  },
  barFill: { height: 6, backgroundColor: colors.primary },
  impactUp: { color: colors.primary, fontSize: 13, fontWeight: '600' },
  impactDown: { color: '#B3261E', fontSize: 13, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: spacing.lg, marginTop: spacing.xs },
  link: { color: colors.primary, fontWeight: '600' },
  mutedLink: { color: colors.textMuted, fontWeight: '600' },
  removeLink: { color: '#B3261E', fontWeight: '600' },
  editBox: { gap: spacing.sm }
});