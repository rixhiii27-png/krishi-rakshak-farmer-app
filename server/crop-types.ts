/**
 * KRISHI RAKSHAK CROP KNOWLEDGE ENGINE
 * Normalized Types & Schema Definitions
 * Supporting 25,000+ verified plant and crop records
 *
 * Conforms to Kew POWO, FAO EcoCrop, CGIAR Crop Ontology & ICAR taxonomies.
 */

export type TaxonomicRank =
  | 'KINGDOM'
  | 'DIVISION'
  | 'CLASS'
  | 'ORDER'
  | 'FAMILY'
  | 'GENUS'
  | 'SPECIES'
  | 'SUBSPECIES'
  | 'VARIETY'
  | 'CULTIVAR'
  | 'HYBRID'
  | 'LANDRACE';

export type TaxonomicStatus =
  | 'ACCEPTED'
  | 'SYNONYM'
  | 'UNRESOLVED'
  | 'HYBRID'
  | 'CULTIVAR'
  | 'VARIETY';

export type CropStatus =
  | 'CROP'
  | 'FOOD_PLANT'
  | 'HORTICULTURAL'
  | 'FODDER'
  | 'FIBRE'
  | 'OILSEED'
  | 'SPICE'
  | 'PLANTATION'
  | 'MEDICINAL_DOCUMENTED_USE'
  | 'ORNAMENTAL'
  | 'FORESTRY'
  | 'MULTIPURPOSE'
  | 'BOTANICAL_WILD'
  | 'NOT_CLASSIFIED';

export type DataQualityState =
  | 'VERIFIED'
  | 'SOURCE_BACKED'
  | 'PARTIALLY_VERIFIED'
  | 'UNAVAILABLE';

export interface SourceAttribution {
  sourceId: string;
  sourceName: string; // e.g., "Kew Plants of the World Online (POWO)", "FAO EcoCrop", "ICAR HandBook"
  sourceUrl?: string;
  sourceVersion?: string;
  sourceType: 'taxonomic' | 'agronomic' | 'institutional' | 'pharmacopoeial';
  license: string; // e.g., "CC-BY 4.0", "Open Access", "Public Botanical Reference"
  lastVerified: string;
  citation?: string;
}

export interface DiseaseRecord {
  name: string;
  scientificPathogen?: string;
  category: 'fungal' | 'bacterial' | 'viral' | 'pest' | 'environmental' | 'nutrient_deficiency' | 'nematode' | 'other';
  symptoms: string[];
  prevention: string[];
  treatmentGuidance: string[];
  chemicalTreatments?: string[];
  organicTreatments?: string[];
  favorableConditions?: string;
  severity: 'mild' | 'moderate' | 'severe';
  source?: string;
}

export interface PestRecord {
  name: string;
  scientificName?: string;
  type: 'insect' | 'mite' | 'nematode' | 'rodent' | 'bird' | 'weed' | 'other';
  damageSymptoms: string[];
  management: string[];
  bioControl?: string[];
  chemicalControl?: string[];
}

export interface ConfusablePlant {
  name: string;
  scientificName?: string;
  distinction: string;
  toxicityWarning?: string;
}

export interface RegionalAgriculturalInfo {
  region: string; // e.g., "Indo-Gangetic Plain", "Deccan Plateau", "Southern Peninsular"
  country?: string;
  states?: string[];
  growingSeason?: string;
  recommendedVarieties?: string[];
  sowingWindow?: string;
  harvestWindow?: string;
  averageYield?: string;
  localNotes?: string;
  source?: string;
}

export interface CropDetailedRecord {
  id: string; // Unique canonical ID (e.g., "plant_solanum_lycopersicum")
  scientificName: string; // Binomial or trinomial name
  acceptedScientificName: string; // If synonym, points to accepted name
  acceptedPlantId?: string; // Target ID if this record is a synonym
  taxonomicRank: TaxonomicRank;
  taxonomicStatus: TaxonomicStatus;
  kingdom: string;
  division?: string;
  order?: string;
  family: string;
  genus: string;
  species: string;
  subspecies?: string;
  variety?: string;
  cultivarName?: string;
  
  // Agricultural Classification
  cropStatus: CropStatus;
  category: string; // e.g., "Vegetables", "Cereals & Millets", "Pulses & Legumes", "Fruits", "Oilseeds", "Spices", "Medicinal"
  subCategory?: string; // e.g., "Solanaceous Vegetable", "Major Millet", "Pome Fruit"
  commonName: string; // Primary English / universal common name
  commonNamesList: string[]; // English and global common names
  synonyms: string[]; // Botanical synonyms
  
  // Multilingual Names (22 Indian Scheduled Languages + English)
  localNames: Record<string, string>; // { hi: "टमाटर (Tamatar)", te: "టమాటో (Tomato)", ... }
  languageDescriptions?: Record<string, {
    commonName?: string;
    description?: string;
    cultivationTip?: string;
  }>;

  // Botanical Characteristics
  growthHabit?: string; // "Herbaceous annual", "Woody shrub", "Climbing perennial"
  lifeCycle?: 'Annual' | 'Biennial' | 'Perennial';
  cropType?: 'Kharif' | 'Rabi' | 'Zaid / Summer' | 'Perennial' | 'All-season';
  nativeDistribution?: string;
  currentDistribution?: string[];
  description?: string;
  botanicalDescription?: {
    leaves?: string;
    flowers?: string;
    fruits?: string;
    roots?: string;
  };
  
  // Agronomic & Cultivation Parameters (only populated if source-backed)
  hasAgronomicData: boolean;
  climate?: string;
  temperatureRange?: string; // e.g., "18°C - 32°C"
  optimalTemperature?: string;
  soilRequirements?: string;
  preferredPh?: string; // e.g., "6.0 - 7.0"
  waterRequirements?: string;
  annualRainfall?: string; // e.g., "600 - 1200 mm"
  sunlightRequirements?: string;
  
  // Planting & Field Management
  sowingInformation?: string;
  plantingSeason?: string;
  spacing?: string; // e.g., "60 cm x 45 cm"
  seedRate?: string; // e.g., "100 - 150 g/ha (transplanted)"
  growthDuration?: string; // e.g., "90 - 120 days"
  nutrientRequirements?: string; // e.g., "100:50:50 kg NPK/ha"
  irrigationConsiderations?: string;
  harvestingInformation?: string;
  storageInformation?: string;
  
  // Plant Protection
  commonDiseases: DiseaseRecord[];
  commonPests: (string | PestRecord)[];
  integratedPestManagement?: string[];
  confusablePlants?: ConfusablePlant[];
  toxicityWarning?: string;
  
  // Uses & Economic Importance
  uses: string[]; // e.g., ["Human food", "Culinary processing", "Nutraceutical"]
  edibleParts?: string[];
  economicImportance?: string;
  
  // Location / Regional Variations
  regionalInfo?: RegionalAgriculturalInfo[];
  farmerTips?: string[];
  
  // Media & Visual
  iconType?: 'fruit' | 'grain' | 'vegetable' | 'sprout' | 'tree' | 'flower' | 'leaf' | 'pulse';
  imageUrls?: string[];
  imageAttribution?: string;
  
  // Data Provenance & Verification
  dataQuality: DataQualityState;
  sources: SourceAttribution[];
  lastVerified: string;
  version: string;
}

export interface SearchMatchSummary {
  id: string;
  scientificName: string;
  commonName: string;
  family: string;
  genus: string;
  category: string;
  subCategory?: string;
  cropStatus: CropStatus;
  taxonomicStatus: TaxonomicStatus;
  acceptedScientificName?: string;
  matchType: 'exact_scientific' | 'exact_common' | 'exact_regional' | 'synonym' | 'prefix' | 'fuzzy' | 'category';
  matchScore: number;
  highlightedName?: string;
  matchedAlias?: string;
  localNameInRequestedLanguage?: string;
  iconType?: string;
  hasAgronomicData: boolean;
  dataQuality: DataQualityState;
}

export interface CropSearchQuery {
  q: string;
  category?: string;
  cropStatus?: string;
  language?: string;
  limit?: number;
  offset?: number;
  onlyWithAgronomicData?: boolean;
}

export interface CropSearchResponse {
  query: string;
  total: number;
  limit: number;
  offset: number;
  executionTimeMs: number;
  results: SearchMatchSummary[];
  appliedFilters: {
    category?: string;
    cropStatus?: string;
    language?: string;
  };
  didYouMean?: string;
}

export interface CropCategorySummary {
  category: string;
  count: number;
  iconType: string;
  description: string;
}

export interface CropKnowledgeEngineStats {
  engineVersion: string;
  totalRecords: number;
  totalVerifiedRecords: number;
  totalAgriculturalCrops: number;
  totalFoodAndHorticulturalPlants: number;
  totalBotanicalSpecies: number;
  totalSynonyms: number;
  totalMultilingualAliases: number;
  totalFamilies: number;
  totalGenera: number;
  recordsWithAgronomicData: number;
  recordsWithDiseaseProfiles: number;
  recordsWithSourceAttribution: number;
  supportedLanguagesCount: number;
  sourcesAttributed: string[];
  searchIndexStatus: 'READY' | 'INDEXING' | 'DEGRADED';
  averageQueryTimeMs: number;
  lastUpdated: string;
}
