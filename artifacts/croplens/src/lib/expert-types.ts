export type ExpertAffiliationType = 'independent' | 'organization' | 'government';
export type VerificationStatus = 'pending' | 'verified' | 'rejected' | 'suspended';
export type AvailabilityStatus = 'available_now' | 'busy' | 'offline' | 'not_accepting';

// Requirement 11: 11 Strict Consultation States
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
  specialization: string;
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
  // Requirement 4: Usability & Botanical Check
  isAgricultural: boolean;
  nonAgriculturalReason?: string;
  isImageUnclear?: boolean;
  unclearReason?: string;

  // Requirement 1: Comprehensive diagnostic properties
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

  // Requirement 3: Actionable follow-up requests for missing data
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
  originalText?: string;
  translatedText?: string;
  voiceAudioUrl?: string;
  voiceDurationSeconds?: number;
  media?: StagedMediaItem[];
  originalLanguage?: string;
  isAiSummary?: boolean;
  isHumanOverride?: boolean;
  humanOverrideAction?: 'confirmed' | 'corrected' | 'rejected' | 'requested_info';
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

export interface ExpertMatchResult {
  expert: ExpertProfile;
  matchScore: number;
  matchReasons: string[];
}

export interface ConsultationCreationResult {
  consultation: FarmerConsultation;
  duplicateDetected: boolean;
  duplicateMessage?: string;
}
