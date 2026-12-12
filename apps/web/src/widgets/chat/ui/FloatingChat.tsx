'use client';

import { isAdminPath } from '@/shared/config/adminNavigation';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import FloatingChatButton from './FloatingChatButton';
import { closeAgentChat, getAgentEntryQuestion } from '@/features/chat';

const ChatModal = dynamic(() => import('./ChatModal'), { ssr: false });

export default function FloatingChat() {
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
  const isOpen = !isFeedDraftEntry && searchParams.get('chat') === 'open';
  if (isOpen && !shouldLoadModal) setShouldLoadModal(true);

  useEffect(() => {
    if (isFeedDraftEntry) router.replace('/feed?draft=open#feed-composer', { scroll: true });
  }, [isFeedDraftEntry, router]);

  return (
    <>
      {!isAdminPath(pathname) && (
        <div className={isVaultPage ? 'lg:block max-lg:hidden' : undefined}>
          <FloatingChatButton />
        </div>
      )}
      {shouldLoadModal && (
        <ChatModal
          isOpen={isOpen}
          isElevated={isVaultPage}
          onClose={closeAgentChat}
          initialQuestion={initialQuestion}
        />
      )}
    </>
  );
}
