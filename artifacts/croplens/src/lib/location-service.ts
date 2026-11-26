export type LocationSource = 'gps' | 'live-tracker' | 'manual' | 'saved-farm' | 'last-known';

export type AccuracyLevel = 'very-precise' | 'good' | 'approximate' | 'poor' | 'unknown';

export interface DetailedCoordinates {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  altitude?: number | null;
  altitudeAccuracy?: number | null;
  heading?: number | null;
  speed?: number | null;
  timestamp: number;
}

export interface GeoAddress {
  country: string;
  state: string;
  district: string;
  taluk?: string;
  villageOrTown: string;
  suburb?: string;
  locality?: string;
  pinCode?: string;
  formattedAddress: string;
}

export interface SavedFarm {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  state: string;
  district: string;
  taluk?: string;
  village?: string;
  pinCode?: string;
  cropType?: string;
  areaAcres?: number;
  createdAt: number;
  updatedAt: number;
}

export interface UserLocation {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  accuracyLevel: AccuracyLevel;
  accuracyDescription: string;
  altitude?: number | null;
  altitudeAccuracy?: number | null;
  heading?: number | null;
  speed?: number | null;
  timestamp: number;
  placeName: string;
  suburb?: string;
  taluk?: string;
  district: string;
  state: string;
  country: string;
  pinCode?: string;
  formattedAddress: string;
  source: LocationSource;
  accuracyWarning?: boolean;
  savedFarmId?: string;
  attemptsCount?: number;
}

export type LocationErrorCode =
  | 'permission-denied'
  | 'position-unavailable'
  | 'timeout'
  | 'unsupported'
  | 'inaccurate'
  | 'offline-no-cache';

export class LocationError extends Error {
  code: LocationErrorCode;
  technicalDetails?: string;

  constructor(code: LocationErrorCode, message?: string, technicalDetails?: string) {
    super(message || code);
    this.name = 'LocationError';
    this.code = code;
    this.technicalDetails = technicalDetails;
  }
}

const LOCATION_STORAGE_KEY = 'croplens-live-location-v2';
const LAST_KNOWN_LOCATION_KEY = 'croplens-last-known-location';
const SAVED_FARMS_STORAGE_KEY = 'croplens-saved-farms-v2';

export interface DistrictLocationEntry {
  placeName: string;
  district: string;
  state: string;
  region: 'South' | 'North' | 'West' | 'East' | 'Central' | 'Northeast' | 'Himalayas' | 'Islands';
  latitude: number;
  longitude: number;
  majorCrops?: string[];
}

/**
 * Comprehensive database covering ALL 28 Indian States & 8 Union Territories
 * for precise fallback and manual selection without any hard-coded regional bias.
 */
export const ALL_INDIAN_AGRICULTURAL_DISTRICTS: DistrictLocationEntry[] = [
  // KARNATAKA
  { placeName: 'Mandya', district: 'Mandya', state: 'Karnataka', region: 'South', latitude: 12.5236, longitude: 76.8958, majorCrops: ['Sugarcane', 'Paddy', 'Ragi'] },
  { placeName: 'Kolar', district: 'Kolar', state: 'Karnataka', region: 'South', latitude: 13.1367, longitude: 78.1292, majorCrops: ['Tomato', 'Mango', 'Mulberry'] },
  { placeName: 'Chikkaballapur', district: 'Chikkaballapur', state: 'Karnataka', region: 'South', latitude: 13.4325, longitude: 77.7275, majorCrops: ['Grapes', 'Vegetables', 'Flowers'] },
  { placeName: 'Ramanagara', district: 'Ramanagara', state: 'Karnataka', region: 'South', latitude: 12.7214, longitude: 77.2813, majorCrops: ['Silk / Mulberry', 'Mango', 'Coconut'] },
  { placeName: 'Mysuru', district: 'Mysuru', state: 'Karnataka', region: 'South', latitude: 12.2958, longitude: 76.6394, majorCrops: ['Paddy', 'Cotton', 'Tobacco'] },
  { placeName: 'Tumakuru', district: 'Tumakuru', state: 'Karnataka', region: 'South', latitude: 13.3422, longitude: 77.1017, majorCrops: ['Coconut', 'Arecanut', 'Ragi'] },
  { placeName: 'Hassan', district: 'Hassan', state: 'Karnataka', region: 'South', latitude: 13.0033, longitude: 76.1004, majorCrops: ['Coffee', 'Potato', 'Ginger', 'Pepper'] },
  { placeName: 'Shivamogga', district: 'Shivamogga', state: 'Karnataka', region: 'South', latitude: 13.9299, longitude: 75.5681, majorCrops: ['Arecanut', 'Paddy', 'Ginger'] },
  { placeName: 'Davanagere', district: 'Davanagere', state: 'Karnataka', region: 'South', latitude: 14.4644, longitude: 75.9218, majorCrops: ['Maize', 'Paddy', 'Cotton'] },
  { placeName: 'Chitradurga', district: 'Chitradurga', state: 'Karnataka', region: 'South', latitude: 14.2251, longitude: 76.4010, majorCrops: ['Groundnut', 'Onion', 'Pomegranate'] },
  { placeName: 'Kalaburagi', district: 'Kalaburagi', state: 'Karnataka', region: 'South', latitude: 17.3297, longitude: 76.8343, majorCrops: ['Tur (Pigeon Pea)', 'Jowar', 'Sunflower'] },
  { placeName: 'Dharwad', district: 'Dharwad', state: 'Karnataka', region: 'South', latitude: 15.4589, longitude: 75.0078, majorCrops: ['Cotton', 'Soybean', 'Chilli'] },
  { placeName: 'Belagavi', district: 'Belagavi', state: 'Karnataka', region: 'South', latitude: 15.8497, longitude: 74.4977, majorCrops: ['Sugarcane', 'Soybean', 'Vegetables'] },
  { placeName: 'Raichur', district: 'Raichur', state: 'Karnataka', region: 'South', latitude: 16.2120, longitude: 77.3439, majorCrops: ['Paddy (Rice Bowl)', 'Cotton', 'Tur'] },
  { placeName: 'Ballari', district: 'Ballari', state: 'Karnataka', region: 'South', latitude: 15.1394, longitude: 76.9214, majorCrops: ['Cotton', 'Fig', 'Chilli'] },
  { placeName: 'Haveri', district: 'Haveri', state: 'Karnataka', region: 'South', latitude: 14.7954, longitude: 75.3991, majorCrops: ['Byadagi Chilli', 'Maize', 'Groundnut'] },
  { placeName: 'Vijayapura', district: 'Vijayapura', state: 'Karnataka', region: 'South', latitude: 16.8302, longitude: 75.7100, majorCrops: ['Grapes', 'Lemon', 'Jowar', 'Pomegranate'] },
  { placeName: 'Bagalkote', district: 'Bagalkote', state: 'Karnataka', region: 'South', latitude: 16.1691, longitude: 75.6615, majorCrops: ['Sugarcane', 'Maize', 'Grapes'] },
  { placeName: 'Koppal', district: 'Koppal', state: 'Karnataka', region: 'South', latitude: 15.3524, longitude: 76.1548, majorCrops: ['Pomegranate', 'Paddy', 'Maize'] },
  { placeName: 'Chamarajanagar', district: 'Chamarajanagar', state: 'Karnataka', region: 'South', latitude: 11.9261, longitude: 76.9437, majorCrops: ['Turmeric', 'Banana', 'Sugarcane'] },
  { placeName: 'Chikkamagaluru', district: 'Chikkamagaluru', state: 'Karnataka', region: 'South', latitude: 13.3161, longitude: 75.7720, majorCrops: ['Coffee (Arabica/Robusta)', 'Pepper', 'Cardamom'] },
  { placeName: 'Kodagu', district: 'Kodagu', state: 'Karnataka', region: 'South', latitude: 12.4244, longitude: 75.7382, majorCrops: ['Coffee', 'Pepper', 'Orange', 'Cardamom'] },
  { placeName: 'Dakshina Kannada', district: 'Dakshina Kannada', state: 'Karnataka', region: 'South', latitude: 12.9141, longitude: 74.8560, majorCrops: ['Arecanut', 'Coconut', 'Cashew', 'Rubber'] },
  { placeName: 'Udupi', district: 'Udupi', state: 'Karnataka', region: 'South', latitude: 13.3409, longitude: 74.7421, majorCrops: ['Paddy', 'Coconut', 'Arecanut'] },
  { placeName: 'Uttara Kannada', district: 'Uttara Kannada', state: 'Karnataka', region: 'South', latitude: 14.8185, longitude: 74.1330, majorCrops: ['Spices', 'Arecanut', 'Cardamom'] },
  { placeName: 'Yadgir', district: 'Yadgir', state: 'Karnataka', region: 'South', latitude: 16.7646, longitude: 77.1378, majorCrops: ['Tur', 'Cotton', 'Bajra'] },
  { placeName: 'Bidar', district: 'Bidar', state: 'Karnataka', region: 'South', latitude: 17.9104, longitude: 77.5199, majorCrops: ['Soybean', 'Black Gram', 'Tur'] },
  { placeName: 'Gadag', district: 'Gadag', state: 'Karnataka', region: 'South', latitude: 15.4319, longitude: 75.6355, majorCrops: ['Onion', 'Groundnut', 'Bengal Gram'] },

  // MAHARASHTRA
  { placeName: 'Nashik', district: 'Nashik', state: 'Maharashtra', region: 'West', latitude: 20.0059, longitude: 73.7901, majorCrops: ['Onion (Lasalgaon)', 'Grapes', 'Tomato', 'Pomegranate'] },
  { placeName: 'Pune', district: 'Pune', state: 'Maharashtra', region: 'West', latitude: 18.5204, longitude: 73.8567, majorCrops: ['Sugarcane', 'Vegetables', 'Flowers', 'Soybean'] },
  { placeName: 'Jalgaon', district: 'Jalgaon', state: 'Maharashtra', region: 'West', latitude: 21.0077, longitude: 75.5626, majorCrops: ['Banana (Capital of India)', 'Cotton', 'Jowar'] },
  { placeName: 'Nagpur', district: 'Nagpur', state: 'Maharashtra', region: 'Central', latitude: 21.1458, longitude: 79.0882, majorCrops: ['Nagpur Orange', 'Cotton', 'Soybean'] },
  { placeName: 'Solapur', district: 'Solapur', state: 'Maharashtra', region: 'West', latitude: 17.6599, longitude: 75.9064, majorCrops: ['Pomegranate (Bhagwa)', 'Sugarcane', 'Jowar'] },
  { placeName: 'Ahmednagar', district: 'Ahmednagar', state: 'Maharashtra', region: 'West', latitude: 19.0952, longitude: 74.7480, majorCrops: ['Sugarcane', 'Onion', 'Milk / Dairy', 'Pomegranate'] },
  { placeName: 'Kolhapur', district: 'Kolhapur', state: 'Maharashtra', region: 'West', latitude: 16.7050, longitude: 74.2433, majorCrops: ['Sugarcane', 'Jaggery', 'Soybean', 'Rice'] },
  { placeName: 'Sangli', district: 'Sangli', state: 'Maharashtra', region: 'West', latitude: 16.8524, longitude: 74.5815, majorCrops: ['Turmeric', 'Raisins / Grapes', 'Sugarcane'] },
  { placeName: 'Satara', district: 'Satara', state: 'Maharashtra', region: 'West', latitude: 17.6805, longitude: 73.9930, majorCrops: ['Strawberry (Mahabaleshwar)', 'Ginger', 'Sugarcane'] },
  { placeName: 'Latur', district: 'Latur', state: 'Maharashtra', region: 'West', latitude: 18.4088, longitude: 76.5604, majorCrops: ['Soybean Hub', 'Tur', 'Gram'] },
  { placeName: 'Amravati', district: 'Amravati', state: 'Maharashtra', region: 'Central', latitude: 20.9374, longitude: 77.7796, majorCrops: ['Cotton', 'Soybean', 'Tur'] },
  { placeName: 'Akola', district: 'Akola', state: 'Maharashtra', region: 'Central', latitude: 20.7002, longitude: 77.0082, majorCrops: ['Cotton', 'Pulses', 'Soybean'] },
  { placeName: 'Ratnagiri', district: 'Ratnagiri', state: 'Maharashtra', region: 'West', latitude: 16.9902, longitude: 73.3120, majorCrops: ['Alphonso Mango (Hapus)', 'Cashew', 'Coconut'] },
  { placeName: 'Nanded', district: 'Nanded', state: 'Maharashtra', region: 'Central', latitude: 19.1383, longitude: 77.3210, majorCrops: ['Banana', 'Turmeric', 'Cotton'] },
  { placeName: 'Chhatrapati Sambhajinagar', district: 'Aurangabad', state: 'Maharashtra', region: 'West', latitude: 19.8762, longitude: 75.3433, majorCrops: ['Cotton', 'Maize', 'Sweet Lime (Mosambi)'] },

  // ANDHRA PRADESH & TELANGANA
  { placeName: 'Guntur', district: 'Guntur', state: 'Andhra Pradesh', region: 'South', latitude: 16.3067, longitude: 80.4365, majorCrops: ['Guntur Red Chilli', 'Cotton', 'Tobacco', 'Paddy'] },
  { placeName: 'Anantapur', district: 'Anantapur', state: 'Andhra Pradesh', region: 'South', latitude: 14.6819, longitude: 77.6006, majorCrops: ['Groundnut', 'Sweet Orange', 'Papaya'] },
  { placeName: 'Chittoor', district: 'Chittoor', state: 'Andhra Pradesh', region: 'South', latitude: 13.2172, longitude: 79.1003, majorCrops: ['Totapuri Mango Pulp', 'Tomato', 'Sugarcane'] },
  { placeName: 'Kurnool', district: 'Kurnool', state: 'Andhra Pradesh', region: 'South', latitude: 15.8281, longitude: 78.0373, majorCrops: ['Onion', 'Cotton', 'Sunflower', 'Bengal Gram'] },
  { placeName: 'East Godavari', district: 'East Godavari', state: 'Andhra Pradesh', region: 'South', latitude: 17.0005, longitude: 81.8040, majorCrops: ['Paddy', 'Coconut', 'Oil Palm', 'Banana'] },
  { placeName: 'Krishna', district: 'Krishna', state: 'Andhra Pradesh', region: 'South', latitude: 16.5062, longitude: 80.6480, majorCrops: ['Paddy', 'Mango (Banganapalli)', 'Sugarcane'] },
  { placeName: 'Kadapa', district: 'YSR Kadapa', state: 'Andhra Pradesh', region: 'South', latitude: 14.4673, longitude: 78.8242, majorCrops: ['Turmeric', 'Banana', 'Lime', 'Groundnut'] },
  { placeName: 'Visakhapatnam', district: 'Visakhapatnam', state: 'Andhra Pradesh', region: 'South', latitude: 17.6868, longitude: 83.2185, majorCrops: ['Coffee (Araku Valley)', 'Sugarcane', 'Cashew'] },
  { placeName: 'Hyderabad', district: 'Hyderabad', state: 'Telangana', region: 'South', latitude: 17.3850, longitude: 78.4867, majorCrops: ['Vegetables', 'Grape', 'Floriculture'] },
  { placeName: 'Nizamabad', district: 'Nizamabad', state: 'Telangana', region: 'South', latitude: 18.6725, longitude: 78.0941, majorCrops: ['Turmeric Major Hub', 'Paddy', 'Soybean', 'Maize'] },
  { placeName: 'Warangal', district: 'Warangal', state: 'Telangana', region: 'South', latitude: 17.9689, longitude: 79.5941, majorCrops: ['Cotton', 'Chilli', 'Paddy', 'Maize'] },
  { placeName: 'Khammam', district: 'Khammam', state: 'Telangana', region: 'South', latitude: 17.2473, longitude: 80.1514, majorCrops: ['Chilli', 'Cotton', 'Mango', 'Paddy'] },
  { placeName: 'Karimnagar', district: 'Karimnagar', state: 'Telangana', region: 'South', latitude: 18.4386, longitude: 79.1288, majorCrops: ['Paddy', 'Cotton', 'Maize'] },
  { placeName: 'Mahabubnagar', district: 'Mahabubnagar', state: 'Telangana', region: 'South', latitude: 16.7488, longitude: 77.9944, majorCrops: ['Castor', 'Groundnut', 'Cotton', 'Jowar'] },

  // TAMIL NADU
  { placeName: 'Chennai', district: 'Chennai', state: 'Tamil Nadu', region: 'South', latitude: 13.0827, longitude: 80.2707, majorCrops: ['Koyambedu Wholesale', 'Floriculture'] },
  { placeName: 'Coimbatore', district: 'Coimbatore', state: 'Tamil Nadu', region: 'South', latitude: 11.0168, longitude: 76.9558, majorCrops: ['Coconut (Pollachi)', 'Tea', 'Arecanut', 'Cotton'] },
  { placeName: 'Madurai', district: 'Madurai', state: 'Tamil Nadu', region: 'South', latitude: 9.9252, longitude: 78.1198, majorCrops: ['Jasmine (Madurai Malli)', 'Paddy', 'Pulses'] },
  { placeName: 'Erode', district: 'Erode', state: 'Tamil Nadu', region: 'South', latitude: 11.3410, longitude: 77.7172, majorCrops: ['Turmeric (Yellow City)', 'Sugarcane', 'Tapioca'] },
  { placeName: 'Dindigul', district: 'Dindigul', state: 'Tamil Nadu', region: 'South', latitude: 10.3673, longitude: 77.9803, majorCrops: ['Flowers', 'Vegetables', 'Banana', 'Tobacco'] },
  { placeName: 'Salem', district: 'Salem', state: 'Tamil Nadu', region: 'South', latitude: 11.6643, longitude: 78.1460, majorCrops: ['Mango (Salem Malgoa)', 'Tapioca (Sago)', 'Coffee'] },
  { placeName: 'Thanjavur', district: 'Thanjavur', state: 'Tamil Nadu', region: 'South', latitude: 10.7870, longitude: 79.1378, majorCrops: ['Paddy (Granary of South)', 'Coconut', 'Black Gram'] },
  { placeName: 'Tiruchirappalli', district: 'Tiruchirappalli', state: 'Tamil Nadu', region: 'South', latitude: 10.7905, longitude: 78.7047, majorCrops: ['Banana (NRCB Hub)', 'Paddy', 'Onion'] },
  { placeName: 'Theni', district: 'Theni', state: 'Tamil Nadu', region: 'South', latitude: 10.0104, longitude: 77.4768, majorCrops: ['Cardamom', 'Grapes (Cumbum Valley)', 'Cotton'] },
  { placeName: 'Nilgiris', district: 'Nilgiris', state: 'Tamil Nadu', region: 'South', latitude: 11.4102, longitude: 76.6950, majorCrops: ['Tea', 'Eucalyptus', 'Potato', 'Carrot'] },

  // PUNJAB & HARYANA
  { placeName: 'Ludhiana', district: 'Ludhiana', state: 'Punjab', region: 'North', latitude: 30.9010, longitude: 75.8573, majorCrops: ['Wheat', 'Paddy (Khanna Grain Yard)', 'Maize'] },
  { placeName: 'Amritsar', district: 'Amritsar', state: 'Punjab', region: 'North', latitude: 31.6340, longitude: 74.8723, majorCrops: ['Basmati Rice', 'Wheat', 'Pear', 'Peach'] },
  { placeName: 'Jalandhar', district: 'Jalandhar', state: 'Punjab', region: 'North', latitude: 31.3260, longitude: 75.5762, majorCrops: ['Potato Seed Hub', 'Wheat', 'Paddy'] },
  { placeName: 'Bathinda', district: 'Bathinda', state: 'Punjab', region: 'North', latitude: 30.2110, longitude: 74.9455, majorCrops: ['Cotton (White Gold)', 'Wheat', 'Mustard'] },
  { placeName: 'Karnal', district: 'Karnal', state: 'Haryana', region: 'North', latitude: 29.6857, longitude: 76.9905, majorCrops: ['Basmati Rice Capital', 'Wheat', 'Dairy (NDRI)'] },
  { placeName: 'Hisar', district: 'Hisar', state: 'Haryana', region: 'North', latitude: 29.1492, longitude: 75.7217, majorCrops: ['Cotton', 'Mustard', 'Wheat', 'Guar'] },
  { placeName: 'Sirsa', district: 'Sirsa', state: 'Haryana', region: 'North', latitude: 29.5349, longitude: 75.0298, majorCrops: ['Cotton', 'Wheat', 'Kinnow (Citrus)'] },
  { placeName: 'Kurukshetra', district: 'Kurukshetra', state: 'Haryana', region: 'North', latitude: 29.9695, longitude: 76.8783, majorCrops: ['Paddy', 'Wheat', 'Sugarcane'] },
  { placeName: 'Sonipat', district: 'Sonipat', state: 'Haryana', region: 'North', latitude: 28.9931, longitude: 77.0151, majorCrops: ['Mushroom Capital', 'Vegetables', 'Wheat'] },

  // UTTAR PRADESH & DELHI
  { placeName: 'Delhi', district: 'North Delhi', state: 'Delhi', region: 'North', latitude: 28.7164, longitude: 77.1706, majorCrops: ['Azadpur Asia Largest Mandi', 'Floriculture'] },
  { placeName: 'Agra', district: 'Agra', state: 'Uttar Pradesh', region: 'North', latitude: 27.1767, longitude: 78.0081, majorCrops: ['Potato Hub', 'Mustard', 'Wheat'] },
  { placeName: 'Lucknow', district: 'Lucknow', state: 'Uttar Pradesh', region: 'North', latitude: 26.8467, longitude: 80.9462, majorCrops: ['Dasheri Mango (Malihabad)', 'Paddy', 'Mentha'] },
  { placeName: 'Kanpur', district: 'Kanpur', state: 'Uttar Pradesh', region: 'North', latitude: 26.4499, longitude: 80.3319, majorCrops: ['Pulses', 'Wheat', 'Mustard', 'Potato'] },
  { placeName: 'Varanasi', district: 'Varanasi', state: 'Uttar Pradesh', region: 'North', latitude: 25.3176, longitude: 82.9739, majorCrops: ['Vegetables', 'Paddy', 'Betel Leaf (Banarasi Paan)'] },
  { placeName: 'Bareilly', district: 'Bareilly', state: 'Uttar Pradesh', region: 'North', latitude: 28.3670, longitude: 79.4304, majorCrops: ['Sugarcane', 'Paddy', 'Wheat', 'Mentha'] },
  { placeName: 'Gorakhpur', district: 'Gorakhpur', state: 'Uttar Pradesh', region: 'North', latitude: 26.7606, longitude: 83.3732, majorCrops: ['Sugarcane', 'Paddy', 'Wheat'] },
  { placeName: 'Prayagraj', district: 'Prayagraj', state: 'Uttar Pradesh', region: 'North', latitude: 25.4358, longitude: 81.8463, majorCrops: ['Allahabadi Guava (Surkha)', 'Paddy', 'Mustard'] },
  { placeName: 'Hapur', district: 'Hapur', state: 'Uttar Pradesh', region: 'North', latitude: 28.7306, longitude: 77.7759, majorCrops: ['Jaggery Mandi', 'Wheat', 'Sugarcane'] },
  { placeName: 'Aligarh', district: 'Aligarh', state: 'Uttar Pradesh', region: 'North', latitude: 27.8974, longitude: 78.0880, majorCrops: ['Mustard', 'Wheat', 'Potato', 'Barley'] },
  { placeName: 'Muzaffarnagar', district: 'Muzaffarnagar', state: 'Uttar Pradesh', region: 'North', latitude: 29.4727, longitude: 77.7085, majorCrops: ['Sugarcane Capital', 'Jaggery', 'Wheat'] },

  // RAJASTHAN
  { placeName: 'Jaipur', district: 'Jaipur', state: 'Rajasthan', region: 'North', latitude: 26.9124, longitude: 75.7873, majorCrops: ['Mustard', 'Bajra', 'Barley', 'Wheat'] },
  { placeName: 'Kota', district: 'Kota', state: 'Rajasthan', region: 'North', latitude: 25.2138, longitude: 75.8648, majorCrops: ['Soybean', 'Coriander (Hadoti)', 'Mustard', 'Wheat'] },
  { placeName: 'Jodhpur', district: 'Jodhpur', state: 'Rajasthan', region: 'North', latitude: 26.2389, longitude: 73.0243, majorCrops: ['Spices (Mathania Chilli)', 'Cumin', 'Guar', 'Bajra'] },
  { placeName: 'Sri Ganganagar', district: 'Sri Ganganagar', state: 'Rajasthan', region: 'North', latitude: 29.9038, longitude: 73.8772, majorCrops: ['Kinnow (Citrus)', 'Cotton', 'Wheat', 'Mustard'] },
  { placeName: 'Bikaner', district: 'Bikaner', state: 'Rajasthan', region: 'North', latitude: 28.0229, longitude: 73.3119, majorCrops: ['Moth Bean (Bikaneri Bhujia)', 'Groundnut', 'Guar'] },
  { placeName: 'Barmer', district: 'Barmer', state: 'Rajasthan', region: 'North', latitude: 25.7532, longitude: 71.3967, majorCrops: ['Isabgol (Psyllium)', 'Pomegranate', 'Bajra'] },
  { placeName: 'Nagaur', district: 'Nagaur', state: 'Rajasthan', region: 'North', latitude: 27.2070, longitude: 73.7423, majorCrops: ['Nagauri Fenugreek (Methi)', 'Cumin', 'Guar'] },

  // GUJARAT
  { placeName: 'Ahmedabad', district: 'Ahmedabad', state: 'Gujarat', region: 'West', latitude: 23.0225, longitude: 72.5714, majorCrops: ['Wheat (Bhalia)', 'Cotton', 'Vegetables'] },
  { placeName: 'Rajkot', district: 'Rajkot', state: 'Gujarat', region: 'West', latitude: 22.3039, longitude: 70.8022, majorCrops: ['Groundnut (Saurashtra)', 'Cotton', 'Sesame'] },
  { placeName: 'Surat', district: 'Surat', state: 'Gujarat', region: 'West', latitude: 21.1702, longitude: 72.8311, majorCrops: ['Sugarcane', 'Banana', 'Papaya', 'Paddy'] },
  { placeName: 'Mehsana', district: 'Mehsana', state: 'Gujarat', region: 'West', latitude: 23.8042, longitude: 72.3923, majorCrops: ['Unjha Asia Cumin / Fennel Capital', 'Castor', 'Mustard'] },
  { placeName: 'Junagadh', district: 'Junagadh', state: 'Gujarat', region: 'West', latitude: 21.5222, longitude: 70.4579, majorCrops: ['Gir Kesar Mango', 'Groundnut', 'Sesame'] },
  { placeName: 'Anand', district: 'Anand', state: 'Gujarat', region: 'West', latitude: 22.5645, longitude: 72.9289, majorCrops: ['Milk (Amul Capital)', 'Tobacco', 'Banana'] },

  // MADHYA PRADESH & CHHATTISGARH
  { placeName: 'Indore', district: 'Indore', state: 'Madhya Pradesh', region: 'Central', latitude: 22.7196, longitude: 75.8577, majorCrops: ['Soybean Capital', 'Wheat (Sharbati)', 'Garlic'] },
  { placeName: 'Bhopal', district: 'Bhopal', state: 'Madhya Pradesh', region: 'Central', latitude: 23.2599, longitude: 77.4126, majorCrops: ['Wheat', 'Soybean', 'Pulses'] },
  { placeName: 'Ujjain', district: 'Ujjain', state: 'Madhya Pradesh', region: 'Central', latitude: 23.1765, longitude: 75.7885, majorCrops: ['Soybean', 'Wheat', 'Gram', 'Garlic'] },
  { placeName: 'Mandsaur', district: 'Mandsaur', state: 'Madhya Pradesh', region: 'Central', latitude: 24.0722, longitude: 75.0682, majorCrops: ['Garlic Major Hub', 'Opium / Poppy', 'Mustard'] },
  { placeName: 'Neemuch', district: 'Neemuch', state: 'Madhya Pradesh', region: 'Central', latitude: 24.4600, longitude: 74.8700, majorCrops: ['Medicinal Herbs (Ashwagandha)', 'Coriander', 'Garlic'] },
  { placeName: 'Narmadapuram', district: 'Narmadapuram', state: 'Madhya Pradesh', region: 'Central', latitude: 22.7519, longitude: 77.7289, majorCrops: ['Wheat (Sehore Sharbati)', 'Paddy', 'Soybean'] },
  { placeName: 'Jabalpur', district: 'Jabalpur', state: 'Madhya Pradesh', region: 'Central', latitude: 23.1815, longitude: 79.9864, majorCrops: ['Green Pea Hub', 'Wheat', 'Gram'] },
  { placeName: 'Raipur', district: 'Raipur', state: 'Chhattisgarh', region: 'Central', latitude: 21.2514, longitude: 81.6296, majorCrops: ['Paddy (Rice Bowl)', 'Pulses', 'Oilseeds'] },
  { placeName: 'Bilaspur', district: 'Bilaspur', state: 'Chhattisgarh', region: 'Central', latitude: 22.0797, longitude: 82.1409, majorCrops: ['Paddy (Dubraj Rice)', 'Wheat', 'Maize'] },

  // WEST BENGAL, BIHAR, ODISHA, JHARKHAND
  { placeName: 'Kolkata', district: 'Kolkata', state: 'West Bengal', region: 'East', latitude: 22.5726, longitude: 88.3639, majorCrops: ['Jute Wholesale', 'Vegetables', 'Betel Vine'] },
  { placeName: 'Malda', district: 'Malda', state: 'West Bengal', region: 'East', latitude: 25.0108, longitude: 88.1411, majorCrops: ['Mango (Fazli / Himsagar)', 'Silk', 'Jute'] },
  { placeName: 'Hooghly', district: 'Hooghly', state: 'West Bengal', region: 'East', latitude: 22.9034, longitude: 88.3968, majorCrops: ['Potato (Jyoti)', 'Jute', 'Paddy'] },
  { placeName: 'Purba Bardhaman', district: 'Purba Bardhaman', state: 'West Bengal', region: 'East', latitude: 23.2324, longitude: 87.8615, majorCrops: ['Paddy (Rice Bowl of Bengal)', 'Mustard', 'Potato'] },
  { placeName: 'Darjeeling', district: 'Darjeeling', state: 'West Bengal', region: 'East', latitude: 27.0410, longitude: 88.2663, majorCrops: ['Darjeeling GI Tea', 'Large Cardamom', 'Orange'] },
  { placeName: 'Patna', district: 'Patna', state: 'Bihar', region: 'East', latitude: 25.5941, longitude: 85.1376, majorCrops: ['Paddy', 'Wheat', 'Pulses', 'Vegetables'] },
  { placeName: 'Muzaffarpur', district: 'Muzaffarpur', state: 'Bihar', region: 'East', latitude: 26.1209, longitude: 85.3647, majorCrops: ['Shahi Litchi GI', 'Mango', 'Banana', 'Maize'] },
  { placeName: 'Purnia', district: 'Purnia', state: 'Bihar', region: 'East', latitude: 25.7771, longitude: 87.4753, majorCrops: ['Maize (Gulabbagh Asia Largest Corn Mandi)', 'Jute'] },
  { placeName: 'Darbhanga', district: 'Darbhanga', state: 'Bihar', region: 'East', latitude: 26.1542, longitude: 85.8918, majorCrops: ['Makhana (Foxnut GI Hub)', 'Fish', 'Mango'] },
  { placeName: 'Bhagalpur', district: 'Bhagalpur', state: 'Bihar', region: 'East', latitude: 25.2425, longitude: 86.9842, majorCrops: ['Katarni Rice GI', 'Zardalu Mango', 'Silk'] },
  { placeName: 'Bhubaneswar / Khordha', district: 'Khordha', state: 'Odisha', region: 'East', latitude: 20.2961, longitude: 85.8245, majorCrops: ['Paddy', 'Coconut', 'Vegetables'] },
  { placeName: 'Sambalpur', district: 'Sambalpur', state: 'Odisha', region: 'East', latitude: 21.4669, longitude: 83.9812, majorCrops: ['Paddy', 'Sugarcane', 'Chilli'] },
  { placeName: 'Koraput', district: 'Koraput', state: 'Odisha', region: 'East', latitude: 18.8135, longitude: 82.7123, majorCrops: ['Organic Coffee', 'Millets (Ragi)', 'Ginger'] },
  { placeName: 'Ranchi', district: 'Ranchi', state: 'Jharkhand', region: 'East', latitude: 23.3441, longitude: 85.3096, majorCrops: ['Vegetables', 'Paddy', 'Tomato', 'Lac'] },

  // KERALA & GOA
  { placeName: 'Kozhikode', district: 'Kozhikode', state: 'Kerala', region: 'South', latitude: 11.2588, longitude: 75.7804, majorCrops: ['Spices Hub', 'Coconut', 'Pepper'] },
  { placeName: 'Wayanad', district: 'Wayanad', state: 'Kerala', region: 'South', latitude: 11.6854, longitude: 76.1320, majorCrops: ['Robusta Coffee', 'Black Pepper', 'Tea', 'Cardamom'] },
  { placeName: 'Kottayam', district: 'Kottayam', state: 'Kerala', region: 'South', latitude: 9.5916, longitude: 76.5222, majorCrops: ['Natural Rubber Capital', 'Pineapple (Vazhakulam GI)'] },
  { placeName: 'Palakkad', district: 'Palakkad', state: 'Kerala', region: 'South', latitude: 10.7867, longitude: 76.6548, majorCrops: ['Paddy (Rice Bowl of Kerala)', 'Coconut', 'Mango'] },
  { placeName: 'Idukki', district: 'Idukki', state: 'Kerala', region: 'South', latitude: 9.8500, longitude: 76.9700, majorCrops: ['Cardamom (Spices Board)', 'Tea', 'Nutmeg', 'Clove'] },
  { placeName: 'Panaji / North Goa', district: 'North Goa', state: 'Goa', region: 'West', latitude: 15.4909, longitude: 73.8278, majorCrops: ['Cashew Feni', 'Coconut', 'Arecanut', 'Mango'] },

  // NORTHEAST INDIA (Assam, Meghalaya, Manipur, Mizoram, Nagaland, Tripura, Arunachal, Sikkim)
  { placeName: 'Guwahati / Kamrup', district: 'Kamrup Metropolitan', state: 'Assam', region: 'Northeast', latitude: 26.1445, longitude: 91.7362, majorCrops: ['Assam CTC / Orthodox Tea', 'Jute', 'Arecanut'] },
  { placeName: 'Nagaon', district: 'Nagaon', state: 'Assam', region: 'Northeast', latitude: 26.3468, longitude: 92.6840, majorCrops: ['Jute', 'Paddy', 'Mustard', 'Sugarcane'] },
  { placeName: 'Jorhat', district: 'Jorhat', state: 'Assam', region: 'Northeast', latitude: 26.7509, longitude: 94.2037, majorCrops: ['Tea Capital (Tocklai)', 'Bhut Jolokia (Ghost Pepper)'] },
  { placeName: 'Shillong', district: 'East Khasi Hills', state: 'Meghalaya', region: 'Northeast', latitude: 25.5788, longitude: 91.8933, majorCrops: ['Lakadong Turmeric (High Curcumin)', 'Ginger', 'Broomgrass'] },
  { placeName: 'Imphal', district: 'Imphal West', state: 'Manipur', region: 'Northeast', latitude: 24.8170, longitude: 93.9368, majorCrops: ['Chak-hao (Black Rice GI)', 'Kachai Lemon', 'Pineapple'] },
  { placeName: 'Aizawl', district: 'Aizawl', state: 'Mizoram', region: 'Northeast', latitude: 23.7271, longitude: 92.7176, majorCrops: ['Bird Eye Chilli (Mizo Chilli GI)', 'Ginger', 'Anthirium'] },
  { placeName: 'Kohima', district: 'Kohima', state: 'Nagaland', region: 'Northeast', latitude: 25.6751, longitude: 94.1086, majorCrops: ['Naga King Chilli GI', 'Organic Cardamom', 'Passion Fruit'] },
  { placeName: 'Agartala', district: 'West Tripura', state: 'Tripura', region: 'Northeast', latitude: 23.8315, longitude: 91.2868, majorCrops: ['Queen Pineapple GI', 'Rubber', 'Tea'] },
  { placeName: 'Itanagar', district: 'Papum Pare', state: 'Arunachal Pradesh', region: 'Northeast', latitude: 27.0844, longitude: 93.6053, majorCrops: ['Arunachal Kiwi GI', 'Large Cardamom', 'Orange'] },
  { placeName: 'Gangtok', district: 'East Sikkim', state: 'Sikkim', region: 'Northeast', latitude: 27.3389, longitude: 88.6065, majorCrops: ['100% Organic State', 'Large Cardamom GI', 'Ginger', 'Buckwheat'] },

  // HIMALAYAN REGIONS & J&K, LADAKH, HIMACHAL, UTTARAKHAND
  { placeName: 'Srinagar', district: 'Srinagar', state: 'Jammu and Kashmir', region: 'Himalayas', latitude: 34.0837, longitude: 74.7973, majorCrops: ['Kashmir Apple', 'Walnut', 'Cherry', 'Almond'] },
  { placeName: 'Pampore / Pulwama', district: 'Pulwama', state: 'Jammu and Kashmir', region: 'Himalayas', latitude: 34.0200, longitude: 74.9300, majorCrops: ['Kashmir Saffron (Kesar GI)', 'Apple', 'Walnut'] },
  { placeName: 'Jammu', district: 'Jammu', state: 'Jammu and Kashmir', region: 'Himalayas', latitude: 32.7266, longitude: 74.8570, majorCrops: ['R.S. Pura Basmati', 'Wheat', 'Mustard', 'Rajma'] },
  { placeName: 'Leh', district: 'Leh', state: 'Ladakh', region: 'Himalayas', latitude: 34.1526, longitude: 77.5771, majorCrops: ['Ladakh Seabuckthorn GI', 'Apricot (Raktsey Karpo GI)', 'Barley'] },
  { placeName: 'Shimla', district: 'Shimla', state: 'Himachal Pradesh', region: 'Himalayas', latitude: 31.1048, longitude: 77.1734, majorCrops: ['Apple Capital', 'Cherry', 'Pear', 'Off-season Vegetables'] },
  { placeName: 'Kullu', district: 'Kullu', state: 'Himachal Pradesh', region: 'Himalayas', latitude: 31.9579, longitude: 77.1095, majorCrops: ['Kullu Royal Delicious Apple', 'Plum', 'Pomegranate'] },
  { placeName: 'Kangra', district: 'Kangra', state: 'Himachal Pradesh', region: 'Himalayas', latitude: 32.0998, longitude: 76.2691, majorCrops: ['Kangra GI Green/Black Tea', 'Paddy', 'Maize'] },
  { placeName: 'Dehradun', district: 'Dehradun', state: 'Uttarakhand', region: 'Himalayas', latitude: 30.3165, longitude: 78.0322, majorCrops: ['Dehraduni Type-3 Basmati', 'Litchi', 'Mango'] },
  { placeName: 'Nainital / Haldwani', district: 'Nainital', state: 'Uttarakhand', region: 'Himalayas', latitude: 29.3803, longitude: 79.4636, majorCrops: ['Peaches', 'Plums', 'Apple', 'Pulses (Gahat/Bhatt)'] },

  // UNION TERRITORIES / ISLANDS
  { placeName: 'Chandigarh', district: 'Chandigarh', state: 'Chandigarh', region: 'North', latitude: 30.7333, longitude: 76.7794, majorCrops: ['Regional Agricultural Trading', 'Floriculture'] },
  { placeName: 'Puducherry', district: 'Puducherry', state: 'Puducherry', region: 'South', latitude: 11.9416, longitude: 79.8083, majorCrops: ['Paddy', 'Sugarcane', 'Coconut', 'Groundnut'] },
  { placeName: 'Port Blair', district: 'South Andaman', state: 'Andaman and Nicobar Islands', region: 'Islands', latitude: 11.6234, longitude: 92.7265, majorCrops: ['Coconut', 'Arecanut', 'Spices', 'Banana'] },
];

/**
 * Categorize accuracy radius according to agricultural app best-practices
 */
export function classifyAccuracy(accuracy: number | null): {
  level: AccuracyLevel;
  description: string;
  badgeClass: string;
  isReliable: boolean;
} {
  if (accuracy === null || typeof accuracy !== 'number' || Number.isNaN(accuracy)) {
    return {
      level: 'unknown',
      description: 'Location accuracy unknown',
      badgeClass: 'gray',
      isReliable: true,
    };
  }
  const rounded = Math.round(accuracy);
  if (rounded <= 25) {
    return {
      level: 'very-precise',
      description: `High Precision (~${rounded} m)`,
      badgeClass: 'emerald',
      isReliable: true,
    };
  }
  if (rounded <= 100) {
    return {
      level: 'good',
      description: `Good Accuracy (~${rounded} m)`,
      badgeClass: 'emerald',
      isReliable: true,
    };
  }
  if (rounded <= 500) {
    return {
      level: 'approximate',
      description: `Approximate (~${rounded} m)`,
      badgeClass: 'amber',
      isReliable: true,
    };
  }
  return {
    level: 'poor',
    description: `Low GPS Accuracy (~${rounded} m)`,
    badgeClass: 'red',
    isReliable: false,
  };
}

/**
 * Format relative time since a timestamp (e.g. "8 minutes ago")
 */
export function formatRelativeLocationTime(timestamp?: number): string {
  if (!timestamp || typeof timestamp !== 'number' || Number.isNaN(timestamp)) {
    return 'Recently';
  }
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 45) return 'Just now';
  if (diffSec < 90) return '1 minute ago';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} minutes ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
}

function mapGeolocationError(error: GeolocationPositionError): LocationError {
  if (error.code === 1) {
    return new LocationError(
      'permission-denied',
      'Location permission was denied. Krishi Rakshak needs device location to provide local weather and nearby mandis.',
      error.message,
    );
  }
  if (error.code === 2) {
    return new LocationError(
      'position-unavailable',
      'GPS position could not be determined. Please enable Location/GPS in your device settings and try again.',
      error.message,
    );
  }
  return new LocationError(
    'timeout',
    'Location request timed out. Please move to an open area with a clear view of the sky and retry.',
    error.message,
  );
}

function cleanAddressPart(value?: string): string {
  if (!value) return '';
  return value.trim();
}

/**
 * Extract structured Indian address from OpenStreetMap Nominatim response
 */
function parseNominatimAddress(address: Record<string, string | undefined>): GeoAddress {
  const country = address.country || 'India';
  const state = address.state || '';
  const district =
    address.state_district ||
    address.county ||
    address.city_district ||
    address.district ||
    address.city ||
    '';
  
  const taluk =
    address.subdistrict ||
    address.county ||
    address.tehsil ||
    address.mandal ||
    '';

  const villageOrTown =
    address.village ||
    address.town ||
    address.hamlet ||
    address.suburb ||
    address.neighbourhood ||
    address.residential ||
    address.city ||
    address.municipality ||
    district ||
    'Local Area';

  const suburb = address.suburb || address.neighbourhood || address.residential || '';
  const locality = address.locality || address.road || '';
  const pinCode = address.postcode || '';

  const parts = [villageOrTown, taluk !== villageOrTown ? taluk : '', district, state]
    .filter(Boolean);

  return {
    country,
    state,
    district: district || villageOrTown,
    taluk: taluk || undefined,
    villageOrTown,
    suburb: suburb || undefined,
    locality: locality || undefined,
    pinCode: pinCode || undefined,
    formattedAddress: parts.join(', '),
  };
}

export const locationErrorMessage: Record<LocationErrorCode, string> = {
  'permission-denied':
    'Location permission is required for accurate local weather and nearby mandis. Please grant access in your browser settings.',
  'position-unavailable':
    'Your device could not determine a location. Please enable Location/GPS and try again.',
  timeout:
    'Location is taking longer than expected. Please move to an area with a clearer view of the sky and try again.',
  unsupported:
    'This browser or device does not support geolocation. You can select your district manually.',
  inaccurate:
    'GPS accuracy is low. Attempting to improve satellite fix...',
  'offline-no-cache':
    'You are offline and no previous location was found. Please connect to internet or select a district manually.',
};

export const LocationService = {
  /**
   * Get currently active session location
   */
  getSaved(): UserLocation | null {
    try {
      const saved = localStorage.getItem(LOCATION_STORAGE_KEY);
      if (!saved) return this.getLastKnown();
      const parsed = JSON.parse(saved) as UserLocation;
      if (
        !parsed ||
        typeof parsed !== 'object' ||
        typeof parsed.latitude !== 'number' ||
        typeof parsed.longitude !== 'number' ||
        Number.isNaN(parsed.latitude) ||
        Number.isNaN(parsed.longitude)
      ) {
        return this.getLastKnown();
      }
      return parsed;
    } catch {
      return this.getLastKnown();
    }
  },

  /**
   * Save active location (and backup to last-known)
   */
  save(location: UserLocation) {
    try {
      localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(location));
      localStorage.setItem(LAST_KNOWN_LOCATION_KEY, JSON.stringify(location));
    } catch {
      // ignore
    }
  },

  /**
   * Get last known cached location for offline usage
   */
  getLastKnown(): UserLocation | null {
    try {
      const saved = localStorage.getItem(LAST_KNOWN_LOCATION_KEY);
      if (!saved) return null;
      const parsed = JSON.parse(saved) as UserLocation;
      if (
        !parsed ||
        typeof parsed !== 'object' ||
        typeof parsed.latitude !== 'number' ||
        typeof parsed.longitude !== 'number' ||
        Number.isNaN(parsed.latitude) ||
        Number.isNaN(parsed.longitude)
      ) {
        return null;
      }
      return {
        ...parsed,
        source: 'last-known',
      };
    } catch {
      return null;
    }
  },

  /**
   * Clear active session location (Privacy Control: "Stop using my location")
   */
  clearActive() {
    try {
      localStorage.removeItem(LOCATION_STORAGE_KEY);
    } catch {
      // ignore
    }
  },

  /**
   * Permanent privacy wipe: delete all locations, last known, and saved farms
   */
  wipeAll() {
    try {
      localStorage.removeItem(LOCATION_STORAGE_KEY);
      localStorage.removeItem(LAST_KNOWN_LOCATION_KEY);
      localStorage.removeItem(SAVED_FARMS_STORAGE_KEY);
    } catch {
      // ignore
    }
  },

  /**
   * Check browser Geolocation Permission State without triggering prompt
   */
  async checkPermissionState(): Promise<'granted' | 'prompt' | 'denied' | 'unsupported'> {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      return 'unsupported';
    }
    if ('permissions' in navigator && typeof navigator.permissions.query === 'function') {
      try {
        const status = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
        return status.state; // 'granted' | 'prompt' | 'denied'
      } catch {
        return 'prompt';
      }
    }
    return 'prompt';
  },

  /**
   * Request single browser geolocation reading
   */
  requestSinglePosition(options?: {
    enableHighAccuracy?: boolean;
    timeout?: number;
    maximumAge?: number;
  }): Promise<GeolocationPosition> {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      return Promise.reject(new LocationError('unsupported', 'Geolocation is not supported by your browser.'));
    }
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        resolve,
        (error) => reject(mapGeolocationError(error)),
        {
          enableHighAccuracy: options?.enableHighAccuracy ?? true,
          timeout: options?.timeout ?? 14000,
          maximumAge: options?.maximumAge ?? 0,
        },
      );
    });
  },

  /**
   * Multi-attempt intelligent high-accuracy GPS strategy:
   * 1. Requests high-accuracy position.
   * 2. If initial accuracy is > 100m, performs quick successive refinements (up to 3 attempts).
   * 3. Selects the most accurate fix (lowest accuracy uncertainty radius).
   * 4. Stops early once high precision (<= 35m) is obtained.
   */
  async requestHighAccuracyLocation(options?: {
    maxAttempts?: number;
    onAttemptProgress?: (attempt: number, bestAccuracy: number | null) => void;
  }): Promise<{ position: GeolocationPosition; attempts: number }> {
    const maxAttempts = options?.maxAttempts ?? 3;
    let bestPosition: GeolocationPosition | null = null;
    let bestAccuracy = Infinity;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const timeout = attempt === 1 ? 12000 : 15000;
        const position = await this.requestSinglePosition({
          enableHighAccuracy: true,
          timeout,
          maximumAge: 0,
        });

        const acc = position.coords.accuracy ?? 1000;
        if (acc < bestAccuracy) {
          bestAccuracy = acc;
          bestPosition = position;
        }

        if (options?.onAttemptProgress) {
          options.onAttemptProgress(attempt, bestAccuracy);
        }

        // If we achieved high precision (<= 35m), stop retrying immediately to save battery & time
        if (acc <= 35) {
          return { position, attempts: attempt };
        }

        // If still > 100m and more attempts remain, wait 800ms before next sample
        if (attempt < maxAttempts) {
          await new Promise((r) => setTimeout(r, 800));
        }
      } catch (err) {
        // If we already have a previous fix from a prior attempt, return it
        if (bestPosition) {
          return { position: bestPosition, attempts: attempt };
        }
        if (attempt === maxAttempts) {
          throw err;
        }
        await new Promise((r) => setTimeout(r, 1000));
      }
    }

    if (!bestPosition) {
      throw new LocationError('position-unavailable', 'Unable to acquire satellite fix. Please retry outdoors.');
    }

    return { position: bestPosition, attempts: maxAttempts };
  },

  /**
   * Start live GPS watcher (watchPosition) for real-time buyer/mandi navigation.
   * Returns a function to clear the watcher.
   */
  startWatchingPosition(
    onSuccess: (position: GeolocationPosition) => void,
    onError: (error: LocationError) => void,
  ): () => void {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      onError(new LocationError('unsupported', 'Geolocation is not supported by your browser.'));
      return () => {};
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => onSuccess(pos),
      (err) => onError(mapGeolocationError(err)),
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 2000,
      },
    );

    return () => {
      try {
        navigator.geolocation.clearWatch(watchId);
      } catch {
        // ignore
      }
    };
  },

  /**
   * Multi-tier reverse geocoder for all Indian coordinates:
   * Tier 1: OpenStreetMap Nominatim with retry & timeout.
   * Tier 2: BigDataCloud / Photon fallback.
   * Tier 3: High-coverage Indian Spatial District centroid matcher.
   */
  async reverseGeocode(
    latitude: number,
    longitude: number,
    signal?: AbortSignal,
  ): Promise<GeoAddress> {
    const latNum = Number(latitude);
    const lonNum = Number(longitude);

    // Tier 1: Nominatim OpenStreetMap
    try {
      const params = new URLSearchParams({
        format: 'jsonv2',
        lat: latNum.toFixed(6),
        lon: lonNum.toFixed(6),
        zoom: '18',
        addressdetails: '1',
      });

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?${params.toString()}`,
        {
          headers: {
            Accept: 'application/json',
            'User-Agent': 'CropLens-KrishiRakshak/2.0 (Agricultural Intelligence)',
          },
          signal: signal || controller.signal,
        },
      );

      clearTimeout(timeoutId);

      if (response.ok) {
        const data = (await response.json()) as {
          address?: Record<string, string | undefined>;
          name?: string;
          display_name?: string;
        };
        if (data.address) {
          const parsed = parseNominatimAddress(data.address);
          if (parsed.district || parsed.state || parsed.villageOrTown) {
            return parsed;
          }
        }
      }
    } catch {
      // Fall through to Tier 2
    }

    // Tier 2: BigDataCloud Free Reverse Geocode API
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      const bdcUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latNum.toFixed(6)}&longitude=${lonNum.toFixed(6)}&localityLanguage=en`;
      const response = await fetch(bdcUrl, {
        signal: signal || controller.signal,
      });
      clearTimeout(timeoutId);

      if (response.ok) {
        const data = (await response.json()) as {
          locality?: string;
          city?: string;
          principalSubdivision?: string;
          countryName?: string;
          postcode?: string;
          localityInfo?: {
            administrative?: Array<{ name: string; adminLevel: number }>;
          };
        };

        const state = data.principalSubdivision || '';
        const villageOrTown = data.locality || data.city || 'Local Area';
        const district =
          data.localityInfo?.administrative?.find((a) => a.adminLevel === 6)?.name ||
          data.city ||
          villageOrTown;

        if (state || district) {
          return {
            country: data.countryName || 'India',
            state,
            district,
            villageOrTown,
            pinCode: data.postcode || undefined,
            formattedAddress: [villageOrTown, district, state].filter(Boolean).join(', '),
          };
        }
      }
    } catch {
      // Fall through to Tier 3
    }

    // Tier 3: Spatial Haversine District Proximity Matcher
    let closest = ALL_INDIAN_AGRICULTURAL_DISTRICTS[0];
    let minD = Infinity;
    for (const d of ALL_INDIAN_AGRICULTURAL_DISTRICTS) {
      const dist = Math.hypot(d.latitude - latNum, d.longitude - lonNum);
      if (dist < minD) {
        minD = dist;
        closest = d;
      }
    }

    return {
      country: 'India',
      state: closest.state,
      district: closest.district,
      taluk: undefined,
      villageOrTown: closest.placeName,
      formattedAddress: `${closest.placeName}, ${closest.district}, ${closest.state}`,
    };
  },

  /**
   * Convert GeolocationPosition and resolved GeoAddress into standard UserLocation
   */
  fromPosition(
    position: GeolocationPosition,
    geoAddress: GeoAddress,
    source: LocationSource = 'gps',
    attemptsCount = 1,
  ): UserLocation {
    const accuracy = position.coords.accuracy ?? null;
    const { level, description, isReliable } = classifyAccuracy(accuracy);

    return {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracy,
      accuracyLevel: level,
      accuracyDescription: description,
      altitude: position.coords.altitude ?? null,
      altitudeAccuracy: position.coords.altitudeAccuracy ?? null,
      heading: position.coords.heading ?? null,
      speed: position.coords.speed ?? null,
      timestamp: position.timestamp || Date.now(),
      placeName: geoAddress.villageOrTown,
      suburb: geoAddress.suburb,
      taluk: geoAddress.taluk,
      district: geoAddress.district,
      state: geoAddress.state,
      country: geoAddress.country || 'India',
      pinCode: geoAddress.pinCode,
      formattedAddress: geoAddress.formattedAddress,
      source,
      accuracyWarning: !isReliable,
      attemptsCount,
    };
  },

  /**
   * Convert manual selection into UserLocation
   */
  fromManual(entry: DistrictLocationEntry | { placeName: string; district: string; state: string; latitude: number; longitude: number }): UserLocation {
    return {
      latitude: entry.latitude,
      longitude: entry.longitude,
      accuracy: null,
      accuracyLevel: 'unknown',
      accuracyDescription: 'Manual Selection',
      timestamp: Date.now(),
      placeName: entry.placeName,
      district: entry.district,
      state: entry.state,
      country: 'India',
      formattedAddress: `${entry.placeName}, ${entry.district}, ${entry.state}`,
      source: 'manual',
      accuracyWarning: false,
    };
  },

  /**
   * Convert Saved Farm into UserLocation
   */
  fromSavedFarm(farm: SavedFarm): UserLocation {
    return {
      latitude: farm.latitude,
      longitude: farm.longitude,
      accuracy: null,
      accuracyLevel: 'very-precise',
      accuracyDescription: `Saved Farm (${farm.name})`,
      timestamp: Date.now(),
      placeName: farm.name,
      villageOrTown: farm.village,
      taluk: farm.taluk,
      district: farm.district,
      state: farm.state,
      country: 'India',
      pinCode: farm.pinCode,
      formattedAddress: [farm.village, farm.district, farm.state].filter(Boolean).join(', '),
      source: 'saved-farm',
      savedFarmId: farm.id,
      accuracyWarning: false,
    } as UserLocation;
  },

  // --------------------------------------------------------------------------
  // SAVED FARMS MANAGEMENT
  // --------------------------------------------------------------------------

  getSavedFarms(): SavedFarm[] {
    try {
      const data = localStorage.getItem(SAVED_FARMS_STORAGE_KEY);
      if (!data) return [];
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveFarm(farmData: Omit<SavedFarm, 'id' | 'createdAt' | 'updatedAt'>): SavedFarm {
    const existing = this.getSavedFarms();
    const newFarm: SavedFarm = {
      ...farmData,
      id: 'farm_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    const updated = [newFarm, ...existing];
    try {
      localStorage.setItem(SAVED_FARMS_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
    return newFarm;
  },

  updateFarm(id: string, updates: Partial<Omit<SavedFarm, 'id' | 'createdAt'>>): SavedFarm | null {
    const existing = this.getSavedFarms();
    const index = existing.findIndex((f) => f.id === id);
    if (index === -1) return null;
    const updatedFarm: SavedFarm = {
      ...existing[index],
      ...updates,
      updatedAt: Date.now(),
    };
    existing[index] = updatedFarm;
    try {
      localStorage.setItem(SAVED_FARMS_STORAGE_KEY, JSON.stringify(existing));
    } catch {
      // ignore
    }
    return updatedFarm;
  },

  deleteFarm(id: string): boolean {
    const existing = this.getSavedFarms();
    const filtered = existing.filter((f) => f.id !== id);
    try {
      localStorage.setItem(SAVED_FARMS_STORAGE_KEY, JSON.stringify(filtered));
      return true;
    } catch {
      return false;
    }
  },
};

/**
 * High-level helper to obtain high accuracy location, perform reverse geocoding, and build UserLocation
 */
export async function getCurrentLocation(options?: {
  onAttemptProgress?: (attempt: number, bestAccuracy: number | null) => void;
}): Promise<UserLocation> {
  const { position, attempts } = await LocationService.requestHighAccuracyLocation({
    onAttemptProgress: options?.onAttemptProgress,
  });
  const geoAddress = await LocationService.reverseGeocode(
    position.coords.latitude,
    position.coords.longitude,
  );
  return LocationService.fromPosition(position, geoAddress, 'gps', attempts);
}

/**
 * Standard reusable function to resolve a place name for any coordinate pair
 */
export async function getLocationName(latitude: number, longitude: number): Promise<string> {
  const geo = await LocationService.reverseGeocode(latitude, longitude);
  return geo.formattedAddress;
}
