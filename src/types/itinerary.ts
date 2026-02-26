export type Aspect = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';

export type SkiDifficulty = 'MS' | 'BS' | 'OS' | 'MSA' | 'BSA' | 'OSA';

export type AlpineDifficulty = 'F' | 'PD' | 'AD' | 'D' | 'TD' | 'ED';

export type TerrainType =
  | 'couloir'
  | 'forest'
  | 'open_slope'
  | 'glacier'
  | 'ski_area'
  | 'ridge'
  | 'bowl';

export type Country = 'IT' | 'CH';

export type WeatherConditionFilter = 'any' | 'fair' | 'snow';

export interface Itinerary {
  id: string;
  name: string;
  region: string;
  country: Country;
  lat: number;
  lon: number;
  startAltitude: number;
  summitAltitude: number;
  elevationGain: number;
  aspects: Aspect[];
  skiDifficulty: SkiDifficulty;
  alpineDifficulty: AlpineDifficulty | null;
  terrain: TerrainType[];
  description: string;
  duration: string; // e.g. "4-5h"
  avalancheRegion: string; // EAWS region ID e.g. "IT-32-TN-01"
  source: string; // e.g. "Gulliver.it", "Camptocamp.org"
  sourceUrl: string;
}

export interface FilterState {
  startAltitudeMin: number;
  startAltitudeMax: number;
  summitAltitudeMin: number;
  summitAltitudeMax: number;
  elevationGainMax: number;
  aspects: Aspect[];
  skiDifficulties: SkiDifficulty[];
  alpineDifficulties: (AlpineDifficulty | 'none')[];
  terrain: TerrainType[];
  countries: Country[];
  // Avalanche danger filter
  maxDangerLevel: number | null; // 1-5, null = any
  // Weather filters
  maxWindSpeed: number | null; // km/h, null = any
  weatherCondition: WeatherConditionFilter; // 'any' | 'fair' | 'snow'
}

export const DEFAULT_FILTERS: FilterState = {
  startAltitudeMin: 0,
  startAltitudeMax: 4500,
  summitAltitudeMin: 0,
  summitAltitudeMax: 4500,
  elevationGainMax: 2500,
  aspects: [],
  skiDifficulties: [],
  alpineDifficulties: [],
  terrain: [],
  countries: [],
  maxDangerLevel: null,
  maxWindSpeed: null,
  weatherCondition: 'any',
};
