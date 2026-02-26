import { useEffect, useState, useRef } from 'react';
import { fetchWeather } from '../services/weather';
import type { WeatherResponse } from '../types/weather';
import type { Itinerary } from '../types/itinerary';

/**
 * Pre-fetches weather for a batch of itineraries in parallel.
 * Uses a shared cache to avoid duplicate fetches (even across re-renders).
 * Returns a Map keyed by "lat-lon-elevation".
 */

const globalCache = new Map<string, WeatherResponse>();
const inflight = new Map<string, Promise<WeatherResponse | null>>();

function makeKey(lat: number, lon: number, elevation: number): string {
  return `${lat.toFixed(3)}-${lon.toFixed(3)}-${elevation}`;
}

export function useWeatherBatch(itineraries: Itinerary[]): {
  weatherMap: Map<string, WeatherResponse>;
  loading: boolean;
} {
  const [weatherMap, setWeatherMap] = useState<Map<string, WeatherResponse>>(
    () => new Map(globalCache)
  );
  const [loading, setLoading] = useState(false);
  const abortRef = useRef(false);

  useEffect(() => {
    abortRef.current = false;

    // Find which itineraries need fetching
    const toFetch: Itinerary[] = [];
    for (const it of itineraries) {
      const key = makeKey(it.lat, it.lon, it.summitAltitude);
      if (!globalCache.has(key) && !inflight.has(key)) {
        toFetch.push(it);
      }
    }

    if (toFetch.length === 0) {
      // All cached — update state from cache
      setWeatherMap(new Map(globalCache));
      return;
    }

    setLoading(true);

    // Fetch in parallel, batched to avoid overwhelming Open-Meteo
    const BATCH_SIZE = 10;
    const batches: Itinerary[][] = [];
    for (let i = 0; i < toFetch.length; i += BATCH_SIZE) {
      batches.push(toFetch.slice(i, i + BATCH_SIZE));
    }

    async function fetchAll() {
      for (const batch of batches) {
        if (abortRef.current) return;

        const promises = batch.map((it) => {
          const key = makeKey(it.lat, it.lon, it.summitAltitude);
          const promise = fetchWeather(it.lat, it.lon, it.summitAltitude)
            .then((data) => {
              globalCache.set(key, data);
              inflight.delete(key);
              return data;
            })
            .catch(() => {
              inflight.delete(key);
              return null;
            });
          inflight.set(key, promise);
          return promise;
        });

        await Promise.all(promises);

        // Update state after each batch
        if (!abortRef.current) {
          setWeatherMap(new Map(globalCache));
        }
      }

      if (!abortRef.current) {
        setLoading(false);
      }
    }

    fetchAll();

    return () => {
      abortRef.current = true;
    };
  }, [itineraries]);

  return { weatherMap, loading };
}
