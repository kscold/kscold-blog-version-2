// ColdingBlox 링크 모음의 버튼 목록. 버튼은 모두 짧은 주소(/go/코드)를 거쳐 누른 수를 센다.
// 채널을 더하려면 관리자 "짧은 주소" 화면에서 코드를 만든 뒤 여기에 한 줄을 더한다.

export type ColdingBloxLanguage = 'ko' | 'en';

export type ChannelIconName = 'youtube' | 'tiktok' | 'instagram' | 'x' | 'threads' | 'roblox';

export interface ColdingBloxChannel {
  code: string;
  icon: ChannelIconName;
  name: string;
  handle: string;
}

export const PLAY_LINK_CODE = 'lp-play';

export const COLDINGBLOX_CHANNELS: ColdingBloxChannel[] = [
  { code: 'lp-yt', icon: 'youtube', name: 'YouTube', handle: '@ColdingBlox' },
  { code: 'lp-tt', icon: 'tiktok', name: 'TikTok', handle: '@coldingblox' },
  { code: 'lp-ig', icon: 'instagram', name: 'Instagram', handle: '@coldingblox' },
  { code: 'lp-x', icon: 'x', name: 'X', handle: '@ColdingBlox' },
];

interface LandingCopy {
  tagline: string;
  gameName: string;
  gameSummary: string;
  play: string;
  playNote: string;
  eventTitle: string;
  eventBody: string;
  channelsTitle: string;
  switchLanguage: string;
  footer: string;
}

export const LANDING_COPY: Record<ColdingBloxLanguage, LandingCopy> = {
  ko: {
    tagline: '블록 하나씩 쌓아 올린 로블록스 게임',
    gameName: '모래벌레 탈출',
    gameSummary:
      '갈라지는 모래 위를 달려 거대한 모래벌레를 따돌리세요. 사막에서 우주 정거장까지 이어지는 끝없는 코스.',
    play: '로블록스에서 플레이',
    playNote: '로블록스에서 연령 확인을 마친 만 16세 이상 이용 가능',
    eventTitle: '새벽 모래별 꼬리',
    eventBody:
      '한 판에 25m 이상 달린 뒤 게임 안 의견을 1번 남기면 영구 소장. 2027년 1월 3일까지, 능력치 없는 꾸미기예요.',
    channelsTitle: '채널',
    switchLanguage: 'English',
    footer: '© ColdingBlox',
  },
  en: {
    tagline: 'Roblox games, built block by block.',
    gameName: 'Sand Worm Escape',
    gameSummary:
      'Run across cracking sand and outpace a giant worm, from the desert all the way to an endless course in space.',
    play: 'Play on Roblox',
    playNote: 'Available to age-verified players 16+ on Roblox',
    eventTitle: 'Limited tail cosmetic',
    eventBody:
      'Run 25 m or more in one round, then leave any in-game feedback once to keep it forever. Until January 3, 2027 (KST). Cosmetic only, no stat boosts.',
    channelsTitle: 'Channels',
    switchLanguage: '한국어',
    footer: '© ColdingBlox',
  },
};

/** 주소의 ?lang= 값을 먼저 보고, 없으면 브라우저 언어로 고른다. */
export function resolveLanguage(
  langParam: string | undefined,
  acceptLanguage: string | null
): ColdingBloxLanguage {
  if (langParam === 'ko' || langParam === 'en') return langParam;
  const preferred = acceptLanguage?.split(',')[0]?.trim().toLowerCase() ?? '';
  return preferred.startsWith('ko') || preferred === '' ? 'ko' : 'en';
}
