import type { AuthResponse, LetterData, LetterResponse } from '../types';

const NEON_DATA_API_URL =
  'https://ep-falling-night-b67vy9lb.apirest.c-2.sa-east-1.aws.neon.tech/neondb/rest/v1';
const NEON_AUTH_ANON_URL =
  'https://ep-falling-night-b67vy9lb.neonauth.c-2.sa-east-1.aws.neon.tech/neondb/auth/token/anonymous';

const SESSION_STORAGE_KEY = 'carta_papa_noel_session_token_v1';

let cachedAnonJwt: string | null = null;
let cachedAnonJwtExpiry = 0;

function decodeJwtExp(token: string): number {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return Date.now() + 5 * 60 * 1000;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    if (typeof payload.exp === 'number') {
      return payload.exp * 1000;
    }
  } catch {
    // ignore decode issues
  }
  return Date.now() + 8 * 60 * 1000;
}

async function getAnonJwt(forceRefresh = false): Promise<string> {
  if (!forceRefresh && cachedAnonJwt && Date.now() < cachedAnonJwtExpiry - 30_000) {
    return cachedAnonJwt;
  }

  const res = await fetch(NEON_AUTH_ANON_URL, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  if (!res.ok) {
    throw new Error('No se pudo conectar con el servidor navideño. Intentá nuevamente.');
  }

  const data = (await res.json()) as { token?: string };
  if (!data.token) {
    throw new Error('No se obtuvo autorización temporal del servidor.');
  }

  cachedAnonJwt = data.token;
  cachedAnonJwtExpiry = decodeJwtExp(data.token);
  return data.token;
}

async function callRpc<T>(fnName: string, params: Record<string, unknown> = {}): Promise<T> {
  const attempt = async (forceRefresh: boolean) => {
    const jwt = await getAnonJwt(forceRefresh);
    return fetch(`${NEON_DATA_API_URL}/rpc/${fnName}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${jwt}`,
      },
      body: JSON.stringify(params),
    });
  };

  let res = await attempt(false);
  if (res.status === 401) {
    res = await attempt(true);
  }

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(
      `Error al comunicarse con la base de datos (${res.status})${text ? `: ${text.slice(0, 120)}` : ''}`
    );
  }

  return (await res.json()) as T;
}

export function getSavedSessionToken(): string | null {
  try {
    return localStorage.getItem(SESSION_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function saveSessionToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(SESSION_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // ignore storage quota errors
  }
}

export async function registerAccount(username: string, password: string): Promise<AuthResponse> {
  const res = await callRpc<AuthResponse>('register_account', {
    p_username: username,
    p_password: password,
  });
  if (res.ok && res.token) {
    saveSessionToken(res.token);
  }
  return res;
}

export async function loginAccount(username: string, password: string): Promise<AuthResponse> {
  const res = await callRpc<AuthResponse>('login_account', {
    p_username: username,
    p_password: password,
  });
  if (res.ok && res.token) {
    saveSessionToken(res.token);
  }
  return res;
}

export async function logoutAccount(): Promise<void> {
  const token = getSavedSessionToken();
  saveSessionToken(null);
  if (token) {
    try {
      await callRpc('logout_account', { p_token: token });
    } catch {
      // ignore network failure on logout
    }
  }
}

export async function fetchMyLetter(): Promise<LetterResponse> {
  const token = getSavedSessionToken();
  if (!token) {
    return { ok: false, error: 'Sin sesión activa.' };
  }
  const res = await callRpc<LetterResponse>('get_my_letter', { p_token: token });
  if (!res.ok) {
    saveSessionToken(null);
  }
  return res;
}

export async function saveMyLetter(letter: LetterData): Promise<LetterResponse> {
  const token = getSavedSessionToken();
  if (!token) {
    return { ok: false, error: 'Tu sesión expiró. Volvé a iniciar sesión.' };
  }

  return callRpc<LetterResponse>('save_my_letter', {
    p_token: token,
    p_salutation: letter.salutation,
    p_sender_name: letter.sender_name,
    p_city: letter.city,
    p_letter_date: letter.letter_date,
    p_intro: letter.intro,
    p_body: letter.body,
    p_closing: letter.closing,
    p_signature: letter.signature,
    p_seal_style: letter.seal_style,
    p_paper_style: letter.paper_style,
    p_wishes: letter.wishes,
  });
}

export async function fetchPublicLetter(slug: string): Promise<LetterResponse> {
  return callRpc<LetterResponse>('get_public_letter', { p_slug: slug });
}

export function buildPublicShareUrl(shareSlug: string): string {
  const slug = encodeURIComponent(shareSlug);
  if (window.location.hostname.endsWith('vercel.app')) {
    return `${window.location.origin}/c/${slug}`;
  }
  // Use our Vercel /c/<slug> link by default so WhatsApp always gets the rich QR OpenGraph preview!
  return `https://carta-papa-noel-navidad.vercel.app/c/${slug}`;
}
