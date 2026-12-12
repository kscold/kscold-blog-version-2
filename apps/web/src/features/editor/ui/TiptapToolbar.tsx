import type { ToolbarButtonConfig } from '@/features/editor/model/tiptapToolbar';

import {
  Heading1,
  Heading2,
  Heading3,
  Bold,
  Italic,
  Link2,
  Video,
  ImagePlus,
  Images,
  Pilcrow,
  List,
  ListOrdered,
  Quote,
  CodeXml,
  Minus,
  type LucideIcon,
} from 'lucide-react';

const icons: Record<string, LucideIcon> = {
  H1: Heading1,
  H2: Heading2,
  H3: Heading3,
  B: Bold,
  I: Italic,
  링크: Link2,
  동영상: Video,
  이미지: ImagePlus,
  '가로 이미지': Images,
  텍스트: Pilcrow,
  목록: List,
  번호: ListOrdered,
  인용: Quote,
  코드: CodeXml,
  구분선: Minus,
};

const shortcuts = new Set(['H2', 'B', '링크', '이미지']);

export function TiptapToolbar({
  buttons,
  testId,
  compact,
}: {
  buttons: ToolbarButtonConfig[];
  testId?: string;
  compact?: 'shortcuts' | 'extra';
}) {
  return (
    <div
      data-testid={testId}
      className={
        compact === 'shortcuts' ? 'flex flex-1 justify-around gap-1' : 'flex flex-wrap gap-1'
      }
    >
      {buttons
        .filter(button => compact !== 'shortcuts' || shortcuts.has(button.label))
        .map(button => (
          <ToolbarButton
            key={button.title}
            {...button}
            desktopOnly={compact === 'extra' && shortcuts.has(button.label)}
          />
        ))}
    </div>
  );
}

function ToolbarButton({
  label,
  title,
  active,
  onClick,
  desktopOnly,
}: ToolbarButtonConfig & { desktopOnly: boolean }) {
  const Icon = icons[label];
  return (
    <button
      type="button"
      title={title}
      aria-label={/^(H[123]|B|I)$/.test(label) ? title : label}
      aria-pressed={active}
      onMouseDown={event => event.preventDefault()}
      onClick={onClick}
      className={`${desktopOnly ? 'hidden sm:inline-flex' : 'inline-flex'} min-h-11 min-w-11 max-w-full items-center justify-center rounded-md px-2 text-xs font-semibold transition-colors active:bg-surface-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sky-700 sm:min-h-10 sm:min-w-10 ${active ? 'bg-sky-100 text-sky-900' : 'text-surface-700 hover:bg-surface-100'}`}
    >
      {Icon ? <Icon size={17} aria-hidden /> : <span className="truncate">{label}</span>}
    </button>
  );
}
