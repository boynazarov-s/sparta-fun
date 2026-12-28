import React, { useState } from 'react';
import { Flame, Lock, Shield, Sparkles, Swords } from 'lucide-react';
import {
  ARMORS,
  ARTIFACTS,
  ArmorDef,
  ArtifactDef,
  MAX_EQUIPPED_ARTIFACTS,
  UPGRADES,
  UpgradeDef,
  UpgradeTab,
  WEAPONS,
  WeaponDef,
  formatNumber,
  getUpgradeCost,
} from '../lib/gameData';
import { playClick } from '../lib/audio';
import {
  LanguageCode,
  UIStrings,
  localizeArmor,
  localizeArtifact,
  localizeUpgrade,
  localizeWeapon,
} from '../lib/i18n';

type ArsenalSubTab = 'weapons' | 'armors' | 'artifacts';

interface UpgradesPanelProps {
  strings: UIStrings;
  language: LanguageCode;
  activeTab: UpgradeTab;
  onChangeTab: (tab: UpgradeTab) => void;
  glory: number;
  upgradeLevels: Record<string, number>;
  ownedWeapons: string[];
  equippedWeapon: string;
  ownedArmors: string[];
  equippedArmor: string;
  ownedArtifacts: string[];
  equippedArtifacts: string[];
  onBuyOrEquipWeapon: (weapon: WeaponDef) => void;
  onBuyOrEquipArmor: (armor: ArmorDef) => void;
  onBuyOrToggleArtifact: (artifact: ArtifactDef) => void;
  onBuy: (def: UpgradeDef) => void;
  sealsPending: number;
  sealsTotal: number;
  prestigeThreshold: number;
  onRequestPrestige: () => void;
  onShopHoverChange: (active: boolean) => void;
}

const PixelIcon: React.FC<{ kind: UpgradeDef['icon'] }> = ({ kind }) => {
  return (
    <svg
      viewBox="0 0 16 16"
      className="h-7 w-7 shrink-0"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect width="16" height="16" fill="#140D0C" />
      {kind === 'spear' && (
        <>
          <rect x="2" y="12" width="2" height="2" fill="#6E4726" />
          <rect x="4" y="10" width="2" height="2" fill="#6E4726" />
          <rect x="6" y="8" width="2" height="2" fill="#6E4726" />
          <rect x="8" y="6" width="2" height="2" fill="#6E4726" />
          <rect x="10" y="3" width="3" height="3" fill="#E8D5BC" />
          <rect x="12" y="2" width="2" height="2" fill="#FFFFFF" />
        </>
      )}
      {kind === 'shield' && (
        <>
          <rect x="3" y="3" width="10" height="10" fill="#C69244" />
          <rect x="4" y="4" width="8" height="8" fill="#AD2218" />
          <rect x="7" y="5" width="2" height="2" fill="#F0CA78" />
          <rect x="6" y="7" width="1" height="3" fill="#F0CA78" />
          <rect x="9" y="7" width="1" height="3" fill="#F0CA78" />
        </>
      )}
      {kind === 'helm' && (
        <>
          <rect x="4" y="2" width="8" height="3" fill="#DC3426" />
          <rect x="3" y="4" width="3" height="2" fill="#AD2218" />
          <rect x="4" y="5" width="8" height="8" fill="#C69244" />
          <rect x="5" y="6" width="4" height="2" fill="#F0CA78" />
          <rect x="6" y="9" width="5" height="1" fill="#090606" />
          <rect x="8" y="9" width="2" height="4" fill="#090606" />
        </>
      )}
      {kind === 'cloak' && (
        <>
          <rect x="5" y="3" width="6" height="2" fill="#F0CA78" />
          <rect x="4" y="5" width="8" height="8" fill="#AD2218" />
          <rect x="5" y="5" width="2" height="7" fill="#DC3426" />
          <rect x="11" y="7" width="2" height="6" fill="#56100B" />
        </>
      )}
      {kind === 'drum' && (
        <>
          <rect x="3" y="5" width="10" height="7" fill="#7D4927" />
          <rect x="3" y="4" width="10" height="2" fill="#E8D5BC" />
          <rect x="4" y="6" width="2" height="5" fill="#C69244" />
          <rect x="10" y="6" width="2" height="5" fill="#C69244" />
          <rect x="7" y="6" width="2" height="5" fill="#C69244" />
        </>
      )}
      {kind === 'hoplite' && (
        <>
          <rect x="6" y="2" width="5" height="2" fill="#DC3426" />
          <rect x="6" y="4" width="4" height="4" fill="#C69244" />
          <rect x="5" y="8" width="6" height="5" fill="#AD2218" />
          <rect x="11" y="3" width="1" height="11" fill="#E8D5BC" />
          <rect x="3" y="7" width="3" height="5" fill="#C69244" />
        </>
      )}
      {kind === 'phalanx' && (
        <>
          <rect x="2" y="4" width="4" height="8" fill="#C69244" />
          <rect x="3" y="5" width="2" height="6" fill="#AD2218" />
          <rect x="6" y="4" width="4" height="8" fill="#C69244" />
          <rect x="7" y="5" width="2" height="6" fill="#AD2218" />
          <rect x="10" y="4" width="4" height="8" fill="#C69244" />
          <rect x="11" y="5" width="2" height="6" fill="#AD2218" />
        </>
      )}
      {kind === 'moon' && (
        <>
          <rect x="5" y="3" width="6" height="10" fill="#E8D5BC" />
          <rect x="3" y="5" width="10" height="6" fill="#E8D5BC" />
          <rect x="6" y="5" width="2" height="2" fill="#B89F82" />
          <rect x="9" y="8" width="2" height="2" fill="#B89F82" />
        </>
      )}
      {kind === 'eclipse' && (
        <>
          <rect x="4" y="4" width="8" height="8" fill="#DC3426" />
          <rect x="5" y="5" width="6" height="6" fill="#100B0B" />
          <rect x="3" y="7" width="2" height="2" fill="#F0CA78" />
          <rect x="11" y="7" width="2" height="2" fill="#F0CA78" />
        </>
      )}
      {kind === 'vitality' && (
        <>
          <rect x="3" y="4" width="4" height="4" fill="#DC3426" />
          <rect x="9" y="4" width="4" height="4" fill="#DC3426" />
          <rect x="4" y="7" width="8" height="3" fill="#AD2218" />
          <rect x="6" y="10" width="4" height="2" fill="#AD2218" />
          <rect x="7" y="12" width="2" height="1" fill="#56100B" />
        </>
      )}
      {kind === 'forge' && (
        <>
          <rect x="3" y="10" width="10" height="3" fill="#5A4B45" />
          <rect x="4" y="8" width="8" height="2" fill="#8C7A72" />
          <rect x="6" y="3" width="4" height="3" fill="#C69244" />
          <rect x="7" y="6" width="2" height="2" fill="#F0CA78" />
          <rect x="3" y="5" width="2" height="2" fill="#DC3426" />
          <rect x="11" y="4" width="2" height="2" fill="#F0CA78" />
        </>
      )}
      {kind === 'blade' && (
        <>
          <rect x="11" y="2" width="2" height="3" fill="#FFFFFF" />
          <rect x="9" y="4" width="3" height="3" fill="#E8D5BC" />
          <rect x="7" y="6" width="3" height="3" fill="#C69244" />
          <rect x="5" y="8" width="3" height="3" fill="#AD2218" />
          <rect x="3" y="11" width="3" height="3" fill="#5A3A20" />
        </>
      )}
      {kind === 'guard' && (
        <>
          <rect x="3" y="3" width="4" height="10" fill="#AD2218" />
          <rect x="9" y="3" width="4" height="10" fill="#AD2218" />
          <rect x="4" y="4" width="2" height="8" fill="#F0CA78" />
          <rect x="10" y="4" width="2" height="8" fill="#F0CA78" />
          <rect x="7" y="2" width="2" height="12" fill="#C69244" />
        </>
      )}
      {kind === 'apollo' && (
        <>
          <rect x="7" y="2" width="2" height="3" fill="#F0CA78" />
          <rect x="7" y="11" width="2" height="3" fill="#F0CA78" />
          <rect x="2" y="7" width="3" height="2" fill="#F0CA78" />
          <rect x="11" y="7" width="3" height="2" fill="#F0CA78" />
          <rect x="5" y="5" width="6" height="6" fill="#C69244" />
          <rect x="6" y="6" width="4" height="4" fill="#FFF1C2" />
        </>
      )}
    </svg>
  );
};

export const UpgradesPanel: React.FC<UpgradesPanelProps> = ({
  strings,
  language,
  activeTab,
  onChangeTab,
  glory,
  upgradeLevels,
  ownedWeapons,
  equippedWeapon,
  ownedArmors,
  equippedArmor,
  ownedArtifacts,
  equippedArtifacts,
  onBuyOrEquipWeapon,
  onBuyOrEquipArmor,
  onBuyOrToggleArtifact,
  onBuy,
  sealsPending,
  sealsTotal,
  prestigeThreshold,
  onRequestPrestige,
  onShopHoverChange,
}) => {
  const [arsenalSub, setArsenalSub] = useState<ArsenalSubTab>('weapons');
  const list = UPGRADES.filter((u) => u.tab === activeTab);
  const visibleWeapons = WEAPONS.filter((w) => !w.secret || ownedWeapons.includes(w.id));
  const visibleArmors = ARMORS.filter((a) => !a.secret || ownedArmors.includes(a.id));

  return (
    <aside
      id="upgrades"
      onMouseEnter={() => onShopHoverChange(true)}
      onMouseLeave={() => onShopHoverChange(false)}
      className="pixel-panel scroll-mt-24 flex flex-col bg-stone"
    >
      {/* Tab switcher (4 compact tabs) */}
      <div className="grid grid-cols-4 border-b-2 border-[#090606] bg-basalt">
        {(
          [
            { id: 'arsenal', label: strings.tabArsenal },
            { id: 'gear', label: strings.tabPower },
            { id: 'army', label: strings.tabArmy },
            { id: 'rites', label: strings.tabRites },
          ] as { id: UpgradeTab; label: string }[]
        ).map((tab) => {
          const active = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                playClick();
                onChangeTab(tab.id);
              }}
              className={`cursor-pointer border-r border-[#090606] px-1.5 py-3 font-display text-xs font-bold tracking-wide transition-colors last:border-r-0 whitespace-nowrap sm:text-[13px] ${
                active
                  ? 'bg-stone text-bronze-light shadow-[inset_0_2px_0_#C69244]'
                  : 'bg-basalt text-ash hover:bg-stone-hover hover:text-parchment'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content list */}
      {activeTab === 'arsenal' ? (
        <div className="flex flex-col">
          {/* Sub-tabs inside Arsenal: Weapons / Armors / Artifacts */}
          <div className="grid grid-cols-3 border-b border-[#090606] bg-[#140D0C]">
            {(
              [
                { id: 'weapons', label: strings.subWeapons, Icon: Swords },
                { id: 'armors', label: strings.subArmors, Icon: Shield },
                {
                  id: 'artifacts',
                  label: `${strings.subArtifacts} (${equippedArtifacts.length}/${MAX_EQUIPPED_ARTIFACTS})`,
                  Icon: Sparkles,
                },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = arsenalSub === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    playClick();
                    setArsenalSub(id);
                  }}
                  className={`inline-flex cursor-pointer items-center justify-center gap-1 border-r border-[#090606] px-1.5 py-2.5 text-[11px] font-semibold transition-colors last:border-r-0 whitespace-nowrap ${
                    active
                      ? 'bg-stone-hover text-bronze-light'
                      : 'text-ash hover:bg-basalt hover:text-parchment'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex max-h-[500px] flex-col gap-2.5 overflow-y-auto p-4">
            {arsenalSub === 'weapons' &&
              (() => {
                const regularWeapons = visibleWeapons.filter((item) => !item.secret);
                return visibleWeapons.map((w) => {
                  const lw = localizeWeapon(language, w.id, w.name, w.description);
                  const owned = ownedWeapons.includes(w.id);
                  const equipped = equippedWeapon === w.id;
                  const regIdx = regularWeapons.findIndex((item) => item.id === w.id);
                  const prevWeapon = !w.secret && regIdx > 0 ? regularWeapons[regIdx - 1] : null;
                  const prevLocalized = prevWeapon
                    ? localizeWeapon(language, prevWeapon.id, prevWeapon.name, prevWeapon.description)
                    : null;
                  const locked = Boolean(prevWeapon && !owned && !ownedWeapons.includes(prevWeapon.id));
                  const canBuy = !owned && !locked && glory >= w.cost;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      disabled={!owned && !canBuy}
                      onClick={() => onBuyOrEquipWeapon(w)}
                      className={`pixel-well flex w-full flex-col gap-1 p-3 text-left transition-colors ${
                        w.secret
                          ? equipped
                            ? 'cursor-default border-[#FF7A2F] bg-[#2D110A]'
                            : 'cursor-pointer border-[#FF7A2F]/70 bg-[#1F0D09] hover:bg-[#2D110A]'
                          : equipped
                            ? 'cursor-default border-bronze bg-stone-hover'
                            : owned
                              ? 'cursor-pointer bg-basalt hover:bg-stone-hover'
                              : canBuy
                                ? 'cursor-pointer bg-basalt hover:border-bronze hover:bg-stone-hover'
                                : 'cursor-not-allowed bg-[#140E0D] opacity-60'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 font-display text-sm font-bold tracking-wide ${
                            w.secret ? 'text-[#FFB36B]' : locked ? 'text-ash' : 'text-parchment'
                          }`}
                        >
                          {w.secret && (
                            <Flame className="h-3.5 w-3.5 shrink-0 text-[#FF7A2F]" aria-hidden="true" />
                          )}
                          {locked && (
                            <Lock className="h-3.5 w-3.5 shrink-0 text-ash" aria-hidden="true" />
                          )}
                          <span>{lw.name}</span>
                        </span>
                        <span className="font-mono text-[11px] font-bold tabular-nums text-bronze-light shrink-0">
                          +{w.damage} · ×{w.critMult.toFixed(1)}
                        </span>
                      </div>
                      <p className="text-[11px] leading-snug text-ash">{lw.desc}</p>
                      {locked && prevLocalized && (
                        <p className="text-[11px] font-medium text-[#E8837B]">
                          {strings.buyFirstLabel}: «{prevLocalized.name}»
                        </p>
                      )}
                      {w.critChanceBonus ? (
                        <p className="text-[11px] font-semibold text-[#FFB36B]">
                          +{Math.round(w.critChanceBonus * 100)}% {strings.critChanceBonus}
                        </p>
                      ) : null}
                      <div className="mt-1 flex items-center justify-between text-xs">
                        <span className="font-mono tabular-nums text-parchment">
                          {w.secret
                            ? strings.secretTrophy
                            : owned
                              ? strings.inArsenal
                              : `${formatNumber(w.cost)} ${strings.gloryWord}`}
                        </span>
                        <span
                          className={`font-display text-xs font-bold tracking-wide ${
                            equipped
                              ? 'text-bronze-light'
                              : owned
                                ? 'text-moon'
                                : canBuy
                                  ? 'text-crimson-bright'
                                  : 'text-ash'
                          }`}
                        >
                          {equipped
                            ? strings.equipped
                            : owned
                              ? strings.equip
                              : locked
                                ? strings.locked
                                : strings.buy}
                        </span>
                      </div>
                    </button>
                  );
                });
              })()}

            {arsenalSub === 'armors' &&
              (() => {
                const regularArmors = visibleArmors.filter((item) => !item.secret);
                return visibleArmors.map((a) => {
                  const la = localizeArmor(language, a.id, a.name, a.description);
                  const owned = ownedArmors.includes(a.id);
                  const equipped = equippedArmor === a.id;
                  const regIdx = regularArmors.findIndex((item) => item.id === a.id);
                  const prevArmor = !a.secret && regIdx > 0 ? regularArmors[regIdx - 1] : null;
                  const prevLocalized = prevArmor
                    ? localizeArmor(language, prevArmor.id, prevArmor.name, prevArmor.description)
                    : null;
                  const locked = Boolean(prevArmor && !owned && !ownedArmors.includes(prevArmor.id));
                  const canBuy = !owned && !locked && glory >= a.cost;
                  return (
                    <button
                      key={a.id}
                      type="button"
                      disabled={!owned && !canBuy}
                      onClick={() => onBuyOrEquipArmor(a)}
                      className={`pixel-well flex w-full flex-col gap-1 p-3 text-left transition-colors ${
                        a.secret
                          ? equipped
                            ? 'cursor-default border-[#A875FF] bg-[#1C112B]'
                            : 'cursor-pointer border-[#A875FF]/70 bg-[#140C1F] hover:bg-[#1C112B]'
                          : equipped
                            ? 'cursor-default border-bronze bg-stone-hover'
                            : owned
                              ? 'cursor-pointer bg-basalt hover:bg-stone-hover'
                              : canBuy
                                ? 'cursor-pointer bg-basalt hover:border-bronze hover:bg-stone-hover'
                                : 'cursor-not-allowed bg-[#140E0D] opacity-60'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 font-display text-sm font-bold tracking-wide ${
                            a.secret ? 'text-[#C8A6FF]' : locked ? 'text-ash' : 'text-parchment'
                          }`}
                        >
                          {a.secret && (
                            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#A875FF]" aria-hidden="true" />
                          )}
                          {locked && (
                            <Lock className="h-3.5 w-3.5 shrink-0 text-ash" aria-hidden="true" />
                          )}
                          <span>{la.name}</span>
                        </span>
                        <span className="font-mono text-[11px] font-bold tabular-nums text-moon shrink-0">
                          +{a.armor} {strings.armor} · +{a.hpBonus} HP
                        </span>
                      </div>
                      <p className="text-[11px] leading-snug text-ash">{la.desc}</p>
                      {locked && prevLocalized && (
                        <p className="text-[11px] font-medium text-[#E8837B]">
                          {strings.buyFirstLabel}: «{prevLocalized.name}»
                        </p>
                      )}
                      <div className="mt-1 flex items-center justify-between text-xs">
                        <span className="font-mono tabular-nums text-parchment">
                          {a.secret
                            ? strings.secretArmor
                            : owned
                              ? strings.inArsenal
                              : `${formatNumber(a.cost)} ${strings.gloryWord}`}
                        </span>
                        <span
                          className={`font-display text-xs font-bold tracking-wide ${
                            equipped
                              ? 'text-bronze-light'
                              : owned
                                ? 'text-moon'
                                : canBuy
                                  ? 'text-crimson-bright'
                                  : 'text-ash'
                          }`}
                        >
                          {equipped
                            ? strings.equipped
                            : owned
                              ? strings.equip
                              : locked
                                ? strings.locked
                                : strings.buy}
                        </span>
                      </div>
                    </button>
                  );
                });
              })()}

            {arsenalSub === 'artifacts' && (
              <>
                <p className="text-[11px] text-ash">
                  {strings.artifactsHint}{' '}
                  <span className="font-mono font-bold text-bronze-light">
                    {MAX_EQUIPPED_ARTIFACTS}
                  </span>
                </p>
                {ARTIFACTS.map((art, idx) => {
                  const lart = localizeArtifact(
                    language,
                    art.id,
                    art.name,
                    art.effectLabel,
                    art.description
                  );
                  const owned = ownedArtifacts.includes(art.id);
                  const equipped = equippedArtifacts.includes(art.id);
                  const prevArt = idx > 0 ? ARTIFACTS[idx - 1] : null;
                  const prevLocalized = prevArt
                    ? localizeArtifact(
                        language,
                        prevArt.id,
                        prevArt.name,
                        prevArt.effectLabel,
                        prevArt.description
                      )
                    : null;
                  const locked = Boolean(prevArt && !owned && !ownedArtifacts.includes(prevArt.id));
                  const slotsFull = !equipped && equippedArtifacts.length >= MAX_EQUIPPED_ARTIFACTS;
                  const canBuy = !owned && !locked && glory >= art.cost;
                  return (
                    <button
                      key={art.id}
                      type="button"
                      disabled={!owned && !canBuy}
                      onClick={() => onBuyOrToggleArtifact(art)}
                      className={`pixel-well flex w-full flex-col gap-1 p-3 text-left transition-colors ${
                        equipped
                          ? 'cursor-pointer border-bronze bg-stone-hover'
                          : owned
                            ? 'cursor-pointer bg-basalt hover:bg-stone-hover'
                            : canBuy
                              ? 'cursor-pointer bg-basalt hover:border-bronze hover:bg-stone-hover'
                              : 'cursor-not-allowed bg-[#140E0D] opacity-60'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 font-display text-sm font-bold tracking-wide ${
                            locked ? 'text-ash' : 'text-parchment'
                          }`}
                        >
                          {locked && <Lock className="h-3.5 w-3.5 shrink-0 text-ash" aria-hidden="true" />}
                          <span>{lart.name}</span>
                        </span>
                        <span className="font-mono text-[11px] font-bold text-bronze-light shrink-0">
                          {lart.effect}
                        </span>
                      </div>
                      <p className="text-[11px] leading-snug text-ash">{lart.desc}</p>
                      {locked && prevLocalized && (
                        <p className="text-[11px] font-medium text-[#E8837B]">
                          {strings.buyFirstLabel}: «{prevLocalized.name}»
                        </p>
                      )}
                      <div className="mt-1 flex items-center justify-between text-xs">
                        <span className="font-mono tabular-nums text-parchment">
                          {owned
                            ? strings.inCollection
                            : `${formatNumber(art.cost)} ${strings.gloryWord}`}
                        </span>
                        <span
                          className={`font-display text-xs font-bold tracking-wide ${
                            equipped
                              ? 'text-bronze-light'
                              : owned
                                ? slotsFull
                                  ? 'text-ash'
                                  : 'text-moon'
                                : canBuy
                                  ? 'text-crimson-bright'
                                  : 'text-ash'
                          }`}
                        >
                          {equipped
                            ? strings.unequip
                            : owned
                              ? slotsFull
                                ? strings.noSlot
                                : strings.equip
                              : locked
                                ? strings.locked
                                : strings.buy}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3 p-4">
          {list.map((def, idx) => {
            const ldef = localizeUpgrade(
              language,
              def.id,
              def.name,
              def.effectLabel,
              def.description
            );
            const level = upgradeLevels[def.id] ?? 0;
            const prevDef = idx > 0 ? list[idx - 1] : null;
            const prevLocalized = prevDef
              ? localizeUpgrade(
                  language,
                  prevDef.id,
                  prevDef.name,
                  prevDef.effectLabel,
                  prevDef.description
                )
              : null;
            const prevLevel = prevDef ? (upgradeLevels[prevDef.id] ?? 0) : 1;
            const locked = Boolean(prevDef && level === 0 && prevLevel < 1);
            const maxed = def.maxLevel !== undefined && level >= def.maxLevel;
            const cost = getUpgradeCost(def, level);
            const canBuy = !maxed && !locked && glory >= cost;

            return (
              <button
                key={def.id}
                type="button"
                disabled={!canBuy}
                onClick={() => onBuy(def)}
                className={`pixel-well group flex w-full items-start gap-3 p-3 text-left transition-colors ${
                  canBuy
                    ? 'cursor-pointer bg-basalt hover:bg-stone-hover hover:border-bronze'
                    : 'cursor-not-allowed bg-[#140E0D] opacity-65'
                }`}
              >
                <div className="border-2 border-[#090606] shrink-0">
                  <PixelIcon kind={def.icon} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      className={`inline-flex min-w-0 items-center gap-1.5 font-display text-sm font-bold tracking-wide ${
                        locked ? 'text-ash' : 'text-parchment'
                      }`}
                    >
                      {locked && <Lock className="h-3.5 w-3.5 shrink-0 text-ash" aria-hidden="true" />}
                      <span className="truncate">{ldef.name}</span>
                    </span>
                    <span className="font-mono text-xs tabular-nums text-ash shrink-0">
                      {strings.levelShort} {level}
                      {def.maxLevel ? `/${def.maxLevel}` : ''}
                    </span>
                  </div>

                  <p className="mt-0.5 text-xs font-medium text-bronze-light">
                    {ldef.effect}
                  </p>
                  <p className="mt-1 text-[11px] leading-snug text-ash">
                    {ldef.desc}
                  </p>
                  {locked && prevLocalized && (
                    <p className="mt-1 text-[11px] font-medium text-[#E8837B]">
                      {strings.buyFirstLabel}: «{prevLocalized.name}» ({strings.levelShort} 1)
                    </p>
                  )}

                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold tabular-nums text-parchment">
                      {maxed ? strings.maxed : `${formatNumber(cost)} ${strings.gloryWord}`}
                    </span>
                    {locked ? (
                      <span className="font-display text-xs font-bold tracking-wide text-ash">
                        {strings.locked}
                      </span>
                    ) : canBuy ? (
                      <span className="font-display text-xs font-bold tracking-wide text-crimson-bright group-hover:text-bronze-light">
                        {strings.upgrade}
                      </span>
                    ) : null}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Prestige: Blood Oath */}
      <div className="mt-auto border-t-2 border-[#090606] bg-basalt p-4">
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <h3 className="font-display text-base font-bold tracking-wide text-parchment">
            {strings.prestigeTitle}
          </h3>
          <span className="font-mono text-xs tabular-nums text-bronze-light">
            {strings.sealsLabel}: {sealsTotal}
          </span>
        </div>
        <p className="mb-3 text-xs leading-relaxed text-ash">
          {strings.prestigeDesc}
          {sealsPending > 0
            ? ` ${strings.prestigeAvailable}: +${sealsPending}.`
            : ` ${strings.prestigeThreshold}: ${formatNumber(prestigeThreshold)} ${strings.gloryWord}.`}
        </p>
        <button
          type="button"
          disabled={sealsPending <= 0}
          onClick={() => {
            playClick();
            onRequestPrestige();
          }}
          className={`pixel-btn w-full px-4 py-2.5 font-display text-sm font-bold tracking-wide whitespace-nowrap ${
            sealsPending > 0
              ? 'cursor-pointer bg-crimson text-parchment hover:bg-crimson-bright'
              : 'cursor-not-allowed bg-stone text-ash opacity-65'
          }`}
        >
          {sealsPending > 0
            ? `${strings.prestigeBtn} (+${sealsPending})`
            : strings.prestigeTooEarly}
        </button>
      </div>
    </aside>
  );
};
