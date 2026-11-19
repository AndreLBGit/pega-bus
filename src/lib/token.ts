import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@pegabus/sptrans-token';
const ENV_TOKEN = (process.env.EXPO_PUBLIC_SPTRANS_TOKEN ?? '').trim();

export type TokenSource = 'app' | 'env' | 'none';

export type TokenInfo = {
  token: string | null;
  source: TokenSource;
};

export async function getToken(): Promise<string | null> {
  const stored = (await AsyncStorage.getItem(STORAGE_KEY))?.trim();
  if (stored) return stored;
  return ENV_TOKEN || null;
}

export async function getTokenInfo(): Promise<TokenInfo> {
  const stored = (await AsyncStorage.getItem(STORAGE_KEY))?.trim();
  if (stored) return { token: stored, source: 'app' };
  if (ENV_TOKEN) return { token: ENV_TOKEN, source: 'env' };
  return { token: null, source: 'none' };
}

export async function saveToken(token: string): Promise<void> {
  const cleaned = token.trim();
  if (!cleaned) throw new Error('Cole um token antes de salvar.');
  await AsyncStorage.setItem(STORAGE_KEY, cleaned);
}

export async function clearSavedToken(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
}

export function maskToken(token: string): string {
  if (token.length <= 10) return '••••••';
  return `${token.slice(0, 6)}••••${token.slice(-4)}`;
}
