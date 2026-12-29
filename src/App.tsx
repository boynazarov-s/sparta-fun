import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Trophy } from 'lucide-react';
import { Header } from './components/Header';
import {
  ArenaOutcome,
  ArenaPopText,
  PixelArenaCanvas,
} from './components/PixelArenaCanvas';
import { RageTimingBar } from './components/RageTimingBar';
import { EnemyStatsCard } from './components/EnemyStatsCard';
import { FireworksOverlay } from './components/FireworksOverlay';
import { IntroCutscene } from './components/IntroCutscene';
import { MentorCard } from './components/MentorCard';
import { AdminPanel } from './components/AdminPanel';
import { CodeFeedback, PromoCodeBar } from './components/PromoCodeBar';
import { UpgradesPanel } from './components/UpgradesPanel';
import { BottomSections } from './components/BottomSections';
import {
  ACHIEVEMENTS,
  ArmorDef,
  ArtifactDef,
  ChapterDef,
  MAX_EQUIPPED_ARTIFACTS,
  MENTOR_LINES,
  UpgradeDef,
  UpgradeTab,
  WeaponDef,
  formatNumber,
  getArmorById,
  getArtifactBonuses,
  getArtifactById,
  getChapterForWave,
  getEnemyForWave,
  getEnemyStats,
  getRankForGlory,
  getUpgradeCost,
  getWeaponById,
  pickLine,
} from './lib/gameData';
import {
  BossAttackState,
  createInitialBossAttack,
  getEnemyAttackCooldown,
  triggerEnemyTelegraph,
} from './lib/bossFight';
import {
  ChronicleEntry,
  GameSaveState,
  MentorMood,
  clearSave,
  loadSave,
  persistSave,
} from './lib/storage';
import {
  playClick,
  playEnemyDeath,
  playMissFall,
  playPushHit,
  playRankUp,
  playThisIsSparta,
  playUpgrade,
  playWarCry,
  setBossMusicMode,
  setMusicVolume,
  setMuted,
  setSfxVolume,
  startDarkFantasyMusic,
  stopDarkFantasyMusic,
} from './lib/audio';
import {
  GraphicsQuality,
  LanguageCode,
  getStrings,
  localizeArmor,
  localizeArtifact,
  localizeChapter,
  localizeEnemy,
  localizeMentorText,
  localizeWeapon,
} from './lib/i18n';

const WAR_CRY_DURATION = 15;
const WAR_CRY_COOLDOWN = 42;
const PRESTIGE_BASE_THRESHOLD = 12000;

function getTotalUpgradeLevels(upgrades: Record<string, number> | undefined): number {
  if (!upgrades) return 0;
  let total = 0;
  for (const v of Object.values(upgrades)) {
    if (typeof v === 'number' && v > 0) total += v;
  }
  return total;
}

function calcEnemyMaxHp(wave: number, upgradeLevels = 0): number {
  return getEnemyStats(wave, upgradeLevels).maxHp;
}

function calcHeroMaxHp(
  equippedArmor: string,
  vitalityLevel: number,
  equippedArtifacts: string[]
): number {
  const armor = getArmorById(equippedArmor);
  const art = getArtifactBonuses(equippedArtifacts);
  const base = 100 + armor.hpBonus + vitalityLevel * 35;
  return Math.round(base * (1 + art.hpPct));
}

function calcDerived(save: GameSaveState, warCryActive: boolean) {
  const spear = save.upgrades.spear ?? 0;
  const hoplon = save.upgrades.hoplon ?? 0;
  const helm = save.upgrades.helm ?? 0;
  const cloak = save.upgrades.cloak ?? 0;
  const forge = save.upgrades.forge ?? 0;
  const blade = save.upgrades.blade ?? 0;
  const drummer = save.upgrades.drummer ?? 0;
  const hoplite = save.upgrades.hoplite ?? 0;
  const phalanx = save.upgrades.phalanx ?? 0;
  const guard = save.upgrades.guard ?? 0;
  const moon = save.upgrades.moon ?? 0;
  const eclipse = save.upgrades.eclipse ?? 0;
  const apollo = save.upgrades.apollo ?? 0;
  const vitality = save.upgrades.vitality ?? 0;

  const chapterInfo = getChapterForWave(save.wave);
  const enemyStats = getEnemyStats(save.wave, getTotalUpgradeLevels(save.upgrades));
  const weapon = getWeaponById(save.equippedWeapon);
  const armor = getArmorById(save.equippedArmor);
  const artBonuses = getArtifactBonuses(save.equippedArtifacts ?? []);
  const artifactNames = (save.equippedArtifacts ?? [])
    .slice(0, MAX_EQUIPPED_ARTIFACTS)
    .map((id) => getArtifactById(id)?.name)
    .filter((n): n is string => Boolean(n));
  const chapterBonus = 1 + (chapterInfo.chapterNumber - 1) * 0.12;

  const globalMult =
    (1 + save.seals * 0.25) *
    (1 + moon * 0.15) *
    (1 + eclipse * 0.25) *
    (1 + apollo * 0.35) *
    (1 + artBonuses.gloryPct) *
    chapterBonus *
    (warCryActive ? 2 : 1);

  const clickBase = 4 + spear * 5 + helm * 14 + forge * 32 + blade * 55;
  const clickGlory = Math.round(clickBase * enemyStats.gloryMult * globalMult);

  const spartaMult = weapon.critMult + cloak * 0.35 + artBonuses.critMultBonus;
  const critChance = Math.min(
    0.85,
    0.16 + hoplon * 0.025 + (weapon.critChanceBonus ?? 0) + artBonuses.critChanceBonus
  );

  const baseHeroDamage =
    weapon.damage + spear * 3 + helm * 8 + forge * 18 + blade * 32;
  const heroDamage = Math.round(baseHeroDamage * (1 + artBonuses.damagePct));
  const critDamage = Math.round(
    heroDamage * Math.min(4.2, Math.max(1.8, spartaMult * 0.65)) +
      (chapterInfo.isBoss ? blade * 14 : 0)
  );
  const heroArmor = armor.armor + hoplon + artBonuses.armorBonus;
  const heroMaxHp = calcHeroMaxHp(
    save.equippedArmor,
    vitality,
    save.equippedArtifacts ?? []
  );
  const killRegenPct = 0.04 + artBonuses.regenPct;
  const netDamageTaken = Math.max(
    armor.id === 'op_void_suit' ? 1 : 5,
    enemyStats.damage - heroArmor
  );

  const gpsRaw = drummer * 4 + hoplite * 10 + phalanx * 36 + guard * 110;
  const gloryPerSec = gpsRaw * globalMult;
  const bossEnraged =
    chapterInfo.isBoss && save.enemyMaxHp > 0 && save.enemyHp <= save.enemyMaxHp / 2;

  // Controls how fast enemies charge their attacks (lower = slower enemies)
  const drumSlow = Math.max(0.62, 1 - drummer * 0.036);
  const crySlow = warCryActive ? 0.6 : 1;
  const adminSlowMult = save.adminSlow ? 0.5 : 1;
  const enemyAttackSpeed = drumSlow * crySlow * adminSlowMult;

  const sealsPending =
    save.runGlory >= PRESTIGE_BASE_THRESHOLD
      ? Math.max(1, Math.floor(Math.sqrt(save.runGlory / PRESTIGE_BASE_THRESHOLD)))
      : 0;

  return {
    clickGlory,
    spartaMult,
    critChance,
    heroDamage,
    critDamage,
    heroArmor,
    heroMaxHp,
    killRegenPct,
    netDamageTaken,
    weapon,
    armor,
    artifactNames,
    enemyStats,
    gloryPerSec,
    bossBonusDamage: blade * 14,
    chapterInfo,
    isBoss: chapterInfo.isBoss,
    bossEnraged,
    enemyAttackSpeed,
    hopliteCount: hoplite,
    moonLevel: moon,
    eclipseLevel: eclipse,
    globalMult,
    sealsPending,
  };
}

export default function App() {
  const [save, setSave] = useState<GameSaveState>(() => {
    const loaded = loadSave();
    setMuted(loaded.muted);
    setSfxVolume(loaded.sfxVolume ?? 0.85);
    setMusicVolume(loaded.musicVolume ?? 0.5);
    const expectedEnemyMax = getEnemyStats(
      loaded.wave,
      getTotalUpgradeLevels(loaded.upgrades)
    ).maxHp;
    const vitality = loaded.upgrades.vitality ?? 0;
    const expectedHeroMax = calcHeroMaxHp(
      loaded.equippedArmor,
      vitality,
      loaded.equippedArtifacts ?? []
    );
    const needsEnemyRescale = loaded.enemyMaxHp < Math.max(12, Math.floor(expectedEnemyMax * 0.5));
    return {
      ...loaded,
      heroMaxHp: expectedHeroMax,
      heroHp: Math.min(
        expectedHeroMax,
        loaded.heroHp > 0 ? loaded.heroHp : expectedHeroMax
      ),
      enemyMaxHp: needsEnemyRescale ? expectedEnemyMax : loaded.enemyMaxHp,
      enemyHp: needsEnemyRescale
        ? expectedEnemyMax
        : Math.max(1, Math.min(loaded.enemyMaxHp, loaded.enemyHp)),
    };
  });

  const [activeTab, setActiveTab] = useState<UpgradeTab>('arsenal');
  const [hasEngaged, setHasEngaged] = useState(false);
  const [outcome, setOutcome] = useState<ArenaOutcome>('none');
  const [outcomeSeq, setOutcomeSeq] = useState(0);
  const [enemyKilled, setEnemyKilled] = useState(false);
  const [spartaBannerKey, setSpartaBannerKey] = useState(0);
  const [bloodFlashKey, setBloodFlashKey] = useState(0);
  const [fireworksKey, setFireworksKey] = useState(0);
  const [fireworksTitle, setFireworksTitle] = useState('THIS IS SPARTA');
  const [trollBannerKey, setTrollBannerKey] = useState(0);
  const [popTexts, setPopTexts] = useState<ArenaPopText[]>([]);
  const [warCryRemaining, setWarCryRemaining] = useState(0);
  const [warCryCooldown, setWarCryCooldown] = useState(0);
  const [showPrestigeModal, setShowPrestigeModal] = useState(false);
  const [showIntro, setShowIntro] = useState(() => save.wave === 1 && save.totalHits === 0);
  const [manualPaused, setManualPaused] = useState(false);
  const [shopHovered, setShopHovered] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [codeFeedback, setCodeFeedback] = useState<CodeFeedback | null>(null);
  const [bossAttack, setBossAttack] = useState<BossAttackState>(() =>
    createInitialBossAttack()
  );
  const [bossVisualHold, setBossVisualHold] = useState<{
    bossName: string;
    chapter: ChapterDef;
    chapterNumber: number;
  } | null>(null);
  const [offlineGain, setOfflineGain] = useState<number | null>(null);
  const [toastText, setToastText] = useState<string | null>(null);

  const showIntroRef = useRef(showIntro);
  showIntroRef.current = showIntro;
  const warCryActive = warCryRemaining > 0;
  const gameOver = save.heroHp <= 0;
  const pauseReason: 'none' | 'manual' | 'shop' | 'modal' =
    showIntro || showPrestigeModal
      ? 'modal'
      : manualPaused
        ? 'manual'
        : shopHovered
          ? 'shop'
          : 'none';
  const paused = pauseReason !== 'none';

  const derived = useMemo(
    () => calcDerived(save, warCryActive),
    [save, warCryActive]
  );

  const rankInfo = useMemo(
    () => getRankForGlory(save.totalGlory),
    [save.totalGlory]
  );

  const strings = useMemo(
    () => getStrings(save.language ?? 'ru'),
    [save.language]
  );

  // Sync document lang attribute & switch music into tense boss battle mode when boss appears
  useEffect(() => {
    document.documentElement.lang = save.language ?? 'ru';
  }, [save.language]);

  useEffect(() => {
    setBossMusicMode(derived.isBoss);
  }, [derived.isBoss]);

  // Refs for clean 60fps loop without stale closures
  const saveRef = useRef(save);
  saveRef.current = save;
  const derivedRef = useRef(derived);
  derivedRef.current = derived;
  const hasEngagedRef = useRef(hasEngaged);
  hasEngagedRef.current = hasEngaged;
  const warCryActiveRef = useRef(warCryActive);
  warCryActiveRef.current = warCryActive;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const strikeCooldownRef = useRef(0);
  const bossAttackRef = useRef<BossAttackState>(bossAttack);
  bossAttackRef.current = bossAttack;
  const bossHoldTimerRef = useRef<number | null>(null);
  const popIdRef = useRef(1);
  const lastRankTitleRef = useRef(rankInfo.current.title);
  const idleTimerRef = useRef(0);

  const resetEnemyAttack = useCallback((isBoss = false, chapterNumber = 1, enraged = false) => {
    const fresh = createInitialBossAttack(isBoss, chapterNumber, enraged);
    bossAttackRef.current = fresh;
    setBossAttack(fresh);
  }, []);

  const holdBossVisual = useCallback(
    (bossName: string, chapter: ChapterDef, chapterNumber: number) => {
      if (bossHoldTimerRef.current !== null) {
        window.clearTimeout(bossHoldTimerRef.current);
      }
      setBossVisualHold({ bossName, chapter, chapterNumber });
      bossHoldTimerRef.current = window.setTimeout(() => {
        setBossVisualHold(null);
        bossHoldTimerRef.current = null;
      }, 860);
    },
    []
  );

  useEffect(() => {
    const startOnGesture = () => {
      startDarkFantasyMusic();
    };
    window.addEventListener('pointerdown', startOnGesture, { once: true });
    window.addEventListener('keydown', startOnGesture, { once: true });
    return () => {
      window.removeEventListener('pointerdown', startOnGesture);
      window.removeEventListener('keydown', startOnGesture);
      stopDarkFantasyMusic();
      if (bossHoldTimerRef.current !== null) {
        window.clearTimeout(bossHoldTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastText(msg);
  }, []);

  useEffect(() => {
    if (!toastText) return;
    const t = window.setTimeout(() => setToastText(null), 2600);
    return () => window.clearTimeout(t);
  }, [toastText]);

  const addPop = useCallback((label: string, kind: ArenaPopText['kind']) => {
    const id = popIdRef.current++;
    setPopTexts((prev) => [...prev.slice(-4), { id, label, kind }]);
    window.setTimeout(() => {
      setPopTexts((prev) => prev.filter((p) => p.id !== id));
    }, 820);
  }, []);

  // Helper to mutate save with mentor chronicle & achievement checks
  const pushMentor = (
    current: GameSaveState,
    text: string,
    mood: MentorMood,
    tag: string
  ): GameSaveState => {
    const entry: ChronicleEntry = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      text,
      tag,
      timestamp: Date.now(),
    };
    return {
      ...current,
      mentorText: text,
      mentorMood: mood,
      chronicle: [entry, ...current.chronicle].slice(0, 30),
    };
  };

  const evaluateAchievements = useCallback(
    (next: GameSaveState): GameSaveState => {
      const unlocked = new Set(next.achievements);
      const newly: string[] = [];
      const check = (id: string, cond: boolean) => {
        if (cond && !unlocked.has(id)) {
          unlocked.add(id);
          newly.push(id);
        }
      };

      check('first_sparta', next.perfectHits >= 1);
      check('sparta_10', next.perfectHits >= 10);
      check('sparta_35', next.perfectHits >= 35);
      check('streak_5', next.bestStreak >= 5);
      check('streak_12', next.bestStreak >= 12);
      check('boss_1', next.bossesDefeated >= 1);
      check('boss_3', next.bossesDefeated >= 3);
      check('boss_parry', (next.bossParries ?? 0) >= 1);
      check('chapter_2', next.bestWave >= 6);
      check('chapter_4', next.bestWave >= 16);
      check('moon_3', (next.upgrades.moon ?? 0) >= 3);
      check('hoplites_3', (next.upgrades.hoplite ?? 0) >= 3);
      check('prestige_1', next.prestiges >= 1);
      check('not_spartak', (next.deathStreak ?? 0) >= 3);

      if (newly.length > 0) {
        const ach = ACHIEVEMENTS.find((a) => a.id === newly[0]);
        if (ach) {
          showToast(`Достижение: ${ach.title}`);
        }
        return { ...next, achievements: Array.from(unlocked) };
      }
      return next;
    },
    [showToast]
  );

  // Check offline earnings once on mount
  useEffect(() => {
    const elapsedSec = Math.floor((Date.now() - save.lastSavedAt) / 1000);
    const initialDerived = calcDerived(save, false);
    if (elapsedSec >= 60 && initialDerived.gloryPerSec > 0) {
      const capped = Math.min(elapsedSec, 60 * 60 * 6);
      const gained = Math.floor(capped * initialDerived.gloryPerSec * 0.5);
      if (gained > 0) {
        setOfflineGain(gained);
        setSave((prev) =>
          pushMentor(
            {
              ...prev,
              glory: prev.glory + gained,
              totalGlory: prev.totalGlory + gained,
              runGlory: prev.runGlory + gained,
            },
            `Пока тебя не было, строй удержал перевал и добыл +${formatNumber(gained)} славы.`,
            'proud',
            'Возвращение'
          )
        );
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-save every 3 seconds + on unload
  useEffect(() => {
    const id = window.setInterval(() => persistSave(saveRef.current), 3000);
    const onBeforeUnload = () => persistSave(saveRef.current);
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('beforeunload', onBeforeUnload);
    };
  }, []);

  // Rank-up notification
  useEffect(() => {
    if (rankInfo.current.title !== lastRankTitleRef.current) {
      lastRankTitleRef.current = rankInfo.current.title;
      playRankUp();
      showToast(`Новый ранг: ${rankInfo.current.title}`);
      setSave((prev) =>
        pushMentor(
          prev,
          `Новый ранг — ${rankInfo.current.title}. ${rankInfo.current.quote}`,
          'proud',
          'Звание'
        )
      );
    }
  }, [rankInfo.current, showToast]);

  // Core tap-to-attack handler (no moving stick or yellow zone — pure responsive tap & crit!)
  const handleStrike = useCallback(() => {
    if (showIntroRef.current || saveRef.current.heroHp <= 0) return;

    // Clicking while paused resumes cleanly
    if (pausedRef.current) {
      setManualPaused(false);
      setShopHovered(false);
      strikeCooldownRef.current = 0.16;
      playClick();
      return;
    }

    if (strikeCooldownRef.current > 0) return;
    strikeCooldownRef.current = 0.11;

    if (!hasEngagedRef.current) {
      hasEngagedRef.current = true;
      setHasEngaged(true);
    }
    idleTimerRef.current = 0;

    const d = derivedRef.current;
    const isCrit = Math.random() < d.critChance;
    const curSave = saveRef.current;
    const curCh = getChapterForWave(curSave.wave);

    if (isCrit) {
      const dmg = d.critDamage;
      const predictedNextHp = curSave.enemyHp - dmg;
      const killed = predictedNextHp <= 0;
      setEnemyKilled(killed);

      if (killed) {
        playEnemyDeath(curCh.isBoss);
        if (curCh.isBoss) {
          holdBossVisual(curCh.bossName, curCh.chapter, curCh.chapterNumber);
        }
        const nextCh = getChapterForWave(curSave.wave + 1);
        resetEnemyAttack(nextCh.isBoss, nextCh.chapterNumber, false);
      }

      playThisIsSparta();
      setOutcome('sparta');
      setOutcomeSeq((s) => s + 1);
      setSpartaBannerKey((k) => k + 1);

      const streakBonus = 1 + Math.min(1.5, curSave.streak * 0.1);
      const gained = Math.round(d.clickGlory * Math.min(3.5, d.spartaMult * 0.55) * streakBonus);
      addPop(`+${formatNumber(gained)} · КРИТ −${dmg}`, 'sparta');

      setSave((prev) => {
        const prevCh = getChapterForWave(prev.wave);
        const nextStreak = prev.streak + 1;
        const nextHp = prev.enemyHp - dmg;
        let next: GameSaveState = {
          ...prev,
          glory: prev.glory + gained,
          totalGlory: prev.totalGlory + gained,
          runGlory: prev.runGlory + gained,
          streak: nextStreak,
          bestStreak: Math.max(prev.bestStreak, nextStreak),
          perfectHits: prev.perfectHits + 1,
          totalHits: prev.totalHits + 1,
          enemyHp: Math.max(0, nextHp),
        };

        if (nextHp <= 0) {
          const wasBoss = prevCh.isBoss;
          const nextWave = prev.wave + 1;
          const nextCh = getChapterForWave(nextWave);
          const bonus = wasBoss
            ? Math.round(d.clickGlory * (12 + prevCh.chapterNumber * 3))
            : Math.round(d.clickGlory * 0.9);
          next.wave = nextWave;
          next.bestWave = Math.max(prev.bestWave, nextWave);
          next.enemyMaxHp = calcEnemyMaxHp(nextWave, getTotalUpgradeLevels(prev.upgrades));
          next.enemyHp = next.enemyMaxHp;
          next.glory += bonus;
          next.totalGlory += bonus;
          next.runGlory += bonus;

          if (wasBoss) {
            playRankUp();
            next.bossesDefeated = (prev.bossesDefeated ?? 0) + 1;
            next.deathStreak = 0;
            const heal = Math.round(prev.heroMaxHp * 0.35);
            next.heroHp = Math.min(prev.heroMaxHp, prev.heroHp + heal);
            showToast(`Босс повержен: ${prevCh.bossName} (+${heal} HP)`);
            next = pushMentor(
              next,
              `${prevCh.bossName} повержен! Восстановлено +${heal} HP. Награда: +${formatNumber(bonus)} славы.`,
              'proud',
              `Босс главы ${prevCh.chapterNumber}`
            );
          } else {
            const smallHeal = Math.max(2, Math.round(prev.heroMaxHp * d.killRegenPct));
            next.heroHp = Math.min(prev.heroMaxHp, prev.heroHp + smallHeal);
            if (nextCh.isBoss) {
              showToast(`Босс: ${nextCh.bossName}`);
              next = pushMentor(
                next,
                `${nextCh.bossName} у обрыва. ${pickLine(MENTOR_LINES.bossSpawn)}`,
                'boss',
                `Уровень ${nextWave}`
              );
            } else if (nextCh.chapterNumber > prevCh.chapterNumber) {
              showToast(`Глава ${nextCh.chapterNumber}: ${nextCh.chapter.name}`);
              next = pushMentor(
                next,
                `${pickLine(MENTOR_LINES.chapterUnlock)} Глава ${nextCh.chapterNumber}: ${nextCh.chapter.name}.`,
                'proud',
                `Глава ${nextCh.chapterNumber}`
              );
            } else {
              next = pushMentor(
                next,
                pickLine(MENTOR_LINES.spartaPerfect),
                'rage',
                'ЭТО СПАРТА!'
              );
            }
          }
        } else if (
          prevCh.isBoss &&
          prev.enemyHp > prev.enemyMaxHp / 2 &&
          nextHp <= prev.enemyMaxHp / 2
        ) {
          showToast('Ярость босса: враг бьёт чаще!');
          next = pushMentor(next, pickLine(MENTOR_LINES.bossEnrage), 'boss', 'Фаза 2');
        }

        const evaluated = evaluateAchievements(next);
        persistSave(evaluated);
        return evaluated;
      });
    } else {
      const dmg = d.heroDamage;
      const predictedNextHp = curSave.enemyHp - dmg;
      const killed = predictedNextHp <= 0;
      setEnemyKilled(killed);

      if (killed) {
        playEnemyDeath(curCh.isBoss);
        if (curCh.isBoss) {
          holdBossVisual(curCh.bossName, curCh.chapter, curCh.chapterNumber);
        }
        const nextCh = getChapterForWave(curSave.wave + 1);
        resetEnemyAttack(nextCh.isBoss, nextCh.chapterNumber, false);
      }

      playPushHit();
      setOutcome('push');
      setOutcomeSeq((s) => s + 1);

      const gained = d.clickGlory;
      addPop(`+${formatNumber(gained)} · −${dmg}`, 'push');

      setSave((prev) => {
        const prevCh = getChapterForWave(prev.wave);
        const nextHp = prev.enemyHp - dmg;
        let next: GameSaveState = {
          ...prev,
          glory: prev.glory + gained,
          totalGlory: prev.totalGlory + gained,
          runGlory: prev.runGlory + gained,
          totalHits: prev.totalHits + 1,
          enemyHp: Math.max(0, nextHp),
        };

        if (nextHp <= 0) {
          const wasBoss = prevCh.isBoss;
          const nextWave = prev.wave + 1;
          const nextCh = getChapterForWave(nextWave);
          const bonus = wasBoss
            ? Math.round(d.clickGlory * (10 + prevCh.chapterNumber * 2))
            : Math.round(d.clickGlory * 0.65);
          next.wave = nextWave;
          next.bestWave = Math.max(prev.bestWave, nextWave);
          next.enemyMaxHp = calcEnemyMaxHp(nextWave, getTotalUpgradeLevels(prev.upgrades));
          next.enemyHp = next.enemyMaxHp;
          next.glory += bonus;
          next.totalGlory += bonus;
          next.runGlory += bonus;

          if (wasBoss) {
            playRankUp();
            next.bossesDefeated = (prev.bossesDefeated ?? 0) + 1;
            next.deathStreak = 0;
            const heal = Math.round(prev.heroMaxHp * 0.35);
            next.heroHp = Math.min(prev.heroMaxHp, prev.heroHp + heal);
            showToast(`Босс повержен: ${prevCh.bossName} (+${heal} HP)`);
            next = pushMentor(
              next,
              `${prevCh.bossName} повержен! Восстановлено +${heal} HP. Награда: +${formatNumber(bonus)} славы.`,
              'proud',
              `Босс главы ${prevCh.chapterNumber}`
            );
          } else {
            const smallHeal = Math.max(2, Math.round(prev.heroMaxHp * d.killRegenPct));
            next.heroHp = Math.min(prev.heroMaxHp, prev.heroHp + smallHeal);
            if (nextCh.isBoss) {
              showToast(`Босс: ${nextCh.bossName}`);
              next = pushMentor(
                next,
                `${nextCh.bossName} у обрыва. ${pickLine(MENTOR_LINES.bossSpawn)}`,
                'boss',
                `Уровень ${nextWave}`
              );
            } else if (nextCh.chapterNumber > prevCh.chapterNumber) {
              showToast(`Глава ${nextCh.chapterNumber}: ${nextCh.chapter.name}`);
              next = pushMentor(
                next,
                `${pickLine(MENTOR_LINES.chapterUnlock)} Глава ${nextCh.chapterNumber}: ${nextCh.chapter.name}.`,
                'proud',
                `Глава ${nextCh.chapterNumber}`
              );
            }
          }
        } else if (
          prevCh.isBoss &&
          prev.enemyHp > prev.enemyMaxHp / 2 &&
          nextHp <= prev.enemyMaxHp / 2
        ) {
          showToast('Ярость босса: враг бьёт чаще!');
          next = pushMentor(next, pickLine(MENTOR_LINES.bossEnrage), 'boss', 'Фаза 2');
        }

        const evaluated = evaluateAchievements(next);
        persistSave(evaluated);
        return evaluated;
      });
    }
  }, [
    addPop,
    evaluateAchievements,
    holdBossVisual,
    resetEnemyAttack,
    showToast,
  ]);

  // Hero Block / Parry handler against ANY enemy or boss attack!
  const handleBlock = useCallback(() => {
    if (saveRef.current.heroHp <= 0 || pausedRef.current) return;
    if (!hasEngagedRef.current) {
      hasEngagedRef.current = true;
      setHasEngaged(true);
    }

    const d = derivedRef.current;
    const curSave = saveRef.current;
    const curCh = getChapterForWave(curSave.wave);

    if (bossAttackRef.current.phase === 'telegraph') {
      const parryDmg = Math.max(15, Math.round(d.heroDamage * 1.15));
      const nextHp = curSave.enemyHp - parryDmg;
      const killed = nextHp <= 0;
      const cd = getEnemyAttackCooldown(
        curCh.isBoss,
        curCh.chapterNumber,
        nextHp <= curSave.enemyMaxHp / 2
      );
      const parriedState: BossAttackState = {
        phase: 'parried',
        timer: 0.55,
        duration: 0.55,
        cooldown: cd,
        cooldownMax: cd,
      };
      bossAttackRef.current = parriedState;
      setBossAttack(parriedState);

      playUpgrade();
      addPop(`ПАРИРОВАНИЕ! −${parryDmg}`, 'parry');
      setEnemyKilled(killed);
      setOutcome('push');
      setOutcomeSeq((s) => s + 1);

      if (killed) {
        playEnemyDeath(curCh.isBoss);
        if (curCh.isBoss) {
          holdBossVisual(curCh.bossName, curCh.chapter, curCh.chapterNumber);
        }
        const nextCh = getChapterForWave(curSave.wave + 1);
        resetEnemyAttack(nextCh.isBoss, nextCh.chapterNumber, false);
      }

      const gained = Math.round(d.clickGlory * 1.2);
      setSave((prev) => {
        const prevCh = getChapterForWave(prev.wave);
        const calcNextHp = prev.enemyHp - parryDmg;
        const nextStreak = prev.streak + 1;
        let next: GameSaveState = {
          ...prev,
          glory: prev.glory + gained,
          totalGlory: prev.totalGlory + gained,
          runGlory: prev.runGlory + gained,
          streak: nextStreak,
          bestStreak: Math.max(prev.bestStreak, nextStreak),
          bossParries: (prev.bossParries ?? 0) + 1,
          totalHits: prev.totalHits + 1,
          enemyHp: Math.max(0, calcNextHp),
        };

        if (calcNextHp <= 0) {
          const wasBoss = prevCh.isBoss;
          const nextWave = prev.wave + 1;
          const nextCh = getChapterForWave(nextWave);
          const bonus = wasBoss
            ? Math.round(d.clickGlory * (12 + prevCh.chapterNumber * 3))
            : Math.round(d.clickGlory * 0.9);
          next.wave = nextWave;
          next.bestWave = Math.max(prev.bestWave, nextWave);
          next.enemyMaxHp = calcEnemyMaxHp(nextWave, getTotalUpgradeLevels(prev.upgrades));
          next.enemyHp = next.enemyMaxHp;
          next.glory += bonus;
          next.totalGlory += bonus;
          next.runGlory += bonus;

          if (wasBoss) {
            const heal = Math.round(prev.heroMaxHp * 0.35);
            next.bossesDefeated = (prev.bossesDefeated ?? 0) + 1;
            next.deathStreak = 0;
            next.heroHp = Math.min(prev.heroMaxHp, prev.heroHp + heal);
            playRankUp();
            showToast(`Босс повержен парированием: ${prevCh.bossName} (+${heal} HP)`);
            next = pushMentor(
              next,
              `Стальной блок! ${prevCh.bossName} повержен встречным ударом. Награда: +${formatNumber(bonus)} славы.`,
              'proud',
              `Босс главы ${prevCh.chapterNumber}`
            );
          } else {
            const smallHeal = Math.max(2, Math.round(prev.heroMaxHp * d.killRegenPct));
            next.heroHp = Math.min(prev.heroMaxHp, prev.heroHp + smallHeal);
            if (nextCh.isBoss) {
              showToast(`Босс: ${nextCh.bossName}`);
            }
            next = pushMentor(
              next,
              `Идеальный блок! Враг сбит с ног встречным ударом (−${parryDmg} HP).`,
              'proud',
              'Парирование'
            );
          }
        } else {
          next = pushMentor(
            next,
            `Чистый блок! Отражён удар и нанесено −${parryDmg} HP.`,
            'proud',
            'Парирование'
          );
        }

        const evaluated = evaluateAchievements(next);
        persistSave(evaluated);
        return evaluated;
      });
    } else if (bossAttackRef.current.phase === 'idle') {
      playClick();
      addPop('БЛОК', 'parry');
    }
  }, [
    addPop,
    evaluateAchievements,
    holdBossVisual,
    resetEnemyAttack,
    showToast,
  ]);

  const handleTogglePause = useCallback(() => {
    if (saveRef.current.heroHp <= 0) return;
    playClick();
    setManualPaused((prev) => !prev);
  }, []);

  const handleShopHoverChange = useCallback((active: boolean) => {
    setShopHovered(active);
  }, []);

  // Spacebar (strike / resume), P / Escape (pause toggle)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.code === 'KeyP' && !e.repeat) {
        e.preventDefault();
        handleTogglePause();
        return;
      }
      if (e.code === 'Escape' && !e.repeat) {
        if (showPrestigeModal) {
          setShowPrestigeModal(false);
        } else {
          handleTogglePause();
        }
        return;
      }
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        handleStrike();
        return;
      }
      if (
        (e.code === 'KeyB' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') &&
        !e.repeat
      ) {
        e.preventDefault();
        handleBlock();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleBlock, handleStrike, handleTogglePause, showPrestigeModal]);

  // Unified rAF game loop: runner bar, passive GPS, war cry timers, idle nudge
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let gpsAccum = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Passive glory tick (even before engaging if player already has comrades)
      const d = derivedRef.current;
      if (d.gloryPerSec > 0 && saveRef.current.heroHp > 0) {
        gpsAccum += d.gloryPerSec * dt;
        if (gpsAccum >= 1) {
          const whole = Math.floor(gpsAccum);
          gpsAccum -= whole;
          setSave((prev) => ({
            ...prev,
            glory: prev.glory + whole,
            totalGlory: prev.totalGlory + whole,
            runGlory: prev.runGlory + whole,
          }));
        }
      }

      // Active ability timers
      setWarCryRemaining((r) => (r > 0 ? Math.max(0, r - dt) : 0));
      setWarCryCooldown((c) => (c > 0 ? Math.max(0, c - dt) : 0));

      // Live combat loop: ALL enemies & bosses charge attacks and telegraph strikes (frozen while paused or before first tap!)
      if (saveRef.current.heroHp > 0 && !pausedRef.current) {
        if (strikeCooldownRef.current > 0) {
          strikeCooldownRef.current = Math.max(0, strikeCooldownRef.current - dt);
        }

        if (!hasEngagedRef.current) {
          idleTimerRef.current += dt;
          if (idleTimerRef.current > 18) {
            idleTimerRef.current = 0;
            setSave((prev) =>
              pushMentor(prev, pickLine(MENTOR_LINES.idle), 'calm', 'Напоминание')
            );
          }
        } else {
          const atk = bossAttackRef.current;
          const curCh = d.chapterInfo;
          const scaledDt = dt * d.enemyAttackSpeed;

          if (atk.phase === 'telegraph') {
            const nextTimer = atk.timer - scaledDt;
            if (nextTimer <= 0) {
              const cd = getEnemyAttackCooldown(
                d.isBoss,
                curCh.chapterNumber,
                d.bossEnraged
              );
              const kickState: BossAttackState = {
                phase: 'kick',
                timer: 0.5,
                duration: 0.5,
                cooldown: cd,
                cooldownMax: cd,
              };
              bossAttackRef.current = kickState;
              setBossAttack(kickState);

              if (saveRef.current.godMode) {
                playClick();
                addPop('БЕССМЕРТИЕ', 'parry');
                showToast('Режим бессмертия: удар не нанёс урона');
              } else {
                const hitDmg = d.netDamageTaken;
                playMissFall();
                setBloodFlashKey((k) => k + 1);
                addPop(
                  d.isBoss ? `ПИНОК БОССА · −${hitDmg} HP` : `УДАР ВРАГА · −${hitDmg} HP`,
                  'miss'
                );
                setSave((prev) => {
                  const nextHp = Math.max(0, prev.heroHp - hitDmg);
                  let next: GameSaveState = {
                    ...prev,
                    heroHp: nextHp,
                    streak: 0,
                    totalMisses: prev.totalMisses + 1,
                  };
                  if (nextHp === 0) {
                    const nextDeathStreak = (prev.deathStreak ?? 0) + 1;
                    next.deathStreak = nextDeathStreak;
                    if (
                      nextDeathStreak === 3 &&
                      !prev.achievements.includes('not_spartak')
                    ) {
                      next = pushMentor(
                        next,
                        'Три падения подряд. Видимо, сегодня ты не Спартак, а новичок. Но даже из пыли встают.',
                        'rebuke',
                        'Не Спартак, а новичок'
                      );
                    } else {
                      next = pushMentor(
                        next,
                        pickLine(MENTOR_LINES.defeat),
                        'danger',
                        'Конец похода'
                      );
                    }
                  } else if (nextHp <= prev.heroMaxHp * 0.3) {
                    next = pushMentor(
                      next,
                      `Кровь на скалах (−${hitDmg} HP)! При замахе жми БЛОК (B / Shift).`,
                      'danger',
                      'Опасно!'
                    );
                  } else {
                    next = pushMentor(
                      next,
                      `${d.isBoss ? 'Босс' : 'Враг'} ударил (−${hitDmg} HP)! Жми БЛОК во время замаха.`,
                      'rebuke',
                      d.isBoss ? 'Удар босса' : 'Удар врага'
                    );
                  }
                  const evaluated = evaluateAchievements(next);
                  persistSave(evaluated);
                  return evaluated;
                });
              }
            } else {
              const updated = { ...atk, timer: nextTimer };
              bossAttackRef.current = updated;
              setBossAttack(updated);
            }
          } else if (atk.phase === 'kick' || atk.phase === 'parried') {
            const nextTimer = atk.timer - dt;
            if (nextTimer <= 0) {
              const cd = getEnemyAttackCooldown(
                d.isBoss,
                curCh.chapterNumber,
                d.bossEnraged
              );
              const idle: BossAttackState = {
                phase: 'idle',
                timer: 0,
                duration: 1,
                cooldown: cd,
                cooldownMax: cd,
              };
              bossAttackRef.current = idle;
              setBossAttack(idle);
            } else {
              const updated = { ...atk, timer: nextTimer };
              bossAttackRef.current = updated;
              setBossAttack(updated);
            }
          } else {
            // Charging next enemy strike
            const nextCd = atk.cooldown - scaledDt;
            if (nextCd <= 0) {
              const tele = triggerEnemyTelegraph(
                d.isBoss,
                curCh.chapterNumber,
                d.bossEnraged
              );
              bossAttackRef.current = tele;
              setBossAttack(tele);
            } else {
              const updated = { ...atk, cooldown: nextCd };
              bossAttackRef.current = updated;
              setBossAttack(updated);
            }
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [addPop, evaluateAchievements, showToast]);

  // Buy upgrade
  const handleBuy = useCallback(
    (def: UpgradeDef) => {
      const currentLevel = saveRef.current.upgrades[def.id] ?? 0;
      if (def.maxLevel !== undefined && currentLevel >= def.maxLevel) return;
      const cost = getUpgradeCost(def, currentLevel);
      if (saveRef.current.glory < cost) return;

      playUpgrade();
      setSave((prev) => {
        const nextLevel = (prev.upgrades[def.id] ?? 0) + 1;
        const nextVitality = def.id === 'vitality' ? nextLevel : (prev.upgrades.vitality ?? 0);
        const nextHeroMaxHp = calcHeroMaxHp(
          prev.equippedArmor,
          nextVitality,
          prev.equippedArtifacts ?? []
        );
        const nextHeroHp = def.id === 'vitality' ? nextHeroMaxHp : Math.min(nextHeroMaxHp, prev.heroHp);
        let next: GameSaveState = {
          ...prev,
          glory: prev.glory - cost,
          heroMaxHp: nextHeroMaxHp,
          heroHp: nextHeroHp,
          upgrades: {
            ...prev.upgrades,
            [def.id]: nextLevel,
          },
        };
        next = pushMentor(
          next,
          def.mentorLine,
          'proud',
          `${def.name} · ур. ${nextLevel}`
        );
        const evaluated = evaluateAchievements(next);
        persistSave(evaluated);
        return evaluated;
      });
    },
    [evaluateAchievements]
  );

  // Arsenal: buy or equip weapon
  const handleBuyOrEquipWeapon = useCallback(
    (weapon: WeaponDef) => {
      const cur = saveRef.current;
      const owned = cur.ownedWeapons.includes(weapon.id);
      if (owned) {
        if (cur.equippedWeapon === weapon.id) return;
        playClick();
        showToast(`Надето: ${weapon.name}`);
        setSave((prev) => {
          const next = pushMentor(
            { ...prev, equippedWeapon: weapon.id },
            `Выбрано оружие: ${weapon.name} (урон +${weapon.damage}).`,
            'calm',
            'Арсенал'
          );
          persistSave(next);
          return next;
        });
        return;
      }
      if (cur.glory < weapon.cost) return;
      playUpgrade();
      showToast(`Куплено и надето: ${weapon.name}`);
      setSave((prev) => {
        const next = pushMentor(
          {
            ...prev,
            glory: prev.glory - weapon.cost,
            ownedWeapons: [...prev.ownedWeapons, weapon.id],
            equippedWeapon: weapon.id,
          },
          `Новая сталь в руке — ${weapon.name}. Попробуй её на врагах!`,
          'proud',
          'Арсенал · оружие'
        );
        persistSave(next);
        return next;
      });
    },
    [showToast]
  );

  // Arsenal: buy or equip armor
  const handleBuyOrEquipArmor = useCallback(
    (armor: ArmorDef) => {
      const cur = saveRef.current;
      const owned = cur.ownedArmors.includes(armor.id);
      const vitality = cur.upgrades.vitality ?? 0;
      const nextMaxHp = calcHeroMaxHp(armor.id, vitality, cur.equippedArtifacts ?? []);

      if (owned) {
        if (cur.equippedArmor === armor.id) return;
        playClick();
        showToast(`Надет доспех: ${armor.name}`);
        setSave((prev) => {
          const ratio = prev.heroMaxHp > 0 ? prev.heroHp / prev.heroMaxHp : 1;
          const next = pushMentor(
            {
              ...prev,
              equippedArmor: armor.id,
              heroMaxHp: nextMaxHp,
              heroHp: Math.max(1, Math.round(nextMaxHp * ratio)),
            },
            `Доспех сменён: ${armor.name} (броня +${armor.armor}).`,
            'calm',
            'Арсенал'
          );
          persistSave(next);
          return next;
        });
        return;
      }
      if (cur.glory < armor.cost) return;
      playUpgrade();
      showToast(`Куплен доспех: ${armor.name} (+${armor.hpBonus} HP)`);
      setSave((prev) => {
        const next = pushMentor(
          {
            ...prev,
            glory: prev.glory - armor.cost,
            ownedArmors: [...prev.ownedArmors, armor.id],
            equippedArmor: armor.id,
            heroMaxHp: nextMaxHp,
            heroHp: nextMaxHp,
          },
          `Обновлённая броня — ${armor.name}. Здоровье полностью восстановлено.`,
          'proud',
          'Арсенал · доспех'
        );
        persistSave(next);
        return next;
      });
    },
    [showToast]
  );

  // Arsenal: buy or toggle artifact (max 3 equipped)
  const handleBuyOrToggleArtifact = useCallback(
    (artifact: ArtifactDef) => {
      const cur = saveRef.current;
      const ownedList = cur.ownedArtifacts ?? [];
      const eqList = cur.equippedArtifacts ?? [];
      const owned = ownedList.includes(artifact.id);
      const equipped = eqList.includes(artifact.id);

      if (owned) {
        if (equipped) {
          playClick();
          const nextEq = eqList.filter((id) => id !== artifact.id);
          const nextMaxHp = calcHeroMaxHp(cur.equippedArmor, cur.upgrades.vitality ?? 0, nextEq);
          showToast(`Снят артефакт: ${artifact.name}`);
          setSave((prev) => {
            const ratio = prev.heroMaxHp > 0 ? prev.heroHp / prev.heroMaxHp : 1;
            const next = {
              ...prev,
              equippedArtifacts: nextEq,
              heroMaxHp: nextMaxHp,
              heroHp: Math.max(1, Math.min(nextMaxHp, Math.round(nextMaxHp * ratio))),
            };
            persistSave(next);
            return next;
          });
          return;
        }
        if (eqList.length >= MAX_EQUIPPED_ARTIFACTS) {
          playClick();
          showToast(`Максимум ${MAX_EQUIPPED_ARTIFACTS} артефакта — сними один`);
          return;
        }
        playClick();
        const nextEq = [...eqList, artifact.id];
        const nextMaxHp = calcHeroMaxHp(cur.equippedArmor, cur.upgrades.vitality ?? 0, nextEq);
        showToast(`Надет артефакт: ${artifact.name} (${artifact.effectLabel})`);
        setSave((prev) => {
          const ratio = prev.heroMaxHp > 0 ? prev.heroHp / prev.heroMaxHp : 1;
          const next = pushMentor(
            {
              ...prev,
              equippedArtifacts: nextEq,
              heroMaxHp: nextMaxHp,
              heroHp: Math.max(1, Math.round(nextMaxHp * ratio)),
            },
            `Активирован артефакт «${artifact.name}»: ${artifact.effectLabel}.`,
            'proud',
            'Артефакт'
          );
          persistSave(next);
          return next;
        });
        return;
      }

      if (cur.glory < artifact.cost) return;
      playUpgrade();
      const autoEquip = eqList.length < MAX_EQUIPPED_ARTIFACTS;
      const nextEq = autoEquip ? [...eqList, artifact.id] : eqList;
      const nextMaxHp = calcHeroMaxHp(cur.equippedArmor, cur.upgrades.vitality ?? 0, nextEq);
      showToast(
        autoEquip
          ? `Артефакт надет: ${artifact.name}`
          : `Куплен артефакт: ${artifact.name}`
      );
      setSave((prev) => {
        const ratio = prev.heroMaxHp > 0 ? prev.heroHp / prev.heroMaxHp : 1;
        const next = pushMentor(
          {
            ...prev,
            glory: prev.glory - artifact.cost,
            ownedArtifacts: [...(prev.ownedArtifacts ?? []), artifact.id],
            equippedArtifacts: nextEq,
            heroMaxHp: nextMaxHp,
            heroHp: Math.max(1, Math.round(nextMaxHp * ratio)),
          },
          `Добыт артефакт «${artifact.name}» (${artifact.effectLabel}).`,
          'proud',
          'Артефакт'
        );
        persistSave(next);
        return next;
      });
    },
    [showToast]
  );

  // Activate War Cry
  const handleWarCry = useCallback(() => {
    if (warCryActive || warCryCooldown > 0 || gameOver) return;
    playWarCry();
    setWarCryRemaining(WAR_CRY_DURATION);
    setWarCryCooldown(WAR_CRY_COOLDOWN);
    showToast('Боевой клич: слава ×2 и замедление');
    setSave((prev) =>
      pushMentor(prev, pickLine(MENTOR_LINES.warCry), 'rage', 'Боевой клич')
    );
  }, [gameOver, showToast, warCryActive, warCryCooldown]);

  // Restart run after Hero HP reaches 0 (keeps arsenal, artifacts, seals, achievements, best records, chronicle)
  const handleRestartRun = useCallback(() => {
    playClick();
    hasEngagedRef.current = false;
    setHasEngaged(false);
    setOutcome('none');
    setEnemyKilled(false);
    setBossVisualHold(null);
    resetEnemyAttack(false, 1, false);
    strikeCooldownRef.current = 0;
    setShowIntro(true);

    setSave((prev) => {
      const startHp = calcEnemyMaxHp(1);
      const heroMax = calcHeroMaxHp(
        prev.equippedArmor,
        0,
        prev.equippedArtifacts ?? []
      );
      const next = pushMentor(
        {
          ...prev,
          glory: 0,
          runGlory: 0,
          wave: 1,
          enemyHp: startHp,
          enemyMaxHp: startHp,
          heroHp: heroMax,
          heroMaxHp: heroMax,
          streak: 0,
          upgrades: prev.upgrades.moon ? { moon: prev.upgrades.moon } : {},
        },
        'Новый поход начат. Бей по экрану и встречай замахи щитом.',
        'calm',
        'Новый поход'
      );
      persistSave(next);
      return next;
    });
  }, [resetEnemyAttack]);

  // Blood Oath Prestige
  const handleConfirmPrestige = useCallback(() => {
    const gainedSeals = derivedRef.current.sealsPending;
    if (gainedSeals <= 0) return;
    playRankUp();
    setShowPrestigeModal(false);
    hasEngagedRef.current = false;
    setHasEngaged(false);
    setOutcome('none');
    setEnemyKilled(false);
    setBossVisualHold(null);
    resetEnemyAttack(false, 1, false);
    strikeCooldownRef.current = 0;
    setShowIntro(true);

    setSave((prev) => {
      const startHp = calcEnemyMaxHp(1);
      const heroMax = calcHeroMaxHp(
        prev.equippedArmor,
        0,
        prev.equippedArtifacts ?? []
      );
      let next: GameSaveState = {
        ...prev,
        glory: 0,
        runGlory: 0,
        wave: 1,
        enemyHp: startHp,
        enemyMaxHp: startHp,
        heroHp: heroMax,
        heroMaxHp: heroMax,
        streak: 0,
        upgrades: {},
        seals: prev.seals + gainedSeals,
        prestiges: prev.prestiges + 1,
      };
      next = pushMentor(
        next,
        pickLine(MENTOR_LINES.prestige),
        'proud',
        `Клятва крови (+${gainedSeals})`
      );
      const evaluated = evaluateAchievements(next);
      persistSave(evaluated);
      return evaluated;
    });
  }, [evaluateAchievements, resetEnemyAttack]);

  const handleToggleMute = useCallback(() => {
    setSave((prev) => {
      const nextMuted = !prev.muted;
      setMuted(nextMuted);
      if (!nextMuted) {
        startDarkFantasyMusic();
        playClick();
      }
      const next = { ...prev, muted: nextMuted };
      persistSave(next);
      return next;
    });
  }, []);

  const handleChangeSfxVolume = useCallback((val: number) => {
    const clamped = Math.max(0, Math.min(1, val));
    setSfxVolume(clamped);
    setSave((prev) => {
      const next = { ...prev, sfxVolume: clamped };
      persistSave(next);
      return next;
    });
  }, []);

  const handleChangeMusicVolume = useCallback((val: number) => {
    const clamped = Math.max(0, Math.min(1, val));
    setMusicVolume(clamped);
    if (clamped > 0 && !saveRef.current.muted) {
      startDarkFantasyMusic();
    }
    setSave((prev) => {
      const next = { ...prev, musicVolume: clamped };
      persistSave(next);
      return next;
    });
  }, []);

  const handleChangeGraphicsQuality = useCallback((q: GraphicsQuality) => {
    setSave((prev) => {
      const next = { ...prev, graphicsQuality: q };
      persistSave(next);
      return next;
    });
  }, []);

  const handleChangeLanguage = useCallback((lang: LanguageCode) => {
    setSave((prev) => {
      const next = { ...prev, language: lang };
      persistSave(next);
      return next;
    });
  }, []);

  const handleFullReset = useCallback(() => {
    playClick();
    hasEngagedRef.current = false;
    setHasEngaged(false);
    setOutcome('none');
    setEnemyKilled(false);
    setBossVisualHold(null);
    resetEnemyAttack(false, 1, false);
    setBossMusicMode(false);
    setWarCryRemaining(0);
    setWarCryCooldown(0);
    setOfflineGain(null);
    setAdminOpen(false);
    setCodeFeedback(null);
    const fresh = clearSave();
    setMuted(fresh.muted);
    setSfxVolume(fresh.sfxVolume);
    setMusicVolume(fresh.musicVolume);
    setSave(fresh);
    lastRankTitleRef.current = getRankForGlory(0).current.title;
    setShowIntro(true);
  }, [resetEnemyAttack]);

  // Chief Admin handlers
  const handleAdminAddGlory = useCallback(
    (amount: number) => {
      playUpgrade();
      showToast(`Админ: +${formatNumber(amount)} славы`);
      setSave((prev) => {
        const next: GameSaveState = {
          ...prev,
          glory: prev.glory + amount,
          totalGlory: prev.totalGlory + amount,
          runGlory: prev.runGlory + amount,
        };
        persistSave(next);
        return next;
      });
    },
    [showToast]
  );

  const handleAdminHealShields = useCallback(() => {
    playUpgrade();
    showToast('Админ: здоровье героя полностью восстановлено');
    setSave((prev) => {
      const next = { ...prev, heroHp: prev.heroMaxHp };
      persistSave(next);
      return next;
    });
  }, [showToast]);

  const handleAdminJumpToBoss = useCallback(() => {
    playWarCry();
    setEnemyKilled(false);
    setBossVisualHold(null);
    strikeCooldownRef.current = 0.2;
    setSave((prev) => {
      const curCh = getChapterForWave(prev.wave);
      const targetWave = curCh.isBoss
        ? prev.wave + 5
        : Math.floor((prev.wave - 1) / 5) * 5 + 5;
      const targetCh = getChapterForWave(targetWave);
      resetEnemyAttack(true, targetCh.chapterNumber, false);
      const hp = calcEnemyMaxHp(targetWave, getTotalUpgradeLevels(prev.upgrades));
      showToast(`Админ: босс ${targetCh.bossName} (ур. ${targetWave})`);
      const next = pushMentor(
        {
          ...prev,
          wave: targetWave,
          bestWave: Math.max(prev.bestWave, targetWave),
          enemyMaxHp: hp,
          enemyHp: hp,
          heroHp: prev.heroMaxHp,
        },
        `${targetCh.bossName} у обрыва. Готовь удар и блок.`,
        'boss',
        `Админ · уровень ${targetWave}`
      );
      persistSave(next);
      return next;
    });
  }, [resetEnemyAttack, showToast]);

  const handleAdminNextLevel = useCallback(() => {
    playClick();
    setEnemyKilled(false);
    setBossVisualHold(null);
    setSave((prev) => {
      const nextWave = prev.wave + 1;
      const nextCh = getChapterForWave(nextWave);
      resetEnemyAttack(nextCh.isBoss, nextCh.chapterNumber, false);
      const hp = calcEnemyMaxHp(nextWave, getTotalUpgradeLevels(prev.upgrades));
      const next = {
        ...prev,
        wave: nextWave,
        bestWave: Math.max(prev.bestWave, nextWave),
        enemyMaxHp: hp,
        enemyHp: hp,
      };
      const evaluated = evaluateAchievements(next);
      persistSave(evaluated);
      return evaluated;
    });
  }, [evaluateAchievements, resetEnemyAttack]);

  const handleAdminKillBoss = useCallback(() => {
    const curSave = saveRef.current;
    const curCh = getChapterForWave(curSave.wave);
    if (!curCh.isBoss) return;
    playRankUp();
    holdBossVisual(curCh.bossName, curCh.chapter, curCh.chapterNumber);
    const nextCh = getChapterForWave(curSave.wave + 1);
    resetEnemyAttack(nextCh.isBoss, nextCh.chapterNumber, false);
    setEnemyKilled(true);
    setOutcome('sparta');
    setOutcomeSeq((s) => s + 1);
    setSpartaBannerKey((k) => k + 1);

    const bonus = Math.round(
      derivedRef.current.clickGlory * (12 + curCh.chapterNumber * 3)
    );
    setSave((prev) => {
      const nextWave = prev.wave + 1;
      const hp = calcEnemyMaxHp(nextWave, getTotalUpgradeLevels(prev.upgrades));
      let next: GameSaveState = {
        ...prev,
        wave: nextWave,
        bestWave: Math.max(prev.bestWave, nextWave),
        enemyMaxHp: hp,
        enemyHp: hp,
        glory: prev.glory + bonus,
        totalGlory: prev.totalGlory + bonus,
        runGlory: prev.runGlory + bonus,
        bossesDefeated: (prev.bossesDefeated ?? 0) + 1,
        deathStreak: 0,
        heroHp: prev.heroMaxHp,
      };
      showToast(`Босс повержен: ${curCh.bossName}`);
      next = pushMentor(
        next,
        `Админ-удар: ${curCh.bossName} сброшен в бездну.`,
        'proud',
        'Главный админ'
      );
      const evaluated = evaluateAchievements(next);
      persistSave(evaluated);
      return evaluated;
    });
  }, [evaluateAchievements, holdBossVisual, resetEnemyAttack, showToast]);

  const handleAdminAddSeal = useCallback(() => {
    playRankUp();
    showToast('Админ: +1 печать вечности');
    setSave((prev) => {
      const next = { ...prev, seals: prev.seals + 1 };
      persistSave(next);
      return next;
    });
  }, [showToast]);

  const handleAdminUnlockAllAchievements = useCallback(() => {
    playRankUp();
    showToast('Админ: открыты все достижения');
    setSave((prev) => {
      const next = {
        ...prev,
        achievements: ACHIEVEMENTS.map((a) => a.id),
      };
      persistSave(next);
      return next;
    });
  }, [showToast]);

  const handleAdminToggleGodMode = useCallback(() => {
    playClick();
    setSave((prev) => {
      const nextVal = !prev.godMode;
      showToast(`Бессмертие: ${nextVal ? 'включено' : 'выключено'}`);
      const next = { ...prev, godMode: nextVal };
      persistSave(next);
      return next;
    });
  }, [showToast]);

  const handleAdminToggleAdminSlow = useCallback(() => {
    playClick();
    setSave((prev) => {
      const nextVal = !prev.adminSlow;
      showToast(`Замедление полосы: ${nextVal ? 'включено' : 'выключено'}`);
      const next = { ...prev, adminSlow: nextVal };
      persistSave(next);
      return next;
    });
  }, [showToast]);

  // Secret Promo Codes handler
  const handleRedeemCode = useCallback(
    (rawCode: string): boolean => {
      const code = rawCode.trim().toLowerCase().replace(/\s+/g, ' ');
      const cur = saveRef.current;
      const redeemed = new Set(cur.redeemedCodes ?? []);

      if (code === 'spartak') {
        if (cur.adminUnlocked) {
          setAdminOpen(true);
          setCodeFeedback({
            text: 'Админ-панель уже открыта и показана ниже.',
            tone: 'ok',
          });
          playClick();
          return true;
        }
        playRankUp();
        setAdminOpen(true);
        setCodeFeedback({
          text: 'Код принят: открыт доступ к панели Главного админа.',
          tone: 'ok',
        });
        showToast('Доступ открыт: Главный админ');
        setSave((prev) => {
          const next = pushMentor(
            {
              ...prev,
              adminUnlocked: true,
              redeemedCodes: Array.from(new Set([...(prev.redeemedCodes ?? []), 'spartak'])),
            },
            'Трон ущелья признал тебя. Панель Главного админа открыта.',
            'proud',
            'Секретный код'
          );
          persistSave(next);
          return next;
        });
        return true;
      }

      if (code === 'bonus20k') {
        if (redeemed.has('bonus20k')) {
          playClick();
          setCodeFeedback({
            text: 'Код bonus20k уже был активирован ранее.',
            tone: 'error',
          });
          return false;
        }
        playRankUp();
        addPop('+20 000', 'sparta');
        setCodeFeedback({
          text: 'Код принят: начислено +20 000 славы.',
          tone: 'ok',
        });
        showToast('Бонус: +20 000 славы');
        setSave((prev) => {
          const next = pushMentor(
            {
              ...prev,
              glory: prev.glory + 20000,
              totalGlory: prev.totalGlory + 20000,
              runGlory: prev.runGlory + 20000,
              redeemedCodes: [...(prev.redeemedCodes ?? []), 'bonus20k'],
            },
            'Щедрый дар принят. Пусти +20 000 славы на сталь и строй.',
            'proud',
            'Код bonus20k'
          );
          persistSave(next);
          return next;
        });
        return true;
      }

      if (code === 'this is sparta') {
        if (redeemed.has('this is sparta') || cur.achievements.includes('secret_sparta')) {
          playClick();
          setCodeFeedback({
            text: 'Особая ачивка THIS IS SPARTA уже открыта.',
            tone: 'ok',
          });
          return false;
        }
        playThisIsSparta();
        setSpartaBannerKey((k) => k + 1);
        setFireworksTitle('THIS IS SPARTA');
        setFireworksKey((k) => k + 1);
        setOutcome('sparta');
        setOutcomeSeq((s) => s + 1);
        addPop('THIS IS SPARTA!', 'sparta');
        setCodeFeedback({
          text: 'Поздравляем! Вы получили достижение «THIS IS SPARTA».',
          tone: 'ok',
        });
        showToast('Поздравляем! Вы получили достижение: THIS IS SPARTA');
        setSave((prev) => {
          const nextAch = prev.achievements.includes('secret_sparta')
            ? prev.achievements
            : [...prev.achievements, 'secret_sparta'];
          const next = pushMentor(
            {
              ...prev,
              achievements: nextAch,
              redeemedCodes: [...(prev.redeemedCodes ?? []), 'this is sparta'],
            },
            'Поздравляем! Этот клич эхом разносится по векам. Особое достижение закреплено в главном меню.',
            'rage',
            'THIS IS SPARTA'
          );
          persistSave(next);
          return next;
        });
        return true;
      }

      if (code === 'trolling') {
        if (redeemed.has('trolling')) {
          playClick();
          setCodeFeedback({
            text: 'Подарок с подвохом уже сработал. Второй раз ущелье не обманешь.',
            tone: 'error',
          });
          return false;
        }
        const loss = Math.floor(cur.glory * 0.25);
        playMissFall();
        setTrollBannerKey((k) => k + 1);
        setBloodFlashKey((k) => k + 1);
        addPop('минус 25% славы^_^', 'miss');
        setCodeFeedback({
          text:
            loss > 0
              ? `минус 25% славы^_^ (−${formatNumber(loss)})`
              : 'минус 25% славы^_^ (но у тебя пока 0 славы)',
          tone: 'troll',
        });
        showToast('минус 25% славы^_^');
        setSave((prev) => {
          const penalty = Math.floor(prev.glory * 0.25);
          const next = pushMentor(
            {
              ...prev,
              glory: Math.max(0, prev.glory - penalty),
              redeemedCodes: [...(prev.redeemedCodes ?? []), 'trolling'],
            },
            penalty > 0
              ? `минус 25% славы^_^ За доверчивость ущелье забрало −${formatNumber(penalty)}.`
              : 'минус 25% славы^_^ Попался на шутку — благо красть пока нечего.',
            'rebuke',
            'Троллинг'
          );
          persistSave(next);
          return next;
        });
        return true;
      }

      if (code === 'op fire sword') {
        if (cur.ownedWeapons.includes('op_fire_sword')) {
          playClick();
          setSave((prev) => {
            const next = { ...prev, equippedWeapon: 'op_fire_sword' };
            persistSave(next);
            return next;
          });
          setCodeFeedback({
            text: 'Огненный меч (OP) уже открыт и экипирован!',
            tone: 'ok',
          });
          showToast('Экипировано: Огненный меч (OP)');
          return true;
        }
        playThisIsSparta();
        setFireworksTitle('OP FIRE SWORD');
        setFireworksKey((k) => k + 1);
        addPop('OP FIRE SWORD!', 'sparta');
        setCodeFeedback({
          text: 'Секретный код принят! Получен Огненный меч (OP): +999 урон, ×6.5 крит, +25% шанс крита.',
          tone: 'ok',
        });
        showToast('Секретное оружие: Огненный меч (OP)!');
        setSave((prev) => {
          const next = pushMentor(
            {
              ...prev,
              ownedWeapons: Array.from(new Set([...prev.ownedWeapons, 'op_fire_sword'])),
              equippedWeapon: 'op_fire_sword',
              redeemedCodes: Array.from(new Set([...(prev.redeemedCodes ?? []), 'op fire sword'])),
            },
            'Древнее пламя вспыхнуло в твоей руке. Огненный меч (OP) экипирован!',
            'rage',
            'OP FIRE SWORD'
          );
          persistSave(next);
          return next;
        });
        return true;
      }

      if (code === 'op void suit') {
        const vitality = cur.upgrades.vitality ?? 0;
        const nextMaxHp = calcHeroMaxHp('op_void_suit', vitality, cur.equippedArtifacts ?? []);
        if (cur.ownedArmors.includes('op_void_suit')) {
          playClick();
          setSave((prev) => {
            const next = {
              ...prev,
              equippedArmor: 'op_void_suit',
              heroMaxHp: nextMaxHp,
              heroHp: nextMaxHp,
            };
            persistSave(next);
            return next;
          });
          setCodeFeedback({
            text: 'Костюм Бездны (OP) уже открыт и надет!',
            tone: 'ok',
          });
          showToast('Надет: Костюм Бездны (OP)');
          return true;
        }
        playRankUp();
        setFireworksTitle('OP VOID SUIT');
        setFireworksKey((k) => k + 1);
        addPop('OP VOID SUIT!', 'parry');
        setCodeFeedback({
          text: 'Секретный код принят! Получен Костюм Бездны (OP): +250 броня и +1500 HP.',
          tone: 'ok',
        });
        showToast('Секретный доспех: Костюм Бездны (OP)!');
        setSave((prev) => {
          const next = pushMentor(
            {
              ...prev,
              ownedArmors: Array.from(new Set([...prev.ownedArmors, 'op_void_suit'])),
              equippedArmor: 'op_void_suit',
              heroMaxHp: nextMaxHp,
              heroHp: nextMaxHp,
              redeemedCodes: Array.from(new Set([...(prev.redeemedCodes ?? []), 'op void suit'])),
            },
            'Тьма ущелья укрыла тебя стальной броней. Костюм Бездны (OP) надет!',
            'proud',
            'OP VOID SUIT'
          );
          persistSave(next);
          return next;
        });
        return true;
      }

      playClick();
      setCodeFeedback({
        text: 'Неверный код. Проверь написание и попробуй снова.',
        tone: 'error',
      });
      return false;
    },
    [addPop, showToast]
  );

  const handleNavigate = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleFireworksDone = useCallback(() => {
    setFireworksKey(0);
  }, []);

  const lang = save.language ?? 'ru';
  const currentEnemy = getEnemyForWave(save.wave);
  const displayIsBoss = Boolean(bossVisualHold) || derived.isBoss;
  const displayBossName = bossVisualHold
    ? bossVisualHold.bossName
    : derived.chapterInfo.bossName;
  const displayChapter = bossVisualHold
    ? bossVisualHold.chapter
    : derived.chapterInfo.chapter;
  const displayChapterNumber = bossVisualHold
    ? bossVisualHold.chapterNumber
    : derived.chapterInfo.chapterNumber;
  const localizedChapterInfo = localizeChapter(
    lang,
    displayChapter.id,
    displayChapter.name,
    displayBossName
  );
  const localizedEnemy = localizeEnemy(
    lang,
    currentEnemy.id,
    currentEnemy.name,
    derived.enemyStats.trait
  );
  const localizedWeapon = localizeWeapon(
    lang,
    derived.weapon.id,
    derived.weapon.name,
    derived.weapon.description
  );
  const localizedArmor = localizeArmor(
    lang,
    derived.armor.id,
    derived.armor.name,
    derived.armor.description
  );
  const localizedArtifactNames = (save.equippedArtifacts ?? [])
    .slice(0, 3)
    .map((id) => {
      const art = getArtifactById(id);
      if (!art) return null;
      return localizeArtifact(lang, art.id, art.name, art.effectLabel, art.description).name;
    })
    .filter((n): n is string => Boolean(n));
  const localizedChapterObj = {
    ...displayChapter,
    name: localizedChapterInfo.name,
    bossName: localizedChapterInfo.boss,
  };
  const enemyDisplayName = derived.isBoss ? localizedChapterInfo.boss : localizedEnemy.name;
  const enemyDisplayTrait = derived.isBoss
    ? `${strings.finalBossBadge} ${displayChapterNumber}`
    : localizedEnemy.trait;
  const hasSecretSparta = save.achievements.includes('secret_sparta');
  const enemyAttackRatio =
    bossAttack.duration > 0
      ? Math.max(0, Math.min(1, bossAttack.timer / bossAttack.duration))
      : 0;
  const enemyChargeRatio =
    bossAttack.phase === 'idle' && bossAttack.cooldownMax > 0
      ? Math.max(0, Math.min(1, 1 - bossAttack.cooldown / bossAttack.cooldownMax))
      : 0;
  const lowHpRim = save.heroMaxHp > 0 && save.heroHp / save.heroMaxHp <= 0.3 && !gameOver;

  return (
    <div className="relative min-h-screen overflow-x-clip bg-obsidian text-parchment">
      <Header
        strings={strings}
        onNavigate={handleNavigate}
        warCryActive={warCryActive}
        warCryCooldown={warCryCooldown}
        warCryRemaining={warCryRemaining}
        onWarCry={handleWarCry}
      />

      <main id="arena" className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 sm:py-8">
        {/* Magnetic Spartan Main Menu Banner + Glory Strip */}
        <div className="pixel-panel relative mb-6 overflow-hidden bg-basalt">
          <img
            src="./assets/aistudio/1798404238860_73eba68c.jpg"
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute right-0 top-0 h-full w-64 object-cover object-top opacity-25 mix-blend-lighten sm:w-80"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, #181110 0%, #181110 52%, rgba(24,17,16,0.68) 78%, rgba(24,17,16,0.4) 100%)',
            }}
          />

          <div className="relative flex flex-wrap items-end justify-between gap-4 px-5 py-5">
            <div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-ash">
                <span className="text-moon">{strings.regionName} · {rankInfo.current.title}</span>
                {hasSecretSparta && (
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      handleNavigate('achievements');
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 border border-bronze/80 bg-obsidian/80 px-2 py-0.5 font-display text-[11px] font-bold tracking-wider text-bronze-light hover:bg-stone-hover"
                  >
                    <Trophy className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>THIS IS SPARTA</span>
                  </button>
                )}
              </div>
              <div className="mt-1 flex flex-wrap items-baseline gap-3">
                <h1 className="font-mono text-4xl font-bold tracking-tight tabular-nums text-parchment sm:text-5xl">
                  {formatNumber(save.glory)}
                </h1>
                <span className="font-display text-xl font-bold tracking-wide text-bronze-light">
                  {strings.glory}
                </span>
                {!hasEngaged && !gameOver && (
                  <button
                    type="button"
                    onClick={handleStrike}
                    className="pixel-btn ml-1 cursor-pointer bg-crimson px-4 py-1.5 font-display text-sm font-bold tracking-wide text-parchment hover:bg-crimson-bright"
                  >
                    {strings.toBattle}
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-xs sm:text-sm">
              <div>
                <p className="font-mono text-lg font-bold tabular-nums text-bronze-light">
                  {derived.heroDamage}
                </p>
                <p className="text-ash">{strings.damage}</p>
              </div>
              <div>
                <p className="font-mono text-lg font-bold tabular-nums text-moon">
                  {derived.heroArmor}
                </p>
                <p className="text-ash">{strings.armor}</p>
              </div>
              <div>
                <p className="font-mono text-lg font-bold tabular-nums text-parchment">
                  +{formatNumber(derived.gloryPerSec)}/с
                </p>
                <p className="text-ash">{strings.army}</p>
              </div>
              <div>
                <p className="font-mono text-lg font-bold tabular-nums text-parchment">
                  ×{derived.globalMult.toFixed(2)}
                </p>
                <p className="text-ash">{strings.multiplier}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  handleNavigate('achievements');
                }}
                className="pixel-btn inline-flex cursor-pointer items-center gap-2 bg-stone px-3.5 py-2 text-left hover:bg-stone-hover"
              >
                <Trophy className="h-4 w-4 shrink-0 text-bronze-light" aria-hidden="true" />
                <div>
                  <p className="font-mono text-sm font-bold leading-none tabular-nums text-bronze-light">
                    {save.achievements.length} / {ACHIEVEMENTS.length}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-none text-parchment">
                    {strings.achievements}
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Offline earnings return strip */}
        {offlineGain !== null && (
          <div className="pixel-panel mb-6 flex flex-wrap items-center justify-between gap-4 bg-stone px-4 py-3 text-sm">
            <p className="text-parchment">
              {strings.offlineText}{' '}
              <span className="font-mono font-bold tabular-nums text-bronze-light">
                +{formatNumber(offlineGain)}
              </span>{' '}
              {strings.gloryWord}.
            </p>
            <button
              type="button"
              onClick={() => {
                playClick();
                setOfflineGain(null);
              }}
              className="pixel-btn cursor-pointer bg-crimson px-3.5 py-1.5 text-xs font-bold text-parchment whitespace-nowrap"
            >
              {strings.accept}
            </button>
          </div>
        )}

        {/* Core 2-column game layout: Arena + Mentor on left, Upgrades on right */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-3.5 sm:gap-5 lg:col-span-8">
            <PixelArenaCanvas
              outcome={outcome}
              outcomeSeq={outcomeSeq}
              enemyKilled={enemyKilled}
              enemyArchetype={currentEnemy.id}
              enemyName={localizedEnemy.name}
              isBoss={displayIsBoss}
              bossName={localizedChapterInfo.boss}
              bossEnraged={derived.bossEnraged}
              bossAttackPhase={bossAttack.phase}
              chapter={localizedChapterObj}
              chapterNumber={displayChapterNumber}
              stageInChapter={derived.chapterInfo.stageInChapter}
              hopliteCount={derived.hopliteCount}
              moonLevel={derived.moonLevel}
              eclipseLevel={derived.eclipseLevel}
              warCryActive={warCryActive}
              wave={save.wave}
              enemyHp={save.enemyHp}
              enemyMaxHp={save.enemyMaxHp}
              popTexts={popTexts}
              spartaBannerKey={spartaBannerKey}
              runnerProgress={0}
              equippedWeapon={save.equippedWeapon}
              equippedArmor={save.equippedArmor}
              graphicsQuality={save.graphicsQuality ?? 'high'}
              strings={strings}
              gameOver={gameOver}
              onStrike={handleStrike}
              onBlock={handleBlock}
            />

            <RageTimingBar
              strings={strings}
              heroHp={save.heroHp}
              heroMaxHp={save.heroMaxHp}
              heroDamage={derived.heroDamage}
              critDamage={derived.critDamage}
              critChance={derived.critChance}
              lastFeedback={outcome}
              streak={save.streak}
              warCryActive={warCryActive}
              gameOver={gameOver}
              paused={paused}
              pauseReason={pauseReason}
              isBoss={derived.isBoss}
              enemyAttackPhase={bossAttack.phase}
              enemyAttackRatio={enemyAttackRatio}
              enemyChargeRatio={enemyChargeRatio}
              onTogglePause={handleTogglePause}
              onBlock={handleBlock}
              onStrike={handleStrike}
            />

            <EnemyStatsCard
              strings={strings}
              enemyStats={derived.enemyStats}
              enemyDisplayName={enemyDisplayName}
              enemyDisplayTrait={enemyDisplayTrait}
              enemyHp={save.enemyHp}
              enemyMaxHp={save.enemyMaxHp}
              weaponName={localizedWeapon.name}
              armorName={localizedArmor.name}
              artifactNames={localizedArtifactNames}
              heroDamage={derived.heroDamage}
              heroArmor={derived.heroArmor}
              critChance={derived.critChance}
              netDamageTaken={derived.netDamageTaken}
            />

            <MentorCard
              strings={strings}
              language={lang}
              mentorText={save.mentorText}
              mentorMood={save.mentorMood}
              currentRank={rankInfo.current}
              nextRank={rankInfo.next}
              rankProgress={rankInfo.progress}
              rankIndex={rankInfo.rankIndex}
              totalRanks={rankInfo.totalRanks}
              totalGlory={save.totalGlory}
              seals={save.seals}
              adminUnlocked={save.adminUnlocked}
              adminOpen={save.adminUnlocked && adminOpen}
              onToggleAdmin={() => setAdminOpen((o) => !o)}
            />

            <PromoCodeBar
              strings={strings}
              onRedeemCode={handleRedeemCode}
              feedback={codeFeedback}
            />

            {save.adminUnlocked && adminOpen && (
              <AdminPanel
                strings={strings}
                godMode={save.godMode}
                adminSlow={save.adminSlow}
                isBoss={derived.isBoss}
                onAddGlory={handleAdminAddGlory}
                onHealShields={handleAdminHealShields}
                onJumpToBoss={handleAdminJumpToBoss}
                onNextLevel={handleAdminNextLevel}
                onKillBoss={handleAdminKillBoss}
                onAddSeal={handleAdminAddSeal}
                onUnlockAllAchievements={handleAdminUnlockAllAchievements}
                onToggleGodMode={handleAdminToggleGodMode}
                onToggleAdminSlow={handleAdminToggleAdminSlow}
                onClose={() => setAdminOpen(false)}
              />
            )}
          </div>

          <div className="lg:col-span-4 lg:sticky lg:top-[72px]">
            <UpgradesPanel
              strings={strings}
              language={lang}
              activeTab={activeTab}
              onChangeTab={setActiveTab}
              glory={save.glory}
              upgradeLevels={save.upgrades}
              ownedWeapons={save.ownedWeapons}
              equippedWeapon={save.equippedWeapon}
              ownedArmors={save.ownedArmors}
              equippedArmor={save.equippedArmor}
              ownedArtifacts={save.ownedArtifacts ?? []}
              equippedArtifacts={save.equippedArtifacts ?? []}
              onBuyOrEquipWeapon={handleBuyOrEquipWeapon}
              onBuyOrEquipArmor={handleBuyOrEquipArmor}
              onBuyOrToggleArtifact={handleBuyOrToggleArtifact}
              onBuy={handleBuy}
              sealsPending={derived.sealsPending}
              sealsTotal={save.seals}
              prestigeThreshold={PRESTIGE_BASE_THRESHOLD}
              onRequestPrestige={() => setShowPrestigeModal(true)}
              onShopHoverChange={handleShopHoverChange}
            />
          </div>
        </div>

        {/* Chronicle, Achievements, Settings, Stats & Footer */}
        <BottomSections
          strings={strings}
          chronicle={save.chronicle}
          unlockedAchievements={save.achievements}
          muted={save.muted}
          sfxVolume={save.sfxVolume ?? 0.85}
          musicVolume={save.musicVolume ?? 0.5}
          graphicsQuality={save.graphicsQuality ?? 'high'}
          language={save.language ?? 'ru'}
          onToggleMute={handleToggleMute}
          onChangeSfxVolume={handleChangeSfxVolume}
          onChangeMusicVolume={handleChangeMusicVolume}
          onChangeGraphicsQuality={handleChangeGraphicsQuality}
          onChangeLanguage={handleChangeLanguage}
          onConfirmReset={handleFullReset}
          totalHits={save.totalHits}
          perfectHits={save.perfectHits}
          totalMisses={save.totalMisses}
          bossesDefeated={save.bossesDefeated ?? 0}
          bossParries={save.bossParries ?? 0}
          bestWave={save.bestWave}
          bestStreak={save.bestStreak}
          prestiges={save.prestiges}
        />
      </main>

      {/* Faint low-HP danger rim */}
      {lowHpRim && (
        <div
          className="pointer-events-none fixed inset-0 z-30"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(0,0,0,0) 58%, rgba(140, 18, 14, 0.28) 100%)',
          }}
        />
      )}

      {/* Crimson blood splash vignette on taking damage */}
      {bloodFlashKey > 0 && (
        <div
          key={`blood-${bloodFlashKey}`}
          className="blood-vignette-splash pointer-events-none fixed inset-0 z-40"
        />
      )}

      {/* Festive pixel fireworks for special achievements */}
      <FireworksOverlay
        activeKey={fireworksKey}
        title={fireworksTitle}
        congratsTitle={strings.congratsTitle}
        congratsSubtitle={strings.congratsSubtitle}
        onDone={handleFireworksDone}
      />

      {/* Short hero return cutscene on game start / restart */}
      <IntroCutscene
        active={showIntro}
        eyebrow="SPARTA.FUN · BETA"
        title={strings.introTitle}
        subtitle={strings.introSubtitle}
        skipLabel={strings.introSkip}
        onComplete={() => setShowIntro(false)}
      />

      {/* Playful trolling popup */}
      {trollBannerKey > 0 && (
        <div
          key={`troll-${trollBannerKey}`}
          className="troll-banner-pop pointer-events-none fixed left-1/2 top-28 z-50 -translate-x-1/2"
        >
          <div className="pixel-panel border-crimson-bright bg-basalt px-6 py-3 font-display text-lg font-bold tracking-wide text-crimson-bright whitespace-nowrap sm:text-xl">
            минус 25% славы^_^
          </div>
        </div>
      )}

      {/* Achievement / Boss / War Cry toast pinned near top-center below sticky header */}
      {toastText && (
        <div
          role="status"
          className="pixel-panel fixed top-20 left-1/2 z-50 -translate-x-1/2 border-bronze/80 bg-basalt px-5 py-2.5 font-display text-sm font-bold tracking-wide text-bronze-light whitespace-nowrap"
        >
          {toastText}
        </div>
      )}

      {/* Game Over Overlay (Hero HP reached 0) */}
      {gameOver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="pixel-panel w-full max-w-md bg-stone p-6 text-center">
            <p className="text-xs font-medium text-crimson-bright">
              {strings.gameOverSub}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-wide text-parchment">
              {strings.gameOverTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ash">
              «{localizeMentorText(lang, save.mentorText, save.mentorMood)}»
            </p>

            <div className="my-6 grid grid-cols-3 gap-3 border-y border-edge py-4 text-xs">
              <div>
                <p className="font-mono text-xl font-bold tabular-nums text-parchment">
                  {save.wave}
                </p>
                <p className="text-ash">{strings.waveStat}</p>
              </div>
              <div>
                <p className="font-mono text-xl font-bold tabular-nums text-bronze-light">
                  {save.perfectHits}
                </p>
                <p className="text-ash">{strings.perfectStat}</p>
              </div>
              <div>
                <p className="font-mono text-xl font-bold tabular-nums text-parchment">
                  ×{save.bestStreak}
                </p>
                <p className="text-ash">{strings.streak}</p>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleRestartRun}
                className="pixel-btn w-full cursor-pointer bg-crimson px-5 py-3 font-display text-base font-bold tracking-wide text-parchment"
              >
                {strings.restartBtn}
              </button>
              {derived.sealsPending > 0 && (
                <button
                  type="button"
                  onClick={handleConfirmPrestige}
                  className="pixel-btn w-full cursor-pointer bg-bronze px-5 py-2.5 font-display text-sm font-bold tracking-wide text-[#120B06]"
                >
                  {strings.prestigeTitle} (+{derived.sealsPending})
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Blood Oath Prestige confirmation modal */}
      {showPrestigeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="pixel-panel w-full max-w-md bg-stone p-6">
            <h2 className="font-display text-2xl font-bold tracking-wide text-parchment">
              {strings.prestigeTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ash">
              {strings.prestigeModalDesc}{' '}
              <span className="font-mono font-bold tabular-nums text-bronze-light">
                (+{derived.sealsPending})
              </span>
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setShowPrestigeModal(false);
                }}
                className="pixel-btn cursor-pointer bg-basalt px-4 py-2 text-sm font-medium text-parchment"
              >
                {strings.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmPrestige}
                className="pixel-btn cursor-pointer bg-crimson px-5 py-2 font-display text-sm font-bold tracking-wide text-parchment"
              >
                {strings.prestigeBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
