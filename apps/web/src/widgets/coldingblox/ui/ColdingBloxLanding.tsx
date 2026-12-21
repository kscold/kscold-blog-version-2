import Image from 'next/image';
import Link from 'next/link';
import { ChannelIcon } from './ChannelIcon';
import { FloatingCubes } from './FloatingCubes';
import {
  COLDINGBLOX_CHANNELS,
  LANDING_COPY,
  PLAY_LINK_CODE,
  type ColdingBloxLanguage,
} from '../model/links';
import './coldingblox.css';

interface ColdingBloxLandingProps {
  language: ColdingBloxLanguage;
}

/** 틱톡·인스타·유튜브 프로필에서 여는 ColdingBlox 링크 모음. 휴대폰 인앱 브라우저를 기준으로 그린다. */
export function ColdingBloxLanding({ language }: ColdingBloxLandingProps) {
  const copy = LANDING_COPY[language];
  const otherLanguage = language === 'ko' ? 'en' : 'ko';

  return (
    <main className="cb-page" lang={language}>
      <FloatingCubes />
      <div className="cb-column">
        <nav className="cb-topbar cb-rise" style={{ animationDelay: '0ms' }}>
          <Link
            href={`/coldingblox?lang=${otherLanguage}`}
            className="cb-lang"
            hrefLang={otherLanguage}
          >
            {copy.switchLanguage}
          </Link>
        </nav>

        <header className="cb-brand cb-rise" style={{ animationDelay: '60ms' }}>
          <Image
            src="/coldingblox/emblem.png"
            alt=""
            width={88}
            height={88}
            className="cb-emblem"
            priority
          />
          <h1 className="cb-wordmark">
            Colding<span>Blox</span>
          </h1>
          <p className="cb-tagline">{copy.tagline}</p>
        </header>

        <section
          className="cb-game cb-rise"
          style={{ animationDelay: '160ms' }}
          aria-labelledby="cb-game-name"
        >
          <Image
            src="/coldingblox/sand-worm-escape.jpg"
            alt={copy.gameName}
            width={1200}
            height={675}
            sizes="(max-width: 480px) 100vw, 440px"
            className="cb-game-image"
            priority
          />
          <div className="cb-game-body">
            <h2 id="cb-game-name">{copy.gameName}</h2>
            <p>{copy.gameSummary}</p>
          </div>
          <a href={`/go/${PLAY_LINK_CODE}`} className="cb-play">
            <ChannelIcon name="roblox" />
            {copy.play}
          </a>
          <p className="cb-play-note">{copy.playNote}</p>
        </section>

        <section className="cb-event cb-rise" style={{ animationDelay: '240ms' }}>
          <h3>{copy.eventTitle}</h3>
          <p>{copy.eventBody}</p>
        </section>

        <section
          className="cb-rise"
          style={{ animationDelay: '300ms' }}
          aria-labelledby="cb-channels"
        >
          <h2 id="cb-channels" className="cb-section-title">
            {copy.channelsTitle}
          </h2>
          <ul className="cb-channels">
            {COLDINGBLOX_CHANNELS.map((channel, index) => (
              <li
                key={channel.code}
                className="cb-rise"
                style={{ animationDelay: `${340 + index * 50}ms` }}
              >
                <a href={`/go/${channel.code}`} className="cb-channel">
                  <ChannelIcon name={channel.icon} />
                  <span className="cb-channel-text">
                    <strong>{channel.name}</strong>
                    <span>{channel.handle}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
