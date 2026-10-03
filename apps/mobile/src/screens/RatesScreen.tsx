import React, { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { ProductCard } from '../components/ProductCard';
import { Segmented } from '../components/Segmented';
import { type ComplianceFilter, useProducts } from '../hooks/useProducts';
import { colors, spacing } from '../theme';

export function RatesScreen() {
  const [compliance, setCompliance] = useState<ComplianceFilter>('all');
  const [query, setQuery] = useState('');
  const { products, loading, error, reload } = useProducts(compliance, query);

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.content}
      data={products}
      keyExtractor={(product) => product.id}
      renderItem={({ item }) => <ProductCard product={item} />}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View style={styles.controls}>
          <TextInput
            style={styles.search}
            value={query}
            onChangeText={setQuery}
            placeholder="Search bank or product"
            placeholderTextColor={colors.textMuted}
            autoCorrect={false}
          />
          <Segmented
            options={[
              { label: 'All', value: 'all' },
              { label: 'Islamic', value: 'islamic' },
              { label: 'Conventional', value: 'conventional' }
            ]}
            value={compliance}
            onChange={setCompliance}
          />
          <Text style={styles.muted}>
            Rates are estimates from the sources shown and can change. Only verified rates appear.
          </Text>
          {loading ? <ActivityIndicator color={colors.primary} /> : null}
          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.error}>Could not load products: {error}</Text>
              <Pressable onPress={reload}>
                <Text style={styles.retry}>Try again</Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      }
      ListEmptyComponent={
        !loading && !error ? <Text style={styles.empty}>No products match your search.</Text> : null
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, gap: spacing.md },
  controls: { gap: spacing.sm },
  search: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.card,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 16,
    color: colors.text
  },
  muted: { color: colors.textMuted, fontSize: 12 },
  errorBox: { gap: spacing.xs },
  error: { color: '#B3261E' },
  retry: { color: colors.primary, fontWeight: '600' },
  empty: { color: colors.textMuted, textAlign: 'center', marginTop: spacing.lg }
});