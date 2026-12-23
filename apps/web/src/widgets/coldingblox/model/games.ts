import type { ColdingBloxLanguage } from './links';

interface GameCopy {
  name: string;
  summary: string;
  poster: string;
  posterAlt: string;
  trailer: string;
  captions: string;
}

export interface ColdingBloxGame {
  id: string;
  robloxUrl: string;
  /** 게임으로 바로 보내는 짧은 주소. 화면의 플레이 단추가 쓴다. */
  playCode: string;
  /** 공유 미리보기에 이 게임을 보여 줄 짧은 주소들 */
  shareCodes: string[];
  video: string;
  copy: Record<ColdingBloxLanguage, GameCopy>;
}

export const PLANET_TAKEOVER: ColdingBloxGame = {
  id: 'planet-takeover',
  robloxUrl: 'https://www.roblox.com/games/91168108165086',
  playCode: 'lp-wax',
  shareCodes: ['wax', 'wax-ig', 'wax-x', 'wax-yt', 'wax-tt', 'wax-th', 'lp-wax'],
  video: '/coldingblox/planet-takeover-1.mp4',
  copy: {
    ko: {
      name: '왁뿌! 행성 땅따먹기',
      summary:
        '밟으면 와작, 젤리가 뿌직! 왁뿌 볼로 덮인 여덟 행성에서 마지막까지 버티세요. 밟은 칸은 내 땅이 되지만 곧 사라져요.',
      poster: '/coldingblox/planet-takeover-ko.jpg',
      posterAlt: '왁뿌 볼로 덮인 행성 위를 뛰는 아기 물범과 소라게',
      trailer: '여덟 행성을 밟고 깨는 21초 플레이 영상',
      captions: '/coldingblox/planet-takeover-ko.vtt',
    },
    en: {
      name: 'Wax Squishy! Planet Takeover',
      summary:
        'Step on it: CRUNCH! Jelly pops out: SPLAT! Outlast everyone on eight planets of squishy wax balls. Every ball you claim melts soon after.',
      poster: '/coldingblox/planet-takeover-en.jpg',
      posterAlt: 'A baby seal and a crab hopping on a planet covered in wax balls',
      trailer: 'Watch 21 seconds of gameplay across the wax planets',
      captions: '/coldingblox/planet-takeover-en.vtt',
    },
  },
};

export const CHASER_CHANGES: ColdingBloxGame = {
  id: 'chaser-changes',
  robloxUrl: 'https://www.roblox.com/games/133324095605874/Sand-Worm-Escape',
  playCode: 'lp-play',
  shareCodes: ['sw-ig', 'sw-x', 'sw-yt', 'sw-tt', 'lp-play'],
  video: '/coldingblox/five-worlds-108.mp4',
  copy: {
    ko: {
      name: '도망쳐! 술래가 바뀐다',
      summary:
        '사막에서 모래벌레를 따돌렸더니 빙하에선 물범이 쫓아와요! 다섯 월드를 달리는 장애물 추격전에서 수정을 모으고 아이템 두 칸을 채워 보세요.',
      poster: '/coldingblox/dunes-chase.jpg',
      posterAlt: '사막에서 첫 술래 모래벌레를 따돌리는 주자',
      trailer: '사막부터 우주 정거장까지 24초 플레이 영상',
      captions: '/coldingblox/five-worlds-ko.vtt',
    },
    en: {
      name: 'Run! The Chaser Changes',
      summary:
        'Outrun the sandworm in the desert, then dodge a seal on the ice! Collect crystals and carry two items as you race through five worlds in this chase obby.',
      poster: '/coldingblox/dunes-chase.jpg',
      posterAlt: 'A runner racing away from the first chaser, a sand worm, in the desert',
      trailer: 'Watch 24 seconds of gameplay from the desert to the space station',
      captions: '/coldingblox/five-worlds-en.vtt',
    },
  },
};

/** 화면에 보이는 순서. 맨 앞 게임이 링크 모음의 표지를 맡는다. */
export const COLDINGBLOX_GAMES = [PLANET_TAKEOVER, CHASER_CHANGES];
