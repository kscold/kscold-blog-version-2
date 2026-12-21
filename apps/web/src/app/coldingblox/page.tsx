import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { ColdingBloxLanding, resolveLanguage } from '@/widgets/coldingblox';

export const metadata: Metadata = {
  title: { absolute: 'ColdingBlox' },
  description:
    'ColdingBlox의 로블록스 게임과 채널을 한곳에 모았습니다. Play Sand Worm Escape on Roblox.',
  alternates: { canonical: '/coldingblox' },
  openGraph: {
    title: 'ColdingBlox',
    description: 'Sand Worm Escape on Roblox · YouTube · TikTok · Instagram · X',
    url: '/coldingblox',
    images: [{ url: '/coldingblox/sand-worm-escape.jpg', width: 1200, height: 675 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ColdingBlox',
    images: ['/coldingblox/sand-worm-escape.jpg'],
  },
};

interface ColdingBloxPageProps {
  searchParams: Promise<{ lang?: string }>;
}

/** 채널 프로필에 거는 ColdingBlox 링크 모음. 브랜드 화면이라 블로그 틀 없이 단독으로 보여 준다. */
export default async function ColdingBloxPage({ searchParams }: ColdingBloxPageProps) {
  const { lang } = await searchParams;
  const language = resolveLanguage(lang, (await headers()).get('accept-language'));
  return <ColdingBloxLanding language={language} />;
}
