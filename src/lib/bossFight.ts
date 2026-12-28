// Unified enemy attack logic: ALL enemies & bosses telegraph strikes on a live timer,
// and the hero can block/parry every incoming hit!

export type BossAttackPhase = 'idle' | 'telegraph' | 'kick' | 'parried';

export interface BossAttackState {
  phase: BossAttackPhase;
  timer: number; // Countdown in seconds for current phase
  duration: number; // Total duration of current phase (for progress bar)
  cooldown: number; // Remaining seconds until next enemy windup when phase === 'idle'
  cooldownMax: number; // Total cooldown duration (for readiness bar)
}

export function getEnemyAttackCooldown(
  isBoss: boolean,
  chapterNumber: number,
  enraged: boolean
): number {
  if (isBoss) {
    const base = Math.max(1.5, 1.85 - (chapterNumber - 1) * 0.08);
    return enraged ? Math.max(1.3, base - 0.2) : base;
  }
  return Math.max(1.5, 2.0 - (chapterNumber - 1) * 0.08);
}

export function getEnemyTelegraphDuration(
  isBoss: boolean,
  chapterNumber: number,
  enraged: boolean
): number {
  if (isBoss) {
    const base = Math.max(0.75, 0.95 - (chapterNumber - 1) * 0.04);
    return enraged ? Math.max(0.68, base - 0.08) : base;
  }
  return Math.max(0.78, 0.98 - (chapterNumber - 1) * 0.04);
}

export function createInitialBossAttack(
  isBoss = false,
  chapterNumber = 1,
  enraged = false
): BossAttackState {
  const cd = getEnemyAttackCooldown(isBoss, chapterNumber, enraged);
  return {
    phase: 'idle',
    timer: 0,
    duration: 1,
    cooldown: cd,
    cooldownMax: cd,
  };
}

export function triggerEnemyTelegraph(
  isBoss: boolean,
  chapterNumber: number,
  enraged: boolean
): BossAttackState {
  const dur = getEnemyTelegraphDuration(isBoss, chapterNumber, enraged);
  const cd = getEnemyAttackCooldown(isBoss, chapterNumber, enraged);
  return {
    phase: 'telegraph',
    timer: dur,
    duration: dur,
    cooldown: cd,
    cooldownMax: cd,
  };
}

