import './index.css';

import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { navigateTo } from '@devvit/web/client';
import { useDiscography } from './hooks/useDiscography';
import { useMusicBrainzSearch } from './hooks/useMusicBrainzSearch';
import type { ArtistRecord } from '../shared/api';

const stampLabel = (claimState: string) => {
  if (claimState === 'verified') return '✓ OFFICIAL';
  if (claimState === 'pending') return 'PENDING';
  return 'UNCLAIMED';
};

const stampColor = (claimState: string) => {
  if (claimState === 'verified') return 'border-[#1F8A5F] text-[#1F8A5F]';
  if (claimState === 'pending') return 'border-[#E8B923] text-[#E8B923]';
  return 'border-[#FF4B1F] text-[#FF4B1F]';
};

export const App = () => {
  const { artist, loading, error } = useDiscography();
  const [displayArtist, setDisplayArtist] = useState<ArtistRecord | null>(null);
  const effectiveArtist = displayArtist ?? artist;

  const {
    query,
    setQuery,
    candidates,
    searching,
    selecting,
    error: mbError,
    search,
    select,
  } = useMusicBrainzSearch((selected) => setDisplayArtist(selected));

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-[#F5F5F0] flex flex-col items-center gap-6 py-10 px-4">
      <div className="flex flex-col items-center gap-1">
        <span className="font-mono text-xs tracking-[0.2em] text-[#F5F5F0]/50 uppercase">
          Bandager // Discography Catalog
        </span>
        <h1 className="text-3xl font-black uppercase tracking-tight">
          Bandager
        </h1>
      </div>

      {/* Search / lookup */}
      <div className="w-full max-w-md flex flex-col gap-2">
        <div className="flex gap-2">
          <input
            className="flex-1 px-3 py-2 font-mono text-sm bg-[#F5F5F0] text-[#0D0D0D] border-[3px] border-black placeholder:text-black/40 focus:outline-none focus:ring-0"
            placeholder="LOOKUP ARTIST (E.G. RANCID)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && search()}
          />
          <button
            className="px-4 py-2 font-black uppercase text-sm bg-[#FF4B1F] text-[#0D0D0D] border-[3px] border-black shadow-[4px_4px_0_#000] cursor-pointer active:shadow-none active:translate-x-[4px] active:translate-y-[4px] transition-transform disabled:opacity-40 disabled:cursor-not-allowed"
            onClick={search}
            disabled={searching || !query.trim()}
          >
            {searching ? '...' : 'Search'}
          </button>
        </div>

        {mbError && (
          <p className="font-mono text-xs text-[#FF4B1F]">! {mbError}</p>
        )}

        {candidates.length > 0 && (
          <div className="flex flex-col gap-2">
            {candidates.map((c) => (
              <button
                key={c.mbid}
                className="flex items-center justify-between w-full px-3 py-2 bg-[#F5F5F0] text-[#0D0D0D] border-[3px] border-black text-left cursor-pointer hover:bg-white shadow-[3px_3px_0_#000] active:shadow-none active:translate-x-[3px] active:translate-y-[3px] transition-transform disabled:opacity-40"
                onClick={() => select(c)}
                disabled={selecting}
              >
                <span className="font-bold uppercase text-sm">
                  {c.name}
                  {c.disambiguation ? (
                    <span className="font-mono font-normal normal-case text-black/50">
                      {' '}
                      ({c.disambiguation})
                    </span>
                  ) : null}
                </span>
                <span className="font-mono text-xs text-black/50">
                  {selecting ? '...' : 'USE →'}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {loading && !displayArtist && (
        <p className="font-mono text-sm text-[#F5F5F0]/60">
          Loading discography...
        </p>
      )}

      {error && !displayArtist && (
        <p className="font-mono text-sm text-[#FF4B1F]">
          ! Couldn&apos;t load discography: {error}
        </p>
      )}

      {effectiveArtist && (
        <div className="w-full max-w-md flex flex-col gap-4">
          {/* Artist header card */}
          <div className="relative bg-[#F5F5F0] text-[#0D0D0D] border-[3px] border-black shadow-[6px_6px_0_#000] px-5 py-6 flex flex-col items-center gap-2">
            <h2 className="text-2xl font-black uppercase tracking-tight text-center">
              {effectiveArtist.name}
            </h2>
            <span
              className={`font-mono text-xs font-bold tracking-widest px-3 py-1 border-2 rotate-[-4deg] ${stampColor(
                effectiveArtist.claimState
              )}`}
            >
              {stampLabel(effectiveArtist.claimState)}
            </span>
          </div>

          {/* Release list */}
          <div className="flex flex-col gap-2">
            {effectiveArtist.releases.map((release) => (
              <div
                key={release.id}
                className="flex items-center justify-between px-4 py-3 bg-[#F5F5F0] text-[#0D0D0D] border-[3px] border-black shadow-[4px_4px_0_#000]"
              >
                <span className="font-bold uppercase text-sm">
                  {release.title}
                </span>
                <span className="font-mono text-xs text-black/60 uppercase whitespace-nowrap ml-3">
                  {release.year} · {release.type}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <footer className="mt-4 flex gap-3 font-mono text-[0.7em] uppercase tracking-wide text-[#F5F5F0]/40">
        <button
          className="cursor-pointer hover:text-[#F5F5F0] transition-colors"
          onClick={() => navigateTo('https://developers.reddit.com/docs')}
        >
          Docs
        </button>
        <span>|</span>
        <button
          className="cursor-pointer hover:text-[#F5F5F0] transition-colors"
          onClick={() => navigateTo('https://www.reddit.com/r/Devvit')}
        >
          r/Devvit
        </button>
        <span>|</span>
        <button
          className="cursor-pointer hover:text-[#F5F5F0] transition-colors"
          onClick={() => navigateTo('https://discord.com/invite/R7yu2wh9Qz')}
        >
          Discord
        </button>
      </footer>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
