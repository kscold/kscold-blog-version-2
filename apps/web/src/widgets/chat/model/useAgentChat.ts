'use client';

import { useEffect, useRef, useState } from 'react';
import { useAuthStore } from '@/entities/user';
import {
  AGENT_QUESTION_MAX_LENGTH,
  createInitialAgentMessages,
  fetchVaultAgentContentScope,
  getOrCreateAgentSessionId,
  isValidAgentSessionId,
  rememberAgentSessionId,
  resetAgentSessionId,
  starterPrompts,
  streamVaultAgentMessage,
  type AgentMessage,
  type VaultAgentChatResponse,
  type VaultAgentContentScope,
} from '@/features/chat';
import {
  addAgentStage,
  completeAgentMessage,
  failAgentMessage,
  INITIAL_STREAM_STAGE,
  interruptAgentMessage,
} from './agentMessageState';
import { useAgentStreamBuffer } from './useAgentStreamBuffer';
import { useAgentHistory } from './useAgentHistory';

export function useAgentChat(isOpen: boolean) {
  const viewerId = useAuthStore(state =>
    state.user ? `${state.user.id}:${state.user.role}` : null
  );
  const historyViewerRef = useRef(viewerId);
  const isViewerCurrent = historyViewerRef.current === viewerId;
  const [agentInput, setAgentInput] = useState('');
  const [agentSessionId, setAgentSessionId] = useState('');
  const [isAgentThinking, setIsAgentThinking] = useState(false);
  const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(true);
  const [agentContentScope, setAgentContentScope] = useState<VaultAgentContentScope>();
  const [agentMessages, setAgentMessages] = useState<AgentMessage[]>(() =>
    createInitialAgentMessages()
  );
  const streamAbortControllerRef = useRef<AbortController | undefined>(undefined);
  const {
    hasLoaded: hasLoadedAgentHistory,
    error: agentHistoryError,
    resetHistory,
    retryHistory,
  } = useAgentHistory({
    isOpen,
    viewerId,
    setMessages: setAgentMessages,
    setSessionId: setAgentSessionId,
  });
  const { flushPendingDelta, queueDelta, resetBuffer } = useAgentStreamBuffer(setAgentMessages);

  const lastAgentMessage = agentMessages[agentMessages.length - 1];
  const dynamicFollowUps =
    lastAgentMessage?.role === 'assistant' && lastAgentMessage.followUps?.length
      ? lastAgentMessage.followUps
      : [];
  const hasConversation = agentMessages.some(message => message.id !== 'initial-agent-greeting');
  const isFollowUp = dynamicFollowUps.length > 0;
  const suggestions = isFollowUp ? dynamicFollowUps : hasConversation ? [] : starterPrompts;
  const isAgentHistoryLoading =
    isOpen && ((!hasLoadedAgentHistory && !agentHistoryError) || !isViewerCurrent);

  useEffect(() => {
    if (historyViewerRef.current === viewerId) return;
    historyViewerRef.current = viewerId;
    streamAbortControllerRef.current?.abort('identity');
    streamAbortControllerRef.current = undefined;
    resetBuffer();
    setAgentSessionId(resetAgentSessionId());
    resetHistory(false);
    setAgentContentScope(undefined);
    setAgentMessages(createInitialAgentMessages());
    setAgentInput('');
    setIsAgentThinking(false);
    setIsSuggestionsOpen(true);
  }, [viewerId, resetBuffer, resetHistory]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    let isCurrent = true;
    void fetchVaultAgentContentScope()
      .then(scope => {
        if (!isCurrent) {
          return;
        }
        setAgentContentScope(scope);
        // 검색 범위는 안내 문구만 갱신한다. 늦은 응답이 복원된 답변을 지우지 않는다.
        const greeting = createInitialAgentMessages(scope)[0];
        setAgentMessages(previous =>
          previous.map(message => (message.id === greeting.id ? greeting : message))
        );
      })
      .catch(() => undefined);

    return () => {
      isCurrent = false;
    };
  }, [isOpen, viewerId]);

  useEffect(() => {
    if (isOpen) {
      return;
    }
    streamAbortControllerRef.current?.abort('closed');
  }, [isOpen]);

  useEffect(() => {
    return () => {
      streamAbortControllerRef.current?.abort('closed');
    };
  }, []);

  const submitAgentQuestion = async (preset?: string) => {
    const question = (preset ?? agentInput).trim();
    if (
      !question ||
      question.length > AGENT_QUESTION_MAX_LENGTH ||
      streamAbortControllerRef.current ||
      !hasLoadedAgentHistory ||
      !isViewerCurrent
    ) {
      return;
    }

    const sessionId = agentSessionId || getOrCreateAgentSessionId();
    const assistantMessageId = `assistant-stream-${Date.now()}`;
    const abortController = new AbortController();
    let completedResponse: VaultAgentChatResponse | undefined;

    resetBuffer();
    streamAbortControllerRef.current = abortController;
    setAgentSessionId(sessionId);
    setAgentMessages(previous => [
      ...previous,
      ...(previous.at(-1)?.role === 'user' && previous.at(-1)?.content === question
        ? []
        : [{ id: `local-user-${Date.now()}`, role: 'user' as const, content: question }]),
      {
        id: assistantMessageId,
        role: 'assistant',
        content: '',
        stages: [INITIAL_STREAM_STAGE],
        isStreaming: true,
      },
    ]);
    if (preset === undefined) setAgentInput('');
    setIsAgentThinking(true);

    try {
      await streamVaultAgentMessage({
        question,
        sessionId,
        onEvent: event => {
          if (abortController.signal.aborted) return;
          if (event.type === 'stage') {
            setAgentMessages(previous => addAgentStage(previous, assistantMessageId, event.stage));
            return;
          }

          if (event.type === 'delta') {
            queueDelta(assistantMessageId, event.delta);
            return;
          }

          if (event.type === 'complete') {
            completedResponse = event.response;
            flushPendingDelta(assistantMessageId);
            if (
              isValidAgentSessionId(event.response.sessionId) &&
              event.response.sessionId !== sessionId
            ) {
              rememberAgentSessionId(event.response.sessionId);
              setAgentSessionId(event.response.sessionId);
            }
            setAgentMessages(previous =>
              completeAgentMessage(previous, assistantMessageId, event.response)
            );
            return;
          }

          if (event.type === 'error') {
            throw new Error(event.message);
          }
        },
        signal: abortController.signal,
      });

      if (!completedResponse) {
        throw new Error('Agent 응답이 끝까지 전달되지 않았습니다.');
      }
    } catch (error) {
      flushPendingDelta(assistantMessageId);
      setAgentMessages(previous =>
        abortController.signal.aborted
          ? interruptAgentMessage(
              previous,
              assistantMessageId,
              abortController.signal.reason === 'user'
            )
          : failAgentMessage(
              previous,
              assistantMessageId,
              error instanceof Error ? error.message : 'Agent 서버 응답을 받지 못했습니다.'
            )
      );
    } finally {
      flushPendingDelta(assistantMessageId);
      if (streamAbortControllerRef.current === abortController) {
        streamAbortControllerRef.current = undefined;
        setIsAgentThinking(false);
      }
    }
  };

  const startNewChat = () => {
    if (streamAbortControllerRef.current) {
      return;
    }
    resetHistory(true);
    const newSessionId = resetAgentSessionId();
    setAgentSessionId(newSessionId);
    setAgentMessages(createInitialAgentMessages(agentContentScope));
    setAgentInput('');
    setIsSuggestionsOpen(true);
  };

  const canStartNewChat = Boolean(agentHistoryError) || hasConversation;
  // 연결이 끊긴 채 새로고침하면 질문만 서버에 남을 수 있다. 사용자가 직접 눌러야 재전송한다.
  const candidate =
    lastAgentMessage?.role === 'user'
      ? lastAgentMessage
      : lastAgentMessage?.responseStatus === 'error' ||
          lastAgentMessage?.responseStatus === 'interrupted'
        ? agentMessages.at(-2)
        : undefined;
  const retryQuestion = candidate?.role === 'user' ? candidate.content.trim() : '';
  const canRetryLastQuestion =
    isViewerCurrent &&
    hasLoadedAgentHistory &&
    !isAgentThinking &&
    retryQuestion.length > 0 &&
    retryQuestion.length <= AGENT_QUESTION_MAX_LENGTH;
  const cancelAgentResponse = () => streamAbortControllerRef.current?.abort('user');
  const retryLastQuestion = () => {
    if (canRetryLastQuestion) void submitAgentQuestion(retryQuestion);
  };

  return {
    agentMessages: isViewerCurrent ? agentMessages : createInitialAgentMessages(),
    agentContentScope: isViewerCurrent ? agentContentScope : undefined,
    isAgentThinking: isViewerCurrent && isAgentThinking,
    isAgentHistoryLoading,
    agentHistoryError,
    retryHistory,
    agentInput: isViewerCurrent ? agentInput : '',
    setAgentInput,
    submitAgentQuestion,
    suggestions: isViewerCurrent ? suggestions : starterPrompts,
    isFollowUp,
    isSuggestionsOpen,
    setIsSuggestionsOpen,
    startNewChat,
    canStartNewChat: isViewerCurrent && canStartNewChat,
    cancelAgentResponse,
    retryLastQuestion,
    canRetryLastQuestion,
  };
}
