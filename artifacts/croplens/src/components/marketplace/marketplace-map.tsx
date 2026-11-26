import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Market, PriceRecord, Buyer } from '@/lib/market-types';
import { Store, ShieldCheck, MapPin, Eye, Layers } from 'lucide-react';

interface MarketplaceMapProps {
  userLocation: {
    latitude: number;
    longitude: number;
    placeName: string;
    district: string;
    state: string;
    source?: string;
    accuracy?: number | null;
  };
  nearbyMarkets: (Market & { distanceKm?: number })[];
  priceRecords?: PriceRecord[];
  buyers?: Buyer[];
  selectedMarketId?: string;
  onSelectMarket?: (marketId: string) => void;
  onSelectBuyer?: (buyer: Buyer) => void;
  selectedCrop?: string;
}

export function MarketplaceMap({
  userLocation,
  nearbyMarkets,
  priceRecords = [],
  buyers = [],
  selectedMarketId,
  onSelectMarket,
  onSelectBuyer,
  selectedCrop = 'Tomato',
}: MarketplaceMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const [filterLayer, setFilterLayer] = useState<'all' | 'markets' | 'buyers'>('all');

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [userLocation.latitude, userLocation.longitude],
        zoom: 9,
        scrollWheelZoom: false,
        attributionControl: false,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '© OpenStreetMap contributors',
      }).addTo(map);

      // Attribution banner
      L.control.attribution({ position: 'bottomright', prefix: 'OpenStreetMap' }).addTo(map);

      const layerGroup = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
      layerGroupRef.current = layerGroup;
    } else {
      mapInstanceRef.current.setView([userLocation.latitude, userLocation.longitude], 9);
    }

    return () => {
      // Map cleanup on unmount
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        layerGroupRef.current = null;
      }
    };
  }, []);

  // Update map markers whenever markers or filters change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    // 1. Farmer Location: Approximate Privacy Protected Zone
    const farmerIcon = L.divIcon({
      className: 'custom-farmer-pin',
      html: `
        <div style="
          background: #15803d;
          color: white;
          padding: 6px 10px;
          border-radius: 20px;
          font-weight: 700;
          font-size: 11px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.25);
          display: flex;
          align-items: center;
          gap: 5px;
          border: 2px solid white;
          white-space: nowrap;
        ">
          <span>📍</span>
          <span>${userLocation.placeName || 'Your Village'}</span>
        </div>
      `,
      iconSize: [110, 32],
      iconAnchor: [55, 16],
    });

    const farmerMarker = L.marker([userLocation.latitude, userLocation.longitude], {
      icon: farmerIcon,
      zIndexOffset: 1000,
    }).addTo(layerGroup);

    farmerMarker.bindPopup(`
      <div style="padding: 6px; font-family: inherit;">
        <strong style="color: #15803d; display: block; margin-bottom: 2px;">Farmer Local Node</strong>
        <p style="margin: 0; font-size: 12px; color: #4b5563;">
          ${userLocation.placeName}, ${userLocation.district}, ${userLocation.state}
        </p>
        <span style="display: inline-block; margin-top: 4px; font-size: 10px; background: #e0e7ff; color: #3730a3; padding: 2px 6px; border-radius: 4px;">
          Privacy Mode: Exact home coordinates shielded
        </span>
      </div>
    `);

    // Add GPS accuracy circle or approximate radius
    const accuracyRadiusMeters = userLocation.accuracy && userLocation.accuracy > 0
      ? Math.max(25, userLocation.accuracy)
      : 1500;

    L.circle([userLocation.latitude, userLocation.longitude], {
      color: '#15803d',
      fillColor: '#22c55e',
      fillOpacity: userLocation.accuracy ? 0.2 : 0.1,
      radius: accuracyRadiusMeters,
      weight: 1.5,
      dashArray: userLocation.accuracy ? undefined : '4, 6',
    }).addTo(layerGroup);

    // 2. APMC Mandi Markers
    if (filterLayer === 'all' || filterLayer === 'markets') {
      nearbyMarkets.forEach((market) => {
        const isSelected = selectedMarketId === market.marketId;
        const matchedPrice = priceRecords.find((p) => p.marketId === market.marketId);
        const priceLabel = matchedPrice ? `₹${matchedPrice.modalPrice.toLocaleString('en-IN')}` : '';

        const mandiIcon = L.divIcon({
          className: 'custom-mandi-pin',
          html: `
            <div style="
              background: ${isSelected ? '#b45309' : '#047857'};
              color: white;
              padding: 5px 8px;
              border-radius: 8px;
              font-weight: 700;
              font-size: 11px;
              box-shadow: 0 3px 10px rgba(0,0,0,0.22);
              display: flex;
              flex-direction: column;
              align-items: center;
              border: 2px solid ${isSelected ? '#fde047' : '#ffffff'};
              cursor: pointer;
              transform: ${isSelected ? 'scale(1.1)' : 'scale(1)'};
              transition: transform 0.2s;
              white-space: nowrap;
            ">
              <span style="font-size: 10px; opacity: 0.9;">🏛️ Mandi ${market.distanceKm ? `(${market.distanceKm.toFixed(0)}km)` : ''}</span>
              <strong style="font-size: 11px;">${priceLabel || market.marketName.slice(0, 14)}</strong>
            </div>
          `,
          iconSize: [110, 42],
          iconAnchor: [55, 21],
        });

        const marker = L.marker([market.latitude, market.longitude], { icon: mandiIcon }).addTo(
          layerGroup,
        );

        marker.on('click', () => {
          onSelectMarket?.(market.marketId);
        });

        marker.bindPopup(`
          <div style="padding: 6px; font-family: inherit; min-width: 180px;">
            <span style="font-size: 10px; color: #047857; font-weight: 600; text-transform: uppercase;">
              ${market.marketType}
            </span>
            <strong style="display: block; font-size: 13px; color: #111827; margin-top: 2px;">
              ${market.marketName}
            </strong>
            <p style="margin: 3px 0 6px 0; font-size: 11px; color: #6b7280;">
              ${market.district}, ${market.state} · ${market.distanceKm?.toFixed(1) || 0} km away
            </p>
            ${
              matchedPrice
                ? `<div style="background: #f0fdf4; border: 1px solid #bbf7d0; padding: 4px 8px; border-radius: 6px; margin-bottom: 6px;">
                    <div style="font-size: 10px; color: #166534;">Today's Rate (${matchedPrice.crop}):</div>
                    <strong style="font-size: 14px; color: #15803d;">₹${matchedPrice.modalPrice.toLocaleString('en-IN')}</strong>
                    <span style="font-size: 10px; color: #6b7280;"> (Range: ₹${matchedPrice.minimumPrice} - ₹${matchedPrice.maximumPrice})</span>
                  </div>`
                : ''
            }
            <div style="font-size: 10px; color: #4b5563; margin-bottom: 6px;">
              Major commodities: ${(market.crops || []).slice(0, 4).join(', ')}
            </div>
          </div>
        `);
      });
    }

    // 3. Buyer Hub Markers
    if (filterLayer === 'all' || filterLayer === 'buyers') {
      buyers.forEach((buyer) => {
        const isFPO = buyer.verificationStatus === 'verified_fpo';
        const isProcessor = buyer.verificationStatus === 'verified_processor';

        const buyerIcon = L.divIcon({
          className: 'custom-buyer-pin',
          html: `
            <div style="
              background: ${isFPO ? '#4338ca' : isProcessor ? '#0369a1' : '#475569'};
              color: white;
              padding: 4px 8px;
              border-radius: 8px;
              font-weight: 600;
              font-size: 10px;
              box-shadow: 0 3px 8px rgba(0,0,0,0.2);
              display: flex;
              flex-direction: column;
              align-items: center;
              border: 1.5px solid white;
              cursor: pointer;
              white-space: nowrap;
            ">
              <span>${isFPO ? '🤝 FPO Buyer' : '🏭 Processor'}</span>
              <strong>${buyer.cropWanted}: ${buyer.offeredPriceRange.split('-')[0]}</strong>
            </div>
          `,
          iconSize: [115, 38],
          iconAnchor: [57, 19],
        });

        const buyerMarker = L.marker([buyer.location.latitude, buyer.location.longitude], {
          icon: buyerIcon,
        }).addTo(layerGroup);

        buyerMarker.on('click', () => {
          onSelectBuyer?.(buyer);
        });

        buyerMarker.bindPopup(`
          <div style="padding: 6px; font-family: inherit; min-width: 200px;">
            <div style="display: flex; align-items: center; gap: 4px; margin-bottom: 3px;">
              <span style="font-size: 10px; background: #e0e7ff; color: #3730a3; padding: 2px 6px; border-radius: 4px; font-weight: 600;">
                ${buyer.verificationStatus.replace(/_/g, ' ').toUpperCase()}
              </span>
            </div>
            <strong style="display: block; font-size: 13px; color: #111827;">${buyer.companyName}</strong>
            <p style="margin: 2px 0 6px 0; font-size: 11px; color: #6b7280;">
              ${buyer.location.placeName}, ${buyer.location.district} · ${buyer.distanceKm?.toFixed(1) || 0} km away
            </p>
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; padding: 6px; border-radius: 6px; margin-bottom: 6px; font-size: 11px;">
              <div><strong>Wanted:</strong> ${buyer.cropWanted} (${buyer.requiredQuantity})</div>
              <div><strong>Offer:</strong> ${buyer.offeredPriceRange}</div>
              <div style="font-size: 10px; color: #475569; margin-top: 2px;"><strong>Terms:</strong> ${buyer.paymentTerms}</div>
            </div>
          </div>
        `);
      });
    }
  }, [
    userLocation,
    nearbyMarkets,
    priceRecords,
    buyers,
    selectedMarketId,
    filterLayer,
    onSelectMarket,
    onSelectBuyer,
  ]);

  const recenter = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([userLocation.latitude, userLocation.longitude], 9);
    }
  };

  return (
    <div className="card overflow-hidden" style={{ position: 'relative', marginBottom: 16 }}>
      <div
        style={{
          padding: '10px 14px',
          background: 'hsl(var(--secondary) / 0.4)',
          borderBottom: '1px solid hsl(var(--border))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Layers size={16} color="hsl(var(--primary))" />
          <span style={{ fontSize: 13, fontWeight: 600 }}>
            Geographical Mandi & Buyer Radar ({selectedCrop})
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {/* Layer toggles */}
          <div className="filter-chip-group" style={{ display: 'flex', gap: 4 }}>
            <button
              type="button"
              className={`filter-chip ${filterLayer === 'all' ? 'active' : ''}`}
              onClick={() => setFilterLayer('all')}
              style={{ fontSize: 11, padding: '3px 8px', height: 26 }}
            >
              All Pins
            </button>
            <button
              type="button"
              className={`filter-chip ${filterLayer === 'markets' ? 'active' : ''}`}
              onClick={() => setFilterLayer('markets')}
              style={{ fontSize: 11, padding: '3px 8px', height: 26 }}
            >
              🏛️ Mandis
            </button>
            <button
              type="button"
              className={`filter-chip ${filterLayer === 'buyers' ? 'active' : ''}`}
              onClick={() => setFilterLayer('buyers')}
              style={{ fontSize: 11, padding: '3px 8px', height: 26 }}
            >
              🤝 Buyers
            </button>
          </div>

          <button
            type="button"
            className="secondary-button"
            onClick={recenter}
            style={{ fontSize: 11, padding: '3px 8px', height: 26 }}
            title="Recenter on your location"
          >
            <MapPin size={12} /> My Area
          </button>
        </div>
      </div>

      <div
        ref={mapContainerRef}
        style={{
          height: 320,
          width: '100%',
          zIndex: 1,
        }}
      />

      <div
        style={{
          padding: '6px 12px',
          background: 'hsl(var(--background))',
          borderTop: '1px solid hsl(var(--border))',
          fontSize: 11,
          color: 'hsl(var(--muted-foreground))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 6,
        }}
      >
        <span>
          🛡️ <strong>Privacy Protection:</strong> Approximate local zone shown; precise farm coordinates are never public.
        </span>
        <span>
          Click any pin on the map to inspect prices or buyer details.
        </span>
      </div>
    </div>
  );
}
