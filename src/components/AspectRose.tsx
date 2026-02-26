import type { Aspect } from '../types/itinerary';

const ASPECTS: { key: Aspect; label: string; angle: number }[] = [
  { key: 'N', label: 'N', angle: 0 },
  { key: 'NE', label: 'NE', angle: 45 },
  { key: 'E', label: 'E', angle: 90 },
  { key: 'SE', label: 'SE', angle: 135 },
  { key: 'S', label: 'S', angle: 180 },
  { key: 'SW', label: 'SW', angle: 225 },
  { key: 'W', label: 'W', angle: 270 },
  { key: 'NW', label: 'NW', angle: 315 },
];

interface Props {
  selected: Aspect[];
  onChange: (aspects: Aspect[]) => void;
  readOnly?: boolean;
  highlightedAspects?: Aspect[]; // for displaying route aspects
}

export function AspectRose({ selected, onChange, readOnly = false, highlightedAspects }: Props) {
  const displayAspects = highlightedAspects ?? selected;
  const size = 120;
  const center = size / 2;
  const outerR = 50;
  const innerR = 20;

  const toggle = (aspect: Aspect) => {
    if (readOnly) return;
    if (selected.includes(aspect)) {
      onChange(selected.filter((a) => a !== aspect));
    } else {
      onChange([...selected, aspect]);
    }
  };

  return (
    <div className="flex flex-col items-center gap-1">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className={readOnly ? '' : 'cursor-pointer'}
      >
        {/* Background circle */}
        <circle cx={center} cy={center} r={outerR} fill="#f3f4f6" stroke="#d1d5db" strokeWidth="1" />
        <circle cx={center} cy={center} r={innerR} fill="white" />

        {/* Segments */}
        {ASPECTS.map(({ key, angle }) => {
          const isActive = displayAspects.includes(key);
          const rad = (angle - 22.5) * (Math.PI / 180);
          const rad2 = (angle + 22.5) * (Math.PI / 180);

          const x1 = center + innerR * Math.sin(rad);
          const y1 = center - innerR * Math.cos(rad);
          const x2 = center + outerR * Math.sin(rad);
          const y2 = center - outerR * Math.cos(rad);
          const x3 = center + outerR * Math.sin(rad2);
          const y3 = center - outerR * Math.cos(rad2);
          const x4 = center + innerR * Math.sin(rad2);
          const y4 = center - innerR * Math.cos(rad2);

          return (
            <path
              key={key}
              d={`M ${x1} ${y1} L ${x2} ${y2} A ${outerR} ${outerR} 0 0 1 ${x3} ${y3} L ${x4} ${y4} A ${innerR} ${innerR} 0 0 0 ${x1} ${y1} Z`}
              fill={
                isActive
                  ? readOnly
                    ? '#3b82f6'
                    : '#1d4ed8'
                  : '#e5e7eb'
              }
              stroke="white"
              strokeWidth="1.5"
              onClick={() => toggle(key)}
              className={readOnly ? '' : 'hover:opacity-80 transition-opacity'}
            />
          );
        })}

        {/* Labels */}
        {ASPECTS.map(({ key, angle }) => {
          const r = outerR + 10;
          const rad = angle * (Math.PI / 180);
          const x = center + r * Math.sin(rad);
          const y = center - r * Math.cos(rad);
          return (
            <text
              key={key}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="9"
              fontWeight={key === 'N' ? 'bold' : 'normal'}
              fill="#374151"
            >
              {key}
            </text>
          );
        })}
      </svg>
      {!readOnly && selected.length > 0 && (
        <button
          onClick={() => onChange([])}
          className="text-xs text-gray-500 hover:text-red-500 underline"
        >
          Clear
        </button>
      )}
    </div>
  );
}
