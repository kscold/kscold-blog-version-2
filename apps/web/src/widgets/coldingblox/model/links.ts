export type ColdingBloxLanguage = 'ko' | 'en';
export type ChannelIconName = 'youtube' | 'tiktok' | 'instagram' | 'x' | 'threads' | 'roblox';

/** 투표로 고른 맵이 들어간 업데이트를 보여 주는 영상 */
export const UPDATE_REELS = {
  instagram: 'https://www.instagram.com/reel/DhWyaPEuey8/',
  youtube: 'https://www.youtube.com/shorts/qkfTg6d6XY4',
};

interface ColdingBloxChannel {
  href: string;
  icon: ChannelIconName;
  name: string;
  handle: string;
}

// 집계용 단축 주소가 없는 스레드는 공식 프로필로 직접 보낸다.
export const COLDINGBLOX_CHANNELS: ColdingBloxChannel[] = [
  { href: '/go/lp-yt', icon: 'youtube', name: 'YouTube', handle: '@ColdingBlox' },
  { href: '/go/lp-ig', icon: 'instagram', name: 'Instagram', handle: '@coldingblox' },
  { href: '/go/lp-tt', icon: 'tiktok', name: 'TikTok', handle: '@coldingblox' },
  {
    href: 'https://www.threads.com/@coldingblox',
    icon: 'threads',
    name: 'Threads',
    handle: '@coldingblox',
  },
  { href: '/go/lp-x', icon: 'x', name: 'X', handle: '@ColdingBlox' },
];

export const LANDING_COPY = {
  ko: {
    title: 'ColdingBlox 로블록스 게임',
    description:
      '개발자가 로블록스를 배우며 만든 게임을 모았어요. 왁뿌! 행성 땅따먹기와 도망쳐! 술래가 바뀐다를 바로 플레이해 보세요.',
    play: '로블록스에서 플레이',
    playNote: '로블록스에서 연령 확인을 마친 만 16세 이상 이용 가능',
    eventTitle: '한정 보상 · 새벽 모래별 꼬리',
    eventBody:
      '도망쳐! 술래가 바뀐다 한 판에 참가한 뒤 결과 화면에서 의견을 남기면 받아요. 달린 거리와는 상관없어요. 2027년 1월 3일까지 받을 수 있는 영구 꾸미기 아이템이에요.',
    giftTitle: '12월 31일까지 · 산타 세트',
    giftBody:
      '두 게임 중 하나에 들어오면 그 게임의 산타 옷, 선물 자루, 눈꽃 꼬리를 줘요. 1월이 지나도 계속 입을 수 있어요.',
    mapsTitle: '도망쳐! 투표로 고른 맵',
    maps: [
      { name: '깊은 바다', open: true },
      { name: '유령 성', open: true },
      { name: '용암 화산', open: true },
      { name: '사탕 마을', open: false },
    ],
    mapOpen: '나왔어요',
    mapMaking: '만드는 중',
    mapsBody: '투표에 나온 네 곳을 하나씩 만들어 게임에 넣고 있어요.',
    ig: '인스타에서 보기',
    yt: '유튜브에서 보기',
    channelsTitle: '개발 소식',
    switchLanguage: 'English',
  },
  en: {
    title: 'ColdingBlox Roblox Games',
    description:
      'Roblox games by a developer learning along the way. Play Wax Squishy! Planet Takeover and Run! The Chaser Changes.',
    play: 'Play on Roblox',
    playNote: 'Available to age-verified players 16+ on Roblox',
    eventTitle: 'Limited reward · Dawnstar Trail',
    eventBody:
      'Join a round of Run! The Chaser Changes and give feedback on the results screen by January 3, 2027 (KST). This cosmetic is yours to keep.',
    giftTitle: 'Until December 31 (KST) · Santa set',
    giftBody:
      'Join either game to get its Santa suit, gift sack and snowflake trail. One set per game, and it stays yours after the holidays.',
    mapsTitle: 'Run! Worlds you voted for',
    maps: [
      { name: 'Deep Sea', open: true },
      { name: 'Ghost Castle', open: true },
      { name: 'Lava Volcano', open: true },
      { name: 'Candy Village', open: false },
    ],
    mapOpen: 'Out now',
    mapMaking: 'In the works',
    mapsBody: 'Players voted on four worlds. We are adding them to the game one by one.',
    ig: 'Watch on Instagram',
    yt: 'Watch on YouTube',
    channelsTitle: 'Follow development',
    switchLanguage: '한국어',
  },
};

/** 주소의 언어를 우선하고 지정하지 않은 경우 브라우저의 기본 언어를 따른다. */
export function resolveLanguage(
  langParam: string | undefined,
  acceptLanguage: string | null
): ColdingBloxLanguage {
  if (langParam === 'ko' || langParam === 'en') return langParam;
  const preferred = acceptLanguage?.split(',')[0]?.trim().toLowerCase() ?? '';
  return preferred.startsWith('ko') || preferred === '' ? 'ko' : 'en';
}
