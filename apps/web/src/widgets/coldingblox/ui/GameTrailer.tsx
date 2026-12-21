'use client';

import Image, { getImageProps } from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { GAME_POSTER, LANDING_COPY, type ColdingBloxLanguage } from '../model/links';

interface GameTrailerProps {
  language: ColdingBloxLanguage;
}

function canAutoplay() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return !connection?.saveData && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function GameTrailer({ language }: GameTrailerProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const copy = LANDING_COPY[language];
  const poster = { src: GAME_POSTER, alt: copy.posterAlt, width: 640, height: 360 };

  useEffect(() => {
    const video = ref.current;
    if (!video || !canAutoplay()) return;
    video.muted = true;
    // 인앱 브라우저가 자동 재생을 막아도 표지와 기본 재생 버튼은 그대로 둔다.
    void video.play().catch(() => undefined);
  }, []);

  if (failed) return <Image {...poster} alt={copy.posterAlt} className="cb-media" priority />;
  return (
    <video
      ref={ref}
      className="cb-media"
      src="/coldingblox/five-worlds-108.mp4"
      poster={getImageProps(poster).props.src}
      aria-label={copy.trailer}
      muted
      playsInline
      controls
      preload="none"
      onError={() => setFailed(true)}
    >
      <track
        kind="captions"
        src={'/coldingblox/five-worlds-' + language + '.vtt'}
        srcLang={language}
        label={language === 'ko' ? '한국어' : 'English'}
      />
    </video>
  );
}
