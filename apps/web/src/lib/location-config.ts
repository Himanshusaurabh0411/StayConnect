/**
 * StayConnect Location & Map Provider Configuration
 * 
 * Supports both 100% Free Open-Source providers (OpenStreetMap, India Post, Overpass)
 * and optional premium API keys (Mapbox, Google Maps, LocationIQ, Geoapify).
 */

export interface LocationProviderConfig {
  activeProvider: 'osm' | 'mapbox' | 'google' | 'locationiq';
  hasMapboxKey: boolean;
  hasGoogleMapsKey: boolean;
  hasLocationIqKey: boolean;
  hasGeoapifyKey: boolean;
  mapboxToken?: string;
  googleMapsKey?: string;
}

export function getLocationProviderConfig(): LocationProviderConfig {
  const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || process.env.MAPBOX_ACCESS_TOKEN || '';
  const googleMapsKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY || '';
  const locationIqKey = process.env.LOCATIONIQ_API_KEY || process.env.NEXT_PUBLIC_LOCATIONIQ_API_KEY || '';
  const geoapifyKey = process.env.GEOAPIFY_API_KEY || process.env.NEXT_PUBLIC_GEOAPIFY_API_KEY || '';

  let activeProvider: 'osm' | 'mapbox' | 'google' | 'locationiq' = 'osm';

  if (process.env.NEXT_PUBLIC_MAP_PROVIDER === 'google' && googleMapsKey) {
    activeProvider = 'google';
  } else if (process.env.NEXT_PUBLIC_MAP_PROVIDER === 'mapbox' && mapboxToken) {
    activeProvider = 'mapbox';
  } else if (mapboxToken) {
    activeProvider = 'mapbox';
  } else if (googleMapsKey) {
    activeProvider = 'google';
  } else if (locationIqKey) {
    activeProvider = 'locationiq';
  } else {
    activeProvider = 'osm'; // 100% Free OpenStreetMap default
  }

  return {
    activeProvider,
    hasMapboxKey: Boolean(mapboxToken),
    hasGoogleMapsKey: Boolean(googleMapsKey),
    hasLocationIqKey: Boolean(locationIqKey),
    hasGeoapifyKey: Boolean(geoapifyKey),
    mapboxToken: mapboxToken || undefined,
    googleMapsKey: googleMapsKey || undefined
  };
}

/**
 * Get map tile layer URL based on active provider
 */
export function getMapTileLayerUrl(mapboxToken?: string): string {
  if (mapboxToken) {
    return `https://api.mapbox.com/styles/v1/mapbox/streets-v12/tiles/{z}/{x}/{y}?access_token=${mapboxToken}`;
  }
  // 100% Free OpenStreetMap Standard Tiles
  return 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
}
