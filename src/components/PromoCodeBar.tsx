import React, { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { playClick } from '../lib/audio';
import { UIStrings } from '../lib/i18n';

export type CodeFeedbackTone = 'ok' | 'troll' | 'error';

export interface CodeFeedback {
  text: string;
  tone: CodeFeedbackTone;
}

interface PromoCodeBarProps {
  strings: UIStrings;
  onRedeemCode: (rawCode: string) => boolean;
  feedback: CodeFeedback | null;
}

export const PromoCodeBar: React.FC<PromoCodeBarProps> = ({
  strings,
  onRedeemCode,
  feedback,
}) => {
  const [value, setValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) {
      playClick();
      return;
    }
    const ok = onRedeemCode(trimmed);
    if (ok) {
      setValue('');
    }
  };

  return (
    <section className="pixel-panel bg-stone p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 shrink-0">
          <KeyRound className="h-4 w-4 text-bronze-light" aria-hidden="true" />
          <h2 className="font-display text-sm font-bold tracking-wide text-parchment">
            {strings.promoTitle}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 items-center gap-2 sm:max-w-md">
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={strings.promoPlaceholder}
            autoComplete="off"
            spellCheck={false}
            aria-label={strings.promoTitle}
            className="pixel-well min-w-0 flex-1 bg-[#120C0B] px-3 py-2 font-mono text-xs text-parchment placeholder:text-ash/70 focus:outline-none focus:ring-1 focus:ring-bronze"
          />
          <button
            type="submit"
            className="pixel-btn cursor-pointer bg-basalt px-4 py-2 font-display text-xs font-bold tracking-wide text-bronze-light hover:bg-stone-hover whitespace-nowrap shrink-0"
          >
            {strings.promoApply}
          </button>
        </form>
      </div>

      {feedback && (
        <p
          role="status"
          className={`mt-2.5 text-xs font-medium ${
            feedback.tone === 'ok'
              ? 'text-bronze-light'
              : feedback.tone === 'troll'
                ? 'text-crimson-bright'
                : 'text-[#E8837B]'
          }`}
        >
          {feedback.text}
        </p>
      )}
    </section>
  );
};
