'use client';

import { openAgentChat } from '@/features/chat';
import { MessageCircleQuestion } from 'lucide-react';

export function AskAboutPost({ title }: { title: string }) {
  return (
    <a
      href="?chat=open&agentTopic=post"
      data-question-title={title}
      aria-haspopup="dialog"
      className="mb-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-sky-50 px-4 text-sm font-semibold text-sky-800 hover:bg-sky-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 active:text-sky-950"
      onClick={event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        openAgentChat(event.currentTarget, 'post');
      }}
    >
      <MessageCircleQuestion aria-hidden size={18} />이 글에 대해 묻기
    </a>
  );
}
