import React from 'react';
import { Flame } from 'lucide-react';
import { playClick } from '../lib/audio';
import { UIStrings } from '../lib/i18n';

interface HeaderProps {
  strings: UIStrings;
  onNavigate: (sectionId: string) => void;
  warCryActive: boolean;
  warCryCooldown: number;
  warCryRemaining: number;
  onWarCry: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  strings,
  onNavigate,
  warCryActive,
  warCryCooldown,
  warCryRemaining,
  onWarCry,
}) => {
  const ready = !warCryActive && warCryCooldown <= 0;

  return (
    <header className="sticky top-0 z-40 border-b-2 border-[#090606] bg-basalt/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-6 px-5 py-3">
        {/* Zone 1: Brand wordmark + compact BETA badge */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              playClick();
              onNavigate('arena');
            }}
            className="cursor-pointer font-display text-2xl font-bold tracking-wider text-parchment transition-colors hover:text-bronze-light whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bronze"
          >
            SPARTA.FUN
          </button>
          <span className="border border-bronze/60 bg-bronze/15 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-widest text-bronze-light whitespace-nowrap shrink-0">
            BETA
          </span>
        </div>

        {/* Zone 2: Concise single-line nav links */}
        <nav
          aria-label="Навигация"
          className="hidden items-center gap-6 text-sm font-medium text-ash md:flex"
        >
          <button
            type="button"
            onClick={() => {
              playClick();
              onNavigate('arena');
            }}
            className="cursor-pointer border-b-2 border-transparent py-1 transition-colors hover:border-crimson-bright hover:text-parchment whitespace-nowrap shrink-0"
          >
            {strings.navArena}
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              onNavigate('upgrades');
            }}
            className="cursor-pointer border-b-2 border-transparent py-1 transition-colors hover:border-crimson-bright hover:text-parchment whitespace-nowrap shrink-0"
          >
            {strings.navUpgrades}
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              onNavigate('chronicle');
            }}
            className="cursor-pointer border-b-2 border-transparent py-1 transition-colors hover:border-crimson-bright hover:text-parchment whitespace-nowrap shrink-0"
          >
            {strings.navChronicle}
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              onNavigate('achievements');
            }}
            className="cursor-pointer border-b-2 border-transparent py-1 transition-colors hover:border-crimson-bright hover:text-parchment whitespace-nowrap shrink-0"
          >
            {strings.navAchievements}
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              onNavigate('settings');
            }}
            className="cursor-pointer border-b-2 border-transparent py-1 transition-colors hover:border-crimson-bright hover:text-parchment whitespace-nowrap shrink-0"
          >
            {strings.navSettings}
          </button>
        </nav>

        {/* Zone 3: Single primary action — War Cry */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onWarCry}
            disabled={!ready}
            className={`pixel-btn inline-flex items-center gap-2 px-4 py-2 font-display text-sm font-bold tracking-wide whitespace-nowrap shrink-0 ${
              warCryActive
                ? 'cursor-default bg-bronze text-[#120B06]'
                : ready
                  ? 'cursor-pointer bg-crimson text-parchment hover:bg-crimson-bright'
                  : 'cursor-not-allowed bg-stone text-ash opacity-80'
            }`}
          >
            <Flame className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {warCryActive
                ? `${strings.warCryActive} ${Math.ceil(warCryRemaining)}${strings.secSuffix}`
                : ready
                  ? strings.warCry
                  : `${strings.warCryCooldown} ${Math.ceil(warCryCooldown)}${strings.secSuffix}`}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
