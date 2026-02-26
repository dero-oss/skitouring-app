import { useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import type { FilterState, Aspect, SkiDifficulty, AlpineDifficulty, TerrainType, Country, WeatherConditionFilter } from '../types/itinerary';
import { DEFAULT_FILTERS } from '../types/itinerary';
import { AspectRose } from './AspectRose';
import { DANGER_COLORS, DANGER_LABELS } from '../utils/dangerLevel';
import type { DangerLevel } from '../types/avalanche';

interface Props {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  resultCount: number;
  weatherLoading?: boolean;
}

const SKI_DIFFICULTIES: SkiDifficulty[] = ['MS', 'BS', 'OS', 'MSA', 'BSA', 'OSA'];
const SKI_DIFFICULTY_LABELS: Record<SkiDifficulty, string> = {
  MS: 'MS', BS: 'BS', OS: 'OS', MSA: 'MSA', BSA: 'BSA', OSA: 'OSA',
};
const SKI_DIFFICULTY_DESC: Record<SkiDifficulty, string> = {
  MS: 'Easy ski', BS: 'Intermediate', OS: 'Advanced', MSA: 'Easy ski+climb', BSA: 'Int. ski+climb', OSA: 'Adv. ski+climb',
};

const ALPINE_DIFFICULTIES: (AlpineDifficulty | 'none')[] = ['none', 'F', 'PD', 'AD', 'D', 'TD', 'ED'];
const ALPINE_LABELS: Record<string, string> = {
  none: 'None', F: 'F', PD: 'PD', AD: 'AD', D: 'D', TD: 'TD', ED: 'ED',
};

const TERRAIN_TYPES: TerrainType[] = ['couloir', 'forest', 'open_slope', 'glacier', 'ski_area', 'ridge', 'bowl'];
const TERRAIN_LABELS: Record<TerrainType, string> = {
  couloir: 'Couloir', forest: 'Forest', open_slope: 'Open slope', glacier: 'Glacier',
  ski_area: 'Ski area', ridge: 'Ridge', bowl: 'Bowl',
};
const TERRAIN_ICONS: Record<TerrainType, string> = {
  couloir: '🏔️', forest: '🌲', open_slope: '⛷️', glacier: '🧊',
  ski_area: '🚡', ridge: '⛰️', bowl: '🥣',
};

const DANGER_LEVELS: DangerLevel[] = [1, 2, 3, 4, 5];

function RangeSlider({
  label, min, max, value, onValueChange, step = 50, unit = 'm',
}: {
  label: string; min: number; max: number; value: number; onValueChange: (v: number) => void; step?: number; unit?: string;
}) {
  return (
    <div>
      <div className="flex justify-between text-xs text-gray-500 mb-1">
        <span>{label}</span>
        <span className="font-medium text-gray-700">≤ {value.toLocaleString()}{unit}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onValueChange(Number(e.target.value))}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
      />
      <div className="flex justify-between text-xs text-gray-400 mt-0.5">
        <span>{min}{unit}</span>
        <span>{max}{unit}</span>
      </div>
    </div>
  );
}

function AltitudeRangeSlider({
  label, min, max, valueMin, valueMax, onChangeMin, onChangeMax,
}: {
  label: string; min: number; max: number; valueMin: number; valueMax: number;
  onChangeMin: (v: number) => void; onChangeMax: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex justify-between text-xs text-gray-500 mb-1">
        <span>{label}</span>
        <span className="font-medium text-gray-700">{valueMin.toLocaleString()}–{valueMax.toLocaleString()}m</span>
      </div>
      <div className="space-y-1">
        <input
          type="range" min={min} max={max} step={100} value={valueMin}
          onChange={(e) => onChangeMin(Math.min(Number(e.target.value), valueMax - 100))}
          className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-400"
        />
        <input
          type="range" min={min} max={max} step={100} value={valueMax}
          onChange={(e) => onChangeMax(Math.max(Number(e.target.value), valueMin + 100))}
          className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
        />
      </div>
    </div>
  );
}

export function FilterPanel({ filters, onChange, resultCount, weatherLoading }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const isModified = JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS);

  const update = <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    onChange({ ...filters, [key]: value });
  };

  const toggleArray = <T,>(arr: T[], item: T): T[] =>
    arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];

  const reset = () => onChange(DEFAULT_FILTERS);

  const content = (
    <div className="space-y-5 p-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-gray-800 flex items-center gap-2">
          <SlidersHorizontal size={16} /> Filters
        </h2>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">{resultCount} routes</span>
          {isModified && (
            <button onClick={reset} className="text-xs text-blue-600 hover:text-blue-800 underline">
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Country */}
      <div>
        <p className="text-xs font-medium text-gray-600 mb-2 uppercase tracking-wide">Country</p>
        <div className="flex gap-2">
          {(['IT', 'CH'] as Country[]).map((c) => (
            <button
              key={c}
              onClick={() => update('countries', toggleArray(filters.countries, c))}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                filters.countries.includes(c)
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-200 hover:border-blue-300'
              }`}
            >
              {c === 'IT' ? '🇮🇹 Italy' : '🇨🇭 Switzerland'}
            </button>
          ))}
        </div>
      </div>

      {/* Avalanche Danger */}
      <div>
        <p className="text-xs font-medium text-gray-600 mb-2 uppercase tracking-wide">Max Avalanche Danger</p>
        <div className="flex gap-1.5">
          {DANGER_LEVELS.map((level) => {
            const isSelected = filters.maxDangerLevel === level;
            const isDimmed = filters.maxDangerLevel !== null && level > filters.maxDangerLevel;
            return (
              <button
                key={level}
                onClick={() => update('maxDangerLevel', isSelected ? null : level)}
                className={`flex-1 py-2 rounded-lg text-xs font-bold border-2 transition-all ${
                  isDimmed ? 'opacity-30' : ''
                }`}
                style={{
                  backgroundColor: isSelected ? DANGER_COLORS[level] : 'transparent',
                  borderColor: DANGER_COLORS[level],
                  color: isSelected ? (level === 2 ? '#1a1a1a' : '#fff') : DANGER_COLORS[level],
                }}
                title={DANGER_LABELS[level]}
              >
                {level}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-gray-400 mt-1">
          {filters.maxDangerLevel === null
            ? 'Showing all danger levels'
            : `Showing danger ≤ ${filters.maxDangerLevel} (${DANGER_LABELS[filters.maxDangerLevel as DangerLevel]})`}
        </p>
      </div>

      {/* Weather Conditions */}
      <div>
        <p className="text-xs font-medium text-gray-600 mb-2 uppercase tracking-wide">
          Weather {weatherLoading && <span className="text-gray-400 normal-case">(loading...)</span>}
        </p>
        <div className="space-y-3">
          {/* Condition chips */}
          <div className="flex gap-1.5">
            {([
              { value: 'any' as const, label: 'Any', icon: '🌤️' },
              { value: 'fair' as const, label: 'Fair', icon: '☀️' },
              { value: 'snow' as const, label: 'Snow', icon: '🌨️' },
            ]).map((opt) => (
              <button
                key={opt.value}
                onClick={() => update('weatherCondition', opt.value as WeatherConditionFilter)}
                className={`flex-1 px-2 py-1.5 rounded-lg text-xs font-medium border transition-colors text-center ${
                  filters.weatherCondition === opt.value
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-sky-300'
                }`}
              >
                {opt.icon} {opt.label}
              </button>
            ))}
          </div>
          {/* Wind speed */}
          <div>
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Max wind speed</span>
              <span className="font-medium text-gray-700">
                {filters.maxWindSpeed === null ? 'Any' : `≤ ${filters.maxWindSpeed} km/h`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="range"
                min={0}
                max={100}
                step={10}
                value={filters.maxWindSpeed ?? 100}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  update('maxWindSpeed', v >= 100 ? null : v);
                }}
                className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-sky-600"
              />
            </div>
            <div className="flex justify-between text-xs text-gray-400 mt-0.5">
              <span>0</span>
              <span>100+ km/h</span>
            </div>
          </div>
        </div>
      </div>

      {/* Altitude */}
      <div className="space-y-3">
        <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">Altitude</p>
        <AltitudeRangeSlider
          label="Start altitude"
          min={0} max={3500}
          valueMin={filters.startAltitudeMin}
          valueMax={filters.startAltitudeMax}
          onChangeMin={(v) => update('startAltitudeMin', v)}
          onChangeMax={(v) => update('startAltitudeMax', v)}
        />
        <AltitudeRangeSlider
          label="Summit altitude"
          min={1000} max={4500}
          valueMin={filters.summitAltitudeMin}
          valueMax={filters.summitAltitudeMax}
          onChangeMin={(v) => update('summitAltitudeMin', v)}
          onChangeMax={(v) => update('summitAltitudeMax', v)}
        />
        <RangeSlider
          label="Max elevation gain (D+)"
          min={200} max={2500}
          value={filters.elevationGainMax}
          onValueChange={(v) => update('elevationGainMax', v)}
        />
      </div>

      {/* Aspect */}
      <div>
        <p className="text-xs font-medium text-gray-600 mb-2 uppercase tracking-wide">Aspect (exposure)</p>
        <div className="flex justify-center">
          <AspectRose
            selected={filters.aspects}
            onChange={(aspects) => update('aspects', aspects as Aspect[])}
          />
        </div>
      </div>

      {/* Ski Difficulty */}
      <div>
        <p className="text-xs font-medium text-gray-600 mb-2 uppercase tracking-wide">Ski Difficulty</p>
        <div className="grid grid-cols-3 gap-1.5">
          {SKI_DIFFICULTIES.map((d) => (
            <button
              key={d}
              onClick={() => update('skiDifficulties', toggleArray(filters.skiDifficulties, d) as SkiDifficulty[])}
              className={`px-2 py-1.5 rounded-lg text-xs font-medium border transition-colors text-center ${
                filters.skiDifficulties.includes(d)
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-200 hover:border-blue-300'
              }`}
              title={SKI_DIFFICULTY_DESC[d]}
            >
              {SKI_DIFFICULTY_LABELS[d]}
            </button>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-1">MS=Easy · BS=Medium · OS=Hard + A=alpine</p>
      </div>

      {/* Alpine Difficulty */}
      <div>
        <p className="text-xs font-medium text-gray-600 mb-2 uppercase tracking-wide">Alpine Difficulty</p>
        <div className="flex flex-wrap gap-1.5">
          {ALPINE_DIFFICULTIES.map((d) => (
            <button
              key={d}
              onClick={() => update('alpineDifficulties', toggleArray(filters.alpineDifficulties, d as AlpineDifficulty | 'none') as (AlpineDifficulty | 'none')[])}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                filters.alpineDifficulties.includes(d as AlpineDifficulty | 'none')
                  ? 'bg-purple-600 text-white border-purple-600'
                  : 'bg-white text-gray-700 border-gray-200 hover:border-purple-300'
              }`}
            >
              {ALPINE_LABELS[d]}
            </button>
          ))}
        </div>
      </div>

      {/* Terrain */}
      <div>
        <p className="text-xs font-medium text-gray-600 mb-2 uppercase tracking-wide">Terrain Type</p>
        <div className="grid grid-cols-2 gap-1.5">
          {TERRAIN_TYPES.map((t) => (
            <button
              key={t}
              onClick={() => update('terrain', toggleArray(filters.terrain, t) as TerrainType[])}
              className={`px-2 py-1.5 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1.5 ${
                filters.terrain.includes(t)
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-gray-700 border-gray-200 hover:border-emerald-300'
              }`}
            >
              <span>{TERRAIN_ICONS[t]}</span>
              <span>{TERRAIN_LABELS[t]}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile trigger button */}
      <div className="lg:hidden fixed bottom-4 right-4 z-30">
        <button
          onClick={() => setMobileOpen(true)}
          className="bg-blue-600 text-white rounded-full p-4 shadow-lg flex items-center gap-2"
        >
          <SlidersHorizontal size={20} />
          {isModified && <span className="text-sm font-medium">Filtered</span>}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="relative ml-auto w-80 max-w-full bg-white h-full overflow-y-auto shadow-xl">
            <div className="sticky top-0 bg-white z-10 px-4 py-3 border-b flex items-center justify-between">
              <span className="font-semibold">Filters</span>
              <button onClick={() => setMobileOpen(false)}>
                <X size={20} />
              </button>
            </div>
            {content}
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden lg:block w-72 flex-shrink-0 bg-white border-r border-gray-200 overflow-y-auto h-full">
        {content}
      </div>
    </>
  );
}
