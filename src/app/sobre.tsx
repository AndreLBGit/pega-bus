import Constants from 'expo-constants';
import * as Location from 'expo-location';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Linking, StyleSheet, Text, TextInput, View } from 'react-native';
import { errorMessage, testToken } from '../api/olhovivo';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { CreditFooter } from '../components/CreditFooter';
import { Screen } from '../components/Screen';
import {
  getNotificationPermissionInfo,
  notifyNow,
  requestNotificationPermission,
  type PermissionInfo,
} from '../lib/notifications';
import { clearSavedToken, getTokenInfo, maskToken, saveToken, type TokenInfo } from '../lib/token';
import { colors, font, radius, spacing } from '../theme';

const DEVELOPER_URL = 'https://www.sptrans.com.br/desenvolvedores/';

const SOURCE_LABELS: Record<TokenInfo['source'], string> = {
  app: 'Salvo neste aparelho',
  env: 'Vindo do arquivo .env',
  none: 'Nenhum token configurado',
};

const STATE_LABELS: Record<PermissionInfo['state'], string> = {
  granted: 'Concedida',
  denied: 'Negada',
  undetermined: 'Ainda não solicitada',
};

export default function AboutScreen() {
  const [tokenInfo, setTokenInfo] = useState<TokenInfo | null>(null);
  const [tokenInput, setTokenInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [gps, setGps] = useState<PermissionInfo | null>(null);
  const [notifications, setNotifications] = useState<PermissionInfo | null>(null);

  const loadStatuses = useCallback(async () => {
    setTokenInfo(await getTokenInfo());
    const gpsPermission = await Location.getForegroundPermissionsAsync();
    setGps({ state: gpsPermission.status, canAskAgain: gpsPermission.canAskAgain });
    setNotifications(await getNotificationPermissionInfo());
  }, []);

  useEffect(() => {
    void loadStatuses();
  }, [loadStatuses]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await testToken(tokenInput);
      await saveToken(tokenInput);
      setTokenInput('');
      await loadStatuses();
      Alert.alert('Token válido', 'Conexão com a API Olho Vivo confirmada.');
    } catch (err) {
      await loadStatuses();
      Alert.alert('Token não aceito', errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = () => {
    Alert.alert('Remover token salvo', 'O app volta a usar o token do arquivo .env, se existir.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: () => {
          void clearSavedToken().then(loadStatuses);
        },
      },
    ]);
  };

  const requestGps = async () => {
    if (gps?.state === 'granted' || gps?.canAskAgain === false) {
      await Linking.openSettings();
      return;
    }
    await Location.requestForegroundPermissionsAsync();
    await loadStatuses();
  };

  const requestNotifications = async () => {
    if (notifications?.state === 'granted' || notifications?.canAskAgain === false) {
      await Linking.openSettings();
      return;
    }
    await requestNotificationPermission();
    await loadStatuses();
  };

  const sendTestNotification = async () => {
    const granted = await requestNotificationPermission();
    if (!granted) {
      Alert.alert('Sem permissão', 'Autorize as notificações do PegaBus para ver o teste.');
      await loadStatuses();
      return;
    }
    await notifyNow('PegaBus', 'Assim você vai receber o aviso do seu ônibus.');
    await loadStatuses();
  };

  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <Screen>
      <Card title="O que é o PegaBus">
        <Text style={styles.paragraph}>
          O PegaBus mostra, em tempo real, quanto falta para o seu ônibus chegar ao ponto que você
          escolher em São Paulo — e avisa quando é hora de se levantar.
        </Text>
        <View style={styles.bullets}>
          <Text style={styles.bullet}>· GPS: encontra o ponto mais próximo de você e mede a distância até o ponto de descida.</Text>
          <Text style={styles.bullet}>· API Olho Vivo: usa as previsões de chegada da SPTrans para a sua linha.</Text>
          <Text style={styles.bullet}>· Avisos: notificação local e vibração quando o ônibus está perto e a 400 m do destino.</Text>
        </View>
      </Card>

      <Card
        title="Token da SPTrans"
        subtitle="O token libera o acesso à API Olho Vivo. Ele fica salvo apenas neste aparelho."
      >
        <View style={styles.tokenBox}>
          <Text style={styles.tokenSource}>{SOURCE_LABELS[tokenInfo?.source ?? 'none']}</Text>
          <Text style={styles.tokenValue}>
            {tokenInfo?.token ? maskToken(tokenInfo.token) : '—'}
          </Text>
        </View>

        <TextInput
          value={tokenInput}
          onChangeText={setTokenInput}
          placeholder="Cole aqui o seu token"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          autoCapitalize="none"
          autoCorrect={false}
          secureTextEntry
          accessibilityLabel="Token da API Olho Vivo"
        />
        <Button
          title="Salvar e testar token"
          onPress={() => void handleSave()}
          loading={saving}
          disabled={!tokenInput.trim()}
        />
        {tokenInfo?.source === 'app' ? (
          <Button title="Remover token salvo" variant="ghost" compact onPress={handleRemove} />
        ) : null}
        <Button
          title="Como criar meu token na SPTrans"
          variant="secondary"
          compact
          onPress={() => void Linking.openURL(DEVELOPER_URL)}
        />
      </Card>

      <Card title="Permissões" subtitle="O PegaBus usa localização e notificações só com o app aberto.">
        <View style={styles.permissionRow}>
          <View style={styles.permissionText}>
            <Text style={styles.permissionLabel}>Localização (GPS)</Text>
            <Text
              style={[
                styles.permissionState,
                gps?.state === 'granted' ? styles.stateOk : styles.stateWarn,
              ]}
            >
              {gps ? STATE_LABELS[gps.state] : 'Verificando...'}
            </Text>
          </View>
          <Button
            title={gps?.state === 'granted' ? 'Configurações' : 'Permitir'}
            variant="secondary"
            compact
            onPress={() => void requestGps()}
          />
        </View>

        <View style={styles.permissionRow}>
          <View style={styles.permissionText}>
            <Text style={styles.permissionLabel}>Notificações</Text>
            <Text
              style={[
                styles.permissionState,
                notifications?.state === 'granted' ? styles.stateOk : styles.stateWarn,
              ]}
            >
              {notifications ? STATE_LABELS[notifications.state] : 'Verificando...'}
            </Text>
          </View>
          <Button
            title={notifications?.state === 'granted' ? 'Configurações' : 'Permitir'}
            variant="secondary"
            compact
            onPress={() => void requestNotifications()}
          />
        </View>

        <Button
          title="Enviar notificação de teste"
          variant="secondary"
          compact
          onPress={() => void sendTestNotification()}
        />
      </Card>

      <Card title="Sobre o projeto">
        <Text style={styles.paragraph}>
          Projeto acadêmico da Global Solution 2026.2 — Cross-Platform Application Development
          (FIAP), feito com React Native e Expo.
        </Text>
        <Text style={styles.paragraph}>
          Dados de transporte público fornecidos pela SPTrans por meio da API Olho Vivo. O PegaBus
          não é um app oficial da SPTrans.
        </Text>
        <Text style={styles.version}>Versão {version}</Text>
      </Card>

      <CreditFooter />
    </Screen>
  );
}

const styles = StyleSheet.create({
  paragraph: {
    fontSize: font.body,
    color: colors.text,
    lineHeight: 23,
  },
  bullets: {
    gap: spacing.xs,
  },
  bullet: {
    fontSize: font.small,
    color: colors.textMuted,
    lineHeight: 21,
  },
  tokenBox: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 2,
  },
  tokenSource: {
    fontSize: font.tiny,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  tokenValue: {
    fontSize: font.body,
    fontWeight: '700',
    color: colors.text,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 13,
    fontSize: font.body,
    color: colors.text,
    backgroundColor: colors.background,
  },
  permissionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  permissionText: {
    flex: 1,
    gap: 2,
  },
  permissionLabel: {
    fontSize: font.body,
    fontWeight: '600',
    color: colors.text,
  },
  permissionState: {
    fontSize: font.small,
    fontWeight: '600',
  },
  stateOk: {
    color: colors.success,
  },
  stateWarn: {
    color: colors.warningText,
  },
  version: {
    fontSize: font.small,
    color: colors.textMuted,
  },
});
