export const DEFAULT_RESTAURANT_SLUG =
  process.env.DEFAULT_RESTAURANT_SLUG ?? "rest-up-client";

export const SESSION_COOKIE_NAME = "restup.session";

export const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const TENANT_BASE_DOMAIN =
  process.env.TENANT_BASE_DOMAIN?.trim().toLowerCase() || null;

export const IS_PRODUCTION = process.env.NODE_ENV === "production";

export function isDatabaseConfigured() {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export function getSessionSecret() {
  const secret = process.env.SESSION_SECRET?.trim();
  return secret || "restup-dev-session-secret-change-me";
}
