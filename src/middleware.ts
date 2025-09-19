// src/middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from '@/lib/jwt';

export async function middleware(req: NextRequest) {
  const token = req.headers.get('authorization')?.split(' ')[1];

  if (!token) {
    return NextResponse.json({ error: 'Unauthorized: No token provided' }, { status: 401 });
  }

  try {
    const decoded = await verifyToken(token);
    // Attach decoded user info to the request headers to be used in API routes
    const requestHeaders = new Headers(req.headers);
    requestHeaders.set('X-User-Info', JSON.stringify(decoded));

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Unauthorized: Invalid token' }, { status: 401 });
  }
}

// This config specifies which routes the middleware should run on.
export const config = {
  matcher: [
    /*
     * Match all API routes except for the ones starting with:
     * - api/auth/login (the login route)
     * - api/health (the health check route)
     */
    '/api/((?!auth/login|health).*)',
  ],
};