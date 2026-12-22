import { isApplied, rejected, STAGES, type DeadlineType, type JobRow } from '../model/jobTypes';
import type { TimedJob } from './jobDates';
import { hiringDefaults, hiringKeywords, interviewsFirst, matchesHiring } from './jobHiring';

export const views = {
  all: '전체',
  candidates: '예비·준비',
  referred: '추천',
  applied: '지원 이력',
  waiting: '서류 대기',
  rejected: '탈락',
  archive: '보관함',
} as const;
export type View = keyof typeof views;
export const sorts = {
  priority: '우선순위순',
  deadline: '마감일순',
  applied: '최근 지원순',
  updated: '최근 수정순',
  next: '다음 일정순',
};
export const defaults = {
  ...hiringDefaults,
  view: 'all' as View,
  query: '',
  stage: '',
  channel: '',
  deadline: '' as '' | 'SOON' | DeadlineType,
  day: '',
  sort: 'priority' as keyof typeof sorts,
};
export type JobFilter = typeof defaults;
export const pageSize = 12;

export function inView(row: TimedJob, view: View) {
  if (view === 'archive') return row.progress.archived;
  if (row.progress.archived) return false;
  const { stage } = row.progress;
  switch (view) {
    case 'all':
      return true;
    case 'candidates':
      return row.timing.pending;
    case 'referred':
      return !!row.posting.referrer;
    case 'applied':
      return isApplied(stage);
    case 'waiting':
      return stage === 'SUBMITTED';
    case 'rejected':
      return rejected(stage);
  }
}

export function jobChannel({ posting, progress }: JobRow) {
  return progress.channel || posting.platform;
}
function rank({ posting, progress, timing }: TimedJob) {
  if (isApplied(progress.stage))
    return rejected(progress.stage) || progress.stage === 'WITHDRAWN' ? 1 : 0;
  if (timing.closed) return 8;
  if (posting.referrer) return 2;
  if (progress.stage === 'PREPARING') return 3;
  if (matchesHiring(posting, interviewsFirst)) return 4;
  if (posting.hiringInfo?.fit === 'MISMATCH') return 7;
  return posting.starred ? 5 : 6;
}

function matches(row: JobRow, query: string) {
  const { posting: p, progress: s } = row;
  const text = [
    p.company,
    p.position,
    p.platform,
    p.referrer,
    p.location,
    ...hiringKeywords(p),
    s.channel,
    STAGES[s.stage],
    s.notes,
    s.nextStep,
    ...row.materials.flatMap(m => [m.label, m.fileName]),
  ]
    .join(' ')
    .normalize('NFC')
    .toLowerCase();
  return query
    .trim()
    .normalize('NFC')
    .toLowerCase()
    .split(/\s+/)
    .every(q => text.includes(q));
}

function ascending(a: string, b: string) {
  return (a || '9999-12-31').localeCompare(b || '9999-12-31');
}

function deadlineOrder({ timing }: TimedJob) {
  if (timing.closed) return 3;
  if (!timing.pending) return 2;
  return timing.cutoff ? 0 : 1;
}

function compare(a: TimedJob, b: TimedJob, sort: JobFilter['sort']) {
  switch (sort) {
    case 'applied':
      return b.progress.appliedAt.localeCompare(a.progress.appliedAt);
    case 'updated':
      return b.updatedAt.localeCompare(a.updatedAt);
    case 'deadline':
      return deadlineOrder(a) - deadlineOrder(b) || ascending(a.timing.cutoff, b.timing.cutoff);
    case 'next':
      return ascending(a.progress.nextAt, b.progress.nextAt);
    case 'priority':
      return (
        rank(a) - rank(b) ||
        ascending(a.progress.nextAt, b.progress.nextAt) ||
        b.progress.appliedAt.localeCompare(a.progress.appliedAt) ||
        ascending(a.timing.cutoff, b.timing.cutoff)
      );
  }
}

export function matchesDeadline({ timing }: TimedJob, filter: JobFilter) {
  if (!filter.deadline) return true;
  if (filter.deadline === 'SOON') return timing.soon && (!filter.day || filter.day === timing.day);
  return filter.deadline === (timing.closed ? 'CLOSED' : timing.type);
}

export function selectRows(rows: TimedJob[], filter: JobFilter) {
  return rows
    .filter(
      row =>
        inView(row, filter.view) &&
        matchesDeadline(row, filter) &&
        matchesHiring(row.posting, filter) &&
        (!filter.stage || filter.stage === row.progress.stage) &&
        (!filter.channel || filter.channel === jobChannel(row)) &&
        matches(row, filter.query)
    )
    .sort((a, b) => compare(a, b, filter.sort) || a.id.localeCompare(b.id));
}
