import React from 'react';
import { Heart, Shield, Skull, Sparkles, Swords } from 'lucide-react';
import { EnemyStats } from '../lib/gameData';
import { UIStrings } from '../lib/i18n';

interface EnemyStatsCardProps {
  strings: UIStrings;
  enemyStats: EnemyStats;
  enemyDisplayName: string;
  enemyDisplayTrait: string;
  enemyHp: number;
  enemyMaxHp: number;
  weaponName: string;
  armorName: string;
  artifactNames: string[];
  heroDamage: number;
  heroArmor: number;
  critChance: number;
  netDamageTaken: number;
}

export const EnemyStatsCard: React.FC<EnemyStatsCardProps> = ({
  strings,
  enemyStats,
  enemyDisplayName,
  enemyDisplayTrait,
  enemyHp,
  enemyMaxHp,
  weaponName,
  armorName,
  artifactNames,
  heroDamage,
  heroArmor,
  critChance,
  netDamageTaken,
}) => {
  return (
    <div className="pixel-panel grid grid-cols-1 gap-3 bg-basalt px-4 py-3 text-xs sm:grid-cols-2">
      {/* Enemy characteristics */}
      <div className="flex flex-col gap-1.5 border-b border-edge pb-3 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <Skull
              className={`h-4 w-4 shrink-0 ${
                enemyStats.isBoss ? 'text-bronze-light' : 'text-crimson-bright'
              }`}
              aria-hidden="true"
            />
            <span className="truncate font-display text-sm font-bold tracking-wide text-parchment">
              {enemyDisplayName}
            </span>
          </div>
          <span className="text-[11px] font-medium text-ash shrink-0">
            {enemyStats.isBoss ? strings.bossLabel : strings.enemyLabel}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1 font-mono tabular-nums text-parchment">
            <Heart className="h-3.5 w-3.5 text-crimson-bright" aria-hidden="true" />
            <span>
              {Math.ceil(enemyHp)}/{Math.ceil(enemyMaxHp)} HP
            </span>
          </span>
          <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#E8837B]">
            <Swords className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{strings.damage}: {enemyStats.damage}</span>
          </span>
          <span className="text-[11px] text-ash">
            {strings.toHeroLabel}: −{netDamageTaken} HP
          </span>
        </div>

        <p className="text-[11px] text-ash">
          {strings.traitLabel}: <span className="text-moon">{enemyDisplayTrait}</span>
        </p>
      </div>

      {/* Hero equipped weapon, armor & artifacts summary */}
      <div className="flex flex-col gap-1.5 sm:pl-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <Shield className="h-4 w-4 shrink-0 text-bronze-light" aria-hidden="true" />
            <span className="truncate font-display text-sm font-bold tracking-wide text-bronze-light">
              {strings.heroGearTitle}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1 font-mono tabular-nums text-bronze-light">
            <Swords className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{strings.damage}: {heroDamage}</span>
          </span>
          <span className="inline-flex items-center gap-1 font-mono tabular-nums text-moon">
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{strings.armor}: {heroArmor}</span>
          </span>
          <span className="inline-flex items-center gap-1 font-mono tabular-nums text-parchment">
            <Sparkles className="h-3.5 w-3.5 text-bronze-light" aria-hidden="true" />
            <span>{strings.crit}: {Math.round(critChance * 100)}%</span>
          </span>
        </div>

        <p className="text-[11px] text-ash truncate">
          {weaponName} · {armorName}
        </p>
        {artifactNames.length > 0 && (
          <p className="text-[11px] text-bronze-light/90 truncate">
            {strings.artifactsLabel}: {artifactNames.join(' · ')}
          </p>
        )}
      </div>
    </div>
  );
};

