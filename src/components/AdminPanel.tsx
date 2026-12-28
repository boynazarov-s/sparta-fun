import React from 'react';
import { Crown, ShieldCheck, Sparkles, Swords, Trophy, Zap } from 'lucide-react';
import { playClick } from '../lib/audio';
import { UIStrings } from '../lib/i18n';

interface AdminPanelProps {
  strings: UIStrings;
  godMode: boolean;
  adminSlow: boolean;
  isBoss: boolean;
  onAddGlory: (amount: number) => void;
  onHealShields: () => void;
  onJumpToBoss: () => void;
  onNextLevel: () => void;
  onKillBoss: () => void;
  onAddSeal: () => void;
  onUnlockAllAchievements: () => void;
  onToggleGodMode: () => void;
  onToggleAdminSlow: () => void;
  onClose: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  strings,
  godMode,
  adminSlow,
  isBoss,
  onAddGlory,
  onHealShields,
  onJumpToBoss,
  onNextLevel,
  onKillBoss,
  onAddSeal,
  onUnlockAllAchievements,
  onToggleGodMode,
  onToggleAdminSlow,
  onClose,
}) => {
  return (
    <section className="pixel-panel bg-basalt p-5 border-bronze/70">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-edge pb-3">
        <div className="flex items-center gap-2.5">
          <Crown className="h-5 w-5 text-bronze-light" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold tracking-wide text-bronze-light">
            {strings.adminTitle}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            playClick();
            onClose();
          }}
          className="pixel-btn cursor-pointer bg-stone px-3 py-1 text-xs font-medium text-parchment hover:bg-stone-hover"
        >
          {strings.adminHide}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
        <button
          type="button"
          onClick={() => onAddGlory(1000)}
          className="pixel-btn inline-flex cursor-pointer items-center justify-center gap-1.5 bg-stone px-3 py-2 text-xs font-semibold text-parchment hover:bg-stone-hover"
        >
          <Sparkles className="h-3.5 w-3.5 text-bronze-light" aria-hidden="true" />
          <span>+1 000 {strings.gloryWord}</span>
        </button>

        <button
          type="button"
          onClick={() => onAddGlory(25000)}
          className="pixel-btn inline-flex cursor-pointer items-center justify-center gap-1.5 bg-stone px-3 py-2 text-xs font-semibold text-bronze-light hover:bg-stone-hover"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>+25 000 {strings.gloryWord}</span>
        </button>

        <button
          type="button"
          onClick={onHealShields}
          className="pixel-btn inline-flex cursor-pointer items-center justify-center gap-1.5 bg-stone px-3 py-2 text-xs font-semibold text-parchment hover:bg-stone-hover"
        >
          <ShieldCheck className="h-3.5 w-3.5 text-bronze-light" aria-hidden="true" />
          <span>{strings.adminFullHp}</span>
        </button>

        <button
          type="button"
          onClick={onJumpToBoss}
          className="pixel-btn inline-flex cursor-pointer items-center justify-center gap-1.5 bg-crimson px-3 py-2 text-xs font-semibold text-parchment hover:bg-crimson-bright"
        >
          <Swords className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{strings.adminToBoss}</span>
        </button>

        <button
          type="button"
          onClick={onNextLevel}
          className="pixel-btn inline-flex cursor-pointer items-center justify-center gap-1.5 bg-stone px-3 py-2 text-xs font-semibold text-parchment hover:bg-stone-hover"
        >
          <span>{strings.adminNextLevel}</span>
        </button>

        <button
          type="button"
          onClick={onKillBoss}
          disabled={!isBoss}
          className="pixel-btn inline-flex cursor-pointer items-center justify-center gap-1.5 bg-stone px-3 py-2 text-xs font-semibold text-parchment hover:bg-stone-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span>{strings.adminKillBoss}</span>
        </button>

        <button
          type="button"
          onClick={onAddSeal}
          className="pixel-btn inline-flex cursor-pointer items-center justify-center gap-1.5 bg-stone px-3 py-2 text-xs font-semibold text-bronze-light hover:bg-stone-hover"
        >
          <span>{strings.adminAddSeal}</span>
        </button>

        <button
          type="button"
          onClick={onUnlockAllAchievements}
          className="pixel-btn inline-flex cursor-pointer items-center justify-center gap-1.5 bg-stone px-3 py-2 text-xs font-semibold text-parchment hover:bg-stone-hover"
        >
          <Trophy className="h-3.5 w-3.5 text-bronze-light" aria-hidden="true" />
          <span>{strings.adminAllAch}</span>
        </button>

        <button
          type="button"
          onClick={onToggleGodMode}
          className={`pixel-btn inline-flex cursor-pointer items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold ${
            godMode
              ? 'bg-bronze text-[#120B06]'
              : 'bg-stone text-parchment hover:bg-stone-hover'
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {strings.adminGodMode}: {godMode ? strings.onLabel : strings.offLabel}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleAdminSlow}
          className={`pixel-btn inline-flex cursor-pointer items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold ${
            adminSlow
              ? 'bg-bronze text-[#120B06]'
              : 'bg-stone text-parchment hover:bg-stone-hover'
          }`}
        >
          <Zap className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {strings.adminSlow}: {adminSlow ? strings.onLabel : strings.offLabel}
          </span>
        </button>
      </div>
    </section>
  );
};
