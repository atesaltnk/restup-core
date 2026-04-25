import { NextResponse, type NextRequest } from "next/server";
import { verifySession } from "@/lib/auth";
import {
  APP_URL,
  DEFAULT_RESTAURANT_SLUG,
  SESSION_COOKIE_NAME,
  TENANT_BASE_DOMAIN,
} from "@/lib/env";
import { normalizeLocale } from "@/lib/i18n";

const PUBLIC_FILE = /\.(.*)$/;

function getConfiguredBaseDomain() {
  if (TENANT_BASE_DOMAIN) {
    return TENANT_BASE_DOMAIN;
  }

  try {
    return new URL(APP_URL).hostname.toLowerCase();
  } catch {
    return null;
  }
}

function inferRestaurantSlug(request: NextRequest) {
  const host = request.headers.get("host") ?? "";
  const [hostnamePart] = host.split(":");
  const hostname = hostnamePart.toLowerCase();

  if (
    !hostname ||
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "0.0.0.0"
  ) {
    return DEFAULT_RESTAURANT_SLUG;
  }

  const baseDomain = getConfiguredBaseDomain();

  if (!baseDomain || hostname === baseDomain || hostname === `www.${baseDomain}`) {
    return DEFAULT_RESTAURANT_SLUG;
  }

  if (hostname.endsWith(`.${baseDomain}`)) {
    const subdomain = hostname.slice(0, -(baseDomain.length + 1));
    const firstLabel = subdomain
      .split(".")
      .find((segment) => segment && segment !== "www");

    if (firstLabel) {
      return firstLabel;
    }
  }

  return DEFAULT_RESTAURANT_SLUG;
}

async function hasValidSession(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return false;
  }

  return Boolean(await verifySession(token));
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/sites") ||
    pathname === "/favicon.ico" ||
    PUBLIC_FILE.test(pathname)
  ) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/admin")) {
    const sessionIsValid = await hasValidSession(request);

    if (pathname !== "/admin/login" && !sessionIsValid) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }

    return NextResponse.next();
  }

  const tenantSlug = inferRestaurantSlug(request);
  const target = request.nextUrl.clone();
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(
    "x-restup-locale",
    normalizeLocale(request.nextUrl.searchParams.get("lang")),
  );

  target.pathname = `/sites/${tenantSlug}${pathname === "/" ? "" : pathname}`;

  return NextResponse.rewrite(target, {
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: ["/((?!.*\\..*|_next).*)", "/"],
};
