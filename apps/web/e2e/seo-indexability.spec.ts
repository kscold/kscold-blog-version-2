import { expect, test } from '@playwright/test';
import {
  canShowFeedAds,
  isIndexableFeed,
  isIndexableFeedLength,
  isIndexableTag,
} from '../src/shared/lib/seo/indexability';

test.describe('SEO 콘텐츠 분량 정책', () => {
  test('피드 본문과 MongoDB 길이 투영이 Unicode 코드포인트 기준을 공유한다', () => {
    expect(isIndexableFeed('가'.repeat(200))).toBe(true);
    expect(isIndexableFeed('\u{20000}'.repeat(199))).toBe(false);
    expect(isIndexableFeedLength(200)).toBe(true);
    expect(isIndexableFeedLength(199)).toBe(false);
    expect(isIndexableFeedLength(Infinity)).toBe(false);
  });

  test('짧은 개발 기록을 색인해도 광고 표시 기준은 낮추지 않는다', () => {
    expect(isIndexableFeed('가'.repeat(419))).toBe(true);
    expect(canShowFeedAds('가'.repeat(499))).toBe(false);
    expect(canShowFeedAds('가'.repeat(500))).toBe(true);
  });

  test('본문 바깥 공백은 피드 분량에 포함하지 않는다', () => {
    expect(isIndexableFeed(`  ${'가'.repeat(199)}  `)).toBe(false);
  });

  test('태그는 공개 글 수로만 색인하고 집계 필드가 없으면 제외한다', () => {
    expect(isIndexableTag({ slug: 'langgraph', publicPostCount: 3 })).toBe(true);
    expect(isIndexableTag({ slug: 'langgraph', publicPostCount: 2 })).toBe(false);
    expect(isIndexableTag({ slug: 'langgraph' })).toBe(false);
    expect(isIndexableTag({ slug: 'langgraph', publicPostCount: 3.5 })).toBe(false);
    expect(isIndexableTag({ slug: 'private', publicPostCount: 30 })).toBe(false);
  });
});
