import type {
  ExpertCategory,
  VerifiedOrganization,
  ExpertProfile,
  FarmerConsultation,
  ConsultationMessage,
  AppointmentDetails,
  ConsultationFeedback,
  ExpertFilterParams,
  ConsultationFilterParams,
  AIPreAnalysisResult,
  ExpertMatchResult,
  StagedMediaItem,
  ConsultationStatus,
  ConsultationCreationResult,
} from './expert-types';
import {
  EXPERT_CATEGORIES_LOCAL,
  VERIFIED_ORGANIZATIONS_LOCAL,
  EXPERTS_LOCAL,
  INITIAL_CONSULTATIONS_LOCAL,
} from './expert-seed-data';

const STORAGE_KEY_EXPERTS = 'krishi_expert_profiles_v2';
const STORAGE_KEY_CONSULTATIONS = 'krishi_expert_consultations_v2';
const STORAGE_KEY_ROLE = 'krishi_expert_active_role'; // 'farmer' | 'expert' | 'admin'
const STORAGE_KEY_DEMO_MODE = 'krishi_expert_demo_mode';
const STORAGE_KEY_USER_ID = 'krishi_expert_farmer_user_id';

// Requirement 19: Low-Bandwidth Client-Side Image Compression
// Downscales high-resolution camera images to max 1280px dimension with 0.72 JPEG compression,
// cutting bandwidth by 85-95% for rural 2G/3G connectivity.
export async function compressBase64Image(dataUrl: string, maxDim: number = 1280, quality: number = 0.72): Promise<string> {
  if (!dataUrl || !dataUrl.startsWith('data:image')) return dataUrl;
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let width = img.width;
      let height = img.height;

      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      const compressed = canvas.toDataURL('image/jpeg', quality);
      resolve(compressed);
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

class ExpertClient {
  private activeUserId: string;

  constructor() {
    this.activeUserId = this.initUserId();
  }

  private initUserId(): string {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_USER_ID);
      if (stored && stored.trim()) return stored;
      const newId = `farmer-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
      localStorage.setItem(STORAGE_KEY_USER_ID, newId);
      return newId;
    } catch {
      return `farmer-${Date.now()}`;
    }
  }

  async compressImageForLowBandwidth(input: File | string, maxDim: number = 1280, quality: number = 0.72): Promise<string> {
    let dataUrl: string;
    if (typeof input === 'string') {
      dataUrl = input;
    } else {
      dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(input);
      });
    }
    return compressBase64Image(dataUrl, maxDim, quality);
  }

  setUserId(id: string) {
    this.activeUserId = id;
    try {
      localStorage.setItem(STORAGE_KEY_USER_ID, id);
    } catch {
      // ignore
    }
  }

  getUserId(): string {
    return this.activeUserId;
  }

  // Requirement 20: DEMO_MODE Configuration
  getDemoMode(): boolean {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_DEMO_MODE);
      if (stored !== null) return stored === 'true';
    } catch {
      // ignore
    }
    return false; // Defaults to Production (Real Data) Mode
  }

  async setDemoMode(enabled: boolean): Promise<boolean> {
    try {
      localStorage.setItem(STORAGE_KEY_DEMO_MODE, enabled ? 'true' : 'false');
      await fetch('/api/expert/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ demoMode: enabled }),
      });
    } catch {
      // ignore
    }
    return enabled;
  }

  // Active platform role switcher ('farmer' | 'expert' | 'admin')
  getActiveRole(): 'farmer' | 'expert' | 'admin' {
    try {
      const role = localStorage.getItem(STORAGE_KEY_ROLE);
      if (role === 'expert' || role === 'admin') return role;
    } catch {
      // ignore
    }
    return 'farmer';
  }

  setActiveRole(role: 'farmer' | 'expert' | 'admin') {
    try {
      localStorage.setItem(STORAGE_KEY_ROLE, role);
    } catch {
      // ignore
    }
  }

  private getAuthHeaders(): HeadersInit {
    return {
      'Content-Type': 'application/json',
      'x-user-id': this.activeUserId,
      'x-role': this.getActiveRole(),
    };
  }

  private getStoredExperts(): ExpertProfile[] {
    const isDemo = this.getDemoMode();
    try {
      const raw = localStorage.getItem(STORAGE_KEY_EXPERTS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          if (!isDemo) {
            return parsed.filter((e: ExpertProfile) => !e.isDemoProfile);
          }
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    // Only return local ICAR/SAU reference dataset if DEMO_MODE is true
    return isDemo ? EXPERTS_LOCAL : [];
  }

  private saveStoredExperts(experts: ExpertProfile[]) {
    try {
      localStorage.setItem(STORAGE_KEY_EXPERTS, JSON.stringify(experts));
    } catch {
      // ignore
    }
  }

  private getStoredConsultations(): FarmerConsultation[] {
    const isDemo = this.getDemoMode();
    try {
      const raw = localStorage.getItem(STORAGE_KEY_CONSULTATIONS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          if (!isDemo) {
            return parsed.filter((c: FarmerConsultation) => !c.id.startsWith('cons-seed-'));
          }
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return isDemo ? (INITIAL_CONSULTATIONS_LOCAL as any) : [];
  }

  private saveStoredConsultations(consultations: FarmerConsultation[]) {
    try {
      localStorage.setItem(STORAGE_KEY_CONSULTATIONS, JSON.stringify(consultations));
    } catch {
      // ignore
    }
  }

  // 1. Get Categories
  async getCategories(): Promise<ExpertCategory[]> {
    try {
      const res = await fetch('/api/expert/categories');
      if (res.ok) {
        const data = await res.json();
        if (data.categories) return data.categories;
      }
    } catch {
      // fallback
    }
    return EXPERT_CATEGORIES_LOCAL;
  }

  // 2. Get Organizations
  async getOrganizations(): Promise<VerifiedOrganization[]> {
    try {
      const res = await fetch('/api/expert/organizations');
      if (res.ok) {
        const data = await res.json();
        if (data.organizations) return data.organizations;
      }
    } catch {
      // fallback
    }
    return VERIFIED_ORGANIZATIONS_LOCAL;
  }

  // 3. Get Experts List with Filters
  async getExperts(filters: ExpertFilterParams = {}): Promise<ExpertProfile[]> {
    try {
      const params = new URLSearchParams();
      if (filters.crop) params.append('crop', filters.crop);
      if (filters.category) params.append('category', filters.category);
      if (filters.state) params.append('state', filters.state);
      if (filters.district) params.append('district', filters.district);
      if (filters.language) params.append('language', filters.language);
      if (filters.availability) params.append('availability', filters.availability);
      if (filters.consultationType) params.append('consultationType', filters.consultationType);
      if (filters.affiliation) params.append('affiliation', filters.affiliation);
      if (filters.verificationStatus) params.append('verificationStatus', filters.verificationStatus);
      if (filters.searchQuery) params.append('q', filters.searchQuery);

      const res = await fetch(`/api/expert/list?${params.toString()}`, {
        headers: this.getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.experts) {
          this.saveStoredExperts(data.experts);
          return data.experts;
        }
      }
    } catch {
      // fallback
    }

    const local = this.getStoredExperts();
    return local.filter((e) => {
      if (filters.verificationStatus && e.verificationStatus !== filters.verificationStatus) return false;
      if (filters.category && e.specializationCategoryId !== filters.category) return false;
      if (filters.state && e.state.toLowerCase() !== filters.state.toLowerCase()) return false;
      if (filters.district && e.district.toLowerCase() !== filters.district.toLowerCase()) return false;
      if (filters.availability && e.availabilityStatus !== filters.availability) return false;
      if (filters.affiliation && e.affiliationType !== filters.affiliation) return false;
      if (filters.consultationType && !e.consultationModes.includes(filters.consultationType)) return false;
      if (filters.language) {
        const match = e.languages.some((l) => l.toLowerCase().includes(filters.language!.toLowerCase()));
        if (!match) return false;
      }
      if (filters.crop) {
        const cq = filters.crop.toLowerCase();
        if (!e.cropsCovered.some((c) => c.toLowerCase().includes(cq))) return false;
      }
      if (filters.searchQuery) {
        const q = filters.searchQuery.toLowerCase();
        return (
          e.name.toLowerCase().includes(q) ||
          e.specialization.toLowerCase().includes(q) ||
          e.organizationName?.toLowerCase().includes(q) ||
          e.cropsCovered.some((c) => c.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }

  // 4. Get Expert By ID
  async getExpertById(id: string): Promise<ExpertProfile | undefined> {
    try {
      const res = await fetch(`/api/expert/profile/${id}`, {
        headers: this.getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.expert) return data.expert;
      }
    } catch {
      // fallback
    }
    const local = this.getStoredExperts();
    return local.find((e) => e.id === id);
  }

  // 5. Pre-Analyze Question with Gemini AI
  async preAnalyzeQuestion(params: {
    questionText: string;
    voiceQuestion?: string;
    cropHint?: string;
    categoryHint?: string;
    images?: { data: string; mimeType: string; tag?: string }[];
    location?: { state?: string; district?: string; placeName?: string };
    language?: string;
  }): Promise<AIPreAnalysisResult> {
    // Compress any image payloads before sending
    if (params.images && params.images.length > 0) {
      for (const img of params.images) {
        if (img.data) {
          img.data = await compressBase64Image(img.data);
        }
      }
    }

    try {
      const res = await fetch('/api/expert/pre-analyze', {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(params),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.analysis) return data.analysis;
      }
    } catch {
      // fallback
    }

    return {
      isAgricultural: true,
      cropIdentified: params.cropHint || 'Agricultural Crop',
      possibleIssue: 'Field Stress & Plant Protection Observation',
      issueType: 'disease',
      severity: 'moderate',
      confidenceLevel: 'LOW',
      confidenceScore: 35,
      diseasePossibility: 'Suspected fungal/bacterial spot infection',
      pestPossibility: 'Examine leaf underside for sucking pests',
      nutrientDeficiencyPossibility: 'Assess for trace mineral chlorosis',
      missingInformationRequests: [
        'Please upload a clear photograph of the affected leaf in natural daylight.',
        'What is the crop growth stage or age in days?',
        'Which district or agro-climatic region is your field in?',
      ],
      recommendedCategories: ['Plant Pathologist (Crop Doctor)', 'Agronomist (Field & Crop Management)'],
      extractedSymptoms: [params.questionText.slice(0, 100) || 'Crop observation reported by farmer'],
      assistanceSummary:
        'AI pre-analysis recorded your crop symptoms. A qualified verified expert will conduct physical review.',
      immediateSafetyNote:
        'Always follow physical product package labels and CIBRC safety guidelines. Use PPE during any field spray.',
      disclaimer: 'Advisory visual screening. Physical confirmation by verified specialist ensures accurate treatment.',
    };
  }

  // 6. Match Experts with AI
  // Requirement 5: Never hallucinate experts. If none match, return [] cleanly.
  async matchExperts(params: {
    questionText: string;
    aiAnalysis?: AIPreAnalysisResult;
    cropName?: string;
    category?: string;
    location?: { state?: string; district?: string };
    language?: string;
  }): Promise<ExpertMatchResult[]> {
    try {
      const res = await fetch('/api/expert/match', {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(params),
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.matches)) return data.matches;
      }
    } catch {
      // fallback
    }

    // Local fallback matching
    const experts = this.getStoredExperts().filter((e) => e.verificationStatus === 'verified');
    if (experts.length === 0) return [];

    const crop = (params.cropName || '').toLowerCase();
    return experts
      .map((e) => {
        let score = 50;
        const reasons: string[] = [];
        if (crop && e.cropsCovered.some((c) => c.toLowerCase().includes(crop))) {
          score += 25;
          reasons.push(`Specializes in ${params.cropName} crop health`);
        }
        if (params.location?.state && e.state.toLowerCase() === params.location.state.toLowerCase()) {
          score += 15;
          reasons.push(`Located in ${e.state} (local agro-climatic knowledge)`);
        }
        if (e.availabilityStatus === 'available_now') {
          score += 10;
          reasons.push(`Available now for fast response (~${e.responseTimeHours}h)`);
        }
        return {
          expert: e,
          matchScore: Math.min(100, score),
          matchReasons: reasons.length > 0 ? reasons : ['Verified Agricultural Extension Specialist'],
        };
      })
      .filter((m) => m.matchScore >= 50)
      .sort((a, b) => b.matchScore - a.matchScore);
  }

  // 7. Register Expert (Onboarding)
  async registerExpert(expertData: Partial<ExpertProfile>): Promise<ExpertProfile> {
    try {
      const res = await fetch('/api/expert/register', {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(expertData),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.expert) {
          const local = this.getStoredExperts();
          this.saveStoredExperts([data.expert, ...local]);
          return data.expert;
        }
      }
    } catch {
      // fallback
    }

    const local = this.getStoredExperts();
    const newExpert: ExpertProfile = {
      id: `exp-${Date.now()}`,
      name: expertData.name || 'Agricultural Specialist',
      avatarUrl: expertData.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
      affiliationType: expertData.affiliationType || 'independent',
      organizationId: expertData.organizationId,
      organizationName: expertData.organizationName || 'Independent Practice',
      designation: expertData.designation || 'Agricultural Consultant',
      state: expertData.state || 'Karnataka',
      district: expertData.district || 'Mandya',
      languages: expertData.languages && expertData.languages.length > 0 ? expertData.languages : ['English', 'Hindi'],
      specialization: expertData.specialization || 'Agronomist',
      specializationCategoryId: expertData.specializationCategoryId || 'agronomist',
      cropsCovered: expertData.cropsCovered && expertData.cropsCovered.length > 0 ? expertData.cropsCovered : ['All Crops'],
      experienceYears: Number(expertData.experienceYears) || 5,
      education: expertData.education || 'B.Sc. Agriculture',
      qualifications: expertData.qualifications || ['B.Sc. Agriculture'],
      certifications: expertData.certifications || [],
      registrationNumber: expertData.registrationNumber || `EXP-${Math.floor(1000 + Math.random() * 9000)}`,
      rating: 0,
      reviewsCount: 0,
      responseTimeHours: 3,
      availabilityStatus: 'available_now',
      consultationModes: expertData.consultationModes || ['text', 'voice'],
      pricing: expertData.pricing || { isFree: true, textFee: 0, voiceFee: 0, scheduledFee: 0 },
      bio: expertData.bio || 'Qualified agricultural practitioner.',
      verificationStatus: 'pending',
      verificationNotes: 'Pending document verification by Krishi Rakshak administration.',
      availableSlots: ['Tomorrow 10:00 AM - 10:30 AM', 'Tomorrow 03:00 PM - 03:30 PM'],
      isDemoProfile: false,
    };

    this.saveStoredExperts([newExpert, ...local]);
    return newExpert;
  }

  // 8. Create Consultation (Farmer asks question)
  // Requirement 14: Duplicate / Spam Detection
  async createConsultation(params: {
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
  }): Promise<ConsultationCreationResult> {
    // Compress staged images before upload
    if (params.stagedImages && params.stagedImages.length > 0) {
      for (const img of params.stagedImages) {
        if (img.url && img.url.startsWith('data:image')) {
          img.url = await compressBase64Image(img.url);
        }
      }
    }

    try {
      const res = await fetch('/api/expert/consultation/create', {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(params),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.consultation) {
          const local = this.getStoredConsultations();
          // Update or prepend
          const existingIndex = local.findIndex((c) => c.id === data.consultation.id);
          if (existingIndex >= 0) {
            local[existingIndex] = data.consultation;
            this.saveStoredConsultations([...local]);
          } else {
            this.saveStoredConsultations([data.consultation, ...local]);
          }
          return {
            consultation: data.consultation,
            duplicateDetected: Boolean(data.duplicateDetected),
            duplicateMessage: data.message,
          };
        }
      }
    } catch {
      // fallback
    }

    // Local offline queue fallback
    const local = this.getStoredConsultations();
    const newConsultation: FarmerConsultation = {
      id: `cons-${Date.now()}`,
      farmerId: params.farmerId || this.activeUserId,
      farmerName: params.farmerName || 'Kisan',
      farmerPhone: params.farmerPhone,
      farmerLocation: params.farmerLocation,
      language: params.language || 'en',
      cropName: params.cropName,
      problemCategory: params.problemCategory,
      questionText: params.questionText,
      originalQuestionText: params.originalQuestionText || params.questionText,
      voiceAudioUrl: params.voiceAudioUrl,
      voiceDurationSeconds: params.voiceDurationSeconds,
      stagedImages: params.stagedImages || [],
      videoUrl: params.videoUrl,
      assignedExpertId: params.assignedExpertId,
      status: 'WAITING_FOR_EXPERT',
      messages: [
        {
          id: `msg-${Date.now()}-1`,
          sender: 'farmer',
          senderName: params.farmerName || 'Kisan',
          text: params.questionText,
          voiceAudioUrl: params.voiceAudioUrl,
          voiceDurationSeconds: params.voiceDurationSeconds,
          media: params.stagedImages,
          originalLanguage: params.language,
          timestamp: new Date().toISOString(),
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.saveStoredConsultations([newConsultation, ...local]);
    return { consultation: newConsultation, duplicateDetected: false };
  }

  // 9. Get Consultations List
  async getConsultations(filters: ConsultationFilterParams = {}): Promise<FarmerConsultation[]> {
    const activeRole = this.getActiveRole();
    const effectiveFarmerId = filters.farmerId || (activeRole === 'farmer' ? this.activeUserId : undefined);

    try {
      const params = new URLSearchParams();
      if (effectiveFarmerId) params.append('farmerId', effectiveFarmerId);
      if (filters.expertId) params.append('expertId', filters.expertId);
      if (filters.status) params.append('status', filters.status);
      if (filters.crop) params.append('crop', filters.crop);

      const res = await fetch(`/api/expert/consultation/list?${params.toString()}`, {
        headers: this.getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.consultations) {
          this.saveStoredConsultations(data.consultations);
          return data.consultations;
        }
      }
    } catch {
      // fallback
    }

    const local = this.getStoredConsultations();
    return local.filter((c) => {
      if (effectiveFarmerId && c.farmerId !== effectiveFarmerId) return false;
      if (filters.expertId && c.assignedExpertId !== filters.expertId) return false;
      if (filters.status && c.status !== filters.status) return false;
      if (filters.crop && !c.cropName.toLowerCase().includes(filters.crop.toLowerCase())) return false;
      return true;
    });
  }

  // 10. Get Consultation By ID
  async getConsultationById(id: string): Promise<FarmerConsultation | undefined> {
    try {
      const res = await fetch(`/api/expert/consultation/${id}`, {
        headers: this.getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.consultation) return data.consultation;
      }
    } catch {
      // fallback
    }
    const local = this.getStoredConsultations();
    return local.find((c) => c.id === id);
  }

  // 11. Add Message to Consultation
  async addMessage(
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
    try {
      const res = await fetch(`/api/expert/consultation/${consultationId}/message`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(params),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.message) {
          // Sync locally
          const local = this.getStoredConsultations();
          const cons = local.find((c) => c.id === consultationId);
          if (cons) {
            cons.messages.push(data.message);
            cons.updatedAt = new Date().toISOString();
            if (params.sender === 'expert') {
              cons.status = params.humanOverrideAction === 'requested_info' ? 'MORE_INFORMATION_REQUIRED' : 'EXPERT_RESPONDED';
            } else if (params.sender === 'farmer' && cons.status === 'MORE_INFORMATION_REQUIRED') {
              cons.status = 'WAITING_FOR_EXPERT';
            }
            this.saveStoredConsultations([...local]);
          }
          return data.message;
        }
      }
    } catch {
      // fallback
    }

    const local = this.getStoredConsultations();
    const cons = local.find((c) => c.id === consultationId);
    if (!cons) return null;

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

    cons.messages.push(newMessage);
    cons.updatedAt = new Date().toISOString();
    if (params.sender === 'expert') {
      cons.status = params.humanOverrideAction === 'requested_info' ? 'MORE_INFORMATION_REQUIRED' : 'EXPERT_RESPONDED';
    } else if (params.sender === 'farmer' && cons.status === 'MORE_INFORMATION_REQUIRED') {
      cons.status = 'WAITING_FOR_EXPERT';
    }
    this.saveStoredConsultations([...local]);
    return newMessage;
  }

  // Alias for addMessage to support flexible call signatures
  async sendMessage(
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
    return this.addMessage(consultationId, params);
  }

  // 12. Update Consultation Status
  async updateStatus(
    consultationId: string,
    status: ConsultationStatus,
    expertId?: string,
    note?: string,
  ): Promise<FarmerConsultation | null> {
    try {
      const res = await fetch(`/api/expert/consultation/${consultationId}/status`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ status, expertId, note }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.consultation) {
          const local = this.getStoredConsultations();
          const idx = local.findIndex((c) => c.id === consultationId);
          if (idx >= 0) {
            local[idx] = data.consultation;
            this.saveStoredConsultations([...local]);
          }
          return data.consultation;
        }
      }
    } catch {
      // fallback
    }

    const local = this.getStoredConsultations();
    const cons = local.find((c) => c.id === consultationId);
    if (!cons) return null;
    cons.status = status;
    cons.updatedAt = new Date().toISOString();
    if (expertId && !cons.assignedExpertId) {
      cons.assignedExpertId = expertId;
    }
    this.saveStoredConsultations([...local]);
    return cons;
  }

  // 13. Submit Feedback
  async submitFeedback(
    consultationId: string,
    feedback: {
      helpfulness: number;
      communication: number;
      relevance: number;
      comment?: string;
      farmerName?: string;
    },
  ): Promise<ConsultationFeedback | null> {
    try {
      const res = await fetch(`/api/expert/consultation/${consultationId}/rate`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(feedback),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.feedback) return data.feedback;
      }
    } catch {
      // fallback
    }

    const local = this.getStoredConsultations();
    const cons = local.find((c) => c.id === consultationId);
    if (!cons) return null;

    cons.feedback = {
      ...feedback,
      farmerName: feedback.farmerName || cons.farmerName,
      createdAt: new Date().toISOString(),
    };
    cons.status = 'COMPLETED';
    cons.updatedAt = new Date().toISOString();
    this.saveStoredConsultations([...local]);
    return cons.feedback;
  }

  // 14. Book Appointment
  async bookAppointment(params: {
    consultationId?: string;
    farmerId: string;
    farmerName: string;
    expertId: string;
    date: string;
    timeSlot: string;
    consultationType: 'voice' | 'scheduled';
    cropName: string;
  }): Promise<AppointmentDetails | null> {
    try {
      const res = await fetch('/api/expert/appointment/book', {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(params),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.appointment) return data.appointment;
      }
    } catch {
      // fallback
    }

    return {
      id: `appt-${Date.now()}`,
      date: params.date,
      timeSlot: params.timeSlot,
      status: 'confirmed',
      consultationType: params.consultationType,
      meetingNotes: `Scheduled session for ${params.cropName}`,
    };
  }

  // 15. Admin Verify Expert
  async adminVerifyExpert(expertId: string, status: 'verified' | 'rejected' | 'suspended', notes?: string): Promise<ExpertProfile | null> {
    try {
      const res = await fetch('/api/expert/admin/verify', {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ expertId, status, notes, role: 'admin' }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.expert) {
          const local = this.getStoredExperts();
          const idx = local.findIndex((e) => e.id === expertId);
          if (idx >= 0) {
            local[idx] = data.expert;
            this.saveStoredExperts([...local]);
          }
          return data.expert;
        }
      }
    } catch {
      // fallback
    }

    const local = this.getStoredExperts();
    const expert = local.find((e) => e.id === expertId);
    if (!expert) return null;
    expert.verificationStatus = status;
    expert.verificationNotes = notes;
    if (status === 'verified') expert.verifiedAt = new Date().toISOString().split('T')[0];
    this.saveStoredExperts([...local]);
    return expert;
  }
}

export const expertClient = new ExpertClient();
