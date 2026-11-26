export type MarketType = 'APMC Wholesale' | 'e-NAM Terminal' | 'Sub-yard Mandi' | 'Private Collection Center';

export interface Market {
  marketId: string;
  marketName: string;
  marketType: MarketType;
  district: string;
  state: string;
  latitude: number;
  longitude: number;
  distanceKm?: number;
  crops: string[];
  operatingHours?: string;
  address?: string;
  contactPhone?: string;
}

export interface CropInfo {
  id: string;
  name: string;
  category: 'Vegetable' | 'Fruit' | 'Grain' | 'Pulse' | 'Commercial' | 'Spice' | 'Oilseed';
  standardUnit: string;
  commonVarieties: string[];
  localNames?: {
    hindi?: string;
    kannada?: string;
    marathi?: string;
    tamil?: string;
    telugu?: string;
  };
}

export interface PriceRecord {
  id: string;
  crop: string;
  variety: string;
  marketId: string;
  marketName: string;
  district: string;
  state: string;
  date: string;
  minimumPrice: number;
  maximumPrice: number;
  modalPrice: number;
  unit: string;
  arrivalQuantityQuintals?: number;
  source: string;
  sourceType: 'live_api' | 'official_record';
  lastUpdatedTimestamp: number;
}

export type BuyerVerificationStatus =
  | 'verified_fpo'
  | 'verified_processor'
  | 'verified_trader'
  | 'unverified_listing';

export interface Buyer {
  id: string;
  buyerName: string;
  companyName: string;
  buyerType: 'FPO' | 'Food Processor' | 'Agro Exporter' | 'APMC Commission Agent' | 'Wholesaler';
  cropWanted: string;
  varietyPreference: string;
  requiredQuantity: string;
  unit: string;
  offeredPriceRange: string;
  offeredPriceMin: number;
  offeredPriceMax: number;
  location: {
    district: string;
    state: string;
    placeName: string;
    latitude: number;
    longitude: number;
  };
  distanceKm?: number;
  contactMethod: 'whatsapp' | 'call' | 'in_app';
  contactPhone?: string;
  listingDate: string;
  verificationStatus: BuyerVerificationStatus;
  paymentTerms: string;
  minimumLotSize?: string;
}

export interface FarmerListing {
  id: string;
  crop: string;
  variety: string;
  quantity: string;
  quantityNumber: number;
  expectedPrice: number;
  location: string;
  district: string;
  state: string;
  latitude?: number;
  longitude?: number;
  harvestDate: string;
  quality: 'Grade A (Export/Premium)' | 'Grade B (Standard Market)' | 'Grade C (Processing/Fair)';
  contactPreference: 'Through Krishi Rakshak' | 'Direct Call / WhatsApp' | 'Mandi Gate Meeting';
  contactPhone?: string;
  seller: string;
  createdAt: number;
  isDemo?: boolean;
}

export interface BuyerInquiry {
  id: string;
  farmerListingId?: string;
  buyerId?: string;
  crop: string;
  senderName: string;
  senderRole: 'farmer' | 'buyer';
  senderPhone?: string;
  proposedPrice?: number;
  proposedQuantity?: string;
  message: string;
  createdAt: number;
  status: 'pending' | 'accepted' | 'declined';
}

export interface MarketIntelligenceInsight {
  bestMarketName?: string;
  bestModalPrice?: number;
  priceSpreadPercent?: number;
  transportAdjustedRecommendation?: string;
  sellingStrategy?: string;
  priceTrendSummary?: string;
}
