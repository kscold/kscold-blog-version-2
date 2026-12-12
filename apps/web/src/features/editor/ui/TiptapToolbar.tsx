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

export function TiptapToolbar({
  buttons,
  testId,
}: {
  buttons: ToolbarButtonConfig[];
  testId: string;
}) {
  return (
    <div data-testid={testId} className="flex flex-wrap gap-1">
      {buttons.map(button => (
        <ToolbarButton key={button.title} {...button} />
      ))}
    </div>
  );
}

function ToolbarButton({ label, title, active, onClick }: ToolbarButtonConfig) {
  const Icon = icons[label];
  return (
    <button
      type="button"
      title={title}
      aria-label={label}
      aria-pressed={active}
      onMouseDown={event => event.preventDefault()}
      onClick={onClick}
      className={`inline-flex min-h-10 min-w-10 items-center justify-center rounded-md px-2 text-xs font-semibold transition-colors ${active ? 'bg-sky-100 text-sky-900' : 'text-surface-700 hover:bg-surface-100'}`}
    >
      {Icon ? <Icon size={17} aria-hidden /> : label}
    </button>
  );
}
