export type LocationSource = 'live' | 'manual';

export type UserLocation = {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  timestamp: number;
  placeName: string;
  district: string;
  state: string;
  source: LocationSource;
};

export type LocationErrorCode =
  | 'permission-denied'
  | 'position-unavailable'
  | 'timeout'
  | 'unsupported';

export class LocationError extends Error {
  code: LocationErrorCode;

  constructor(code: LocationErrorCode) {
    super(code);
    this.name = 'LocationError';
    this.code = code;
  }
}

const LOCATION_KEY = 'croplens-live-location';

export const manualLocations: UserLocation[] = [
  {
    latitude: 12.5236,
    longitude: 76.8958,
    accuracy: null,
    timestamp: Date.now(),
    placeName: 'Mandya',
    district: 'Mandya',
    state: 'Karnataka',
    source: 'manual',
  },
  {
    latitude: 13.1026,
    longitude: 77.3882,
    accuracy: null,
    timestamp: Date.now(),
    placeName: 'Nelamangala',
    district: 'Bengaluru Rural',
    state: 'Karnataka',
    source: 'manual',
  },
  {
    latitude: 17.3297,
    longitude: 76.8343,
    accuracy: null,
    timestamp: Date.now(),
    placeName: 'Kalaburagi',
    district: 'Kalaburagi',
    state: 'Karnataka',
    source: 'manual',
  },
  {
    latitude: 20.0059,
    longitude: 73.7901,
    accuracy: null,
    timestamp: Date.now(),
    placeName: 'Nashik',
    district: 'Nashik',
    state: 'Maharashtra',
    source: 'manual',
  },
  {
    latitude: 15.4589,
    longitude: 75.0078,
    accuracy: null,
    timestamp: Date.now(),
    placeName: 'Dharwad',
    district: 'Dharwad',
    state: 'Karnataka',
    source: 'manual',
  },
];

function mapGeolocationError(error: GeolocationPositionError): LocationError {
  if (error.code === 1) return new LocationError('permission-denied');
  if (error.code === 2) return new LocationError('position-unavailable');
  return new LocationError('timeout');
}

function formatAddress(address: Record<string, string | undefined>) {
  const placeName =
    address.village ||
    address.town ||
    address.city ||
    address.municipality ||
    address.suburb ||
    address.county ||
    'Your selected area';
  const district =
    address.county || address.state_district || address.city_district || '';
  const state = address.state || '';
  return { placeName, district, state };
}

export const LocationService = {
  getSaved(): UserLocation | null {
    try {
      const saved = localStorage.getItem(LOCATION_KEY);
      return saved ? (JSON.parse(saved) as UserLocation) : null;
    } catch {
      return null;
    }
  },

  save(location: UserLocation) {
    try {
      localStorage.setItem(LOCATION_KEY, JSON.stringify(location));
    } catch {
      // Location is useful for the current session even if storage is unavailable.
    }
  },

  requestBrowserLocation(): Promise<GeolocationPosition> {
    if (!('geolocation' in navigator)) {
      return Promise.reject(new LocationError('unsupported'));
    }
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        resolve,
        (error) => reject(mapGeolocationError(error)),
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0,
        },
      );
    });
  },

  async reverseGeocode(latitude: number, longitude: number) {
    const params = new URLSearchParams({
      format: 'jsonv2',
      lat: latitude.toFixed(6),
      lon: longitude.toFixed(6),
      zoom: '10',
      addressdetails: '1',
    });
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?${params.toString()}`,
      { headers: { Accept: 'application/json' } },
    );
    if (!response.ok) throw new Error('reverse-geocode-failed');
    const data = (await response.json()) as {
      address?: Record<string, string | undefined>;
    };
    return formatAddress(data.address ?? {});
  },

  fromPosition(position: GeolocationPosition, place?: Partial<UserLocation>): UserLocation {
    return {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracy: position.coords.accuracy,
      timestamp: Date.now(),
      placeName: place?.placeName || 'Your current area',
      district: place?.district || '',
      state: place?.state || '',
      source: 'live',
    };
  },

  fromManual(location: UserLocation): UserLocation {
    return { ...location, timestamp: Date.now(), source: 'manual' };
  },
};

export const locationErrorMessage: Record<LocationErrorCode, string> = {
  'permission-denied':
    'Location permission is turned off. Please enable location or choose your village manually.',
  'position-unavailable':
    'We could not find your location. Check your signal or choose your village manually.',
  timeout:
    'Location took too long to respond. Try again or choose your village manually.',
  unsupported:
    'This browser does not support live location. Please choose your village manually.',
};
