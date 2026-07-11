import './index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { navigateTo } from '@devvit/web/client';
import { useDiscography } from './hooks/useDiscography';

const claimBadge = (claimState: string) => {
  if (claimState === 'verified') return '✓ Official Artist';
  if (claimState === 'pending') return 'Verification pending';
  return 'Unclaimed';
};

export const App = () => {
  const { artist, loading, error } = useDiscography();

  return (
    <div className="flex relative flex-col justify-center items-center min-h-screen gap-4 bg-white dark:bg-gray-900 py-10">
      <img
        className="object-contain w-1/4 max-w-[120px] mx-auto"
        src="/snoo.png"
        alt="Snoo"
      />

      {loading && (
        <p className="text-base text-gray-600 dark:text-gray-300">
          Loading discography...
        </p>
      )}

      {error && (
        <p className="text-base text-red-600 dark:text-red-400">
          Couldn&apos;t load discography: {error}
        </p>
      )}

      {artist && (
        <div className="flex flex-col items-center gap-4 w-full max-w-md px-4">
          <div className="flex flex-col items-center gap-1">
            <h1 className="text-2xl font-bold text-center text-gray-900 dark:text-gray-100">
              {artist.name}
            </h1>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {claimBadge(artist.claimState)}
            </span>
          </div>

          <div className="flex flex-col gap-2 w-full">
            {artist.releases.map((release) => (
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
