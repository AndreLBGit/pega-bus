import { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '../theme';
import { Button } from './Button';

export function LoadingState({ label = 'Carregando...' }: { label?: string }) {
  return (
    <View style={styles.centered} accessibilityRole="progressbar" accessibilityLabel={label}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.hint}>{label}</Text>
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={[styles.banner, styles.danger]}>
      <Text style={styles.bannerTitle}>Não deu certo</Text>
      <Text style={styles.bannerText}>{message}</Text>
      {onRetry ? <Button title="Tentar de novo" variant="secondary" compact onPress={onRetry} /> : null}
    </View>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.hint}>{description}</Text>
    </View>
  );
}

type BannerTone = 'info' | 'warning' | 'success' | 'danger';

const toneStyles = StyleSheet.create({
  info: { backgroundColor: colors.primarySoft, borderColor: colors.primarySoft },
  warning: { backgroundColor: colors.warningSoft, borderColor: '#F3DFA0' },
  success: { backgroundColor: colors.successSoft, borderColor: '#BFE8D8' },
  danger: { backgroundColor: colors.dangerSoft, borderColor: '#F6C7C2' },
});

export function InfoBanner({
  tone = 'info',
  title,
  message,
  children,
}: {
  tone?: BannerTone;
  title: string;
  message: string;
  children?: ReactNode;
}) {
  return (
    <View style={[styles.banner, toneStyles[tone]]}>
      <Text style={styles.bannerTitle}>{title}</Text>
      <Text style={styles.bannerText}>{message}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xl,
  },
  empty: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  emptyTitle: {
    fontSize: font.body,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  hint: {
    fontSize: font.small,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 21,
  },
  banner: {
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  danger: {
    backgroundColor: colors.dangerSoft,
    borderColor: '#F6C7C2',
  },
  bannerTitle: {
    fontSize: font.body,
    fontWeight: '700',
    color: colors.text,
  },
  bannerText: {
    fontSize: font.small,
    color: colors.textMuted,
    lineHeight: 21,
  },
});
