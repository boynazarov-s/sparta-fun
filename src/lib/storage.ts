import { GraphicsQuality, LanguageCode } from './i18n';

export type MentorMood = 'calm' | 'rage' | 'proud' | 'rebuke' | 'danger' | 'boss';

export interface ChronicleEntry {
  id: number;
  text: string;
  tag: string;
  timestamp: number;
}

export interface GameSaveState {
  glory: number;
  totalGlory: number;
  runGlory: number;
  wave: number;
  bestWave: number;
  enemyHp: number;
  enemyMaxHp: number;
  lives: number;
  maxLives: number;
  heroHp: number;
  heroMaxHp: number;
  ownedWeapons: string[];
  equippedWeapon: string;
  ownedArmors: string[];
  equippedArmor: string;
  ownedArtifacts: string[];
  equippedArtifacts: string[];
  streak: number;
  bestStreak: number;
  perfectHits: number;
  totalHits: number;
  totalMisses: number;
  bossesDefeated: number;
  bossParries: number;
  deathStreak: number;
  godMode: boolean;
  adminSlow: boolean;
  adminUnlocked: boolean;
  redeemedCodes: string[];
  upgrades: Record<string, number>;
  seals: number;
  prestiges: number;
  achievements: string[];
  chronicle: ChronicleEntry[];
  mentorText: string;
  mentorMood: MentorMood;
  muted: boolean;
  sfxVolume: number; // 0..1
  musicVolume: number; // 0..1
  graphicsQuality: GraphicsQuality;
  language: LanguageCode;
  lastSavedAt: number;
}

const STORAGE_KEY = 'sparta_fun_32bit_v1';

export const DEFAULT_SAVE: GameSaveState = {
  glory: 0,
  totalGlory: 0,
  runGlory: 0,
  wave: 1,
  bestWave: 1,
  enemyHp: 18,
  enemyMaxHp: 18,
  lives: 3,
  maxLives: 3,
  heroHp: 100,
  heroMaxHp: 100,
  ownedWeapons: ['wooden_sword'],
  equippedWeapon: 'wooden_sword',
  ownedArmors: ['leather'],
  equippedArmor: 'leather',
  ownedArtifacts: [],
  equippedArtifacts: [],
  streak: 0,
  bestStreak: 0,
  perfectHits: 0,
  totalHits: 0,
  totalMisses: 0,
  bossesDefeated: 0,
  bossParries: 0,
  deathStreak: 0,
  godMode: false,
  adminSlow: false,
  adminUnlocked: false,
  redeemedCodes: [],
  upgrades: {},
  seals: 0,
  prestiges: 0,
  achievements: [],
  chronicle: [
    {
      id: 1,
      text: 'Держи край скалы. Бей по экрану и встречай удары врагов щитом.',
      tag: 'Начало',
      timestamp: Date.now(),
    },
  ],
  mentorText: 'Держи край скалы. Бей по экрану и встречай удары врагов щитом.',
  mentorMood: 'calm',
  muted: false,
  sfxVolume: 0.85,
  musicVolume: 0.5,
  graphicsQuality: 'high',
  language: 'ru',
  lastSavedAt: Date.now(),
};

const LEGACY_WEAPON_MAP: Record<string, string> = {
  xiphos: 'wooden_sword',
  dory: 'stone_sword',
  kopis: 'iron_sword',
  axe: 'steel_sword',
  leonidas_blade: 'silver_sword',
};

function migrateWeaponId(id: string): string {
  return LEGACY_WEAPON_MAP[id] ?? id;
}

export function loadSave(): GameSaveState {
  if (typeof window === 'undefined') return { ...DEFAULT_SAVE };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SAVE, lastSavedAt: Date.now() };
    const parsed = JSON.parse(raw) as Partial<GameSaveState>;
    return {
      ...DEFAULT_SAVE,
      ...parsed,
      upgrades: parsed.upgrades && typeof parsed.upgrades === 'object' ? parsed.upgrades : {},
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
      redeemedCodes: Array.isArray(parsed.redeemedCodes) ? parsed.redeemedCodes : [],
      adminUnlocked: Boolean(parsed.adminUnlocked),
      ownedWeapons:
        Array.isArray(parsed.ownedWeapons) && parsed.ownedWeapons.length > 0
          ? Array.from(new Set(parsed.ownedWeapons.map(migrateWeaponId)))
          : ['wooden_sword'],
      equippedWeapon:
        typeof parsed.equippedWeapon === 'string'
          ? migrateWeaponId(parsed.equippedWeapon)
          : 'wooden_sword',
      sfxVolume:
        typeof parsed.sfxVolume === 'number'
          ? Math.max(0, Math.min(1, parsed.sfxVolume))
          : 0.85,
      musicVolume:
        typeof parsed.musicVolume === 'number'
          ? Math.max(0, Math.min(1, parsed.musicVolume))
          : 0.5,
      graphicsQuality:
        parsed.graphicsQuality === 'low' ||
        parsed.graphicsQuality === 'medium' ||
        parsed.graphicsQuality === 'high' ||
        parsed.graphicsQuality === 'ultra'
          ? parsed.graphicsQuality
          : 'high',
      language:
        parsed.language === 'ru' ||
        parsed.language === 'en' ||
        parsed.language === 'uz' ||
        parsed.language === 'es' ||
        parsed.language === 'de' ||
        parsed.language === 'fr' ||
        parsed.language === 'tr'
          ? parsed.language
          : 'ru',
      ownedArmors:
        Array.isArray(parsed.ownedArmors) && parsed.ownedArmors.length > 0
          ? parsed.ownedArmors
          : ['leather'],
      equippedArmor:
        typeof parsed.equippedArmor === 'string' ? parsed.equippedArmor : 'leather',
      ownedArtifacts: Array.isArray(parsed.ownedArtifacts) ? parsed.ownedArtifacts : [],
      equippedArtifacts: Array.isArray(parsed.equippedArtifacts)
        ? parsed.equippedArtifacts.slice(0, 3)
        : [],
      heroMaxHp:
        typeof parsed.heroMaxHp === 'number' && parsed.heroMaxHp >= 50
          ? parsed.heroMaxHp
          : 100,
      heroHp:
        typeof parsed.heroHp === 'number'
          ? Math.max(0, parsed.heroHp)
          : 100,
      enemyMaxHp:
        typeof parsed.enemyMaxHp === 'number' && parsed.enemyMaxHp >= 12
          ? parsed.enemyMaxHp
          : 18,
      enemyHp:
        typeof parsed.enemyHp === 'number' && parsed.enemyMaxHp && parsed.enemyMaxHp >= 12
          ? Math.max(1, parsed.enemyHp)
          : 18,
      chronicle:
        Array.isArray(parsed.chronicle) && parsed.chronicle.length > 0
          ? parsed.chronicle.slice(0, 30)
          : DEFAULT_SAVE.chronicle,
    };
  } catch {
    return { ...DEFAULT_SAVE, lastSavedAt: Date.now() };
  }
}

export function persistSave(state: GameSaveState): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: GameSaveState = {
      ...state,
      lastSavedAt: Date.now(),
      chronicle: state.chronicle.slice(0, 30),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors in restricted browsing contexts.
  }
}

export function clearSave(): GameSaveState {
  const fresh: GameSaveState = {
    ...DEFAULT_SAVE,
    upgrades: {},
    achievements: [],
    redeemedCodes: [],
    adminUnlocked: false,
    ownedWeapons: ['wooden_sword'],
    equippedWeapon: 'wooden_sword',
    ownedArmors: ['leather'],
    equippedArmor: 'leather',
    ownedArtifacts: [],
    equippedArtifacts: [],
    sfxVolume: 0.85,
    musicVolume: 0.5,
    graphicsQuality: 'high',
    language: 'ru',
    heroHp: 100,
    heroMaxHp: 100,
    enemyHp: 18,
    enemyMaxHp: 18,
    chronicle: [
      {
        id: Date.now(),
        text: 'Держи край скалы. Бей по экрану и встречай удары врагов щитом.',
        tag: 'Начало',
        timestamp: Date.now(),
      },
    ],
    lastSavedAt: Date.now(),
  };
  persistSave(fresh);
  return fresh;
}
