import { SignJWT, jwtVerify } from 'jose';

export const SESSION_COOKIE_NAME = 'billora_session';

export interface SessionPayload {
  userId: string;
  email: string;
  fullName: string;
  companyName?: string;
  role: 'admin' | 'member';
}

function getSecretKey(): Uint8Array {
  const secret =
    process.env.JWT_SECRET?.trim() ||
    'billora-saas-default-jwt-secret-2026-configure-in-env';
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    userId: payload.userId,
    email: payload.email,
    fullName: payload.fullName,
    companyName: payload.companyName || '',
    role: payload.role,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.userId || !payload.email || !payload.fullName) {
      return null;
    }
    return {
      userId: String(payload.userId),
      email: String(payload.email),
      fullName: String(payload.fullName),
      companyName: payload.companyName ? String(payload.companyName) : '',
      role: payload.role === 'member' ? 'member' : 'admin',
    };
  } catch {
    return null;
  }
}
