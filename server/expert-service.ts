import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';
import { PLANT_DATABASE } from '../artifacts/croplens/src/lib/plant-database.ts';

let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    try {
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    } catch {
      return null;
    }
  }
  return aiClient;
}

// ----------------------------------------------------
// System Mode: DEMO_MODE vs REAL DATA (Production)
// Requirement 20: Real-Data Mode vs Demo Mode
// ----------------------------------------------------
let DEMO_MODE: boolean = process.env.EXPERT_DEMO_MODE === 'true';

export function getDemoMode(): boolean {
  return DEMO_MODE;
}

export function setDemoMode(enabled: boolean): boolean {
  DEMO_MODE = enabled;
  return DEMO_MODE;
}

// ----------------------------------------------------
// Type Definitions
// ----------------------------------------------------

export type ExpertAffiliationType = 'independent' | 'organization' | 'government';
export type VerificationStatus = 'pending' | 'verified' | 'rejected' | 'suspended';
export type AvailabilityStatus = 'available_now' | 'busy' | 'offline' | 'not_accepting';

// Requirement 11: Consultation State Machine (11 Strict States)
export type ConsultationStatus =
  | 'SUBMITTED'
  | 'AI_ANALYZING'
  | 'MATCHING_EXPERT'
  | 'WAITING_FOR_EXPERT'
  | 'ACCEPTED'
  | 'ACTIVE'
  | 'MORE_INFORMATION_REQUIRED'
  | 'EXPERT_RESPONDED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'FAILED';

export const VALID_STATUS_TRANSITIONS: Record<ConsultationStatus, ConsultationStatus[]> = {
  SUBMITTED: ['AI_ANALYZING', 'MATCHING_EXPERT', 'WAITING_FOR_EXPERT', 'MORE_INFORMATION_REQUIRED', 'CANCELLED', 'FAILED'],
  AI_ANALYZING: ['MATCHING_EXPERT', 'WAITING_FOR_EXPERT', 'MORE_INFORMATION_REQUIRED', 'FAILED'],
  MATCHING_EXPERT: ['WAITING_FOR_EXPERT', 'ACCEPTED', 'MORE_INFORMATION_REQUIRED', 'FAILED', 'CANCELLED'],
  WAITING_FOR_EXPERT: ['ACCEPTED', 'ACTIVE', 'MORE_INFORMATION_REQUIRED', 'EXPERT_RESPONDED', 'CANCELLED', 'FAILED'],
  ACCEPTED: ['ACTIVE', 'MORE_INFORMATION_REQUIRED', 'EXPERT_RESPONDED', 'CANCELLED'],
  ACTIVE: ['MORE_INFORMATION_REQUIRED', 'EXPERT_RESPONDED', 'COMPLETED', 'CANCELLED'],
  MORE_INFORMATION_REQUIRED: ['WAITING_FOR_EXPERT', 'ACTIVE', 'EXPERT_RESPONDED', 'CANCELLED'],
  EXPERT_RESPONDED: ['ACTIVE', 'MORE_INFORMATION_REQUIRED', 'COMPLETED', 'CANCELLED'],
  COMPLETED: [], // Terminal state: cannot silently become active
  CANCELLED: [], // Terminal state
  FAILED: ['SUBMITTED', 'CANCELLED'], // Supports retry
};

export function isValidTransition(current: ConsultationStatus, next: ConsultationStatus): boolean {
  const allowed = VALID_STATUS_TRANSITIONS[current] || [];
  return allowed.includes(next);
}

export function normalizeStatus(raw: string): ConsultationStatus {
  const upper = (raw || '').toUpperCase().trim();
  switch (upper) {
    case 'SUBMITTED':
      return 'SUBMITTED';
    case 'AI_ANALYZING':
    case 'AI_ANALYZED':
      return 'AI_ANALYZING';
    case 'MATCHING_EXPERT':
      return 'MATCHING_EXPERT';
    case 'WAITING_EXPERT':
    case 'WAITING_FOR_EXPERT':
      return 'WAITING_FOR_EXPERT';
    case 'EXPERT_ACCEPTED':
    case 'ACCEPTED':
      return 'ACCEPTED';
    case 'ACTIVE':
      return 'ACTIVE';
    case 'INFO_REQUESTED':
    case 'MORE_INFORMATION_REQUIRED':
      return 'MORE_INFORMATION_REQUIRED';
    case 'EXPERT_RESPONDED':
      return 'EXPERT_RESPONDED';
    case 'COMPLETED':
      return 'COMPLETED';
    case 'CANCELLED':
      return 'CANCELLED';
    case 'FAILED':
      return 'FAILED';
    default:
      return 'SUBMITTED';
  }
}

export interface ExpertCategory {
  id: string;
  name: string;
  nameHindi: string;
  nameKannada: string;
  icon: string;
  description: string;
  cropsCovered: string[];
}

export interface VerifiedOrganization {
  id: string;
  name: string;
  shortName: string;
  type: 'icar' | 'university' | 'kvk' | 'fpo' | 'cooperative' | 'ngo' | 'govt_dept';
  state: string;
  district: string;
  description: string;
  verifiedAt: string;
  website?: string;
  expertCount: number;
}

export interface ExpertProfile {
  id: string;
  name: string;
  avatarUrl: string;
  affiliationType: ExpertAffiliationType;
  organizationId?: string;
  organizationName?: string;
  designation: string;
  state: string;
  district: string;
  languages: string[];
  specialization: string; // e.g. "Plant Pathologist", "Agronomist"
  specializationCategoryId: string;
  cropsCovered: string[];
  experienceYears: number;
  education: string;
  qualifications: string[];
  certifications: string[];
  registrationNumber?: string;
  rating: number;
  reviewsCount: number;
  responseTimeHours: number;
  availabilityStatus: AvailabilityStatus;
  consultationModes: ('text' | 'voice' | 'scheduled')[];
  pricing: {
    isFree: boolean;
    textFee?: number;
    voiceFee?: number;
    scheduledFee?: number;
  };
  bio: string;
  verificationStatus: VerificationStatus;
  verificationNotes?: string;
  verifiedAt?: string;
  availableSlots?: string[];
  isDemoProfile?: boolean;
}

export interface StagedMediaItem {
  id: string;
  url: string;
  tag: 'leaf' | 'flower' | 'fruit' | 'stem' | 'full_plant' | 'pest' | 'soil' | 'affected_area';
  caption?: string;
  mimeType?: string;
}

// Requirement 3: Confidence Categories
export type AIConfidenceLevel = 'HIGH' | 'MEDIUM' | 'LOW' | 'INSUFFICIENT_DATA';

export interface AIPreAnalysisResult {
  // Requirement 4: Usability and botanical subject check
  isAgricultural: boolean;
  nonAgriculturalReason?: string;
  isImageUnclear?: boolean;
  unclearReason?: string;

  // Requirement 1: Detailed diagnostic parameters
  cropIdentified: string;
  varietyIdentified?: string;
  growthStage?: string;
  plantBotanicalName?: string;
  possibleIssue: string;
  issueType: 'disease' | 'pest' | 'deficiency' | 'environmental' | 'soil_irrigation' | 'agronomic' | 'scheme' | 'general';
  severity: 'low' | 'moderate' | 'high' | 'critical';
  confidenceLevel: AIConfidenceLevel;
  confidenceScore: number; // 0 - 100

  // Category breakdown
  diseasePossibility?: string;
  pestPossibility?: string;
  nutrientDeficiencyPossibility?: string;
  soilProblemPossibility?: string;
  waterIrrigationPossibility?: string;
  weatherPossibility?: string;
  farmingPracticeProblem?: string;

  // Requirement 3: Explicit follow-up requests for missing data
  missingInformationRequests: string[];

  recommendedCategories: string[];
  extractedSymptoms: string[];
  assistanceSummary: string;
  immediateSafetyNote: string;
  disclaimer: string;
}

export interface ConsultationMessage {
  id: string;
  sender: 'farmer' | 'expert' | 'system' | 'ai';
  senderName: string;
  text: string;
  originalText?: string; // Original expert response
  translatedText?: string; // Translated into farmer's language
  originalLanguage?: string;
  isAiSummary?: boolean; // Labeled "AI-GENERATED SUMMARY"
  isHumanOverride?: boolean; // Labeled "HUMAN EXPERT OVERRIDE"
  humanOverrideAction?: 'confirmed' | 'corrected' | 'rejected' | 'requested_info';
  voiceAudioUrl?: string;
  voiceDurationSeconds?: number;
  media?: StagedMediaItem[];
  timestamp: string;
}

export interface ConsultationFeedback {
  helpfulness: number; // 1-5
  communication: number; // 1-5
  relevance: number; // 1-5
  comment?: string;
  farmerName?: string;
  createdAt: string;
}

export interface AppointmentDetails {
  id: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "10:00 AM - 10:30 AM"
  status: 'requested' | 'confirmed' | 'rescheduled' | 'cancelled' | 'completed';
  consultationType: 'voice' | 'scheduled';
  meetingNotes?: string;
}

export interface FarmerConsultation {
  id: string;
  farmerId: string;
  farmerName: string;
  farmerPhone?: string;
  farmerLocation: {
    state: string;
    district: string;
    village?: string;
    placeName?: string;
  };
  language: string;
  cropName: string;
  problemCategory: string;
  questionText: string;
  originalQuestionText: string;
  voiceAudioUrl?: string;
  voiceDurationSeconds?: number;
  stagedImages: StagedMediaItem[];
  videoUrl?: string;
  aiPreAnalysis?: AIPreAnalysisResult;
  assignedExpertId?: string;
  assignedExpertName?: string;
  status: ConsultationStatus;
  messages: ConsultationMessage[];
  appointment?: AppointmentDetails;
  feedback?: ConsultationFeedback;
  createdAt: string;
  updatedAt: string;
}

export interface ExpertFilterParams {
  crop?: string;
  category?: string;
  state?: string;
  district?: string;
  language?: string;
  availability?: AvailabilityStatus;
  consultationType?: 'text' | 'voice' | 'scheduled';
  affiliation?: ExpertAffiliationType;
  verificationStatus?: VerificationStatus;
  searchQuery?: string;
}

export interface ConsultationFilterParams {
  farmerId?: string;
  expertId?: string;
  status?: ConsultationStatus;
  crop?: string;
}

// ----------------------------------------------------
// 15 Standard Agricultural Expert Categories (ICAR & SAU Aligned)
// ----------------------------------------------------
export const EXPERT_CATEGORIES: ExpertCategory[] = [
  {
    id: 'plant-pathologist',
    name: 'Plant Pathologist (Crop Doctor)',
    nameHindi: 'पादप रोग विशेषज्ञ (पौध रोग)',
    nameKannada: 'ಸಸ್ಯ ರೋಗಶಾಸ್ತ್ರಜ್ಞ (ಬೆಳೆ ರೋಗಗಳು)',
    icon: 'Microscope',
    description: 'Specializes in fungal, bacterial, viral crop infections, blights, wilts, and rusts.',
    cropsCovered: ['Paddy', 'Wheat', 'Tomato', 'Cotton', 'Chilli', 'Potato', 'Pomegranate', 'Banana', 'Soybean'],
  },
  {
    id: 'agronomist',
    name: 'Agronomist (Field & Crop Management)',
    nameHindi: 'कृषि विज्ञानी (सस्य वैज्ञानिक)',
    nameKannada: 'ಕೃಷಿ ವಿಜ್ಞಾನಿ (ಬೆಳೆ ನಿರ್ವಹಣೆ)',
    icon: 'Sprout',
    description: 'Field management, sowing windows, seed rates, yield enhancement, and harvest scheduling.',
    cropsCovered: ['Rice', 'Wheat', 'Maize', 'Sugarcane', 'Cotton', 'Mustard', 'Gram', 'Groundnut', 'Millets'],
  },
  {
    id: 'entomologist',
    name: 'Entomologist (Pest & Insect Specialist)',
    nameHindi: 'कीट वैज्ञानिक (कीट प्रबंधन)',
    nameKannada: 'ಕೀಟಶಾಸ್ತ್ರಜ್ಞ (ಕೀಟ ನಿರ್ವಹಣೆ)',
    icon: 'Bug',
    description: 'In-depth identification and IPM control of bollworms, borers, sucking pests, aphids, and mites.',
    cropsCovered: ['Cotton', 'Brinjal', 'Paddy', 'Sugarcane', 'Mango', 'Chilli', 'Pulses', 'Oilseeds'],
  },
  {
    id: 'horticulture-expert',
    name: 'Horticulture Specialist (Fruits & Vegetables)',
    nameHindi: 'उद्यान विशेषज्ञ (फल व सब्जी)',
    nameKannada: 'ತೋಟಗಾರಿಕಾ ತಜ್ಞ (ಹಣ್ಣು ಮತ್ತು ತರಕಾರಿ)',
    icon: 'Apple',
    description: 'High-value fruit orchards, vegetable farming, pruning, canopy management, and flowering induction.',
    cropsCovered: ['Mango', 'Banana', 'Tomato', 'Onion', 'Capsicum', 'Grapes', 'Citrus', 'Papaya', 'Ginger'],
  },
  {
    id: 'soil-scientist',
    name: 'Soil Scientist & Soil Health Expert',
    nameHindi: 'मृदा वैज्ञानिक (मिट्टी स्वास्थ्य)',
    nameKannada: 'ಮಣ್ಣು ವಿಜ್ಞಾನಿ (ಮಣ್ಣಿನ ಆರೋಗ್ಯ)',
    icon: 'Layers',
    description: 'Soil testing, soil pH correction, salinity management, organic carbon replenishment, and micronutrients.',
    cropsCovered: ['All Field Crops', 'Horticulture', 'Plantation', 'Saline Soils', 'Alkaline Soils'],
  },
  {
    id: 'crop-nutrition-expert',
    name: 'Crop Nutrition & Fertilizer Specialist',
    nameHindi: 'फसल पोषण एवं खाद विशेषज्ञ',
    nameKannada: 'ಬೆಳೆ ಪೋಷಣೆ ಮತ್ತು ರಸಗೊಬ್ಬರ ತಜ್ಞ',
    icon: 'Zap',
    description: 'NPK scheduling, foliar sprays, fertigation dosage, zinc, boron, and iron chlorosis remedies.',
    cropsCovered: ['Cotton', 'Paddy', 'Sugarcane', 'Wheat', 'Vegetables', 'Orchards'],
  },
  {
    id: 'irrigation-expert',
    name: 'Irrigation & Micro-Water Management Expert',
    nameHindi: 'सिंचाई एवं जल प्रबंधन विशेषज्ञ',
    nameKannada: 'ನೀರಾವರಿ ಮತ್ತು ಜಲ ನಿರ್ವಹಣೆ ತಜ್ಞ',
    icon: 'Droplets',
    description: 'Drip irrigation design, sprinkler systems, water-saving schedules, and critical irrigation stages.',
    cropsCovered: ['Sugarcane', 'Cotton', 'Banana', 'Vegetables', 'Maize', 'Pomegranate', 'Arecanut'],
  },
  {
    id: 'organic-farming-expert',
    name: 'Organic & Natural Farming Expert',
    nameHindi: 'जैविक एवं प्राकृतिक खेती विशेषज्ञ',
    nameKannada: 'ಸಾವಯವ ಮತ್ತು ನೈಸರ್ಗಿಕ ಕೃಷಿ ತಜ್ಞ',
    icon: 'Leaf',
    description: 'Jeevamrit, bio-pesticides, neem formulations, vermicomposting, PGS certification, and bio-fertilizers.',
    cropsCovered: ['Millets', 'Pulses', 'Spices', 'Organic Cotton', 'Vegetables', 'Basmati Rice'],
  },
  {
    id: 'weed-management-expert',
    name: 'Weed Management & Herbicide Specialist',
    nameHindi: 'खरपतवार नियंत्रण विशेषज्ञ',
    nameKannada: 'ಕಳೆ ನಿರ್ವಹಣೆ ತಜ್ಞ',
    icon: 'Scissors',
    description: 'Pre-emergence and post-emergence selective weed control, mulching, and mechanical weeders.',
    cropsCovered: ['Paddy', 'Wheat', 'Soybean', 'Sugarcane', 'Cotton', 'Maize'],
  },
  {
    id: 'protected-cultivation-expert',
    name: 'Protected Cultivation & Polyhouse Specialist',
    nameHindi: 'संरक्षित खेती एवं पॉलीहाउस विशेषज्ञ',
    nameKannada: 'ರಕ್ಷಿತ ಕೃಷಿ ಮತ್ತು ಪಾಲಿಹೌಸ್ ತಜ್ಞ',
    icon: 'Home',
    description: 'Greenhouses, shade net houses, hydroponics, off-season vegetable production, and floriculture.',
    cropsCovered: ['Capsicum', 'Dutch Rose', 'Gerbera', 'Cherry Tomato', 'Cucumber', 'Strawberry'],
  },
  {
    id: 'seed-expert',
    name: 'Seed Technology & Certification Expert',
    nameHindi: 'बीज तकनीक एवं प्रमाणीकरण विशेषज्ञ',
    nameKannada: 'ಬೀಜ ತಂತ್ರಜ್ಞಾನ ಮತ್ತು ಪ್ರಮಾಣೀಕರಣ ತಜ್ಞ',
    icon: 'Sprout',
    description: 'Varietal selection, germination percentage, seed treatment protocols, and breeder/certified seed norms.',
    cropsCovered: ['Rice', 'Wheat', 'Mustard', 'Moong', 'Groundnut', 'Hybrid Vegetables'],
  },
  {
    id: 'post-harvest-expert',
    name: 'Post-Harvest & Cold Storage Specialist',
    nameHindi: 'कटाई उपरांत एवं भंडारण विशेषज्ञ',
    nameKannada: 'ಕೊಯ್ಲೋತ್ತರ ಮತ್ತು ಶೇಖರಣಾ ತಜ್ಞ',
    icon: 'Layers',
    description: 'Grain drying, warehouse pest control, cold storage protocols, grading, and minimizing transport losses.',
    cropsCovered: ['Onion', 'Potato', 'Apple', 'Tomato', 'Grains', 'Pulses', 'Spices'],
  },
  {
    id: 'farm-machinery-expert',
    name: 'Farm Machinery & Precision Automation',
    nameHindi: 'कृषि यंत्र एवं यंत्रीकरण विशेषज्ञ',
    nameKannada: 'ಕೃಷಿ ಯಂತ್ರೋಪಕರಣ ಮತ್ತು ನಿಖರ ಯಾಂತ್ರೀಕರಣ ತಜ್ಞ',
    icon: 'Settings',
    description: 'Tractor attachments, rotavators, laser land levelers, drone sprayers, and combine harvesters.',
    cropsCovered: ['Paddy', 'Sugarcane', 'Wheat', 'Cotton', 'Soybean'],
  },
  {
    id: 'livestock-dairy-expert',
    name: 'Integrated Livestock, Dairy & Fodder Expert',
    nameHindi: 'पशुपालन, डेयरी एवं चारा विशेषज्ञ',
    nameKannada: 'ಪಶುಸಂಗೋಪನೆ, ಡೈರಿ ಮತ್ತು ಮೇವು ತಜ್ಞ',
    icon: 'Heart',
    description: 'Silage making, green fodder production, mineral mixture, disease prophylaxis, and calf management.',
    cropsCovered: ['Hybrid Napier', 'Maize Fodder', 'Berseem', 'Lucerne', 'Sorghum'],
  },
  {
    id: 'govt-schemes-expert',
    name: 'Govt Schemes, Subsidies & Insurance Advisor',
    nameHindi: 'सरकारी योजनाएं, सब्सिडी एवं बीमा सलाहकार',
    nameKannada: 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು, ಸಬ್ಸಿಡಿ ಮತ್ತು ವಿಮಾ ಸಲಹೆಗಾರ',
    icon: 'Landmark',
    description: 'PM-KISAN, PMFBY crop insurance claims, micro-irrigation subsidies, soil health card, and NABARD grants.',
    cropsCovered: ['All Agricultural & Horticultural Crops'],
  },
];

export const VERIFIED_ORGANIZATIONS: VerifiedOrganization[] = [
  {
    id: 'icar-headquarters',
    name: 'Indian Council of Agricultural Research (ICAR)',
    shortName: 'ICAR',
    type: 'icar',
    state: 'New Delhi',
    district: 'New Delhi',
    description: 'Apex body for coordinating and managing agriculture research and education in India.',
    verifiedAt: '2023-01-15',
    website: 'https://icar.org.in',
    expertCount: 42,
  },
  {
    id: 'uas-bangalore',
    name: 'University of Agricultural Sciences, Bangalore',
    shortName: 'UASB',
    type: 'university',
    state: 'Karnataka',
    district: 'Bengaluru Urban',
    description: 'Premier agricultural university established in 1964 with 6 research stations and 7 KVKs.',
    verifiedAt: '2023-02-10',
    website: 'https://uasbangalore.edu.in',
    expertCount: 28,
  },
  {
    id: 'pau-ludhiana',
    name: 'Punjab Agricultural University, Ludhiana',
    shortName: 'PAU',
    type: 'university',
    state: 'Punjab',
    district: 'Ludhiana',
    description: 'Pioneered India’s Green Revolution; renowned research center for wheat, rice, and cotton.',
    verifiedAt: '2023-01-20',
    website: 'https://pau.edu',
    expertCount: 35,
  },
  {
    id: 'tnau-coimbatore',
    name: 'Tamil Nadu Agricultural University, Coimbatore',
    shortName: 'TNAU',
    type: 'university',
    state: 'Tamil Nadu',
    district: 'Coimbatore',
    description: 'Leading South Indian university for dryland farming, precision horticulture, and pulse pathology.',
    verifiedAt: '2023-03-01',
    website: 'https://tnau.ac.in',
    expertCount: 31,
  },
  {
    id: 'kvk-mandya',
    name: 'Krishi Vigyan Kendra (KVK), V.C. Farm, Mandya',
    shortName: 'KVK Mandya',
    type: 'kvk',
    state: 'Karnataka',
    district: 'Mandya',
    description: 'ICAR-sponsored district agricultural science center focused on sugarcane, paddy, and sericulture.',
    verifiedAt: '2023-04-12',
    website: 'https://icar.org.in/kvk',
    expertCount: 12,
  },
];

// ----------------------------------------------------
// Demonstration Seed Experts (Only exposed when DEMO_MODE = true)
// Requirement 20: Real-Data Mode vs Demo Mode
// ----------------------------------------------------
export const DEMO_EXPERTS: ExpertProfile[] = [
  {
    id: 'exp-101',
    name: 'Dr. Yashwant Rao',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    affiliationType: 'organization',
    organizationId: 'icar-headquarters',
    organizationName: 'ICAR - Indian Agricultural Research Institute',
    designation: 'Principal Scientist (Plant Pathology)',
    state: 'Karnataka',
    district: 'Bengaluru Urban',
    languages: ['Kannada', 'Hindi', 'English'],
    specialization: 'Plant Pathologist (Fungal & Bacterial Diseases)',
    specializationCategoryId: 'plant-pathologist',
    cropsCovered: ['Paddy', 'Tomato', 'Chilli', 'Cotton', 'Potato', 'Sugarcane', 'Pomegranate'],
    experienceYears: 18,
    education: 'Ph.D. in Plant Pathology, ICAR-IARI New Delhi',
    qualifications: ['Ph.D. Plant Pathology', 'M.Sc. Agri Pathology', 'ICAR ARS Gold Medallist'],
    certifications: ['Certified Diagnostic Microscopist', 'National Pest Surveillance Lead'],
    registrationNumber: 'ICAR-ARS-PP-2006-081',
    rating: 4.9,
    reviewsCount: 142,
    responseTimeHours: 2,
    availabilityStatus: 'available_now',
    consultationModes: ['text', 'voice', 'scheduled'],
    pricing: {
      isFree: true,
      textFee: 0,
      voiceFee: 0,
      scheduledFee: 0,
    },
    bio: 'Specialist in fungal blights, bacterial wilts, seed-borne diseases, and bio-control formulations. Mentored over 12,000 farmers in sustainable crop protection.',
    verificationStatus: 'verified',
    verifiedAt: '2024-01-10',
    availableSlots: ['Today 04:30 PM - 05:00 PM', 'Tomorrow 10:00 AM - 10:30 AM', 'Tomorrow 02:00 PM - 02:30 PM'],
    isDemoProfile: true,
  },
  {
    id: 'exp-102',
    name: 'Dr. Sharada S. Hegde',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80',
    affiliationType: 'organization',
    organizationId: 'uas-bangalore',
    organizationName: 'University of Agricultural Sciences, Bangalore',
    designation: 'Professor & Head of Agronomy',
    state: 'Karnataka',
    district: 'Mandya',
    languages: ['Kannada', 'English', 'Hindi'],
    specialization: 'Agronomist (Field Crops & Crop Geometry)',
    specializationCategoryId: 'agronomist',
    cropsCovered: ['Rice', 'Ragi (Finger Millet)', 'Sugarcane', 'Maize', 'Groundnut', 'Red Gram'],
    experienceYears: 16,
    education: 'Ph.D. in Agronomy, UAS Dharwad',
    qualifications: ['Ph.D. Agronomy', 'M.Sc. (Agri) Sowing Physiology'],
    certifications: ['SRI Technology Master Trainer', 'Precision Nitrogen Management Assessor'],
    registrationNumber: 'UASB-FAC-AGR-2008-112',
    rating: 4.85,
    reviewsCount: 118,
    responseTimeHours: 1,
    availabilityStatus: 'available_now',
    consultationModes: ['text', 'voice', 'scheduled'],
    pricing: {
      isFree: true,
      textFee: 0,
      voiceFee: 0,
      scheduledFee: 0,
    },
    bio: 'Renowned agronomist specializing in Karnataka agro-climatic conditions, drought management, intercropping geometry, and SRI paddy cultivation. Fluent in Kannada, English, and Hindi.',
    verificationStatus: 'verified',
    verifiedAt: '2024-01-18',
    availableSlots: ['Today 05:00 PM - 05:30 PM', 'Tomorrow 11:30 AM - 12:00 PM', 'Thursday 03:00 PM - 03:30 PM'],
    isDemoProfile: true,
  },
  {
    id: 'exp-103',
    name: 'Dr. Gurpreet Singh Sandhu',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    affiliationType: 'organization',
    organizationId: 'pau-ludhiana',
    organizationName: 'Punjab Agricultural University, Ludhiana',
    designation: 'Senior Entomologist & Integrated Pest Specialist',
    state: 'Punjab',
    district: 'Ludhiana',
    languages: ['Punjabi', 'Hindi', 'English'],
    specialization: 'Entomologist (Pink Bollworm & Sucking Pests)',
    specializationCategoryId: 'entomologist',
    cropsCovered: ['Cotton', 'Wheat', 'Basmati Rice', 'Mustard', 'Maize', 'Potato', 'Sugarcane'],
    experienceYears: 14,
    education: 'Ph.D. in Agricultural Entomology, PAU Ludhiana',
    qualifications: ['Ph.D. Entomology', 'M.Sc. Agri Entomology'],
    certifications: ['Punjab State IPM Board Member', 'FAO Insect Resistance Management Fellow'],
    registrationNumber: 'PAU-ENT-2015-092',
    rating: 4.8,
    reviewsCount: 95,
    responseTimeHours: 3,
    availabilityStatus: 'available_now',
    consultationModes: ['text', 'voice'],
    pricing: {
      isFree: true,
      textFee: 0,
      voiceFee: 0,
      scheduledFee: 0,
    },
    bio: 'Expert in economic threshold levels (ETL), pheromone trap deployments, biocontrol agents (Trichogramma), and resolving resistant pink bollworm / whitefly outbreaks.',
    verificationStatus: 'verified',
    verifiedAt: '2024-02-01',
    availableSlots: ['Tomorrow 09:30 AM - 10:00 AM', 'Tomorrow 04:00 PM - 04:30 PM'],
    isDemoProfile: true,
  },
  {
    id: 'exp-104',
    name: 'Dr. V. Soundararajan',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
    affiliationType: 'organization',
    organizationId: 'tnau-coimbatore',
    organizationName: 'Tamil Nadu Agricultural University, Coimbatore',
    designation: 'Chief Soil Scientist & Nutrient Management Advisor',
    state: 'Tamil Nadu',
    district: 'Coimbatore',
    languages: ['Tamil', 'English', 'Hindi'],
    specialization: 'Soil Scientist (Soil Health & Micro-Nutrients)',
    specializationCategoryId: 'soil-scientist',
    cropsCovered: ['Banana', 'Coconut', 'Paddy', 'Turmeric', 'Cotton', 'Black Gram', 'Groundnut'],
    experienceYears: 22,
    education: 'Ph.D. in Soil Science & Agricultural Chemistry, TNAU',
    qualifications: ['Ph.D. Soil Science', 'FICAR Fellow', 'Certified Soil Health Assessor'],
    certifications: ['National Soil Testing Laboratory Accreditation Lead'],
    registrationNumber: 'TNAU-SSC-1999-014',
    rating: 4.9,
    reviewsCount: 180,
    responseTimeHours: 2,
    availabilityStatus: 'available_now',
    consultationModes: ['text', 'voice', 'scheduled'],
    pricing: {
      isFree: true,
      textFee: 0,
      voiceFee: 0,
      scheduledFee: 0,
    },
    bio: 'Senior authority on correcting red soil acidity, black soil sodicity, organic carbon enhancement, and customized foliar nutrition formulations for South Indian crops.',
    verificationStatus: 'verified',
    verifiedAt: '2024-01-25',
    availableSlots: ['Today 06:00 PM - 06:30 PM', 'Wednesday 11:00 AM - 11:30 AM'],
    isDemoProfile: true,
  },
  {
    id: 'exp-105',
    name: 'Dr. Ananya Mukherjee',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop&q=80',
    affiliationType: 'organization',
    organizationId: 'icar-headquarters',
    organizationName: 'ICAR - Indian Agricultural Research Institute',
    designation: 'Horticulture Scientist (Vegetables & Hi-Tech Farming)',
    state: 'West Bengal',
    district: 'Kolkata',
    languages: ['Bengali', 'Hindi', 'English'],
    specialization: 'Horticulture Specialist (Vegetable Crops & Protected Cultivation)',
    specializationCategoryId: 'horticulture-expert',
    cropsCovered: ['Tomato', 'Chilli', 'Brinjal', 'Cabbage', 'Cauliflower', 'Cucumber', 'Pointed Gourd', 'Papaya'],
    experienceYears: 11,
    education: 'Ph.D. in Vegetable Science, BCKV / ICAR-IARI',
    qualifications: ['Ph.D. Vegetable Science', 'M.Sc. Horticulture', 'ICAR ARS Scientist'],
    certifications: ['Polyhouse Fertigation Specialist', 'Grafting Technology Fellow'],
    registrationNumber: 'ICAR-ARS-HORT-2016-104',
    rating: 4.85,
    reviewsCount: 76,
    responseTimeHours: 2,
    availabilityStatus: 'available_now',
    consultationModes: ['text', 'voice', 'scheduled'],
    pricing: {
      isFree: true,
      textFee: 0,
      voiceFee: 0,
      scheduledFee: 0,
    },
    bio: 'Specialist in off-season vegetable cultivation, hydroponics, nursery disease management, and hybrid seed selection for eastern and central Indian conditions.',
    verificationStatus: 'verified',
    verifiedAt: '2024-02-10',
    availableSlots: ['Tomorrow 03:30 PM - 04:00 PM', 'Friday 10:00 AM - 10:30 AM'],
    isDemoProfile: true,
  },
  {
    id: 'exp-106',
    name: 'Dr. Mahaveer Choudhary',
    avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&auto=format&fit=crop&q=80',
    affiliationType: 'government',
    organizationName: 'Department of Agriculture, Govt. of Rajasthan',
    designation: 'Assistant Director of Agriculture & Extension Officer',
    state: 'Rajasthan',
    district: 'Jodhpur',
    languages: ['Hindi', 'Marwari', 'English'],
    specialization: 'Government Agriculture Schemes & Arid Farming',
    specializationCategoryId: 'govt-schemes-expert',
    cropsCovered: ['Pearl Millet (Bajra)', 'Cumin (Jeera)', 'Isabgol', 'Mustard', 'Moong', 'Guar'],
    experienceYears: 15,
    education: 'M.Sc. (Agri) Extension Education, SKNAU Jobner',
    qualifications: ['M.Sc. Agri Extension', 'Certified PMFBY Claims Nodal Officer'],
    certifications: ['Govt of Rajasthan Agriculture Service (RAS-Agri)'],
    registrationNumber: 'RAJ-AGRI-OFF-4419',
    rating: 4.95,
    reviewsCount: 165,
    responseTimeHours: 1,
    availabilityStatus: 'available_now',
    consultationModes: ['text', 'voice'],
    pricing: {
      isFree: true,
      textFee: 0,
      voiceFee: 0,
      scheduledFee: 0,
    },
    bio: 'Official agricultural extension officer guiding farmers on PM-KISAN, crop insurance claims, solar pump subsidies, micro-irrigation grants, and arid zone spices.',
    verificationStatus: 'verified',
    verifiedAt: '2024-01-05',
    availableSlots: ['Today 04:00 PM - 04:30 PM', 'Tomorrow 02:30 PM - 03:00 PM'],
    isDemoProfile: true,
  },
  {
    id: 'exp-107',
    name: 'Kavitha S. Hegde',
    avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&auto=format&fit=crop&q=80',
    affiliationType: 'independent',
    organizationName: 'Prakriti Organic Farmers Collective',
    designation: 'Certified Organic Farming & Bio-Input Consultant',
    state: 'Karnataka',
    district: 'Uttara Kannada',
    languages: ['Kannada', 'Hindi', 'English', 'Konkani'],
    specialization: 'Organic Farming & Natural Bio-Pesticides',
    specializationCategoryId: 'organic-farming-expert',
    cropsCovered: ['Arecanut', 'Black Pepper', 'Cardamom', 'Ginger', 'Turmeric', 'Paddy', 'Vanilla'],
    experienceYears: 12,
    education: 'M.Sc. Microbiology & Sustainable Agriculture',
    qualifications: ['M.Sc. Applied Microbiology', 'NPOP Lead Auditor Certified'],
    certifications: ['Jaivik Bharat / PGS India Regional Facilitator'],
    registrationNumber: 'PGS-IND-CON-2018-912',
    rating: 4.9,
    reviewsCount: 88,
    responseTimeHours: 2,
    availabilityStatus: 'available_now',
    consultationModes: ['text', 'voice', 'scheduled'],
    pricing: {
      isFree: true,
      textFee: 0,
      voiceFee: 0,
      scheduledFee: 0,
    },
    bio: 'Dedicated natural farming consultant training Western Ghats and coastal farmers in bio-fermentations, Dashaparni Kashayam, on-farm trichoderma multiplication, and zero-chemical spice gardens.',
    verificationStatus: 'verified',
    verifiedAt: '2024-02-22',
    availableSlots: ['Tomorrow 05:00 PM - 05:30 PM', 'Saturday 11:00 AM - 11:30 AM'],
    isDemoProfile: true,
  },
  {
    id: 'exp-108',
    name: 'Er. Rajesh K. Verma',
    avatarUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=200&auto=format&fit=crop&q=80',
    affiliationType: 'organization',
    organizationId: 'kvk-mandya',
    organizationName: 'KVK V.C. Farm, Mandya',
    designation: 'Irrigation & Precision Water Management Specialist',
    state: 'Karnataka',
    district: 'Mandya',
    languages: ['Kannada', 'Telugu', 'English', 'Hindi'],
    specialization: 'Drip Irrigation, Fertigation & Water Saving',
    specializationCategoryId: 'irrigation-expert',
    cropsCovered: ['Sugarcane', 'Paddy', 'Banana', 'Vegetables', 'Mulberry', 'Coconut'],
    experienceYears: 13,
    education: 'M.Tech in Soil & Water Engineering, UAS Bangalore',
    qualifications: ['M.Tech Agricultural Engineering', 'Precision Drip Fertigation Certified'],
    certifications: ['National Water Mission Master Trainer'],
    registrationNumber: 'ICAR-KVK-ENG-2017-088',
    rating: 4.75,
    reviewsCount: 52,
    responseTimeHours: 3,
    availabilityStatus: 'available_now',
    consultationModes: ['text', 'voice'],
    pricing: {
      isFree: true,
      textFee: 0,
      voiceFee: 0,
      scheduledFee: 0,
    },
    bio: 'Expert in micro-irrigation system troubleshooting, dripper clogging remedies, water budgeting for Cauvery canal commands, and automated fertigation systems.',
    verificationStatus: 'verified',
    verifiedAt: '2024-03-05',
    availableSlots: ['Today 03:00 PM - 03:30 PM', 'Thursday 10:00 AM - 10:30 AM'],
    isDemoProfile: true,
  },
];

// Production Real Store: Stores only genuinely submitted and admin-verified profiles
let realExpertsStore: ExpertProfile[] = [];

// Consultations Store
let consultationsStore: FarmerConsultation[] = [];

// Appointments Store
let appointmentsStore: AppointmentDetails[] = [];

const DATA_FILE_PATH = path.resolve(process.cwd(), 'server', 'expert-store.json');

function loadPersistedData(): void {
  try {
    if (fs.existsSync(DATA_FILE_PATH)) {
      const raw = fs.readFileSync(DATA_FILE_PATH, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.experts)) {
        realExpertsStore = parsed.experts;
      }
      if (Array.isArray(parsed.consultations)) {
        consultationsStore = parsed.consultations;
      }
      if (Array.isArray(parsed.appointments)) {
        appointmentsStore = parsed.appointments;
      }
      console.log(`[Krishi Rakshak] Loaded ${realExpertsStore.length} real experts and ${consultationsStore.length} consultations from persistent store.`);
    }
  } catch (err) {
    console.error('[Krishi Rakshak] Error loading persisted expert store:', err);
  }
}

function persistData(): void {
  try {
    const dir = path.dirname(DATA_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const data = {
      version: 1,
      updatedAt: new Date().toISOString(),
      experts: realExpertsStore,
      consultations: consultationsStore,
      appointments: appointmentsStore,
    };
    fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('[Krishi Rakshak] Error persisting expert store:', err);
  }
}

// Initialize on server module load
loadPersistedData();

// ----------------------------------------------------
// Helper: Get active experts based on DEMO_MODE
// ----------------------------------------------------
function getAllActiveExperts(): ExpertProfile[] {
  if (DEMO_MODE) {
    return [...realExpertsStore, ...DEMO_EXPERTS];
  }
  return realExpertsStore;
}

// ----------------------------------------------------
// AI Pre-Analysis using Gemini
// Requirement 1, 3, 4, 13
// ----------------------------------------------------
export async function analyzeExpertQuestionAI(params: {
  questionText: string;
  voiceQuestion?: string;
  cropHint?: string;
  categoryHint?: string;
  images: { data: string; mimeType: string; tag?: string }[];
  location?: { state?: string; district?: string; placeName?: string };
  language?: string;
}): Promise<AIPreAnalysisResult> {
  const ai = getGeminiClient();

  const fallbackResult: AIPreAnalysisResult = {
    isAgricultural: true,
    cropIdentified: params.cropHint || 'Agricultural Crop',
    plantBotanicalName: undefined,
    possibleIssue: 'Field Stress & Crop Health Observation',
    issueType: 'disease',
    severity: 'moderate',
    confidenceLevel: 'LOW',
    confidenceScore: 35,
    diseasePossibility: 'Suspected foliar or vascular pathogen',
    pestPossibility: 'Inspect leaf undersides for sucking pests',
    nutrientDeficiencyPossibility: 'Check for chlorosis or trace mineral deficiency',
    missingInformationRequests: [
      'Please upload a clear, focused photo of the affected leaf in natural daylight.',
      'What crop is this, and how many days ago was it sown or transplanted?',
      'Which district or agro-climatic area is your farm located in?',
    ],
    recommendedCategories: ['Plant Pathologist (Crop Doctor)', 'Agronomist (Field & Crop Management)'],
    extractedSymptoms: [params.questionText.slice(0, 100) || 'Crop observation submitted by farmer'],
    assistanceSummary:
      'Preliminary screening has captured your crop query. Because diagnostic confidence is low from text alone, an appropriate verified specialist is recommended for confirmation.',
    immediateSafetyNote:
      'Do not apply unverified chemical mixtures. Strictly follow physical package label guidelines and CIBRC safety protocols. Wear protective mask and gloves.',
    disclaimer:
      'AI visual and text triage is an assistance tool. A certified agricultural expert provides physical diagnostic confirmation.',
  };

  if (!ai) return fallbackResult;

  try {
    const prompt = `You are a certified agricultural specialist and computer vision expert for the KRISHI RAKSHAK ASK AN EXPERT system.
Carefully inspect the provided image(s), farmer question, crop hint, and region.

Farmer Question: "${params.questionText || params.voiceQuestion || 'Visual crop inspection requested'}"
Crop Hint: "${params.cropHint || 'Unknown'}"
Category Hint: "${params.categoryHint || 'General'}"
Location: ${params.location?.district || ''}, ${params.location?.state || 'India'}
Language: ${params.language || 'en'}

CRITICAL VALIDATION RULES:
1. Usability & Botanical Check:
   - Check if the image contains an agricultural subject (crops, plants, foliage, fruit, flower, soil, agricultural pest).
   - If the image is UNRELATED to agriculture (e.g., human faces, pets, vehicles, furniture, indoor rooms, documents, memes), set "isAgricultural": false and "nonAgriculturalReason": "The image does not contain an agricultural crop, plant, or field subject."
   - If the image is blurry, too dark, out-of-focus, or obstructed, set "isImageUnclear": true and "unclearReason": "Image is blurry or poorly illuminated."

2. Diagnostic Accuracy:
   - Identify crop and variety if identifiable.
   - Identify growth stage (e.g. seedling, vegetative, flowering, fruiting, maturity).
   - Assess specific possibilities:
     * diseasePossibility: fungal, bacterial, viral, or none
     * pestPossibility: insects, mites, borers, sucking pests, or none
     * nutrientDeficiencyPossibility: nitrogen, zinc, boron, iron, potassium, etc.
     * soilProblemPossibility: salinity, sodicity, waterlogging, acidity, etc.
     * waterIrrigationPossibility: drought stress, over-watering, clogging, etc.
     * weatherPossibility: heat stress, frost, sunburn, hail damage, etc.
     * farmingPracticeProblem: spacing, pruning, herbicide drift, chemical burn, etc.

3. Confidence Level:
   - "HIGH": Clear visual symptoms and high certainty.
   - "MEDIUM": Moderate certainty, multiple possibilities exist.
   - "LOW": Ambiguous symptoms; do NOT present one diagnosis as fact.
   - "INSUFFICIENT_DATA": Image unclear or question lacks essential details.
   - If confidence is "LOW" or "INSUFFICIENT_DATA", generate 2-4 specific "missingInformationRequests" (e.g. "Please upload a clear photo of the leaf underside", "What is the crop age?").

4. Expert Category Routing (Strict semantic mapping):
   - Rice/Wheat/Paddy + fungal/bacterial -> ["Plant Pathologist (Crop Doctor)", "Agronomist (Field & Crop Management)"]
   - Tomato/Cotton + insect damage -> ["Entomologist (Pest & Insect Specialist)"]
   - Soil fertility / pH / salinity -> ["Soil Scientist & Soil Health Expert", "Crop Nutrition & Fertilizer Specialist"]
   - Drip / water / irrigation -> ["Irrigation & Micro-Water Management Expert"]
   - Schemes / subsidies / PMFBY -> ["Govt Schemes, Subsidies & Insurance Advisor"]
   - Organic / natural farming / bio-inputs -> ["Organic & Natural Farming Expert"]
   - Weed / herbicide -> ["Weed Management & Herbicide Specialist"]
   - Greenhouses / polyhouse -> ["Protected Cultivation & Polyhouse Specialist"]

5. Safety Protocol:
   - NEVER invent unsupported chemical dosages or mixing recipes.
   - Mandate product-label adherence, PPE, and CIBRC approved treatments.

Respond STRICTLY in valid JSON matching this schema:
{
  "isAgricultural": true,
  "nonAgriculturalReason": "",
  "isImageUnclear": false,
  "unclearReason": "",
  "cropIdentified": "Common name (e.g. Tomato, Rice, Cotton)",
  "varietyIdentified": "Variety if identifiable, else 'Not identifiable'",
  "growthStage": "Growth stage (e.g. Flowering stage, Vegetative stage)",
  "plantBotanicalName": "Botanical binomial (e.g. Solanum lycopersicum)",
  "possibleIssue": "Specific suspected issue (e.g. Early Blight / Alternaria solani)",
  "issueType": "disease" | "pest" | "deficiency" | "environmental" | "soil_irrigation" | "agronomic" | "scheme" | "general",
  "severity": "low" | "moderate" | "high" | "critical",
  "confidenceLevel": "HIGH" | "MEDIUM" | "LOW" | "INSUFFICIENT_DATA",
  "confidenceScore": 85,
  "diseasePossibility": "Fungal spore infection (Alternaria)",
  "pestPossibility": "None detected",
  "nutrientDeficiencyPossibility": "None detected",
  "soilProblemPossibility": "Good drainage required",
  "waterIrrigationPossibility": "Avoid overhead sprinkler splashing",
  "weatherPossibility": "High humidity promotes fungal proliferation",
  "farmingPracticeProblem": "Prune lower infected foliage",
  "missingInformationRequests": ["Request 1", "Request 2"],
  "recommendedCategories": ["Plant Pathologist (Crop Doctor)", "Agronomist (Field & Crop Management)"],
  "extractedSymptoms": ["Specific symptom 1", "Symptom 2"],
  "assistanceSummary": "A concise 2-sentence explanation of findings.",
  "immediateSafetyNote": "Safe cultural practices and PPE warning.",
  "disclaimer": "Advisory visual screening. Physical confirmation by verified specialist ensures accurate treatment."
}`;

    const contents: any[] = [];
    if (params.images && params.images.length > 0) {
      for (const img of params.images.slice(0, 3)) {
        if (img.data) {
          const cleanBase64 = img.data.includes('base64,') ? img.data.split('base64,')[1] : img.data;
          contents.push({
            inlineData: {
              data: cleanBase64,
              mimeType: img.mimeType || 'image/jpeg',
            },
          });
        }
      }
    }
    contents.push({ text: prompt });

    const models = ['gemini-2.5-flash', 'gemini-3.8-flash', 'gemini-3.7-flash', 'gemini-flash-latest'];
    for (const model of models) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents,
          config: {
            responseMimeType: 'application/json',
            temperature: 0.1,
          },
        });

        const text = response.text;
        if (text) {
          const parsed = JSON.parse(text);

          const isAgri = parsed.isAgricultural !== false;
          const confidence = ['HIGH', 'MEDIUM', 'LOW', 'INSUFFICIENT_DATA'].includes(parsed.confidenceLevel)
            ? (parsed.confidenceLevel as AIConfidenceLevel)
            : 'MEDIUM';

          return {
            isAgricultural: isAgri,
            nonAgriculturalReason: parsed.nonAgriculturalReason || (isAgri ? undefined : 'Please send a clear crop or plant image so an agricultural expert can help you.'),
            isImageUnclear: Boolean(parsed.isImageUnclear),
            unclearReason: parsed.unclearReason || (parsed.isImageUnclear ? 'Please upload a clearer image showing the affected part of the plant.' : undefined),
            cropIdentified: parsed.cropIdentified || params.cropHint || 'Agricultural Crop',
            varietyIdentified: parsed.varietyIdentified,
            growthStage: parsed.growthStage,
            plantBotanicalName: parsed.plantBotanicalName,
            possibleIssue: parsed.possibleIssue || 'Plant Health Observation',
            issueType: parsed.issueType || 'disease',
            severity: parsed.severity || 'moderate',
            confidenceLevel: confidence,
            confidenceScore: typeof parsed.confidenceScore === 'number' ? parsed.confidenceScore : confidence === 'HIGH' ? 88 : confidence === 'MEDIUM' ? 65 : 30,
            diseasePossibility: parsed.diseasePossibility,
            pestPossibility: parsed.pestPossibility,
            nutrientDeficiencyPossibility: parsed.nutrientDeficiencyPossibility,
            soilProblemPossibility: parsed.soilProblemPossibility,
            waterIrrigationPossibility: parsed.waterIrrigationPossibility,
            weatherPossibility: parsed.weatherPossibility,
            farmingPracticeProblem: parsed.farmingPracticeProblem,
            missingInformationRequests: Array.isArray(parsed.missingInformationRequests) && parsed.missingInformationRequests.length > 0
              ? parsed.missingInformationRequests
              : fallbackResult.missingInformationRequests,
            recommendedCategories: Array.isArray(parsed.recommendedCategories) && parsed.recommendedCategories.length > 0
              ? parsed.recommendedCategories
              : ['Plant Pathologist (Crop Doctor)', 'Agronomist (Field & Crop Management)'],
            extractedSymptoms: Array.isArray(parsed.extractedSymptoms) && parsed.extractedSymptoms.length > 0
              ? parsed.extractedSymptoms
              : [params.questionText.slice(0, 80)],
            assistanceSummary: parsed.assistanceSummary || fallbackResult.assistanceSummary,
            immediateSafetyNote: parsed.immediateSafetyNote || fallbackResult.immediateSafetyNote,
            disclaimer: parsed.disclaimer || fallbackResult.disclaimer,
          };
        }
      } catch {
        // try next model
      }
    }
    return fallbackResult;
  } catch (err) {
    console.error('[AI Pre-Analysis Error]', err);
    return fallbackResult;
  }
}

// ----------------------------------------------------
// AI Expert Matchmaking
// Requirement 1, 2, 5: Semantic matching score with transparent reasons
// ----------------------------------------------------
export async function matchExpertsToQuestionAI(params: {
  questionText: string;
  aiAnalysis?: AIPreAnalysisResult;
  cropName?: string;
  category?: string;
  location?: { state?: string; district?: string };
  language?: string;
}): Promise<{ expert: ExpertProfile; matchScore: number; matchReasons: string[] }[]> {
  const activeExperts = getAllActiveExperts();

  // Requirement 10: Only VERIFIED experts receive consultations.
  // Pending, suspended, and rejected experts must NOT receive new consultations.
  const verifiedExperts = activeExperts.filter((e) => e.verificationStatus === 'verified');

  // Requirement 5: If no verified experts are registered, return empty list! Never hallucinate.
  if (verifiedExperts.length === 0) {
    return [];
  }

  const crop = (params.cropName || params.aiAnalysis?.cropIdentified || '').toLowerCase();
  const issueType = params.aiAnalysis?.issueType || 'disease';
  const categoryHint = (params.category || '').toLowerCase();
  const farmerState = (params.location?.state || '').toLowerCase();
  const farmerDistrict = (params.location?.district || '').toLowerCase();
  const farmerLang = (params.language || 'en').toLowerCase();

  // Language mapping
  const langMap: Record<string, string> = {
    hi: 'hindi',
    kn: 'kannada',
    ta: 'tamil',
    te: 'telugu',
    mr: 'marathi',
    pa: 'punjabi',
    bn: 'bengali',
    gu: 'gujarati',
    ml: 'malayalam',
    or: 'odia',
    as: 'assamese',
    en: 'english',
    ur: 'urdu',
  };
  const targetLangName = langMap[farmerLang] || farmerLang;

  const scoredMatches = verifiedExperts
    .map((expert) => {
      let score = 40; // Base score for being a verified ICAR/SAU agricultural expert
      const reasons: string[] = [];

      // 1. Discipline / Specialization Match (Max 35 points)
      const specLower = expert.specialization.toLowerCase();
      const catId = expert.specializationCategoryId;

      let isDisciplineMatched = false;

      if (
        (issueType === 'disease' && (catId === 'plant-pathologist' || specLower.includes('patholog') || specLower.includes('doctor'))) ||
        (issueType === 'pest' && (catId === 'entomologist' || specLower.includes('entomolog') || specLower.includes('pest'))) ||
        (issueType === 'deficiency' && (catId === 'soil-scientist' || catId === 'crop-nutrition-expert' || specLower.includes('nutrition') || specLower.includes('soil'))) ||
        (issueType === 'soil_irrigation' && (catId === 'irrigation-expert' || catId === 'soil-scientist' || specLower.includes('irrigation'))) ||
        (issueType === 'agronomic' && (catId === 'agronomist' || specLower.includes('agronom'))) ||
        (issueType === 'scheme' && (catId === 'govt-schemes-expert' || specLower.includes('scheme')))
      ) {
        score += 35;
        reasons.push(`Specializes in ${expert.specialization}`);
        isDisciplineMatched = true;
      } else if (categoryHint && (catId.includes(categoryHint) || categoryHint.includes(catId))) {
        score += 30;
        reasons.push(`Field specialist in ${expert.specialization}`);
        isDisciplineMatched = true;
      }

      // 2. Crop Relevance Match (Max 25 points)
      const expertCropsLower = expert.cropsCovered.map((c) => c.toLowerCase());
      if (crop) {
        const directCropMatch = expertCropsLower.some((c) => crop.includes(c) || c.includes(crop));
        const allCropsMatch = expertCropsLower.some((c) => c.includes('all') || c.includes('field'));

        if (directCropMatch) {
          score += 25;
          reasons.push(`Direct research and field expertise in ${params.cropName || crop}`);
        } else if (allCropsMatch) {
          score += 10;
          reasons.push(`Broad expertise covering multiple field and commercial crops`);
        }
      }

      // 3. Regional / Agro-climatic relevance (Max 15 points)
      if (farmerDistrict && expert.district.toLowerCase() === farmerDistrict) {
        score += 15;
        reasons.push(`Located in ${expert.district}, ${expert.state} (exact district extension familiarity)`);
      } else if (farmerState && expert.state.toLowerCase() === farmerState) {
        score += 10;
        reasons.push(`Located in ${expert.state} (shared agro-climatic zone & soil conditions)`);
      }

      // 4. Language Compatibility (Max 10 points)
      if (expert.languages.some((l) => l.toLowerCase() === targetLangName || l.toLowerCase().includes(targetLangName))) {
        score += 10;
        reasons.push(`Fluent in ${expert.languages.join(', ')}`);
      }

      // 5. Current Availability (Max 10 points)
      if (expert.availabilityStatus === 'available_now') {
        score += 10;
        reasons.push(`Available now for fast response (avg ~${expert.responseTimeHours}h)`);
      } else if (expert.availabilityStatus === 'busy') {
        score += 2;
        reasons.push(`Active specialist (currently in consultation)`);
      }

      // Filter out experts who have no relevance to the problem (Requirement 2)
      // An expert must have at least some relevance (either discipline or crop match)
      if (!isDisciplineMatched && !expertCropsLower.some((c) => crop && (crop.includes(c) || c.includes(crop)))) {
        score -= 25;
      }

      return {
        expert,
        matchScore: Math.max(10, Math.min(100, score)),
        matchReasons: reasons.length > 0 ? reasons : ['Verified Agricultural Extension Specialist'],
      };
    })
    .filter((m) => m.matchScore >= 45) // Requirement 2: Only recommend experts who satisfy criteria
    .sort((a, b) => b.matchScore - a.matchScore);

  return scoredMatches;
}

// ----------------------------------------------------
// AI Response Summarizer & Translator
// Requirement 6, 7, 8: Expert Response Integrity
// ----------------------------------------------------
export async function summarizeExpertResponseAI(params: {
  expertResponse: string;
  questionText?: string;
  farmerLanguage: string;
}): Promise<{ summary: string; actionPoints: string[]; safetyAlert: string }> {
  const ai = getGeminiClient();

  const fallback = {
    summary: params.expertResponse.slice(0, 200),
    actionPoints: [
      'Adhere strictly to the product label instructions and local agricultural guidelines.',
      'Apply treatment during early morning or cool evening hours when wind is minimal.',
    ],
    safetyAlert:
      'Always wear protective mask, gloves, and eye gear during chemical handling. Respect pre-harvest intervals.',
  };

  if (!ai) return fallback;

  try {
    const prompt = `You are a certified agricultural translation and comprehension assistant.
The following is an authoritative response from a verified agricultural expert:
"${params.expertResponse}"

Farmer's language code: "${params.farmerLanguage}".

CRITICAL INSTRUCTIONS:
1. Preserve the expert's exact advice without altering dosages or chemicals.
2. DO NOT translate botanical binomials (e.g. Solanum lycopersicum), active chemical ingredients (e.g. Mancozeb, Imidacloprid), disease names, or expert/institution names.
3. Provide:
   - A clear, simple 2-sentence summary in language "${params.farmerLanguage}".
   - 3 actionable step-by-step bullet points.
   - A critical safety alert.

Respond STRICTLY in JSON:
{
  "summary": "Crisp 2-sentence summary in farmer's language",
  "actionPoints": ["Action Step 1", "Action Step 2", "Action Step 3"],
  "safetyAlert": "Safe handling and PPE reminder"
}`;

    const models = ['gemini-2.5-flash', 'gemini-3.8-flash', 'gemini-3.7-flash', 'gemini-flash-latest'];
    for (const model of models) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: { responseMimeType: 'application/json' },
        });

        if (response.text) {
          const parsed = JSON.parse(response.text);
          return {
            summary: parsed.summary || fallback.summary,
            actionPoints: Array.isArray(parsed.actionPoints) && parsed.actionPoints.length > 0 ? parsed.actionPoints : fallback.actionPoints,
            safetyAlert: parsed.safetyAlert || fallback.safetyAlert,
          };
        }
      } catch (e) {
        // try next model
      }
    }
  } catch (err) {
    console.error('[AI Summary Error]', err);
  }
  return fallback;
}

// ----------------------------------------------------
// Data Access Operations (CRUD for Expert Platform)
// ----------------------------------------------------

export function getExpertCategories(): ExpertCategory[] {
  return EXPERT_CATEGORIES;
}

export function getVerifiedOrganizations(): VerifiedOrganization[] {
  return VERIFIED_ORGANIZATIONS;
}

export function getExpertsList(filters: ExpertFilterParams): ExpertProfile[] {
  const all = getAllActiveExperts();

  return all.filter((e) => {
    if (filters.verificationStatus && e.verificationStatus !== filters.verificationStatus) {
      return false;
    }
    if (filters.category && e.specializationCategoryId !== filters.category) {
      return false;
    }
    if (filters.state && e.state.toLowerCase() !== filters.state.toLowerCase()) {
      return false;
    }
    if (filters.district && e.district.toLowerCase() !== filters.district.toLowerCase()) {
      return false;
    }
    if (filters.availability && e.availabilityStatus !== filters.availability) {
      return false;
    }
    if (filters.affiliation && e.affiliationType !== filters.affiliation) {
      return false;
    }
    if (filters.consultationType && !e.consultationModes.includes(filters.consultationType)) {
      return false;
    }
    if (filters.language) {
      const match = e.languages.some((l) => l.toLowerCase().includes(filters.language!.toLowerCase()));
      if (!match) return false;
    }
    if (filters.crop) {
      const cropQuery = filters.crop.toLowerCase();
      const cropMatch = e.cropsCovered.some((c) => c.toLowerCase().includes(cropQuery));
      if (!cropMatch) return false;
    }
    if (filters.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      const matchesSearch =
        e.name.toLowerCase().includes(q) ||
        e.specialization.toLowerCase().includes(q) ||
        e.organizationName?.toLowerCase().includes(q) ||
        e.cropsCovered.some((c) => c.toLowerCase().includes(q)) ||
        e.state.toLowerCase().includes(q) ||
        e.district.toLowerCase().includes(q);
      if (!matchesSearch) return false;
    }
    return true;
  });
}

export function getExpertById(id: string): ExpertProfile | undefined {
  const all = getAllActiveExperts();
  return all.find((e) => e.id === id);
}

// Requirement 10: Expert Registration & Admin Verification Workflow
export function registerExpert(params: Partial<ExpertProfile>): ExpertProfile {
  const newExpert: ExpertProfile = {
    id: `exp-${Date.now()}`,
    name: params.name || 'Agricultural Specialist',
    avatarUrl: params.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    affiliationType: params.affiliationType || 'independent',
    organizationId: params.organizationId,
    organizationName: params.organizationName || 'Independent Agricultural Practice',
    designation: params.designation || 'Agricultural Specialist',
    state: params.state || 'Karnataka',
    district: params.district || 'Mandya',
    languages: params.languages && params.languages.length > 0 ? params.languages : ['English', 'Hindi'],
    specialization: params.specialization || 'Agronomist',
    specializationCategoryId: params.specializationCategoryId || 'agronomist',
    cropsCovered: params.cropsCovered && params.cropsCovered.length > 0 ? params.cropsCovered : ['All Crops'],
    experienceYears: Number(params.experienceYears) || 5,
    education: params.education || 'B.Sc. (Agri)',
    qualifications: params.qualifications || ['B.Sc. Agriculture'],
    certifications: params.certifications || [],
    registrationNumber: params.registrationNumber || `EXP-${Math.floor(1000 + Math.random() * 9000)}`,
    rating: 0,
    reviewsCount: 0,
    responseTimeHours: 4,
    availabilityStatus: 'available_now',
    consultationModes: params.consultationModes || ['text', 'voice'],
    pricing: params.pricing || { isFree: true, textFee: 0, voiceFee: 0, scheduledFee: 0 },
    bio: params.bio || 'Qualified agricultural practitioner providing evidence-based farming advisory.',
    verificationStatus: 'pending', // Strictly starts in pending state
    verificationNotes: 'Submitted for verification. Academic credentials and registration number under admin review.',
    availableSlots: ['Tomorrow 10:00 AM - 10:30 AM', 'Tomorrow 03:00 PM - 03:30 PM'],
    isDemoProfile: false,
  };

  realExpertsStore.unshift(newExpert);
  persistData();
  return newExpert;
}

// Requirement 14: Duplicate / Spam Detection
// If the same farmer submits the same question and crop within 10 minutes, prevent duplicates.
function findDuplicateConsultation(params: {
  farmerId: string;
  cropName: string;
  questionText: string;
}): FarmerConsultation | undefined {
  const tenMinutesAgo = Date.now() - 10 * 60 * 1000;
  return consultationsStore.find((c) => {
    if (c.farmerId !== params.farmerId) return false;
    if (c.status === 'COMPLETED' || c.status === 'CANCELLED') return false;

    const createdAtTime = new Date(c.createdAt).getTime();
    if (createdAtTime < tenMinutesAgo) return false;

    const isSameCrop = (c.cropName || '').toLowerCase() === (params.cropName || '').toLowerCase();
    const isSameQuestion =
      c.questionText.trim().toLowerCase() === params.questionText.trim().toLowerCase() ||
      (c.questionText.length > 20 && params.questionText.length > 20 && c.questionText.includes(params.questionText.slice(0, 25)));

    return isSameCrop && isSameQuestion;
  });
}

export async function createFarmerConsultation(params: {
  farmerId: string;
  farmerName: string;
  farmerPhone?: string;
  farmerLocation: { state: string; district: string; village?: string; placeName?: string };
  language: string;
  cropName: string;
  problemCategory: string;
  questionText: string;
  originalQuestionText?: string;
  voiceAudioUrl?: string;
  voiceDurationSeconds?: number;
  stagedImages?: StagedMediaItem[];
  videoUrl?: string;
  assignedExpertId?: string;
}): Promise<{ consultation: FarmerConsultation; duplicateDetected: boolean; duplicateMessage?: string }> {
  // Check for accidental duplicate submission
  const duplicate = findDuplicateConsultation({
    farmerId: params.farmerId,
    cropName: params.cropName,
    questionText: params.questionText,
  });

  if (duplicate) {
    return {
      consultation: duplicate,
      duplicateDetected: true,
      duplicateMessage: 'An active consultation for this question was submitted recently. Resuming your existing consultation.',
    };
  }

  const images = params.stagedImages || [];

  // Run AI Pre-analysis
  const aiPreAnalysis = await analyzeExpertQuestionAI({
    questionText: params.questionText,
    voiceQuestion: params.voiceAudioUrl ? 'Voice question attached' : undefined,
    cropHint: params.cropName,
    categoryHint: params.problemCategory,
    images: images.map((img) => ({
      data: img.url,
      mimeType: img.mimeType || 'image/jpeg',
      tag: img.tag,
    })),
    location: params.farmerLocation,
    language: params.language,
  });

  // Assign expert (either explicitly chosen or matched)
  let assignedExpert = params.assignedExpertId ? getExpertById(params.assignedExpertId) : undefined;
  if (!assignedExpert) {
    const matches = await matchExpertsToQuestionAI({
      questionText: params.questionText,
      aiAnalysis: aiPreAnalysis,
      cropName: params.cropName,
      category: params.problemCategory,
      location: params.farmerLocation,
      language: params.language,
    });
    if (matches.length > 0) {
      assignedExpert = matches[0].expert;
    }
  }

  const initialStatus: ConsultationStatus = !aiPreAnalysis.isAgricultural
    ? 'MORE_INFORMATION_REQUIRED'
    : assignedExpert
    ? 'WAITING_FOR_EXPERT'
    : 'SUBMITTED';

  const newConsultation: FarmerConsultation = {
    id: `cons-${Date.now()}`,
    farmerId: params.farmerId || 'farmer-user-1',
    farmerName: params.farmerName || 'Kisan',
    farmerPhone: params.farmerPhone,
    farmerLocation: params.farmerLocation,
    language: params.language || 'en',
    cropName: params.cropName || aiPreAnalysis.cropIdentified || 'Crop',
    problemCategory: params.problemCategory || 'plant-pathologist',
    questionText: params.questionText,
    originalQuestionText: params.originalQuestionText || params.questionText,
    voiceAudioUrl: params.voiceAudioUrl,
    voiceDurationSeconds: params.voiceDurationSeconds,
    stagedImages: images,
    videoUrl: params.videoUrl,
    aiPreAnalysis,
    assignedExpertId: assignedExpert?.id,
    assignedExpertName: assignedExpert?.name,
    status: initialStatus,
    messages: [
      {
        id: `msg-${Date.now()}-1`,
        sender: 'farmer',
        senderName: params.farmerName || 'Kisan',
        text: params.questionText,
        voiceAudioUrl: params.voiceAudioUrl,
        voiceDurationSeconds: params.voiceDurationSeconds,
        media: images,
        originalLanguage: params.language,
        timestamp: new Date().toISOString(),
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // If non-agricultural image, add system guidance message
  if (!aiPreAnalysis.isAgricultural && aiPreAnalysis.nonAgriculturalReason) {
    newConsultation.messages.push({
      id: `msg-${Date.now()}-sys`,
      sender: 'system',
      senderName: 'Krishi Rakshak Field Desk',
      text: `⚠️ **Notice:** ${aiPreAnalysis.nonAgriculturalReason}\nPlease upload a clear photograph of your crop or plant so our verified specialists can assist you.`,
      timestamp: new Date().toISOString(),
    });
  }

  consultationsStore.unshift(newConsultation);
  persistData();
  return { consultation: newConsultation, duplicateDetected: false };
}

export function getConsultationsList(filters: ConsultationFilterParams): FarmerConsultation[] {
  return consultationsStore.filter((c) => {
    if (filters.farmerId && c.farmerId !== filters.farmerId) {
      return false;
    }
    if (filters.expertId && c.assignedExpertId !== filters.expertId) {
      return false;
    }
    if (filters.status && c.status !== filters.status) {
      return false;
    }
    if (filters.crop && !c.cropName.toLowerCase().includes(filters.crop.toLowerCase())) {
      return false;
    }
    return true;
  });
}

export function getConsultationById(id: string): FarmerConsultation | undefined {
  return consultationsStore.find((c) => c.id === id);
}

// Requirement 6, 12: Expert Response Integrity and Human Overrides AI
export async function addConsultationMessage(
  consultationId: string,
  params: {
    sender: 'farmer' | 'expert' | 'system' | 'ai';
    senderName: string;
    text: string;
    originalText?: string;
    translatedText?: string;
    voiceAudioUrl?: string;
    voiceDurationSeconds?: number;
    media?: StagedMediaItem[];
    originalLanguage?: string;
    isHumanOverride?: boolean;
    humanOverrideAction?: 'confirmed' | 'corrected' | 'rejected' | 'requested_info';
  },
): Promise<ConsultationMessage | null> {
  const consultation = getConsultationById(consultationId);
  if (!consultation) return null;

  // Requirement 11: Prevent message posts if consultation is terminal
  if (consultation.status === 'COMPLETED' || consultation.status === 'CANCELLED') {
    return null;
  }

  const newMessage: ConsultationMessage = {
    id: `msg-${Date.now()}`,
    sender: params.sender,
    senderName: params.senderName,
    text: params.text,
    originalText: params.originalText || params.text,
    translatedText: params.translatedText,
    voiceAudioUrl: params.voiceAudioUrl,
    voiceDurationSeconds: params.voiceDurationSeconds,
    media: params.media,
    originalLanguage: params.originalLanguage,
    isHumanOverride: params.isHumanOverride,
    humanOverrideAction: params.humanOverrideAction,
    timestamp: new Date().toISOString(),
  };

  consultation.messages.push(newMessage);
  consultation.updatedAt = new Date().toISOString();
  persistData();

  // Handle status transitions based on sender
  if (params.sender === 'expert') {
    if (params.humanOverrideAction === 'requested_info') {
      consultation.status = 'MORE_INFORMATION_REQUIRED';
    } else {
      consultation.status = 'EXPERT_RESPONDED';

      // Generate AI Summary of the Expert Response
      try {
        const summaryData = await summarizeExpertResponseAI({
          expertResponse: params.text,
          questionText: consultation.questionText,
          farmerLanguage: consultation.language,
        });

        if (summaryData.summary) {
          consultation.messages.push({
            id: `msg-${Date.now()}-ai`,
            sender: 'ai',
            senderName: 'Krishi AI Summary',
            text: `💡 **Expert Advice Summary:** ${summaryData.summary}\n\n**Action Steps:**\n${summaryData.actionPoints.map((p, i) => `${i + 1}. ${p}`).join('\n')}\n\n⚠️ **Safety:** ${summaryData.safetyAlert}`,
            isAiSummary: true,
            timestamp: new Date().toISOString(),
          });
        }
      } catch {
        // Non-blocking fallback
      }
    }
  } else if (params.sender === 'farmer') {
    if (consultation.status === 'MORE_INFORMATION_REQUIRED') {
      consultation.status = 'WAITING_FOR_EXPERT';
    }
  }

  return newMessage;
}

// Requirement 11: Consultation State Machine Enforcement
export function updateConsultationStatus(
  consultationId: string,
  newStatus: ConsultationStatus,
  expertId?: string,
  note?: string,
): { success: boolean; consultation?: FarmerConsultation; error?: string } {
  const consultation = getConsultationById(consultationId);
  if (!consultation) {
    return { success: false, error: 'Consultation record not found.' };
  }

  // Validate state transition
  if (!isValidTransition(consultation.status, newStatus)) {
    return {
      success: false,
      error: `Invalid status transition from ${consultation.status} to ${newStatus}.`,
    };
  }

  consultation.status = newStatus;
  consultation.updatedAt = new Date().toISOString();
  persistData();

  if (expertId && !consultation.assignedExpertId) {
    const expert = getExpertById(expertId);
    if (expert) {
      consultation.assignedExpertId = expert.id;
      consultation.assignedExpertName = expert.name;
    }
  }

  if (note) {
    consultation.messages.push({
      id: `msg-${Date.now()}-sys`,
      sender: 'system',
      senderName: 'Status Update',
      text: note,
      timestamp: new Date().toISOString(),
    });
  }

  return { success: true, consultation };
}

export function submitConsultationFeedback(
  consultationId: string,
  feedback: {
    helpfulness: number;
    communication: number;
    relevance: number;
    comment?: string;
    farmerName?: string;
  },
): FarmerConsultation | null {
  const consultation = getConsultationById(consultationId);
  if (!consultation) return null;

  consultation.feedback = {
    helpfulness: feedback.helpfulness,
    communication: feedback.communication,
    relevance: feedback.relevance,
    comment: feedback.comment,
    farmerName: feedback.farmerName || consultation.farmerName,
    createdAt: new Date().toISOString(),
  };

  consultation.status = 'COMPLETED'; // Moves to completed
  consultation.updatedAt = new Date().toISOString();

  // Update aggregated rating of the assigned expert
  if (consultation.assignedExpertId) {
    const expert = getExpertById(consultation.assignedExpertId);
    if (expert) {
      const avgScore = (feedback.helpfulness + feedback.communication + feedback.relevance) / 3;
      const totalReviews = expert.reviewsCount + 1;
      const newRating = Number(((expert.rating * expert.reviewsCount + avgScore) / totalReviews).toFixed(2));
      expert.rating = newRating;
      expert.reviewsCount = totalReviews;
    }
  }

  persistData();

  return consultation;
}

export function bookAppointment(params: {
  consultationId?: string;
  farmerId: string;
  farmerName: string;
  expertId: string;
  date: string;
  timeSlot: string;
  consultationType: 'voice' | 'scheduled';
  cropName: string;
  questionSummary?: string;
}): AppointmentDetails | null {
  const expert = getExpertById(params.expertId);
  if (!expert) return null;

  // Requirement 19: Double-booking protection
  // Verify that neither appointmentsStore nor any active consultation already holds this slot
  const isAlreadyBooked =
    appointmentsStore.some(
      (a) => a.date === params.date && a.timeSlot === params.timeSlot && a.status !== 'cancelled',
    ) ||
    consultationsStore.some(
      (c) =>
        c.assignedExpertId === params.expertId &&
        c.appointment &&
        c.appointment.date === params.date &&
        c.appointment.timeSlot === params.timeSlot &&
        c.appointment.status !== 'cancelled',
    );

  if (isAlreadyBooked) {
    return null;
  }

  const appt: AppointmentDetails = {
    id: `appt-${Date.now()}`,
    date: params.date,
    timeSlot: params.timeSlot,
    status: 'confirmed',
    consultationType: params.consultationType,
    meetingNotes: `Scheduled session with ${expert.name} (${expert.designation}) for ${params.cropName}.`,
  };

  appointmentsStore.unshift(appt);

  // Remove the booked slot from the expert's availableSlots list
  if (Array.isArray(expert.availableSlots)) {
    expert.availableSlots = expert.availableSlots.filter((s) => !s.includes(params.timeSlot));
  }

  if (params.consultationId) {
    const cons = getConsultationById(params.consultationId);
    if (cons) {
      cons.appointment = appt;
      cons.messages.push({
        id: `msg-${Date.now()}-appt`,
        sender: 'system',
        senderName: 'Appointment Scheduled',
        text: `📅 Appointment booked with ${expert.name} for ${params.date} at ${params.timeSlot}.`,
        timestamp: new Date().toISOString(),
      });
    }
  }

  persistData();
  return appt;
}

export function updateAppointmentStatus(
  appointmentId: string,
  status: 'requested' | 'confirmed' | 'rescheduled' | 'cancelled' | 'completed',
  note?: string,
): AppointmentDetails | null {
  for (const a of appointmentsStore) {
    if (a.id === appointmentId) {
      a.status = status;
      persistData();
      return a;
    }
  }
  for (const c of consultationsStore) {
    if (c.appointment && c.appointment.id === appointmentId) {
      c.appointment.status = status;
      if (note) {
        c.messages.push({
          id: `msg-${Date.now()}-appt-status`,
          sender: 'system',
          senderName: 'Appointment Update',
          text: `Appointment status updated to ${status}: ${note}`,
          timestamp: new Date().toISOString(),
        });
      }
      persistData();
      return c.appointment;
    }
  }
  return null;
}

// Requirement 10: Strict Admin Verification
export function adminVerifyExpert(
  expertId: string,
  status: VerificationStatus,
  notes?: string,
  verifiedBy: string = 'Krishi Rakshak Admin Desk',
): ExpertProfile | null {
  const expert = getExpertById(expertId);
  if (!expert) return null;

  expert.verificationStatus = status;
  expert.verificationNotes =
    notes || (status === 'verified' ? `Verified by ${verifiedBy}` : `Status updated to ${status}`);
  if (status === 'verified') {
    expert.verifiedAt = new Date().toISOString().split('T')[0];
  }
  persistData();
  return expert;
}

// Requirement 17: Security Check Helper
export function canUserAccessConsultation(
  consultation: FarmerConsultation,
  userId?: string,
  role?: string,
): boolean {
  if (role === 'admin') return true;
  if (!userId) return false; // Strict privacy: unauthenticated calls cannot view private consultations
  if (role === 'expert') {
    return consultation.assignedExpertId === userId || !consultation.assignedExpertId;
  }
  // Farmer role: strictly match farmerId
  return consultation.farmerId === userId;
}
