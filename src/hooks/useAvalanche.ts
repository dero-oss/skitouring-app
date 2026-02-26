import useSWR from 'swr';
import { fetchAvalancheBulletins, getBulletinForRegion } from '../services/avalanche';
import type { RegionBulletin } from '../types/avalanche';

// Cache bulletins for 2 hours (they update daily)
const REVALIDATE_INTERVAL = 2 * 60 * 60 * 1000;

export function useAvalancheBulletins() {
  const { data, error, isLoading } = useSWR<RegionBulletin[]>(
    'avalanche-bulletins',
    fetchAvalancheBulletins,
    {
      revalidateOnFocus: false,
      dedupingInterval: REVALIDATE_INTERVAL,
      refreshInterval: REVALIDATE_INTERVAL,
    }
  );

  return {
    bulletins: data ?? [],
    loading: isLoading,
    error: error ? String(error) : null,
    lastUpdated: data ? new Date() : null,
  };
}

export function useBulletinForRoute(bulletins: RegionBulletin[], regionId: string) {
  return getBulletinForRegion(bulletins, regionId);
}
