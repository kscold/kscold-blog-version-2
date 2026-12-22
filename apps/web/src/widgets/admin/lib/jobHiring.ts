import {
  CERTIFICATES,
  ENGLISH,
  FIT,
  HIRING,
  unverified,
  type HiringInfo,
} from '../model/jobHiring';
import type { JobPosting } from '../model/jobTypes';

export const experienceOptions = {
  ENTRY: '신입·무관',
  JUNIOR: '최소 2년 이하',
  THREE: '최소 3년',
  SENIOR: '최소 4년 이상',
  UNKNOWN: '연차 미확인',
} as const;

export const hiringDefaults = {
  fit: '' as '' | HiringInfo['fit'],
  hiring: '' as '' | HiringInfo['type'],
  english: '' as '' | 'LOW' | HiringInfo['english'],
  certificate: '' as '' | 'LOW' | HiringInfo['certificate'],
  experience: '' as '' | keyof typeof experienceOptions,
};
export const interviewsFirst: typeof hiringDefaults = {
  fit: 'MATCH',
  hiring: 'INTERVIEWS',
  english: 'LOW',
  certificate: 'LOW',
  experience: 'JUNIOR',
};

export function yearsLabel(years: number | null) {
  if (years == null) return '연차 미확인';
  return years === 0 ? '신입·무관' : years + '년 이상';
}

export function hiringKeywords(posting: JobPosting) {
  const h = posting.hiringInfo ?? unverified;
  return [
    HIRING[h.type],
    FIT[h.fit ?? 'UNKNOWN'],
    ENGLISH[h.english],
    CERTIFICATES[h.certificate],
    yearsLabel(h.minimumYears),
    h.summary,
    h.englishNote,
    h.requirements,
  ];
}

function matchesExperience(years: number | null, filter: keyof typeof experienceOptions | '') {
  if (!filter) return true;
  if (years == null) return filter === 'UNKNOWN';
  if (filter === 'JUNIOR') return years <= 2;
  if (filter === 'ENTRY') return years === 0;
  if (filter === 'THREE') return years === 3;
  return filter === 'SENIOR' && years >= 4;
}

export function matchesHiring(posting: JobPosting, filter: typeof hiringDefaults) {
  const h = posting.hiringInfo ?? unverified;
  if (filter.fit && filter.fit !== (h.fit ?? 'UNKNOWN')) return false;
  if (filter.hiring && filter.hiring !== h.type) {
    const both = h.type === 'ASSIGNMENT_AND_CODING';
    if (!both || !['ASSIGNMENT', 'CODING'].includes(filter.hiring)) return false;
  }
  if (filter.hiring === 'INTERVIEWS' && h.english === 'TEST') return false;
  if (filter.english === 'LOW') {
    if (!h.checkedOn || !['UNLISTED', 'PREFERRED'].includes(h.english)) return false;
  } else if (filter.english && filter.english !== h.english) return false;
  if (filter.certificate === 'LOW') {
    if (!h.checkedOn || !['UNLISTED', 'PREFERRED', 'ALTERNATIVE'].includes(h.certificate))
      return false;
  } else if (filter.certificate && filter.certificate !== h.certificate) return false;
  return matchesExperience(h.minimumYears, filter.experience);
}
