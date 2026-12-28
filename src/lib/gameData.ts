export type UpgradeTab = 'arsenal' | 'gear' | 'army' | 'rites';

export interface UpgradeDef {
  id: string;
  tab: UpgradeTab;
  name: string;
  effectLabel: string;
  description: string;
  baseCost: number;
  costScale: number;
  maxLevel?: number;
  icon:
    | 'spear'
    | 'shield'
    | 'helm'
    | 'cloak'
    | 'forge'
    | 'blade'
    | 'drum'
    | 'hoplite'
    | 'phalanx'
    | 'guard'
    | 'moon'
    | 'eclipse'
    | 'apollo'
    | 'vitality';
  mentorLine: string;
}

export const UPGRADES: UpgradeDef[] = [
  // Снаряжение (плавный рост, есть цели на долгий поход)
  {
    id: 'spear',
    tab: 'gear',
    name: 'Копьё-дори',
    effectLabel: '+5 славы за удар',
    description: 'Закалённое древко из ясеня и бронзовый наконечник.',
    baseCost: 25,
    costScale: 1.66,
    icon: 'spear',
    mentorLine: 'Держи наконечник ровно. Короткий выпад решает исход раньше крика.',
  },
  {
    id: 'hoplon',
    tab: 'gear',
    name: 'Бронзовый гоплон',
    effectLabel: '+2.5% шанс крита · +1 броня',
    description: 'Повышает шанс крит. удара «ЭТО СПАРТА!» и укрепляет защиту.',
    baseCost: 85,
    costScale: 1.92,
    maxLevel: 8,
    icon: 'shield',
    mentorLine: 'Щит — не стена от страха, а вес, которым ты опрокидываешь врага.',
  },
  {
    id: 'helm',
    tab: 'gear',
    name: 'Коринфский шлем',
    effectLabel: '+14 славы за удар',
    description: 'Усиливает мощь удара и стойкость под натиском врагов.',
    baseCost: 260,
    costScale: 1.72,
    icon: 'helm',
    mentorLine: 'Лицо скрыто в тени бронзы. Враг видит лишь сталь и молчание.',
  },
  {
    id: 'cloak',
    tab: 'gear',
    name: 'Алый плащ царя',
    effectLabel: '+0.35× к криту «ЭТО СПАРТА!»',
    description: 'Увеличивает множитель урона и славы при критическом ударе.',
    baseCost: 680,
    costScale: 1.98,
    maxLevel: 10,
    icon: 'cloak',
    mentorLine: 'Багрянец дан не для славы на пирах. Он скрывает раны перед строем.',
  },
  {
    id: 'forge',
    tab: 'gear',
    name: 'Закалка кузни',
    effectLabel: '+32 славы за удар',
    description: 'Двойная ковка стали для тяжёлых боёв с военачальниками.',
    baseCost: 1900,
    costScale: 1.82,
    icon: 'forge',
    mentorLine: 'Железо не терпит спешки. Хорошая сталь закаляется в долгих битвах.',
  },
  {
    id: 'blade',
    tab: 'gear',
    name: 'Острие судьбы',
    effectLabel: '+14 урон по боссу · +55 славы',
    description: 'Сверхточный удар, раскалывающий броню военачальников.',
    baseCost: 5600,
    costScale: 2.15,
    maxLevel: 4,
    icon: 'blade',
    mentorLine: 'Нет брони, способной выдержать волю, собранную в одну точку.',
  },

  // Строй
  {
    id: 'drummer',
    tab: 'army',
    name: 'Барабанщик',
    effectLabel: '+4 славы/с · медленнее враги',
    description: 'Сбивает темп соперников и увеличивает время между их атаками.',
    baseCost: 45,
    costScale: 1.74,
    maxLevel: 10,
    icon: 'drum',
    mentorLine: 'Слушай кожу барабана. Враг теряет ритм, когда мы держим строй.',
  },
  {
    id: 'hoplite',
    tab: 'army',
    name: 'Соратник в строй',
    effectLabel: '+10 славы/с · +1 воин',
    description: 'Ставит нового гоплита за твоим плечом на краю ущелья.',
    baseCost: 165,
    costScale: 1.78,
    maxLevel: 6,
    icon: 'hoplite',
    mentorLine: 'Один держит проход. Плечо к плечу мы держим всю Элладу.',
  },
  {
    id: 'phalanx',
    tab: 'army',
    name: 'Стена щитов',
    effectLabel: '+36 славы/с',
    description: 'Сплочённый строй приносит постоянную славу каждую секунду.',
    baseCost: 780,
    costScale: 1.78,
    icon: 'phalanx',
    mentorLine: 'Щит соседа хранит тебя. Не отступай ни на пядь от края скалы.',
  },
  {
    id: 'guard',
    tab: 'army',
    name: 'Стражи Фермопил',
    effectLabel: '+110 славы/с',
    description: 'Отборные воины, стоящие насмерть на передовых рубежах.',
    baseCost: 3400,
    costScale: 1.88,
    icon: 'guard',
    mentorLine: 'Эти люди забыли слово «назад». Их молчание тяжелее грома.',
  },

  // Обряды
  {
    id: 'moon',
    tab: 'rites',
    name: 'Лик луны',
    effectLabel: '+15% вся слава · рост луны',
    description: 'Светило над ущельем становится больше и мрачнее.',
    baseCost: 220,
    costScale: 1.95,
    maxLevel: 8,
    icon: 'moon',
    mentorLine: 'Луна встаёт над Фермопилами. Под таким небом не прощают слабости.',
  },
  {
    id: 'eclipse',
    tab: 'rites',
    name: 'Багровое затмение',
    effectLabel: '+25% вся слава · буря',
    description: 'Раскаляет небеса и ускоряет приток славы с каждым уровнем.',
    baseCost: 1200,
    costScale: 2.15,
    maxLevel: 5,
    icon: 'eclipse',
    mentorLine: 'Небо налилось кровью. Пусть враг считает, сколько шагов до заката.',
  },
  {
    id: 'apollo',
    tab: 'rites',
    name: 'Огонь Аполлона',
    effectLabel: '+35% вся слава',
    description: 'Благословение света, прорезающее тьму самых поздних глав.',
    baseCost: 4800,
    costScale: 2.28,
    maxLevel: 5,
    icon: 'apollo',
    mentorLine: 'Даже в глубине пепельной бури наш клинок остаётся светлым.',
  },
  {
    id: 'vitality',
    tab: 'rites',
    name: 'Клятва щита',
    effectLabel: '+35 макс. HP и лечение',
    description: 'Увеличивает запас здоровья героя и полностью лечит.',
    baseCost: 420,
    costScale: 2.35,
    maxLevel: 5,
    icon: 'vitality',
    mentorLine: 'Встань и поправь ремень. С этим щитом ты вернёшься — или на нём.',
  },
];

export interface ChapterDef {
  id: number;
  roman: string;
  name: string;
  bossName: string;
  bossTitle: string;
  palette: [string, string, string, string, string];
  moonTint: string;
  moonCrater: string;
  mistRgb: string;
}

export const CHAPTERS: ChapterDef[] = [
  {
    id: 1,
    roman: 'I',
    name: 'Тропа ущелья',
    bossName: 'Вестник Ксеркса',
    bossTitle: 'Посланник великой армии',
    palette: ['#120809', '#2A0B0B', '#54120F', '#861C15', '#B0281C'],
    moonTint: '#E8D5BC',
    moonCrater: '#C9B396',
    mistRgb: '110, 22, 16',
  },
  {
    id: 2,
    roman: 'II',
    name: 'Врата заката',
    bossName: 'Капитан Бессмертных',
    bossTitle: 'Владыка бронзовых масок',
    palette: ['#140905', '#321208', '#68210E', '#9C3B14', '#C95A1F'],
    moonTint: '#F2CFA4',
    moonCrater: '#C89B6D',
    mistRgb: '148, 56, 18',
  },
  {
    id: 3,
    roman: 'III',
    name: 'Пепельная буря',
    bossName: 'Железный колесничий',
    bossTitle: 'Сокрушитель строя',
    palette: ['#0E0D10', '#1D191F', '#39282D', '#5F2B28', '#8C352B'],
    moonTint: '#D8C9BC',
    moonCrater: '#A69386',
    mistRgb: '92, 42, 42',
  },
  {
    id: 4,
    roman: 'IV',
    name: 'Ночь затмения',
    bossName: 'Тысячник Востока',
    bossTitle: 'Тень безлунной скалы',
    palette: ['#0B0712', '#1B0C26', '#3B112E', '#6B182C', '#9E2430'],
    moonTint: '#DFB6BA',
    moonCrater: '#A5757C',
    mistRgb: '118, 22, 48',
  },
  {
    id: 5,
    roman: 'V',
    name: 'Предел легенды',
    bossName: 'Царь шторма',
    bossTitle: 'Последний натиск века',
    palette: ['#120506', '#330A0B', '#6E1311', '#AD2418', '#D96426'],
    moonTint: '#F7DFB5',
    moonCrater: '#C89E68',
    mistRgb: '176, 42, 22',
  },
];

export function getChapterForWave(wave: number): {
  chapter: ChapterDef;
  chapterNumber: number;
  stageInChapter: number; // 1..5
  isBoss: boolean;
  bossName: string;
} {
  const chapterIndex = Math.floor((wave - 1) / 5);
  const stageInChapter = ((wave - 1) % 5) + 1;
  const chapterNumber = chapterIndex + 1;
  const template = CHAPTERS[chapterIndex % CHAPTERS.length];
  const cycle = Math.floor(chapterIndex / CHAPTERS.length);
  const bossName =
    cycle === 0
      ? template.bossName
      : `${template.bossName} ${cycle + 1}-й волны`;

  return {
    chapter: template,
    chapterNumber,
    stageInChapter,
    isBoss: stageInChapter === 5,
    bossName,
  };
}

export type EnemyArchetype =
  | 'messenger'
  | 'persian'
  | 'cannibal'
  | 'scythian'
  | 'immortal';

export interface EnemyArchetypeDef {
  id: EnemyArchetype;
  name: string;
  baseHp: number;
  baseDamage: number;
  trait: string;
  gloryMult: number;
}

export const ENEMY_ARCHETYPES: EnemyArchetypeDef[] = [
  {
    id: 'messenger',
    name: 'Гонец Ксеркса',
    baseHp: 18,
    baseDamage: 14,
    trait: 'Ловкий выпад',
    gloryMult: 1.0,
  },
  {
    id: 'persian',
    name: 'Персидский воин',
    baseHp: 30,
    baseDamage: 18,
    trait: 'Щит и меч',
    gloryMult: 1.15,
  },
  {
    id: 'cannibal',
    name: 'Дикий каннибал',
    baseHp: 38,
    baseDamage: 24,
    trait: 'Костяная дубина',
    gloryMult: 1.3,
  },
  {
    id: 'scythian',
    name: 'Скифский налётчик',
    baseHp: 28,
    baseDamage: 21,
    trait: 'Боевой топор',
    gloryMult: 1.2,
  },
  {
    id: 'immortal',
    name: 'Страж Бессмертных',
    baseHp: 46,
    baseDamage: 26,
    trait: 'Золотая маска',
    gloryMult: 1.4,
  },
];

export function getEnemyForWave(wave: number): EnemyArchetypeDef {
  // Wave 1 starts with classic messenger, then mixes persians, cannibals, scythians & immortals
  if (wave === 1) return ENEMY_ARCHETYPES[0];
  const idx = (wave - 1) % ENEMY_ARCHETYPES.length;
  return ENEMY_ARCHETYPES[idx];
}

export interface EnemyStats {
  archetype: EnemyArchetype;
  name: string;
  maxHp: number;
  damage: number;
  trait: string;
  gloryMult: number;
  isBoss: boolean;
}

export function getEnemyStats(wave: number, upgradeLevels = 0): EnemyStats {
  const ch = getChapterForWave(wave);
  const arch = getEnemyForWave(wave);
  const scale = 1 + (wave - 1) * 0.24 + (ch.chapterNumber - 1) * 0.38;
  const hpUpgradeMult = 1 + Math.min(2.2, Math.max(0, upgradeLevels) * 0.045);
  const dmgUpgradeAdd = Math.round(Math.min(28, Math.max(0, upgradeLevels) * 0.7));

  if (ch.isBoss) {
    return {
      archetype: 'immortal',
      name: ch.bossName,
      maxHp: Math.round(165 * scale * hpUpgradeMult),
      damage: Math.round(34 + ch.chapterNumber * 9 + dmgUpgradeAdd),
      trait: `Финальный босс главы ${ch.chapterNumber} · Ответный пинок`,
      gloryMult: 3.0,
      isBoss: true,
    };
  }

  return {
    archetype: arch.id,
    name: arch.name,
    maxHp: Math.round(arch.baseHp * 1.25 * scale * hpUpgradeMult),
    damage: Math.round(arch.baseDamage + 4 + (wave - 1) * 2.2 + dmgUpgradeAdd),
    trait: arch.trait,
    gloryMult: arch.gloryMult,
    isBoss: false,
  };
}

export interface WeaponDef {
  id: string;
  name: string;
  damage: number;
  critMult: number;
  critChanceBonus?: number;
  cost: number;
  description: string;
  secret?: boolean;
}

export const WEAPONS: WeaponDef[] = [
  {
    id: 'wooden_sword',
    name: 'Деревянный меч',
    damage: 8,
    critMult: 2.2,
    cost: 0,
    description: 'Простой тренировочный клинок из твёрдого дуба.',
  },
  {
    id: 'stone_sword',
    name: 'Каменный меч',
    damage: 18,
    critMult: 2.5,
    cost: 150,
    description: 'Тяжёлый обтёсанный клинок для первых битв.',
  },
  {
    id: 'iron_sword',
    name: 'Железный меч',
    damage: 36,
    critMult: 2.9,
    cost: 680,
    description: 'Кованое железо, легко пробивающее щиты.',
  },
  {
    id: 'steel_sword',
    name: 'Стальной меч',
    damage: 72,
    critMult: 3.3,
    cost: 2600,
    description: 'Закалённая сталь, созданная для схваток с боссами.',
  },
  {
    id: 'silver_sword',
    name: 'Серебряный меч',
    damage: 145,
    critMult: 3.8,
    cost: 9200,
    description: 'Благородный клинок, сияющий под полной луной.',
  },
  {
    id: 'op_fire_sword',
    name: 'Огненный меч (OP)',
    damage: 999,
    critMult: 6.5,
    critChanceBonus: 0.25,
    cost: 0,
    secret: true,
    description: 'Секретный клинок вечного пламени. Испепеляет врагов и боссов.',
  },
];

export interface ArmorDef {
  id: string;
  name: string;
  armor: number;
  hpBonus: number;
  cost: number;
  description: string;
  secret?: boolean;
}

export const ARMORS: ArmorDef[] = [
  {
    id: 'leather',
    name: 'Кожаный панцирь',
    armor: 0,
    hpBonus: 0,
    cost: 0,
    description: 'Лёгкая стартовая защита для первых боёв.',
  },
  {
    id: 'linothorax',
    name: 'Бронзовый линоторакс',
    armor: 5,
    hpBonus: 40,
    cost: 220,
    description: 'Плотный панцирь с бронзовыми накладками.',
  },
  {
    id: 'cuirass',
    name: 'Кираса гоплита',
    armor: 12,
    hpBonus: 95,
    cost: 920,
    description: 'Чеканная броня, смягчающая удары каннибалов.',
  },
  {
    id: 'royal_scale',
    name: 'Чешуя царей',
    armor: 22,
    hpBonus: 175,
    cost: 3400,
    description: 'Золотая чешуйчатая броня для поздних глав.',
  },
  {
    id: 'aegis',
    name: 'Эгида вечности',
    armor: 38,
    hpBonus: 300,
    cost: 12000,
    description: 'Священный доспех, почти непробиваемый в бою.',
  },
  {
    id: 'op_void_suit',
    name: 'Костюм Бездны (OP)',
    armor: 250,
    hpBonus: 1500,
    cost: 0,
    secret: true,
    description: 'Секретная броня из тьмы ущелья. Почти не пропускает урон.',
  },
];

export interface ArtifactDef {
  id: string;
  name: string;
  cost: number;
  effectLabel: string;
  description: string;
  damagePct?: number; // e.g. 0.25 = +25%
  critChanceBonus?: number; // e.g. 0.1 = +10%
  critMultBonus?: number; // e.g. 0.6 = +0.6x
  hpPct?: number; // e.g. 0.15 = +15% max HP
  gloryPct?: number; // e.g. 0.3 = +30% glory
  regenPct?: number; // e.g. 0.04 = +4% max HP heal per kill
  armorBonus?: number;
}

export const MAX_EQUIPPED_ARTIFACTS = 3;

export const ARTIFACTS: ArtifactDef[] = [
  {
    id: 'ares_fang',
    name: 'Клык Ареса',
    cost: 350,
    effectLabel: '+25% урон',
    description: 'Первобытный трофей, усиливающий каждый удар героя.',
    damagePct: 0.25,
  },
  {
    id: 'eagle_eye',
    name: 'Глаз орла',
    cost: 520,
    effectLabel: '+10% шанс крита · +0.6× крит',
    description: 'Наделяет воина звериной меткостью для частых «ЭТО СПАРТА!».',
    critChanceBonus: 0.1,
    critMultBonus: 0.6,
  },
  {
    id: 'titan_heart',
    name: 'Сердце титана',
    cost: 680,
    effectLabel: '+15% HP · +4% лечение',
    description: 'Увеличивает запас здоровья на 15% и лечит после каждой победы.',
    hpPct: 0.15,
    regenPct: 0.04,
  },
  {
    id: 'leonidas_seal',
    name: 'Печать Леонида',
    cost: 1900,
    effectLabel: '+20% HP · +15% урон',
    description: 'Царский перстень стойкости и силы на краю Фермопил.',
    hpPct: 0.2,
    damagePct: 0.15,
  },
  {
    id: 'thunder_charm',
    name: 'Амулет грома',
    cost: 3200,
    effectLabel: '+1.0× крит · +8% шанс крита',
    description: 'Наполняет оружие молниями при критическом выпаде.',
    critMultBonus: 1.0,
    critChanceBonus: 0.08,
  },
  {
    id: 'crimson_chalice',
    name: 'Багровая чаша',
    cost: 4800,
    effectLabel: '+30% слава · +10% HP',
    description: 'Древняя реликвия, приносящая больше славы и живучести.',
    gloryPct: 0.3,
    hpPct: 0.1,
  },
];

export function getWeaponById(id: string): WeaponDef {
  return WEAPONS.find((w) => w.id === id) ?? WEAPONS[0];
}

export function getArmorById(id: string): ArmorDef {
  return ARMORS.find((a) => a.id === id) ?? ARMORS[0];
}

export function getArtifactById(id: string): ArtifactDef | undefined {
  return ARTIFACTS.find((a) => a.id === id);
}

export function getArtifactBonuses(equippedIds: string[]) {
  let damagePct = 0;
  let critChanceBonus = 0;
  let critMultBonus = 0;
  let hpPct = 0;
  let gloryPct = 0;
  let regenPct = 0;
  let armorBonus = 0;

  for (const id of equippedIds.slice(0, MAX_EQUIPPED_ARTIFACTS)) {
    const art = getArtifactById(id);
    if (!art) continue;
    damagePct += art.damagePct ?? 0;
    critChanceBonus += art.critChanceBonus ?? 0;
    critMultBonus += art.critMultBonus ?? 0;
    hpPct += art.hpPct ?? 0;
    gloryPct += art.gloryPct ?? 0;
    regenPct += art.regenPct ?? 0;
    armorBonus += art.armorBonus ?? 0;
  }

  return {
    damagePct,
    critChanceBonus,
    critMultBonus,
    hpPct,
    gloryPct,
    regenPct,
    armorBonus,
  };
}

export interface RankDef {
  minGlory: number;
  title: string;
  quote: string;
}

export const RANKS: RankDef[] = [
  {
    minGlory: 0,
    title: 'Новобранец агоги',
    quote: 'Бей, когда бегунок входит в золотое сердце полосы.',
  },
  {
    minGlory: 120,
    title: 'Гоплит-ученик',
    quote: 'Первый шаг сделан. Держи щит ближе к плечу.',
  },
  {
    minGlory: 400,
    title: 'Копейщик первой линии',
    quote: 'Рука крепнет. Гонец не успевает даже выдохнуть.',
  },
  {
    minGlory: 1100,
    title: 'Хранитель щита',
    quote: 'Бронза держит удар. Ты научился встречать натиск.',
  },
  {
    minGlory: 2800,
    title: 'Эномотарх',
    quote: 'Строй слушает твой темп. Держи взгляд на центре.',
  },
  {
    minGlory: 6500,
    title: 'Лохаг ущелья',
    quote: 'За твоим плечом идёт дисциплина, которую не сломить.',
  },
  {
    minGlory: 14000,
    title: 'Полемарх',
    quote: 'Ты не уступаешь скалу ни ветру, ни страху, ни числу.',
  },
  {
    minGlory: 30000,
    title: 'Страж Фермопил',
    quote: 'Каждая волна знает, чем кончается спор на этом краю.',
  },
  {
    minGlory: 65000,
    title: 'Командор фаланги',
    quote: 'Твой шаг отзывается эхом в каменных стенах прохода.',
  },
  {
    minGlory: 130000,
    title: 'Царь Лаконики',
    quote: 'Даже закатные врата дрожат под шагом твоей фаланги.',
  },
  {
    minGlory: 260000,
    title: 'Вестник грома',
    quote: 'Боссы замирают, прежде чем решиться на удар.',
  },
  {
    minGlory: 520000,
    title: 'Бессмертный Царь',
    quote: 'Даже луна молчит, когда ты поднимаешь ногу для удара.',
  },
  {
    minGlory: 1000000,
    title: 'Легенда Спарты',
    quote: 'Песни об этом проходе переживут века.',
  },
  {
    minGlory: 2500000,
    title: 'Главный Архистратиг',
    quote: 'Ущелье навсегда носит твоё имя.',
  },
];

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_sparta', title: 'Первый удар', description: 'Выполните критический удар «ЭТО СПАРТА!»' },
  { id: 'sparta_10', title: 'Точный глаз', description: 'Совершите 10 критических ударов «ЭТО СПАРТА!»' },
  { id: 'sparta_35', title: 'Мастер клинка', description: 'Совершите 35 критических ударов «ЭТО СПАРТА!»' },
  { id: 'streak_5', title: 'Несломленный', description: 'Наберите серию из 5 попаданий подряд' },
  { id: 'streak_12', title: 'Железный ритм', description: 'Наберите серию из 12 попаданий подряд' },
  { id: 'boss_1', title: 'Первый босс', description: 'Одолейте босса на 5-м уровне' },
  { id: 'boss_3', title: 'Гроза вождей', description: 'Повергните 3 боссов в боях у обрыва' },
  { id: 'boss_parry', title: 'Стальной блок', description: 'Отразите удар врага или босса щитом' },
  { id: 'chapter_2', title: 'Врата заката', description: 'Откройте Главу II (уровень 6)' },
  { id: 'chapter_4', title: 'Ночь затмения', description: 'Дойдите до Главы IV (уровень 16)' },
  { id: 'moon_3', title: 'Огромная луна', description: 'Усильте «Лик луны» до 3-го уровня' },
  { id: 'hoplites_3', title: 'Братство щита', description: 'Поставьте в строй 3 соратников' },
  { id: 'prestige_1', title: 'Клятва крови', description: 'Совершите первое перерождение' },
  { id: 'not_spartak', title: 'Не Спартак, а новичок', description: 'Умрите 3 раза подряд' },
  { id: 'secret_sparta', title: 'THIS IS SPARTA', description: 'Особая награда в главном меню за секретный код' },
];

export const MENTOR_LINES = {
  intro: [
    'Держи край скалы. Бей по экрану и встречай удары врагов щитом.',
    'Враги наступают. Тапай в атаку, а при замахе жми «Блок»!',
  ],
  spartaPerfect: [
    'ЭТО СПАРТА! Сокрушительный критический удар.',
    'Хорош. Земля под ним закончилась раньше, чем его угроза.',
    'Бронза поёт. В этом и есть закон ущелья.',
    'Безупречно. Ни единой лишней дрожи в руке.',
    'Пусть бездна передаст его владыке наш ответ.',
  ],
  pushHit: [
    'Хороший выпад! Продолжай бить и следи за замахом.',
    'Держишь напор. При замахе не забудь поднять щит.',
    'Строй цел. Ещё несколько ударов — и он упадёт.',
  ],
  missSelfFall: [
    'Пропустил удар! Когда враг замахивается — жми «Блок».',
    'Враг прорвал защиту. Держи щит наготове!',
    'Тяжёлый удар по броне. Не зевай перед замахом.',
  ],
  lastLife: [
    'Здоровья почти не осталось. Каждый блок сейчас решает всё.',
    'Спина у скалы. Один пропущенный удар — и поход окончен.',
  ],
  bossSpawn: [
    'Приближается босс главы. Он бьёт чаще и сильнее — держи блок.',
    'Военачальник у обрыва. Бей без остановки и отражай его пинки!',
  ],
  bossEnrage: [
    'Босс в ярости! Он атакует стремительнее — будь готов блокировать.',
  ],
  bossDefeated: [
    'Военачальник низвергнут. Здоровье частично восстановлено.',
  ],
  chapterUnlock: [
    'Новая глава открыта. Небо меняется, враги становятся крепче.',
  ],
  warCry: [
    'Боевой клич поднят! Враги замедлены, слава удвоена.',
  ],
  prestige: [
    'Клятва крови принята. Ты начинаешь вновь — но печать вечности с тобой.',
  ],
  idle: [
    'Враг ждёт на краю скалы. Коснись арены, чтобы начать бой.',
  ],
  defeat: [
    'Здоровье иссякло. Но честь сохранена — восстань и держи ущелье вновь.',
  ],
};

export function pickLine(list: string[], seed?: number): string {
  if (list.length === 0) return '';
  if (typeof seed === 'number') return list[Math.abs(seed) % list.length];
  return list[Math.floor(Math.random() * list.length)];
}

export function getUpgradeCost(def: UpgradeDef, currentLevel: number): number {
  return Math.floor(def.baseCost * Math.pow(def.costScale, currentLevel));
}

export function getRankForGlory(totalGlory: number): {
  current: RankDef;
  next: RankDef | null;
  progress: number;
  rankIndex: number;
  totalRanks: number;
} {
  let idx = 0;
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (totalGlory >= RANKS[i].minGlory) {
      idx = i;
      break;
    }
  }
  const current = RANKS[idx];
  const next = idx < RANKS.length - 1 ? RANKS[idx + 1] : null;
  if (!next) {
    return {
      current,
      next: null,
      progress: 1,
      rankIndex: idx + 1,
      totalRanks: RANKS.length,
    };
  }
  const progress = Math.max(
    0,
    Math.min(1, (totalGlory - current.minGlory) / (next.minGlory - current.minGlory))
  );
  return {
    current,
    next,
    progress,
    rankIndex: idx + 1,
    totalRanks: RANKS.length,
  };
}

export function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return '0';
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 10_000) return `${(n / 1_000).toFixed(1)}K`;
  return Math.floor(n).toLocaleString('ru-RU');
}
