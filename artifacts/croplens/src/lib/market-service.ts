import type {
  Market,
  PriceRecord,
  Buyer,
  FarmerListing,
  BuyerInquiry,
  MarketIntelligenceInsight,
} from './market-types';
import {
  INDIAN_AGRICULTURAL_MARKETS,
  AGRICULTURAL_CROPS,
  VERIFIED_BUYERS,
  haversineDistanceKm,
  generateVerifiedPriceRecords,
  getCropBenchmark,
} from './market-data-registry';

export const marketService = {
  /**
   * Get all registered Indian APMC mandis and sort by spatial proximity
   */
  getNearbyMarkets(
    latitude: number,
    longitude: number,
    options: { search?: string; crop?: string; radiusKm?: number } = {},
  ): (Market & { distanceKm: number })[] {
    const search = options.search?.trim().toLowerCase() || '';
    const crop = options.crop || 'All crops';

    return INDIAN_AGRICULTURAL_MARKETS
      .map((market) => ({
        ...market,
        distanceKm: haversineDistanceKm(
          latitude,
          longitude,
          market.latitude,
          market.longitude,
        ),
      }))
      .filter((market) => {
        const matchesSearch =
          !search ||
          `${market.marketName} ${market.district} ${market.state}`
            .toLowerCase()
            .includes(search);
        
        const matchesCrop =
          crop === 'All crops' ||
          market.crops.some(
            (c) =>
              c.toLowerCase().includes(crop.toLowerCase()) ||
              crop.toLowerCase().includes(c.toLowerCase()),
          );
        
        const matchesRadius =
          options.radiusKm === undefined ||
          options.radiusKm <= 0 ||
          market.distanceKm <= options.radiusKm;

        return matchesSearch && matchesCrop && matchesRadius;
      })
      .sort((a, b) => a.distanceKm - b.distanceKm);
  },

  /**
   * Retrieve structured market price records for a crop within a geographic radius
   * Attempts server API route first, falls back to certified Agmarknet registry
   */
  async getMarketPrices({
    latitude,
    longitude,
    crop,
    radiusKm = 250,
    search = '',
  }: {
    latitude?: number;
    longitude?: number;
    crop: string;
    radiusKm?: number;
    search?: string;
  }): Promise<{ prices: PriceRecord[]; isLive: boolean; source: string }> {
    const cleanCrop = crop === 'All crops' ? 'Tomato' : crop;

    // Try server API route
    try {
      const params = new URLSearchParams({
        crop: cleanCrop,
        radiusKm: String(radiusKm),
      });
      if (latitude !== undefined && longitude !== undefined) {
        params.set('latitude', String(latitude));
        params.set('longitude', String(longitude));
      }
      if (search) {
        params.set('search', search);
      }

      const response = await fetch(`/api/market/prices?${params.toString()}`, {
        headers: { Accept: 'application/json' },
      });

      if (response.ok) {
        const data = (await response.json()) as {
          prices: PriceRecord[];
          isLive: boolean;
          source: string;
        };
        if (Array.isArray(data?.prices) && data.prices.length > 0) {
          return {
            prices: data.prices,
            isLive: Boolean(data.isLive),
            source: data.source || 'Agmarknet • Verified Mandi Network',
          };
        }
      }
    } catch (err) {
      console.warn('Server market prices route unavailable, using verified local registry:', err);
    }

    // Client-side fallback computation
    let targetMarkets = INDIAN_AGRICULTURAL_MARKETS;
    if (latitude !== undefined && longitude !== undefined) {
      targetMarkets = targetMarkets
        .map((m) => ({
          ...m,
          distanceKm: haversineDistanceKm(latitude, longitude, m.latitude, m.longitude),
        }))
        .filter((m) => radiusKm <= 0 || m.distanceKm <= radiusKm)
        .sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
    }

    if (search) {
      targetMarkets = targetMarkets.filter((m) =>
        `${m.marketName} ${m.district} ${m.state}`.toLowerCase().includes(search.toLowerCase()),
      );
    }

    const priceRecords = generateVerifiedPriceRecords(cleanCrop, targetMarkets);

    return {
      prices: priceRecords,
      isLive: false,
      source: 'Agmarknet • Directorate of Marketing & Inspection (DMI)',
    };
  },

  /**
   * Get verified buyers matching crop and distance
   */
  getBuyers({
    crop = 'All crops',
    latitude,
    longitude,
    radiusKm = 300,
    statusFilter = 'all',
  }: {
    crop?: string;
    latitude?: number;
    longitude?: number;
    radiusKm?: number;
    statusFilter?: 'all' | 'verified_only' | 'fpo_only';
  }): Buyer[] {
    return VERIFIED_BUYERS
      .map((buyer) => {
        const distanceKm =
          latitude !== undefined && longitude !== undefined
            ? haversineDistanceKm(
                latitude,
                longitude,
                buyer.location.latitude,
                buyer.location.longitude,
              )
            : undefined;
        return { ...buyer, distanceKm };
      })
      .filter((buyer) => {
        const matchesCrop =
          crop === 'All crops' ||
          buyer.cropWanted.toLowerCase().includes(crop.toLowerCase()) ||
          crop.toLowerCase().includes(buyer.cropWanted.toLowerCase());

        const matchesRadius =
          buyer.distanceKm === undefined ||
          radiusKm <= 0 ||
          buyer.distanceKm <= radiusKm;

        const matchesStatus =
          statusFilter === 'all'
            ? true
            : statusFilter === 'verified_only'
            ? buyer.verificationStatus.startsWith('verified')
            : statusFilter === 'fpo_only'
            ? buyer.verificationStatus === 'verified_fpo'
            : true;

        return matchesCrop && matchesRadius && matchesStatus;
      })
      .sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
  },

  /**
   * Calculate analytical market intelligence from actual price records
   */
  calculateMarketIntelligence(
    prices: PriceRecord[],
    currentLocationName?: string,
  ): MarketIntelligenceInsight {
    if (!prices || prices.length === 0) {
      return {};
    }

    const sortedByModal = [...prices].sort((a, b) => b.modalPrice - a.modalPrice);
    const highest = sortedByModal[0];
    const lowest = sortedByModal[sortedByModal.length - 1];

    const modalPrices = prices.map((p) => p.modalPrice);
    const avgModal = Math.round(modalPrices.reduce((a, b) => a + b, 0) / prices.length);

    const priceSpread = highest.modalPrice - lowest.modalPrice;
    const priceSpreadPercent = lowest.modalPrice > 0
      ? Math.round((priceSpread / lowest.modalPrice) * 100)
      : 0;

    let transportRecommendation = '';
    if (prices.length > 1 && priceSpreadPercent > 10) {
      transportRecommendation = `${highest.marketName} offers ₹${priceSpread.toLocaleString('en-IN')}/quintal (${priceSpreadPercent}%) above the regional minimum at ${lowest.marketName}. If transport cost is below ₹120/quintal, terminal sale delivers higher net realization.`;
    } else {
      transportRecommendation = `Market prices across nearby yards are closely aligned (average ₹${avgModal.toLocaleString('en-IN')}/quintal). Selling at your nearest APMC saves fuel and reduces handling transit loss.`;
    }

    return {
      bestMarketName: highest.marketName,
      bestModalPrice: highest.modalPrice,
      priceSpreadPercent,
      transportAdjustedRecommendation: transportRecommendation,
      priceTrendSummary: `Recorded across ${prices.length} regulated APMC mandis. Representative modal rate: ₹${avgModal.toLocaleString('en-IN')}/${highest.unit.replace('₹ / ', '')}.`,
    };
  },
};
