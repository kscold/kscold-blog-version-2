import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { cache } from 'react';
import { SITE_URL } from '@/shared/lib/seo/constants';
import {
  COLDINGBLOX_GAMES,
  ColdingBloxLanding,
  LANDING_COPY,
  resolveLanguage,
} from '@/widgets/coldingblox';

interface ColdingBloxPageProps {
  searchParams: Promise<{ lang?: string }>;
}

// 같은 요청을 여러 번 그려도 한국 시간 자정 전후의 보상 상태가 섞이지 않게 한다.
const giftOpen = cache(() => Date.now() < Date.parse('2027-01-01T00:00:00+09:00'));
const rewardOpen = cache(() => Date.now() < Date.parse('2027-01-04T00:00:00+09:00'));

async function languageFor({ searchParams }: ColdingBloxPageProps) {
  const { lang } = await searchParams;
  return resolveLanguage(lang, (await headers()).get('accept-language'));
}

export async function generateMetadata(props: ColdingBloxPageProps): Promise<Metadata> {
  const language = await languageFor(props);
  const copy = LANDING_COPY[language];
  const { title, description } = copy;
  const cover = COLDINGBLOX_GAMES[0].copy[language];
  const url = SITE_URL + '/coldingblox';
  const image = { url: SITE_URL + cover.poster, alt: cover.posterAlt, width: 1920, height: 1080 };
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url, languages: { ko: url + '?lang=ko', en: url + '?lang=en' } },
    openGraph: {
      title,
      description,
      url,
      type: 'website',
      siteName: 'ColdingBlox',
      locale: language === 'ko' ? 'ko_KR' : 'en_US',
      images: [image],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

export default async function ColdingBloxPage(props: ColdingBloxPageProps) {
  const language = await languageFor(props);
  return <ColdingBloxLanding language={language} showGift={giftOpen()} showReward={rewardOpen()} />;
}
