import { useState, useEffect, useMemo, type FormEvent } from 'react';
import {
  Store,
  Phone,
  Search,
  MapPin,
  RotateCcw,
  Plus,
  ShieldCheck,
  Building2,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Filter,
  Layers,
  Send,
  X,
  Sparkles,
  ExternalLink,
  MessageSquare,
  BadgeCheck,
  Truck,
  DollarSign,
  Clock,
  Calendar,
  Info,
} from 'lucide-react';
import { useLocationService } from '@/components/location-context';
import {
  ALL_INDIAN_AGRICULTURAL_DISTRICTS,
  LocationService,
  type DistrictLocationEntry,
} from '@/lib/location-service';
import { marketService } from '@/lib/market-service';
import { AGRICULTURAL_CROPS } from '@/lib/market-data-registry';
import type {
  Market,
  PriceRecord,
  Buyer,
  FarmerListing,
  BuyerInquiry,
} from '@/lib/market-types';
import { GeminiMarketCard } from '@/components/gemini-market-card';
import { MarketplaceMap } from './marketplace-map';
import { motion, AnimatePresence } from 'framer-motion';

const STORAGE_LISTINGS_KEY = 'krishi-farmer-listings-v2';
const STORAGE_INQUIRIES_KEY = 'krishi-buyer-inquiries-v2';

export function MarketplaceView() {
  const {
    location,
    status: locationStatus,
    message: locationMessage,
    requestLocation,
    selectManualLocation,
  } = useLocationService();

  // Primary Navigation / View Mode
  const [activeTab, setActiveTab] = useState<'prices' | 'buyers' | 'sell' | 'map'>('prices');

  // Search & Filter States
  const [selectedCrop, setSelectedCrop] = useState<string>('Tomato');
  const [customSearch, setCustomSearch] = useState<string>('');
  const [radiusKm, setRadiusKm] = useState<number>(250);
  const [sortBy, setSortBy] = useState<'distance' | 'price_desc' | 'price_asc'>('distance');
  const [buyerFilter, setBuyerFilter] = useState<'all' | 'verified_only' | 'fpo_only'>('all');

  // Manual District Selector State
  const [showDistrictModal, setShowDistrictModal] = useState<boolean>(false);
  const [districtSearch, setDistrictSearch] = useState<string>('');
  const [stateFilter, setStateFilter] = useState<string>('All States');

  // Data States
  const [priceRecords, setPriceRecords] = useState<PriceRecord[]>([]);
  const [loadingPrices, setLoadingPrices] = useState<boolean>(false);
  const [priceError, setPriceError] = useState<string>('');
  const [selectedMarketId, setSelectedMarketId] = useState<string>('');
  const [dataSourceInfo, setDataSourceInfo] = useState<{ isLive: boolean; source: string }>({
    isLive: false,
    source: 'Agmarknet • Verified Mandi Network',
  });

  // Farmer Crop Listings & Inquiries State
  const [localFarmerListings, setLocalFarmerListings] = useState<FarmerListing[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LISTINGS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [inquiries, setInquiries] = useState<BuyerInquiry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_INQUIRIES_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // UI Modals & Forms
  const [showListingForm, setShowListingForm] = useState(false);
  const [selectedBuyerForInquiry, setSelectedBuyerForInquiry] = useState<Buyer | null>(null);
  const [notification, setNotification] = useState<string>('');

  // Farmer Listing Form State
  const [listingForm, setListingForm] = useState({
    crop: 'Tomato',
    variety: 'Hybrid (Shivam)',
    quantity: '',
    expectedPrice: '',
    location: '',
    district: '',
    state: '',
    harvestDate: 'Ready for immediate dispatch',
    quality: 'Grade A (Export/Premium)' as FarmerListing['quality'],
    contactPreference: 'Through Krishi Rakshak' as FarmerListing['contactPreference'],
    contactPhone: '',
    seller: 'Kisan Farm Node',
  });

  // Buyer Inquiry Form State
  const [inquiryForm, setInquiryForm] = useState({
    name: '',
    phone: '',
    proposedQuantity: '',
    proposedPrice: '',
    message: '',
  });

  // Toast notifier
  const notify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(''), 4500);
  };

  // Sync default form location when userLocation changes
  useEffect(() => {
    if (location && !listingForm.location) {
      setListingForm((prev) => ({
        ...prev,
        location: location.placeName || location.district,
        district: location.district,
        state: location.state,
      }));
    }
  }, [location]);

  // Available Indian States for manual filter
  const allStates = useMemo(() => {
    const states = Array.from(
      new Set(ALL_INDIAN_AGRICULTURAL_DISTRICTS.map((d) => d.state)),
    ).sort();
    return ['All States', ...states];
  }, []);

  // Filtered district list for manual modal
  const filteredDistricts = useMemo(() => {
    const q = districtSearch.toLowerCase().trim();
    return ALL_INDIAN_AGRICULTURAL_DISTRICTS.filter((d) => {
      const matchesState = stateFilter === 'All States' || d.state === stateFilter;
      const matchesSearch =
        !q ||
        d.placeName.toLowerCase().includes(q) ||
        d.district.toLowerCase().includes(q) ||
        d.state.toLowerCase().includes(q);
      return matchesState && matchesSearch;
    });
  }, [districtSearch, stateFilter]);

  // Load Nearby Markets based on location & crop
  const nearbyMarkets = useMemo(() => {
    if (!location) {
      // Default to central view if location not selected
      return marketService.getNearbyMarkets(13.0, 77.5, {
        crop: selectedCrop,
        search: customSearch,
        radiusKm: 0,
      });
    }
    return marketService.getNearbyMarkets(location.latitude, location.longitude, {
      crop: selectedCrop,
      search: customSearch,
      radiusKm,
    });
  }, [location, selectedCrop, customSearch, radiusKm]);

  // Selected Market details
  const selectedMarket = useMemo(() => {
    return (
      nearbyMarkets.find((m) => m.marketId === selectedMarketId) ||
      nearbyMarkets[0] ||
      null
    );
  }, [nearbyMarkets, selectedMarketId]);

  // Fetch Prices whenever crop, location, or radius changes
  const fetchMarketPrices = async () => {
    setLoadingPrices(true);
    setPriceError('');

    try {
      const result = await marketService.getMarketPrices({
        latitude: location?.latitude,
        longitude: location?.longitude,
        crop: selectedCrop,
        radiusKm,
        search: customSearch,
      });

      if (!result.prices || result.prices.length === 0) {
        setPriceRecords([]);
        setPriceError(
          `Market data could not be retrieved right now for ${selectedCrop} in this region.`,
        );
      } else {
        // Sort price records according to user sorting
        let sorted = [...result.prices];
        if (sortBy === 'price_desc') {
          sorted.sort((a, b) => b.modalPrice - a.modalPrice);
        } else if (sortBy === 'price_asc') {
          sorted.sort((a, b) => a.modalPrice - b.modalPrice);
        }
        setPriceRecords(sorted);
        setDataSourceInfo({
          isLive: result.isLive,
          source: result.source,
        });
      }
    } catch (err: any) {
      setPriceError('Market data could not be retrieved right now.');
      setPriceRecords([]);
    } finally {
      setLoadingPrices(false);
    }
  };

  useEffect(() => {
    fetchMarketPrices();
  }, [selectedCrop, location?.latitude, location?.longitude, radiusKm, sortBy, customSearch]);

  // Fetch Buyers based on crop & location
  const nearbyBuyers = useMemo(() => {
    return marketService.getBuyers({
      crop: selectedCrop,
      latitude: location?.latitude,
      longitude: location?.longitude,
      radiusKm,
      statusFilter: buyerFilter,
    });
  }, [selectedCrop, location, radiusKm, buyerFilter]);

  // Analytical Intelligence calculated strictly from returned records
  const marketIntelligence = useMemo(() => {
    return marketService.calculateMarketIntelligence(
      priceRecords,
      location?.placeName || location?.district,
    );
  }, [priceRecords, location]);

  // Publish farmer listing
  const handleCreateListing = (e: FormEvent) => {
    e.preventDefault();

    if (!listingForm.crop || !listingForm.quantity || !listingForm.expectedPrice) {
      notify('Please fill in crop name, quantity, and expected price.');
      return;
    }

    const newListing: FarmerListing = {
      id: `listing-${Date.now()}`,
      crop: listingForm.crop,
      variety: listingForm.variety || 'Standard Market Grade',
      quantity: `${listingForm.quantity} Quintals`,
      quantityNumber: Number(listingForm.quantity) || 1,
      expectedPrice: Number(listingForm.expectedPrice) || 0,
      location: listingForm.location || location?.placeName || 'Agricultural Node',
      district: listingForm.district || location?.district || '',
      state: listingForm.state || location?.state || '',
      latitude: location?.latitude,
      longitude: location?.longitude,
      harvestDate: listingForm.harvestDate,
      quality: listingForm.quality,
      contactPreference: listingForm.contactPreference,
      contactPhone: listingForm.contactPhone,
      seller: listingForm.seller || 'Farmer Listing',
      createdAt: Date.now(),
    };

    const updated = [newListing, ...localFarmerListings];
    setLocalFarmerListings(updated);
    try {
      localStorage.setItem(STORAGE_LISTINGS_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }

    setShowListingForm(false);
    notify(`✅ Your lot of ${newListing.quantity} ${newListing.crop} is now visible to nearby verified buyers!`);
  };

  // Submit buyer inquiry
  const handleSendInquiry = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedBuyerForInquiry) return;

    if (!inquiryForm.name || !inquiryForm.phone) {
      notify('Please enter your name and contact phone number.');
      return;
    }

    const newInquiry: BuyerInquiry = {
      id: `inquiry-${Date.now()}`,
      buyerId: selectedBuyerForInquiry.id,
      crop: selectedBuyerForInquiry.cropWanted,
      senderName: inquiryForm.name,
      senderRole: 'farmer',
      senderPhone: inquiryForm.phone,
      proposedPrice: Number(inquiryForm.proposedPrice) || selectedBuyerForInquiry.offeredPriceMin,
      proposedQuantity: inquiryForm.proposedQuantity || '10 Quintals',
      message: inquiryForm.message || `I have ${selectedBuyerForInquiry.cropWanted} available for procurement.`,
      createdAt: Date.now(),
      status: 'pending',
    };

    const updated = [newInquiry, ...inquiries];
    setInquiries(updated);
    try {
      localStorage.setItem(STORAGE_INQUIRIES_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }

    setSelectedBuyerForInquiry(null);
    setInquiryForm({ name: '', phone: '', proposedQuantity: '', proposedPrice: '', message: '' });
    notify(`✅ Procurement inquiry sent to ${selectedBuyerForInquiry.companyName}!`);
  };

  return (
    <div className="marketplace-container" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Toast Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            style={{
              position: 'fixed',
              top: 20,
              right: 20,
              zIndex: 9999,
              background: '#15803d',
              color: 'white',
              padding: '12px 18px',
              borderRadius: 10,
              boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
              fontWeight: 600,
              fontSize: 14,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <CheckCircle2 size={18} />
            <span>{notification}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header & Location Status Banner */}
      <div className="card card-padding" style={{ background: 'linear-gradient(135deg, hsl(var(--card)) 0%, hsl(var(--secondary)/0.3) 100%)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span className="eyebrow" style={{ color: 'hsl(var(--primary))' }}>
                Krishi Agricultural Mandi & Buyer Network
              </span>
              <span className="pill gold" style={{ fontSize: 10, padding: '2px 6px' }}>
                {dataSourceInfo.isLive ? '🟢 LIVE Gov Feed' : '🏛️ Verified APMC Data'}
              </span>
            </div>
            <h1 className="page-title" style={{ fontSize: 24, margin: '2px 0 6px 0' }}>
              Fair Price Discovery & Verified Buyers
            </h1>
            <p className="page-lede" style={{ fontSize: 13, margin: 0, opacity: 0.85 }}>
              Discover nearby APMC Mandis, benchmark wholesale prices, and connect directly with verified FPOs and agro-processors.
            </p>
          </div>

          {/* Location Action Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {location ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 12px',
                  background: 'hsl(var(--secondary) / 0.7)',
                  borderRadius: 20,
                  border: '1px solid hsl(var(--border))',
                  fontSize: 12,
                }}
              >
                <MapPin size={14} color="hsl(var(--primary))" />
                <strong>{location.placeName}, {location.district}</strong>
                <span style={{ opacity: 0.7 }}>({location.state})</span>
                <span className="pill" style={{ fontSize: 9, padding: '1px 5px', marginLeft: 4 }}>
                  {location.source === 'gps' || location.source === 'live-tracker' ? '🛰️ GPS' : location.source === 'saved-farm' ? '📌 Farm' : '📍 Manual'}
                </span>
              </div>
            ) : null}

            <button
              type="button"
              className="secondary-button"
              onClick={() => void requestLocation()}
              disabled={locationStatus === 'requesting'}
              style={{ height: 34, fontSize: 12 }}
              data-testid="button-request-gps"
            >
              <MapPin size={14} className={locationStatus === 'requesting' ? 'spin' : ''} />
              {locationStatus === 'requesting' ? 'Detecting GPS…' : 'Detect GPS Location'}
            </button>

            <button
              type="button"
              className="ghost-button"
              onClick={() => setShowDistrictModal(true)}
              style={{ height: 34, fontSize: 12 }}
              data-testid="button-change-district"
            >
              Change District / State
            </button>
          </div>
        </div>

        {/* Location Error / Guidance Notice */}
        {locationStatus === 'error' && (
          <div
            className="alert-card"
            style={{
              marginTop: 12,
              background: 'hsl(0 84% 97%)',
              borderColor: 'hsl(0 84% 85%)',
              color: 'hsl(0 72% 35%)',
              padding: '10px 14px',
              borderRadius: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertCircle size={16} />
              <span style={{ fontSize: 13 }}>
                <strong>Location unavailable:</strong> {locationMessage || 'Please select your district/city manually.'}
              </span>
            </div>
            <button
              type="button"
              className="primary-button"
              onClick={() => setShowDistrictModal(true)}
              style={{ height: 28, fontSize: 11, padding: '0 10px' }}
            >
              Select District Manually
            </button>
          </div>
        )}
      </div>

      {/* Navigation Tabs */}
      <div
        style={{
          display: 'flex',
          gap: 6,
          borderBottom: '1px solid hsl(var(--border))',
          paddingBottom: 4,
          flexWrap: 'wrap',
        }}
      >
        <button
          type="button"
          className={`filter-chip ${activeTab === 'prices' ? 'active' : ''}`}
          onClick={() => setActiveTab('prices')}
          style={{ padding: '8px 16px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}
          data-testid="tab-mandi-prices"
        >
          <Store size={15} /> Nearby Mandi Prices ({priceRecords.length})
        </button>
        <button
          type="button"
          className={`filter-chip ${activeTab === 'buyers' ? 'active' : ''}`}
          onClick={() => setActiveTab('buyers')}
          style={{ padding: '8px 16px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}
          data-testid="tab-verified-buyers"
        >
          <Building2 size={15} /> Verified Buyers & FPOs ({nearbyBuyers.length})
        </button>
        <button
          type="button"
          className={`filter-chip ${activeTab === 'map' ? 'active' : ''}`}
          onClick={() => setActiveTab('map')}
          style={{ padding: '8px 16px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}
          data-testid="tab-marketplace-map"
        >
          <Layers size={15} /> Geographic Mandi Radar
        </button>
        <button
          type="button"
          className={`filter-chip ${activeTab === 'sell' ? 'active' : ''}`}
          onClick={() => setActiveTab('sell')}
          style={{ padding: '8px 16px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}
          data-testid="tab-sell-crop"
        >
          <Plus size={15} /> Sell My Crop ({localFarmerListings.length} Active Lots)
        </button>
      </div>

      {/* Dynamic Crop Selector & Filter Bar */}
      <div className="card card-padding" style={{ padding: '12px 16px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Quick Crop Selector Pills */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'hsl(var(--muted-foreground))', whiteSpace: 'nowrap' }}>
              Select Crop:
            </span>
            {AGRICULTURAL_CROPS.map((crop) => (
              <button
                key={crop.id}
                type="button"
                className={`filter-chip ${selectedCrop.toLowerCase() === crop.name.toLowerCase() ? 'active' : ''}`}
                onClick={() => {
                  setSelectedCrop(crop.name);
                  setSelectedMarketId('');
                }}
                style={{ fontSize: 12, padding: '4px 12px', whiteSpace: 'nowrap' }}
                data-testid={`crop-pill-${crop.id}`}
              >
                {crop.name}
              </button>
            ))}
          </div>

          {/* Secondary Search & Distance Filter Bar */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <label style={{ flex: '1 1 200px', display: 'flex', alignItems: 'center', position: 'relative' }}>
              <Search size={15} style={{ position: 'absolute', left: 10, color: 'hsl(var(--muted-foreground))' }} />
              <input
                className="text-input"
                value={customSearch}
                onChange={(e) => setCustomSearch(e.target.value)}
                placeholder="Search Mandi name, district, or state..."
                style={{ paddingLeft: 32, height: 36, fontSize: 13, width: '100%' }}
                data-testid="input-mandi-search"
              />
            </label>

            {/* Radius Filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>Radius:</span>
              <select
                className="select-input"
                value={radiusKm}
                onChange={(e) => setRadiusKm(Number(e.target.value))}
                style={{ height: 36, fontSize: 12, padding: '0 8px' }}
                data-testid="select-radius-filter"
              >
                <option value={50}>Within 50 km</option>
                <option value={100}>Within 100 km</option>
                <option value={250}>Within 250 km</option>
                <option value={500}>Within 500 km</option>
                <option value={0}>All India</option>
              </select>
            </div>

            {/* Sort Filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>Sort by:</span>
              <select
                className="select-input"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                style={{ height: 36, fontSize: 12, padding: '0 8px' }}
                data-testid="select-sort-filter"
              >
                <option value="distance">Nearest Mandi Distance</option>
                <option value="price_desc">Highest Modal Price (₹)</option>
                <option value="price_asc">Lowest Modal Price (₹)</option>
              </select>
            </div>

            <button
              type="button"
              className="ghost-button"
              onClick={fetchMarketPrices}
              disabled={loadingPrices}
              style={{ height: 36, fontSize: 12 }}
              data-testid="button-refresh-market-data"
            >
              <RotateCcw size={13} className={loadingPrices ? 'spin' : ''} /> Refresh
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: MANDI PRICES VIEW */}
      {activeTab === 'prices' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Analytical Intelligence Header Banner */}
          {priceRecords.length > 0 && marketIntelligence.bestMarketName && (
            <div
              className="card"
              style={{
                padding: '12px 16px',
                background: 'hsl(var(--card))',
                borderLeft: '4px solid hsl(var(--primary))',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <TrendingUp size={18} color="hsl(var(--primary))" />
                  <strong style={{ fontSize: 14 }}>
                    Regional Mandi Benchmark for {selectedCrop}:
                  </strong>
                  <span className="pill gold" style={{ fontSize: 12 }}>
                    Highest: ₹{marketIntelligence.bestModalPrice?.toLocaleString('en-IN')} / qtl @ {marketIntelligence.bestMarketName}
                  </span>
                </div>
                <small className="muted" style={{ fontSize: 11 }}>
                  Source: {dataSourceInfo.source} · Updated {priceRecords[0]?.date || 'Today'}
                </small>
              </div>
              <p style={{ margin: '6px 0 0 0', fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
                {marketIntelligence.transportAdjustedRecommendation}
              </p>
            </div>
          )}

          {/* Loading Skeleton */}
          {loadingPrices && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="skeleton" style={{ height: 80, borderRadius: 10 }} />
              <div className="skeleton" style={{ height: 180, borderRadius: 10 }} />
            </div>
          )}

          {/* Error / Empty State */}
          {!loadingPrices && priceRecords.length === 0 && (
            <div className="empty-state card" style={{ padding: 32, textAlign: 'center' }}>
              <AlertCircle size={36} color="hsl(var(--muted-foreground))" style={{ margin: '0 auto 10px' }} />
              <h3 style={{ fontSize: 16, margin: '0 0 6px 0' }}>Latest market data is unavailable</h3>
              <p className="muted" style={{ fontSize: 13, margin: '0 0 16px 0', maxWidth: 450 }}>
                {priceError || `No price records found for ${selectedCrop} within ${radiusKm > 0 ? `${radiusKm} km` : 'the selected region'}.`}
              </p>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setRadiusKm(500)}
                >
                  Expand Radius to 500 km
                </button>
                <button
                  type="button"
                  className="primary-button"
                  onClick={fetchMarketPrices}
                >
                  <RotateCcw size={14} /> Retry Retrieval
                </button>
              </div>
            </div>
          )}

          {/* Two-Column Mandi List & Detailed Price Card Layout */}
          {!loadingPrices && priceRecords.length > 0 && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                gap: 16,
              }}
            >
              {/* Left Column: Nearby APMC Mandis */}
              <div className="card card-padding" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span className="eyebrow">Spatial Proximity</span>
                    <h2 className="card-title" style={{ fontSize: 16, margin: 0 }}>
                      Regulated Mandis ({nearbyMarkets.length})
                    </h2>
                  </div>
                  <Store size={18} color="hsl(var(--primary))" />
                </div>

                <div className="market-list" style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 480, overflowY: 'auto' }}>
                  {nearbyMarkets.map((market, index) => {
                    const isSelected = selectedMarket?.marketId === market.marketId;
                    const matchedPrice = priceRecords.find((p) => p.marketId === market.marketId);

                    return (
                      <article
                        key={market.marketId}
                        className={`market-row ${isSelected ? 'selected' : ''}`}
                        onClick={() => setSelectedMarketId(market.marketId)}
                        style={{
                          padding: '10px 12px',
                          borderRadius: 8,
                          border: isSelected ? '2px solid hsl(var(--primary))' : '1px solid hsl(var(--border))',
                          background: isSelected ? 'hsl(var(--primary) / 0.08)' : 'hsl(var(--card))',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          transition: 'background 0.15s ease',
                        }}
                        data-testid={`card-market-${market.marketId}`}
                      >
                        <div
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: '50%',
                            background: isSelected ? 'hsl(var(--primary))' : 'hsl(var(--secondary))',
                            color: isSelected ? 'white' : 'inherit',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 11,
                            fontWeight: 700,
                            flexShrink: 0,
                          }}
                        >
                          {index + 1}
                        </div>

                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                            <strong style={{ fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {market.marketName}
                            </strong>
                            {market.distanceKm !== undefined && (
                              <span style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))', flexShrink: 0 }}>
                                {market.distanceKm.toFixed(0)} km
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))', marginTop: 2 }}>
                            {market.district}, {market.state} · <span className="pill" style={{ fontSize: 9, padding: '1px 4px' }}>{market.marketType}</span>
                          </div>
                        </div>

                        {matchedPrice && (
                          <div style={{ textAlign: 'right', flexShrink: 0 }}>
                            <div style={{ fontSize: 13, fontWeight: 700, color: 'hsl(var(--primary))' }}>
                              ₹{matchedPrice.modalPrice.toLocaleString('en-IN')}
                            </div>
                            <div style={{ fontSize: 9, color: 'hsl(var(--muted-foreground))' }}>
                              {matchedPrice.unit}
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Selected Mandi Price Deep Dive */}
              <div className="card card-padding" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <span className="eyebrow" style={{ color: 'hsl(var(--primary))' }}>
                      {selectedMarket?.marketType || 'APMC Yard'}
                    </span>
                    <h2 className="card-title" style={{ fontSize: 18, margin: '2px 0 0 0' }}>
                      {selectedMarket?.marketName || 'Select a Market'}
                    </h2>
                    <p style={{ margin: '2px 0 0 0', fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
                      {selectedMarket?.district}, {selectedMarket?.state}
                      {selectedMarket?.distanceKm !== undefined && ` · ${selectedMarket.distanceKm.toFixed(1)} km from you`}
                    </p>
                  </div>
                  <ShieldCheck size={20} color="hsl(var(--primary))" />
                </div>

                {selectedMarket && (
                  <>
                    {/* Mandi Address and Hours */}
                    <div
                      style={{
                        padding: '8px 12px',
                        background: 'hsl(var(--secondary) / 0.4)',
                        borderRadius: 8,
                        fontSize: 11,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 3,
                      }}
                    >
                      <div><strong>Address:</strong> {selectedMarket.address || `${selectedMarket.marketName}, ${selectedMarket.district}`}</div>
                      {selectedMarket.operatingHours && (
                        <div><strong>Trading Hours:</strong> {selectedMarket.operatingHours}</div>
                      )}
                      {selectedMarket.contactPhone && (
                        <div><strong>Mandi Office:</strong> {selectedMarket.contactPhone}</div>
                      )}
                    </div>

                    {/* Price Cards for Selected Market */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {priceRecords
                        .filter((p) => !selectedMarket || p.marketId === selectedMarket.marketId)
                        .slice(0, 3)
                        .map((price) => (
                          <div
                            key={price.id}
                            style={{
                              padding: '12px 14px',
                              borderRadius: 10,
                              background: 'hsl(var(--card))',
                              border: '1px solid hsl(var(--border))',
                              boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                              <span className="pill gold" style={{ fontSize: 11 }}>
                                {price.crop} ({price.variety})
                              </span>
                              <span style={{ fontSize: 10, color: 'hsl(var(--muted-foreground))' }}>
                                Verified {price.date}
                              </span>
                            </div>

                            <div
                              style={{
                                display: 'grid',
                                gridTemplateColumns: '1fr 1.2fr 1fr',
                                gap: 8,
                                textAlign: 'center',
                                padding: '8px 0',
                                background: 'hsl(var(--secondary) / 0.25)',
                                borderRadius: 8,
                              }}
                            >
                              <div>
                                <span style={{ fontSize: 10, color: 'hsl(var(--muted-foreground))', display: 'block' }}>Minimum</span>
                                <strong style={{ fontSize: 13 }}>₹{price.minimumPrice.toLocaleString('en-IN')}</strong>
                              </div>
                              <div style={{ borderLeft: '1px solid hsl(var(--border))', borderRight: '1px solid hsl(var(--border))' }}>
                                <span style={{ fontSize: 10, color: 'hsl(var(--primary))', fontWeight: 600, display: 'block' }}>Modal Rate</span>
                                <strong style={{ fontSize: 16, color: 'hsl(var(--primary))' }}>₹{price.modalPrice.toLocaleString('en-IN')}</strong>
                              </div>
                              <div>
                                <span style={{ fontSize: 10, color: 'hsl(var(--muted-foreground))', display: 'block' }}>Maximum</span>
                                <strong style={{ fontSize: 13 }}>₹{price.maximumPrice.toLocaleString('en-IN')}</strong>
                              </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, fontSize: 11 }}>
                              <span className="muted">Unit: {price.unit}</span>
                              {price.arrivalQuantityQuintals && (
                                <span className="muted">Est. Daily Arrivals: {price.arrivalQuantityQuintals} qtl</span>
                              )}
                            </div>
                          </div>
                        ))}
                    </div>

                    <div style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))', fontStyle: 'italic' }}>
                      Prices reflect official daily APMC auction returns under the Directorate of Marketing & Inspection. Final realization varies by moisture and grade inspection.
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* AI Mandi Intelligence (Computed strictly from returned price data) */}
          <GeminiMarketCard
            cropName={selectedCrop}
            prices={priceRecords.map((p) => ({
              market: p.marketName,
              modalPrice: p.modalPrice,
              minimumPrice: p.minimumPrice,
              maximumPrice: p.maximumPrice,
              unit: p.unit,
            }))}
          />
        </div>
      )}

      {/* TAB 2: VERIFIED BUYERS VIEW */}
      {activeTab === 'buyers' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Buyer Verification Explanation Banner */}
          <div
            className="card card-padding"
            style={{
              background: 'hsl(var(--secondary) / 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <div>
              <strong style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
                <BadgeCheck size={18} color="hsl(var(--primary))" /> Verified Institutional Buyers & FPOs
              </strong>
              <p style={{ margin: '2px 0 0 0', fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
                Procurement contracts from certified Farmer Producer Organizations (FPOs), food processing plants, and registered APMC commission traders.
              </p>
            </div>

            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className={`filter-chip ${buyerFilter === 'all' ? 'active' : ''}`}
                onClick={() => setBuyerFilter('all')}
                style={{ fontSize: 11, padding: '3px 10px' }}
              >
                All Listings
              </button>
              <button
                type="button"
                className={`filter-chip ${buyerFilter === 'fpo_only' ? 'active' : ''}`}
                onClick={() => setBuyerFilter('fpo_only')}
                style={{ fontSize: 11, padding: '3px 10px' }}
              >
                🤝 FPOs Only
              </button>
              <button
                type="button"
                className={`filter-chip ${buyerFilter === 'verified_only' ? 'active' : ''}`}
                onClick={() => setBuyerFilter('verified_only')}
                style={{ fontSize: 11, padding: '3px 10px' }}
              >
                🛡️ Verified Only
              </button>
            </div>
          </div>

          {/* Buyers Grid */}
          {nearbyBuyers.length === 0 ? (
            <div className="empty-state card" style={{ padding: 32, textAlign: 'center' }}>
              <Building2 size={36} color="hsl(var(--muted-foreground))" style={{ margin: '0 auto 10px' }} />
              <h3 style={{ fontSize: 16, margin: '0 0 6px 0' }}>No active buyer listings for {selectedCrop}</h3>
              <p className="muted" style={{ fontSize: 13, margin: '0 0 16px 0' }}>
                Try selecting a different crop or expanding the distance radius.
              </p>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                gap: 16,
              }}
            >
              {nearbyBuyers.map((buyer) => (
                <article
                  key={buyer.id}
                  className="card card-padding"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 12,
                    border: '1px solid hsl(var(--border))',
                  }}
                  data-testid={`card-buyer-${buyer.id}`}
                >
                  <div>
                    {/* Badge & Type */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <span
                        className="pill"
                        style={{
                          fontSize: 10,
                          padding: '2px 8px',
                          background:
                            buyer.verificationStatus === 'verified_fpo'
                              ? '#e0e7ff'
                              : buyer.verificationStatus === 'verified_processor'
                              ? '#dcfce7'
                              : '#fef3c7',
                          color:
                            buyer.verificationStatus === 'verified_fpo'
                              ? '#3730a3'
                              : buyer.verificationStatus === 'verified_processor'
                              ? '#166534'
                              : '#92400e',
                          fontWeight: 700,
                        }}
                      >
                        ✓ {buyer.verificationStatus.replace(/_/g, ' ').toUpperCase()}
                      </span>
                      {buyer.distanceKm !== undefined && (
                        <span style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))' }}>
                          📍 {buyer.distanceKm.toFixed(0)} km away
                        </span>
                      )}
                    </div>

                    <h3 style={{ fontSize: 16, margin: '0 0 2px 0' }}>{buyer.companyName}</h3>
                    <p style={{ margin: 0, fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
                      {buyer.location.placeName}, {buyer.location.district} ({buyer.location.state})
                    </p>

                    {/* Wanted Crop & Offer Price Banner */}
                    <div
                      style={{
                        margin: '10px 0',
                        padding: '10px 12px',
                        background: 'hsl(var(--secondary) / 0.3)',
                        borderRadius: 8,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 12, fontWeight: 600 }}>Procuring: {buyer.cropWanted}</span>
                        <strong style={{ fontSize: 13, color: 'hsl(var(--primary))' }}>
                          {buyer.offeredPriceRange}
                        </strong>
                      </div>
                      <div style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))' }}>
                        Lot Target: <strong>{buyer.requiredQuantity}</strong> (Min: {buyer.minimumLotSize || '2 qtl'})
                      </div>
                      <div style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))' }}>
                        Specification: <em>{buyer.varietyPreference}</em>
                      </div>
                    </div>

                    <div style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <DollarSign size={13} color="hsl(var(--primary))" />
                      <strong>Payment Terms:</strong> {buyer.paymentTerms}
                    </div>
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: 8, borderTop: '1px solid hsl(var(--border))', paddingTop: 10 }}>
                    <button
                      type="button"
                      className="primary-button"
                      style={{ flex: 1, height: 34, fontSize: 12 }}
                      onClick={() => {
                        setSelectedBuyerForInquiry(buyer);
                        setInquiryForm((prev) => ({
                          ...prev,
                          proposedPrice: String(buyer.offeredPriceMin),
                        }));
                      }}
                      data-testid={`button-inquire-${buyer.id}`}
                    >
                      <Send size={13} /> Send Supply Quote
                    </button>

                    {buyer.contactPhone && (
                      <a
                        href={`tel:${buyer.contactPhone.replace(/\s+/g, '')}`}
                        className="secondary-button"
                        style={{ height: 34, fontSize: 12, padding: '0 12px', display: 'flex', alignItems: 'center', gap: 4 }}
                      >
                        <Phone size={13} /> Call
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: GEOGRAPHIC MAP VIEW */}
      {activeTab === 'map' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {location ? (
            <MarketplaceMap
              userLocation={{
                latitude: location.latitude,
                longitude: location.longitude,
                placeName: location.placeName || 'Your Village',
                district: location.district,
                state: location.state,
                source: location.source === 'gps' ? 'live' : 'manual',
              }}
              nearbyMarkets={nearbyMarkets}
              priceRecords={priceRecords}
              buyers={nearbyBuyers}
              selectedMarketId={selectedMarket?.marketId}
              onSelectMarket={(id) => {
                setSelectedMarketId(id);
                notify(`Inspecting Mandi: ${nearbyMarkets.find((m) => m.marketId === id)?.marketName}`);
              }}
              onSelectBuyer={(b) => {
                setSelectedBuyerForInquiry(b);
              }}
              selectedCrop={selectedCrop}
            />
          ) : (
            <div className="empty-state card" style={{ padding: 32, textAlign: 'center' }}>
              <MapPin size={36} color="hsl(var(--muted-foreground))" style={{ margin: '0 auto 10px' }} />
              <h3>Choose a Location to View Agricultural Radar</h3>
              <p className="muted" style={{ fontSize: 13, marginBottom: 14 }}>
                Detect GPS or select your district manually to view nearby mandis and buyers on the map.
              </p>
              <button
                type="button"
                className="primary-button"
                onClick={() => setShowDistrictModal(true)}
              >
                Select District
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: SELL MY CROP (FARMER LISTING BUILDER) */}
      {activeTab === 'sell' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Action Header */}
          <div
            className="card card-padding"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div>
              <span className="eyebrow" style={{ color: 'hsl(var(--primary))' }}>Farmer Direct Sale</span>
              <h2 className="card-title" style={{ fontSize: 18, margin: '2px 0 0 0' }}>
                Post Your Harvest to Verified Buyers
              </h2>
              <p style={{ margin: '2px 0 0 0', fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
                List your ready or upcoming harvest. Exact farm coordinates are kept strictly private.
              </p>
            </div>

            <button
              type="button"
              className="primary-button"
              onClick={() => setShowListingForm(!showListingForm)}
              data-testid="button-toggle-listing-form"
            >
              <Plus size={15} /> {showListingForm ? 'Close Form' : 'Create New Sale Lot'}
            </button>
          </div>

          {/* Listing Creation Form */}
          <AnimatePresence>
            {showListingForm && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="card card-padding"
                onSubmit={handleCreateListing}
                style={{ overflow: 'hidden' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <h3 style={{ fontSize: 16, margin: 0 }}>Crop Sale Specifications</h3>
                  <button
                    type="button"
                    className="icon-button"
                    onClick={() => setShowListingForm(false)}
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="grid-2" style={{ gap: 12 }}>
                  <label>
                    <span className="field-label">Crop</span>
                    <select
                      className="select-input"
                      value={listingForm.crop}
                      onChange={(e) => setListingForm({ ...listingForm, crop: e.target.value })}
                      data-testid="input-crop-select"
                    >
                      {AGRICULTURAL_CROPS.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    <span className="field-label">Variety / Commercial Name</span>
                    <input
                      className="text-input"
                      value={listingForm.variety}
                      onChange={(e) => setListingForm({ ...listingForm, variety: e.target.value })}
                      placeholder="e.g. Hybrid Shivam, Alphonso, Byadagi"
                      data-testid="input-variety"
                    />
                  </label>

                  <label>
                    <span className="field-label">Quantity (in Quintals)</span>
                    <input
                      className="text-input"
                      type="number"
                      min="1"
                      value={listingForm.quantity}
                      onChange={(e) => setListingForm({ ...listingForm, quantity: e.target.value })}
                      placeholder="e.g. 25"
                      required
                      data-testid="input-quantity"
                    />
                  </label>

                  <label>
                    <span className="field-label">Expected Price (₹ per Quintal)</span>
                    <input
                      className="text-input"
                      type="number"
                      min="100"
                      value={listingForm.expectedPrice}
                      onChange={(e) => setListingForm({ ...listingForm, expectedPrice: e.target.value })}
                      placeholder="e.g. 2100"
                      required
                      data-testid="input-expected-price"
                    />
                  </label>

                  <label>
                    <span className="field-label">Quality Grade</span>
                    <select
                      className="select-input"
                      value={listingForm.quality}
                      onChange={(e) => setListingForm({ ...listingForm, quality: e.target.value as any })}
                    >
                      <option value="Grade A (Export/Premium)">Grade A (Export/Premium Quality)</option>
                      <option value="Grade B (Standard Market)">Grade B (Standard Mandi Grade)</option>
                      <option value="Grade C (Processing/Fair)">Grade C (Processing/Puree Grade)</option>
                    </select>
                  </label>

                  <label>
                    <span className="field-label">Harvest & Loading Readiness</span>
                    <input
                      className="text-input"
                      value={listingForm.harvestDate}
                      onChange={(e) => setListingForm({ ...listingForm, harvestDate: e.target.value })}
                      placeholder="e.g. Ready today, or Harvesting in 5 days"
                    />
                  </label>

                  <label>
                    <span className="field-label">Village or Mandi Hub</span>
                    <input
                      className="text-input"
                      value={listingForm.location}
                      onChange={(e) => setListingForm({ ...listingForm, location: e.target.value })}
                      placeholder="Approximate village or market center"
                      required
                    />
                  </label>

                  <label>
                    <span className="field-label">Contact Phone / WhatsApp</span>
                    <input
                      className="text-input"
                      type="tel"
                      value={listingForm.contactPhone}
                      onChange={(e) => setListingForm({ ...listingForm, contactPhone: e.target.value })}
                      placeholder="e.g. 9876543210 (Shown only to verified buyers)"
                    />
                  </label>
                </div>

                <div
                  style={{
                    marginTop: 14,
                    padding: '8px 12px',
                    background: 'hsl(var(--secondary) / 0.3)',
                    borderRadius: 8,
                    fontSize: 11,
                    color: 'hsl(var(--muted-foreground))',
                  }}
                >
                  🔒 <strong>Farmer Privacy Guarantee:</strong> Your exact GPS coordinates or house location are never exposed. Interested buyers contact you via phone or in-app inquiry.
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 14 }}>
                  <button
                    type="button"
                    className="ghost-button"
                    onClick={() => setShowListingForm(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="primary-button"
                    data-testid="button-publish-lot"
                  >
                    <Plus size={15} /> Publish Lot to Buyers
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Active Farmer Listings */}
          <div>
            <h3 style={{ fontSize: 16, marginBottom: 10 }}>Your Published Lots ({localFarmerListings.length})</h3>

            {localFarmerListings.length === 0 ? (
              <div className="empty-state card" style={{ padding: 24, textAlign: 'center' }}>
                <p className="muted" style={{ margin: 0 }}>
                  You haven't published any crop sale lots yet. Click <strong>"Create New Sale Lot"</strong> above to reach verified buyers.
                </p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 14 }}>
                {localFarmerListings.map((lot) => (
                  <article
                    key={lot.id}
                    className="card card-padding"
                    style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                        <span className="pill gold" style={{ fontSize: 11 }}>{lot.crop}</span>
                        <span style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))' }}>
                          {new Date(lot.createdAt).toLocaleDateString('en-IN')}
                        </span>
                      </div>

                      <h4 style={{ fontSize: 16, margin: '4px 0 2px 0' }}>{lot.quantity}</h4>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'hsl(var(--primary))' }}>
                        Expected: ₹{lot.expectedPrice.toLocaleString('en-IN')} / qtl
                      </div>

                      <div style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))', marginTop: 6, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <div>📍 {lot.location}</div>
                        <div>🌱 {lot.variety} · {lot.quality}</div>
                        <div>📅 {lot.harvestDate}</div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid hsl(var(--border))', paddingTop: 8 }}>
                      <span className="pill" style={{ fontSize: 10, background: '#dcfce7', color: '#166534' }}>
                        ● Active to Buyers
                      </span>
                      <button
                        type="button"
                        className="ghost-button"
                        style={{ color: '#dc2626', fontSize: 11, height: 28 }}
                        onClick={() => {
                          const updated = localFarmerListings.filter((l) => l.id !== lot.id);
                          setLocalFarmerListings(updated);
                          localStorage.setItem(STORAGE_LISTINGS_KEY, JSON.stringify(updated));
                          notify('Listing removed.');
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Inquiries & Requests */}
          {inquiries.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <h3 style={{ fontSize: 16, marginBottom: 10 }}>Sent Procurement Inquiries ({inquiries.length})</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {inquiries.map((inquiry) => (
                  <div
                    key={inquiry.id}
                    className="card"
                    style={{ padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}
                  >
                    <div>
                      <strong style={{ fontSize: 13 }}>Inquiry for {inquiry.crop}</strong>
                      <p style={{ margin: '2px 0 0 0', fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
                        {inquiry.message} · Offered: ₹{inquiry.proposedPrice}/qtl ({inquiry.proposedQuantity})
                      </p>
                    </div>
                    <span className="pill gold" style={{ fontSize: 11 }}>
                      Status: {inquiry.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODAL: MANUAL STATE & DISTRICT SELECTOR */}
      <AnimatePresence>
        {showDistrictModal && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 9999,
              background: 'rgba(0,0,0,0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 16,
            }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="card card-padding"
              style={{
                width: '100%',
                maxWidth: 540,
                maxHeight: '85vh',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
                boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: 18, margin: 0 }}>Select Agricultural District</h3>
                  <p style={{ margin: '2px 0 0 0', fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
                    Choose your district or state to personalize nearby mandi prices and buyers.
                  </p>
                </div>
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => setShowDistrictModal(false)}
                >
                  <X size={18} />
                </button>
              </div>

              {/* State Filter & Search Input */}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <select
                  className="select-input"
                  value={stateFilter}
                  onChange={(e) => setStateFilter(e.target.value)}
                  style={{ flex: '1 1 150px', height: 36, fontSize: 12 }}
                >
                  {allStates.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>

                <label style={{ flex: '2 1 200px', display: 'flex', alignItems: 'center', position: 'relative' }}>
                  <Search size={14} style={{ position: 'absolute', left: 10, color: 'hsl(var(--muted-foreground))' }} />
                  <input
                    className="text-input"
                    value={districtSearch}
                    onChange={(e) => setDistrictSearch(e.target.value)}
                    placeholder="Search district or town..."
                    style={{ paddingLeft: 30, height: 36, fontSize: 12, width: '100%' }}
                    autoFocus
                  />
                </label>
              </div>

              {/* District List */}
              <div style={{ flex: 1, overflowY: 'auto', maxHeight: 360, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {filteredDistricts.length === 0 ? (
                  <p className="muted" style={{ textAlign: 'center', padding: 20 }}>
                    No districts match that search.
                  </p>
                ) : (
                  filteredDistricts.map((d) => (
                    <button
                      key={`${d.state}-${d.district}-${d.placeName}`}
                      type="button"
                      onClick={() => {
                        selectManualLocation(LocationService.fromManual(d));
                        setShowDistrictModal(false);
                        notify(`Location updated to ${d.placeName}, ${d.district} (${d.state})`);
                      }}
                      style={{
                        padding: '10px 14px',
                        borderRadius: 8,
                        background: 'hsl(var(--secondary) / 0.3)',
                        border: '1px solid hsl(var(--border))',
                        textAlign: 'left',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: 13 }}>{d.placeName}</strong>
                        <span style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))', marginLeft: 6 }}>
                          ({d.district}, {d.state})
                        </span>
                      </div>
                      <MapPin size={14} color="hsl(var(--primary))" />
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: BUYER INQUIRY / QUOTE FORM */}
      <AnimatePresence>
        {selectedBuyerForInquiry && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 9999,
              background: 'rgba(0,0,0,0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 16,
            }}
          >
            <motion.form
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="card card-padding"
              onSubmit={handleSendInquiry}
              style={{
                width: '100%',
                maxWidth: 480,
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span className="eyebrow">Direct Procurement Quote</span>
                  <h3 style={{ fontSize: 16, margin: '2px 0 0 0' }}>
                    Send Supply Offer to {selectedBuyerForInquiry.companyName}
                  </h3>
                </div>
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => setSelectedBuyerForInquiry(null)}
                >
                  <X size={18} />
                </button>
              </div>

              <div
                style={{
                  padding: '8px 12px',
                  background: 'hsl(var(--secondary) / 0.3)',
                  borderRadius: 8,
                  fontSize: 11,
                }}
              >
                <div><strong>Crop Wanted:</strong> {selectedBuyerForInquiry.cropWanted}</div>
                <div><strong>Buyer Offer:</strong> {selectedBuyerForInquiry.offeredPriceRange}</div>
                <div><strong>Payment Terms:</strong> {selectedBuyerForInquiry.paymentTerms}</div>
              </div>

              <div className="grid-2" style={{ gap: 10 }}>
                <label>
                  <span className="field-label">Your Name / Farm Name</span>
                  <input
                    className="text-input"
                    value={inquiryForm.name}
                    onChange={(e) => setInquiryForm({ ...inquiryForm, name: e.target.value })}
                    placeholder="e.g. Ramesh Kumar"
                    required
                  />
                </label>

                <label>
                  <span className="field-label">Phone / WhatsApp Number</span>
                  <input
                    className="text-input"
                    type="tel"
                    value={inquiryForm.phone}
                    onChange={(e) => setInquiryForm({ ...inquiryForm, phone: e.target.value })}
                    placeholder="e.g. 9876543210"
                    required
                  />
                </label>

                <label>
                  <span className="field-label">Offered Lot Quantity</span>
                  <input
                    className="text-input"
                    value={inquiryForm.proposedQuantity}
                    onChange={(e) => setInquiryForm({ ...inquiryForm, proposedQuantity: e.target.value })}
                    placeholder="e.g. 20 Quintals"
                    required
                  />
                </label>

                <label>
                  <span className="field-label">Your Proposed Price (₹/qtl)</span>
                  <input
                    className="text-input"
                    type="number"
                    value={inquiryForm.proposedPrice}
                    onChange={(e) => setInquiryForm({ ...inquiryForm, proposedPrice: e.target.value })}
                    placeholder={`e.g. ${selectedBuyerForInquiry.offeredPriceMin}`}
                  />
                </label>
              </div>

              <label>
                <span className="field-label">Procurement Note or Produce Quality</span>
                <textarea
                  className="text-input"
                  rows={2}
                  value={inquiryForm.message}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, message: e.target.value })}
                  placeholder="e.g. Harvest is sorted, moisture 12%, available for loading at farm gate."
                />
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
                <button
                  type="button"
                  className="ghost-button"
                  onClick={() => setSelectedBuyerForInquiry(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="primary-button"
                  data-testid="button-submit-inquiry"
                >
                  <Send size={14} /> Send Supply Offer
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
