import React from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { NOTIFICATION_CATEGORIES, usePreferences } from '../store/preferences';
import { colors, spacing } from '../theme';

export function SettingsScreen() {
  const { preferences, setPreference } = usePreferences();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.muted}>
        Choose which alerts you want. These choices control what the "What changed" card shows
        now, and will apply to push notifications once they are switched on.
      </Text>

      <View style={styles.card}>
        <Text style={styles.title}>Alerts</Text>
        {NOTIFICATION_CATEGORIES.map((category) => (
          <View key={category.key} style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.label}>{category.label}</Text>
              {!category.available ? (
                <Text style={styles.muted}>Not available yet</Text>
              ) : null}
            </View>
            <Switch
              value={preferences[category.key]}
              onValueChange={(value) => setPreference(category.key, value)}
              trackColor={{ true: colors.primary, false: colors.border }}
            />
          </View>
        ))}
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
    gap: spacing.md
  },
  title: { fontSize: 18, fontWeight: '600', color: colors.text },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowText: { flex: 1, gap: 2 },
  label: { color: colors.text, fontSize: 16 },
  muted: { color: colors.textMuted, fontSize: 12 }
});