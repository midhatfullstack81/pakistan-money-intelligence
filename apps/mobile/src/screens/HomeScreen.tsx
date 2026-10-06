import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { WhatChangedCard } from '../components/WhatChangedCard';
import { API_URL } from '../services/api';
import { useApiHealth } from '../hooks/useApiHealth';
import { colors, spacing } from '../theme';

export function HomeScreen() {
  const { state, check } = useApiHealth();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <WhatChangedCard />

      <View style={styles.card}>
        <Text style={styles.title}>Connection status</Text>

        {state.status === 'loading' && <ActivityIndicator color={colors.primary} />}

        {state.status === 'ok' && <Text style={styles.ok}>API and database connected</Text>}

        {state.status === 'error' && (
          <Text style={styles.error}>Cannot reach the API: {state.message}</Text>
        )}

        <Text style={styles.muted}>Server: {API_URL}</Text>

        <Pressable style={styles.button} onPress={check}>
          <Text style={styles.buttonText}>Check again</Text>
        </Pressable>
      </View>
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
  ok: { color: colors.primary, fontWeight: '600' },
  error: { color: '#B3261E' },
  muted: { color: colors.textMuted, fontSize: 12 },
  button: {
    marginTop: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: spacing.sm,
    alignItems: 'center'
  },
  buttonText: { color: '#FFFFFF', fontWeight: '600' }
});