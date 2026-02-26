import { useWeather } from '../hooks/useWeather';
import { WMO_CODES } from '../types/weather';
import { Wind, Thermometer, CloudSnow, MountainSnow } from 'lucide-react';

interface Props {
  lat: number;
  lon: number;
  elevation: number;
  compact?: boolean;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-GB', { weekday: 'short', month: 'short', day: 'numeric' });
}

export function WeatherWidget({ lat, lon, elevation, compact = false }: Props) {
  const { weather, loading, error } = useWeather(lat, lon, elevation);

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="flex gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="bg-gray-100 rounded-xl h-28 flex-1" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !weather) {
    return (
      <div className="text-sm text-gray-500 italic">
        Weather data unavailable
      </div>
    );
  }

  const days = weather.daily.time.slice(0, compact ? 3 : 5);

  return (
    <div className="space-y-2">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {days.map((date, i) => {
          const code = weather.daily.weathercode[i];
          const wmo = WMO_CODES[code] ?? { label: 'Unknown', icon: '❓' };
          const tMax = Math.round(weather.daily.temperature_2m_max[i]);
          const tMin = Math.round(weather.daily.temperature_2m_min[i]);
          const wind = Math.round(weather.daily.windspeed_10m_max[i]);
          const snow = weather.daily.snowfall_sum[i];

          // Freezing level from first hourly entry of the day (noon)
          const hourIdx = i * 24 + 12;
          const freezing = Math.round(weather.hourly.freezinglevel_height[hourIdx] ?? 0);

          return (
            <div
              key={date}
              className="flex-shrink-0 bg-gray-50 rounded-xl p-3 min-w-[110px] border border-gray-100"
            >
              <div className="text-xs text-gray-500 font-medium mb-1">{formatDate(date)}</div>
              <div className="text-2xl mb-1">{wmo.icon}</div>
              <div className="text-xs text-gray-600 mb-2 truncate">{wmo.label}</div>

              <div className="space-y-1">
                <div className="flex items-center gap-1 text-xs">
                  <Thermometer size={12} className="text-red-400 flex-shrink-0" />
                  <span className="font-medium">{tMax}° / {tMin}°C</span>
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <Wind size={12} className="text-blue-400 flex-shrink-0" />
                  <span>{wind} km/h</span>
                </div>
                {snow > 0 && (
                  <div className="flex items-center gap-1 text-xs">
                    <CloudSnow size={12} className="text-sky-400 flex-shrink-0" />
                    <span>{snow.toFixed(1)} cm</span>
                  </div>
                )}
                <div className="flex items-center gap-1 text-xs">
                  <MountainSnow size={12} className="text-gray-400 flex-shrink-0" />
                  <span>{freezing}m</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-gray-400">
        Forecast for {elevation}m · Open-Meteo
      </p>
    </div>
  );
}

// Compact summary for cards
export function WeatherSummary({ lat, lon, elevation }: { lat: number; lon: number; elevation: number }) {
  const { weather, loading } = useWeather(lat, lon, elevation);

  if (loading || !weather) {
    return <span className="text-xs text-gray-400 animate-pulse">—°C</span>;
  }

  const tMax = Math.round(weather.daily.temperature_2m_max[0]);
  const code = weather.daily.weathercode[0];
  const wmo = WMO_CODES[code] ?? { icon: '❓' };
  const wind = Math.round(weather.daily.windspeed_10m_max[0]);

  return (
    <span className="text-xs text-gray-600 flex items-center gap-1">
      {wmo.icon} {tMax}°C · {wind} km/h
    </span>
  );
}
