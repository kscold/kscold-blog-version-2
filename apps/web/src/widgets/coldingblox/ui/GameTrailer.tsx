'use client';

import Image, { getImageProps } from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { ColdingBloxGame } from '../model/games';
import type { ColdingBloxLanguage } from '../model/links';

interface GameTrailerProps {
  game: ColdingBloxGame;
  language: ColdingBloxLanguage;
  /** 첫 게임만 저절로 재생한다. 두 편을 함께 내려받지 않게 하려는 것이다. */
  isLead: boolean;
}

function canAutoplay() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return !connection?.saveData && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function GameTrailer({ game, language, isLead }: GameTrailerProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const copy = game.copy[language];
  const poster = { src: copy.poster, alt: copy.posterAlt, width: 640, height: 360 };

  useEffect(() => {
    const video = ref.current;
    if (!video || !isLead || !canAutoplay()) return;
    video.muted = true;
    // 인앱 브라우저가 자동 재생을 막아도 표지와 기본 재생 버튼은 그대로 둔다.
    void video.play().catch(() => undefined);
  }, [isLead]);

  if (failed)
    return <Image {...poster} alt={copy.posterAlt} className="cb-media" priority={isLead} />;
  return (
    <video
      ref={ref}
      className="cb-media"
      src={game.video}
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
        src={copy.captions}
        srcLang={language}
        label={language === 'ko' ? '한국어' : 'English'}
      />
    </video>
  );
}
