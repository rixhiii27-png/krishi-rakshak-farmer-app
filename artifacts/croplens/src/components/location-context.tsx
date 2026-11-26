import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  LocationError,
  LocationService,
  type DistrictLocationEntry,
  type LocationErrorCode,
  type SavedFarm,
  type UserLocation,
  ALL_INDIAN_AGRICULTURAL_DISTRICTS,
  locationErrorMessage,
} from '@/lib/location-service';
import {
  weatherService,
  type WeatherForecast,
} from '@/lib/weather-service';

export type LocationContextStatus =
  | 'idle'
  | 'detecting'
  | 'requesting'
  | 'ready'
  | 'permission-denied'
  | 'error'
  | 'manual'
  | 'offline';

export type PermissionState = 'prompt' | 'granted' | 'denied' | 'unsupported';

type LocationContextValue = {
  location: UserLocation | null;
  lastKnownLocation: UserLocation | null;
  status: LocationContextStatus;
  permissionState: PermissionState;
  errorType: LocationErrorCode | null;
  message: string;
  accuracyWarning: boolean;
  isLiveTracking: boolean;
  isOnline: boolean;
  savedFarms: SavedFarm[];
  activeFarm: SavedFarm | null;
  weather: WeatherForecast | null;
  weatherLoading: boolean;
  weatherError: string | null;
  attemptInfo: { attempt: number; bestAccuracy: number | null } | null;
  requestLocation: (options?: { silent?: boolean; forceFresh?: boolean }) => Promise<UserLocation | null>;
  refreshLocation: () => Promise<UserLocation | null>;
  startLiveTracking: () => void;
  stopLiveTracking: () => void;
  selectManualLocation: (entry: DistrictLocationEntry | UserLocation) => void;
  saveFarmLocation: (farmData: Omit<SavedFarm, 'id' | 'createdAt' | 'updatedAt'>) => SavedFarm;
  updateFarmLocation: (id: string, updates: Partial<SavedFarm>) => SavedFarm | null;
  deleteFarmLocation: (id: string) => void;
  useFarmLocation: (farm: SavedFarm) => void;
  stopUsingLocation: () => void;
  deleteAllLocationData: () => void;
  refreshWeather: () => Promise<void>;
  setMockLocationForTesting: (entry: DistrictLocationEntry) => void;
};

const LocationContext = createContext<LocationContextValue | null>(null);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [permissionState, setPermissionState] = useState<PermissionState>('prompt');
  const [location, setLocation] = useState<UserLocation | null>(() =>
    LocationService.getSaved(),
  );
  const [lastKnownLocation, setLastKnownLocation] = useState<UserLocation | null>(() =>
    LocationService.getLastKnown(),
  );
  const [savedFarms, setSavedFarms] = useState<SavedFarm[]>(() =>
    LocationService.getSavedFarms(),
  );
  const [activeFarm, setActiveFarm] = useState<SavedFarm | null>(null);

  const [status, setStatus] = useState<LocationContextStatus>(() => {
    if (!navigator.onLine && !location) return 'offline';
    if (location) {
      if (location.source === 'manual') return 'manual';
      return 'ready';
    }
    return 'idle';
  });

  const [errorType, setErrorType] = useState<LocationErrorCode | null>(null);
  const [message, setMessage] = useState<string>('');
  const [accuracyWarning, setAccuracyWarning] = useState<boolean>(
    Boolean(location?.accuracyWarning),
  );
  const [isLiveTracking, setIsLiveTracking] = useState<boolean>(false);
  const [attemptInfo, setAttemptInfo] = useState<{ attempt: number; bestAccuracy: number | null } | null>(null);

  const [weather, setWeather] = useState<WeatherForecast | null>(() =>
    location ? weatherService.getCached(location.latitude, location.longitude) : null,
  );
  const [weatherLoading, setWeatherLoading] = useState<boolean>(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const activeWeatherAbortRef = useRef<AbortController | null>(null);
  const stopLiveTrackingFnRef = useRef<(() => void) | null>(null);
  const requestInProgressRef = useRef<boolean>(false);

  // Online / Offline listener
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (location) {
        void fetchWeatherForCoords(location.latitude, location.longitude, true);
      }
    };
    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [location]);

  // Initial permission check
  useEffect(() => {
    void LocationService.checkPermissionState().then(setPermissionState);
  }, []);

  // Fetch weather for coordinates
  const fetchWeatherForCoords = useCallback(
    async (lat: number, lon: number, bypassCache = false) => {
      if (!navigator.onLine) {
        const cached = weatherService.getCached(lat, lon);
        if (cached) {
          setWeather(cached);
          setWeatherLoading(false);
          setWeatherError(null);
        }
        return;
      }

      if (activeWeatherAbortRef.current) {
        activeWeatherAbortRef.current.abort();
      }
      const abortController = new AbortController();
      activeWeatherAbortRef.current = abortController;

      if (!bypassCache) {
        const cached = weatherService.getCached(lat, lon);
        if (cached) {
          setWeather(cached);
          setWeatherLoading(false);
          setWeatherError(null);
          return;
        }
      }

      setWeatherLoading(true);
      setWeatherError(null);

      try {
        const fresh = await weatherService.getForecast(
          lat,
          lon,
          abortController.signal,
        );
        if (!abortController.signal.aborted) {
          setWeather(fresh);
          setWeatherError(null);
        }
      } catch (err) {
        if (!abortController.signal.aborted) {
          const errMsg =
            (err as Error)?.message || 'Unable to fetch meteorological forecast for these coordinates';
          setWeatherError(errMsg);
        }
      } finally {
        if (!abortController.signal.aborted) {
          setWeatherLoading(false);
        }
      }
    },
    [],
  );

  // Sync weather when coordinates change
  useEffect(() => {
    if (location && typeof location.latitude === 'number' && typeof location.longitude === 'number') {
      void fetchWeatherForCoords(location.latitude, location.longitude);
    }
  }, [location?.latitude, location?.longitude, fetchWeatherForCoords]);

  // Multi-attempt high-accuracy GPS acquisition
  const requestLocation = useCallback(
    async (options?: { silent?: boolean; forceFresh?: boolean }): Promise<UserLocation | null> => {
      if (requestInProgressRef.current) {
        return location;
      }
      requestInProgressRef.current = true;

      setStatus('detecting');
      setErrorType(null);
      setMessage('Acquiring high-accuracy satellite fix...');
      setAttemptInfo({ attempt: 1, bestAccuracy: null });

      try {
        const { position, attempts } = await LocationService.requestHighAccuracyLocation({
          maxAttempts: 3,
          onAttemptProgress: (attempt, bestAccuracy) => {
            setAttemptInfo({ attempt, bestAccuracy });
            setMessage(`Refining GPS fix (Attempt ${attempt}/3, Accuracy: ±${Math.round(bestAccuracy || 0)}m)...`);
          },
        });

        setPermissionState('granted');

        let geoAddress = {
          country: 'India',
          state: '',
          district: 'Local District',
          villageOrTown: 'Current Location',
          formattedAddress: 'Current Location',
        };

        try {
          geoAddress = await LocationService.reverseGeocode(
            position.coords.latitude,
            position.coords.longitude,
          );
        } catch {
          // Fallback to spatial matching
        }

        const nextLocation = LocationService.fromPosition(
          position,
          geoAddress,
          'gps',
          attempts,
        );

        LocationService.save(nextLocation);
        setLocation(nextLocation);
        setLastKnownLocation(nextLocation);
        setStatus('ready');
        setErrorType(null);
        setAccuracyWarning(Boolean(nextLocation.accuracyWarning));
        setAttemptInfo(null);
        setMessage('');

        void fetchWeatherForCoords(nextLocation.latitude, nextLocation.longitude, true);
        return nextLocation;
      } catch (error) {
        setAttemptInfo(null);
        const code: LocationErrorCode =
          error instanceof LocationError ? error.code : 'position-unavailable';

        setErrorType(code);
        if (code === 'permission-denied') {
          setPermissionState('denied');
          setStatus('permission-denied');
        } else {
          setStatus('error');
        }
        setMessage(locationErrorMessage[code] || error?.toString() || 'Location acquisition failed');
        return null;
      } finally {
        requestInProgressRef.current = false;
      }
    },
    [fetchWeatherForCoords, location],
  );

  // Live GPS Tracking with watchPosition
  const startLiveTracking = useCallback(() => {
    if (stopLiveTrackingFnRef.current) {
      stopLiveTrackingFnRef.current();
      stopLiveTrackingFnRef.current = null;
    }

    setIsLiveTracking(true);
    setMessage('Live tracking active (updating in real time)...');

    const stopFn = LocationService.startWatchingPosition(
      async (pos) => {
        try {
          const geo = await LocationService.reverseGeocode(
            pos.coords.latitude,
            pos.coords.longitude,
          );
          const liveLoc = LocationService.fromPosition(pos, geo, 'live-tracker');
          LocationService.save(liveLoc);
          setLocation(liveLoc);
          setLastKnownLocation(liveLoc);
          setStatus('ready');
        } catch {
          // ignore minor reverse geocode hiccups during fast motion
        }
      },
      (err) => {
        console.warn('Live tracking error:', err);
        setIsLiveTracking(false);
      },
    );

    stopLiveTrackingFnRef.current = stopFn;
  }, []);

  const stopLiveTracking = useCallback(() => {
    if (stopLiveTrackingFnRef.current) {
      stopLiveTrackingFnRef.current();
      stopLiveTrackingFnRef.current = null;
    }
    setIsLiveTracking(false);
  }, []);

  // Clean up live tracker on unmount
  useEffect(() => {
    return () => {
      if (stopLiveTrackingFnRef.current) {
        stopLiveTrackingFnRef.current();
        stopLiveTrackingFnRef.current = null;
      }
    };
  }, []);

  // Manual selection
  const selectManualLocation = useCallback(
    (entry: DistrictLocationEntry | UserLocation) => {
      stopLiveTracking();
      const manual = LocationService.fromManual(entry);
      LocationService.save(manual);
      setLocation(manual);
      setLastKnownLocation(manual);
      setActiveFarm(null);
      setStatus('manual');
      setErrorType(null);
      setAccuracyWarning(false);
      setMessage(`Location set to ${manual.placeName}, ${manual.state}`);
      void fetchWeatherForCoords(manual.latitude, manual.longitude, true);
    },
    [fetchWeatherForCoords, stopLiveTracking],
  );

  // Saved Farms Management
  const saveFarmLocation = useCallback(
    (farmData: Omit<SavedFarm, 'id' | 'createdAt' | 'updatedAt'>): SavedFarm => {
      const saved = LocationService.saveFarm(farmData);
      setSavedFarms(LocationService.getSavedFarms());
      return saved;
    },
    [],
  );

  const updateFarmLocation = useCallback(
    (id: string, updates: Partial<SavedFarm>): SavedFarm | null => {
      const updated = LocationService.updateFarm(id, updates);
      setSavedFarms(LocationService.getSavedFarms());
      if (activeFarm?.id === id && updated) {
        setActiveFarm(updated);
        const loc = LocationService.fromSavedFarm(updated);
        setLocation(loc);
        void fetchWeatherForCoords(loc.latitude, loc.longitude, true);
      }
      return updated;
    },
    [activeFarm, fetchWeatherForCoords],
  );

  const deleteFarmLocation = useCallback((id: string) => {
    LocationService.deleteFarm(id);
    setSavedFarms(LocationService.getSavedFarms());
    if (activeFarm?.id === id) {
      setActiveFarm(null);
    }
  }, [activeFarm]);

  const useFarmLocation = useCallback(
    (farm: SavedFarm) => {
      stopLiveTracking();
      setActiveFarm(farm);
      const farmLoc = LocationService.fromSavedFarm(farm);
      LocationService.save(farmLoc);
      setLocation(farmLoc);
      setStatus('ready');
      setErrorType(null);
      setAccuracyWarning(false);
      setMessage(`Using Farm: ${farm.name}`);
      void fetchWeatherForCoords(farmLoc.latitude, farmLoc.longitude, true);
    },
    [fetchWeatherForCoords, stopLiveTracking],
  );

  // Privacy: "Stop using my location"
  const stopUsingLocation = useCallback(() => {
    stopLiveTracking();
    LocationService.clearActive();
    setLocation(null);
    setActiveFarm(null);
    setStatus('idle');
    setWeather(null);
    setMessage('');
    setErrorType(null);
  }, [stopLiveTracking]);

  // Privacy: "Delete all saved locations"
  const deleteAllLocationData = useCallback(() => {
    stopLiveTracking();
    LocationService.wipeAll();
    setLocation(null);
    setLastKnownLocation(null);
    setSavedFarms([]);
    setActiveFarm(null);
    setStatus('idle');
    setWeather(null);
    setMessage('All location history and saved farms have been deleted.');
    setErrorType(null);
  }, [stopLiveTracking]);

  const refreshLocation = useCallback(async () => {
    return requestLocation({ forceFresh: true });
  }, [requestLocation]);

  const refreshWeather = useCallback(async () => {
    if (location) {
      await fetchWeatherForCoords(location.latitude, location.longitude, true);
    }
  }, [fetchWeatherForCoords, location]);

  // Developer testing mock location across Indian regions
  const setMockLocationForTesting = useCallback(
    (entry: DistrictLocationEntry) => {
      stopLiveTracking();
      const mockLoc: UserLocation = {
        latitude: entry.latitude,
        longitude: entry.longitude,
        accuracy: 15,
        accuracyLevel: 'very-precise',
        accuracyDescription: 'High Precision (~15 m) [Test Region]',
        timestamp: Date.now(),
        placeName: entry.placeName,
        district: entry.district,
        state: entry.state,
        country: 'India',
        formattedAddress: `${entry.placeName}, ${entry.district}, ${entry.state}`,
        source: 'gps',
        accuracyWarning: false,
      };
      LocationService.save(mockLoc);
      setLocation(mockLoc);
      setLastKnownLocation(mockLoc);
      setStatus('ready');
      setErrorType(null);
      setAccuracyWarning(false);
      setMessage(`[Test Mode] Simulated GPS: ${entry.placeName} (${entry.state})`);
      void fetchWeatherForCoords(mockLoc.latitude, mockLoc.longitude, true);
    },
    [fetchWeatherForCoords, stopLiveTracking],
  );

  // Auto-request location on initial mount if not yet selected
  useEffect(() => {
    const saved = LocationService.getSaved();
    if (!saved) {
      void requestLocation({ silent: true });
    } else if (saved.source === 'gps') {
      // If GPS is older than 2 hours, refresh in background
      if (Date.now() - saved.timestamp > 7200000) {
        void requestLocation({ silent: true });
      }
    }
  }, [requestLocation]);

  const value = useMemo<LocationContextValue>(
    () => ({
      location,
      lastKnownLocation,
      status,
      permissionState,
      errorType,
      message,
      accuracyWarning,
      isLiveTracking,
      isOnline,
      savedFarms,
      activeFarm,
      weather,
      weatherLoading,
      weatherError,
      attemptInfo,
      requestLocation,
      refreshLocation,
      startLiveTracking,
      stopLiveTracking,
      selectManualLocation,
      saveFarmLocation,
      updateFarmLocation,
      deleteFarmLocation,
      useFarmLocation,
      stopUsingLocation,
      deleteAllLocationData,
      refreshWeather,
      setMockLocationForTesting,
    }),
    [
      location,
      lastKnownLocation,
      status,
      permissionState,
      errorType,
      message,
      accuracyWarning,
      isLiveTracking,
      isOnline,
      savedFarms,
      activeFarm,
      weather,
      weatherLoading,
      weatherError,
      attemptInfo,
      requestLocation,
      refreshLocation,
      startLiveTracking,
      stopLiveTracking,
      selectManualLocation,
      saveFarmLocation,
      updateFarmLocation,
      deleteFarmLocation,
      useFarmLocation,
      stopUsingLocation,
      deleteAllLocationData,
      refreshWeather,
      setMockLocationForTesting,
    ],
  );

  return (
    <LocationContext.Provider value={value}>{children}</LocationContext.Provider>
  );
}

export function useLocationService() {
  const value = useContext(LocationContext);
  if (!value) {
    throw new Error('useLocationService must be used within a LocationProvider');
  }
  return value;
}
