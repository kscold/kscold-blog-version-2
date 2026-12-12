'use client';

import { motion } from 'motion/react';
import { LogIn, PenLine } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect } from 'react';
import {
  FEED_COPILOT_DRAFT_EVENT,
  FeedCopilotPanel,
  takeFeedCopilotDraft,
  type FeedCopilotTransferDraft,
} from '@/features/feed-copilot';
import { FEED_INPUT_LIMITS } from '@/entities/feed';
import type { User } from '@/shared/model/types/user';
import { useFeedComposer } from '@/features/feed';
import { FeedComposerActions } from './FeedComposerActions';
import { FeedComposerEditorCard } from './FeedComposerEditorCard';
import { FeedComposerExpandedPanels } from './FeedComposerExpandedPanels';
import { FeedComposerHeader } from './FeedComposerHeader';
import { FeedComposerHighlights } from './FeedComposerHighlights';

interface FeedComposerProps {
  currentUser: User | null;
}

export function FeedComposer({ currentUser }: FeedComposerProps) {
  const searchParams = useSearchParams();
  const {
    content,
    setContent,
    images,
    removeImage,
    linkUrl,
    setLinkUrl,
    isExpanded,
    setIsExpanded,
    hasDraft,
    shouldShowExpanded,
    initials,
    linkPreview,
    contentError,
    imageError,
    linkError,
    canSubmit,
    createFeed,
    isUploading,
    fileInputRef,
    handleImageUpload,
    handleReset,
    handleSubmit,
    handlePaste,
    handleDrop,
  } = useFeedComposer(currentUser);
  const applyCopilotDraft = useCallback(
    (draft: FeedCopilotTransferDraft) => {
      const tags = draft.tags.map(tag => `#${tag}`).join(' ');
      const nextContent = [draft.title, draft.content, tags].filter(Boolean).join('\n\n');
      if (nextContent) {
        setContent(nextContent);
      }
      if (draft.sourceUrl) {
        setLinkUrl(draft.sourceUrl);
      }
      setIsExpanded(true);
    },
    [setContent, setIsExpanded, setLinkUrl]
  );

  useEffect(() => {
    if (!currentUser || typeof window === 'undefined') {
      return;
    }

    const restoreCopilotDraft = () => {
      const draft = takeFeedCopilotDraft();
      if (draft) {
        applyCopilotDraft(draft);
      }
    };

    restoreCopilotDraft();
    window.addEventListener(FEED_COPILOT_DRAFT_EVENT, restoreCopilotDraft);
    return () => window.removeEventListener(FEED_COPILOT_DRAFT_EVENT, restoreCopilotDraft);
  }, [applyCopilotDraft, currentUser]);

  if (!currentUser) {
    return (
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-surface-200 bg-white p-4 shadow-xs sm:px-6">
        <p className="inline-flex items-center gap-2 text-sm text-surface-600">
          <PenLine size={17} aria-hidden="true" />새 피드
        </p>
        <Link
          href="/login?redirect=%2Ffeed"
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-surface-700"
        >
          <LogIn size={16} aria-hidden="true" />
          로그인하고 글 쓰기
        </Link>
      </div>
    );
  }

  return (
    <motion.section
      id="feed-composer"
      data-testid="feed-composer"
      className="mb-8 overflow-hidden rounded-[32px] border border-surface-200 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.06)] break-keep"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <FeedComposerHeader currentUser={currentUser} initials={initials} />

      <div className="space-y-5 px-5 py-6 sm:px-6 sm:py-7">
        <FeedComposerHighlights />
        <FeedComposerEditorCard
          content={content}
          shouldShowExpanded={shouldShowExpanded}
          onContentChange={setContent}
          contentError={contentError}
          onExpand={() => setIsExpanded(true)}
          onPaste={handlePaste}
          onDrop={handleDrop}
        />
        <FeedCopilotPanel
          key={`${currentUser.id}:${searchParams.get('draft') || ''}`}
          defaultOpen={searchParams.get('draft') === 'open'}
          memo={content}
          sourceUrl={linkUrl}
          onSourceUrlChange={setLinkUrl}
          onExpandComposer={() => setIsExpanded(true)}
          onApplyDraft={draft => {
            applyCopilotDraft({ ...draft, sourceUrl: linkUrl });
          }}
        />
        <FeedComposerExpandedPanels
          shouldShowExpanded={shouldShowExpanded}
          images={images}
          linkUrl={linkUrl}
          linkPreview={linkPreview}
          imageError={imageError}
          linkError={linkError}
          onRemoveImage={removeImage}
          onLinkUrlChange={setLinkUrl}
          onExpand={() => setIsExpanded(true)}
        />
        <FeedComposerActions
          hasDraft={hasDraft}
          isUploading={isUploading}
          isSubmitting={createFeed.isPending}
          canSubmit={canSubmit && !isUploading}
          canAddImages={images.length < FEED_INPUT_LIMITS.imageCount}
          fileInputRef={fileInputRef}
          onUploadFiles={handleImageUpload}
          onToggleExpanded={() => setIsExpanded(prev => !prev)}
          onReset={handleReset}
          onSubmit={handleSubmit}
          shouldShowExpanded={shouldShowExpanded}
        />
      </div>
    </motion.section>
  );
}
