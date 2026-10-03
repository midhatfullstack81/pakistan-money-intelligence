import React from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Product } from '@pmi/shared';
import { colors, spacing } from '../theme';
import { formatRs } from '../utils/format';

const PAYOUT_LABELS: Record<string, string> = {
  monthly: 'Monthly payout',
  quarterly: 'Quarterly payout',
  half_yearly: 'Half-yearly payout',
  yearly: 'Yearly payout',
  at_maturity: 'Paid at maturity'
};

const RATE_TYPE_LABELS: Record<string, string> = {
  fixed: 'Fixed',
  variable: 'Variable',
  expected_profit: 'Expected profit'
};

export function ProductCard({ product }: { product: Product }) {
  const rate = product.latestRate;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.provider}>{product.providerName}</Text>
          <Text style={styles.name}>{product.name}</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {product.compliance === 'islamic' ? 'Islamic' : 'Conventional'}
          </Text>
        </View>
      </View>

      {rate ? (
        <>
          <Text style={styles.rate}>{rate.rate}% per year</Text>
          <Text style={styles.muted}>
            {RATE_TYPE_LABELS[rate.rateType] ?? rate.rateType} ·{' '}
            {PAYOUT_LABELS[rate.payoutFrequency] ?? rate.payoutFrequency}
            {rate.tenorMonths ? ` · ${rate.tenorMonths} months` : ''}
          </Text>
          {rate.minimumBalance ? (
            <Text style={styles.muted}>Minimum: {formatRs(rate.minimumBalance)}</Text>
          ) : null}
          <Text style={styles.muted}>
            Effective {rate.effectiveFrom}
            {rate.verifiedAt ? ` · verified ${rate.verifiedAt.slice(0, 10)}` : ''}
          </Text>
          {rate.sourceUrl ? (
            <Pressable onPress={() => void Linking.openURL(rate.sourceUrl as string)}>
              <Text style={styles.link}>Source: {rate.sourceUrl}</Text>
            </Pressable>
          ) : null}
        </>
      ) : (
        <Text style={styles.noRate}>No verified rate yet</Text>
      )}

      {product.eligibilityNote ? (
        <Text style={styles.note}>{product.eligibilityNote}</Text>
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
    gap: spacing.xs
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  headerText: { flex: 1 },
  provider: { color: colors.textMuted, fontSize: 12 },
  name: { color: colors.text, fontSize: 16, fontWeight: '600' },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2
  },
  badgeText: { color: colors.textMuted, fontSize: 11 },
  rate: { color: colors.primary, fontSize: 20, fontWeight: '700', marginTop: spacing.xs },
  muted: { color: colors.textMuted, fontSize: 12 },
  link: { color: colors.primary, fontSize: 12 },
  noRate: { color: colors.textMuted, fontStyle: 'italic', marginTop: spacing.xs },
  note: { color: colors.text, fontSize: 12, marginTop: spacing.xs }
});