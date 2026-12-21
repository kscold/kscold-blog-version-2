import { NextResponse, type NextRequest } from 'next/server';
import { SITE_URL } from '@/shared/lib/seo/constants';
import { GAME_POSTER, LANDING_COPY, resolveLanguage } from '@/widgets/coldingblox';

// 백엔드의 자동 요청 분류 중 공유 미리보기 요청만 고른다. 인앱 브라우저는 그대로 이동한다.
const PREVIEW_AGENT =
  /facebookexternalhit|meta-externalagent|twitterbot|kakaotalk-scrap|discordbot|slackbot|telegrambot|whatsapp\/|linkedinbot|embedly|skypeuripreview/i;
const GAME = 'https://www.roblox.com/games/133324095605874/Sand-Worm-Escape';
const HUB = SITE_URL + '/coldingblox';

function previewDestination(code: string, target: string) {
  if (/^cb-(ig|x|yt|tt)$/.test(code) && (target === '/coldingblox' || target === HUB)) return HUB;
  if (/^(sw-(ig|x|yt|tt)|lp-play)$/.test(code) && target === GAME) return GAME;
  return null;
}

function escapeText(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function coldingbloxPreview(request: NextRequest, code: string, target: string) {
  if (request.method !== 'GET' || !PREVIEW_AGENT.test(request.headers.get('user-agent') ?? ''))
    return null;
  const destination = previewDestination(code, target);
  if (!destination) return null;

  const lang = resolveLanguage(undefined, request.headers.get('accept-language'));
  const copy = LANDING_COPY[lang];
  const title = escapeText(copy.gameName + ' | ColdingBlox');
  const description = escapeText(copy.gameSummary);
  const image = SITE_URL + GAME_POSTER;
  const alt = escapeText(copy.posterAlt);
  const html = `<!doctype html><html lang="${lang}"><head>
    <meta charset="utf-8"><title>${title}</title>
    <meta property="og:type" content="website">
    <meta property="og:url" content="${SITE_URL}/go/${code}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:image" content="${image}">
    <meta property="og:image:width" content="1920">
    <meta property="og:image:height" content="1080">
    <meta property="og:image:alt" content="${alt}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${title}">
    <meta name="twitter:description" content="${description}">
    <meta name="twitter:image" content="${image}">
    <meta name="twitter:image:alt" content="${alt}">
    <link rel="canonical" href="${destination}">
    </head><body><a href="${destination}">${title}</a></body></html>`;
  return new NextResponse(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
      Vary: 'User-Agent, Accept-Language',
    },
  });
}
