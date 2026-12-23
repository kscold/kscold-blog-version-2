export type ColdingBloxLanguage = 'ko' | 'en';
export type ChannelIconName = 'youtube' | 'tiktok' | 'instagram' | 'x' | 'threads' | 'roblox';

export const POLL_REEL = 'https://www.instagram.com/reel/DhNoA0KOMDD/';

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
    poll: '도망쳐! 다음엔 어디서 달릴까요?',
    choices: ['용암 화산', '깊은 바다', '사탕 마을', '유령 성'],
    instructions:
      '영상 댓글에 A~D 중 한 글자를 남겨 주세요. 게임과 인스타, 유튜브에서 계정당 마지막 한 표씩 합산해요. 조회수는 따로 공개해요.',
    ig: '인스타에서 투표',
    yt: '유튜브에서 투표',
    short: '86mLLwkVp-k',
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
    poll: 'Run! Where should we go next?',
    choices: ['Lava Volcano', 'Deep Sea', 'Candy Village', 'Ghost Castle'],
    instructions:
      'Comment A, B, C or D on the video. We count the last vote per account on each platform across the game, Instagram and YouTube. Views are reported separately.',
    ig: 'Vote on Instagram',
    yt: 'Vote on YouTube',
    short: 'w1Ykh0BaUP4',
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
