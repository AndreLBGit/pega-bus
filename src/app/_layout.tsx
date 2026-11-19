import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { colors, font } from '../theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: { fontSize: font.heading, fontWeight: '700' },
          headerBackTitle: 'Voltar',
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'PegaBus' }} />
        <Stack.Screen name="linha/[codigo]" options={{ title: 'Pontos da linha' }} />
        <Stack.Screen name="acompanhar" options={{ title: 'Acompanhar ônibus' }} />
        <Stack.Screen name="sobre" options={{ title: 'Sobre e configurações' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
