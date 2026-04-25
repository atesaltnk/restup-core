import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { jwtVerify, SignJWT } from "jose";
import { getSessionSecret, IS_PRODUCTION, SESSION_COOKIE_NAME } from "@/lib/env";
import type { AdminSession } from "@/lib/types";

const sessionSecret = new TextEncoder().encode(getSessionSecret());

export async function signSession(payload: AdminSession) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(sessionSecret);
}

export async function verifySession(token: string) {
  try {
    const { payload } = await jwtVerify(token, sessionSecret);
    return payload as unknown as AdminSession;
  } catch {
    return null;
  }
}

export async function getSession() {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  return verifySession(token);
}

export async function setSession(payload: AdminSession) {
  const token = await signSession(payload);

  (await cookies()).set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: IS_PRODUCTION,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSession() {
  (await cookies()).delete(SESSION_COOKIE_NAME);
}

export async function requireAdminSession() {
  const session = await getSession();

  if (!session) {
    redirect("/admin/login");
  }

  return session;
}
