'use client';

interface Props {
  isSubmitting: boolean;
  lastSavedText: string | null;
  submitLabel: string;
  onBack: () => void;
}

export function PostEditorSubmitPanel({ isSubmitting, lastSavedText, submitLabel, onBack }: Props) {
  return (
    <div className="space-y-4 border-t border-surface-200 py-5">
      <h3 className="text-base font-bold text-surface-900">저장</h3>
      <p
        role="status"
        data-testid="post-autosave-status"
        className="text-sm leading-5 text-surface-600"
      >
        {lastSavedText || '아직 브라우저에 임시 보관되지 않았습니다.'}
      </p>
      <button
        id="post-submit-button"
        type="submit"
        disabled={isSubmitting}
        data-testid="post-editor-submit"
        className="w-full scroll-mt-40 rounded-lg bg-surface-900 hover:bg-surface-700 active:bg-surface-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? '확인·저장 중…' : submitLabel}
      </button>
      <button
        type="button"
        onClick={onBack}
        disabled={isSubmitting}
        className="w-full rounded-lg border border-surface-300 hover:bg-surface-100 active:bg-surface-200 focus-visible:outline-2 focus-visible:outline-sky-700 px-5 py-3 text-sm font-semibold text-surface-600"
      >
        목록으로 돌아가기
      </button>
    </div>
  );
}
