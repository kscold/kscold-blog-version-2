'use client';

import dynamic from 'next/dynamic';
import type { ReactNode } from 'react';
import { MarkdownContent } from '@/shared/ui/MarkdownContent';
import { ImageUpload } from '@/shared/ui/ImageUpload';
import type { PostFormData } from '@/features/editor/model/types';

const TiptapEditor = dynamic(() => import('@/features/editor/ui/TiptapEditor'), { ssr: false });

export type ViewMode = 'editor' | 'preview';

interface PostEditorHeaderProps {
  mode: 'create' | 'edit';
  form: PostFormData;
  viewMode: ViewMode;
  restoredFromAutosave: boolean;
  onViewModeChange: (mode: ViewMode) => void;
  onTitleChange: (value: string) => void;
  address: ReactNode;
  onContentChange: (value: string) => void;
  onExcerptChange: (value: string) => void;
  onCoverImageChange: (value: string) => void;
  editorKey: string | number;
}

export function PostEditorHeader({
  mode,
  form,
  viewMode,
  restoredFromAutosave,
  onViewModeChange,
  onTitleChange,
  address,
  onContentChange,
  onExcerptChange,
  onCoverImageChange,
  editorKey,
}: PostEditorHeaderProps) {
  return (
    <section
      data-testid="post-editor-surface"
      className="min-w-0 rounded-lg border border-surface-200 bg-white"
    >
      <div className="border-b border-surface-200 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-2">
            <div>
              <h1 className="text-lg font-bold text-surface-900">
                {mode === 'create' ? '새 포스트 작성' : '포스트 수정'}
              </h1>
            </div>
          </div>

          <div className="inline-flex rounded-lg border border-surface-200 bg-white p-1 sm:w-auto">
            {(['editor', 'preview'] as ViewMode[]).map(vm => (
              <button
                key={vm}
                type="button"
                onClick={() => onViewModeChange(vm)}
                aria-pressed={viewMode === vm}
                data-testid={`post-editor-view-${vm}`}
                className={`whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold transition-colors sm:flex-none ${
                  viewMode === vm
                    ? 'bg-surface-900 text-white'
                    : 'text-surface-500 hover:text-surface-900'
                }`}
              >
                {vm === 'editor' ? '문서 편집' : '미리보기'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-3 px-4 py-4 sm:px-6 sm:py-5">
        {restoredFromAutosave && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            이 브라우저에 임시 보관한 작성 내용을 복구했습니다. 주소와 발행 설정을 확인해 주세요.
          </div>
        )}

        <div>
          <div className="space-y-5">
            <textarea
              rows={2}
              id="post-title"
              aria-label="제목"
              value={form.title}
              onChange={e => onTitleChange(e.target.value.replace(/[\r\n]+/g, ' '))}
              placeholder="제목 없음"
              data-testid="post-editor-title"
              className="block w-full resize-y border-0 bg-transparent p-0 text-xl font-bold leading-snug text-surface-900 placeholder:text-surface-500 focus:outline-hidden sm:text-3xl"
              required
            />

            {address}
          </div>
        </div>

        <div id="post-document" tabIndex={-1} className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-surface-900">본문</p>
            </div>
          </div>

          {viewMode === 'editor' ? (
            <TiptapEditor
              key={editorKey}
              defaultContent={form.content}
              onChange={onContentChange}
              minHeight="560px"
            />
          ) : (
            <div className="min-h-[560px] rounded-lg border border-surface-200 bg-white px-6 py-6 sm:px-8 sm:py-8">
              <MarkdownContent content={form.content} />
            </div>
          )}
        </div>

        <details
          data-testid="post-editor-cover"
          open={form.coverImage ? true : undefined}
          className="border-y border-surface-200 py-2"
        >
          <summary className="cursor-pointer py-3 text-sm font-semibold text-surface-900">
            커버 이미지 {form.coverImage ? '변경' : '추가'}
          </summary>
          <ImageUpload
            currentImage={form.coverImage || undefined}
            onUploadSuccess={onCoverImageChange}
            testId="post-editor-cover-upload"
          />
        </details>
        <div>
          <div className="mb-3">
            <p className="text-sm font-semibold text-surface-900">
              요약{' '}
              <span className="font-normal text-surface-400">
                {mode === 'create' ? '(비워두면 본문에서 자동 생성)' : '(비우면 요약 없음)'}
              </span>
            </p>
            <p className="mt-1 text-sm text-surface-500">
              목록, 피드, 검색 결과에서 먼저 보일 짧은 소개 문구입니다.
            </p>
          </div>
          <textarea
            value={form.excerpt}
            onChange={e => onExcerptChange(e.target.value)}
            placeholder="포스트 요약을 입력하세요"
            rows={4}
            data-testid="post-editor-excerpt"
            className="w-full rounded-lg border border-surface-200 bg-white px-4 py-4 text-surface-900 placeholder:text-surface-400 focus:outline-hidden focus:ring-1 focus:ring-surface-900"
          />
        </div>
      </div>
    </section>
  );
}
