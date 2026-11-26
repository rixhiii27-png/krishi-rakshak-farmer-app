import { useState } from 'react';
import {
  MapPin,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Navigation,
  Compass,
  Radio,
  Search,
  Plus,
  Trash2,
  BookmarkCheck,
  Shield,
  Layers,
  HelpCircle,
  Eye,
  SlidersHorizontal,
  X,
  Sparkles,
} from 'lucide-react';
import { useLocationService } from '@/components/location-context';
import { useI18n } from '@/components/i18n-context';
import {
  ALL_INDIAN_AGRICULTURAL_DISTRICTS,
  classifyAccuracy,
  formatRelativeLocationTime,
  type DistrictLocationEntry,
  type SavedFarm,
} from '@/lib/location-service';
import { MarketplaceMap } from '@/components/marketplace/marketplace-map';
import { marketService } from '@/lib/market-service';
import { VERIFIED_BUYERS } from '@/lib/market-data-registry';

export function LocationCard({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  const {
    location,
    lastKnownLocation,
    status,
    permissionState,
    message,
    accuracyWarning,
    isLiveTracking,
    isOnline,
    savedFarms,
    activeFarm,
    attemptInfo,
    requestLocation,
    refreshLocation,
    startLiveTracking,
    stopLiveTracking,
    selectManualLocation,
    saveFarmLocation,
    deleteFarmLocation,
    useFarmLocation,
    stopUsingLocation,
    deleteAllLocationData,
    setMockLocationForTesting,
  } = useLocationService();

  const [showManualPicker, setShowManualPicker] = useState(false);
  const [showFarmModal, setShowFarmModal] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const [showTestRegionModal, setShowTestRegionModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegionFilter, setSelectedRegionFilter] = useState<string>('All');

  // Farm Creation Form State
  const [newFarmName, setNewFarmName] = useState('');
  const [newFarmCrops, setNewFarmCrops] = useState('Paddy, Wheat, Vegetables');
  const [newFarmAcres, setNewFarmAcres] = useState('3.5');

  const accuracyData = classifyAccuracy(location?.accuracy ?? null);

  const filteredDistricts = ALL_INDIAN_AGRICULTURAL_DISTRICTS.filter((d) => {
    const matchesSearch =
      !searchQuery.trim() ||
      d.placeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.state.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (d.majorCrops && d.majorCrops.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase())));

    const matchesRegion =
      selectedRegionFilter === 'All' || d.region === selectedRegionFilter;

    return matchesSearch && matchesRegion;
  });

  const activeLat = location?.latitude ?? 12.9716;
  const activeLon = location?.longitude ?? 77.5946;
  const nearbyMarkets = location
    ? marketService.getNearbyMarkets(location.latitude, location.longitude, { radiusKm: 150 })
    : [];

  const handleSaveCurrentAsFarm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!location) return;
    const name = newFarmName.trim() || `${location.placeName} Farm`;
    const saved = saveFarmLocation({
      name,
      latitude: location.latitude,
      longitude: location.longitude,
      state: location.state,
      district: location.district,
      taluk: location.taluk,
      village: location.placeName,
      pinCode: location.pinCode,
      cropType: newFarmCrops,
      areaAcres: parseFloat(newFarmAcres) || 2,
    });
    useFarmLocation(saved);
    setShowFarmModal(false);
    setNewFarmName('');
  };

  return (
    <section className={`location-card ${compact ? 'location-card-compact' : ''}`}>
      {/* Top Banner / Explanation if permission needed */}
      {permissionState === 'prompt' && !location && (
        <div
          style={{
            padding: '10px 14px',
            background: 'hsl(142 60% 95%)',
            border: '1px solid hsl(142 60% 80%)',
            borderRadius: 8,
            marginBottom: 12,
            fontSize: 12,
            lineHeight: 1.4,
            color: 'hsl(142 70% 20%)',
          }}
        >
          <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
            <MapPin size={14} color="hsl(142 70% 30%)" />
            <span>Enable Real Device GPS</span>
          </div>
          <p style={{ margin: 0, opacity: 0.9 }}>
            KRISHI RAKSHAK uses your location to provide local weather, nearby market prices, nearby buyers, agricultural information and location-based services.
          </p>
        </div>
      )}

      {/* Header Info */}
      <div className="location-card-top">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span className="eyebrow" style={{ color: 'hsl(var(--primary))' }}>
              {location?.source === 'gps'
                ? '📍 Real Device GPS'
                : location?.source === 'live-tracker'
                ? '📡 Live Tracking Active'
                : location?.source === 'saved-farm'
                ? `📌 Saved Farm: ${location.placeName}`
                : location?.source === 'last-known'
                ? '⏱️ Last Known Location'
                : location
                ? '📍 Selected Location'
                : '📍 Location Status'}
            </span>

            {/* Accuracy Badge */}
            {location && location.accuracy !== null && (
              <span
                className={`pill ${accuracyData.badgeClass === 'emerald' ? 'emerald' : accuracyData.badgeClass === 'amber' ? 'gold' : 'ruby'}`}
                style={{ fontSize: 10, padding: '2px 8px', fontWeight: 600 }}
                title={`Device reported uncertainty radius: ±${Math.round(location.accuracy)} meters`}
              >
                {accuracyData.description}
              </span>
            )}

            {!isOnline && (
              <span className="pill gold" style={{ fontSize: 10, padding: '2px 6px' }}>
                Offline Mode
              </span>
            )}
          </div>

          <h2 className="card-title" style={{ marginTop: 2, display: 'flex', alignItems: 'center', gap: 6 }}>
            <MapPin size={18} color="hsl(var(--primary))" aria-hidden="true" style={{ flexShrink: 0 }} />
            <span>
              {location
                ? [location.placeName, location.district !== location.placeName ? location.district : '', location.state]
                    .filter(Boolean)
                    .join(', ')
                : status === 'detecting'
                ? '📍 Detecting your location...'
                : 'No location selected'}
            </span>
          </h2>
        </div>

        {/* Primary Action Button */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button
            className="ghost-button"
            onClick={() => void refreshLocation()}
            disabled={status === 'detecting'}
            type="button"
            data-testid="button-refresh-location"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
            title="Request fresh high-accuracy satellite GPS fix"
          >
            <RefreshCw size={14} className={status === 'detecting' ? 'spin' : ''} />
            {status === 'detecting'
              ? 'Fixing GPS…'
              : location?.source === 'gps' || location?.source === 'live-tracker'
              ? 'Refresh GPS'
              : 'Detect Location'}
          </button>

          <button
            className="ghost-button"
            onClick={() => setShowManualPicker(true)}
            type="button"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
            title="Search district across all Indian states"
          >
            <Search size={14} />
            <span>Search</span>
          </button>
        </div>
      </div>

      {/* Attempt progress message */}
      {attemptInfo && (
        <div
          style={{
            marginTop: 8,
            padding: '6px 10px',
            background: 'hsl(195 90% 95%)',
            border: '1px solid hsl(195 70% 80%)',
            borderRadius: 6,
            fontSize: 12,
            color: 'hsl(195 80% 25%)',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <Navigation size={13} className="spin" color="hsl(195 80% 40%)" />
          <span>Refining GPS fix (Attempt {attemptInfo.attempt}/3)... Best accuracy: {attemptInfo.bestAccuracy ? `±${Math.round(attemptInfo.bestAccuracy)}m` : 'Measuring...'}</span>
        </div>
      )}

      {/* Accuracy Warning */}
      {accuracyWarning && location?.accuracy && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 12px',
            background: 'hsl(38 92% 50% / .12)',
            border: '1px solid hsl(38 92% 50% / .3)',
            borderRadius: 8,
            color: 'hsl(38 80% 25%)',
            fontSize: 12,
            marginTop: 8,
          }}
        >
          <AlertTriangle size={15} color="hsl(38 92% 45%)" />
          <span>
            Location accuracy is approximate (reported uncertainty: ±{Math.round(location.accuracy)} m). For highest precision, step outdoors.
          </span>
          <button
            type="button"
            className="ghost-button"
            style={{ fontSize: 11, padding: '2px 8px', height: 'auto', marginLeft: 'auto' }}
            onClick={() => void refreshLocation()}
          >
            Refine GPS
          </button>
        </div>
      )}

      {/* Technical coordinate bar */}
      {location && (
        <div className="location-technical" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 8, fontSize: 11 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Compass size={12} />
            Lat {location.latitude.toFixed(5)}, Lon {location.longitude.toFixed(5)}
          </span>
          {location.accuracy && (
            <span>Uncertainty: ±{Math.round(location.accuracy)} m</span>
          )}
          <span>
            {location.source === 'last-known'
              ? `Last location: ${formatRelativeLocationTime(location.timestamp)}`
              : `Updated: ${formatRelativeLocationTime(location.timestamp)}`}
          </span>
          {location.pinCode && <span>PIN: {location.pinCode}</span>}
        </div>
      )}

      {/* Action Toolbars: Live Tracking, Save Farm, Open Map, Privacy */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 12, paddingTop: 10, borderTop: '1px solid hsl(var(--border))' }}>
        {/* Live Tracking toggle */}
        <button
          type="button"
          className={`ghost-button ${isLiveTracking ? 'pill gold' : ''}`}
          style={{ fontSize: 12, padding: '4px 10px', height: 'auto', display: 'inline-flex', alignItems: 'center', gap: 5 }}
          onClick={() => (isLiveTracking ? stopLiveTracking() : startLiveTracking())}
          title={isLiveTracking ? 'Stop live GPS tracking to conserve battery' : 'Enable live GPS tracking for real-time buyer/mandi distances'}
        >
          <Radio size={13} className={isLiveTracking ? 'spin' : ''} color={isLiveTracking ? '#b45309' : 'currentColor'} />
          <span>{isLiveTracking ? 'Live Tracking ON' : 'Live Tracking'}</span>
        </button>

        {/* Save Current as Farm */}
        <button
          type="button"
          className="ghost-button"
          style={{ fontSize: 12, padding: '4px 10px', height: 'auto', display: 'inline-flex', alignItems: 'center', gap: 5 }}
          onClick={() => setShowFarmModal(true)}
        >
          <BookmarkCheck size={13} />
          <span>{savedFarms.length > 0 ? `Farms (${savedFarms.length})` : 'Save Farm'}</span>
        </button>

        {/* Open Map */}
        <button
          type="button"
          className="ghost-button"
          style={{ fontSize: 12, padding: '4px 10px', height: 'auto', display: 'inline-flex', alignItems: 'center', gap: 5 }}
          onClick={() => setShowMapModal(true)}
          disabled={!location}
        >
          <Layers size={13} />
          <span>Interactive Map</span>
        </button>

        {/* Privacy Controls */}
        <button
          type="button"
          className="ghost-button"
          style={{ fontSize: 12, padding: '4px 10px', height: 'auto', display: 'inline-flex', alignItems: 'center', gap: 5 }}
          onClick={() => setShowPrivacyModal(true)}
        >
          <Shield size={13} />
          <span>Privacy</span>
        </button>

        {/* Dev / Testing Region Simulator */}
        <button
          type="button"
          className="ghost-button"
          style={{ fontSize: 11, padding: '4px 8px', height: 'auto', opacity: 0.85, marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 4 }}
          onClick={() => setShowTestRegionModal(true)}
          title="Test Krishi Rakshak location features across Indian regions"
        >
          <Sparkles size={12} color="hsl(var(--primary))" />
          <span>Test India Regions</span>
        </button>
      </div>

      {message && <p className="location-message" style={{ marginTop: 8, fontSize: 12 }}>{message}</p>}

      {/* =========================================================================
          MODAL 1: MANUAL LOCATION SEARCH ACROSS ALL INDIAN REGIONS
         ========================================================================= */}
      {showManualPicker && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: 16,
          }}
          onClick={() => setShowManualPicker(false)}
        >
          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: 580,
              maxHeight: '85vh',
              overflowY: 'auto',
              padding: 20,
              background: 'hsl(var(--card))',
              borderRadius: 12,
              boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Search size={18} color="hsl(var(--primary))" />
                  Select Location in India
                </h3>
                <p style={{ margin: '2px 0 0', fontSize: 12, opacity: 0.75 }}>
                  Covers all 28 States & 8 Union Territories with APMC Mandis
                </p>
              </div>
              <button
                type="button"
                className="ghost-button"
                style={{ padding: 6, borderRadius: '50%' }}
                onClick={() => setShowManualPicker(false)}
              >
                <X size={18} />
              </button>
            </div>

            {/* Search Input */}
            <div style={{ position: 'relative', marginBottom: 12 }}>
              <Search size={16} style={{ position: 'absolute', left: 12, top: 12, opacity: 0.5 }} />
              <input
                type="text"
                className="select-input"
                style={{ width: '100%', paddingLeft: 36, fontSize: 14 }}
                placeholder="Search village, district, state, or crop (e.g. Malda, Ludhiana, Guntur)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
            </div>

            {/* Region Filter Chips */}
            <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 8, marginBottom: 12 }}>
              {['All', 'South', 'North', 'West', 'East', 'Central', 'Northeast', 'Himalayas', 'Islands'].map((reg) => (
                <button
                  key={reg}
                  type="button"
                  onClick={() => setSelectedRegionFilter(reg)}
                  className={`pill ${selectedRegionFilter === reg ? 'emerald' : 'gray'}`}
                  style={{ fontSize: 11, cursor: 'pointer', padding: '4px 10px', whiteSpace: 'nowrap' }}
                >
                  {reg}
                </button>
              ))}
            </div>

            {/* District List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 340, overflowY: 'auto' }}>
              {filteredDistricts.map((d) => (
                <div
                  key={`${d.state}-${d.district}-${d.placeName}`}
                  onClick={() => {
                    selectManualLocation(d);
                    setShowManualPicker(false);
                  }}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: '1px solid hsl(var(--border))',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'all 0.15s ease',
                  }}
                  className="hover:bg-accent"
                >
                  <div>
                    <strong style={{ fontSize: 14, display: 'block' }}>
                      {d.placeName} ({d.district})
                    </strong>
                    <span style={{ fontSize: 12, opacity: 0.75 }}>
                      {d.state} · <span className="pill gold" style={{ fontSize: 9, padding: '1px 5px' }}>{d.region} India</span>
                    </span>
                    {d.majorCrops && (
                      <span style={{ display: 'block', fontSize: 11, color: 'hsl(var(--primary))', marginTop: 2 }}>
                        🌾 Crops: {d.majorCrops.join(', ')}
                      </span>
                    )}
                  </div>
                  <button type="button" className="ghost-button" style={{ fontSize: 12, padding: '4px 10px' }}>
                    Select
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 2: SAVED FARMS MANAGEMENT
         ========================================================================= */}
      {showFarmModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: 16,
          }}
          onClick={() => setShowFarmModal(false)}
        >
          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: 520,
              maxHeight: '85vh',
              overflowY: 'auto',
              padding: 20,
              background: 'hsl(var(--card))',
              borderRadius: 12,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <BookmarkCheck size={18} color="hsl(var(--primary))" />
                  Saved Farm Plots
                </h3>
                <p style={{ margin: '2px 0 0', fontSize: 12, opacity: 0.75 }}>
                  Save your specific agricultural land coordinates for targeted weather and mandi insights
                </p>
              </div>
              <button
                type="button"
                className="ghost-button"
                style={{ padding: 6, borderRadius: '50%' }}
                onClick={() => setShowFarmModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            {/* Save Current Location as Farm Form */}
            {location && (
              <form onSubmit={handleSaveCurrentAsFarm} style={{ padding: 12, background: 'hsl(var(--muted))', borderRadius: 8, marginBottom: 16 }}>
                <span style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 8, color: 'hsl(var(--primary))' }}>
                  📌 Save Current Position ({location.placeName}, {location.state}):
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <input
                    type="text"
                    className="select-input"
                    placeholder="Farm Name (e.g., North Field / Orchard / Rice Paddy)"
                    value={newFarmName}
                    onChange={(e) => setNewFarmName(e.target.value)}
                    required
                  />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <input
                      type="text"
                      className="select-input"
                      placeholder="Crops (e.g., Tomato, Paddy)"
                      value={newFarmCrops}
                      onChange={(e) => setNewFarmCrops(e.target.value)}
                    />
                    <input
                      type="number"
                      step="0.1"
                      className="select-input"
                      placeholder="Area in Acres (e.g., 3.5)"
                      value={newFarmAcres}
                      onChange={(e) => setNewFarmAcres(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="primary-button" style={{ fontSize: 13, padding: '8px 12px' }}>
                    <Plus size={15} /> Save This Farm
                  </button>
                </div>
              </form>
            )}

            {/* List of Saved Farms */}
            <span style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 8 }}>
              Your Saved Farms ({savedFarms.length}):
            </span>

            {savedFarms.length === 0 ? (
              <p style={{ fontSize: 13, opacity: 0.7, textAlign: 'center', margin: '16px 0' }}>
                No farm plots saved yet. Use your device GPS to save your farm!
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {savedFarms.map((farm) => {
                  const isActive = activeFarm?.id === farm.id || (location?.source === 'saved-farm' && location.placeName === farm.name);
                  return (
                    <div
                      key={farm.id}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 8,
                        border: `1px solid ${isActive ? 'hsl(var(--primary))' : 'hsl(var(--border))'}`,
                        background: isActive ? 'hsl(var(--primary) / 0.08)' : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: 14, display: 'block' }}>
                          {farm.name} {isActive && <span className="pill emerald" style={{ fontSize: 9, padding: '1px 5px' }}>Active</span>}
                        </strong>
                        <span style={{ fontSize: 11, opacity: 0.75 }}>
                          {farm.village || farm.district}, {farm.state} · Lat {farm.latitude.toFixed(4)}, Lon {farm.longitude.toFixed(4)}
                        </span>
                        {farm.cropType && (
                          <span style={{ display: 'block', fontSize: 11, color: 'hsl(var(--primary))' }}>
                            🌾 {farm.cropType} {farm.areaAcres ? `(${farm.areaAcres} acres)` : ''}
                          </span>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="primary-button"
                          style={{ fontSize: 11, padding: '4px 8px', height: 'auto' }}
                          onClick={() => {
                            useFarmLocation(farm);
                            setShowFarmModal(false);
                          }}
                        >
                          Use Farm
                        </button>
                        <button
                          type="button"
                          className="ghost-button"
                          style={{ fontSize: 11, padding: '4px 8px', height: 'auto', color: 'hsl(0 70% 50%)' }}
                          onClick={() => deleteFarmLocation(farm.id)}
                          title="Delete saved farm"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 3: INTERACTIVE MAP VIEWER
         ========================================================================= */}
      {showMapModal && location && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: 16,
          }}
          onClick={() => setShowMapModal(false)}
        >
          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: 820,
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: 20,
              background: 'hsl(var(--card))',
              borderRadius: 12,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Layers size={18} color="hsl(var(--primary))" />
                  Live Agricultural Map & Nearby Mandis
                </h3>
                <p style={{ margin: '2px 0 0', fontSize: 12, opacity: 0.75 }}>
                  Centered at: {location.placeName}, {location.state} (Accuracy: {location.accuracy ? `±${Math.round(location.accuracy)}m` : 'Manual'})
                </p>
              </div>
              <button
                type="button"
                className="ghost-button"
                style={{ padding: 6, borderRadius: '50%' }}
                onClick={() => setShowMapModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ height: 420, borderRadius: 10, overflow: 'hidden', border: '1px solid hsl(var(--border))' }}>
              <MarketplaceMap
                userLocation={{
                  latitude: location.latitude,
                  longitude: location.longitude,
                  placeName: location.placeName,
                  district: location.district,
                  state: location.state,
                  source: location.source === 'gps' || location.source === 'live-tracker' ? 'live' : 'manual',
                }}
                nearbyMarkets={nearbyMarkets}
                buyers={VERIFIED_BUYERS}
              />
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 4: PRIVACY CONTROLS
         ========================================================================= */}
      {showPrivacyModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: 16,
          }}
          onClick={() => setShowPrivacyModal(false)}
        >
          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: 480,
              padding: 20,
              background: 'hsl(var(--card))',
              borderRadius: 12,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Shield size={18} color="hsl(var(--primary))" />
                Location & Privacy Controls
              </h3>
              <button
                type="button"
                className="ghost-button"
                style={{ padding: 6, borderRadius: '50%' }}
                onClick={() => setShowPrivacyModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <p style={{ fontSize: 13, lineHeight: 1.5, opacity: 0.85, marginBottom: 16 }}>
              KRISHI RAKSHAK protects your privacy. Coordinates are strictly used on your device for weather queries and calculating mandi distances. They are never sold or shared.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button
                type="button"
                className="ghost-button"
                style={{ justifyContent: 'flex-start', fontSize: 13, padding: '10px 14px' }}
                onClick={() => {
                  stopUsingLocation();
                  setShowPrivacyModal(false);
                }}
              >
                🛑 Stop Using My Location
              </button>

              <button
                type="button"
                className="ghost-button"
                style={{ justifyContent: 'flex-start', fontSize: 13, padding: '10px 14px', color: 'hsl(0 75% 45%)' }}
                onClick={() => {
                  deleteAllLocationData();
                  setShowPrivacyModal(false);
                }}
              >
                🗑️ Delete All Saved Location Data & Farms
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 5: TEST REGION SIMULATOR (DEV / VERIFICATION)
         ========================================================================= */}
      {showTestRegionModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: 16,
          }}
          onClick={() => setShowTestRegionModal(false)}
        >
          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: 580,
              maxHeight: '85vh',
              overflowY: 'auto',
              padding: 20,
              background: 'hsl(var(--card))',
              borderRadius: 12,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Sparkles size={18} color="hsl(var(--primary))" />
                  Test Location System Across India
                </h3>
                <p style={{ margin: '2px 0 0', fontSize: 12, opacity: 0.75 }}>
                  Instantly verify dynamic weather, mandi distances, and buyers across diverse Indian agricultural zones
                </p>
              </div>
              <button
                type="button"
                className="ghost-button"
                style={{ padding: 6, borderRadius: '50%' }}
                onClick={() => setShowTestRegionModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {ALL_INDIAN_AGRICULTURAL_DISTRICTS.slice(0, 24).map((item) => (
                <button
                  key={`${item.state}-${item.placeName}`}
                  type="button"
                  className="ghost-button"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    padding: '8px 10px',
                    height: 'auto',
                    textAlign: 'left',
                  }}
                  onClick={() => {
                    setMockLocationForTesting(item);
                    setShowTestRegionModal(false);
                  }}
                >
                  <strong style={{ fontSize: 13 }}>{item.placeName} ({item.district})</strong>
                  <span style={{ fontSize: 11, opacity: 0.7 }}>{item.state} · {item.region}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
