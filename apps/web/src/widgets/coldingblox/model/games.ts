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
        '왁뿌볼을 와작와작 밟아 둥근 행성을 내 색으로 물들여요. 끝났을 때 내 색이 가장 많으면 이겨요. 혼자 한 단계씩 깨는 모드도 있어요.',
      poster: '/coldingblox/planet-takeover-ko.jpg',
      posterAlt: '왁뿌 볼로 덮인 행성 위를 뛰는 아기 물범과 소라게',
      trailer: '여덟 행성을 밟고 깨는 21초 플레이 영상',
      captions: '/coldingblox/planet-takeover-ko.vtt',
    },
    en: {
      name: 'Wax Squishy! Planet Takeover',
      summary:
        'Crunch wax squishies and paint a round planet your color. Own the most when time runs out to win. Playing alone? Clear the solo stages one by one.',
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
        '문을 지날 때마다 술래가 바뀌는 점프맵이에요. 사막의 모래벌레부터 화산의 하마까지, 여덟 월드를 혼자 또는 친구와 달려 보세요.',
      poster: '/coldingblox/dunes-chase.jpg',
      posterAlt: '사막에서 첫 술래 모래벌레를 따돌리는 주자',
      trailer: '사막부터 우주 정거장까지 24초 플레이 영상',
      captions: '/coldingblox/five-worlds-ko.vtt',
    },
    en: {
      name: 'Run! The Chaser Changes',
      summary:
        'A chase obby where every gate brings a new chaser. Outrun a sandworm, a seal, a sleepy ghost and a hot-headed hippo across eight worlds, solo or with friends.',
      poster: '/coldingblox/dunes-chase.jpg',
      posterAlt: 'A runner racing away from the first chaser, a sand worm, in the desert',
      trailer: 'Watch 24 seconds of gameplay from the desert to the space station',
      captions: '/coldingblox/five-worlds-en.vtt',
    },
  },
};

/** 화면에 보이는 순서. 맨 앞 게임이 링크 모음의 표지를 맡는다. */
export const COLDINGBLOX_GAMES = [PLANET_TAKEOVER, CHASER_CHANGES];
