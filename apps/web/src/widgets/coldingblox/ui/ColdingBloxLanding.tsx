import Image from 'next/image';
import Link from 'next/link';
import { ChannelIcon } from './ChannelIcon';
import { FloatingCubes } from './FloatingCubes';
import { GameTrailer } from './GameTrailer';
import {
  COLDINGBLOX_CHANNELS,
  LANDING_COPY,
  UPDATE_REELS,
  type ColdingBloxLanguage,
} from '../model/links';
import { COLDINGBLOX_GAMES, type ColdingBloxGame } from '../model/games';
import './coldingblox.css';
import './responsive.css';

interface ColdingBloxLandingProps {
  language: ColdingBloxLanguage;
  showGift: boolean;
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

function VotedMaps({ language }: SectionProps) {
  const copy = LANDING_COPY[language];
  return (
    <section className="cb-maps" aria-labelledby="cb-maps-title">
      <h2 id="cb-maps-title">{copy.mapsTitle}</h2>
      <ul className="cb-map-list">
        {copy.maps.map(map => (
          <li key={map.name}>
            {map.name}
            <span className={map.open ? 'cb-map-open' : undefined}>
              {map.open ? copy.mapOpen : copy.mapMaking}
            </span>
          </li>
        ))}
      </ul>
      <p>{copy.mapsBody}</p>
      <div className="cb-actions">
        <a href={UPDATE_REELS.instagram}>
          <ChannelIcon name="instagram" />
          {copy.ig}
        </a>
        <a href={UPDATE_REELS.youtube}>
          <ChannelIcon name="youtube" />
          {copy.yt}
        </a>
      </div>
    </section>
  );
}

interface NoticeProps {
  title: string;
  body: string;
}

function Notice({ title, body }: NoticeProps) {
  return (
    <aside className="cb-event">
      <h2>{title}</h2>
      <p>{body}</p>
    </aside>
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

export function ColdingBloxLanding({ language, showGift, showReward }: ColdingBloxLandingProps) {
  const copy = LANDING_COPY[language];
  return (
    <main className="cb-page" lang={language}>
      <FloatingCubes />
      <div className="cb-column">
        <Brand language={language} />
        {COLDINGBLOX_GAMES.map((game, index) => (
          <Game key={game.id} game={game} language={language} isLead={index === 0} />
        ))}
        {showGift && <Notice title={copy.giftTitle} body={copy.giftBody} />}
        <VotedMaps language={language} />
        {showReward && <Notice title={copy.eventTitle} body={copy.eventBody} />}
        <Channels language={language} />
      </div>
    </main>
  );
}
