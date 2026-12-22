import { deadlineInfo } from '../../lib/jobDates';
import { DEADLINES, type DeadlineType, type JobPosting } from '../../model/jobTypes';
import { Field, FormSection, JobDateField, Verification, inputClass } from './JobField';

interface Props {
  posting: JobPosting;
  patch: (change: Partial<JobPosting>) => void;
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
      <Verification
        name="공고 확인일"
        value={info.checkedOn}
        set={checkedOn => patch({ deadlineInfo: { ...info, checkedOn } })}
      />
    </FormSection>
  );
}
