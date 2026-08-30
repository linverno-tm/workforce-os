import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { getEnv } from "@/lib/db";

const SESSION_COOKIE = "workforceos_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 kun

export interface SessionPayload {
  managerId: string;
  email: string;
}

async function getSecretKey(): Promise<Uint8Array> {
  const env = await getEnv();
  if (!env.JWT_SECRET) {
    throw new Error("JWT_SECRET sozlanmagan");
  }
  return new TextEncoder().encode(env.JWT_SECRET);
}

export async function createSessionToken(
  payload: SessionPayload
): Promise<string> {
  const key = await getSecretKey();
  return new SignJWT({ managerId: payload.managerId, email: payload.email })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(key);
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const key = await getSecretKey();
    const { payload } = await jwtVerify(token, key);
    if (typeof payload.managerId !== "string" || typeof payload.email !== "string") {
      return null;
    }
    return { managerId: payload.managerId, email: payload.email };
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}
