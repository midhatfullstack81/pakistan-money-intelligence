import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type {
  FilerStatus,
  ProfitCalculationInput,
  ProfitCalculationResult
} from '@pmi/shared';
import { CompareSection } from '../components/CompareSection';
import { Field } from '../components/Field';
import { Segmented } from '../components/Segmented';
import { useTaxRules } from '../hooks/useTaxRules';
import { apiPost } from '../services/api';
import { colors, spacing } from '../theme';
import { formatRs } from '../utils/format';

type DurationChoice = '1' | '3' | '5' | 'custom';
type IncomeMode = 'payout' | 'reinvest';

interface PlannerResult {
  input: ProfitCalculationInput;
  data: ProfitCalculationResult;
}

function parseNumber(text: string): number {
  if (text.trim() === '') return Number.NaN;
  return Number(text.replace(/[,\s]/g, ''));
}

function yearsLabel(years: number): string {
  return years === 1 ? '1 year' : `${years} years`;
}

function ResultRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={styles.resultRow}>
      <Text style={styles.resultLabel}>{label}</Text>
      <Text style={[styles.resultValue, strong && styles.resultStrong]}>{value}</Text>
    </View>
  );
}

export function PlannerScreen() {
  const { rules, loading: rulesLoading } = useTaxRules();

  const [amount, setAmount] = useState('');
  const [annualRate, setAnnualRate] = useState('');
  const [filerStatus, setFilerStatus] = useState<FilerStatus>('filer');
  const [taxRate, setTaxRate] = useState('');
  const [duration, setDuration] = useState<DurationChoice>('5');
  const [customYears, setCustomYears] = useState('');
  const [mode, setMode] = useState<IncomeMode>('payout');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PlannerResult | null>(null);

  // Until the Planner has a product picker, bank deposit rules are used.
  const rule = rules.find(
    (candidate) => candidate.category === 'bank_deposit' && candidate.filerStatus === filerStatus
  );

  // Switching status resets the tax field to that status's verified rate,
  // or clears it when there is none, so a stale rate is never left behind.
  useEffect(() => {
    setTaxRate(rule ? String(rule.ratePercent) : '');
  }, [rule?.id, filerStatus]);

  const amountValue = parseNumber(amount);

  let taxHint: string;
  if (rule) {
    const parts = [`Verified rate: ${rule.name}`];
    if (rule.appliesTo) parts.push(rule.appliesTo);
    if (rule.sourceUrl) parts.push(`Source: ${rule.sourceUrl}`);
    taxHint = parts.join('. ');
  } else if (rulesLoading) {
    taxHint = 'Checking for a verified tax rate...';
  } else {
    taxHint = 'No verified tax rate available yet. Enter the rate yourself.';
  }

  function buildInput(): { input: ProfitCalculationInput } | { error: string } {
    const rateValue = parseNumber(annualRate);
    const taxValue = parseNumber(taxRate);
    const yearsValue = duration === 'custom' ? parseNumber(customYears) : Number(duration);

    if (!(amountValue > 0)) return { error: 'Enter an amount greater than 0.' };
    if (!(rateValue >= 0)) return { error: 'Enter the annual profit rate (0 or more).' };
    if (!(taxValue >= 0 && taxValue <= 100)) return { error: 'Enter a tax rate between 0 and 100.' };
    if (!(yearsValue > 0 && yearsValue <= 50)) {
      return { error: 'Enter a duration between 0 and 50 years.' };
    }

    return {
      input: {
        amount: amountValue,
        annualRate: rateValue,
        taxRate: taxValue,
        years: yearsValue,
        reinvest: mode === 'reinvest'
      }
    };
  }

  async function onCalculate() {
    const built = buildInput();
    if ('error' in built) {
      setError(built.error);
      setResult(null);
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const response = await apiPost<{ data: ProfitCalculationResult }>(
        '/api/v1/calculations/profit',
        built.input
      );
      setResult({ input: built.input, data: response.data });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.notice}>
        Estimates only. Rates shown are the values used for the calculation, and tax treatment can
        vary by product and amount.
      </Text>

      <View style={styles.card}>
        <Field
          label="Amount (Rs.)"
          value={amount}
          onChangeText={setAmount}
          placeholder="e.g. 10000000"
          hint={amountValue > 0 ? formatRs(amountValue) : undefined}
        />
        <Field
          label="Annual profit rate (%)"
          value={annualRate}
          onChangeText={setAnnualRate}
          placeholder="e.g. 10"
        />

        <View style={styles.group}>
          <Text style={styles.groupLabel}>Tax status</Text>
          <Segmented
            options={[
              { label: 'Filer', value: 'filer' },
              { label: 'Non-Filer', value: 'non_filer' }
            ]}
            value={filerStatus}
            onChange={setFilerStatus}
          />
        </View>

        <Field
          label="Tax rate on profit (%)"
          value={taxRate}
          onChangeText={setTaxRate}
          placeholder="e.g. 15"
          hint={taxHint}
        />

        <View style={styles.group}>
          <Text style={styles.groupLabel}>Duration</Text>
          <Segmented
            options={[
              { label: '1 yr', value: '1' },
              { label: '3 yrs', value: '3' },
              { label: '5 yrs', value: '5' },
              { label: 'Custom', value: 'custom' }
            ]}
            value={duration}
            onChange={setDuration}
          />
          {duration === 'custom' && (
            <Field
              label="Custom duration (years)"
              value={customYears}
              onChangeText={setCustomYears}
              placeholder="e.g. 2.5"
            />
          )}
        </View>

        <View style={styles.group}>
          <Text style={styles.groupLabel}>Profit handling</Text>
          <Segmented
            options={[
              { label: 'Monthly income', value: 'payout' },
              { label: 'Reinvest', value: 'reinvest' }
            ]}
            value={mode}
            onChange={setMode}
          />
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable style={styles.button} onPress={onCalculate} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Calculate</Text>
          )}
        </Pressable>
      </View>

      {result && (
        <>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {formatRs(result.input.amount)} over {yearsLabel(result.input.years)}
            </Text>
            <Text style={styles.muted}>
              {result.input.reinvest
                ? 'Profit reinvested yearly, after tax'
                : 'Profit paid out, principal unchanged'}
            </Text>
            <ResultRow label="Gross profit" value={formatRs(result.data.summary.grossProfit)} />
            <ResultRow label="Estimated tax" value={formatRs(result.data.summary.tax)} />
            <ResultRow label="Net profit" value={formatRs(result.data.summary.netProfit)} strong />
            <ResultRow
              label="Projected value"
              value={formatRs(result.data.summary.projectedValue)}
              strong
            />
            <ResultRow label="Monthly equivalent" value={formatRs(result.data.monthlyEquivalent)} />
            <ResultRow label="Annual equivalent" value={formatRs(result.data.annualEquivalent)} />
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Projections</Text>
            {result.data.projections.map((projection) => (
              <View key={projection.years} style={styles.projection}>
                <Text style={styles.groupLabel}>{yearsLabel(projection.years)}</Text>
                <ResultRow label="Net profit" value={formatRs(projection.netProfit)} />
                <ResultRow label="Projected value" value={formatRs(projection.projectedValue)} />
              </View>
            ))}
            <Text style={styles.muted}>
              Estimate only. Actual profit depends on the bank or scheme, rate changes and tax rules.
            </Text>
          </View>

          <CompareSection input={result.input} />
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, gap: spacing.md },
  notice: { color: colors.textMuted, fontSize: 12 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.md
  },
  cardTitle: { fontSize: 18, fontWeight: '600', color: colors.text },
  group: { gap: spacing.sm },
  groupLabel: { color: colors.text, fontWeight: '600' },
  muted: { color: colors.textMuted, fontSize: 12 },
  error: { color: '#B3261E' },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: spacing.md,
    alignItems: 'center'
  },
  buttonText: { color: '#FFFFFF', fontWeight: '600', fontSize: 16 },
  resultRow: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  resultLabel: { color: colors.textMuted },
  resultValue: { color: colors.text },
  resultStrong: { fontWeight: '700' },
  projection: { gap: spacing.xs }
});