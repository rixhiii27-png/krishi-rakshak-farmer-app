import { marketListings } from '@/lib/croplens-data';

export type AgriculturalMarket = {
  marketId: string;
  marketName: string;
  latitude: number;
  longitude: number;
  district: string;
  state: string;
  crops: string[];
};

export type MarketPrice = {
  crop: string;
  market: string;
  minimumPrice: number;
  maximumPrice: number;
  modalPrice: number;
  date: string;
  unit: string;
  sourceLabel: 'LIVE • Government market data' | 'DEMO DATA • Hackathon prototype';
};

export type FarmerListing = {
  id: string;
  crop: string;
  quantity: string;
  expectedPrice: number;
  location: string;
  harvestDate: string;
  quality: string;
  contactPreference: string;
  seller: string;
  createdAt: number;
  isDemo?: boolean;
};

export type BuyerRequest = {
  id: string;
  listingId: string;
  buyerName: string;
  message: string;
  createdAt: number;
  status: 'pending' | 'accepted' | 'rejected';
};

const marketPriceApi = import.meta.env.VITE_MARKET_DATA_API_URL as
  | string
  | undefined;

export const agriculturalMarkets: AgriculturalMarket[] = [
  {
    marketId: 'mandya-apmc',
    marketName: 'Mandya APMC',
    latitude: 12.5218,
    longitude: 76.897,
    district: 'Mandya',
    state: 'Karnataka',
    crops: ['Paddy', 'Sugarcane', 'Tur dal', 'Tomato'],
  },
  {
    marketId: 'nelamangala-apmc',
    marketName: 'Nelamangala APMC',
    latitude: 13.0994,
    longitude: 77.3932,
    district: 'Bengaluru Rural',
    state: 'Karnataka',
    crops: ['Tomato', 'Paddy', 'Maize', 'Ragi'],
  },
  {
    marketId: 'kalaburagi-apmc',
    marketName: 'Kalaburagi APMC',
    latitude: 17.329,
    longitude: 76.834,
    district: 'Kalaburagi',
    state: 'Karnataka',
    crops: ['Tur dal', 'Groundnut', 'Cotton', 'Jowar'],
  },
  {
    marketId: 'dharwad-apmc',
    marketName: 'Dharwad APMC',
    latitude: 15.458,
    longitude: 75.006,
    district: 'Dharwad',
    state: 'Karnataka',
    crops: ['Cotton', 'Groundnut', 'Maize', 'Chilli'],
  },
  {
    marketId: 'nashik-apmc',
    marketName: 'Nashik APMC',
    latitude: 20.005,
    longitude: 73.79,
    district: 'Nashik',
    state: 'Maharashtra',
    crops: ['Onion', 'Tomato', 'Grapes', 'Maize'],
  },
  {
    marketId: 'anantapur-apmc',
    marketName: 'Anantapur APMC',
    latitude: 14.6819,
    longitude: 77.6006,
    district: 'Anantapur',
    state: 'Andhra Pradesh',
    crops: ['Groundnut', 'Sunflower', 'Cotton', 'Chilli'],
  },
];

function haversineDistanceKm(
  latitude1: number,
  longitude1: number,
  latitude2: number,
  longitude2: number,
) {
  const earthRadiusKm = 6371;
  const radians = (value: number) => (value * Math.PI) / 180;
  const latitudeDelta = radians(latitude2 - latitude1);
  const longitudeDelta = radians(longitude2 - longitude1);
  const a =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(radians(latitude1)) *
      Math.cos(radians(latitude2)) *
      Math.sin(longitudeDelta / 2) ** 2;
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const marketService = {
  getNearbyMarkets(
    latitude: number,
    longitude: number,
    options: { search?: string; crop?: string; radiusKm?: number } = {},
  ) {
    const search = options.search?.trim().toLowerCase() || '';
    const crop = options.crop || 'All crops';
    return agriculturalMarkets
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
        const matchesCrop = crop === 'All crops' || market.crops.includes(crop);
        const matchesRadius =
          options.radiusKm === undefined || market.distanceKm <= options.radiusKm;
        return matchesSearch && matchesCrop && matchesRadius;
      })
      .sort((a, b) => a.distanceKm - b.distanceKm);
  },

  async getMarketPrices({
    latitude,
    longitude,
    crop,
    radiusKm,
  }: {
    latitude: number;
    longitude: number;
    crop: string;
    radiusKm: number;
  }): Promise<{ prices: MarketPrice[]; isLive: boolean }> {
    if (marketPriceApi) {
      const params = new URLSearchParams({
        latitude: String(latitude),
        longitude: String(longitude),
        crop,
        radiusKm: String(radiusKm),
      });
      const response = await fetch(`${marketPriceApi}?${params.toString()}`);
      if (response.ok) {
        const data = (await response.json()) as { prices: MarketPrice[] };
        return {
          prices: data.prices.map((price) => ({
            ...price,
            sourceLabel: 'LIVE • Government market data',
          })),
          isLive: true,
        };
      }
    }
    return {
      prices: marketListings
        .filter((item) => crop === 'All crops' || item.crop === crop)
        .map((item) => {
          const modalPrice = Number(item.price.replace(/[^\d]/g, '')) || 0;
          return {
            crop: item.crop,
            market: item.location.split(',')[0],
            minimumPrice: Math.max(0, modalPrice - 180),
            maximumPrice: modalPrice + 220,
            modalPrice,
            date: new Intl.DateTimeFormat('en-IN').format(new Date()),
            unit: '₹ / quintal',
            sourceLabel: 'DEMO DATA • Hackathon prototype',
          };
        }),
      isLive: false,
    };
  },
};

export function demoFarmerListings(): FarmerListing[] {
  return marketListings.map((item, index) => ({
    id: `demo-listing-${item.id}`,
    crop: item.crop,
    quantity: item.quantity,
    expectedPrice: Number(item.price.replace(/[^\d]/g, '')) || 0,
    location: item.location,
    harvestDate: index % 2 ? 'Within 2 weeks' : 'Ready now',
    quality: index % 2 ? 'Grade A' : 'Good quality',
    contactPreference: 'Through CropLens',
    seller: item.seller,
    createdAt: Date.now() - (index + 1) * 3600000,
    isDemo: true,
  }));
}
