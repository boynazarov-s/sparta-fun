import React, { useState } from 'react';
import { ACHIEVEMENTS, formatNumber } from '../lib/gameData';
import { ChronicleEntry } from '../lib/storage';
import {
  ExternalLink,
  Globe,
  Instagram,
  Monitor,
  Music,
  RotateCcw,
  Send,
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { playClick } from '../lib/audio';
import {
  GraphicsQuality,
  LANGUAGE_OPTIONS,
  LanguageCode,
  UIStrings,
  localizeAchievement,
} from '../lib/i18n';

interface BottomSectionsProps {
  strings: UIStrings;
  chronicle: ChronicleEntry[];
  unlockedAchievements: string[];
  muted: boolean;
  sfxVolume: number;
  musicVolume: number;
  graphicsQuality: GraphicsQuality;
  language: LanguageCode;
  onToggleMute: () => void;
  onChangeSfxVolume: (val: number) => void;
  onChangeMusicVolume: (val: number) => void;
  onChangeGraphicsQuality: (q: GraphicsQuality) => void;
  onChangeLanguage: (lang: LanguageCode) => void;
  onConfirmReset: () => void;
  totalHits: number;
  perfectHits: number;
  totalMisses: number;
  bossesDefeated: number;
  bossParries: number;
  bestWave: number;
  bestStreak: number;
  prestiges: number;
}

export const BottomSections: React.FC<BottomSectionsProps> = ({
  strings,
  chronicle,
  unlockedAchievements,
  muted,
  sfxVolume,
  musicVolume,
  graphicsQuality,
  language,
  onToggleMute,
  onChangeSfxVolume,
  onChangeMusicVolume,
  onChangeGraphicsQuality,
  onChangeLanguage,
  onConfirmReset,
  totalHits,
  perfectHits,
  totalMisses,
  bossesDefeated,
  bossParries,
  bestWave,
  bestStreak,
  prestiges,
}) => {
  const [confirmingReset, setConfirmingReset] = useState(false);

  const graphicsOptions: { id: GraphicsQuality; label: string }[] = [
    { id: 'low', label: strings.graphicsLow },
    { id: 'medium', label: strings.graphicsMedium },
    { id: 'high', label: strings.graphicsHigh },
    { id: 'ultra', label: strings.graphicsUltra },
  ];

  return (
    <div className="mt-10 flex flex-col gap-8">
      {/* Two-column chronicle & achievements grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Chronicle */}
        <section id="chronicle" className="pixel-panel scroll-mt-24 bg-stone p-5 lg:col-span-6">
          <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-edge pb-3">
            <h2 className="font-display text-xl font-bold tracking-wide text-parchment">
              {strings.chronicleTitle}
            </h2>
            <span className="font-mono text-xs tabular-nums text-ash">
              {chronicle.length}
            </span>
          </div>

          <div className="flex max-h-80 flex-col gap-2.5 overflow-y-auto pr-1">
            {chronicle.map((entry) => (
              <div
                key={entry.id}
                className="border-b border-edge/60 pb-2.5 last:border-b-0 last:pb-0"
              >
                <div className="mb-1 flex items-center gap-2 text-[11px] text-bronze-light">
                  <span>{entry.tag}</span>
                  <span className="text-ash" aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-ash">
                    {new Date(entry.timestamp).toLocaleTimeString('ru-RU', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-parchment/90">
                  {entry.text}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Achievements */}
        <section id="achievements" className="pixel-panel scroll-mt-24 bg-stone p-5 lg:col-span-6">
          <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-edge pb-3">
            <h2 className="font-display text-xl font-bold tracking-wide text-parchment">
              {strings.achievementsTitle}
            </h2>
            <span className="font-mono text-xs tabular-nums text-bronze-light">
              {unlockedAchievements.length} / {ACHIEVEMENTS.length}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {ACHIEVEMENTS.map((ach) => {
              const unlocked = unlockedAchievements.includes(ach.id);
              const lach = localizeAchievement(language, ach.id, ach.title, ach.description);
              return (
                <div
                  key={ach.id}
                  className={`pixel-well p-3 ${
                    unlocked ? 'bg-basalt border-bronze/70' : 'bg-[#140E0D] opacity-60'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <p
                      className={`font-display text-sm font-bold tracking-wide ${
                        unlocked ? 'text-bronze-light' : 'text-ash'
                      }`}
                    >
                      {lach.title}
                    </p>
                    <span className="text-[11px] text-ash">
                      {unlocked ? strings.unlockedLabel : strings.lockedLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-ash">
                    {lach.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Settings panel: SFX volume, Music volume, Graphics quality, Languages, Instagram link */}
      <section id="settings" className="pixel-panel scroll-mt-24 bg-stone p-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-edge pb-3">
          <div className="flex items-center gap-2.5">
            <Settings className="h-5 w-5 text-bronze-light" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold tracking-wide text-parchment">
              {strings.settingsTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            className="pixel-btn inline-flex cursor-pointer items-center gap-2 bg-basalt px-3.5 py-2 text-xs font-medium text-parchment hover:bg-stone-hover whitespace-nowrap"
          >
            {muted ? (
              <VolumeX className="h-4 w-4 text-ash" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4 text-bronze-light" aria-hidden="true" />
            )}
            <span>{muted ? strings.soundOff : strings.soundOn}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Audio Volume Sliders */}
          <div className="flex flex-col gap-5">
            <div>
              <div className="mb-2 flex items-center justify-between gap-2 text-xs font-medium">
                <label
                  htmlFor="sfx-volume-slider"
                  className="inline-flex items-center gap-2 text-parchment"
                >
                  <Volume2 className="h-4 w-4 text-bronze-light" aria-hidden="true" />
                  <span>{strings.sfxVolume}</span>
                </label>
                <span className="font-mono font-bold tabular-nums text-bronze-light">
                  {muted ? '0%' : `${Math.round(sfxVolume * 100)}%`}
                </span>
              </div>
              <input
                id="sfx-volume-slider"
                type="range"
                min={0}
                max={100}
                step={5}
                value={Math.round(sfxVolume * 100)}
                onChange={(e) => onChangeSfxVolume(Number(e.target.value) / 100)}
                className="h-2.5 w-full cursor-pointer appearance-none bg-[#140D0C] accent-[#C69244] border border-edge"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-2 text-xs font-medium">
                <label
                  htmlFor="music-volume-slider"
                  className="inline-flex items-center gap-2 text-parchment"
                >
                  <Music className="h-4 w-4 text-crimson-bright" aria-hidden="true" />
                  <span>{strings.musicVolume}</span>
                </label>
                <span className="font-mono font-bold tabular-nums text-crimson-bright">
                  {muted ? '0%' : `${Math.round(musicVolume * 100)}%`}
                </span>
              </div>
              <input
                id="music-volume-slider"
                type="range"
                min={0}
                max={100}
                step={5}
                value={Math.round(musicVolume * 100)}
                onChange={(e) => onChangeMusicVolume(Number(e.target.value) / 100)}
                className="h-2.5 w-full cursor-pointer appearance-none bg-[#140D0C] accent-[#DC3426] border border-edge"
              />
            </div>
          </div>

          {/* Graphics Quality & Language */}
          <div className="flex flex-col gap-5">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-medium text-parchment">
                <Monitor className="h-4 w-4 text-bronze-light" aria-hidden="true" />
                <span>{strings.graphicsLabel}</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {graphicsOptions.map((opt) => {
                  const active = graphicsQuality === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        playClick();
                        onChangeGraphicsQuality(opt.id);
                      }}
                      className={`pixel-btn cursor-pointer px-2 py-2 font-display text-xs font-bold tracking-wide transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-crimson text-parchment'
                          : 'bg-basalt text-ash hover:bg-stone-hover hover:text-parchment'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-medium text-parchment">
                <Globe className="h-4 w-4 text-moon" aria-hidden="true" />
                <span>{strings.languageLabel}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {LANGUAGE_OPTIONS.map((opt) => {
                  const active = language === opt.code;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => {
                        playClick();
                        onChangeLanguage(opt.code);
                      }}
                      className={`pixel-well cursor-pointer px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'border-bronze bg-stone-hover text-bronze-light'
                          : 'bg-basalt text-ash hover:text-parchment'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom row of Settings: Creator's Instagram & Telegram links */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-edge pt-4">
          <span className="text-xs text-ash">{strings.instagramLabel}</span>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="https://www.instagram.com/boynazarov_kamol1/"
              target="_blank"
              rel="noopener noreferrer"
              className="pixel-btn inline-flex items-center gap-2 bg-basalt px-4 py-2 font-display text-xs font-bold tracking-wide text-bronze-light transition-colors hover:bg-crimson hover:text-parchment whitespace-nowrap"
            >
              <Instagram className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>@boynazarov_kamol1</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden="true" />
            </a>
            <a
              href="https://t.me/Bynazrv"
              target="_blank"
              rel="noopener noreferrer"
              className="pixel-btn inline-flex items-center gap-2 bg-basalt px-4 py-2 font-display text-xs font-bold tracking-wide text-moon transition-colors hover:bg-crimson hover:text-parchment whitespace-nowrap"
            >
              <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>@Bynazrv</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Campaign stats summary & footer */}
      <footer className="pixel-panel bg-basalt p-5">
        <div className="flex flex-wrap items-center justify-between gap-6 border-b border-edge pb-4">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-xs">
            <div>
              <p className="font-mono text-lg font-bold tabular-nums text-bronze-light">
                {formatNumber(perfectHits)}
              </p>
              <p className="text-ash">{strings.statPerfect}</p>
            </div>
            <div>
              <p className="font-mono text-lg font-bold tabular-nums text-parchment">
                {formatNumber(totalHits)}
              </p>
              <p className="text-ash">{strings.statTotalHits}</p>
            </div>
            <div>
              <p className="font-mono text-lg font-bold tabular-nums text-[#E8837B]">
                {formatNumber(totalMisses)}
              </p>
              <p className="text-ash">{strings.statMisses}</p>
            </div>
            <div>
              <p className="font-mono text-lg font-bold tabular-nums text-bronze-light">
                {bossesDefeated}
              </p>
              <p className="text-ash">{strings.statBosses}</p>
            </div>
            <div>
              <p className="font-mono text-lg font-bold tabular-nums text-parchment">
                {bossParries}
              </p>
              <p className="text-ash">{strings.statParries}</p>
            </div>
            <div>
              <p className="font-mono text-lg font-bold tabular-nums text-parchment">
                {bestWave}
              </p>
              <p className="text-ash">{strings.statBestWave}</p>
            </div>
            <div>
              <p className="font-mono text-lg font-bold tabular-nums text-parchment">
                ×{bestStreak}
              </p>
              <p className="text-ash">{strings.statBestStreak}</p>
            </div>
            <div>
              <p className="font-mono text-lg font-bold tabular-nums text-parchment">
                {prestiges}
              </p>
              <p className="text-ash">{strings.statPrestiges}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {!confirmingReset ? (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setConfirmingReset(true);
                }}
                className="pixel-btn inline-flex cursor-pointer items-center gap-2 bg-stone px-4 py-2 text-xs font-medium text-ash hover:text-[#E8837B] whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>{strings.resetSave}</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#E8837B]">{strings.resetConfirm}</span>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmingReset(false);
                    onConfirmReset();
                  }}
                  className="pixel-btn cursor-pointer bg-crimson px-3 py-1.5 text-xs font-bold text-parchment whitespace-nowrap"
                >
                  {strings.yesLabel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setConfirmingReset(false);
                  }}
                  className="pixel-btn cursor-pointer bg-stone px-3 py-1.5 text-xs font-medium text-parchment whitespace-nowrap"
                >
                  {strings.noLabel}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-ash">
          <span>{strings.footerSave}</span>
          <span>{strings.footerControls}</span>
        </div>
      </footer>
    </div>
  );
};
