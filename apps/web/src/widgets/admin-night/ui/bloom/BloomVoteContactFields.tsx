'use client';

import {
  formatPhoneNumber,
  type BloomVoteFormErrors,
  type BloomVoteFormState,
  type UpdateBloomVoteForm,
} from './adminNightBloomForm';

interface BloomVoteContactFieldsProps {
  form: BloomVoteFormState;
  formErrors: BloomVoteFormErrors;
  updateForm: UpdateBloomVoteForm;
  isAuthenticated: boolean;
}

export function BloomVoteContactFields({
  form,
  formErrors,
  updateForm,
  isAuthenticated,
}: BloomVoteContactFieldsProps) {
  return (
    <>
      <p className="text-sm leading-6 text-surface-600">
        {!isAuthenticated && '로그인 없이 투표할 수 있어요. '}일정 안내를 받을 연락처를 남겨 주세요.
      </p>
      <div className="space-y-2">
        <label htmlFor="ai-agent-bloom-name" className="text-sm font-bold text-surface-900">
          이름 <span className="text-sky-800">*</span>
        </label>
        <input
          id="ai-agent-bloom-name"
          value={form.requesterName}
          onChange={event => updateForm('requesterName', event.target.value)}
          autoComplete="name"
          aria-required="true"
          aria-invalid={Boolean(formErrors.requesterName)}
          aria-describedby={formErrors.requesterName ? 'bloom-requesterName-error' : undefined}
          className={`w-full rounded-2xl border bg-surface-50 px-4 py-3 text-base transition-colors placeholder:text-surface-500 focus:border-surface-900 ${
            formErrors.requesterName ? 'border-rose-600' : 'border-surface-500/85'
          }`}
        />
        {formErrors.requesterName && (
          <p id="bloom-requesterName-error" className="text-xs font-bold text-rose-700">
            {formErrors.requesterName}
          </p>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="ai-agent-bloom-email" className="text-sm font-bold text-surface-900">
            이메일 <span className="text-sky-800">*</span>
          </label>
          <input
            id="ai-agent-bloom-email"
            type="email"
            value={form.contactEmail}
            onChange={event => updateForm('contactEmail', event.target.value)}
            placeholder="schedule@example.com"
            autoComplete="email"
            aria-required="true"
            aria-invalid={Boolean(formErrors.contactEmail)}
            aria-describedby={formErrors.contactEmail ? 'bloom-contactEmail-error' : undefined}
            className={`w-full rounded-2xl border bg-surface-50 px-4 py-3 text-base transition-colors placeholder:text-surface-500 focus:border-surface-900 ${
              formErrors.contactEmail ? 'border-rose-600' : 'border-surface-500/85'
            }`}
          />
          {formErrors.contactEmail && (
            <p id="bloom-contactEmail-error" className="text-xs font-bold text-rose-700">
              {formErrors.contactEmail}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="ai-agent-bloom-contact" className="text-sm font-bold text-surface-900">
            연락처 <span className="text-sky-800">*</span>
          </label>
          <input
            id="ai-agent-bloom-contact"
            value={form.contact}
            onChange={event => updateForm('contact', formatPhoneNumber(event.target.value))}
            placeholder="010-1234-5678"
            inputMode="numeric"
            autoComplete="tel"
            aria-required="true"
            aria-invalid={Boolean(formErrors.contact)}
            aria-describedby={formErrors.contact ? 'bloom-contact-error' : undefined}
            className={`w-full rounded-2xl border bg-surface-50 px-4 py-3 text-base transition-colors placeholder:text-surface-500 focus:border-surface-900 ${
              formErrors.contact ? 'border-rose-600' : 'border-surface-500/85'
            }`}
          />
          {formErrors.contact && (
            <p id="bloom-contact-error" className="text-xs font-bold text-rose-700">
              {formErrors.contact}
            </p>
          )}
        </div>
      </div>
    </>
  );
}
