export type DangerLevel = 1 | 2 | 3 | 4 | 5;

export type AvalancheProblemType =
  | 'new_snow'
  | 'wind_slab'
  | 'persistent_weak_layers'
  | 'wet_snow'
  | 'gliding_snow'
  | 'cornices'
  | 'favourable_situation';

export interface ElevationBand {
  lowerBound: number | null; // null = below treeline
  upperBound: number | null; // null = no upper limit
  dangerLevel: DangerLevel;
}

export interface AvalancheProblem {
  problemType: AvalancheProblemType;
  aspects: string[];
  elevationLower: number | null;
  elevationUpper: number | null;
  dangerRatingValue: DangerLevel;
}

export interface RegionBulletin {
  regionId: string;
  regionName: string;
  dangerLevel: DangerLevel; // overall max
  dangerAboveTreeline: DangerLevel;
  dangerBelowTreeline: DangerLevel;
  treeline: number; // approx altitude in meters
  problems: AvalancheProblem[];
  highlights: string;
  validFrom: string;
  validUntil: string;
  source: 'ALBINA' | 'SLF';
}

export interface AvalancheBulletinState {
  bulletins: RegionBulletin[];
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
}
