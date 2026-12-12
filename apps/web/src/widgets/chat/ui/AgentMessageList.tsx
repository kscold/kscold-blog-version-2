'use client';

import Link from 'next/link';
import { memo, useLayoutEffect, useRef, useState } from 'react';
import { AgentMarkdown } from '@/shared/ui/AgentMarkdown';
import { CopyAgentAnswer } from './CopyAgentAnswer';
import { linkAgentSourceCitations, sourceHref, type AgentMessage } from '@/features/chat';

export function AgentMessageList({ messages }: { messages: AgentMessage[] }) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const shouldFollowStreamRef = useRef(true);
  const [showJump, setShowJump] = useState(false);
  const previousLastMessageIdRef = useRef<string | undefined>(undefined);

  useLayoutEffect(() => {
    const container = scrollContainerRef.current;
    const lastMessageId = messages.at(-1)?.id;
    if (!container || !lastMessageId) {
      return;
    }

    const hasNewMessage = previousLastMessageIdRef.current !== lastMessageId;
    previousLastMessageIdRef.current = lastMessageId;
    if (hasNewMessage) shouldFollowStreamRef.current = true;
    if (!hasNewMessage && !shouldFollowStreamRef.current) {
      return;
    }

    container.scrollTop = container.scrollHeight;
    const anchoredTop = container.scrollTop;
    setShowJump(false);
    const frameId = window.requestAnimationFrame(() => {
      // 스크롤 이벤트보다 다음 프레임이 먼저 와도 직접 올린 위치를 덮어쓰지 않는다.
      if (container.scrollTop < anchoredTop - 1) {
        handleScroll();
        return;
      }
      if (shouldFollowStreamRef.current) container.scrollTop = container.scrollHeight;
    });
    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [messages]);

  function handleScroll() {
    const container = scrollContainerRef.current;
    if (!container) {
      return;
    }
    const remaining = container.scrollHeight - container.scrollTop - container.clientHeight;
    shouldFollowStreamRef.current = remaining < 96;
    setShowJump(!shouldFollowStreamRef.current);
  }

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div
        ref={scrollContainerRef}
        data-testid="agent-message-list"
        onScroll={handleScroll}
        className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain bg-surface-50 p-3 custom-scrollbar sm:p-4"
      >
        {messages.map(message => (
          <MessageRow key={message.id} message={message} />
        ))}{' '}
      </div>
      {showJump && (
        <button
          type="button"
          aria-label="최신 답변으로 이동"
          title="최신 답변으로 이동"
          className="absolute bottom-2 right-4 grid size-11 place-items-center rounded-full border border-surface-300 bg-white text-xl text-surface-900 shadow-sm"
          onClick={() => {
            const list = scrollContainerRef.current;
            if (list) list.scrollTop = list.scrollHeight;
            shouldFollowStreamRef.current = true;
            setShowJump(false);
          }}
        >
          <span aria-hidden="true">↓</span>
        </button>
      )}
    </div>
  );
}

// 입력과 스트리밍 중에 바뀌지 않은 대화의 마크다운을 다시 파싱하지 않는다.
const MessageRow = memo(function MessageRow({ message }: { message: AgentMessage }) {
  const currentStage = message.stages?.at(-1);
  const visibleStages = message.isStreaming ? [] : message.stages?.slice(0, 5) || [];
  const linkedContent = linkAgentSourceCitations(message.content, message.sources);

  return (
    <div
      className={`min-w-0 rounded-lg p-3 text-sm leading-7 sm:p-4 ${
        message.role === 'user'
          ? 'ml-8 bg-surface-900 text-white'
          : 'mr-0 border border-surface-200 bg-white text-surface-700 sm:mr-4'
      }`}
    >
      {message.role === 'assistant' ? (
        <>
          {message.isStreaming && (
            <div
              className="mb-3 flex items-start gap-2.5 rounded-xl border border-cyan-100 bg-cyan-50/70 px-3 py-2.5 text-xs leading-5 text-surface-600"
              aria-live="polite"
            >
              <span className="relative mt-1 flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-2 w-2 animate-ping rounded-full bg-cyan-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-500" />
              </span>
              <span className="min-w-0">
                <span className="font-semibold text-cyan-700">
                  {currentStage?.name || '답변 준비'}
                </span>
                <span className="ml-1.5 text-surface-500">
                  {currentStage?.detail || '질문을 이해하고 있습니다.'}
                </span>
              </span>
            </div>
          )}
          {message.content.trim() ? (
            <AgentMarkdown
              content={linkedContent}
              sectionIds={[]}
              allowedLinks={message.sources?.map(sourceHref)}
            />
          ) : message.isStreaming ? (
            <div
              className="flex h-8 items-center gap-1.5 px-1"
              aria-label="답변을 준비하고 있습니다"
            >
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-surface-300 [animation-delay:-0.2s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-surface-300 [animation-delay:-0.1s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-surface-300" />
            </div>
          ) : (
            <p>이 답변의 내용이 비어 있어요.</p>
          )}
        </>
      ) : (
        <p className="whitespace-pre-wrap wrap-break-word wrap-anywhere">{message.content}</p>
      )}
      {(message.responseStatus === 'error' || message.responseStatus === 'interrupted') && (
        <p
          role="status"
          className="mt-3 border-t border-surface-200 pt-2 text-xs font-medium text-surface-600"
        >
          {message.responseStatus === 'error'
            ? '답변을 마치지 못했어요. ' + (currentStage?.detail || '잠시 후 다시 시도해 주세요.')
            : '답변 수신을 멈췄어요. 위 내용은 완성된 답변이 아닐 수 있습니다.'}
        </p>
      )}
      {visibleStages.length > 0 && message.role === 'assistant' && (
        <details className="mt-3 text-xs text-surface-500">
          <summary className="min-h-9 cursor-pointer py-2 font-medium">
            답변 과정 {visibleStages.length}단계
          </summary>
          <div className="grid gap-1.5">
            {visibleStages.map(stage => (
              <div
                key={`${message.id}-${stage.name}-${stage.detail}`}
                className="rounded-xl bg-surface-50 px-3 py-2 text-xs leading-5 text-surface-600"
              >
                <span className="font-semibold text-cyan-600">{stage.name}</span>
                <span className="mx-2 text-surface-300">·</span>
                {stage.detail}
              </div>
            ))}
          </div>
        </details>
      )}
      {message.sources && message.sources.length > 0 && (
        <div className="mt-3 border-t border-surface-200 pt-3">
          <p className="mb-2 text-xs font-semibold text-surface-700">참고한 기록</p>
          <div className="grid gap-2">
            {message.sources.map((source, index) => (
              <Link
                key={`${source.type}-${source.id}`}
                href={sourceHref(source)}
                target={sourceHref(source).startsWith('https://') ? '_blank' : undefined}
                rel={sourceHref(source).startsWith('https://') ? 'noopener noreferrer' : undefined}
                className="group block min-w-0 rounded-xl border border-surface-200 bg-surface-50 px-3 py-2.5 text-xs font-bold text-surface-600 transition hover:border-surface-900 hover:bg-white hover:text-surface-900"
              >
                <span className="flex min-w-0 items-center justify-between gap-2">
                  <span className="min-w-0 line-clamp-2 wrap-anywhere">
                    <span className="mr-2 text-xs font-semibold text-surface-600">
                      {index + 1}. {source.type || 'Vault'}
                    </span>
                    {source.title || source.slug}
                  </span>
                  <span className="shrink-0 text-surface-600 transition group-hover:text-surface-700">
                    열기
                  </span>
                </span>
                {source.excerpt && (
                  <span className="mt-1.5 block line-clamp-2 wrap-break-word text-xs font-normal leading-5 text-surface-600 wrap-anywhere">
                    {source.excerpt}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}
      {message.role === 'assistant' &&
        message.content &&
        !message.isStreaming &&
        message.id !== 'initial-agent-greeting' && <CopyAgentAnswer content={message.content} />}
    </div>
  );
});
