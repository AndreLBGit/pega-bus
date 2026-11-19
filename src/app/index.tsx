import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { errorMessage, searchLines } from '../api/olhovivo';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { CreditFooter } from '../components/CreditFooter';
import { EmptyState, ErrorState, InfoBanner, LoadingState } from '../components/Feedback';
import { LineCard } from '../components/LineCard';
import { Screen } from '../components/Screen';
import { getTokenInfo } from '../lib/token';
import { colors, font, radius, spacing } from '../theme';
import type { Linha } from '../types/olhovivo';

const SUGGESTIONS = ['875A', 'Paulista', 'Terminal Lapa'];
const MAX_RESULTS = 40;

export default function HomeScreen() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Linha[] | null>(null);
  const [searchedTerm, setSearchedTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasToken, setHasToken] = useState<boolean | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getTokenInfo()
        .then((info) => {
          if (active) setHasToken(Boolean(info.token));
        })
        .catch(() => {
          if (active) setHasToken(true);
        });
      return () => {
        active = false;
      };
    }, []),
  );

  const runSearch = useCallback(
    async (term: string) => {
      const cleaned = term.trim();
      if (!cleaned || loading) return;
      Keyboard.dismiss();
      setQuery(cleaned);
      setSearchedTerm(cleaned);
      setLoading(true);
      setError(null);
      try {
        setResults(await searchLines(cleaned));
      } catch (err) {
        setResults(null);
        setError(errorMessage(err));
      } finally {
        setLoading(false);
      }
    },
    [loading],
  );

  const openLine = (line: Linha) => {
    router.push({
      pathname: '/linha/[codigo]',
      params: {
        codigo: String(line.cl),
        letreiro: line.lt,
        origem: line.tp,
        destino: line.ts,
      },
    });
  };

  return (
    <Screen>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Sobre e configurações"
              hitSlop={12}
              onPress={() => router.push('/sobre')}
            >
              <Text style={styles.headerLink}>Sobre</Text>
            </Pressable>
          ),
        }}
      />

      <View style={styles.hero}>
        <Text style={styles.kicker}>SPTRANS · OLHO VIVO</Text>
        <Text style={styles.heroTitle}>Seu ônibus de São Paulo em tempo real</Text>
        <Text style={styles.heroText}>
          Busque a linha, veja o ponto mais perto de você e receba um aviso quando o ônibus estiver
          chegando.
        </Text>
      </View>

      <Card title="Buscar linha" subtitle="Digite o número da linha, o bairro ou o terminal.">
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Ex.: 875A, Paulista, Terminal Lapa"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          onSubmitEditing={() => void runSearch(query)}
          accessibilityLabel="Número ou nome da linha"
        />
        <Button title="Buscar linha" loading={loading} onPress={() => void runSearch(query)} />
        <View style={styles.suggestions}>
          {SUGGESTIONS.map((suggestion) => (
            <Pressable
              key={suggestion}
              accessibilityRole="button"
              accessibilityLabel={`Buscar ${suggestion}`}
              onPress={() => void runSearch(suggestion)}
              style={({ pressed }) => [styles.suggestion, pressed ? styles.suggestionPressed : null]}
            >
              <Text style={styles.suggestionText}>{suggestion}</Text>
            </Pressable>
          ))}
        </View>
      </Card>

      {hasToken === false ? (
        <InfoBanner
          tone="warning"
          title="Falta configurar o token da SPTrans"
          message="O app precisa do token da API Olho Vivo para buscar linhas e previsões."
        >
          <Button title="Configurar token" variant="secondary" compact onPress={() => router.push('/sobre')} />
        </InfoBanner>
      ) : null}

      {loading ? <LoadingState label="Buscando linhas na SPTrans..." /> : null}

      {error ? <ErrorState message={error} onRetry={() => void runSearch(searchedTerm || query)} /> : null}

      {!loading && !error && results ? (
        results.length > 0 ? (
          <View style={styles.results}>
            <Text style={styles.sectionTitle}>
              {results.length} {results.length === 1 ? 'linha encontrada' : 'linhas encontradas'} para “
              {searchedTerm}”
            </Text>
            {results.slice(0, MAX_RESULTS).map((line) => (
              <LineCard key={`${line.cl}-${line.sl}`} line={line} onPress={() => openLine(line)} />
            ))}
            {results.length > MAX_RESULTS ? (
              <Text style={styles.hint}>
                Mostrando as {MAX_RESULTS} primeiras. Refine a busca para ver outras.
              </Text>
            ) : null}
          </View>
        ) : (
          <EmptyState
            title="Nenhuma linha encontrada"
            description={`Não achamos nada para “${searchedTerm}”. Tente só o número (ex.: 875A) ou o nome do terminal.`}
          />
        )
      ) : null}

      {!results && !loading && !error ? (
        <View style={styles.tips}>
          <Text style={styles.sectionTitle}>Como funciona</Text>
          <Text style={styles.tip}>1. Encontre a linha que você usa.</Text>
          <Text style={styles.tip}>2. O GPS mostra os pontos mais próximos de você.</Text>
          <Text style={styles.tip}>3. Ative o aviso de chegada e o modo viagem.</Text>
        </View>
      ) : null}

      <CreditFooter />
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerLink: {
    color: '#FFFFFF',
    fontSize: font.body,
    fontWeight: '700',
    paddingHorizontal: spacing.sm,
  },
  hero: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  kicker: {
    color: colors.accent,
    fontSize: font.tiny,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: font.title,
    fontWeight: '800',
    lineHeight: 34,
  },
  heroText: {
    color: '#DCE7F9',
    fontSize: font.body,
    lineHeight: 23,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    fontSize: font.body,
    color: colors.text,
    backgroundColor: colors.background,
  },
  suggestions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  suggestion: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    backgroundColor: colors.background,
  },
  suggestionPressed: {
    backgroundColor: colors.primarySoft,
  },
  suggestionText: {
    fontSize: font.small,
    fontWeight: '600',
    color: colors.primary,
  },
  results: {
    gap: spacing.sm,
  },
  sectionTitle: {
    fontSize: font.body,
    fontWeight: '700',
    color: colors.text,
  },
  hint: {
    fontSize: font.small,
    color: colors.textMuted,
    lineHeight: 20,
  },
  tips: {
    gap: spacing.sm,
  },
  tip: {
    fontSize: font.small,
    color: colors.textMuted,
    lineHeight: 21,
  },
});
