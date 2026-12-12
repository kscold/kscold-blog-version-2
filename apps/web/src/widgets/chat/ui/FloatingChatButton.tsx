'use client';

import { openAgentChat } from '@/features/chat';
import { MessageCircleMore } from 'lucide-react';

interface FloatingChatButtonProps {
  unreadCount?: number;
  bottomOffset?: string;
}

export default function FloatingChatButton({
  unreadCount = 0,
  bottomOffset = 'calc(env(safe-area-inset-bottom, 0px) + 1rem)',
}: FloatingChatButtonProps) {
  return (
    <button
      type="button"
      aria-label="KSCOLD 대화 열기"
      aria-haspopup="dialog"
      className="group fixed right-4 z-1200 flex size-14 items-center justify-center rounded-full bg-surface-900 text-white shadow-md transition-colors hover:bg-surface-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-700 active:bg-surface-700 sm:right-6"
      style={{ bottom: bottomOffset }}
      onClick={event => openAgentChat(event.currentTarget)}
    >
      <MessageCircleMore aria-hidden size={27} strokeWidth={1.8} />
      {unreadCount > 0 && (
        <span className="absolute -right-1 -top-1 flex size-6 items-center justify-center rounded-full bg-red-700 text-xs font-bold">
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      )}
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-full right-0 mb-2 hidden whitespace-nowrap rounded-md bg-surface-900 px-3 py-2 text-xs font-medium text-white sm:group-hover:block sm:group-focus-visible:block"
      >
        Agent에게 묻기
      </span>
    </button>
  );
}
