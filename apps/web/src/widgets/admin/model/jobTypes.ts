import type { HiringInfo } from './jobHiring';

export const STAGES = {
  SAVED: '예비 후보',
  PREPARING: '지원 준비',
  SUBMITTED: '서류 대기',
  SCREENED: '서류 합격',
  TEST: '과제·테스트',
  INTERVIEW: '면접',
  OFFER: '처우 협의',
  HIRED: '최종 합격',
  SCREEN_REJECTED: '서류 탈락',
  REJECTED: '전형 탈락',
  WITHDRAWN: '지원 철회',
  CLOSED: '미지원 마감',
} as const;
export type Stage = keyof typeof STAGES;
export const KINDS = {
  JOB: '채용',
  INTERNSHIP: '인턴',
  CONTRACT: '계약직',
  FREELANCE: '외주',
} as const;
export const PURPOSES = {
  SENT: '제출 자료',
  PREPARATION: '준비본',
  REFERENCE: '참고 자료',
} as const;
export type Purpose = keyof typeof PURPOSES;

export const DEADLINES = {
  UNKNOWN: '확인 필요',
  FIXED: '마감일 지정',
  UNTIL_FILLED: '채용 시 마감',
  ROLLING: '상시채용',
  UNSPECIFIED: '기한 미표기',
  CLOSED: '공고 마감',
} as const;
export type DeadlineType = keyof typeof DEADLINES;
export interface DeadlineInfo {
  type: DeadlineType;
  checkedOn: string;
  sourceUrl: string;
}

export interface JobMaterial {
  purpose: Purpose;
  label: string;
  documentId: string;
  fileName: string;
  url: string;
}

export interface JobPosting {
  company: string;
  position: string;
  platform: string;
  referrer: string;
  location: string;
  url: string;
  kind: keyof typeof KINDS;
  deadline: string;
  deadlineInfo?: DeadlineInfo | null;
  hiringInfo?: HiringInfo | null;
  starred: boolean;
}

export interface JobProgress {
  stage: Stage;
  appliedAt: string;
  channel: string;
  nextStep: string;
  nextAt: string;
  notes: string;
  archived: boolean;
}

export interface JobRow {
  id: string;
  version: number;
  posting: JobPosting;
  progress: JobProgress;
  materials: JobMaterial[];
  updatedAt: string;
}

export interface JobDetail extends JobRow {
  submittedText: string;
  history: { stage: Stage; archived: boolean; recordedAt: string }[];
}

export type JobDraft = Pick<JobDetail, 'posting' | 'progress' | 'materials' | 'submittedText'>;

export function newJob(): JobDraft {
  return {
    posting: {
      company: '',
      position: '',
      platform: '',
      referrer: '',
      location: '',
      url: '',
      kind: 'JOB',
      deadline: '',
      starred: false,
    },
    progress: {
      stage: 'SAVED',
      appliedAt: '',
      channel: '',
      nextStep: '',
      nextAt: '',
      notes: '',
      archived: false,
    },
    materials: [],
    submittedText: '',
  };
}

export function isApplied(stage: Stage) {
  return stage !== 'SAVED' && stage !== 'PREPARING' && stage !== 'CLOSED';
}

export function rejected(stage: Stage) {
  return stage === 'SCREEN_REJECTED' || stage === 'REJECTED';
}
