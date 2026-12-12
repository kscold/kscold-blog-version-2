'use client';

import { MessageCircleQuestion } from 'lucide-react';

export function AskAboutPost({ title }: { title: string }) {
  return (
    <a
      href="?chat=open&agentTopic=post"
      data-question-title={title}
      className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-sky-800 hover:underline"
      onClick={event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const url = new URL(window.location.href);
        url.searchParams.set('chat', 'open');
        url.searchParams.set('agentTopic', 'post');
        window.history.replaceState(null, '', url);
      }}
    >
      <MessageCircleQuestion aria-hidden size={18} />이 글에 대해 묻기
    </a>
  );
}
