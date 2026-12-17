import { filterVisibleTagNames } from './tags';

// 서버의 FeedHashtags와 같은 규칙으로, 글 끝의 태그 전용 줄만 분리한다.
const HASHTAG = /^#[\p{L}\p{N}_][\p{L}\p{M}\p{N}_-]{0,63}$/u;
const MAX_TAGS = 30;

function hasOpenFence(lines: string[]) {
  let fence = '';
  for (const line of lines) {
    const match = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (!match) continue;
    if (!fence) fence = match[1];
    else if (match[1].startsWith(fence) && !match[2].trim()) fence = '';
  }
  return Boolean(fence);
}

export function splitFeedTags(content = '', storedTags: string[] = []) {
  const lines = content.trimEnd().split(/\r?\n/);
  const trailing: string[] = [];
  while (lines.length) {
    const line = lines[lines.length - 1];
    if (!line.trim()) {
      lines.pop();
      continue;
    }
    if (!/^ {0,3}#/.test(line)) break;
    const words = line.trim().split(/\s+/);
    if (!words.every(word => HASHTAG.test(word))) break;
    trailing.unshift(...words.map(word => word.slice(1)));
    if (trailing.length > MAX_TAGS) break;
    lines.pop();
  }

  const separate = trailing.length > 0 && trailing.length <= MAX_TAGS && !hasOpenFence(lines);
  // 관리자가 합치거나 이름을 바꾼 태그는 저장된 목록이 우선이다.
  const tags = storedTags.length || !separate ? storedTags : trailing;
  const names = tags.map(tag => tag.trim().replace(/^#/, '').normalize('NFC')).filter(Boolean);
  return {
    content: separate ? lines.join('\n').trimEnd() : content,
    tags: [...new Set(filterVisibleTagNames(names))],
  };
}
