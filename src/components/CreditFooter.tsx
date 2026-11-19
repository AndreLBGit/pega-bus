import { StyleSheet, Text } from 'react-native';
import { colors, font, spacing } from '../theme';

export function CreditFooter() {
  return (
    <Text style={styles.text}>
      Dados de transporte: SPTrans — API Olho Vivo. PegaBus é um projeto acadêmico e não tem vínculo
      com a SPTrans.
    </Text>
  );
}

const styles = StyleSheet.create({
  text: {
    fontSize: font.tiny,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: spacing.md,
  },
});
