import React, { useEffect, useRef } from 'react';
import { ChapterDef, EnemyArchetype } from '../lib/gameData';
import { BossAttackPhase } from '../lib/bossFight';
import { GraphicsQuality, UIStrings } from '../lib/i18n';

export type ArenaOutcome = 'none' | 'sparta' | 'push' | 'miss';

export interface ArenaPopText {
  id: number;
  label: string;
  kind: 'sparta' | 'push' | 'miss' | 'parry';
}

interface PixelArenaCanvasProps {
  outcome: ArenaOutcome;
  outcomeSeq: number;
  enemyKilled: boolean;
  enemyArchetype: EnemyArchetype;
  enemyName: string;
  isBoss: boolean;
  bossName: string;
  bossEnraged: boolean;
  bossAttackPhase: BossAttackPhase;
  chapter: ChapterDef;
  chapterNumber: number;
  stageInChapter: number;
  hopliteCount: number;
  moonLevel: number;
  eclipseLevel: number;
  warCryActive: boolean;
  wave: number;
  enemyHp: number;
  enemyMaxHp: number;
  popTexts: ArenaPopText[];
  spartaBannerKey: number;
  runnerProgress: number;
  equippedWeapon?: string;
  equippedArmor?: string;
  graphicsQuality: GraphicsQuality;
  strings: UIStrings;
  gameOver: boolean;
  onStrike: () => void;
  onBlock: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  gravity: number;
}

const W = 320;
const H = 176;
const GROUND_Y = 132;
const CLIFF_X = 216;

// Classic 4x4 Bayer dithering matrix for authentic 16/32-bit sky gradients
const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function drawPixelSpartan(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  pose: 'idle' | 'kick' | 'push' | 'miss' | 'block',
  frame: number,
  isHero: boolean,
  hasCloak: boolean,
  isFireSword = false,
  isVoidSuit = false
) {
  const bob = pose === 'idle' ? (frame % 2 === 0 ? 0 : -1) : 0;
  const cx = Math.round(x);
  const cy = Math.round(y + bob);

  // Flowing crimson (or Void Suit obsidian-violet) cape
  if (isHero || hasCloak) {
    const capeColor = isHero && isVoidSuit ? '#5A2D9C' : isHero ? '#B82318' : '#7D1710';
    const capeDark = isHero && isVoidSuit ? '#23103D' : isHero ? '#70120B' : '#4C0D08';
    const capeEdge = isHero && isVoidSuit ? '#B988FF' : '#DC3B2E';
    const wave = frame % 4 < 2 ? 0 : 2;
    const wave2 = (frame + 1) % 4 < 2 ? 1 : -1;
    ctx.fillStyle = capeDark;
    ctx.fillRect(cx - 12 - wave, cy - 28, 8, 12);
    ctx.fillRect(cx - 16 - wave, cy - 18 + wave2, 10, 14);
    ctx.fillStyle = capeColor;
    ctx.fillRect(cx - 11 - wave, cy - 27, 6, 11);
    ctx.fillRect(cx - 15 - wave, cy - 17 + wave2, 8, 12);
    ctx.fillStyle = capeEdge;
    ctx.fillRect(cx - 10 - wave, cy - 27, 2, 8);
  }

  // Spear / OP Fire Sword behind or lunging forward
  if (isHero && isFireSword) {
    const flicker = frame % 2 === 0 ? 0 : 1;
    if (pose === 'kick' || pose === 'push') {
      ctx.fillStyle = '#521A0B';
      ctx.fillRect(cx - 2, cy - 26, 6, 3);
      ctx.fillStyle = '#FF551A';
      ctx.fillRect(cx + 4, cy - 28, 22, 6);
      ctx.fillStyle = '#FFD25A';
      ctx.fillRect(cx + 5, cy - 26, 19, 3);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(cx + 12, cy - 25, 11, 1);
      ctx.fillStyle = '#FF8A2B';
      ctx.fillRect(cx + 18 + flicker, cy - 30, 3, 2);
      ctx.fillRect(cx + 10, cy - 22, 3, 2);
    } else {
      for (let i = 0; i < 36; i++) {
        const sx = cx - 4 + Math.floor(i * 0.72);
        const sy = cy - 14 - Math.floor(i * 0.92);
        ctx.fillStyle = i < 4 ? '#521A0B' : i % 3 === 0 ? '#FFD25A' : '#FF551A';
        ctx.fillRect(sx, sy, 3, 3);
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(cx + 19, cy - 46 + flicker, 2, 3);
      ctx.fillStyle = '#FF8A2B';
      ctx.fillRect(cx + 17 - flicker, cy - 43, 2, 2);
    }
  } else {
    ctx.fillStyle = '#5B3D24';
    if (pose === 'kick') {
      ctx.fillRect(cx - 16, cy - 31, 32, 2);
      ctx.fillStyle = '#DFC495';
      ctx.fillRect(cx + 16, cy - 32, 5, 4);
    } else if (pose === 'miss') {
      // Lowered spear
      ctx.fillRect(cx - 10, cy - 14, 24, 2);
      ctx.fillStyle = '#9D8E7A';
      ctx.fillRect(cx + 14, cy - 14, 4, 2);
    } else {
      // Held heroically diagonally up
      for (let i = 0; i < 42; i++) {
        const sx = cx - 10 + Math.floor(i * 0.72);
        const sy = cy - 4 - Math.floor(i * 1.02);
        ctx.fillStyle = i < 36 ? '#5A3A20' : '#E8D5BC';
        ctx.fillRect(sx, sy, 2, 2);
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(cx + 19, cy - 46, 2, 2);
    }
  }

  // Back leg
  ctx.fillStyle = '#2A1D18';
  ctx.fillRect(cx - 6, cy - 13, 5, 11);
  // Greave
  ctx.fillStyle = '#9E7334';
  ctx.fillRect(cx - 5, cy - 8, 4, 6);
  // Boot
  ctx.fillStyle = '#140E0C';
  ctx.fillRect(cx - 6, cy - 2, 7, 2);

  // Front leg (dramatic kick extension on "ЭТО СПАРТА!")
  if (pose === 'kick') {
    ctx.fillStyle = '#B88A44';
    ctx.fillRect(cx + 2, cy - 19, 14, 5);
    ctx.fillStyle = '#DFB56E';
    ctx.fillRect(cx + 3, cy - 19, 12, 2);
    // Extended bronze boot
    ctx.fillStyle = '#2A1A12';
    ctx.fillRect(cx + 16, cy - 20, 6, 7);
    ctx.fillStyle = '#F0CA78';
    ctx.fillRect(cx + 20, cy - 19, 2, 5);
  } else {
    ctx.fillStyle = '#B88A44';
    ctx.fillRect(cx + 2, cy - 13, 5, 11);
    ctx.fillStyle = '#DFB56E';
    ctx.fillRect(cx + 3, cy - 12, 2, 9);
    ctx.fillStyle = '#140E0C';
    ctx.fillRect(cx + 2, cy - 2, 7, 2);
  }

  // Leather battle skirt (pteruges)
  ctx.fillStyle = '#332018';
  ctx.fillRect(cx - 7, cy - 17, 14, 6);
  ctx.fillStyle = '#9C6E2E';
  ctx.fillRect(cx - 7, cy - 17, 14, 2);
  for (let i = -5; i <= 5; i += 3) {
    ctx.fillStyle = '#5C3B24';
    ctx.fillRect(cx + i, cy - 14, 2, 3);
  }

  // Muscular torso / bronze cuirass
  const leanX = pose === 'kick' ? -3 : pose === 'push' ? 3 : 0;
  ctx.fillStyle = '#8F6A4A';
  ctx.fillRect(cx - 6 + leanX, cy - 29, 13, 12);
  ctx.fillStyle = '#C99F76';
  ctx.fillRect(cx - 4 + leanX, cy - 28, 9, 6);
  ctx.fillStyle = '#5A3C26';
  ctx.fillRect(cx - 1 + leanX, cy - 27, 2, 9);
  ctx.fillRect(cx - 5 + leanX, cy - 22, 11, 1);

  // Diagonal leather baldric
  ctx.fillStyle = '#2B1B14';
  ctx.fillRect(cx - 5 + leanX, cy - 28, 3, 4);
  ctx.fillRect(cx - 2 + leanX, cy - 24, 3, 4);
  ctx.fillRect(cx + 1 + leanX, cy - 20, 3, 4);

  // Corinthian Helmet
  const hx = cx + leanX + (pose === 'miss' ? 1 : 0);
  const hy = cy - 41 + (pose === 'miss' ? 2 : 0);
  // Horsehair crest plume (crimson, billowing)
  const crestShift = frame % 2 === 0 ? 0 : -1;
  ctx.fillStyle = '#6E130D';
  ctx.fillRect(hx - 6 + crestShift, hy - 8, 12, 5);
  ctx.fillRect(hx - 9 + crestShift, hy - 5, 6, 4);
  ctx.fillStyle = '#C92E22';
  ctx.fillRect(hx - 5 + crestShift, hy - 7, 10, 4);
  ctx.fillRect(hx - 8 + crestShift, hy - 4, 5, 3);
  ctx.fillStyle = '#F25A49';
  ctx.fillRect(hx - 3 + crestShift, hy - 7, 5, 2);

  // Bronze helmet dome & cheek guards
  ctx.fillStyle = '#6E4E22';
  ctx.fillRect(hx - 5, hy - 3, 11, 12);
  ctx.fillStyle = '#B88A44';
  ctx.fillRect(hx - 4, hy - 2, 9, 9);
  ctx.fillStyle = '#F0CA78';
  ctx.fillRect(hx - 2, hy - 2, 4, 2);
  // Dark T-visor slit
  ctx.fillStyle = '#0B0807';
  ctx.fillRect(hx - 2, hy + 2, 7, 2);
  ctx.fillRect(hx + 2, hy + 2, 2, 7);
  // Subtle Void Suit energy shimmer around torso & helmet
  if (isHero && isVoidSuit) {
    ctx.fillStyle = 'rgba(168, 117, 255, 0.22)';
    ctx.fillRect(cx - 10 + leanX, cy - 44, 21, 40);
  }

  // Faint heroic white-amber eye glint (violet with Void Suit!)
  if (isHero && pose !== 'miss') {
    ctx.fillStyle = isVoidSuit ? '#D8BAFF' : '#FFE7B5';
    ctx.fillRect(hx + 1, hy + 2, 1, 1);
  }

  // Round Hoplon Shield (enlarged & gleaming gold when blocking!)
  const isBlocking = pose === 'block';
  const shX = isBlocking ? cx + 14 : pose === 'push' ? cx + 11 : pose === 'kick' ? cx - 6 : cx - 3;
  const shY = cy - 22;
  if (isBlocking) {
    ctx.fillStyle = 'rgba(240, 202, 120, 0.35)';
    ctx.fillRect(shX - 9, shY - 12, 18, 24);
  }
  ctx.fillStyle = '#2B1910';
  ctx.fillRect(shX - (isBlocking ? 6 : 7), shY - (isBlocking ? 10 : 7), isBlocking ? 12 : 14, isBlocking ? 20 : 14);
  ctx.fillStyle = isBlocking ? '#F6DDA0' : '#B88A44';
  ctx.fillRect(shX - (isBlocking ? 5 : 6), shY - (isBlocking ? 9 : 6), isBlocking ? 10 : 12, isBlocking ? 18 : 12);
  ctx.fillStyle = isHero ? '#9E2118' : '#6B1812';
  ctx.fillRect(shX - (isBlocking ? 3 : 4), shY - (isBlocking ? 7 : 4), isBlocking ? 6 : 8, isBlocking ? 14 : 8);
  // Lambda pixel mark on shield
  ctx.fillStyle = '#F0CA78';
  ctx.fillRect(shX - 2, shY + 1, 1, 2);
  ctx.fillRect(shX - 1, shY - 1, 1, 2);
  ctx.fillRect(shX, shY - 2, 1, 2);
  ctx.fillRect(shX + 1, shY - 1, 1, 2);
  ctx.fillRect(shX + 2, shY + 1, 1, 2);
}

function drawPixelEnemy(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  scale: number,
  isBoss: boolean,
  bossEnraged: boolean,
  frame: number,
  flail = false,
  alpha = 1,
  archetype: EnemyArchetype = 'messenger'
) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  const bob = frame % 2 === 0 ? 0 : -1;
  const bodyH = isBoss ? 36 : 25;

  const paletteMap: Record<
    EnemyArchetype,
    { robe: string; trim: string; skin: string; leg: string }
  > = {
    messenger: {
      robe: '#261D29',
      trim: '#7A3D31',
      skin: '#967054',
      leg: '#120C14',
    },
    persian: {
      robe: '#5E1B24',
      trim: '#D9AE59',
      skin: '#9B7256',
      leg: '#241418',
    },
    cannibal: {
      robe: '#494534',
      trim: '#E3DAC8',
      skin: '#6F5844',
      leg: '#2C261D',
    },
    scythian: {
      robe: '#1F3A3D',
      trim: '#C88D48',
      skin: '#B3896B',
      leg: '#1E1A18',
    },
    immortal: {
      robe: '#19182D',
      trim: '#E8B85C',
      skin: '#8A674D',
      leg: '#0F0E1B',
    },
  };
  const pal = paletteMap[archetype];
  const robe = isBoss ? (bossEnraged ? '#3A0C14' : '#2A101E') : pal.robe;
  const trim = isBoss ? '#E8B85C' : pal.trim;

  // Heavy billowing boss cloak or scythian fur mantle
  if (isBoss) {
    const wave = frame % 4 < 2 ? 0 : 2;
    ctx.fillStyle = bossEnraged ? '#7A1216' : '#4C1020';
    ctx.fillRect(6 + wave, -bodyH + 2 + bob, 9, 26);
    ctx.fillRect(9 + wave, -bodyH + 10 + bob, 7, 22);
    ctx.fillStyle = '#C69244';
    ctx.fillRect(6 + wave, -bodyH + 2 + bob, 2, 24);
  } else if (archetype === 'scythian') {
    const wave = frame % 4 < 2 ? 0 : 1;
    ctx.fillStyle = '#3B2C22';
    ctx.fillRect(5 + wave, -bodyH + 3 + bob, 5, 16);
    ctx.fillStyle = '#9E8570';
    ctx.fillRect(4 + wave, -bodyH + 1 + bob, 6, 3);
  } else if (archetype === 'immortal') {
    const wave = frame % 4 < 2 ? 0 : 1;
    ctx.fillStyle = '#2B1638';
    ctx.fillRect(6 + wave, -bodyH + 4 + bob, 5, 18);
  }

  // Legs
  ctx.fillStyle = isBoss ? '#120C14' : pal.leg;
  const legSpread = flail ? (frame % 2 === 0 ? 3 : -2) : 0;
  ctx.fillRect(-5 - legSpread, -8, 4, 8);
  ctx.fillRect(1 + legSpread, -8, 4, 8);

  // Body & distinctive armor plates / war paint
  ctx.fillStyle = robe;
  ctx.fillRect(isBoss ? -9 : -7, -bodyH + bob, isBoss ? 18 : 14, bodyH - 4);
  if (isBoss) {
    // Broad bronze pauldrons
    ctx.fillStyle = '#9E7334';
    ctx.fillRect(-11, -bodyH + bob, 5, 7);
    ctx.fillRect(6, -bodyH + bob, 5, 7);
    ctx.fillStyle = '#F0CA78';
    ctx.fillRect(-11, -bodyH + bob, 4, 2);
    ctx.fillRect(7, -bodyH + bob, 4, 2);
    // Chest emblem
    ctx.fillStyle = bossEnraged ? '#DC3426' : '#D9B166';
    ctx.fillRect(-3, -bodyH + 7 + bob, 6, 6);
    ctx.fillStyle = '#180B0C';
    ctx.fillRect(-1, -bodyH + 9 + bob, 2, 2);
  } else if (archetype === 'cannibal') {
    // Bare chest with white tribal paint & bone necklace
    ctx.fillStyle = pal.skin;
    ctx.fillRect(-6, -bodyH + 1 + bob, 12, 11);
    ctx.fillStyle = '#EAE2D2';
    ctx.fillRect(-5, -bodyH + 2 + bob, 2, 2);
    ctx.fillRect(-2, -bodyH + 3 + bob, 2, 2);
    ctx.fillRect(1, -bodyH + 3 + bob, 2, 2);
    ctx.fillRect(4, -bodyH + 2 + bob, 2, 2);
    // Red war stripes
    ctx.fillStyle = '#B82B20';
    ctx.fillRect(-5, -bodyH + 7 + bob, 4, 2);
    ctx.fillRect(1, -bodyH + 7 + bob, 4, 2);
  } else if (archetype === 'persian') {
    // Gilded scale bands
    ctx.fillStyle = '#C69244';
    ctx.fillRect(-6, -bodyH + 3 + bob, 12, 2);
    ctx.fillRect(-6, -bodyH + 8 + bob, 12, 2);
  } else if (archetype === 'immortal') {
    // Ornate chest diamond
    ctx.fillStyle = '#E8B85C';
    ctx.fillRect(-2, -bodyH + 6 + bob, 4, 4);
  }
  ctx.fillStyle = trim;
  ctx.fillRect(isBoss ? -9 : -7, -14 + bob, isBoss ? 18 : 14, 2);
  ctx.fillRect(-1, -bodyH + 4 + bob, 2, bodyH - 12);

  // Arms / flailing when falling vs distinctive weapons when standing
  if (flail) {
    const armY = frame % 2 === 0 ? -bodyH - 4 : -bodyH + 2;
    ctx.fillStyle = isBoss ? '#C69244' : pal.skin;
    ctx.fillRect(-13, armY, 5, 3);
    ctx.fillRect(8, armY - 2, 5, 3);
  } else if (isBoss) {
    // Towering bronze-rimmed tower shield
    ctx.fillStyle = '#332011';
    ctx.fillRect(-15, -28 + bob, 8, 19);
    ctx.fillStyle = '#B88A44';
    ctx.fillRect(-14, -27 + bob, 6, 17);
    ctx.fillStyle = bossEnraged ? '#9E1B16' : '#4C1020';
    ctx.fillRect(-12, -25 + bob, 3, 13);
    // Heavy curved scimitar raised
    ctx.fillStyle = '#EDE4D6';
    ctx.fillRect(8, -36 + bob, 3, 16);
    ctx.fillRect(6, -38 + bob, 3, 4);
    ctx.fillStyle = '#C69244';
    ctx.fillRect(7, -21 + bob, 5, 2);
  } else if (archetype === 'persian') {
    // Round wicker shield + curved akinakes blade
    ctx.fillStyle = '#8C5B30';
    ctx.fillRect(-12, -24 + bob, 6, 12);
    ctx.fillStyle = '#D9AE59';
    ctx.fillRect(-11, -22 + bob, 4, 8);
    ctx.fillStyle = '#DCE0E6';
    ctx.fillRect(7, -28 + bob, 2, 11);
    ctx.fillRect(6, -29 + bob, 3, 2);
  } else if (archetype === 'cannibal') {
    // Jagged bone club raised menacingly
    ctx.fillStyle = '#4B3322';
    ctx.fillRect(-12, -26 + bob, 3, 13);
    ctx.fillStyle = '#F0E8D8';
    ctx.fillRect(-14, -29 + bob, 6, 4);
    ctx.fillRect(-13, -31 + bob, 2, 2);
    ctx.fillRect(-10, -30 + bob, 2, 2);
  } else if (archetype === 'scythian') {
    // Bronze battle axe
    ctx.fillStyle = '#5A3A20';
    ctx.fillRect(-11, -28 + bob, 2, 16);
    ctx.fillStyle = '#CBD3DA';
    ctx.fillRect(-15, -28 + bob, 5, 5);
    ctx.fillStyle = '#E8D5BC';
    ctx.fillRect(-16, -27 + bob, 1, 3);
  } else if (archetype === 'immortal') {
    // Tall crescent halberd / spear
    ctx.fillStyle = '#7A5428';
    ctx.fillRect(-11, -34 + bob, 2, 26);
    ctx.fillStyle = '#F2C96E';
    ctx.fillRect(-13, -37 + bob, 5, 4);
    ctx.fillRect(-12, -39 + bob, 2, 2);
  } else {
    // Extended messenger arm holding scroll
    ctx.fillStyle = pal.skin;
    ctx.fillRect(-10, -20 + bob, 4, 3);
    ctx.fillStyle = '#E8D5BC';
    ctx.fillRect(-12, -23 + bob, 3, 6);
  }

  // Head / distinctive helmet, mask, hood, or tribal bone crest
  const hy = -bodyH - 10 + bob;
  ctx.fillStyle = isBoss ? '#594225' : pal.skin;
  ctx.fillRect(isBoss ? -5 : -4, hy + 2, isBoss ? 10 : 8, 8);
  if (isBoss) {
    // Iron war mask
    ctx.fillStyle = '#0D0908';
    ctx.fillRect(-5, hy + 3, 10, 7);
    // Glowing fierce eyes (crimson in Phase 2!)
    ctx.fillStyle = bossEnraged ? '#FF4D3B' : '#F5B041';
    ctx.fillRect(-4, hy + 5, 3, 2);
    ctx.fillRect(1, hy + 5, 3, 2);
    // Tall horned crown helmet
    ctx.fillStyle = '#D9AE59';
    ctx.fillRect(-6, hy - 3, 12, 6);
    ctx.fillRect(-9, hy - 9, 3, 7);
    ctx.fillRect(6, hy - 9, 3, 7);
    ctx.fillStyle = '#FFF0C2';
    ctx.fillRect(-9, hy - 10, 2, 2);
    ctx.fillRect(7, hy - 10, 2, 2);
    // Tall crimson crest spike
    ctx.fillStyle = bossEnraged ? '#FF3B2E' : '#C92E22';
    ctx.fillRect(-2, hy - 11, 4, 8);
  } else if (archetype === 'persian') {
    // Tall Persian tiara / wrapped crimson headdress with gold band
    ctx.fillStyle = '#8E1E24';
    ctx.fillRect(-5, hy - 4, 10, 7);
    ctx.fillStyle = '#E8B85C';
    ctx.fillRect(-5, hy + 1, 10, 2);
    ctx.fillStyle = '#140C0B';
    ctx.fillRect(-3, hy + 4, 2, 2);
  } else if (archetype === 'cannibal') {
    // Wild dark hair + bone skull crest + glowing fierce eye
    ctx.fillStyle = '#1A130F';
    ctx.fillRect(-5, hy, 10, 4);
    ctx.fillStyle = '#F0E8D8';
    ctx.fillRect(-6, hy - 2, 3, 2);
    ctx.fillRect(3, hy - 2, 3, 2);
    ctx.fillRect(-1, hy - 1, 2, 3);
    // War paint cheek stripe & eyes
    ctx.fillStyle = '#E8E0CF';
    ctx.fillRect(-4, hy + 6, 3, 1);
    ctx.fillStyle = '#FF5F40';
    ctx.fillRect(-3, hy + 4, 2, 1);
  } else if (archetype === 'scythian') {
    // Pointed Scythian felt hood
    ctx.fillStyle = '#294A4D';
    ctx.fillRect(-5, hy - 2, 10, 5);
    ctx.fillRect(-3, hy - 6, 6, 4);
    ctx.fillRect(-1, hy - 8, 3, 2);
    ctx.fillStyle = '#C88D48';
    ctx.fillRect(-5, hy + 2, 10, 1);
    ctx.fillStyle = '#140C0B';
    ctx.fillRect(-3, hy + 4, 2, 2);
  } else if (archetype === 'immortal') {
    // Gleaming golden face mask + indigo hood
    ctx.fillStyle = '#1B1830';
    ctx.fillRect(-5, hy - 3, 10, 6);
    ctx.fillStyle = '#D9AE59';
    ctx.fillRect(-4, hy + 3, 8, 7);
    ctx.fillStyle = '#F5B041';
    ctx.fillRect(-3, hy + 5, 2, 1);
    ctx.fillRect(1, hy + 5, 2, 1);
  } else {
    ctx.fillStyle = '#6E1E1A';
    ctx.fillRect(-5, hy - 2, 10, 5);
    ctx.fillStyle = '#9E2B22';
    ctx.fillRect(-4, hy - 3, 8, 3);
    ctx.fillStyle = '#F0CA78';
    ctx.fillRect(-2, hy - 1, 2, 2);
    ctx.fillStyle = '#140C0B';
    ctx.fillRect(-3, hy + 4, 2, 2);
  }

  ctx.restore();
}

export const PixelArenaCanvas: React.FC<PixelArenaCanvasProps> = ({
  outcome,
  outcomeSeq,
  enemyKilled,
  enemyArchetype,
  enemyName,
  isBoss,
  bossName,
  bossEnraged,
  bossAttackPhase,
  chapter,
  chapterNumber,
  stageInChapter,
  hopliteCount,
  moonLevel,
  eclipseLevel,
  warCryActive,
  wave,
  enemyHp,
  enemyMaxHp,
  popTexts,
  spartaBannerKey,
  runnerProgress,
  equippedWeapon,
  equippedArmor,
  graphicsQuality,
  strings,
  gameOver,
  onStrike,
  onBlock,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const embersRef = useRef<{ x: number; y: number; speed: number; c: string }[]>([]);
  const outcomeTimerRef = useRef<{ type: ArenaOutcome; elapsed: number }>({
    type: 'none',
    elapsed: 0,
  });
  const shockwaveRef = useRef<{ active: boolean; radius: number; x: number; y: number }>({
    active: false,
    radius: 0,
    x: 185,
    y: GROUND_Y - 22,
  });

  const splashDoneRef = useRef(false);

  // Trigger particles and animation states on each new outcome
  useEffect(() => {
    if (outcomeSeq === 0) return;
    outcomeTimerRef.current = { type: outcome, elapsed: 0 };
    splashDoneRef.current = false;

    const q = propsRef.current.graphicsQuality;
    if (q === 'low') return;
    const pMult = q === 'ultra' ? 1.35 : q === 'medium' ? 0.5 : 1;

    if (outcome === 'sparta') {
      shockwaveRef.current = { active: true, radius: 4, x: 186, y: GROUND_Y - 22 };
      const count = Math.round(42 * pMult);
      const burst: Particle[] = [];
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const spd = 45 + Math.random() * 128;
        burst.push({
          x: 186,
          y: GROUND_Y - 22,
          vx: Math.cos(ang) * spd + 45,
          vy: Math.sin(ang) * spd - 24,
          life: 0,
          maxLife: 0.4 + Math.random() * 0.45,
          color: i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? '#F0CA78' : '#DC3426',
          size: i % 4 === 0 ? 3 : 2,
          gravity: 125,
        });
      }
      particlesRef.current.push(...burst);
    } else if (outcome === 'push') {
      const count = Math.round(18 * pMult);
      for (let i = 0; i < count; i++) {
        particlesRef.current.push({
          x: 192,
          y: GROUND_Y - 18,
          vx: 30 + Math.random() * 75,
          vy: -38 + Math.random() * 55,
          life: 0,
          maxLife: 0.34 + Math.random() * 0.25,
          color: i % 2 === 0 ? '#E8D5BC' : '#C69244',
          size: 2,
          gravity: 100,
        });
      }
    } else if (outcome === 'miss') {
      const count = Math.round(24 * pMult);
      for (let i = 0; i < count; i++) {
        particlesRef.current.push({
          x: CLIFF_X - 10 + Math.random() * 18,
          y: GROUND_Y - 2 + Math.random() * 6,
          vx: 8 + Math.random() * 38,
          vy: -12 + Math.random() * 48,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.45,
          color: i % 3 === 0 ? '#8A6756' : i % 2 === 0 ? '#5C443B' : '#2E201C',
          size: i % 5 === 0 ? 3 : 2,
          gravity: 165,
        });
      }
    }
  }, [outcome, outcomeSeq]);

  // Seed rising embers once (up to 48 for Ultra graphics)
  useEffect(() => {
    const arr: { x: number; y: number; speed: number; c: string }[] = [];
    for (let i = 0; i < 48; i++) {
      arr.push({
        x: Math.random() * W,
        y: Math.random() * H,
        speed: 10 + Math.random() * 24,
        c: i % 3 === 0 ? '#F0CA78' : i % 2 === 0 ? '#DC3426' : '#8F1E16',
      });
    }
    embersRef.current = arr;
  }, []);

  // Keep latest props in a ref for smooth 60fps canvas rendering without restarting rAF
  const propsRef = useRef({
    hopliteCount,
    moonLevel,
    eclipseLevel,
    warCryActive,
    isBoss,
    bossEnraged,
    bossAttackPhase,
    enemyKilled,
    enemyArchetype,
    chapter,
    runnerProgress,
    equippedWeapon,
    equippedArmor,
    graphicsQuality,
    gameOver,
  });
  propsRef.current = {
    hopliteCount,
    moonLevel,
    eclipseLevel,
    warCryActive,
    isBoss,
    bossEnraged,
    bossAttackPhase,
    enemyKilled,
    enemyArchetype,
    chapter,
    runnerProgress,
    equippedWeapon,
    equippedArmor,
    graphicsQuality,
    gameOver,
  };

  useEffect(() => {
    if (bossAttackPhase === 'parried') {
      shockwaveRef.current = { active: true, radius: 6, x: 176, y: GROUND_Y - 22 };
      for (let i = 0; i < 24; i++) {
        const ang = (Math.PI * 2 * i) / 24;
        const spd = 35 + Math.random() * 88;
        particlesRef.current.push({
          x: 176,
          y: GROUND_Y - 22,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0,
          maxLife: 0.35 + Math.random() * 0.25,
          color: i % 2 === 0 ? '#FFFFFF' : '#F0CA78',
          size: 2,
          gravity: 80,
        });
      }
    } else if (bossAttackPhase === 'kick') {
      for (let i = 0; i < 22; i++) {
        particlesRef.current.push({
          x: 170,
          y: GROUND_Y - 20,
          vx: -30 - Math.random() * 85,
          vy: -35 + Math.random() * 55,
          life: 0,
          maxLife: 0.38 + Math.random() * 0.25,
          color: i % 2 === 0 ? '#DC3426' : '#F0CA78',
          size: 2,
          gravity: 110,
        });
      }
    }
  }, [bossAttackPhase]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let totalTime = 0;

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      totalTime += dt;
      const animFrame = Math.floor(totalTime * 5);

      const {
        hopliteCount: pHoplites,
        moonLevel: pMoon,
        eclipseLevel: pEclipse,
        warCryActive: pWarCry,
        isBoss: pBoss,
        bossEnraged: pEnraged,
        bossAttackPhase: pBossAtk,
        enemyKilled: pKilled,
        enemyArchetype: pArchetype,
        chapter: pChapter,
        runnerProgress: pRunner,
        equippedWeapon: pWeapon,
        equippedArmor: pArmor,
        graphicsQuality: pQuality,
        gameOver: pGameOver,
      } = propsRef.current;

      outcomeTimerRef.current.elapsed += dt;
      const ot = outcomeTimerRef.current;

      ctx.imageSmoothingEnabled = false;
      ctx.save();

      // Cinematic zoom & shake directly on canvas (never remounts DOM canvas!)
      if (ot.type === 'sparta' && ot.elapsed < 0.48) {
        const t = 1 - ot.elapsed / 0.48;
        const zoom = 1 + t * t * 0.085;
        const shakeX = Math.sin(ot.elapsed * 95) * t * 7;
        const shakeY = Math.cos(ot.elapsed * 78) * t * 4;
        ctx.translate(W / 2 + shakeX, H / 2 + shakeY);
        ctx.scale(zoom, zoom);
        ctx.translate(-W / 2, -H / 2);
      } else if (ot.type === 'push' && ot.elapsed < 0.18) {
        const t = 1 - ot.elapsed / 0.18;
        ctx.translate(Math.sin(ot.elapsed * 110) * t * 4, 0);
      } else if (ot.type === 'miss' && ot.elapsed < 0.34) {
        const t = 1 - ot.elapsed / 0.34;
        ctx.translate(0, Math.sin(ot.elapsed * 40) * t * 4);
      }

      // 1. Ordered 4x4 Bayer Dithered Sky (Chapter-reactive palette + boss enrage)
      const skyPalette =
        pWarCry || pEnraged || pEclipse >= 3
          ? ['#180506', '#3D0909', '#731210', '#B02018', '#DC3E28']
          : pChapter.palette;

      const bandH = 34;
      for (let y = 0; y < H; y += 2) {
        const pos = Math.min(skyPalette.length - 1.001, (y / (bandH * 4)) * (skyPalette.length - 1));
        const idx = Math.floor(pos);
        const frac = pos - idx;
        ctx.fillStyle = skyPalette[idx];
        ctx.fillRect(0, y, W, 2);
        if (frac > 0.08 && idx + 1 < skyPalette.length) {
          ctx.fillStyle = skyPalette[idx + 1];
          for (let x = 0; x < W; x += 2) {
            const threshold = BAYER4[(y >> 1) & 3][(x >> 1) & 3] / 16;
            if (frac > threshold) {
              ctx.fillRect(x, y, 2, 2);
            }
          }
        }
      }

      // 2. Growing Textured 32-bit Bone-Moon
      const moonR = Math.min(68, 30 + pMoon * 5 + (pWarCry ? 4 : 0) + (pEnraged ? 3 : 0));
      const moonX = 166;
      const moonY = 74 - pMoon * 1.5;

      // Soft stepped moon halo (High & Ultra)
      if (pQuality === 'high' || pQuality === 'ultra') {
        if (pQuality === 'ultra') {
          ctx.fillStyle =
            pWarCry || pEnraged
              ? 'rgba(220, 52, 38, 0.14)'
              : 'rgba(240, 202, 120, 0.11)';
          ctx.beginPath();
          ctx.arc(moonX, moonY, moonR + 18, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle =
          pWarCry || pEnraged
            ? 'rgba(220, 52, 38, 0.24)'
            : 'rgba(232, 213, 188, 0.12)';
        ctx.beginPath();
        ctx.arc(moonX, moonY, moonR + 8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Moon disc
      ctx.fillStyle = pEclipse >= 4 ? '#E2B4A4' : pChapter.moonTint;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
      ctx.fill();

      // Pixel crater shading
      ctx.fillStyle = pEclipse >= 4 ? '#BE8B7C' : pChapter.moonCrater;
      const craters = [
        [-0.35, -0.25, 0.22],
        [0.24, -0.15, 0.16],
        [-0.12, 0.32, 0.2],
        [0.32, 0.28, 0.12],
        [-0.45, 0.12, 0.1],
      ];
      craters.forEach(([ox, oy, rr]) => {
        ctx.beginPath();
        ctx.arc(moonX + ox * moonR, moonY + oy * moonR, rr * moonR, 0, Math.PI * 2);
        ctx.fill();
      });
      // Upper crescent highlight
      ctx.fillStyle = '#F7EAD5';
      ctx.beginPath();
      ctx.arc(moonX - moonR * 0.12, moonY - moonR * 0.16, moonR * 0.65, Math.PI * 1.05, Math.PI * 1.9);
      ctx.fill();

      // 3. Distant Drifting Pixel Clouds
      ctx.fillStyle = pWarCry ? 'rgba(84, 10, 10, 0.65)' : 'rgba(42, 11, 11, 0.55)';
      const cloudDrift = (totalTime * 6) % W;
      for (let i = 0; i < 4; i++) {
        const cx = ((i * 96 + cloudDrift) % (W + 80)) - 40;
        const cy = 24 + (i % 2) * 32;
        ctx.fillRect(Math.round(cx), cy, 46, 6);
        ctx.fillRect(Math.round(cx + 8), cy - 4, 28, 4);
      }

      // 4. Parallax Jagged Mountain Ridges (Thermopylae Gorge)
      ctx.fillStyle = '#3B110E';
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, 118);
      ctx.lineTo(42, 92);
      ctx.lineTo(82, 112);
      ctx.lineTo(126, 86);
      ctx.lineTo(176, 116);
      ctx.lineTo(222, 82);
      ctx.lineTo(278, 108);
      ctx.lineTo(W, 92);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      // Nearer ridge silhouette
      ctx.fillStyle = '#1E0E0D';
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, 128);
      ctx.lineTo(58, 108);
      ctx.lineTo(108, 126);
      ctx.lineTo(160, 112);
      ctx.lineTo(205, 130);
      ctx.lineTo(260, 118);
      ctx.lineTo(W, 132);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      // Glowing abyss mist on the right
      const mistGrad = ctx.createLinearGradient(0, GROUND_Y, 0, H);
      mistGrad.addColorStop(0, 'rgba(18, 8, 9, 0)');
      mistGrad.addColorStop(1, pWarCry ? 'rgba(190, 38, 28, 0.45)' : 'rgba(110, 22, 16, 0.35)');
      ctx.fillStyle = mistGrad;
      ctx.fillRect(CLIFF_X - 4, GROUND_Y, W - CLIFF_X + 4, H - GROUND_Y);

      // 5. Rising Pixel Embers (scaled by graphics quality)
      const emberCount =
        pQuality === 'low' ? 0 : pQuality === 'medium' ? 12 : pQuality === 'high' ? 28 : 48;
      for (let i = 0; i < emberCount && i < embersRef.current.length; i++) {
        const em = embersRef.current[i];
        em.y -= em.speed * dt;
        em.x += Math.sin(totalTime * 2 + em.y * 0.05) * 6 * dt;
        if (em.y < -4) {
          em.y = H + 2;
          em.x = Math.random() * W;
        }
        ctx.fillStyle = em.c;
        ctx.fillRect(Math.round(em.x), Math.round(em.y), 2, 2);
      }

      // 6. Sheer Cliff Edge Rock Plateau (Left side ~67%)
      ctx.fillStyle = '#0D0908';
      ctx.fillRect(0, GROUND_Y, CLIFF_X, H - GROUND_Y);
      // Crumbled cliff face silhouette
      ctx.fillStyle = '#1E1614';
      ctx.fillRect(0, GROUND_Y, CLIFF_X - 2, 6);
      ctx.fillRect(CLIFF_X - 10, GROUND_Y + 6, 8, 12);
      ctx.fillRect(CLIFF_X - 18, GROUND_Y + 18, 12, 18);
      // Warm moonlit stone top highlight pixels
      ctx.fillStyle = '#5D443B';
      for (let x = 0; x < CLIFF_X - 4; x += 6) {
        ctx.fillRect(x, GROUND_Y, 4, 2);
      }
      ctx.fillStyle = '#8A6756';
      ctx.fillRect(CLIFF_X - 18, GROUND_Y, 16, 2);
      // Deep stone cracks
      ctx.fillStyle = '#070505';
      ctx.fillRect(44, GROUND_Y + 12, 2, 18);
      ctx.fillRect(118, GROUND_Y + 8, 2, 24);
      ctx.fillRect(184, GROUND_Y + 10, 2, 30);

      // Chiseled cliff rim edge marker right where enemies drop
      ctx.fillStyle = '#B88A44';
      ctx.fillRect(CLIFF_X - 3, GROUND_Y - 1, 3, 2);

      // 7. Growing Phalanx Comrades behind the Hero
      const maxShown = Math.min(6, pHoplites);
      for (let i = maxShown - 1; i >= 0; i--) {
        const compX = 128 - i * 21;
        if (compX < 14) continue;
        drawPixelSpartan(ctx, compX, GROUND_Y, 'idle', animFrame + i, false, i < 3);
      }

      // 8. Main Spartan Hero (supports block, knockback on boss kick, lunge kick!)
      const heroPose: 'idle' | 'kick' | 'push' | 'miss' | 'block' =
        pGameOver
          ? 'miss'
          : pBossAtk === 'parried'
            ? 'block'
            : pBossAtk === 'kick'
              ? 'miss'
              : ot.type === 'sparta' && ot.elapsed < 0.36
                ? 'kick'
                : ot.type === 'push' && ot.elapsed < 0.24
                  ? 'push'
                  : ot.type === 'miss' && ot.elapsed < 0.48
                    ? 'miss'
                    : 'idle';

      const heroOffsetX = pBossAtk === 'kick' ? -16 : pBossAtk === 'parried' ? 4 : 0;
      drawPixelSpartan(
        ctx,
        162 + heroOffsetX,
        GROUND_Y,
        heroPose,
        animFrame,
        true,
        true,
        pWeapon === 'op_fire_sword',
        pArmor === 'op_void_suit'
      );

      // 9. Enemy Messenger / Towering Boss at the cliff edge with stagger-vs-kill physics
      if (!pGameOver) {
        const baseScale = pBoss ? 1.52 : 1.0;
        const baseEx = pBoss ? 202 : 198;
        let ex = baseEx + Math.sin(totalTime * 3) * 1.4;
        let ey = GROUND_Y;
        let eAngle = 0;
        let eScale = baseScale;
        let flail = false;

        // Ground shadow under enemy feet
        if (ot.type === 'none' || !pKilled || ot.elapsed > 0.92) {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
          ctx.fillRect(
            Math.round(ex - (pBoss ? 14 : 9)),
            GROUND_Y - 1,
            pBoss ? 28 : 18,
            3
          );
        }

        // Boss Phase 2 dark rising aura embers
        if (pQuality !== 'low' && pBoss && pEnraged && ot.type === 'none' && Math.random() < (pQuality === 'ultra' ? 0.55 : 0.35)) {
          particlesRef.current.push({
            x: ex + (Math.random() - 0.5) * 26,
            y: GROUND_Y - 6 - Math.random() * 38,
            vx: (Math.random() - 0.5) * 14,
            vy: -22 - Math.random() * 24,
            life: 0,
            maxLife: 0.42,
            color: Math.random() < 0.5 ? '#FF4D3B' : '#F0CA78',
            size: 2,
            gravity: -15,
          });
        }

        const spawnAbyssPlume = (px: number, tint: string) => {
          for (let i = 0; i < 16; i++) {
            particlesRef.current.push({
              x: Math.min(W - 8, Math.max(CLIFF_X + 6, px)) + (Math.random() - 0.5) * 26,
              y: H - 2,
              vx: (Math.random() - 0.5) * 48,
              vy: -36 - Math.random() * 58,
              life: 0,
              maxLife: 0.48 + Math.random() * 0.35,
              color: i % 2 === 0 ? tint : '#6B554E',
              size: i % 3 === 0 ? 4 : 3,
              gravity: 40,
            });
          }
        };

        // Enemy / Boss attack poses (telegraph / lunge strike / parried!) take priority while standing
        if (pBossAtk === 'telegraph') {
          ex = baseEx + 5 + Math.sin(totalTime * 28) * 1.6;
          eAngle = 0.14;
        } else if (pBossAtk === 'kick') {
          ex = pBoss ? 178 : 174; // Lunges right into hero!
          eAngle = -0.18;
        } else if (pBossAtk === 'parried') {
          ex = baseEx + 12;
          eAngle = 0.24;
          flail = true;
        } else if (ot.type === 'sparta' && ot.elapsed < 0.88) {
          if (pKilled) {
            // KILLING BLOW: Dramatic kick -> high soaring tumble -> afterimages -> abyss plume!
            flail = true;
            const hitstop = 0.06;
            if (ot.elapsed < hitstop) {
              ex = baseEx + 4;
              ey = GROUND_Y - 2;
              eAngle = 0.14;
            } else {
              const p = (ot.elapsed - hitstop) / (0.88 - hitstop);
              const launch = (px: number) => ({
                x: baseEx + px * 118,
                y: GROUND_Y - Math.sin(Math.min(1, px * 1.15) * Math.PI) * 56 + px * px * 118,
                a: px * 4.4,
                sc: baseScale * Math.max(0.38, 1 - px * 0.55),
              });
              const g1 = launch(Math.max(0, p - 0.1));
              const g2 = launch(Math.max(0, p - 0.05));
              drawPixelEnemy(ctx, g1.x, g1.y, g1.a, g1.sc, pBoss, pEnraged, animFrame, true, 0.22, pArchetype);
              drawPixelEnemy(ctx, g2.x, g2.y, g2.a, g2.sc, pBoss, pEnraged, animFrame, true, 0.4, pArchetype);
              const cur = launch(p);
              ex = cur.x;
              ey = cur.y;
              eAngle = cur.a;
              eScale = cur.sc;
              if (p > 0.72 && !splashDoneRef.current) {
                splashDoneRef.current = true;
                spawnAbyssPlume(ex, '#DC3426');
              }
            }
          } else {
            // NON-LETHAL HIT: Heavy recoil stagger ON the cliff (no fake respawn!)
            const p = Math.min(1, ot.elapsed / 0.45);
            const recoil = Math.sin(p * Math.PI);
            ex = baseEx + recoil * 16;
            ey = GROUND_Y - recoil * 4;
            eAngle = recoil * 0.28;
          }
        } else if (ot.type === 'push' && ot.elapsed < 0.6) {
          if (pKilled) {
            flail = true;
            const p = ot.elapsed / 0.6;
            ex = baseEx + p * 78;
            ey = GROUND_Y - Math.sin(Math.min(1, p * 1.4) * Math.PI) * 14 + p * p * 102;
            eAngle = p * 2.4;
            eScale = baseScale * (1 - p * 0.35);
            if (p > 0.78 && !splashDoneRef.current) {
              splashDoneRef.current = true;
              spawnAbyssPlume(ex, '#C9B396');
            }
          } else {
            const p = Math.min(1, ot.elapsed / 0.34);
            const recoil = Math.sin(p * Math.PI);
            ex = baseEx + recoil * 9;
            eAngle = recoil * 0.14;
          }
        } else if (ot.type === 'miss' && ot.elapsed < 0.82 && !pBoss) {
          // Regular messenger slips off cliff on miss
          flail = true;
          const p = ot.elapsed / 0.82;
          if (p < 0.26) {
            const tp = p / 0.26;
            ex = baseEx + tp * 14;
            ey = GROUND_Y + Math.sin(tp * Math.PI * 3) * 1.5;
            eAngle = tp * 0.38;
          } else {
            const fp = (p - 0.26) / 0.74;
            const bump = fp > 0.3 && fp < 0.48 ? -Math.sin(((fp - 0.3) / 0.18) * Math.PI) * 8 : 0;
            ex = baseEx + 14 + fp * 38;
            ey = GROUND_Y + fp * fp * 104 + bump;
            eAngle = 0.38 + fp * 2.7;
            eScale = baseScale * (1 - fp * 0.32);
            if (fp > 0.75 && !splashDoneRef.current) {
              splashDoneRef.current = true;
              spawnAbyssPlume(ex, '#8A6756');
            }
          }
        } else if (ot.type === 'miss' && ot.elapsed < 0.55 && pBoss) {
          // Boss mocks & stands firm on miss instead of slipping off!
          ex = baseEx - 4;
          eAngle = -0.06;
        } else {
          ex = baseEx - 2 + pRunner * 9;
        }

        drawPixelEnemy(ctx, ex, ey, eAngle, eScale, pBoss, pEnraged, animFrame, flail, 1, pArchetype);
      }

      // 10. Pixel Shockwave Ring on "ЭТО СПАРТА!" (disabled on Low graphics)
      if (pQuality !== 'low' && shockwaveRef.current.active) {
        const sw = shockwaveRef.current;
        sw.radius += dt * 165;
        const alpha = Math.max(0, 1 - sw.radius / (pQuality === 'ultra' ? 88 : 72));
        if (alpha <= 0) {
          sw.active = false;
        } else {
          ctx.strokeStyle = `rgba(240, 202, 120, ${alpha.toFixed(2)})`;
          ctx.lineWidth = pQuality === 'ultra' ? 4 : 3;
          ctx.beginPath();
          ctx.arc(sw.x, sw.y, Math.round(sw.radius), 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // 11. Pixel Particle Bursts
      const alive: Particle[] = [];
      particlesRef.current.forEach((p) => {
        p.life += dt;
        if (p.life < p.maxLife) {
          p.vy += p.gravity * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          ctx.fillStyle = p.color;
          ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
          alive.push(p);
        }
      });
      particlesRef.current = alive;

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const hpPercent = enemyMaxHp > 0 ? Math.max(0, Math.min(100, (enemyHp / enemyMaxHp) * 100)) : 0;

  return (
    <div className="pixel-panel relative overflow-hidden bg-[#090606] select-none">
      {/* Top minimal battle header strip with Chapter, Stage & Boss progress */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#090606] bg-basalt px-4 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 min-w-0">
          <span className="font-display text-sm font-bold tracking-wider text-parchment whitespace-nowrap">
            {strings.chapterLabel} {chapterNumber} · {strings.levelLabel} {wave}
          </span>
          <span className="text-ash" aria-hidden="true">·</span>
          {isBoss ? (
            <span className="inline-flex flex-wrap items-center gap-1.5">
              <span className="border border-crimson-bright/80 bg-crimson/40 px-1.5 py-0.5 font-display text-[10px] font-bold tracking-wider text-parchment uppercase whitespace-nowrap">
                {strings.finalBossBadge}
              </span>
              <span
                className={`font-semibold whitespace-nowrap ${
                  bossEnraged ? 'text-crimson-bright' : 'text-bronze-light'
                }`}
              >
                {bossName}
                {bossEnraged ? ` (${strings.enragedLabel})` : ''}
              </span>
            </span>
          ) : (
            <span className="font-medium text-ash whitespace-nowrap">
              {enemyName} · {chapter.name} ({stageInChapter}/5)
            </span>
          )}
        </div>

        {/* Enemy HP bar */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="font-mono text-[11px] tabular-nums text-ash hidden sm:inline">
            {Math.ceil(enemyHp)}/{Math.ceil(enemyMaxHp)}
          </span>
          <div className="pixel-well h-3 w-24 overflow-hidden bg-[#110B0A] sm:w-32">
            <div
              className={`h-full transition-transform duration-150 origin-left ${
                isBoss
                  ? bossEnraged
                    ? 'bg-crimson-bright'
                    : 'bg-bronze'
                  : 'bg-crimson-bright'
              }`}
              style={{ transform: `scaleX(${hpPercent / 100})` }}
            />
          </div>
        </div>
      </div>

      {/* Clickable 32-bit Pixel Canvas (left-click strike, right-click block!) */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Нанести удар по гонцу"
        onClick={onStrike}
        onContextMenu={(e) => {
          e.preventDefault();
          onBlock();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            onStrike();
          }
        }}
        className="relative cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-bronze"
      >
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          className={`pixel-canvas block aspect-[320/176] w-full ${
            graphicsQuality === 'ultra' ? 'contrast-[1.06] saturate-[1.12]' : ''
          }`}
        />

        {/* Delicate retro CRT scanline sheen (High & Ultra) */}
        {(graphicsQuality === 'high' || graphicsQuality === 'ultra') && (
          <div
            className={`pixel-scanlines pointer-events-none absolute inset-0 ${
              graphicsQuality === 'ultra' ? 'opacity-80' : 'opacity-65'
            }`}
          />
        )}

        {/* Crimson flash overlay on "ЭТО СПАРТА!" */}
        {outcome === 'sparta' && spartaBannerKey > 0 && (
          <div
            key={`flash-${spartaBannerKey}`}
            className="sparta-crimson-flash pointer-events-none absolute inset-0 bg-crimson-bright"
          />
        )}

        {/* Enemy / Boss incoming attack alert overlay */}
        {bossAttackPhase === 'telegraph' && !gameOver && (
          <div className="pointer-events-none absolute left-1/2 top-4 z-20 -translate-x-1/2 border-2 border-[#090606] bg-crimson px-4 py-1.5 font-display text-sm font-bold tracking-wider text-parchment shadow-lg whitespace-nowrap sm:text-base">
            {isBoss ? strings.statusBossTelegraph : strings.statusEnemyTelegraph}
          </div>
        )}

        {/* Monumental "THIS IS SPARTA!" floating banner */}
        {outcome === 'sparta' && spartaBannerKey > 0 && (
          <div
            key={`banner-${spartaBannerKey}`}
            className="sparta-cry-banner pointer-events-none absolute left-1/2 top-[34%] z-20 whitespace-nowrap font-display text-4xl font-bold tracking-wider text-bronze-light sm:text-5xl"
            style={{
              textShadow: '0 4px 0 #56100B, 0 0 24px rgba(220, 52, 38, 0.85)',
            }}
          >
            {strings.spartaCry}
          </div>
        )}

        {/* Floating glory / parry / miss feedback texts */}
        {popTexts.map((pop) => (
          <div
            key={pop.id}
            className={`float-glory-text pointer-events-none absolute left-[62%] top-[48%] z-20 whitespace-nowrap font-display font-bold tracking-wide ${
              pop.kind === 'sparta' || pop.kind === 'parry'
                ? 'text-2xl text-bronze-light sm:text-3xl'
                : pop.kind === 'miss'
                  ? 'text-lg text-[#E07A72] sm:text-xl'
                  : 'text-xl text-parchment'
            }`}
            style={{ textShadow: '0 2px 0 #090606' }}
          >
            {pop.label}
          </div>
        ))}
      </div>
    </div>
  );
};
