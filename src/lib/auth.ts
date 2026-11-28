import { SignJWT, jwtVerify } from 'jose';
import type { AuthPayload } from '@/types';
import { cookies } from 'next/headers';

const secret = new TextEncoder().encode(process.env.JWT_SECRET ?? 'fallback-secret');
export const COOKIE_NAME       = 'pbs_auth';
export const ADMIN_COOKIE_NAME = 'pbs_admin_auth';
const EXPIRY = '7d';

export async function signToken(payload: AuthPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(EXPIRY)
    .sign(secret);
}

export async function verifyToken(token: string): Promise<AuthPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload as unknown as AuthPayload;
  } catch { return null; }
}

export async function getAuthFromCookies(): Promise<AuthPayload | null> {
  const store = cookies();
  const adminToken = store.get(ADMIN_COOKIE_NAME)?.value;
  if (adminToken) {
    const p = await verifyToken(adminToken);
    if (p?.role === 'admin') return p;
  }
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}