import { useState } from 'react';
import { deadlineInfo, koreanTime } from '../../lib/jobDates';
import {
  isApplied,
  KINDS,
  STAGES,
  newJob,
  type JobDraft,
  type JobPosting,
  type JobProgress,
  type Stage,
} from '../../model/jobTypes';
import { Field, FormSection, JobDateField, inputClass } from './JobField';
import { JobMaterials } from './JobMaterials';
import { JobDeadlineFields } from './JobDeadlineFields';
import { JobHiringFields } from './JobHiringFields';

function PostingFields({
  posting: p,
  patch,
}: {
  posting: JobPosting;
  patch: (change: Partial<JobPosting>) => void;
}) {
  return (
    <FormSection title="공고 정보">
      <Field name="회사명">
        <input
          className={inputClass}
          required
          maxLength={120}
          value={p.company}
          onChange={e => patch({ company: e.target.value })}
        />
      </Field>
      <Field name="직무">
        <input
          className={inputClass}
          required
          maxLength={180}
          value={p.position}
          onChange={e => patch({ position: e.target.value })}
        />
      </Field>
      <Field name="공고 주소" wide>
        <input
          className={inputClass}
          type="url"
          placeholder="https://"
          maxLength={2048}
          value={p.url}
          onChange={e =>
            patch({
              url: e.target.value,
              deadlineInfo: { ...deadlineInfo(p), checkedOn: '', sourceUrl: '' },
            })
          }
        />
      </Field>
      <Field name="공고 출처">
        <input
          className={inputClass}
          maxLength={60}
          placeholder="채용 사이트"
          value={p.platform}
          onChange={e => patch({ platform: e.target.value })}
        />
      </Field>
      <Field name="추천인">
        <input
          className={inputClass}
          maxLength={60}
          value={p.referrer}
          onChange={e => patch({ referrer: e.target.value })}
        />
      </Field>
      <Field name="유형">
        <select
          className={inputClass}
          value={p.kind}
          onChange={e => patch({ kind: e.target.value as JobPosting['kind'] })}
        >
          {Object.entries(KINDS).map(([id, title]) => (
            <option key={id} value={id}>
              {title}
            </option>
          ))}
        </select>
      </Field>
      <Field name="근무지">
        <input
          className={inputClass}
          maxLength={120}
          value={p.location}
          onChange={e => patch({ location: e.target.value })}
        />
      </Field>
      <label className="flex min-h-10 items-center gap-2 text-sm font-semibold">
        <input
          type="checkbox"
          className="size-4 accent-surface-900"
          checked={p.starred}
          onChange={e => patch({ starred: e.target.checked })}
        />
        우선 검토
      </label>
    </FormSection>
  );
}

function StageFields({
  value,
  patch,
  platform,
}: {
  value: JobProgress;
  patch: (change: Partial<JobProgress>) => void;
  platform: string;
}) {
  return (
    <FormSection title="전형">
      <Field name="현재 단계" wide>
        <select
          className={inputClass}
          value={value.stage}
          onChange={e => patch({ stage: e.target.value as Stage })}
        >
          {Object.entries(STAGES).map(([id, title]) => (
            <option key={id} value={id}>
              {title}
            </option>
          ))}
        </select>
      </Field>
      {isApplied(value.stage) && (
        <>
          <JobDateField
            name="지원일"
            required
            max={koreanTime().slice(0, 10)}
            value={value.appliedAt}
            set={appliedAt => patch({ appliedAt })}
          />
          <Field name="실제 제출 경로" wide>
            <input
              required
              className={inputClass}
              placeholder={platform || '공식 채용 사이트, 이메일 등'}
              value={value.channel}
              maxLength={80}
              onChange={e => patch({ channel: e.target.value })}
            />
          </Field>
        </>
      )}
    </FormSection>
  );
}

interface FormProps {
  initial?: JobDraft;
  submit: (job: JobDraft) => void;
  busy: boolean;
  uploading: (value: boolean) => void;
  dirty: () => void;
}

export function JobForm({ initial, submit, busy, uploading, dirty }: FormProps) {
  const [draft, set] = useState<JobDraft>(initial ?? newJob);
  const { posting, progress } = draft;
  const applied = isApplied(progress.stage);
  function update(patch: Partial<JobDraft>) {
    dirty();
    set(current => ({ ...current, ...patch }));
  }
  function patchPosting(patch: Partial<JobPosting>) {
    const next = { ...posting, ...patch };
    if (posting.hiringInfo && ('url' in patch || 'company' in patch || 'position' in patch)) {
      next.hiringInfo = { ...posting.hiringInfo, checkedOn: '', sourceUrl: '', fit: 'UNKNOWN' };
    }
    update({ posting: next });
  }
  function save() {
    if (
      !applied &&
      (progress.appliedAt ||
        progress.channel ||
        draft.submittedText ||
        draft.materials.some(m => m.purpose === 'SENT'))
    ) {
      if (
        !window.confirm(
          '지원 전 단계로 되돌리면 지원일·제출 경로·제출 본문을 지우고 제출 자료를 준비본으로 바꿉니다. 계속할까요?'
        )
      )
        return;
      submit({
        ...draft,
        progress: { ...progress, appliedAt: '', channel: '' },
        submittedText: '',
        materials: draft.materials.map(m =>
          m.purpose === 'SENT' ? { ...m, purpose: 'PREPARATION' } : m
        ),
      });
    } else submit(draft);
  }
  return (
    <form
      id="job-form"
      autoComplete="off"
      onSubmit={event => {
        event.preventDefault();
        if (!busy) save();
      }}
    >
      <fieldset disabled={busy} className="min-w-0 space-y-6">
        <StageFields
          value={progress}
          platform={posting.platform}
          patch={p => update({ progress: { ...progress, ...p } })}
        />
        <PostingFields posting={posting} patch={patchPosting} />
        <JobDeadlineFields posting={posting} patch={patchPosting} />
        <JobHiringFields posting={posting} patch={patchPosting} />
        <JobMaterials
          items={draft.materials}
          applied={applied}
          update={materials => update({ materials })}
          uploading={uploading}
        />
        {applied && (
          <Field name="제출한 지원서 본문">
            <textarea
              rows={6}
              value={draft.submittedText}
              className={inputClass}
              maxLength={30000}
              onChange={e => update({ submittedText: e.target.value })}
            />
          </Field>
        )}
        <FormSection title="다음 일정과 메모">
          <Field name="다음 할 일" wide>
            <textarea
              rows={2}
              className={inputClass}
              maxLength={320}
              value={progress.nextStep}
              onChange={e => update({ progress: { ...progress, nextStep: e.target.value } })}
            />
          </Field>
          <JobDateField
            name="다음 일정"
            value={progress.nextAt}
            set={nextAt => update({ progress: { ...progress, nextAt } })}
          />
          <Field name="메모" wide>
            <textarea
              rows={6}
              className={inputClass}
              maxLength={5000}
              value={progress.notes}
              onChange={e => update({ progress: { ...progress, notes: e.target.value } })}
            />
          </Field>
        </FormSection>
      </fieldset>
    </form>
  );
}
