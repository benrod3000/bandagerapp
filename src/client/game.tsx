import './index.css';

import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { navigateTo } from '@devvit/web/client';
import { useDiscography } from './hooks/useDiscography';
import { useMusicBrainzSearch } from './hooks/useMusicBrainzSearch';
import type { ArtistRecord } from '../shared/api';

const claimBadge = (claimState: string) => {
  if (claimState === 'verified') return '✓ Official Artist';
  if (claimState === 'pending') return 'Verification pending';
  return 'Unclaimed';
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
    <div className="flex relative flex-col justify-center items-center min-h-screen gap-4 bg-white dark:bg-gray-900 py-10">
      <img
        className="object-contain w-1/4 max-w-[120px] mx-auto"
        src="/snoo.png"
        alt="Snoo"
      />

      <div className="flex flex-col items-center gap-2 w-full max-w-md px-4">
        <div className="flex gap-2 w-full">
          <input
            className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
            placeholder="Search a real artist (e.g. Rancid)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && search()}
          />
          <button
            className="px-4 py-2 rounded-lg bg-[#d93900] dark:bg-orange-600 text-white cursor-pointer hover:bg-[#c23300] dark:hover:bg-orange-700 disabled:opacity-50"
            onClick={search}
            disabled={searching || !query.trim()}
          >
            {searching ? '...' : 'Search'}
          </button>
        </div>

        {mbError && (
          <p className="text-sm text-red-600 dark:text-red-400">{mbError}</p>
        )}

        {candidates.length > 0 && (
          <div className="flex flex-col gap-1 w-full">
            {candidates.map((c) => (
              <button
                key={c.mbid}
                className="flex items-center justify-between w-full px-3 py-2 rounded-lg bg-[#f6f7f8] dark:bg-gray-800 text-left cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50"
                onClick={() => select(c)}
                disabled={selecting}
              >
                <span className="text-gray-900 dark:text-gray-100">
                  {c.name}
                  {c.disambiguation ? ` (${c.disambiguation})` : ''}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {selecting ? 'Loading...' : 'Use this →'}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {loading && !displayArtist && (
        <p className="text-base text-gray-600 dark:text-gray-300">
          Loading discography...
        </p>
      )}

      {error && !displayArtist && (
        <p className="text-base text-red-600 dark:text-red-400">
          Couldn&apos;t load discography: {error}
        </p>
      )}

      {effectiveArtist && (
        <div className="flex flex-col items-center gap-4 w-full max-w-md px-4">
          <div className="flex flex-col items-center gap-1">
            <h1 className="text-2xl font-bold text-center text-gray-900 dark:text-gray-100">
              {effectiveArtist.name}
            </h1>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {claimBadge(effectiveArtist.claimState)}
            </span>
          </div>

          <div className="flex flex-col gap-2 w-full">
            {effectiveArtist.releases.map((release) => (
              <div
                key={release.id}
                className="flex items-center justify-between w-full px-4 py-2 rounded-lg bg-[#f6f7f8] dark:bg-gray-800"
              >
                <span className="font-medium text-gray-900 dark:text-gray-100">
                  {release.title}
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {release.year} · {release.type}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <footer className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-3 text-[0.8em] text-gray-600 dark:text-gray-400">
        <button
          className="cursor-pointer hover:text-gray-900 dark:hover:text-white transition-colors"
          onClick={() => navigateTo('https://developers.reddit.com/docs')}
        >
          Docs
        </button>
        <span className="text-gray-300 dark:text-gray-600">|</span>
        <button
          className="cursor-pointer hover:text-gray-900 dark:hover:text-white transition-colors"
          onClick={() => navigateTo('https://www.reddit.com/r/Devvit')}
        >
          r/Devvit
        </button>
        <span className="text-gray-300 dark:text-gray-600">|</span>
        <button
          className="cursor-pointer hover:text-gray-900 dark:hover:text-white transition-colors"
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
