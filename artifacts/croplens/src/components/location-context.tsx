import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import {
  LocationError,
  LocationService,
  type UserLocation,
  locationErrorMessage,
} from '@/lib/location-service';

type LocationContextValue = {
  location: UserLocation | null;
  status: 'idle' | 'requesting' | 'ready' | 'error';
  message: string;
  requestLocation: () => Promise<void>;
  refreshLocation: () => Promise<void>;
  selectManualLocation: (location: UserLocation) => void;
};

const LocationContext = createContext<LocationContextValue | null>(null);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<UserLocation | null>(() =>
    LocationService.getSaved(),
  );
  const [status, setStatus] = useState<LocationContextValue['status']>(
    location ? 'ready' : 'idle',
  );
  const [message, setMessage] = useState('');

  const requestLocation = useCallback(async () => {
    setStatus('requesting');
    setMessage('');
    try {
      const position = await LocationService.requestBrowserLocation();
      let place: Partial<UserLocation> = {};
      try {
        place = await LocationService.reverseGeocode(
          position.coords.latitude,
          position.coords.longitude,
        );
      } catch {
        setMessage(
          'Location saved. We could not find a place name, so please choose your village or city below.',
        );
      }
      const next = LocationService.fromPosition(position, place);
      LocationService.save(next);
      setLocation(next);
      setStatus('ready');
    } catch (error) {
      const code =
        error instanceof LocationError ? error.code : 'position-unavailable';
      setStatus('error');
      setMessage(locationErrorMessage[code]);
    }
  }, []);

  const selectManualLocation = useCallback((next: UserLocation) => {
    const manual = LocationService.fromManual(next);
    LocationService.save(manual);
    setLocation(manual);
    setStatus('ready');
    setMessage('Using the selected village or market area.');
  }, []);

  const value = useMemo(
    () => ({
      location,
      status,
      message,
      requestLocation,
      refreshLocation: requestLocation,
      selectManualLocation,
    }),
    [location, message, requestLocation, selectManualLocation, status],
  );

  return (
    <LocationContext.Provider value={value}>{children}</LocationContext.Provider>
  );
}

export function useLocationService() {
  const value = useContext(LocationContext);
  if (!value) throw new Error('useLocationService must be used inside LocationProvider');
  return value;
}
