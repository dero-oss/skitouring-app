import type { Itinerary, FilterState } from '../types/itinerary';
import type { RegionBulletin } from '../types/avalanche';
import type { WeatherResponse } from '../types/weather';
import { getDangerForAltitude } from './dangerLevel';
import { getBulletinForRegion } from '../services/avalanche';

export function applyFilters(
  itineraries: Itinerary[],
  filters: FilterState,
  bulletins?: RegionBulletin[]
): Itinerary[] {
  return itineraries.filter((it) => {
    // Altitude filters
    if (it.startAltitude < filters.startAltitudeMin || it.startAltitude > filters.startAltitudeMax) {
      return false;
    }
    if (it.summitAltitude < filters.summitAltitudeMin || it.summitAltitude > filters.summitAltitudeMax) {
      return false;
    }
    if (it.elevationGain > filters.elevationGainMax) {
      return false;
    }

    // Aspects (any overlap)
    if (filters.aspects.length > 0) {
      const hasAspect = it.aspects.some((a) => filters.aspects.includes(a));
      if (!hasAspect) return false;
    }

    // Ski difficulty
    if (filters.skiDifficulties.length > 0) {
      if (!filters.skiDifficulties.includes(it.skiDifficulty)) return false;
    }

    // Alpine difficulty
    if (filters.alpineDifficulties.length > 0) {
      const itinerary_diff = it.alpineDifficulty ?? 'none';
      if (!filters.alpineDifficulties.includes(itinerary_diff as 'none')) return false;
    }

    // Terrain (any overlap)
    if (filters.terrain.length > 0) {
      const hasMatch = it.terrain.some((t) => filters.terrain.includes(t));
      if (!hasMatch) return false;
    }

    // Country
    if (filters.countries.length > 0) {
      if (!filters.countries.includes(it.country)) return false;
    }

    // Avalanche danger level filter
    if (filters.maxDangerLevel !== null && bulletins && bulletins.length > 0) {
      const bulletin = getBulletinForRegion(bulletins, it.avalancheRegion);
      if (bulletin) {
        const danger = getDangerForAltitude(
          bulletin.dangerAboveTreeline,
          bulletin.dangerBelowTreeline,
          bulletin.treeline,
          it.summitAltitude
        );
        if (danger > filters.maxDangerLevel) return false;
      }
    }

    return true;
  });
}

/**
 * Apply weather-based filters as a second pass.
 * Routes without weather data are kept (not hidden).
 */
export function applyWeatherFilters(
  itineraries: Itinerary[],
  filters: FilterState,
  weatherMap: Map<string, WeatherResponse>
): Itinerary[] {
  const hasWeatherFilter =
    filters.maxWindSpeed !== null ||
    filters.weatherCondition !== 'any';

  if (!hasWeatherFilter) return itineraries;

  return itineraries.filter((it) => {
    const key = `${it.lat.toFixed(3)}-${it.lon.toFixed(3)}-${it.summitAltitude}`;
    const weather = weatherMap.get(key);

    // If no weather data loaded yet, keep the route visible
    if (!weather) return true;

    const todayWind = weather.daily.windspeed_10m_max[0];
    const todaySnowfall = weather.daily.snowfall_sum[0];
    const todayWeatherCode = weather.daily.weathercode[0];

    // Max wind speed filter
    if (filters.maxWindSpeed !== null) {
      if (todayWind > filters.maxWindSpeed) return false;
    }

    // Weather condition filter
    if (filters.weatherCondition === 'fair') {
      // Fair = WMO code < 50 (no precipitation) and snow = 0
      if (todayWeatherCode >= 50 || todaySnowfall > 0) return false;
    } else if (filters.weatherCondition === 'snow') {
      // Snow expected = snowfall > 0 in next day
      if (todaySnowfall <= 0) return false;
    }

    return true;
  });
}
