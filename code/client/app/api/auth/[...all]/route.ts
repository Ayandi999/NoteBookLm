import { NextRequest } from 'next/server';

const SERVER_URL = process.env.NEXT_PUBLIC_BETTER_AUTH_URL || 'http://localhost:8081';

async function handler(req: NextRequest) {
  const url = new URL(req.nextUrl.pathname + req.nextUrl.search, SERVER_URL);
  const headers = new Headers(req.headers);
  headers.set('host', new URL(SERVER_URL).host);

  const requestInit: RequestInit = {
    method: req.method,
    headers,
    redirect: 'manual',
  };

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    requestInit.body = req.body;
    // @ts-expect-error duplex is required in Node fetch when body is a stream
    requestInit.duplex = 'half';
  }

  return fetch(url.toString(), requestInit);
}

export { handler as GET, handler as POST };
