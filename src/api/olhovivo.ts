import { Platform } from 'react-native';
import { getToken } from '../lib/token';
import type { Linha, Parada, PrevisaoParada } from '../types/olhovivo';

const BASE_URL = 'https://api.olhovivo.sptrans.com.br/v2.1';
const REQUEST_TIMEOUT_MS = 15_000;

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

let authenticatedToken: string | null = null;
let loginPromise: Promise<void> | null = null;

async function fetchFromApi(path: string, init: RequestInit = {}): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(`${BASE_URL}${path}`, {
      ...init,
      signal: controller.signal,
      credentials: 'include',
      headers: { Accept: 'application/json', ...init.headers },
    });
  } catch {
    if (controller.signal.aborted) {
      throw new ApiError('A API Olho Vivo demorou demais para responder. Tente de novo.');
    }
    if (Platform.OS === 'web') {
      throw new ApiError(
        'A API Olho Vivo bloqueia chamadas feitas pelo navegador (CORS). Abra o PegaBus no celular pelo Expo Go.',
      );
    }
    throw new ApiError('Sem conexão com a API Olho Vivo. Confira sua internet.');
  } finally {
    clearTimeout(timeout);
  }
}

async function loginWithToken(token: string): Promise<void> {
  const response = await fetchFromApi(`/Login/Autenticar?token=${encodeURIComponent(token)}`, {
    method: 'POST',
    body: '',
  });
  if (!response.ok) {
    throw new ApiError(`Falha ao entrar na API Olho Vivo (HTTP ${response.status}).`, response.status);
  }
  const loggedIn = (await response.json()) === true;
  if (!loggedIn) {
    throw new ApiError('Token recusado pela SPTrans. Confira o token na tela "Sobre".', 401);
  }
}

async function authenticate(): Promise<void> {
  const token = await getToken();
  if (!token) {
    throw new ApiError('Token da SPTrans não configurado. Abra "Sobre" e cole o seu token.', 401);
  }
  if (authenticatedToken === token) return;
  if (!loginPromise) {
    loginPromise = loginWithToken(token).then(() => {
      authenticatedToken = token;
    });
  }
  try {
    await loginPromise;
  } finally {
    loginPromise = null;
  }
}

async function readJson<T>(response: Response): Promise<T> {
  const body = await response.text();
  return (body ? JSON.parse(body) : null) as T;
}

async function getJson<T>(path: string): Promise<T> {
  await authenticate();
  let response = await fetchFromApi(path);

  if (response.status === 401 || response.status === 403) {
    authenticatedToken = null;
    await authenticate();
    response = await fetchFromApi(path);
  }

  if (!response.ok) {
    throw new ApiError(`A API Olho Vivo respondeu HTTP ${response.status}. Tente de novo.`, response.status);
  }
  return readJson<T>(response);
}

export async function testToken(token: string): Promise<void> {
  const cleaned = token.trim();
  if (!cleaned) throw new ApiError('Cole um token antes de salvar.', 401);
  await loginWithToken(cleaned);
  authenticatedToken = cleaned;
}

export async function searchLines(term: string): Promise<Linha[]> {
  const data = await getJson<Linha[] | null>(`/Linha/Buscar?termosBusca=${encodeURIComponent(term)}`);
  return data ?? [];
}

export async function getLineStops(codigoLinha: number): Promise<Parada[]> {
  const data = await getJson<Parada[] | null>(`/Parada/BuscarParadasPorLinha?codigoLinha=${codigoLinha}`);
  return data ?? [];
}

export async function getStopForecast(codigoParada: number, codigoLinha: number): Promise<PrevisaoParada | null> {
  return getJson<PrevisaoParada | null>(`/Previsao?codigoParada=${codigoParada}&codigoLinha=${codigoLinha}`);
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return 'Algo deu errado. Tente de novo.';
}
