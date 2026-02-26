import type { DangerLevel } from '../types/avalanche';

export const DANGER_COLORS: Record<DangerLevel, string> = {
  1: '#78C244',
  2: '#F4E02B',
  3: '#F07F2D',
  4: '#E03020',
  5: '#1A1A1A',
};

export const DANGER_LABELS: Record<DangerLevel, string> = {
  1: 'Low',
  2: 'Moderate',
  3: 'Considerable',
  4: 'High',
  5: 'Very High',
};

export const DANGER_TEXT_COLORS: Record<DangerLevel, string> = {
  1: 'text-white',
  2: 'text-gray-900',
  3: 'text-white',
  4: 'text-white',
  5: 'text-white',
};

export function getDangerBgClass(level: DangerLevel): string {
  const map: Record<DangerLevel, string> = {
    1: 'bg-green-500',
    2: 'bg-yellow-400',
    3: 'bg-orange-500',
    4: 'bg-red-600',
    5: 'bg-gray-900',
  };
  return map[level] ?? 'bg-gray-400';
}

export function getDangerForAltitude(
  dangerAboveTreeline: DangerLevel,
  dangerBelowTreeline: DangerLevel,
  treeline: number,
  altitude: number
): DangerLevel {
  return altitude >= treeline ? dangerAboveTreeline : dangerBelowTreeline;
}
