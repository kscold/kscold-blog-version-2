export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://kscold.com/api';

export const SITE_URL = 'https://kscold.com';
export const SITE_NAME = '김승찬 블로그';
export const SITE_DESCRIPTION =
  '백엔드 · 풀스택 · AI Agent 개발자 김승찬(kscold)의 기술 블로그. Spring Boot·NestJS 서버 이전, Next.js 웹 개발, LangGraph 기반 AI 에이전트와 서비스 운영 경험을 기록합니다.';
export const DEFAULT_OG_IMAGE = '/og-default.png';

/** 짧은 링크 메모는 제외하되, 여러 문단의 개발 기록은 검색할 수 있게 한다. */
export const MIN_INDEXABLE_CONTENT_LENGTH = 200;
export const MIN_FEED_AD_LENGTH = 500;

/** 독립된 지식 문서로 색인할 Vault 노트의 최소 본문 길이(글자 수). 짧은 노트가 사이트맵 대부분을 차지해 구글이 글을 늦게 가져가던 문제로 2500 으로 올림. */
export const MIN_INDEXABLE_VAULT_CONTENT_LENGTH = 2500;

/** 독립된 목록 페이지로 색인할 태그의 최소 공개 포스트 수. */
export const MIN_INDEXABLE_TAG_POST_COUNT = 3;

/** 상세 페이지 빌드 비용을 제한하면서 최신 콘텐츠의 첫 응답을 캐시할 개수. */
export const RECENT_DETAIL_PRERENDER_COUNT = 12;

export type OpenGraphType =
  | 'website'
  | 'article'
  | 'book'
  | 'profile'
  | 'music.song'
  | 'music.album'
  | 'music.playlist'
  | 'music.radio_station'
  | 'video.movie'
  | 'video.episode'
  | 'video.tv_show'
  | 'video.other';
