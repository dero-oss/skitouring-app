import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ArrowUp, Mountain, Clock, ExternalLink, AlertTriangle, Info } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { useAvalancheBulletins, useBulletinForRoute } from '../hooks/useAvalanche';
import { WeatherWidget } from '../components/WeatherWidget';
import { AvalancheBadge, AvalancheBadgeLoading } from '../components/AvalancheBadge';
import { AspectRose } from '../components/AspectRose';
import { getDangerForAltitude } from '../utils/dangerLevel';
import type { Itinerary, Aspect } from '../types/itinerary';
import itinerariesData from '../data/itineraries.json';
import 'leaflet/dist/leaflet.css';

// Fix leaflet default icons in Vite
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const ALL_ITINERARIES = itinerariesData as Itinerary[];

const TERRAIN_LABELS: Record<string, string> = {
  couloir: '🏔️ Couloir', forest: '🌲 Forest', open_slope: '⛷️ Open slope',
  glacier: '🧊 Glacier', ski_area: '🚡 Ski area', ridge: '⛰️ Ridge', bowl: '🥣 Bowl',
};

const PROBLEM_LABELS: Record<string, string> = {
  new_snow: 'New snow', wind_slab: 'Wind slab', persistent_weak_layers: 'Persistent weak layers',
  wet_snow: 'Wet snow', gliding_snow: 'Gliding snow', cornices: 'Cornices', favourable_situation: 'Favourable',
};

export function Detail() {
  const { id } = useParams<{ id: string }>();
  const itinerary = ALL_ITINERARIES.find((it) => it.id === id);
  const { bulletins, loading: bulletinsLoading } = useAvalancheBulletins();
  const bulletin = useBulletinForRoute(bulletins, itinerary?.avalancheRegion ?? '');

  if (!itinerary) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <p className="text-gray-500">Route not found.</p>
        <Link to="/" className="text-blue-600 underline flex items-center gap-1">
          <ArrowLeft size={16} /> Back to search
        </Link>
      </div>
    );
  }

  const dangerLevel = bulletin
    ? getDangerForAltitude(
        bulletin.dangerAboveTreeline,
        bulletin.dangerBelowTreeline,
        bulletin.treeline,
        itinerary.summitAltitude
      )
    : null;

  return (
    <div className="max-w-4xl w-full mx-auto px-4 py-6 space-y-6 box-border">
      {/* Back */}
      <Link to="/" className="text-blue-600 hover:text-blue-800 flex items-center gap-1 text-sm">
        <ArrowLeft size={16} /> All routes
      </Link>

      {/* Header */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{itinerary.name}</h1>
            <p className="text-gray-500 mt-1">
              {itinerary.region} · {itinerary.country === 'IT' ? '🇮🇹 Italy' : '🇨🇭 Switzerland'}
            </p>
          </div>
          <div className="flex-shrink-0">
            {bulletinsLoading ? (
              <AvalancheBadgeLoading size="lg" />
            ) : dangerLevel ? (
              <div className="text-center">
                <AvalancheBadge level={dangerLevel} size="lg" />
                <p className="text-xs text-gray-500 mt-1">Avalanche Danger</p>
              </div>
            ) : null}
          </div>
        </div>

        {/* Stats */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Stat icon={<Mountain size={16} />} label="Start / Summit" value={`${itinerary.startAltitude.toLocaleString()} / ${itinerary.summitAltitude.toLocaleString()}m`} />
          <Stat icon={<ArrowUp size={16} />} label="Elevation Gain" value={`D+ ${itinerary.elevationGain.toLocaleString()}m`} />
          <Stat icon={<Clock size={16} />} label="Duration" value={itinerary.duration} />
          <Stat icon={<span className="text-base">🎿</span>} label="Difficulty" value={`${itinerary.skiDifficulty}${itinerary.alpineDifficulty ? ' · 🧗 ' + itinerary.alpineDifficulty : ''}`} />
        </div>

        {/* Description */}
        <p className="mt-4 text-gray-700 leading-relaxed">{itinerary.description}</p>

        {/* Terrain tags */}
        <div className="mt-4 flex flex-wrap gap-2">
          {itinerary.terrain.map((t) => (
            <span key={t} className="bg-gray-100 text-gray-700 text-sm px-3 py-1 rounded-full">
              {TERRAIN_LABELS[t]}
            </span>
          ))}
        </div>

        {/* Source link */}
        <a
          href={itinerary.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800"
        >
          <ExternalLink size={14} /> Full itinerary on {itinerary.source}
        </a>
      </div>

      {/* Map */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden w-full">
        <div className="px-5 pt-5 pb-3">
          <h2 className="font-semibold text-gray-900 flex items-center gap-2">
            <span>📍</span> Location
          </h2>
        </div>
        <div style={{ height: 280, width: '100%' }}>
          <MapContainer
            center={[itinerary.lat, itinerary.lon]}
            zoom={11}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='&copy; OpenStreetMap'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Marker position={[itinerary.lat, itinerary.lon]}>
              <Popup>{itinerary.name}<br />{itinerary.summitAltitude}m</Popup>
            </Marker>
          </MapContainer>
        </div>
      </div>

      {/* Avalanche Bulletin */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5">
        <h2 className="font-semibold text-gray-900 flex items-center gap-2 mb-4">
          <AlertTriangle size={18} className="text-orange-500" /> Avalanche Bulletin
        </h2>

        {bulletinsLoading ? (
          <div className="animate-pulse space-y-3">
            <div className="bg-gray-100 h-4 rounded w-2/3" />
            <div className="bg-gray-100 h-4 rounded w-1/2" />
          </div>
        ) : !bulletin ? (
          <p className="text-gray-500 text-sm italic">No bulletin data available for this region.</p>
        ) : (
          <div className="space-y-4">
            {/* Summary */}
            <div className="flex flex-wrap gap-4 items-start">
              <div>
                <p className="text-xs text-gray-500 mb-1">Overall danger</p>
                <AvalancheBadge level={dangerLevel!} size="lg" />
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Above {bulletin.treeline}m</p>
                <AvalancheBadge level={bulletin.dangerAboveTreeline} size="md" />
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Below {bulletin.treeline}m</p>
                <AvalancheBadge level={bulletin.dangerBelowTreeline} size="md" />
              </div>
              <div className="ml-auto">
                <p className="text-xs text-gray-500 mb-1">Aspect exposure</p>
                <AspectRose
                  selected={[]}
                  onChange={() => {}}
                  readOnly
                  highlightedAspects={
                    bulletin.problems.flatMap((p) => p.aspects) as Aspect[]
                  }
                />
              </div>
            </div>

            {/* Problems */}
            {bulletin.problems.length > 0 && (
              <div>
                <p className="text-xs font-medium text-gray-600 mb-2">Avalanche Problems</p>
                <div className="space-y-2">
                  {bulletin.problems.map((p, i) => (
                    <div key={i} className="bg-orange-50 rounded-lg px-3 py-2 flex items-center gap-3">
                      <span className="font-medium text-sm text-orange-900">
                        {PROBLEM_LABELS[p.problemType] ?? p.problemType}
                      </span>
                      {p.aspects.length > 0 && (
                        <span className="text-xs text-orange-700">
                          {p.aspects.join(', ')}
                        </span>
                      )}
                      {(p.elevationLower || p.elevationUpper) && (
                        <span className="text-xs text-orange-600 ml-auto">
                          {p.elevationLower ? `${p.elevationLower}m` : '↓'}–{p.elevationUpper ? `${p.elevationUpper}m` : '↑'}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Highlights text */}
            {bulletin.highlights && (
              <div className="bg-gray-50 rounded-lg px-3 py-2 flex gap-2">
                <Info size={14} className="text-gray-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-gray-700">{bulletin.highlights}</p>
              </div>
            )}

            <p className="text-xs text-gray-400">
              Source: {bulletin.source} · Valid {bulletin.validFrom ? new Date(bulletin.validFrom).toLocaleDateString('en-GB') : '—'} – {bulletin.validUntil ? new Date(bulletin.validUntil).toLocaleDateString('en-GB') : '—'}
            </p>
          </div>
        )}
      </div>

      {/* Weather */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5">
        <h2 className="font-semibold text-gray-900 flex items-center gap-2 mb-4">
          ⛅ 5-Day Weather Forecast
        </h2>
        <WeatherWidget
          lat={itinerary.lat}
          lon={itinerary.lon}
          elevation={itinerary.summitAltitude}
        />
      </div>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-gray-500 flex items-center gap-1">
        <span className="text-gray-400">{icon}</span> {label}
      </span>
      <span className="font-semibold text-gray-900 text-sm">{value}</span>
    </div>
  );
}
