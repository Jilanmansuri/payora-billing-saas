import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/jwt';

const PROTECTED_APP_PREFIXES = [
  '/dashboard',
  '/customers',
  '/products',
  '/subscriptions',
  '/invoices',
  '/payments',
  '/analytics',
  '/settings',
];

const AUTH_ROUTES = ['/login', '/signup'];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? await verifySessionToken(token) : null;

  // 1. Protect private API routes (everything under /api/* except /api/auth/*)
  if (pathname.startsWith('/api/') && !pathname.startsWith('/api/auth/')) {
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Authentication required. Please sign in.' },
        { status: 401 }
      );
    }
    return NextResponse.next();
  }

  // 2. Redirect authenticated users away from /login and /signup
  if (AUTH_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`))) {
    if (session) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
    return NextResponse.next();
  }

  // 3. Protect dashboard / SaaS workspace routes
  const isProtectedAppRoute = PROTECTED_APP_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (isProtectedAppRoute && !session) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/customers/:path*',
    '/products/:path*',
    '/subscriptions/:path*',
    '/invoices/:path*',
    '/payments/:path*',
    '/analytics/:path*',
    '/settings/:path*',
    '/login',
    '/signup',
    '/api/:path*',
  ],
};
