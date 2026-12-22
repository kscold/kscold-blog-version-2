import { deadlineInfo, koreanTime } from '../../lib/jobDates';
import {
  DEADLINES,
  type DeadlineInfo,
  type DeadlineType,
  type JobPosting,
} from '../../model/jobTypes';
import { Field, FormSection, JobDateField, inputClass } from './JobField';

interface Props {
  posting: JobPosting;
  patch: (change: Partial<JobPosting>) => void;
}

function Verification({ info, patch }: { info: DeadlineInfo; patch: Props['patch'] }) {
  const today = koreanTime().slice(0, 10);
  const set = (checkedOn: string) => patch({ deadlineInfo: { ...info, checkedOn } });
  return (
    <div className="flex min-w-0 items-end gap-1.5 sm:col-span-2">
      <div className="min-w-0 flex-1">
        <Field name="공고 확인일">
          <input
            className={inputClass}
            type="date"
            max={today}
            value={info.checkedOn}
            onChange={event => set(event.target.value)}
          />
        </Field>
      </div>
      <button
        type="button"
        className="min-h-11 shrink-0 rounded-lg bg-surface-100 px-2.5 text-xs font-bold text-surface-800 hover:bg-surface-200"
        onClick={() => set(today)}
      >
        오늘 확인
      </button>
    </div>
  );
}

export function JobDeadlineFields({ posting, patch }: Props) {
  const info = deadlineInfo(posting);
  function changeType(type: DeadlineType) {
    const deadline = type === 'FIXED' || type === 'CLOSED' ? posting.deadline : '';
    patch({ deadline, deadlineInfo: { ...info, type, checkedOn: '' } });
  }
  function changeDate(deadline: string) {
    const type = info.type === 'CLOSED' ? 'CLOSED' : deadline ? 'FIXED' : 'UNKNOWN';
    patch({ deadline, deadlineInfo: { ...info, type, checkedOn: '' } });
  }
  return (
    <FormSection title="공고 마감 · 한국 시간">
      <Field name="마감 구분" wide>
        <select
          className={inputClass}
          value={info.type}
          onChange={event => changeType(event.target.value as DeadlineType)}
        >
          {Object.entries(DEADLINES).map(([key, text]) => (
            <option key={key} value={key}>
              {text}
            </option>
          ))}
        </select>
      </Field>
      {['FIXED', 'UNKNOWN', 'CLOSED'].includes(info.type) && (
        <JobDateField
          name="마감일"
          value={posting.deadline}
          required={info.type === 'FIXED'}
          set={changeDate}
        />
      )}
      <Field name="별도 마감 근거 주소 (선택)" wide>
        <input
          className={inputClass}
          type="url"
          maxLength={2048}
          placeholder="https://"
          value={info.sourceUrl}
          onChange={event =>
            patch({ deadlineInfo: { ...info, sourceUrl: event.target.value, checkedOn: '' } })
          }
        />
      </Field>
      <Verification info={info} patch={patch} />
    </FormSection>
  );
}
