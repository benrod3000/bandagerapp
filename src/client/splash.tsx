import './index.css';

import { navigateTo } from '@devvit/web/client';
import { context, requestExpandedMode } from '@devvit/web/client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

export const Splash = () => {
  return (
    <div className="flex relative flex-col justify-center items-center min-h-screen gap-6 bg-[#0D0D0D] text-[#F5F5F0] px-4">
      <div className="flex flex-col items-center gap-1">
        <span className="font-mono text-xs tracking-[0.2em] text-[#F5F5F0]/50 uppercase">
          Discography Catalog
        </span>
        <h1 className="text-4xl font-black uppercase tracking-tight text-center">
          Bandager
        </h1>
      </div>

      <p className="font-mono text-sm text-center text-[#F5F5F0]/60 max-w-xs">
        Hey {context.username ?? 'there'} — official discographies, straight
        from the source.
      </p>

      <button
        className="px-6 py-3 font-black uppercase text-sm bg-[#FF4B1F] text-[#0D0D0D] border-[3px] border-black shadow-[5px_5px_0_#000] cursor-pointer active:shadow-none active:translate-x-[5px] active:translate-y-[5px] transition-transform"
        onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
      >
        Tap to Start
      </button>

      <footer className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-3 font-mono text-[0.7em] uppercase tracking-wide text-[#F5F5F0]/40">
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
    <Splash />
  </StrictMode>
);
