import { NextResponse, type NextRequest } from 'next/server';
import { SITE_URL } from '@/shared/lib/seo/constants';
import { COLDINGBLOX_GAMES, LANDING_COPY, resolveLanguage } from '@/widgets/coldingblox';

// 백엔드의 자동 요청 분류 중 공유 미리보기 요청만 고른다. 인앱 브라우저는 그대로 이동한다.
const PREVIEW_AGENT =
  /facebookexternalhit|meta-externalagent|twitterbot|kakaotalk-scrap|discordbot|slackbot|telegrambot|whatsapp\/|linkedinbot|embedly|skypeuripreview/i;
const HUB_PATH = '/coldingblox';
const HUB = SITE_URL + HUB_PATH;

/** 짧은 주소가 실제로 가는 곳을 확인하고, 링크 모음이나 게임에 맞는 카드 내용을 고른다. */
function previewCard(code: string, target: string, request: NextRequest) {
  const lang = resolveLanguage(undefined, request.headers.get('accept-language'));
  if (/^cb-(ig|x|yt|tt)$/.test(code) && (target === HUB_PATH || target === HUB)) {
    const cover = COLDINGBLOX_GAMES[0].copy[lang];
    return { ...LANDING_COPY[lang], lang, destination: HUB, cover };
  }
  const game = COLDINGBLOX_GAMES.find(
    item => item.shareCodes.includes(code) && item.robloxUrl === target
  );
  if (!game) return null;
  const cover = game.copy[lang];
  const title = cover.name + ' | ColdingBlox';
  return { title, description: cover.summary, lang, destination: game.robloxUrl, cover };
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
  const card = previewCard(code, target, request);
  if (!card) return null;

  const { lang, destination } = card;
  const title = escapeText(card.title);
  const description = escapeText(card.description);
  const image = SITE_URL + card.cover.poster;
  const alt = escapeText(card.cover.posterAlt);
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
