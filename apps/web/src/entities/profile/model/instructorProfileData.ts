import { PROFILE } from './profileData';

export const INSTRUCTOR_PROFILE = {
  name: PROFILE.name,
  handle: PROFILE.handle,
  headline: ['AI Agent,', '저와 함께 직접 써보시죠.'],
  role: `${PROFILE.employer} · ${PROFILE.role}`,
  company: '콜딩(Colding) 대표 · Pawpong 운영',
  introduction: [
    '빅재미에서 질문 한 줄로 분석 블록을 연결하는 AI 에이전트를 만듭니다. 동료와 만든 협업 도구 가독에서는 개발 기록을 관련 업무에 연결하는 일을 자동화했습니다.',
    '식후경에서 상품 관리 화면을 만들고 동료와 함께 그 화면이 쓰는 서버를 옮겼습니다.',
    '강의에서는 반복해서 쓰는 보고서나 고객 문의를 예로 들어 AI와 함께 초안을 만듭니다. 어떤 정보를 빼고 질문해야 하는지, 답변의 숫자와 출처는 어떻게 확인하는지 직접 실습합니다.',
  ],
  highlights: [
    {
      value: '강의 3시간 · 실습 2시간',
      label: '한살림 비개발자 대상 AI 업무 활용과 개인정보 보호 교육',
    },
    {
      value: '판매 회차당 1~2시간에서 5분 이내로',
      label: '식후경 관리자 화면에서 여러 상품의 판매 조건을 한 번에 수정하도록 개선',
    },
    {
      value: '코엑스 AI EXPO 2026',
      label: '빅재미 AI 에이전트 시제품 개발과 현장 시연 참여',
    },
  ],
  axCases: [
    {
      category: '현업 AI Agent',
      title: '빅재미 AI 에이전트 개발',
      description:
        'LangGraph로 질문에 맞는 분석 절차를 제안하고, 사용자가 고른 절차를 기존 R 통계 엔진에서 실행하도록 연결했습니다.',
    },
    {
      category: '국책 연구개발',
      title: '비정형 데이터 암호화 파이프라인',
      description:
        '문서와 이미지를 모으는 단계부터 개인정보 보호, 임베딩, 동형암호 벡터 색인까지 이어지는 처리 과정을 설계하고 만들고 있습니다.',
    },
    {
      category: '서비스 전환',
      title: '식후경 서버 이전',
      description:
        '동료와 함께 Strapi 서버를 NestJS로 옮겼습니다. 기존 앱의 응답 형식을 유지하면서 상품은 MongoDB로 옮기고 결제 이력은 PostgreSQL에 남겼습니다.',
    },
    {
      category: '외주 프로젝트',
      title: '바람부는날에도 성형외과 사이트 리뉴얼',
      description:
        'Next.js와 MongoDB Atlas로 관리자 화면까지 갖춘 사이트를 만들었습니다. 한국어·일본어 지원과 운영 설명서, 프로젝트 인계까지 맡았습니다.',
    },
    {
      category: '외주 프로젝트',
      title: '한국기타가와 한국지사 사이트 리뉴얼',
      description:
        'NestJS와 MongoDB Atlas로 백엔드를 만들고, 일본 본사 사이트의 데이터를 가져와 정리한 뒤 GCP Cloud Run에 배포했습니다.',
    },
    {
      category: '서비스 운영',
      title: 'SKT × 식후경 이벤트 개발',
      description:
        '푼타컴퍼니에서 SKT와 식후경이 함께한 이벤트를 개발하고 운영했습니다. 외부 파트너와 연동하고 사용자가 한꺼번에 몰리는 상황을 직접 겪었습니다.',
    },
    {
      category: '기술 협업',
      title: 'MongoDB·Google Cloud 엔지니어 협업',
      description:
        '데이터 모델과 클라우드 운영 문제를 서비스 입장에서 정리해 MongoDB·Google Cloud 엔지니어와 함께 검토했습니다.',
    },
    {
      category: 'AI 네이티브 서비스',
      title: 'Pawpong 기획·개발·운영',
      description:
        '개인사업자로 반려동물 플랫폼 Pawpong을 운영합니다. 기획·콘텐츠·개발·운영 어디에든 AI를 붙여 쓰고 있습니다.',
    },
  ],
  audienceExamples: [
    ['사업', '자료 조사, 제안서 초안, 반복 보고 정리'],
    ['인사·총무', '신청·예약 흐름, 문서 분류, 사내 안내 자동화'],
    ['기획', '요구사항 구체화, 화면 초안, 데이터 정리'],
    ['운영·CS', 'FAQ 검색, 답변 초안, 알림과 후속 업무 연결'],
  ],
  teaching: [
    '슬라이드를 읽어 드리기보다 화면에서 직접 만들고 고쳐 보는 시간이 대부분입니다.',
    '요청을 잘 쓰는 법과 함께 AI가 틀린 곳을 찾아 고치는 습관도 같이 익힙니다.',
    '회사 자료와 개인정보를 어디까지 넣어도 되는지 현장에서 지킬 수 있는 기준으로 설명합니다.',
  ],
  experience: [
    {
      period: '2026.01 — 현재',
      organization: PROFILE.employer,
      role: PROFILE.role,
      description: '빅재미 AI 에이전트 기획·개발 및 서버 개선',
    },
    {
      period: '2024.08 ~ 2026.01',
      organization: '푼타컴퍼니',
      role: '개발 인턴 후 백엔드 개발자 전환',
      description: '식후경 상품 관리 화면 개발, Strapi에서 NestJS로 서버 이전 및 배포 방식 개선',
    },
    {
      period: '개인사업',
      organization: '콜딩(Colding)',
      role: '대표 · kscold.com·Pawpong 운영',
      description:
        'AI Agent 실습 세션, 개발자 커뮤니티 프로그램, AI 네이티브 반려동물 플랫폼 기획·개발·운영',
    },
  ],
  teachingExperience: [
    '한살림 비개발자 대상 AI 업무 활용·개인정보 보호 강의 및 실습 진행 (2026.10)',
    'AI Agent Bloom 오프라인 실습 세션 기획·운영',
    '멋쟁이사자처럼 12기 부회장·프런트엔드 운영진, React 스터디 강의',
    'GDSC 3기 팀 스터디 팀장·프로젝트 개발 리드',
    '콩방(코딩 공방) 개발 동아리 리드 및 실무 중심 개발 지식 공유',
    '스마일게이트 후원·오렌지플래닛에서 진행하는 개모임(개발자 모임) 팀원, 개발 트렌드·지식 공유 참여',
    'Admin Night 기획·운영',
  ],
  awards: [
    'ICT 학점연계 프로젝트 인턴십 우수성과전 한국정보산업연합회장상 (2025)',
    '세종 DX 해커톤 대상 (2024)',
    'INHA SW NET-Zero 공동해커톤 우수상 (2024)',
    '조코딩 × OpenAI × 프라이머 AI 해커톤 팀 본선 진출 (2026)',
  ],
  education: '상명대학교 소프트웨어학과 졸업',
  contacts: {
    email: 'coldingcontact@gmail.com',
    website: 'https://kscold.com',
    github: 'https://github.com/kscold',
  },
};
