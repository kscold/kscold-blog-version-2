import { ArrowUpRight, Download, FileText, Link2, Paperclip } from 'lucide-react';
import { deadlineInfo, jobDate, koreanTime, withTiming } from '../../lib/jobDates';
import {
  DEADLINES,
  KINDS,
  PURPOSES,
  STAGES,
  type JobDetail,
  type JobMaterial,
  type Purpose,
} from '../../model/jobTypes';
import { StageBadge } from './JobList';
import { HiringFacts } from './JobHiring';

function FileLink({ item }: { item: JobMaterial }) {
  const id = encodeURIComponent(item.documentId);
  const pdf = item.fileName.toLowerCase().endsWith('.pdf');
  const download = '/api/admin/documents/' + id + '/download';
  const href = pdf ? '/admin/documents/' + id + '/view' : download;
  return (
    <div className="flex items-center justify-between gap-2">
      <a
        href={href}
        target={pdf ? '_blank' : undefined}
        rel="noopener noreferrer"
        className="flex min-h-11 min-w-0 items-center gap-2 text-sm hover:text-sky-800"
      >
        <FileText aria-hidden size={18} className="shrink-0 text-sky-700" />
        <span className="min-w-0 [overflow-wrap:anywhere]">
          <span className="block font-bold">{item.label}</span>
          <span className="text-xs text-surface-600">{item.fileName}</span>
        </span>
      </a>
      <a
        href={download}
        aria-label={item.label + ' 다운로드'}
        title="원본 다운로드"
        className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-surface-100"
      >
        <Download size={17} />
      </a>
    </div>
  );
}

function Item({ item }: { item: JobMaterial }) {
  if (item.documentId) return <FileLink item={item} />;
  if (item.url)
    return (
      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-10 items-center gap-2 text-sm font-semibold text-sky-800 hover:underline"
      >
        <Link2 size={17} aria-hidden className="shrink-0" />
        <span className="[overflow-wrap:anywhere]">{item.label}</span>
        <ArrowUpRight size={15} aria-hidden className="shrink-0" />
      </a>
    );
  return (
    <div className="flex items-center gap-2 py-2 text-sm">
      <Paperclip size={16} aria-hidden className="shrink-0" />
      {item.label}
    </div>
  );
}

function Materials({ items, purpose }: { items: JobMaterial[]; purpose: Purpose }) {
  const selected = items.filter(m => m.purpose === purpose);
  if (!selected.length) return null;
  return (
    <section className="space-y-2 border-t border-surface-200 pt-5">
      <h3 className="text-sm font-bold text-surface-900">
        {PURPOSES[purpose]} <span className="ml-1 text-surface-500">{selected.length}</span>
      </h3>
      <ul className="divide-y divide-surface-100">
        {selected.map((item, index) => (
          <li key={index} className="py-1">
            <Item item={item} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function DeadlineFact({ job }: { job: JobDetail }) {
  const { posting } = job;
  const { type, sourceUrl, checkedOn } = deadlineInfo(posting);
  const { closed } = withTiming(job, koreanTime()).timing;
  const link = sourceUrl || posting.url;
  const site = sourceUrl ? new URL(sourceUrl).hostname : posting.platform;
  const date = posting.deadline ? jobDate(posting.deadline) : '';
  return (
    <>
      <dt className="text-surface-600">공고 마감</dt>
      <dd className="min-w-0 font-medium [overflow-wrap:anywhere]">
        {closed ? [DEADLINES.CLOSED, date].filter(Boolean).join(' · ') : date || DEADLINES[type]}
        {posting.deadline.includes('T') && (
          <span className="ml-1 text-xs text-surface-600">한국 시간</span>
        )}
        {(checkedOn || sourceUrl) && (
          <div className="flex flex-wrap items-center gap-x-2 text-xs text-surface-600">
            {link && (
              <a
                className="inline-flex min-h-8 items-center gap-1 font-semibold text-sky-800 hover:underline"
                href={link}
                target="_blank"
                rel="noopener noreferrer"
              >
                {site ? site + ' 기준' : '마감 근거'} <ArrowUpRight size={14} aria-hidden />
              </a>
            )}
            {checkedOn && <span>{jobDate(checkedOn)} 확인</span>}
          </div>
        )}
      </dd>
    </>
  );
}

function Facts({ job }: { job: JobDetail }) {
  const { progress: s, posting: p } = job;
  const items = [
    ['제출 경로', s.channel],
    ['지원일', s.appliedAt && jobDate(s.appliedAt)],
    ['추천인', p.referrer],
    ['공고 출처', p.platform],
    ['근무지', p.location],
    ['다음 일정', s.nextAt && jobDate(s.nextAt)],
    ['다음 할 일', s.nextStep],
  ];
  return (
    <dl className="grid min-w-0 grid-cols-[5rem_minmax(0,1fr)] gap-2 text-sm leading-6">
      <DeadlineFact job={job} />
      <HiringFacts posting={p} />
      {items
        .filter(([, value]) => value)
        .map(([key, value]) => (
          <div key={key} className="contents">
            <dt className="text-surface-600">{key}</dt>
            <dd className="font-medium whitespace-pre-line [overflow-wrap:anywhere]">{value}</dd>
          </div>
        ))}
    </dl>
  );
}

export function JobDetailView({ job }: { job: JobDetail }) {
  const { posting: p, progress: s } = job;
  return (
    <div className="min-w-0 space-y-5 text-surface-900 [overflow-wrap:anywhere]">
      <div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-surface-600">
          <StageBadge stage={s.stage} />
          {KINDS[p.kind]}
          {s.archived ? ' · 보관 중' : ''}
          {p.url && (
            <a
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-sky-800 hover:underline"
            >
              공고 원문
              <ArrowUpRight size={16} />
            </a>
          )}
        </div>
        <h2 className="mt-3 text-2xl font-bold">{p.company}</h2>
        <p className="mt-1 text-base text-surface-700">{p.position}</p>
      </div>
      <Facts job={job} />
      <Materials items={job.materials} purpose="SENT" />
      {job.submittedText && (
        <details className="border-t border-surface-200 pt-4">
          <summary className="cursor-pointer text-sm font-bold">제출한 지원서 본문</summary>
          <p className="mt-3 text-sm leading-7 whitespace-pre-wrap">{job.submittedText}</p>
        </details>
      )}
      <Materials items={job.materials} purpose="PREPARATION" />
      <Materials items={job.materials} purpose="REFERENCE" />
      {s.notes && (
        <section className="border-t border-surface-200 pt-5">
          <h3 className="text-sm font-bold">메모</h3>
          <p className="mt-2 text-sm leading-6 whitespace-pre-wrap text-surface-700">{s.notes}</p>
        </section>
      )}
      <section className="border-t border-surface-200 pt-5">
        <h3 className="text-sm font-bold">변경 기록</h3>
        <ol className="mt-3 space-y-2 text-sm">
          {job.history.map((event, index) => (
            <li key={index} className="flex flex-wrap justify-between gap-1">
              <span>
                {STAGES[event.stage]}
                {event.archived ? ' · 보관' : job.history[index - 1]?.archived ? ' · 복원' : ''}
              </span>
              <time dateTime={event.recordedAt} className="tabular-nums text-surface-600">
                {jobDate(koreanTime(new Date(event.recordedAt)))}
              </time>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
