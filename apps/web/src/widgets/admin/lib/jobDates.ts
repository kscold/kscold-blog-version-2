import { isApplied, type DeadlineInfo, type JobPosting, type JobRow } from '../model/jobTypes';

const seoul = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export function koreanTime(date = new Date()) {
  return seoul.format(date).replace(' ', 'T');
}

export function jobDate(value: string) {
  return value ? value.replaceAll('-', '.').replace('T', ' ') : '미확인';
}

export function deadlineInfo(posting: JobPosting): DeadlineInfo {
  return (
    posting.deadlineInfo ?? {
      type: posting.deadline ? 'FIXED' : 'UNKNOWN',
      checkedOn: '',
      sourceUrl: '',
    }
  );
}

export function withTiming(row: JobRow, now: string) {
  const { posting, progress } = row;
  const { type } = deadlineInfo(posting);
  const value = posting.deadline;
  const day = value.slice(0, 10);
  // 날짜만 알면 그날이 지나야 마감으로 판단한다. 표시와 저장에는 시각을 보태지 않는다.
  const cutoff = value.length === 10 ? value + 'T23:59' : value;
  const closed = type === 'CLOSED' || progress.stage === 'CLOSED' || (!!cutoff && cutoff < now);
  const pending = !isApplied(progress.stage) && !closed;
  const days = day ? (Date.parse(day) - Date.parse(now.slice(0, 10))) / 86_400_000 : Infinity;
  const soon = pending && !progress.archived && days >= 0 && days <= 14;
  const countdown = days === 0 ? '오늘 마감' : `D-${days}`;
  const timing = { type, day, cutoff, closed, pending, soon, countdown: soon ? countdown : '' };
  return { ...row, timing };
}

export type TimedJob = ReturnType<typeof withTiming>;
