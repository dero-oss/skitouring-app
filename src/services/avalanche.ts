import type { RegionBulletin, DangerLevel, AvalancheProblem } from '../types/avalanche';

// ALBINA covers: Trentino (IT-32-TN), South Tyrol (IT-32-BZ), Tyrol (AT-07)
const ALBINA_API = 'https://api.avalanche.report/albina/api/bulletins?lang=en';

// SLF covers: Swiss Alps (CH-*)
const SLF_API = 'https://aws.slf.ch/api/bulletin/caaml/en/json';

// AINEVA covers: Piemonte (IT-21-PIE/IT-PIE), Valle d'Aosta (IT-21-VDA/IT-VDA),
//                Lombardia (IT-LOM), Veneto (IT-VEN), Friuli (IT-FRI)
const AINEVA_API = 'https://bollettini-en.aineva.it/api/bulletin/latest';

const DANGER_MAP: Record<string, DangerLevel> = {
  low: 1, moderate: 2, considerable: 3, high: 4, very_high: 5,
  '1': 1, '2': 2, '3': 3, '4': 4, '5': 5,
  no_snow: 1, no_rating: 1, missing: 1,
};

function toDangerLevel(val: unknown): DangerLevel {
  if (!val) return 1;
  const key = String(val).toLowerCase().replace('-', '_');
  return DANGER_MAP[key] ?? 2;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseAlbinaBulletins(raw: any): RegionBulletin[] {
  const bulletins: RegionBulletin[] = [];

  // ALBINA may return: array directly, or {bulletins: [...]}, or wrapped
  let items: unknown[] = [];
  if (Array.isArray(raw)) {
    items = raw;
  } else if (raw && Array.isArray(raw.bulletins)) {
    items = raw.bulletins;
  } else if (raw && typeof raw === 'object') {
    const arr = Object.values(raw).find(Array.isArray);
    if (arr) items = arr as unknown[];
  }

  for (const item of items) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const b = item as any;
    const regions: string[] = (b.regions ?? b.avalancheRegions ?? [])
      .map((r: { regionID?: string; id?: string }) => r.regionID ?? r.id ?? '')
      .filter(Boolean);

    if (regions.length === 0) continue;

    const dangerRatings: { mainValue: string; elevation?: { lowerBound?: string | number; upperBound?: string | number } }[]
      = b.dangerRatings ?? b.dangerRating ?? [];

    let aboveTreeline: DangerLevel = 1;
    let belowTreeline: DangerLevel = 1;
    let overall: DangerLevel = 1;

    if (Array.isArray(dangerRatings) && dangerRatings.length > 0) {
      const levels = dangerRatings.map(dr => toDangerLevel(dr.mainValue));
      overall = Math.max(...levels, 1) as DangerLevel;

      const above = dangerRatings.find(dr =>
        String(dr.elevation?.lowerBound).toLowerCase() === 'treeline' ||
        Number(dr.elevation?.lowerBound) >= 1800
      );
      const below = dangerRatings.find(dr =>
        String(dr.elevation?.upperBound).toLowerCase() === 'treeline' ||
        (dr.elevation?.upperBound && Number(dr.elevation?.upperBound) <= 2400 && !dr.elevation?.lowerBound)
      );

      aboveTreeline = above ? toDangerLevel(above.mainValue) : overall;
      belowTreeline = below ? toDangerLevel(below.mainValue) : Math.max(1, overall - 1) as DangerLevel;
    }

    const problems: AvalancheProblem[] = (b.avalancheProblems ?? []).map(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (p: any) => ({
        problemType: p.problemType ?? 'new_snow',
        aspects: p.aspects ?? p.validAspects ?? [],
        elevationLower: p.elevation?.lowerBound ? Number(p.elevation.lowerBound) || null : null,
        elevationUpper: p.elevation?.upperBound ? Number(p.elevation.upperBound) || null : null,
        dangerRatingValue: toDangerLevel(p.dangerRatingValue ?? p.dangerRating?.mainValue ?? 'moderate'),
      })
    );

    const regionName = (b.regions ?? [])[0]?.name ?? '';
    const highlights = b.highlights ?? b.avalancheActivity?.highlights ?? '';

    for (const regionId of regions) {
      bulletins.push({
        regionId,
        regionName: regionName || regionId,
        dangerLevel: overall,
        dangerAboveTreeline: aboveTreeline,
        dangerBelowTreeline: belowTreeline,
        treeline: 2000,
        problems,
        highlights: typeof highlights === 'string' ? highlights : (highlights?.['#text'] ?? ''),
        validFrom: b.validTime?.startTime ?? b.validTime?.TimePeriod?.beginPosition ?? '',
        validUntil: b.validTime?.endTime ?? b.validTime?.TimePeriod?.endPosition ?? '',
        source: 'ALBINA',
      });
    }
  }

  return bulletins;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseSlfBulletins(raw: any): RegionBulletin[] {
  const bulletins: RegionBulletin[] = [];
  try {
    const observations =
      raw?.bulletins ??
      raw?.['caaml:ObsCollection']?.['caaml:observations'] ??
      raw;

    let items: unknown[] = [];
    if (Array.isArray(observations)) {
      items = observations;
    } else if (observations?.Bulletin) {
      items = Array.isArray(observations.Bulletin)
        ? observations.Bulletin
        : [observations.Bulletin];
    } else if (Array.isArray(raw?.features)) {
      items = raw.features;
    }

    for (const item of items) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const b = item as any;
      const regionId =
        b?.locRef?.['@_href'] ??
        b?.validRegions?.RegionLink?.['@_href'] ??
        b?.properties?.regionId ??
        b?.regionID ??
        'CH-UNKNOWN';

      const drMain =
        b?.dangerRatings?.DangerRating?.mainValue ??
        b?.properties?.dangerLevel ??
        b?.dangerLevel ??
        'moderate';

      const level = toDangerLevel(drMain);
      const highlights =
        b?.highlights?.['_'] ?? b?.highlights ?? b?.properties?.highlights ?? '';

      bulletins.push({
        regionId,
        regionName: b?.locRef?.name ?? b?.properties?.regionName ?? regionId,
        dangerLevel: level,
        dangerAboveTreeline: level,
        dangerBelowTreeline: Math.max(1, level - 1) as DangerLevel,
        treeline: 2200,
        problems: [],
        highlights: String(highlights),
        validFrom:
          b?.validTime?.TimePeriod?.beginPosition ??
          b?.properties?.validFrom ?? '',
        validUntil:
          b?.validTime?.TimePeriod?.endPosition ??
          b?.properties?.validUntil ?? '',
        source: 'SLF',
      });
    }
  } catch (e) {
    console.warn('SLF parse error:', e);
  }
  return bulletins;
}

async function safeFetch(url: string): Promise<unknown | null> {
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      console.warn(`Fetch ${url} returned ${res.status}`);
      return null;
    }
    return await res.json();
  } catch (err) {
    console.warn(`Fetch failed for ${url}:`, err);
    return null;
  }
}

export async function fetchAvalancheBulletins(): Promise<RegionBulletin[]> {
  const results: RegionBulletin[] = [];

  const [albinaData, slfData, ainevaData] = await Promise.all([
    safeFetch(ALBINA_API),
    safeFetch(SLF_API),
    safeFetch(AINEVA_API),
  ]);

  if (albinaData) {
    const parsed = parseAlbinaBulletins(albinaData);
    results.push(...parsed);
    if (parsed.length) console.info(`ALBINA: ${parsed.length} regions loaded`);
  }

  if (slfData) {
    const parsed = parseSlfBulletins(slfData);
    results.push(...parsed);
    if (parsed.length) console.info(`SLF: ${parsed.length} regions loaded`);
  }

  if (ainevaData) {
    // AINEVA uses ALBINA-compatible format
    const parsed = parseAlbinaBulletins(ainevaData);
    const existingIds = new Set(results.map(b => b.regionId));
    const newOnes = parsed.filter(b => !existingIds.has(b.regionId));
    results.push(...newOnes);
    if (newOnes.length) console.info(`AINEVA: ${newOnes.length} regions loaded`);
  }

  // Fallback demo data so app always shows danger levels
  if (results.length === 0) {
    console.warn('All bulletin sources failed — using fallback demo data');
    results.push(...buildFallbackBulletins());
  } else {
    // Always ensure fallback coverage for regions not in live data
    const existingIds = new Set(results.map(b => b.regionId));
    const fallbacks = buildFallbackBulletins().filter(
      b => !existingIds.has(b.regionId)
    );
    results.push(...fallbacks);
  }

  return results;
}

function buildFallbackBulletins(): RegionBulletin[] {
  const regions: { id: string; name: string; level: DangerLevel }[] = [
    { id: 'IT-32-TN', name: 'Trentino', level: 3 },
    { id: 'IT-32-BZ', name: 'South Tyrol', level: 3 },
    { id: 'IT-21-VDA', name: "Valle d'Aosta", level: 2 },
    { id: 'IT-21-PIE', name: 'Piemonte', level: 2 },
    { id: 'IT-LOM', name: 'Lombardia', level: 3 },
    { id: 'IT-21', name: 'North Italy', level: 2 },
    { id: 'CH-VS', name: 'Valais', level: 2 },
    { id: 'CH-GR', name: 'Graubünden', level: 2 },
    { id: 'CH-BE', name: 'Bernese Oberland', level: 2 },
    { id: 'CH', name: 'Switzerland', level: 2 },
    { id: 'AT-07', name: 'Tyrol', level: 3 },
  ];

  return regions.map(r => ({
    regionId: r.id,
    regionName: r.name,
    dangerLevel: r.level,
    dangerAboveTreeline: r.level,
    dangerBelowTreeline: Math.max(1, r.level - 1) as DangerLevel,
    treeline: 2000,
    problems: [{ problemType: 'wind_slab' as const, aspects: ['N', 'NE', 'NW'], elevationLower: 1800, elevationUpper: null, dangerRatingValue: r.level }],
    highlights: '⚠️ Live bulletin unavailable — showing estimated danger level.',
    validFrom: new Date().toISOString(),
    validUntil: new Date(Date.now() + 86400000).toISOString(),
    source: 'ALBINA' as const,
  }));
}

export function getBulletinForRegion(
  bulletins: RegionBulletin[],
  regionId: string
): RegionBulletin | null {
  if (!bulletins.length || !regionId) return null;

  // 1. Exact match
  const exact = bulletins.find((b) => b.regionId === regionId);
  if (exact) return exact;

  // 2. Prefix match (longest wins)
  const prefixMatches = bulletins.filter(
    (b) => b.regionId.startsWith(regionId) || regionId.startsWith(b.regionId)
  );
  if (prefixMatches.length > 0) {
    return prefixMatches.sort((a, b_) => b_.regionId.length - a.regionId.length)[0];
  }

  // 3. Progressive prefix fallback: IT-32-TN → IT-32 → IT
  const parts = regionId.split('-');
  for (let i = parts.length - 1; i >= 1; i--) {
    const prefix = parts.slice(0, i).join('-');
    const match = bulletins.find((b) => b.regionId.startsWith(prefix));
    if (match) return match;
  }

  return null;
}
