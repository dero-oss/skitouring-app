import useSWR from 'swr';
import { fetchWeather } from '../services/weather';
import type { WeatherResponse } from '../types/weather';

export function useWeather(lat: number, lon: number, elevation: number) {
  const key = `weather-${lat.toFixed(3)}-${lon.toFixed(3)}-${elevation}`;

  const { data, error, isLoading } = useSWR<WeatherResponse>(
    key,
    () => fetchWeather(lat, lon, elevation),
    {
      revalidateOnFocus: false,
      dedupingInterval: 30 * 60 * 1000, // 30 min
    }
  );

  return {
    weather: data ?? null,
    loading: isLoading,
    error: error ? String(error) : null,
  };
}
