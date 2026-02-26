import { Link } from 'react-router-dom';
import { ArrowUp, Mountain, Clock, ExternalLink } from 'lucide-react';
import type { Itinerary } from '../types/itinerary';
import type { RegionBulletin } from '../types/avalanche';
import { AvalancheBadge, AvalancheBadgeLoading } from './AvalancheBadge';
import { getDangerForAltitude } from '../utils/dangerLevel';
import { WeatherSummary } from './WeatherWidget';

const TERRAIN_ICONS: Record<string, string> = {
  couloir: '🏔️', forest: '🌲', open_slope: '⛷️', glacier: '🧊',
  ski_area: '🚡', ridge: '⛰️', bowl: '🥣',
};

const SKI_DIFF_COLORS: Record<string, string> = {
  MS: 'bg-green-100 text-green-800',
  BS: 'bg-blue-100 text-blue-800',
  OS: 'bg-orange-100 text-orange-800',
  MSA: 'bg-green-100 text-green-900',
  BSA: 'bg-blue-100 text-blue-900',
  OSA: 'bg-red-100 text-red-900',
};

interface Props {
  itinerary: Itinerary;
  bulletin: RegionBulletin | null;
  bulletinLoading: boolean;
}

export function ItineraryCard({ itinerary: it, bulletin, bulletinLoading }: Props) {
  const dangerLevel = bulletin
    ? getDangerForAltitude(
        bulletin.dangerAboveTreeline,
        bulletin.dangerBelowTreeline,
        bulletin.treeline,
        it.summitAltitude
      )
    : null;

  return (
    <Link
      to={`/route/${it.id}`}
      className="bg-white rounded-2xl border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all overflow-hidden group block"
    >
      {/* Header strip colored by danger */}
      <div
        className="h-1.5 w-full"
        style={{
          backgroundColor: dangerLevel
            ? ['', '#78C244', '#F4E02B', '#F07F2D', '#E03020', '#1A1A1A'][dangerLevel]
            : '#e5e7eb',
        }}
      />

      <div className="p-4">
        {/* Title row */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 text-sm leading-tight group-hover:text-blue-700 transition-colors line-clamp-2">
              {it.name}
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              {it.region} · {it.country === 'IT' ? '🇮🇹' : '🇨🇭'}
            </p>
          </div>
          <div className="flex-shrink-0">
            {bulletinLoading ? (
              <AvalancheBadgeLoading size="sm" />
            ) : dangerLevel ? (
              <AvalancheBadge level={dangerLevel} size="sm" showLabel={false} />
            ) : (
              <span className="text-xs text-gray-400">—</span>
            )}
          </div>
        </div>

        {/* Stats row */}
        <div className="flex flex-wrap gap-x-3 gap-y-1 mb-3 text-xs text-gray-600">
          <span className="flex items-center gap-1">
            <Mountain size={11} className="text-gray-400" />
            {it.startAltitude.toLocaleString()}–{it.summitAltitude.toLocaleString()}m
          </span>
          <span className="flex items-center gap-1">
            <ArrowUp size={11} className="text-gray-400" />
            D+ {it.elevationGain.toLocaleString()}m
          </span>
          <span className="flex items-center gap-1">
            <Clock size={11} className="text-gray-400" />
            {it.duration}
          </span>
        </div>

        {/* Badges row */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${SKI_DIFF_COLORS[it.skiDifficulty]}`}>
            🎿 {it.skiDifficulty}
          </span>
          {it.alpineDifficulty && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 font-medium">
              🧗 {it.alpineDifficulty}
            </span>
          )}
          {it.terrain.slice(0, 3).map((t) => (
            <span key={t} className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
              {TERRAIN_ICONS[t]}
            </span>
          ))}
        </div>

        {/* Weather summary + source */}
        <div className="border-t border-gray-100 pt-2 flex items-center justify-between">
          <WeatherSummary lat={it.lat} lon={it.lon} elevation={it.summitAltitude} />
          <span className="text-xs text-gray-400 flex items-center gap-1 flex-shrink-0">
            via {it.source}
            <ExternalLink size={10} className="text-gray-300 group-hover:text-blue-400 transition-colors" />
          </span>
        </div>
      </div>
    </Link>
  );
}
