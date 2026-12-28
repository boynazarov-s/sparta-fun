import React, { useState } from 'react';
import { Crown, ListOrdered, Shield } from 'lucide-react';
import { MentorMood } from '../lib/storage';
import { RANKS, RankDef, formatNumber } from '../lib/gameData';
import { playClick } from '../lib/audio';
import { LanguageCode, UIStrings, localizeMentorText, localizeRank } from '../lib/i18n';

interface MentorCardProps {
  strings: UIStrings;
  language: LanguageCode;
  mentorText: string;
  mentorMood: MentorMood;
  currentRank: RankDef;
  nextRank: RankDef | null;
  rankProgress: number;
  rankIndex: number;
  totalRanks: number;
  totalGlory: number;
  seals: number;
  adminUnlocked: boolean;
  adminOpen: boolean;
  onToggleAdmin: () => void;
}

export const MentorCard: React.FC<MentorCardProps> = ({
  strings,
  language,
  mentorText,
  mentorMood,
  currentRank,
  nextRank,
  rankProgress,
  rankIndex,
  totalRanks,
  totalGlory,
  seals,
  adminUnlocked,
  adminOpen,
  onToggleAdmin,
}) => {
  const [imgError, setImgError] = useState(false);
  const [showRanks, setShowRanks] = useState(false);
  const moodMap: Record<MentorMood, { label: string; colorClass: string }> = {
    calm: { label: strings.moodCalm, colorClass: 'text-moon' },
    rage: { label: strings.moodRage, colorClass: 'text-crimson-bright' },
    proud: { label: strings.moodProud, colorClass: 'text-bronze-light' },
    rebuke: { label: strings.moodRebuke, colorClass: 'text-[#E8837B]' },
    danger: { label: strings.moodDanger, colorClass: 'text-crimson-bright' },
    boss: { label: strings.moodBoss, colorClass: 'text-bronze-light' },
  };
  const mood = moodMap[mentorMood];

  return (
    <div className="pixel-panel bg-stone p-4 sm:p-5">
      <div className="flex flex-row items-start gap-3.5 sm:gap-4">
        {/* Compact beveled poster thumbnail for SPARTA FOREVER */}
        <div className="relative h-24 w-20 shrink-0 overflow-hidden border-2 border-[#090606] bg-[#1D0D0C] sm:h-28 sm:w-24">
          {!imgError ? (
            <img
              src="./assets/aistudio/1798404238860_73eba68c.jpg"
              alt="Спартанец-наставник на фоне полной луны и багрового неба"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover object-top"
              style={{
                filter:
                  mentorMood === 'rage' || mentorMood === 'boss'
                    ? 'contrast(1.12) saturate(1.18)'
                    : mentorMood === 'rebuke'
                      ? 'grayscale(0.35) contrast(1.08)'
                      : 'contrast(1.06)',
              }}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-crimson to-[#180A09] p-1.5 text-center font-display text-[11px] font-bold leading-tight text-moon">
              SPARTA FOREVER
            </div>
          )}
          <div className="pixel-scanlines pointer-events-none absolute inset-0 opacity-45" />
        </div>

        {/* Mentor speech and rank progression */}
        <div className="flex flex-1 flex-col justify-between gap-3 min-w-0">
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <span className="font-display text-sm font-bold tracking-wide text-parchment">
                  {strings.mentorTitle}
                </span>
                <span className="text-ash" aria-hidden="true">·</span>
                <span className={`font-medium ${mood.colorClass}`}>{mood.label}</span>
                {seals > 0 && (
                  <>
                    <span className="text-ash" aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-bronze-light">
                      {strings.sealsLabel}: {seals}
                    </span>
                  </>
                )}
              </div>

              {adminUnlocked && (
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onToggleAdmin();
                  }}
                  className={`pixel-btn inline-flex cursor-pointer items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold whitespace-nowrap ${
                    adminOpen
                      ? 'bg-bronze text-[#120B06]'
                      : 'bg-basalt text-bronze-light hover:bg-stone-hover'
                  }`}
                >
                  <Crown className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{strings.chiefAdmin}</span>
                </button>
              )}
            </div>

            <blockquote className="m-0 border border-edge bg-basalt/80 px-4 py-3 text-sm leading-relaxed text-parchment sm:text-[15px]">
              «{localizeMentorText(language, mentorText, mentorMood)}»
            </blockquote>
          </div>

          <div>
            <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-bold tracking-wide text-bronze-light">
                  {localizeRank(language, rankIndex - 1, currentRank.title)}
                </span>
                <span className="text-ash" aria-hidden="true">·</span>
                <span className="font-mono text-[11px] tabular-nums text-ash">
                  {strings.rankLabel} {rankIndex}/{totalRanks}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono tabular-nums text-ash whitespace-nowrap">
                  {nextRank
                    ? `${formatNumber(totalGlory)} / ${formatNumber(nextRank.minGlory)}`
                    : strings.maxRank}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setShowRanks((v) => !v);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-moon hover:text-bronze-light whitespace-nowrap"
                >
                  <ListOrdered className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{showRanks ? strings.hideRanks : strings.showRanks}</span>
                </button>
              </div>
            </div>
            <div className="pixel-well h-3 w-full overflow-hidden bg-[#0F0A09]">
              <div
                className="h-full bg-gradient-to-r from-crimson via-crimson-bright to-bronze transition-transform duration-200 origin-left"
                style={{ transform: `scaleX(${rankProgress})` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Expandable 14-rank ladder */}
      {showRanks && (
        <div className="mt-4 grid grid-cols-1 gap-2 border-t border-edge pt-4 sm:grid-cols-2 md:grid-cols-3">
          {RANKS.map((r, i) => {
            const reached = totalGlory >= r.minGlory;
            const current = i + 1 === rankIndex;
            return (
              <div
                key={r.title}
                className={`pixel-well flex items-center justify-between gap-2 px-3 py-2 text-xs ${
                  current
                    ? 'bg-stone-hover border-bronze'
                    : reached
                      ? 'bg-basalt'
                      : 'bg-[#120C0B] opacity-55'
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <Shield
                    className={`h-3 w-3 shrink-0 ${
                      current
                        ? 'text-bronze-light'
                        : reached
                          ? 'text-crimson-bright'
                          : 'text-edge-strong'
                    }`}
                    aria-hidden="true"
                  />
                  <span className={`truncate ${current ? 'font-bold text-bronze-light' : 'text-parchment'}`}>
                    {i + 1}. {localizeRank(language, i, r.title)}
                  </span>
                </div>
                <span className="font-mono text-[10px] tabular-nums text-ash shrink-0">
                  {formatNumber(r.minGlory)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
