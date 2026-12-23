import Image from 'next/image';
import Link from 'next/link';
import { ChannelIcon } from './ChannelIcon';
import { FloatingCubes } from './FloatingCubes';
import { GameTrailer } from './GameTrailer';
import {
  COLDINGBLOX_CHANNELS,
  LANDING_COPY,
  POLL_REEL,
  type ColdingBloxLanguage,
} from '../model/links';
import { COLDINGBLOX_GAMES, type ColdingBloxGame } from '../model/games';
import './coldingblox.css';
import './responsive.css';

interface ColdingBloxLandingProps {
  language: ColdingBloxLanguage;
  showReward: boolean;
}

type SectionProps = Pick<ColdingBloxLandingProps, 'language'>;

function Brand({ language }: SectionProps) {
  const otherLanguage = language === 'ko' ? 'en' : 'ko';
  return (
    <header className="cb-topbar">
      <Image
        src="/coldingblox/emblem.png"
        alt=""
        width={44}
        height={44}
        className="cb-emblem"
        priority
      />
      <h1 className="cb-wordmark">
        Colding<span>Blox</span>
      </h1>
      <Link
        href={'/coldingblox?lang=' + otherLanguage}
        className="cb-lang"
        hrefLang={otherLanguage}
      >
        {LANDING_COPY[language].switchLanguage}
      </Link>
    </header>
  );
}

interface GameProps extends SectionProps {
  game: ColdingBloxGame;
  isLead: boolean;
}

function Game({ game, language, isLead }: GameProps) {
  const copy = game.copy[language];
  const shared = LANDING_COPY[language];
  return (
    <section className="cb-game" aria-labelledby={game.id}>
      <GameTrailer game={game} language={language} isLead={isLead} />
      <div className="cb-game-body">
        <h2 id={game.id}>{copy.name}</h2>
        <p>{copy.summary}</p>
        <a href={'/go/' + game.playCode} className="cb-play" aria-describedby={game.id}>
          <ChannelIcon name="roblox" />
          {shared.play}
        </a>
        <p className="cb-play-note">{shared.playNote}</p>
      </div>
    </section>
  );
}

function MapVote({ language }: SectionProps) {
  const copy = LANDING_COPY[language];
  return (
    <section className="cb-vote" aria-labelledby="cb-vote-title">
      <h2 id="cb-vote-title">{copy.poll}</h2>
      <ol className="cb-options">
        {copy.choices.map((choice, index) => (
          <li key={choice}>
            <b>{'ABCD'[index]}</b>
            {choice}
          </li>
        ))}
      </ol>
      <p>{copy.instructions}</p>
      <div className="cb-actions">
        <a href={POLL_REEL}>
          <ChannelIcon name="instagram" />
          {copy.ig}
        </a>
        <a href={'https://www.youtube.com/shorts/' + copy.short}>
          <ChannelIcon name="youtube" />
          {copy.yt}
        </a>
      </div>
    </section>
  );
}

function Channels({ language }: SectionProps) {
  return (
    <nav aria-labelledby="cb-channels">
      <h2 id="cb-channels" className="cb-section-title">
        {LANDING_COPY[language].channelsTitle}
      </h2>
      <ul className="cb-channels">
        {COLDINGBLOX_CHANNELS.map(channel => (
          <li key={channel.icon}>
            <a href={channel.href} className="cb-channel">
              <ChannelIcon name={channel.icon} />
              <span className="cb-channel-text">
                <strong>{channel.name}</strong>
                <span>{channel.handle}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function ColdingBloxLanding({ language, showReward }: ColdingBloxLandingProps) {
  const copy = LANDING_COPY[language];
  return (
    <main className="cb-page" lang={language}>
      <FloatingCubes />
      <div className="cb-column">
        <Brand language={language} />
        {COLDINGBLOX_GAMES.map((game, index) => (
          <Game key={game.id} game={game} language={language} isLead={index === 0} />
        ))}
        <MapVote language={language} />
        {showReward && (
          <aside className="cb-event">
            <h2>{copy.eventTitle}</h2>
            <p>{copy.eventBody}</p>
          </aside>
        )}
        <Channels language={language} />
      </div>
    </main>
  );
}
