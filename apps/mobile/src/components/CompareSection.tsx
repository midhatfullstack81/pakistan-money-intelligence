import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import type { CompareItem, ProfitCalculationInput } from '@pmi/shared';
import type { ComplianceFilter } from '../hooks/useProducts';
import { apiPost } from '../services/api';
import { usePortfolio } from '../store/portfolio';
import { colors, spacing } from '../theme';
import { formatRs } from '../utils/format';
import { Segmented } from './Segmented';

export function CompareSection({ input }: { input: ProfitCalculationInput }) {
  const { addHolding } = usePortfolio();
  const [compliance, setCompliance] = useState<ComplianceFilter>('all');
  const [items, setItems] = useState<CompareItem[] | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Results belong to one set of inputs, so clear them when the inputs change.
  useEffect(() => {
    setItems(null);
    setSavedIds([]);
    setError(null);
  }, [input]);

  async function onCompare() {
    setLoading(true);
    setError(null);
    setSavedIds([]);
    try {
      const response = await apiPost<{ data: CompareItem[] }>('/api/v1/compare', {
        ...input,
        ...(compliance === 'all' ? {} : { compliance })
      });
      setItems(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setItems(null);
    } finally {
      setLoading(false);
    }
  }

  function onSave(item: CompareItem) {
    addHolding({
      productId: item.product.id,
      productName: item.product.name,
      providerName: item.product.providerName,
      amount: input.amount,
      savedRate: item.rate.rate
    });
    setSavedIds((current) => [...current, item.product.id]);
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Compare verified products</Text>
      <Segmented
        options={[
          { label: 'All', value: 'all' },
          { label: 'Islamic', value: 'islamic' },
          { label: 'Conventional', value: 'conventional' }
        ]}
        value={compliance}
        onChange={setCompliance}
      />

      <Pressable style={styles.button} onPress={onCompare} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>Compare</Text>
        )}
      </Pressable>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {items && items.length === 0 ? (
        <Text style={styles.muted}>No product with a verified rate matches yet.</Text>
      ) : null}

      {items?.map((item, index) => {
        const saved = savedIds.includes(item.product.id);
        return (
          <View key={item.product.id} style={styles.row}>
            <Text style={styles.rank}>{index + 1}</Text>
            <View style={styles.rowBody}>
              <Text style={styles.provider}>{item.product.providerName}</Text>
              <Text style={styles.name}>{item.product.name}</Text>
              <Text style={styles.muted}>
                {item.rate.rate}% · effective {item.rate.effectiveFrom}
              </Text>
              <Text style={styles.net}>Net profit {formatRs(item.summary.netProfit)}</Text>
              <Text style={styles.muted}>
                Projected value {formatRs(item.summary.projectedValue)} · about{' '}
                {formatRs(item.monthlyEquivalent)} per month
              </Text>
              {item.product.eligibilityNote ? (
                <Text style={styles.note}>{item.product.eligibilityNote}</Text>
              ) : null}
              <View style={styles.actions}>
                {item.rate.sourceUrl ? (
                  <Pressable onPress={() => void Linking.openURL(item.rate.sourceUrl as string)}>
                    <Text style={styles.link}>Source</Text>
                  </Pressable>
                ) : null}
                <Pressable onPress={() => onSave(item)} disabled={saved}>
                  <Text style={saved ? styles.saved : styles.link}>
                    {saved ? 'Saved to portfolio' : 'Save to portfolio'}
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        );
      })}

      {items && items.length > 0 ? (
        <Text style={styles.muted}>
          Uses the tax rate you entered ({input.taxRate}%) for every product, and a simple yearly
          model. Saving adds the Planner amount to your portfolio, and you can change it in the
          Portfolio tab. Some products have investment limits or eligibility rules, so check the
          provider before investing.
        </Text>
      ) : null}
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
    gap: spacing.md
  },
  title: { fontSize: 18, fontWeight: '600', color: colors.text },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: spacing.md,
    alignItems: 'center'
  },
  buttonText: { color: '#FFFFFF', fontWeight: '600', fontSize: 16 },
  error: { color: '#B3261E' },
  muted: { color: colors.textMuted, fontSize: 12 },
  row: { flexDirection: 'row', gap: spacing.md },
  rank: { color: colors.primary, fontSize: 20, fontWeight: '700', width: 24 },
  rowBody: { flex: 1, gap: 2 },
  provider: { color: colors.textMuted, fontSize: 12 },
  name: { color: colors.text, fontSize: 16, fontWeight: '600' },
  net: { color: colors.text, fontWeight: '700', marginTop: spacing.xs },
  note: { color: colors.text, fontSize: 12 },
  actions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.xs },
  link: { color: colors.primary, fontSize: 12, fontWeight: '600' },
  saved: { color: colors.textMuted, fontSize: 12 }
});