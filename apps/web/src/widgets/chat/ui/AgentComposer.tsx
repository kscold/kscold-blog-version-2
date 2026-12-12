'use client';

import { RotateCw, Send, Square } from 'lucide-react';
import { AGENT_QUESTION_MAX_LENGTH } from '@/features/chat';
import { ChatTextInput } from './ChatTextInput';

interface AgentComposerProps {
  value: string;
  disabled: boolean;
  isLoadingHistory?: boolean;
  isThinking?: boolean;
  onStop?: () => void;
  onRetry?: () => void;
  canRetry?: boolean;
  onChange: (value: string) => void;
  onSubmit: (event?: React.FormEvent) => void;
}

export function AgentComposer({
  value,
  disabled,
  isLoadingHistory = false,
  isThinking = false,
  onStop,
  onRetry,
  canRetry = false,
  onChange,
  onSubmit,
}: AgentComposerProps) {
  return (
    <div>
      {canRetry && onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mb-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-1 py-1 text-xs font-bold text-cyan-700 transition-colors hover:text-surface-900 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-600"
        >
          마지막 질문 다시 보내기 <RotateCw size={15} aria-hidden="true" />
        </button>
      )}
      <form onSubmit={onSubmit} className="flex min-w-0 gap-2.5">
        <ChatTextInput
          label="Agent에게 보낼 질문"
          value={value}
          maxLength={AGENT_QUESTION_MAX_LENGTH}
          onChange={onChange}
          canSubmit={!disabled}
          placeholder={
            isLoadingHistory ? '이전 대화를 불러오고 있어요' : '궁금한 내용을 입력하세요'
          }
        />
        {isThinking && onStop ? (
          <button
            type="button"
            title="답변 수신 중단"
            aria-label="Agent 답변 수신 중단"
            onClick={onStop}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-surface-300 bg-white text-surface-900 transition hover:bg-surface-100 active:bg-surface-200 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-600"
          >
            <Square size={15} fill="currentColor" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="submit"
            title="질문 보내기"
            aria-label="Agent에게 질문 보내기"
            disabled={disabled}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-surface-900 text-white transition-colors hover:bg-surface-800 active:bg-surface-700 focus-visible:outline-2 focus-visible:outline-sky-700 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send size={19} aria-hidden="true" />
          </button>
        )}
      </form>
    </div>
  );
}
