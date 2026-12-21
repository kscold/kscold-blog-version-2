import { NextResponse, type NextRequest } from 'next/server';
import { coldingbloxPreview } from './coldingbloxPreview';
import { API_BASE_URL } from '@/shared/lib/seo/constants';

// 짧은 주소는 매번 서버가 판단해야 집계가 맞다. 캐시하지 않는다.
export const dynamic = 'force-dynamic';

const FALLBACK_PATH = '/';
const CODE_PATTERN = /^[a-z0-9][a-z0-9-]{0,39}$/i;
const FORWARDED_HEADERS = [
  'user-agent',
  'referer',
  'accept-language',
  'x-real-ip',
  'x-forwarded-for',
] as const;

/** 백엔드가 정한 목적지로 302 이동한다. 집계와 크롤러 판별은 백엔드가 맡는다. */
async function redirectShortLink(request: NextRequest, code: string) {
  if (!CODE_PATTERN.test(code)) return redirectTo(FALLBACK_PATH);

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
    const location = response.headers.get('location') || FALLBACK_PATH;
    const preview = response.status === 302 ? coldingbloxPreview(request, code, location) : null;
    return preview ?? redirectTo(location);
  } catch {
    // 백엔드가 잠시 멈춰도 방문자를 빈 화면에 두지 않는다.
    return redirectTo(FALLBACK_PATH);
  }
}

/**
 * 내부 경로는 상대 주소 그대로 Location에 둔다. 서버 안에서 본 request.url은 컨테이너 주소(0.0.0.0:3000)라
 * 절대 주소로 바꾸면 방문자가 엉뚱한 곳으로 간다.
 */
function redirectTo(location: string) {
  return new NextResponse(null, {
    status: 302,
    headers: {
      Location: location,
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
      Vary: 'User-Agent, Accept-Language',
    },
  });
}

type RouteContext = { params: Promise<{ code: string }> };

export async function GET(request: NextRequest, { params }: RouteContext) {
  return redirectShortLink(request, (await params).code);
}

export async function HEAD(request: NextRequest, { params }: RouteContext) {
  return redirectShortLink(request, (await params).code);
}
