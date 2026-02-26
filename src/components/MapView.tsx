import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { Link } from 'react-router-dom';
import type { Itinerary } from '../types/itinerary';
import type { RegionBulletin } from '../types/avalanche';
import { DANGER_COLORS, getDangerForAltitude } from '../utils/dangerLevel';
import 'leaflet/dist/leaflet.css';

interface Props {
  itineraries: Itinerary[];
  bulletins: RegionBulletin[];
  bulletinsLoading: boolean;
}

function getBulletin(bulletins: RegionBulletin[], regionId: string): RegionBulletin | null {
  const exact = bulletins.find((b) => b.regionId === regionId);
  if (exact) return exact;
  const prefix = bulletins.filter(
    (b) => b.regionId.startsWith(regionId) || regionId.startsWith(b.regionId)
  );
  if (prefix.length > 0) return prefix.sort((a, b) => b.regionId.length - a.regionId.length)[0];
  const country = regionId.split('-')[0];
  const countryMatch = bulletins.filter((b) => b.regionId.startsWith(country));
  return countryMatch[0] ?? null;
}

export function MapView({ itineraries, bulletins, bulletinsLoading }: Props) {
  const center: [number, number] = [46.2, 9.2];

  return (
    <MapContainer
      center={center}
      zoom={7}
      style={{ height: '100%', width: '100%' }}
      className="z-0"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {itineraries.map((it) => {
        const bulletin = bulletinsLoading ? null : getBulletin(bulletins, it.avalancheRegion);
        const danger = bulletin
          ? getDangerForAltitude(
              bulletin.dangerAboveTreeline,
              bulletin.dangerBelowTreeline,
              bulletin.treeline,
              it.summitAltitude
            )
          : null;
        const color = danger ? DANGER_COLORS[danger] : '#6b7280';

        return (
          <CircleMarker
            key={it.id}
            center={[it.lat, it.lon]}
            radius={8}
            pathOptions={{
              fillColor: color,
              color: 'white',
              weight: 2,
              fillOpacity: 0.9,
            }}
          >
            <Popup>
              <div className="min-w-[180px]">
                <p className="font-semibold text-sm mb-1">{it.name}</p>
                <p className="text-xs text-gray-500 mb-2">{it.region} · {it.skiDifficulty}</p>
                <p className="text-xs mb-2">
                  {it.startAltitude}–{it.summitAltitude}m · D+{it.elevationGain}m
                </p>
                {danger && (
                  <p className="text-xs font-medium" style={{ color }}>
                    Avalanche danger: {danger}
                  </p>
                )}
                <Link
                  to={`/route/${it.id}`}
                  className="text-xs text-blue-600 underline block mt-1"
                >
                  View details →
                </Link>
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
