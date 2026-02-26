import type { WeatherResponse } from '../types/weather';

const BASE_URL = 'https://api.open-meteo.com/v1/forecast';

export async function fetchWeather(
  lat: number,
  lon: number,
  elevation: number
): Promise<WeatherResponse> {
  const params = new URLSearchParams({
    latitude: lat.toString(),
    longitude: lon.toString(),
    elevation: elevation.toString(),
    hourly: [
      'temperature_2m',
      'windspeed_10m',
      'winddirection_10m',
      'precipitation',
      'snowfall',
      'freezinglevel_height',
      'cloudcover',
      'weathercode',
    ].join(','),
    daily: [
      'temperature_2m_max',
      'temperature_2m_min',
      'precipitation_sum',
      'snowfall_sum',
      'windspeed_10m_max',
      'weathercode',
    ].join(','),
    timezone: 'Europe/Rome',
    forecast_days: '5',
  });

  const res = await fetch(`${BASE_URL}?${params}`);
  if (!res.ok) {
    throw new Error(`Weather API error: ${res.status}`);
  }
  return res.json();
}
