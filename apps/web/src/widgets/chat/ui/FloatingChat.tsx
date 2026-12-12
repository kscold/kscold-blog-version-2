'use client';

import { isAdminPath } from '@/shared/config/adminNavigation';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import FloatingChatButton from './FloatingChatButton';
import { getAgentEntryQuestion } from '@/features/chat';

const ChatModal = dynamic(() => import('./ChatModal'), { ssr: false });

export default function FloatingChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [shouldLoadModal, setShouldLoadModal] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isVaultPage = pathname.startsWith('/vault');
  const topic = searchParams.get('agentTopic');
  const currentPost =
    topic === 'post' && pathname.startsWith('/blog/') && typeof document !== 'undefined'
      ? document.querySelector<HTMLElement>('main article [data-question-title]')?.dataset
          .questionTitle
      : undefined;
  const initialQuestion = currentPost
    ? '블로그 글 「' + currentPost.slice(0, 180) + '」의 핵심 내용을 요약해줘.'
    : getAgentEntryQuestion(topic);

  const isFeedDraftEntry =
    searchParams.get('chat') === 'feed' || searchParams.get('chatMode') === 'feed';
  const query = searchParams.toString();
  const [previousQuery, setPreviousQuery] = useState<string | null>(null);
  if (previousQuery !== query) {
    setPreviousQuery(query);
    const shouldOpen = !isFeedDraftEntry && searchParams.get('chat') === 'open';
    setIsOpen(shouldOpen);
    if (shouldOpen) setShouldLoadModal(true);
  }

  useEffect(() => {
    if (isFeedDraftEntry) router.replace('/feed?draft=open#feed-composer', { scroll: true });
  }, [isFeedDraftEntry, query, router]);

  const handleOpen = useCallback(() => {
    setShouldLoadModal(true);
    setIsOpen(true);
    updateChatLocation(true);
  }, []);

  useEffect(() => {
    window.addEventListener('kscold-agent-chat:open', handleOpen);
    return () => window.removeEventListener('kscold-agent-chat:open', handleOpen);
  }, [handleOpen]);

  const handleClose = () => {
    setIsOpen(false);
    updateChatLocation(false);
  };

  return (
    <>
      {!isAdminPath(pathname) && (
        <div className={isVaultPage ? 'lg:block max-lg:hidden' : undefined}>
          <FloatingChatButton onClick={handleOpen} unreadCount={0} />
        </div>
      )}
      {shouldLoadModal && (
        <ChatModal
          isOpen={isOpen}
          isElevated={isVaultPage}
          onClose={handleClose}
          initialQuestion={initialQuestion}
        />
      )}
    </>
  );
}

// 채팅 UI만 바뀌므로 페이지 요청 없이 기존 검색 조건과 본문 위치를 보존한다.
function updateChatLocation(open: boolean) {
  const url = new URL(window.location.href);
  if (open) {
    url.searchParams.set('chat', 'open');
  } else {
    url.searchParams.delete('chat');
    url.searchParams.delete('agentTopic');
  }
  window.history.replaceState(null, '', url);
}
