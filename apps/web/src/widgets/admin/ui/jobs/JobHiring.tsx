import { ArrowUpRight } from 'lucide-react';
import { jobDate } from '../../lib/jobDates';
import { yearsLabel } from '../../lib/jobHiring';
import { CERTIFICATES, ENGLISH, FIT, HIRING, type HiringInfo } from '../../model/jobHiring';
import type { JobPosting } from '../../model/jobTypes';

function processStyle(info: HiringInfo) {
  if (info.type === 'UNKNOWN' || !info.checkedOn) return 'text-surface-600';
  return info.type === 'INTERVIEWS' ? 'text-teal-800' : 'text-amber-800';
}

const caution = 'font-semibold text-rose-800';

export function HiringLine({ posting }: { posting: JobPosting }) {
  const h = posting.hiringInfo;
  if (!h) return null;
  const english = ['TEST', 'INTERVIEW', 'DOCUMENTS', 'REQUIRED'].includes(h.english);
  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs leading-5 font-medium text-surface-600">
      <strong className={processStyle(h)}>{HIRING[h.type]}</strong>
      {h.fit && h.fit !== 'UNKNOWN' && (
        <span className={h.fit === 'MISMATCH' ? caution : 'font-semibold'}>{FIT[h.fit]}</span>
      )}
      <span>{yearsLabel(h.minimumYears)}</span>
      <span className={english ? caution : ''}>{ENGLISH[h.english]}</span>
      <span className={h.certificate === 'REQUIRED' ? caution : ''}>
        {CERTIFICATES[h.certificate]}
      </span>
      {!h.checkedOn && <span className="text-amber-800">확인일 없음</span>}
    </div>
  );
}

export function HiringFacts({ posting }: { posting: JobPosting }) {
  const h = posting.hiringInfo;
  if (!h) return null;
  const link = h.sourceUrl || posting.url;
  return (
    <>
      <dt className="text-surface-600">채용 절차</dt>
      <dd className="font-medium whitespace-pre-line">
        <strong className={processStyle(h)}>{HIRING[h.type]}</strong>
        {h.summary && <p>{h.summary}</p>}
      </dd>
      <dt className="text-surface-600">영어</dt>
      <dd className="font-medium whitespace-pre-line">
        {[ENGLISH[h.english], h.englishNote].filter(Boolean).join(' · ')}
      </dd>
      <dt className="text-surface-600">지원 요건</dt>
      <dd className="font-medium whitespace-pre-line">
        {yearsLabel(h.minimumYears)} · {CERTIFICATES[h.certificate]}
        {h.fit && h.fit !== 'UNKNOWN' && (
          <div className="font-semibold text-surface-700">직무 적합도 · {FIT[h.fit]}</div>
        )}
        {h.requirements && <p>{h.requirements}</p>}
        <div className="flex flex-wrap items-center gap-x-2 text-xs text-surface-600">
          {link && (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-8 items-center gap-1 font-semibold text-sky-800 hover:underline"
            >
              전형 근거 <ArrowUpRight size={14} aria-hidden />
            </a>
          )}
          <span>{h.checkedOn ? jobDate(h.checkedOn) + ' 확인' : '확인일 없음'}</span>
        </div>
      </dd>
    </>
  );
}
