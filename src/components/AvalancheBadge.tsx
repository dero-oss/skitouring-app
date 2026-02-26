import type { DangerLevel } from '../types/avalanche';
import { DANGER_COLORS, DANGER_LABELS } from '../utils/dangerLevel';

interface Props {
  level: DangerLevel;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export function AvalancheBadge({ level, size = 'md', showLabel = true }: Props) {
  const textSize = size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-sm';
  const padding = size === 'sm' ? 'px-2 py-0.5' : size === 'lg' ? 'px-3 py-1.5' : 'px-2.5 py-1';
  const textColor = level === 2 ? 'text-gray-900' : 'text-white';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-semibold ${textSize} ${padding} ${textColor}`}
      style={{ backgroundColor: DANGER_COLORS[level] }}
      title={`Avalanche Danger: ${DANGER_LABELS[level]}`}
    >
      <span className="font-bold">{level}</span>
      {showLabel && <span>{DANGER_LABELS[level]}</span>}
    </span>
  );
}

interface LoadingProps {
  size?: 'sm' | 'md' | 'lg';
}

export function AvalancheBadgeLoading({ size = 'md' }: LoadingProps) {
  const textSize = size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-sm';
  const padding = size === 'sm' ? 'px-2 py-0.5' : size === 'lg' ? 'px-3 py-1.5' : 'px-2.5 py-1';
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full ${textSize} ${padding} bg-gray-200 text-gray-500 animate-pulse`}
    >
      — —
    </span>
  );
}
