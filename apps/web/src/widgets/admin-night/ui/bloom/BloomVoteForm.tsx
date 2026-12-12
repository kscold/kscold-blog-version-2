'use client';

import type {
  BloomVoteFormErrors,
  BloomVoteFormState,
  UpdateBloomVoteForm,
} from './adminNightBloomForm';
import { BloomVoteContactFields } from './BloomVoteContactFields';
import { BloomVotePreferenceFields } from './BloomVotePreferenceFields';

interface BloomVoteFormProps {
  form: BloomVoteFormState;
  formErrors: BloomVoteFormErrors;
  updateForm: UpdateBloomVoteForm;
  isAuthenticated: boolean;
  isSubmitting: boolean;
  hasExistingVote: boolean;
  statusMessage: string | null;
  onSubmit: () => void;
}

export function BloomVoteForm({
  form,
  formErrors,
  updateForm,
  isAuthenticated,
  isSubmitting,
  hasExistingVote,
  statusMessage,
  onSubmit,
}: BloomVoteFormProps) {
  return (
    <form
      className="min-w-0 bg-white p-5 text-surface-900 sm:p-7"
      noValidate
      onSubmit={event => {
        event.preventDefault();
        if (!isSubmitting) onSubmit();
      }}
    >
      <fieldset disabled={isSubmitting} className="min-w-0 space-y-5">
        <legend className="mb-2 text-lg font-bold">참여 정보</legend>
        <BloomVoteContactFields
          form={form}
          formErrors={formErrors}
          updateForm={updateForm}
          isAuthenticated={isAuthenticated}
        />

        <BloomVotePreferenceFields form={form} formErrors={formErrors} updateForm={updateForm} />

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-full bg-surface-900 px-5 py-3 text-sm font-semibold active:bg-surface-700 focus-visible:outline-2 focus-visible:outline-sky-700 text-white transition-colors hover:bg-surface-800 disabled:cursor-not-allowed disabled:bg-surface-300"
        >
          {isSubmitting
            ? '투표 저장 중…'
            : hasExistingVote
              ? '투표 다시 저장하기'
              : '관심 투표 남기기'}
        </button>

        {statusMessage && (
          <p
            role="status"
            className="rounded-2xl border border-surface-200 bg-surface-50 px-4 py-3 text-sm leading-6 text-surface-600"
          >
            {statusMessage}
          </p>
        )}
      </fieldset>
    </form>
  );
}
