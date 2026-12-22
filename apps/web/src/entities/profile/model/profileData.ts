export const PROFILE = {
  name: '김승찬',
  handle: 'kscold',
  title: 'Backend · Full-stack · AI Agent Developer',
  /** 소개 화면, 글쓴이 카드, 검색 결과에 함께 쓰는 직무명. */
  role: '백엔드 · 풀스택 · AI Agent 개발자',
  employer: '씨에스리 솔루션개발센터',
  authorBio:
    '빅재미의 AI 에이전트를 개발합니다. 식후경 서버를 옮긴 과정과 가독을 만들며 배운 점을 기록합니다.',
  /** 소개 페이지를 수정할 때 사이트맵의 lastmod도 함께 갱신한다. */
  updatedAt: '2026-12-22',
  bio: [
    '식후경에서 상품 관리 화면을 만들고, 동료와 함께 그 화면이 쓰는 서버를 옮겼습니다. 지금은 빅재미에서 질문 한 줄로 분석 블록을 연결하는 AI 에이전트를 개발합니다.',
    '동료와 만든 협업 도구 가독(GaDoc)은 회사 안에서도 씁니다. 대화 중에 업무를 등록하고, 나중에 그 일을 왜 하기로 했는지 당시 대화에서 확인할 수 있습니다.',
  ],
  contacts: {
    github: 'https://github.com/kscold',
    email: 'developerkscold@gmail.com',
  },
};

/**
 * 검색엔진이 사이트 전체 Person과 소개 페이지의 인물을 같은 사람으로 묶도록 함께 쓰는 이름·사진·외부 프로필.
 * 영문 이름은 실제로 쓰이는 띄어쓰기·순서 변형만 담는다.
 */
export const PROFILE_IDENTITY = {
  givenName: '승찬',
  familyName: '김',
  alternateName: [
    'kscold',
    'KSCOLD',
    'Kim Seung Chan',
    'KIM SEUNG CHAN',
    'Kim Seungchan',
    'Seungchan Kim',
  ],
  image: 'https://avatars.githubusercontent.com/u/66587554?v=4',
  sameAs: [
    PROFILE.contacts.github,
    'https://www.instagram.com/ks_cold',
    'https://www.threads.net/@kscold_dev',
  ],
};

/**
 * 글·노트 작성자 이름은 계정 이름(kscold)으로 내려온다. 블로그 주인 계정이면 실명으로 보여 줘
 * 모든 글이 "김승찬"이라는 이름과 함께 색인되게 한다.
 */
type AuthorLike = { name?: string | null; username?: string | null };

export function isOwnerAuthor(author: AuthorLike) {
  const handle = PROFILE.handle.toLowerCase();
  if (author.name?.trim() === PROFILE.name) return true;
  return [author.name, author.username].some(value => value?.trim().toLowerCase() === handle);
}

export function toAuthorDisplayName(author: AuthorLike) {
  return isOwnerAuthor(author) ? PROFILE.name : author.name?.trim() || PROFILE.name;
}

/**
 * 소개 페이지 "하는 일" 섹션. 분야마다 실제로 맡은 일과 만든 서비스를 적고, 관련 글로 이어지게 한다.
 */
export const PROFILE_WORK = [
  {
    id: 'ai-agent',
    heading: 'AI Agent 개발',
    body: [
      `김승찬은 ${PROFILE.employer}에서 빅재미의 AI 에이전트를 개발합니다. 사용자의 질문에 맞춰 LangGraph로 분석 절차를 제안하고, 선택한 절차는 기존 R 통계 엔진에서 실행합니다.`,
      'Spring Boot 서버와 Python 에이전트가 블록의 설정과 연결 순서를 주고받도록 gRPC 통신을 확장했습니다. 진행 상황은 Vue 화면에서 확인할 수 있습니다.',
    ],
    links: [
      { href: '/blog/tags/agent', label: 'AI Agent 글' },
      { href: '/blog/tags/ai', label: 'AI 글' },
    ],
  },
  {
    id: 'backend',
    heading: '백엔드 개발',
    body: [
      '김승찬은 푼타컴퍼니에서 동료와 함께 식후경 서버를 Strapi에서 NestJS로 옮겼습니다. 기존 앱의 응답 형식은 유지하면서 상품 필드를 정리해 MongoDB로 옮기고, 결제 이력은 PostgreSQL에 남겼습니다.',
      'AWS에서 Google Cloud로 인프라를 이전할 때는 배포 중에 서비스가 끊기는 시간을 줄이기 위해 백엔드 배포를 PM2에서 Docker 블루·그린 방식으로 바꿨습니다.',
    ],
    links: [
      { href: '/blog/dev-story/strapi-nestjs-typeorm-migration', label: '식후경 서버 이전기' },
      { href: '/blog/tags/nestjs', label: 'NestJS 글' },
    ],
  },
  {
    id: 'frontend',
    heading: '프론트엔드 개발',
    body: [
      '김승찬은 식후경 운영팀이 상품마다 반복하던 판매 조건 설정을 한 화면에 모았습니다. 동료가 만든 일괄 처리 API를 연결해 한 회차를 준비하는 시간을 1~2시간에서 5분 이내로 줄였습니다.',
      '가독에서는 PC에서 읽은 메시지의 알림이 휴대폰에도 남지 않도록 기기 간 읽음 상태를 동기화했습니다.',
    ],
    links: [
      { href: '/blog/dev-story/gadoc-read-notification-clear', label: '가독 알림 동기화 개발기' },
      { href: '/product', label: '만든 서비스' },
    ],
  },
];

/**
 * 검색·생성형 AI(GEO)가 "김승찬"을 명확한 인물로 인식하도록 하는 FAQ.
 * info 페이지에 화면으로 노출되며 동일 내용이 FAQPage 구조화 데이터로도 제공됨.
 */
export const PROFILE_FAQ = [
  {
    q: '김승찬은 누구인가요?',
    a: '김승찬(kscold)은 백엔드와 웹 화면, AI 에이전트를 개발합니다. 식품 커머스 식후경에서 상품 관리 화면과 서버를 맡았고, 지금은 빅재미에서 질문에 맞춰 분석 절차를 제안하는 기능을 만듭니다.',
  },
  {
    q: 'kscold는 무엇인가요?',
    a: '개발자 김승찬의 온라인 이름이자 기술 블로그 주소입니다. 영문 이름의 이니셜 KSC와 ‘찬’이라는 소리에서 떠올린 영어 단어 cold를 붙였습니다.',
  },
  {
    q: '콜딩(Colding)과 kscold는 어떤 관계인가요?',
    a: 'kscold는 김승찬의 개인 계정 이름이고, 콜딩(Colding)은 직접 운영하는 개인사업자 이름입니다. cold에 ing를 붙이면 coding과 한 글자 차이가 납니다.',
  },
  {
    q: '김승찬은 어떤 기술을 다루나요?',
    a: '서버는 Java와 Spring Boot, TypeScript와 NestJS로 개발합니다. 웹에서는 React·Next.js와 Vue를 쓰고, Python과 LangGraph로 만든 AI 에이전트를 gRPC로 서버에 연결합니다.',
  },
  {
    q: 'AI 에이전트는 어떻게 활용하나요?',
    a: '가독에서는 에이전트가 개발 기록을 찾아 관련 업무에 연결할 수 있도록 명령줄 도구(CLI)와 스킬을 만들었습니다. 문서에 반영하기 전에는 사람이 먼저 변경 내용을 확인합니다.',
  },
  {
    q: '김승찬은 어떤 서비스를 만들었나요?',
    a: '팀원들과 입양 상담 플랫폼 포퐁(Pawpong)과 문서·채팅·업무를 한곳에서 다루는 가독(GaDoc)을 만들었습니다. 브릭 세트와 부품별로 시세를 비교하는 고레(GoLe)는 출시를 준비하고 있습니다.',
  },
  {
    q: '김승찬 블로그에서는 어떤 글을 볼 수 있나요?',
    a: '서버를 옮길 때 기존 앱을 계속 지원한 방법, 채팅 알림을 여러 기기에서 맞춘 과정, AI 에이전트 개발과 서비스 운영 경험을 기록합니다.',
  },
];

export const SKILL_CATEGORIES = [
  {
    label: 'Language',
    skills: ['Java', 'TypeScript', 'JavaScript', 'Python', 'HTML', 'CSS'],
  },
  {
    label: 'Backend Framework',
    skills: ['Spring Boot', 'NestJS', 'gRPC'],
  },
  {
    label: 'Backend ORM',
    skills: ['JPA/Hibernate', 'TypeORM', 'Mongoose'],
  },
  {
    label: 'Frontend Framework',
    skills: ['React', 'Next.js', 'Vue.js'],
  },
  {
    label: 'Frontend CSS',
    skills: ['Tailwind CSS', 'SCSS', 'Styled-Components'],
  },
  {
    label: 'Database',
    skills: ['MariaDB', 'PostgreSQL', 'MongoDB', 'Redis'],
  },
  {
    label: 'AI Agent',
    skills: [
      'LangGraph',
      'LangChain',
      'RAG',
      'vLLM',
      'Harness Engineering',
      'Prompt Engineering',
      'Claude API',
    ],
  },
  {
    label: 'DevOps',
    skills: ['AWS', 'GCP', 'Docker', 'Git'],
  },
];
