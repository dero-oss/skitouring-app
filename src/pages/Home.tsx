import { useState, useMemo } from 'react';
import { Map, List, AlertTriangle, RefreshCw } from 'lucide-react';
import { FilterPanel } from '../components/FilterPanel';
import { ItineraryCard } from '../components/ItineraryCard';
import { MapView } from '../components/MapView';
import { useAvalancheBulletins, useBulletinForRoute } from '../hooks/useAvalanche';
import { useWeatherBatch } from '../hooks/useWeatherBatch';
import { applyFilters, applyWeatherFilters } from '../utils/filters';
import type { FilterState } from '../types/itinerary';
import { DEFAULT_FILTERS } from '../types/itinerary';
import type { RegionBulletin } from '../types/avalanche';
import itinerariesData from '../data/itineraries.json';
import type { Itinerary } from '../types/itinerary';

const ALL_ITINERARIES = itinerariesData as Itinerary[];

type ViewMode = 'list' | 'map';

// Helper so ItineraryCard can get bulletin without extra prop-drilling
function CardWrapper({
  itinerary,
  bulletins,
  bulletinsLoading,
}: {
  itinerary: Itinerary;
  bulletins: RegionBulletin[];
  bulletinsLoading: boolean;
}) {
  const bulletin = useBulletinForRoute(bulletins, itinerary.avalancheRegion);
  return (
    <ItineraryCard
      itinerary={itinerary}
      bulletin={bulletin}
      bulletinLoading={bulletinsLoading}
    />
  );
}

export function Home() {
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [viewMode, setViewMode] = useState<ViewMode>('list');

  const { bulletins, loading: bulletinsLoading, error: bulletinsError } = useAvalancheBulletins();

  // Step 1: Apply route attribute + avalanche danger filters
  const routeFiltered = useMemo(
    () => applyFilters(ALL_ITINERARIES, filters, bulletins),
    [filters, bulletins]
  );

  // Step 2: Pre-fetch weather for filtered routes
  const { weatherMap, loading: weatherLoading } = useWeatherBatch(routeFiltered);

  // Step 3: Apply weather filters as second pass
  const filtered = useMemo(
    () => applyWeatherFilters(routeFiltered, filters, weatherMap),
    [routeFiltered, filters, weatherMap]
  );

  return (
    <div className="flex h-full">
      {/* Filter sidebar */}
      <FilterPanel
        filters={filters}
        onChange={setFilters}
        resultCount={filtered.length}
        weatherLoading={weatherLoading}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between flex-shrink-0">
          <div>
            <h1 className="font-bold text-gray-900 text-lg">
              {filtered.length} ski tour{filtered.length !== 1 ? 's' : ''}
            </h1>
            <p className="text-xs text-gray-500">Northern Italy &amp; Switzerland</p>
          </div>

          <div className="flex items-center gap-2">
            {/* Avalanche status */}
            {bulletinsLoading && (
              <span className="text-xs text-gray-500 flex items-center gap-1">
                <RefreshCw size={12} className="animate-spin" /> Loading bulletins…
              </span>
            )}
            {bulletinsError && (
              <span className="text-xs text-orange-600 flex items-center gap-1">
                <AlertTriangle size={12} /> Bulletin error
              </span>
            )}
            {!bulletinsLoading && !bulletinsError && bulletins.length > 0 && (
              <span className="text-xs text-green-600">
                ✓ {bulletins.length} regions loaded
              </span>
            )}

            {/* View toggle */}
            <div className="flex bg-gray-100 rounded-lg p-0.5">
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-1.5 rounded-md text-sm flex items-center gap-1.5 transition-colors ${
                  viewMode === 'list' ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <List size={14} /> List
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`px-3 py-1.5 rounded-md text-sm flex items-center gap-1.5 transition-colors ${
                  viewMode === 'map' ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <Map size={14} /> Map
              </button>
            </div>
          </div>
        </div>

        {/* Content area */}
        {viewMode === 'list' ? (
          <div className="flex-1 overflow-y-auto p-4">
            {filtered.length === 0 ? (
              <div className="text-center py-16 text-gray-500">
                <p className="text-4xl mb-4">🏔️</p>
                <p className="font-medium">No routes match your filters</p>
                <p className="text-sm mt-1">Try adjusting altitude, difficulty, or terrain</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {filtered.map((it) => (
                  <CardWrapper
                    key={it.id}
                    itinerary={it}
                    bulletins={bulletins}
                    bulletinsLoading={bulletinsLoading}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1">
            <MapView
              itineraries={filtered}
              bulletins={bulletins}
              bulletinsLoading={bulletinsLoading}
            />
          </div>
        )}
      </div>
    </div>
  );
}
