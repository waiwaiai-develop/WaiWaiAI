import { NextRequest, NextResponse } from 'next/server';

/**
 * Temporary site-wide Basic Auth gate.
 *
 * Set SITE_GATE_ENABLED=false in the public environment to lift the
 * temporary gate without deleting the credentials needed for rollback.
 */
const GATE_USER = process.env.SITE_GATE_USER ?? 'waiwai';
const GATE_PASSWORD = process.env.SITE_GATE_PASSWORD;

export function middleware(req: NextRequest) {
  if (!GATE_PASSWORD || process.env.SITE_GATE_ENABLED === 'false') {
    return NextResponse.next();
  }

  const auth = req.headers.get('authorization');

  if (auth?.startsWith('Basic ')) {
    const decoded = atob(auth.slice(6));
    const sep = decoded.indexOf(':');
    const user = decoded.slice(0, sep);
    const password = decoded.slice(sep + 1);

    if (user === GATE_USER && password === GATE_PASSWORD) {
      return NextResponse.next();
    }
  }

  return new NextResponse('Authentication required', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Restricted", charset="UTF-8"',
    },
  });
}

export const config = {
  // Apply to all routes except Next internals and common static assets.
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|txt|xml|woff|woff2|ttf)$).*)'],
};
