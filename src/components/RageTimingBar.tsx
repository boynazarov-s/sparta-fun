import React from 'react';
import { Heart, Pause, Play, ShieldAlert, Swords } from 'lucide-react';
import { BossAttackPhase } from '../lib/bossFight';
import { UIStrings } from '../lib/i18n';

interface RageTimingBarProps {
  strings: UIStrings;
  heroHp: number;
  heroMaxHp: number;
  heroDamage: number;
  critDamage: number;
  critChance: number; // 0..1
  lastFeedback: 'none' | 'sparta' | 'push' | 'miss';
  streak: number;
  warCryActive: boolean;
  gameOver: boolean;
  paused: boolean;
  pauseReason: 'none' | 'manual' | 'shop' | 'modal';
  isBoss: boolean;
  enemyAttackPhase: BossAttackPhase;
  enemyAttackRatio: number; // 0..1 remaining time during telegraph
  enemyChargeRatio: number; // 0..1 charge progress toward next enemy attack
  onTogglePause: () => void;
  onBlock: () => void;
  onStrike: () => void;
}

export const RageTimingBar: React.FC<RageTimingBarProps> = ({
  strings,
  heroHp,
  heroMaxHp,
  heroDamage,
  critDamage,
  critChance,
  lastFeedback,
  streak,
  warCryActive,
  gameOver,
  paused,
  pauseReason,
  isBoss,
  enemyAttackPhase,
  enemyAttackRatio,
  enemyChargeRatio,
  onTogglePause,
  onBlock,
  onStrike,
}) => {
  const hpPct = heroMaxHp > 0 ? Math.max(0, Math.min(100, (heroHp / heroMaxHp) * 100)) : 0;
  const lowHp = hpPct <= 30 && !gameOver;
  const telegraphing = enemyAttackPhase === 'telegraph' && !paused && !gameOver;
  const critPct = Math.round(critChance * 100);

  const statusText = gameOver
    ? strings.statusGameOver
    : paused
      ? pauseReason === 'shop'
        ? strings.statusPauseShop
        : pauseReason === 'modal'
          ? strings.statusPauseModal
          : strings.statusPauseManual
      : telegraphing
        ? isBoss
          ? strings.statusBossTelegraph
          : strings.statusEnemyTelegraph
        : enemyAttackPhase === 'parried'
          ? strings.statusParried
          : enemyAttackPhase === 'kick'
            ? isBoss
              ? strings.statusBossHit
              : strings.statusEnemyHit
            : lastFeedback === 'sparta'
              ? strings.statusCritHit
              : lastFeedback === 'push'
                ? strings.statusPushHit
                : strings.statusTapHint;

  return (
    <div
      className={`pixel-panel bg-stone p-3.5 sm:p-5 ${
        telegraphing ? 'ring-2 ring-crimson-bright' : ''
      }`}
    >
      {/* Top row: Label + Hero HP Bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
          <span className="font-display text-base font-bold tracking-wide text-parchment">
            {strings.battleTitle}
          </span>
          <span className="text-ash" aria-hidden="true">·</span>
          <span
            className={
              paused
                ? 'font-semibold text-moon'
                : telegraphing
                  ? 'font-bold text-crimson-bright'
                  : enemyAttackPhase === 'parried' || lastFeedback === 'sparta'
                    ? 'font-semibold text-bronze-light'
                    : enemyAttackPhase === 'kick'
                      ? 'font-semibold text-[#E8837B]'
                      : 'text-ash'
            }
          >
            {statusText}
          </span>
        </div>

        {/* Hero HP Bar */}
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1 font-mono text-xs font-bold tabular-nums text-parchment">
            <Heart
              className={`h-4 w-4 ${lowHp ? 'text-crimson-bright' : 'text-crimson'}`}
              aria-hidden="true"
            />
            <span>
              {Math.ceil(heroHp)}/{Math.ceil(heroMaxHp)} HP
            </span>
          </span>
          <div className="pixel-well h-3.5 w-28 overflow-hidden bg-[#140908] sm:w-36">
            <div
              className={`h-full transition-transform duration-200 origin-left ${
                lowHp
                  ? 'bg-crimson-bright'
                  : hpPct <= 60
                    ? 'bg-gradient-to-r from-crimson to-bronze'
                    : 'bg-gradient-to-r from-crimson-bright via-crimson to-bronze-light'
              }`}
              style={{ transform: `scaleX(${hpPct / 100})` }}
            />
          </div>
        </div>
      </div>

      {/* Live Enemy Attack Meter (replaces moving stick & yellow zone) */}
      <div
        className={`pixel-well relative h-5 w-full overflow-hidden bg-[#140B0B] ${
          warCryActive ? 'ring-1 ring-bronze' : ''
        } ${paused ? 'opacity-70' : ''}`}
        aria-label={telegraphing ? 'Замах врага — время нажать блок' : 'Шкала атаки врага'}
      >
        {telegraphing ? (
          <>
            <div
              className="h-full origin-left bg-gradient-to-r from-bronze-light via-crimson-bright to-crimson"
              style={{ transform: `scaleX(${Math.max(0, Math.min(1, enemyAttackRatio))})` }}
            />
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center font-display text-[11px] font-bold tracking-wider text-parchment drop-shadow-[0_1px_0_#090606]">
              {strings.meterTelegraph}
            </span>
          </>
        ) : enemyAttackPhase === 'parried' ? (
          <>
            <div className="h-full w-full bg-gradient-to-r from-bronze to-bronze-light opacity-90" />
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center font-display text-[11px] font-bold tracking-wider text-[#120B06]">
              {strings.meterParry}
            </span>
          </>
        ) : enemyAttackPhase === 'kick' ? (
          <>
            <div className="h-full w-full bg-crimson opacity-90" />
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center font-display text-[11px] font-bold tracking-wider text-parchment">
              {strings.meterHitTaken}
            </span>
          </>
        ) : (
          <>
            <div
              className="h-full origin-left bg-gradient-to-r from-[#3D1210] via-[#7A1B16] to-crimson-bright transition-transform duration-100"
              style={{ transform: `scaleX(${Math.max(0, Math.min(1, enemyChargeRatio))})` }}
            />
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center font-mono text-[10px] font-semibold tracking-wide text-parchment/80">
              {paused ? strings.meterPaused : isBoss ? strings.meterBossCharge : strings.meterEnemyCharge}
            </span>
          </>
        )}
      </div>

      {/* Action button row + clear legend */}
      <div className="mt-3 flex flex-col gap-3 sm:mt-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        {/* Buttons: thumb-friendly Strike + Block/Pause underneath on mobile; crisp horizontal row on desktop */}
        <div className="flex w-full flex-col gap-2 sm:order-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5">
          <button
            type="button"
            onClick={onStrike}
            disabled={gameOver}
            className={`pixel-btn inline-flex w-full items-center justify-center gap-2 px-4 py-3 font-display text-base font-bold tracking-wide whitespace-nowrap sm:order-3 sm:w-auto sm:px-6 sm:py-2.5 ${
              gameOver
                ? 'cursor-not-allowed bg-stone-hover text-ash opacity-70'
                : paused
                  ? 'cursor-pointer bg-stone-hover text-parchment'
                  : 'cursor-pointer bg-crimson text-parchment hover:bg-crimson-bright active:translate-y-[1px]'
            }`}
          >
            <Swords className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {paused ? strings.toBattle : strings.strike}
              <span className="hidden sm:inline"> (Space)</span>
            </span>
          </button>

          <div className="grid grid-cols-2 gap-2 sm:contents">
            <button
              type="button"
              disabled={gameOver}
              onClick={onTogglePause}
              className="pixel-btn inline-flex w-full cursor-pointer items-center justify-center gap-1.5 bg-basalt px-3 py-2.5 text-xs font-semibold text-parchment hover:bg-stone-hover disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap sm:order-1 sm:w-auto sm:px-3.5"
            >
              {paused ? (
                <Play className="h-3.5 w-3.5 shrink-0 text-bronze-light" aria-hidden="true" />
              ) : (
                <Pause className="h-3.5 w-3.5 shrink-0 text-ash" aria-hidden="true" />
              )}
              <span>
                {paused ? strings.resume : strings.pause}
                {!paused && <span className="hidden sm:inline"> (P)</span>}
              </span>
            </button>

            <button
              type="button"
              disabled={gameOver}
              onClick={onBlock}
              className={`pixel-btn inline-flex w-full cursor-pointer items-center justify-center gap-1.5 px-3 py-2.5 font-display text-sm font-bold tracking-wide whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-60 sm:order-2 sm:w-auto sm:px-5 ${
                telegraphing
                  ? 'bg-bronze text-[#120B06] ring-2 ring-parchment'
                  : 'bg-basalt text-bronze-light hover:bg-stone-hover'
              }`}
            >
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {strings.block}
                <span className="hidden sm:inline"> (B)</span>
              </span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ash sm:order-1 sm:gap-x-3.5">
          <span>
            {strings.damage}: <span className="font-mono text-parchment">{heroDamage}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {strings.crit}: <span className="font-mono text-bronze-light">{critDamage}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {strings.chance}: <span className="font-mono text-moon">{critPct}%</span>
          </span>
          <span className="hidden sm:inline" aria-hidden="true">·</span>
          <span className="hidden sm:inline">{strings.block}: B / Shift</span>
          {streak > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-semibold tabular-nums text-bronze-light">
                {strings.streak} ×{streak}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
