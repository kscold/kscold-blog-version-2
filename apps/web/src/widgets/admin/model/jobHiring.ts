export const HIRING = {
  INTERVIEWS: '면접 위주',
  ASSIGNMENT: '과제',
  CODING: '코딩 테스트',
  ASSIGNMENT_AND_CODING: '과제 + 코테',
  PRACTICAL: '면접 실기',
  OTHER_TEST: '기타 검사',
  CONDITIONAL: '시험·과제 가능',
  UNKNOWN: '전형 미확인',
} as const;
export const ENGLISH = {
  UNLISTED: '영어 미표기',
  PREFERRED: '영어 우대',
  DOCUMENTS: '영문 독해 필수',
  REQUIRED: '업무 영어 필수',
  TEST: '영어 시험',
  INTERVIEW: '영어 면접',
  CONDITIONAL: '영어 조건부',
  UNKNOWN: '영어 미확인',
} as const;
export const CERTIFICATES = {
  UNLISTED: '자격증 미표기',
  PREFERRED: '자격증 우대',
  ALTERNATIVE: '자격증 대체 가능',
  REQUIRED: '자격증 필수',
  CONDITIONAL: '자격증 조건부',
  UNKNOWN: '자격증 미확인',
} as const;
export const FIT = {
  MATCH: '경험 일치',
  CHECK: '요건 확인',
  STRETCH: '도전 지원',
  MISMATCH: '조건 불일치',
  UNKNOWN: '미분류',
} as const;
export interface HiringInfo {
  fit: keyof typeof FIT;
  type: keyof typeof HIRING;
  summary: string;
  english: keyof typeof ENGLISH;
  englishNote: string;
  certificate: keyof typeof CERTIFICATES;
  minimumYears: number | null;
  requirements: string;
  checkedOn: string;
  sourceUrl: string;
}

export const unverified: HiringInfo = {
  fit: 'UNKNOWN',
  type: 'UNKNOWN',
  summary: '',
  english: 'UNKNOWN',
  englishNote: '',
  certificate: 'UNKNOWN',
  minimumYears: null,
  requirements: '',
  checkedOn: '',
  sourceUrl: '',
};
