import { cookies, headers } from 'next/headers';
import {
  SESSION_COOKIE_NAME,
  SessionPayload,
  signSessionToken,
  verifySessionToken,
} from './jwt';

const SEVEN_DAYS_SECONDS = 60 * 60 * 24 * 7;

async function isSecureRequest(): Promise<boolean> {
  try {
    const hdrs = await headers();
    const proto = hdrs.get('x-forwarded-proto');
    if (proto) {
      return proto.split(',')[0].trim().toLowerCase() === 'https';
    }
    const origin = hdrs.get('origin') || hdrs.get('referer') || '';
    if (origin.startsWith('https://')) {
      return true;
    }
    const host = hdrs.get('host') || '';
    if (host.startsWith('localhost') || host.startsWith('127.0.0.1')) {
      return false;
    }
  } catch {
    // Fallback if headers() is unavailable
  }
  return process.env.NODE_ENV === 'production' && Boolean(process.env.VERCEL);
}

export async function setSessionCookie(payload: SessionPayload): Promise<string> {
  const token = await signSessionToken(payload);
  const cookieStore = await cookies();
  const secure = await isSecureRequest();

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge: SEVEN_DAYS_SECONDS,
  });

  return token;
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  const secure = await isSecureRequest();

  cookieStore.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge: 0,
  });
}

export async function getSessionUser(): Promise<SessionPayload | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;
    return await verifySessionToken(token);
  } catch {
    return null;
  }
}
