import { NextResponse, type NextRequest } from 'next/server';
import { API_BASE_URL } from '@/shared/lib/seo/constants';

// 짧은 주소는 매번 서버가 판단해야 집계가 맞다. 캐시하지 않는다.
export const dynamic = 'force-dynamic';

const CODE_PATTERN = /^[a-z0-9][a-z0-9-]{0,39}$/i;
const FORWARDED_HEADERS = ['user-agent', 'referer', 'x-real-ip', 'x-forwarded-for'] as const;

/** 백엔드가 정한 목적지로 302 이동한다. 집계와 크롤러 판별은 백엔드가 맡는다. */
async function redirectShortLink(request: NextRequest, code: string) {
  const fallback = new URL('/', request.url);
  if (!CODE_PATTERN.test(code)) return NextResponse.redirect(fallback, 302);

  const headers = new Headers();
  for (const name of FORWARDED_HEADERS) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  try {
    const apiBase = process.env.API_INTERNAL_URL || API_BASE_URL;
    const response = await fetch(`${apiBase}/go/${encodeURIComponent(code)}`, {
      method: request.method === 'HEAD' ? 'HEAD' : 'GET',
      headers,
      redirect: 'manual',
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    });
    const location = response.headers.get('location');
    const target = location ? new URL(location, request.url) : fallback;
    return withNoStore(NextResponse.redirect(target, 302));
  } catch {
    // 백엔드가 잠시 멈춰도 방문자를 빈 화면에 두지 않는다.
    return withNoStore(NextResponse.redirect(fallback, 302));
  }
}

function withNoStore(response: NextResponse) {
  response.headers.set('Cache-Control', 'no-store');
  response.headers.set('X-Robots-Tag', 'noindex');
  return response;
}

type RouteContext = { params: Promise<{ code: string }> };

export async function GET(request: NextRequest, { params }: RouteContext) {
  return redirectShortLink(request, (await params).code);
}

export async function HEAD(request: NextRequest, { params }: RouteContext) {
  return redirectShortLink(request, (await params).code);
}
