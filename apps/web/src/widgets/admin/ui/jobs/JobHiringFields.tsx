import {
  CERTIFICATES,
  ENGLISH,
  FIT,
  HIRING,
  unverified,
  type HiringInfo,
} from '../../model/jobHiring';
import type { JobPosting } from '../../model/jobTypes';
import { Field, FormSection, Verification, inputClass } from './JobField';

interface Props {
  posting: JobPosting;
  patch: (change: Partial<JobPosting>) => void;
}

const choices = [
  ['type', '채용 절차', HIRING],
  ['english', '영어 조건', ENGLISH],
  ['certificate', '자격증 조건', CERTIFICATES],
] as const;
const notes = [
  ['summary', '전형 순서·평가 방식', 400],
  ['englishNote', '영어 사용 범위', 240],
  ['requirements', '경력·자격증·기타 조건', 400],
] as const;

export function JobHiringFields({ posting, patch }: Props) {
  const info = posting.hiringInfo ?? unverified;
  function update(change: Partial<HiringInfo>) {
    patch({ hiringInfo: { ...info, checkedOn: '', ...change } });
  }
  return (
    <FormSection title="채용 절차와 지원 요건">
      {choices.map(([key, name, values]) => (
        <Field key={key} name={name}>
          <select
            className={inputClass}
            value={info[key]}
            onChange={e => update({ [key]: e.target.value })}
          >
            {Object.entries(values).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </Field>
      ))}
      <Field name="최소 경력 (년)">
        <input
          type="number"
          min={0}
          max={60}
          step={1}
          className={inputClass}
          placeholder="신입·무관 0"
          value={info.minimumYears ?? ''}
          onChange={e =>
            update({ minimumYears: e.target.value === '' ? null : Number(e.target.value) })
          }
        />
      </Field>
      {notes.map(([key, name, limit]) => (
        <Field key={key} name={name} wide>
          <textarea
            rows={2}
            className={inputClass}
            value={info[key]}
            maxLength={limit}
            onChange={e => update({ [key]: e.target.value })}
          />
        </Field>
      ))}
      <Field name="별도 전형 근거 주소 (선택)" wide>
        <input
          type="url"
          placeholder="https://"
          className={inputClass}
          maxLength={2048}
          value={info.sourceUrl}
          onChange={e => update({ sourceUrl: e.target.value })}
        />
      </Field>
      <Verification
        name="전형 확인일"
        value={info.checkedOn}
        set={checkedOn => update({ checkedOn })}
      />
      <Field name="내 경험과의 적합도" wide>
        <select
          className={inputClass}
          value={info.fit ?? 'UNKNOWN'}
          onChange={e =>
            patch({ hiringInfo: { ...info, fit: e.target.value as HiringInfo['fit'] } })
          }
        >
          {Object.entries(FIT).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </Field>
    </FormSection>
  );
}
