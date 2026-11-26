import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation } from 'wouter';
import {
  Sparkles,
  ShieldCheck,
  ShieldAlert,
  Award,
  Microscope,
  Sprout,
  Bug,
  Apple,
  Layers,
  Droplets,
  Leaf,
  Landmark,
  Heart,
  Star,
  Clock,
  MapPin,
  Languages,
  Calendar,
  Send,
  Camera,
  Mic,
  Volume2,
  CheckCircle2,
  AlertCircle,
  Search,
  Filter,
  ArrowRight,
  ArrowLeft,
  X,
  Plus,
  ChevronRight,
  UserCheck,
  Users,
  FileCheck,
  HelpCircle,
  RefreshCw,
  Share2,
  Download,
  AlertTriangle,
  Zap,
} from 'lucide-react';
import { useI18n } from '@/components/i18n-context';
import { useLocationService } from '@/components/location-context';
import { speakText, stopSpeaking, createSpeechRecognizer } from '@/lib/voice';
import { expertClient } from '@/lib/expert-client';
import type {
  ExpertProfile,
  ExpertCategory,
  VerifiedOrganization,
  FarmerConsultation,
  ConsultationMessage,
  AIPreAnalysisResult,
  StagedMediaItem,
  ExpertFilterParams,
} from '@/lib/expert-types';
import { PLANT_DATABASE } from '@/lib/plant-database';

interface ExpertPageProps {
  initialTab?: 'ask' | 'find' | 'my-questions' | 'expert-desk' | 'admin';
  userName?: string;
}

export const ExpertPage: React.FC<ExpertPageProps> = ({ initialTab = 'ask', userName = 'Kisan' }) => {
  const { t, language } = useI18n();
  const { location } = useLocationService();
  const [, setNavLocation] = useLocation();

  const [activeTab, setActiveTab] = useState<'ask' | 'find' | 'my-questions' | 'expert-desk' | 'admin'>(initialTab);
  const [role, setRole] = useState<'farmer' | 'expert' | 'admin'>('farmer');

  // Core Data State
  const [categories, setCategories] = useState<ExpertCategory[]>([]);
  const [organizations, setOrganizations] = useState<VerifiedOrganization[]>([]);
  const [experts, setExperts] = useState<ExpertProfile[]>([]);
  const [consultations, setConsultations] = useState<FarmerConsultation[]>([]);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [demoMode, setDemoModeState] = useState<boolean>(expertClient.getDemoMode());

  // Selected entities for modals
  const [selectedExpert, setSelectedExpert] = useState<ExpertProfile | null>(null);
  const [activeConsultationId, setActiveConsultationId] = useState<string | null>(null);
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [showRegisterExpertModal, setShowRegisterExpertModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);

  // Load initial data
  const loadData = async () => {
    setLoading(true);
    try {
      const [cats, orgs, exps, cons] = await Promise.all([
        expertClient.getCategories(),
        expertClient.getOrganizations(),
        expertClient.getExperts(),
        expertClient.getConsultations(),
      ]);
      setCategories(cats);
      setOrganizations(orgs);
      setExperts(exps);
      setConsultations(cons);
      setRole(expertClient.getActiveRole());
      setDemoModeState(expertClient.getDemoMode());
    } catch (err) {
      console.error('Error loading expert data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleDemoMode = async () => {
    const next = !demoMode;
    await expertClient.setDemoMode(next);
    setDemoModeState(next);
    await loadData();
    showToast(
      next
        ? 'Demo Mode active (ICAR & State Agricultural University dataset loaded).'
        : 'Production Mode active (Only genuinely registered & verified experts).',
    );
  };

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleRoleChange = (newRole: 'farmer' | 'expert' | 'admin') => {
    setRole(newRole);
    expertClient.setActiveRole(newRole);
    if (newRole === 'expert') setActiveTab('expert-desk');
    else if (newRole === 'admin') setActiveTab('admin');
    else setActiveTab('ask');
    showToast(`Switched view to ${newRole === 'expert' ? 'Expert Desk' : newRole === 'admin' ? 'Admin Portal' : 'Farmer Assistance'}`);
  };

  // Find active consultation if opened
  const activeConsultation = useMemo(() => {
    if (!activeConsultationId) return null;
    return consultations.find((c) => c.id === activeConsultationId) || null;
  }, [activeConsultationId, consultations]);

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-16 px-3 sm:px-4">
      {/* 1. HERO BANNER & STATUTORY SAFEGUARD */}
      <div className="bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-950 text-white rounded-3xl p-5 sm:p-6 shadow-xl border border-emerald-800/80 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" /> Verified ICAR & SAU Expert Network
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-teal-500/20 border border-teal-400/40 text-teal-300 text-[11px] font-bold">
                22 Indian Languages Supported
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight flex items-center gap-2.5">
              <span>🌾 ASK AN EXPERT</span>
            </h1>
            <p className="text-sm sm:text-base text-emerald-200/90 font-medium mt-1 max-w-2xl">
              Get trusted agricultural guidance from verified agronomists, plant pathologists, and soil scientists.
            </p>
          </div>

          {/* Quick Role Switcher Pill & Demo / Production Mode Selector */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 self-start md:self-auto shrink-0">
            <button
              onClick={handleToggleDemoMode}
              className={`px-3 py-1.5 rounded-2xl text-xs font-bold transition-all border flex items-center gap-1.5 shadow-sm ${
                demoMode
                  ? 'bg-amber-400/20 border-amber-400/60 text-amber-200 hover:bg-amber-400/30'
                  : 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200 hover:bg-emerald-500/30'
              }`}
              title="Toggle between Real Production Mode (Genuine database records only) and ICAR/SAU Demo Dataset"
            >
              <span>{demoMode ? '🧪 Demo Mode (ICAR/SAU)' : '🛡️ Production (Real Data)'}</span>
            </button>

            <div className="bg-emerald-900/60 border border-emerald-700/80 p-1.5 rounded-2xl flex items-center gap-1 shadow-inner">
              <button
                onClick={() => handleRoleChange('farmer')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  role === 'farmer' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-emerald-200 hover:text-white'
                }`}
              >
                🌱 Farmer View
              </button>
              <button
                onClick={() => handleRoleChange('expert')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  role === 'expert' ? 'bg-amber-400 text-slate-950 shadow-md' : 'text-emerald-200 hover:text-white'
                }`}
              >
                👨‍🔬 Expert Desk
              </button>
              <button
                onClick={() => handleRoleChange('admin')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  role === 'admin' ? 'bg-teal-400 text-slate-950 shadow-md' : 'text-emerald-200 hover:text-white'
                }`}
              >
                🛡️ Admin
              </button>
            </div>
          </div>
        </div>

        {/* STATUTORY AGRICULTURAL CHEMICAL SAFEGUARD NOTICE */}
        <div className="mt-4 pt-3.5 border-t border-emerald-800/80 flex items-start gap-2.5 text-xs text-emerald-300/90">
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p>
            <strong>Agricultural Safety Protocol:</strong> All expert advice complies with ICAR & CIBRC standards.
            Follow certified container labels for dosages and wear protective equipment. AI pre-analysis provides initial triage, not final chemical prescriptions.
          </p>
        </div>
      </div>

      {/* 2. TOP TABS NAVIGATION */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => {
            setActiveTab('ask');
            setActiveConsultationId(null);
          }}
          className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-black whitespace-nowrap transition-all flex items-center gap-2 shadow-sm ${
            activeTab === 'ask' && !activeConsultationId
              ? 'bg-emerald-600 text-white shadow-emerald-600/30'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-emerald-500'
          }`}
        >
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span>Ask a Question</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('find');
            setActiveConsultationId(null);
          }}
          className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-black whitespace-nowrap transition-all flex items-center gap-2 shadow-sm ${
            activeTab === 'find' && !activeConsultationId
              ? 'bg-emerald-600 text-white shadow-emerald-600/30'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-emerald-500'
          }`}
        >
          <Search className="w-4 h-4 text-teal-400" />
          <span>Find an Expert ({experts.filter((e) => e.verificationStatus === 'verified').length})</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('my-questions');
            setActiveConsultationId(null);
          }}
          className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-black whitespace-nowrap transition-all flex items-center gap-2 shadow-sm relative ${
            activeTab === 'my-questions' && !activeConsultationId
              ? 'bg-emerald-600 text-white shadow-emerald-600/30'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-emerald-500'
          }`}
        >
          <Clock className="w-4 h-4 text-amber-400" />
          <span>My Expert Questions</span>
          {consultations.length > 0 && (
            <span className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 font-black text-[10px] flex items-center justify-center">
              {consultations.length}
            </span>
          )}
        </button>

        {role === 'expert' && (
          <button
            onClick={() => {
              setActiveTab('expert-desk');
              setActiveConsultationId(null);
            }}
            className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-black whitespace-nowrap transition-all flex items-center gap-2 shadow-sm ${
              activeTab === 'expert-desk'
                ? 'bg-amber-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300'
            }`}
          >
            <Microscope className="w-4 h-4" />
            <span>Expert Portal</span>
          </button>
        )}

        {role === 'admin' && (
          <button
            onClick={() => {
              setActiveTab('admin');
              setActiveConsultationId(null);
            }}
            className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-black whitespace-nowrap transition-all flex items-center gap-2 shadow-sm ${
              activeTab === 'admin'
                ? 'bg-teal-700 text-white'
                : 'bg-white dark:bg-slate-900 border border-teal-300 dark:border-teal-800 text-teal-700 dark:text-teal-300'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Admin Quality Desk</span>
          </button>
        )}
      </div>

      {/* 3. ACTIVE VIEW CONTAINER */}
      {activeConsultation ? (
        <ConsultationRoomView
          consultation={activeConsultation}
          onBack={() => setActiveConsultationId(null)}
          onRefresh={loadData}
          onOpenFeedback={() => setShowFeedbackModal(true)}
          currentUserRole={role}
          userName={userName}
          onShowToast={showToast}
        />
      ) : activeTab === 'ask' ? (
        <AskWizardView
          categories={categories}
          experts={experts}
          userName={userName}
          onConsultationCreated={(newCons) => {
            setConsultations((prev) => [newCons, ...prev]);
            setActiveConsultationId(newCons.id);
            showToast('Your question has been submitted to the Expert Network!');
          }}
          onShowToast={showToast}
          onOpenFindExperts={() => setActiveTab('find')}
        />
      ) : activeTab === 'find' ? (
        <FindExpertsView
          experts={experts}
          categories={categories}
          organizations={organizations}
          onSelectExpert={(exp) => setSelectedExpert(exp)}
          onBookAppointment={(exp) => {
            setSelectedExpert(exp);
            setShowAppointmentModal(true);
          }}
          onAskDirect={(exp) => {
            setSelectedExpert(exp);
            setActiveTab('ask');
          }}
          onOpenRegister={() => setShowRegisterExpertModal(true)}
        />
      ) : activeTab === 'my-questions' ? (
        <MyQuestionsView
          consultations={consultations}
          onOpenConsultation={(id) => setActiveConsultationId(id)}
          onOpenAsk={() => setActiveTab('ask')}
        />
      ) : activeTab === 'expert-desk' ? (
        <ExpertDeskView
          consultations={consultations}
          onOpenConsultation={(id) => setActiveConsultationId(id)}
          onRefresh={loadData}
          onShowToast={showToast}
        />
      ) : (
        <AdminDeskView
          experts={experts}
          categories={categories}
          organizations={organizations}
          onRefresh={loadData}
          onShowToast={showToast}
        />
      )}

      {/* 4. MODALS */}

      {/* Expert Profile Modal */}
      {selectedExpert && !showAppointmentModal && (
        <ExpertProfileModal
          expert={selectedExpert}
          onClose={() => setSelectedExpert(null)}
          onBookAppointment={() => setShowAppointmentModal(true)}
          onAskQuestion={() => {
            setActiveTab('ask');
            setSelectedExpert(null);
          }}
        />
      )}

      {/* Appointment Booking Modal */}
      {showAppointmentModal && selectedExpert && (
        <AppointmentBookingModal
          expert={selectedExpert}
          userName={userName}
          onClose={() => setShowAppointmentModal(false)}
          onBooked={(appt) => {
            setShowAppointmentModal(false);
            showToast(`Appointment confirmed with ${selectedExpert.name} on ${appt.date} (${appt.timeSlot})!`);
          }}
        />
      )}

      {/* Expert Onboarding / Registration Modal */}
      {showRegisterExpertModal && (
        <ExpertRegistrationModal
          categories={categories}
          organizations={organizations}
          onClose={() => setShowRegisterExpertModal(false)}
          onRegistered={(newExp) => {
            setExperts((prev) => [newExp, ...prev]);
            setShowRegisterExpertModal(false);
            showToast('Expert registration submitted! Pending administrative verification.');
          }}
        />
      )}

      {/* Feedback / Rating Modal */}
      {showFeedbackModal && activeConsultation && (
        <ConsultationFeedbackModal
          consultation={activeConsultation}
          onClose={() => setShowFeedbackModal(false)}
          onSubmit={(fb) => {
            loadData();
            setShowFeedbackModal(false);
            showToast('Thank you for rating your consultation! Your feedback improves quality.');
          }}
        />
      )}

      {/* Toast Notification Bar */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-50 bg-slate-950 text-white border border-emerald-500/50 shadow-2xl px-4 py-3 rounded-2xl flex items-center gap-2.5 max-w-sm text-xs sm:text-sm font-bold"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// =========================================================================
// SUB-VIEW 1: ASK A QUESTION WIZARD (FARMER FRIENDLY, MULTILINGUAL & VOICE)
// =========================================================================
interface AskWizardViewProps {
  categories: ExpertCategory[];
  experts: ExpertProfile[];
  userName: string;
  onConsultationCreated: (cons: FarmerConsultation) => void;
  onShowToast: (msg: string) => void;
  onOpenFindExperts: () => void;
}

const AskWizardView: React.FC<AskWizardViewProps> = ({
  categories,
  experts,
  userName,
  onConsultationCreated,
  onShowToast,
  onOpenFindExperts,
}) => {
  const { t, language } = useI18n();
  const { location } = useLocationService();

  const [cropName, setCropName] = useState('Tomato');
  const [selectedCategory, setSelectedCategory] = useState('plant-pathologist');
  const [questionText, setQuestionText] = useState('');
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [voiceAudioData, setVoiceAudioData] = useState<string | null>(null);
  const [stagedImages, setStagedImages] = useState<StagedMediaItem[]>([]);
  const [activeImageTag, setActiveImageTag] = useState<StagedMediaItem['tag']>('leaf');
  const [selectedExpertId, setSelectedExpertId] = useState<string>('');

  // AI Pre-Analysis & Matching State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<AIPreAnalysisResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Voice speech recognizer
  const speechRecognizerRef = useRef<any>(null);

  const toggleVoiceRecording = () => {
    if (isRecordingVoice) {
      speechRecognizerRef.current?.stop();
      setIsRecordingVoice(false);
      return;
    }

    const rec = createSpeechRecognizer(language, {
      onResult: (transcribed: string) => {
        setQuestionText((prev) => (prev ? `${prev} ${transcribed}` : transcribed));
      },
      onError: (err: any) => {
        onShowToast(`Microphone: ${err?.error || err}`);
        setIsRecordingVoice(false);
      },
      onEnd: () => {
        setIsRecordingVoice(false);
      },
    });

    if (rec) {
      speechRecognizerRef.current = rec;
      rec.start();
      setIsRecordingVoice(true);
      onShowToast('Listening... Speak your crop problem in your language.');
    }
  };

  // Image Upload with Low-bandwidth compression & photo tagging
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const compressedBase64 = await expertClient.compressImageForLowBandwidth(file);
        const newItem: StagedMediaItem = {
          id: `img-${Date.now()}-${i}`,
          url: compressedBase64,
          tag: activeImageTag,
          caption: `${activeImageTag.toUpperCase()} photo of ${cropName}`,
          mimeType: 'image/jpeg',
        };
        setStagedImages((prev) => [...prev, newItem].slice(0, 4));
      } catch (err) {
        onShowToast('Could not process photo. Please try a standard JPG/PNG image.');
      }
    }
    e.target.value = '';
  };

  const removePhoto = (id: string) => {
    setStagedImages((prev) => prev.filter((img) => img.id !== id));
  };

  // Run AI Pre-Analysis Check
  const handleRunAiCheck = async () => {
    if (!questionText.trim() && stagedImages.length === 0) {
      onShowToast('Please type or speak your problem, or upload at least one crop photo.');
      return;
    }

    setIsAnalyzing(true);
    try {
      const result = await expertClient.preAnalyzeQuestion({
        questionText,
        cropHint: cropName,
        categoryHint: selectedCategory,
        images: stagedImages.map((img) => ({ data: img.url, mimeType: 'image/jpeg', tag: img.tag })),
        location: location ? { state: location.state, district: location.district, placeName: location.placeName } : undefined,
        language,
      });
      setAiAnalysis(result);

      // Auto match top expert
      const matches = await expertClient.matchExperts({
        questionText,
        aiAnalysis: result,
        cropName,
        category: selectedCategory,
        location: location ? { state: location.state, district: location.district } : undefined,
        language,
      });

      if (matches.length > 0 && !selectedExpertId) {
        setSelectedExpertId(matches[0].expert.id);
      }
    } catch (err) {
      console.error('AI check error:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Final Consultation Submission
  const handleSubmitConsultation = async () => {
    if (!questionText.trim() && stagedImages.length === 0) {
      onShowToast('Please provide a question or upload a crop photo.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await expertClient.createConsultation({
        farmerId: expertClient.getUserId(),
        farmerName: userName || 'Kisan',
        farmerLocation: {
          state: location?.state || 'Karnataka',
          district: location?.district || 'Mandya',
          placeName: location?.placeName || 'Local Farm',
        },
        language,
        cropName: cropName || 'Field Crop',
        problemCategory: selectedCategory,
        questionText: questionText.trim() || 'Visual diagnosis requested from crop photos.',
        stagedImages,
        assignedExpertId: selectedExpertId || undefined,
      });

      if (result.duplicateDetected) {
        onShowToast(result.duplicateMessage || 'Resuming your existing active consultation thread.');
      } else {
        onShowToast('Question submitted to Expert Network successfully.');
      }

      onConsultationCreated(result.consultation);
    } catch (err) {
      onShowToast('Failed to submit consultation. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* Left 2 Cols: Interactive Farmer Wizard Form */}
      <div className="lg:col-span-2 space-y-4">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                STEP 1 OF 3 &bull; PROBLEM DETAILS
              </span>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                Describe Your Crop Issue 📝
              </h2>
            </div>
            <button
              onClick={onOpenFindExperts}
              className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
            >
              <span>Or Choose Expert Directly</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Crop & Category Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 block">
                Crop Name / Variety
              </label>
              <input
                type="text"
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                placeholder="e.g. Tomato, Paddy, Cotton, Ragi"
                className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 block">
                Problem Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Question Text Area with Multilingual Voice Button */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <span>What are you observing in your field?</span>
              </label>
              <button
                type="button"
                onClick={toggleVoiceRecording}
                className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all ${
                  isRecordingVoice
                    ? 'bg-rose-500 text-white animate-pulse'
                    : 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25'
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                <span>{isRecordingVoice ? '🔴 Stop Listening' : '🎙️ Speak (22 Languages)'}</span>
              </button>
            </div>
            <textarea
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="e.g. My tomato leaves have concentric brown spots with yellow borders. It started 3 days after heavy rains. What treatment should I apply?"
              rows={3}
              className="w-full p-3.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Multi-Photo & Botanical Tagging Upload */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Attach Crop Photos (Max 4 &bull; Close-up, Leaf, Stem, Fruit)
              </label>
              <span className="text-[11px] text-slate-500 font-semibold">Low-Bandwidth Optimized</span>
            </div>

            {/* Botanical Tag Selector */}
            <div className="flex items-center gap-1.5 flex-wrap mb-3">
              {(['leaf', 'flower', 'fruit', 'stem', 'pest', 'soil', 'full_plant'] as const).map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setActiveImageTag(tag)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-bold uppercase transition-all ${
                    activeImageTag === tag
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  {tag.replace('_', ' ')}
                </button>
              ))}
            </div>

            {/* Photo Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {stagedImages.map((img) => (
                <div
                  key={img.id}
                  className="relative aspect-square rounded-2xl overflow-hidden border-2 border-emerald-500 bg-slate-100 dark:bg-slate-800 group shadow-sm"
                >
                  <img src={img.url} alt={img.caption} className="w-full h-full object-cover" />
                  <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-md bg-black/75 text-[10px] font-black text-white uppercase">
                    {img.tag}
                  </span>
                  <button
                    type="button"
                    onClick={() => removePhoto(img.id)}
                    className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center shadow hover:scale-110 transition-transform"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {stagedImages.length < 4 && (
                <label className="aspect-square rounded-2xl border-2 border-dashed border-emerald-400 dark:border-emerald-700 hover:border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 flex flex-col items-center justify-center gap-1.5 cursor-pointer p-2 text-center transition-all hover:scale-[1.02]">
                  <Camera className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 leading-tight">
                    Add Photo ({activeImageTag})
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
              💡 Tip: Take clear photos in natural morning light. Include both close-ups of spots and the overall plant.
            </p>
          </div>

          {/* AI Pre-Analysis Trigger */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleRunAiCheck}
              disabled={isAnalyzing || (!questionText.trim() && stagedImages.length === 0)}
              className="w-full sm:w-auto px-4 py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-transform active:scale-95 disabled:opacity-50"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>AI Pre-Analyzing Symptoms...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Run AI Pre-Analysis & Expert Match</span>
                </>
              )}
            </button>

            <span className="text-xs text-slate-500 font-semibold text-center sm:text-right">
              Free consultation &bull; ICAR standard response
            </span>
          </div>
        </div>

        {/* AI PRE-ANALYSIS RESULTS CARD (IF GENERATED) */}
        {aiAnalysis && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-emerald-500/10 via-teal-500/10 to-slate-900/40 border-2 border-emerald-500/40 rounded-3xl p-5 shadow-md space-y-3"
          >
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                <Sparkles className="w-3.5 h-3.5" /> AI Pre-Analysis Insight
              </span>
              <div className="flex items-center gap-1.5">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider border ${
                    aiAnalysis.confidenceLevel === 'HIGH'
                      ? 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-500/40'
                      : aiAnalysis.confidenceLevel === 'MEDIUM'
                      ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-500/40'
                      : aiAnalysis.confidenceLevel === 'LOW'
                      ? 'bg-orange-500/20 text-orange-800 dark:text-orange-300 border-orange-500/40'
                      : 'bg-rose-500/20 text-rose-800 dark:text-rose-300 border-rose-500/40'
                  }`}
                >
                  Confidence: {aiAnalysis.confidenceLevel.replace('_', ' ')} ({aiAnalysis.confidenceScore}%)
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                    aiAnalysis.severity === 'high' || aiAnalysis.severity === 'critical'
                      ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/40'
                      : 'bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/40'
                  }`}
                >
                  Severity: {aiAnalysis.severity}
                </span>
              </div>
            </div>

            {/* Non-Agricultural Image Warning */}
            {!aiAnalysis.isAgricultural ? (
              <div className="p-4 rounded-2xl bg-rose-500/15 border-2 border-rose-500/40 text-rose-900 dark:text-rose-200 text-xs sm:text-sm flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="block font-black text-rose-700 dark:text-rose-300">
                    Non-Agricultural Subject Detected
                  </strong>
                  <p className="mt-1">
                    {aiAnalysis.nonAgriculturalReason ||
                      'The uploaded photo does not appear to contain a crop, plant, or field subject.'}
                  </p>
                  <p className="mt-1 font-semibold text-rose-800 dark:text-rose-300">
                    Please send a clear crop or plant image so an agricultural expert can help you.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div className="space-y-1.5">
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    Suspected: {aiAnalysis.possibleIssue} ({aiAnalysis.cropIdentified})
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-emerald-200/90 font-medium">
                    {aiAnalysis.assistanceSummary}
                  </p>
                </div>

                {/* Blurry Image Advisory */}
                {aiAnalysis.isImageUnclear && (
                  <div className="p-3 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <strong>Image Quality Notice:</strong>{' '}
                      {aiAnalysis.unclearReason ||
                        'Please upload a clearer image showing the affected part of the plant for maximum diagnostic accuracy.'}
                    </div>
                  </div>
                )}

                {/* Missing Information Requests */}
                {aiAnalysis.missingInformationRequests && aiAnalysis.missingInformationRequests.length > 0 && (
                  <div className="bg-white/70 dark:bg-slate-900/70 p-3.5 rounded-2xl border border-amber-500/30 text-xs space-y-1.5">
                    <strong className="text-amber-800 dark:text-amber-300 font-bold block flex items-center gap-1">
                      <HelpCircle className="w-4 h-4" /> Requested Details to Assist Human Expert:
                    </strong>
                    <ul className="list-disc list-inside text-slate-700 dark:text-slate-300 space-y-1">
                      {aiAnalysis.missingInformationRequests.map((req, idx) => (
                        <li key={idx} className="font-medium">
                          {req}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {aiAnalysis.extractedSymptoms.length > 0 && (
                  <div className="bg-white/60 dark:bg-slate-900/60 p-3 rounded-2xl border border-emerald-500/20 text-xs space-y-1">
                    <strong className="text-slate-900 dark:text-emerald-300 font-bold block">
                      Identified Visual Symptoms:
                    </strong>
                    <ul className="list-disc list-inside text-slate-600 dark:text-slate-300 space-y-0.5">
                      {aiAnalysis.extractedSymptoms.map((sym, idx) => (
                        <li key={idx}>{sym}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="p-3 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Immediate Protective Action:</strong> {aiAnalysis.immediateSafetyNote}
                  </span>
                </div>
              </>
            )}
          </motion.div>
        )}
      </div>

      {/* Right Col: Verified Expert Matching & Final Submission */}
      <div className="space-y-4">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-emerald-600" />
              <span>Assigned Expert</span>
            </h3>
            <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">100% Free</span>
          </div>

          {/* Expert selection list */}
          <div className="space-y-2.5">
            {experts.filter((e) => e.verificationStatus === 'verified').length === 0 ? (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-center space-y-2">
                <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
                <h4 className="text-xs font-black text-slate-900 dark:text-white">
                  No verified expert matching your problem is currently available online.
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Your question will be queued in the Expert Desk, and an accredited specialist will respond during consultation hours.
                </p>
              </div>
            ) : (
              experts
                .filter((e) => e.verificationStatus === 'verified')
                .slice(0, 3)
                .map((exp) => {
                  const isSelected = selectedExpertId === exp.id || (!selectedExpertId && exp.id === 'exp-101');
                  return (
                    <div
                      key={exp.id}
                      onClick={() => setSelectedExpertId(exp.id)}
                      className={`p-3 rounded-2xl border-2 cursor-pointer transition-all ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-500/10 shadow-sm'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={exp.avatarUrl}
                          alt={exp.name}
                          className="w-11 h-11 rounded-xl object-cover border border-emerald-500/40 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-black text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                              {exp.name}
                            </h4>
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          </div>
                          <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold truncate">
                            {exp.specialization}
                          </p>
                          <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                            <span>{exp.organizationName || exp.state}</span>
                            <span>&bull;</span>
                            <span className="flex items-center gap-0.5 text-amber-500 font-bold">
                              <Star className="w-3 h-3 fill-amber-500" /> {exp.rating}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
            )}
          </div>

          {/* Final Submit Action */}
          <button
            type="button"
            onClick={handleSubmitConsultation}
            disabled={isSubmitting || (!questionText.trim() && stagedImages.length === 0)}
            className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 active:scale-95 transition-all disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Submitting Consultation...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Submit to Verified Expert</span>
              </>
            )}
          </button>

          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-[11px] text-slate-600 dark:text-slate-400 space-y-1">
            <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-amber-500" />
              <span>Response Timeline:</span>
            </div>
            <p>
              Verified experts usually respond within 1-3 hours. You will receive an AI translated summary and notification as soon as the agronomist replies.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// SUB-VIEW 2: FIND AN EXPERT DIRECTORY (FILTERS, SEARCH & PROFILES)
// =========================================================================
interface FindExpertsViewProps {
  experts: ExpertProfile[];
  categories: ExpertCategory[];
  organizations: VerifiedOrganization[];
  onSelectExpert: (exp: ExpertProfile) => void;
  onBookAppointment: (exp: ExpertProfile) => void;
  onAskDirect: (exp: ExpertProfile) => void;
  onOpenRegister: () => void;
}

const FindExpertsView: React.FC<FindExpertsViewProps> = ({
  experts,
  categories,
  organizations,
  onSelectExpert,
  onBookAppointment,
  onAskDirect,
  onOpenRegister,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedState, setSelectedState] = useState<string>('all');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('all');
  const [onlyAvailableNow, setOnlyAvailableNow] = useState(false);

  // States in India with prominent ICAR / SAU centres
  const statesList = ['Karnataka', 'Maharashtra', 'Punjab', 'Tamil Nadu', 'Rajasthan', 'West Bengal', 'Uttar Pradesh'];

  const filteredExperts = useMemo(() => {
    return experts.filter((e) => {
      if (selectedCategory !== 'all' && e.specializationCategoryId !== selectedCategory) return false;
      if (selectedState !== 'all' && e.state.toLowerCase() !== selectedState.toLowerCase()) return false;
      if (selectedLanguage !== 'all') {
        const hasLang = e.languages.some((l) => l.toLowerCase() === selectedLanguage.toLowerCase());
        if (!hasLang) return false;
      }
      if (onlyAvailableNow && e.availabilityStatus !== 'available_now') return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          e.name.toLowerCase().includes(q) ||
          e.specialization.toLowerCase().includes(q) ||
          e.cropsCovered.some((c) => c.toLowerCase().includes(q)) ||
          e.organizationName?.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [experts, selectedCategory, selectedState, selectedLanguage, onlyAvailableNow, searchQuery]);

  return (
    <div className="space-y-4">
      {/* Search and Filters Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by crop (e.g. Tomato, Cotton, Ragi), doctor name, or university..."
              className="w-full pl-9 pr-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <button
            onClick={onOpenRegister}
            className="w-full sm:w-auto px-4 py-2.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:bg-emerald-500/25 shrink-0"
          >
            <Award className="w-4 h-4" />
            <span>Join as an Expert</span>
          </button>
        </div>

        {/* Dropdowns row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200"
          >
            <option value="all">All Disciplines</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={selectedState}
            onChange={(e) => setSelectedState(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200"
          >
            <option value="all">All States</option>
            {statesList.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200"
          >
            <option value="all">All Languages</option>
            <option value="kannada">Kannada</option>
            <option value="hindi">Hindi</option>
            <option value="marathi">Marathi</option>
            <option value="tamil">Tamil</option>
            <option value="punjabi">Punjabi</option>
            <option value="bengali">Bengali</option>
            <option value="english">English</option>
          </select>

          <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs font-bold cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onlyAvailableNow}
              onChange={(e) => setOnlyAvailableNow(e.target.checked)}
              className="rounded text-emerald-600 focus:ring-emerald-500"
            />
            <span>🟢 Available Now</span>
          </label>
        </div>
      </div>

      {/* Experts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredExperts.map((exp) => (
          <div
            key={exp.id}
            className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-start gap-3.5">
                <img
                  src={exp.avatarUrl}
                  alt={exp.name}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-emerald-500/40 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h3 className="text-base font-black text-slate-900 dark:text-white truncate">
                      {exp.name}
                    </h3>
                    {exp.verificationStatus === 'verified' && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[10px] font-black uppercase flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" /> Verified
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">
                    {exp.specialization}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate">
                    {exp.organizationName || `${exp.district}, ${exp.state}`}
                  </p>
                </div>
              </div>

              {/* Badges strip: Experience, Rating, Response Time */}
              <div className="grid grid-cols-3 gap-2 bg-slate-50 dark:bg-slate-800/70 p-2.5 rounded-2xl text-center text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Experience</span>
                  <strong className="text-slate-900 dark:text-white font-extrabold">{exp.experienceYears} Years</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Rating</span>
                  <strong className="text-amber-500 font-extrabold flex items-center justify-center gap-0.5">
                    <Star className="w-3.5 h-3.5 fill-amber-500" /> {exp.rating} ({exp.reviewsCount})
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Response</span>
                  <strong className="text-emerald-600 dark:text-emerald-400 font-extrabold">~{exp.responseTimeHours} hrs</strong>
                </div>
              </div>

              {/* Crops Covered Chips */}
              <div>
                <span className="text-[11px] font-bold text-slate-500 uppercase block mb-1">Crops Covered:</span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {exp.cropsCovered.slice(0, 4).map((crop, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 text-[11px] font-bold"
                    >
                      {crop}
                    </span>
                  ))}
                  {exp.cropsCovered.length > 4 && (
                    <span className="text-[10px] text-slate-500 font-bold">
                      +{exp.cropsCovered.length - 4} more
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
              <button
                onClick={() => onSelectExpert(exp)}
                className="flex-1 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold text-xs transition-colors text-center"
              >
                View Profile & Credentials
              </button>
              <button
                onClick={() => onAskDirect(exp)}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center gap-1.5 shadow-sm transition-transform active:scale-95"
              >
                <span>Ask Question</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredExperts.length === 0 && (
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-3">
          <HelpCircle className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">No experts match your filter criteria</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Try resetting your state or discipline filter, or search for broader crop names like "Paddy" or "Vegetables".
          </p>
        </div>
      )}
    </div>
  );
};

// =========================================================================
// SUB-VIEW 3: MY QUESTIONS (FARMER CONSULTATION HISTORY & THREADS)
// =========================================================================
interface MyQuestionsViewProps {
  consultations: FarmerConsultation[];
  onOpenConsultation: (id: string) => void;
  onOpenAsk: () => void;
}

const MyQuestionsView: React.FC<MyQuestionsViewProps> = ({
  consultations,
  onOpenConsultation,
  onOpenAsk,
}) => {
  const getStatusBadge = (status: FarmerConsultation['status'] | string) => {
    const s = (status || '').toUpperCase();
    switch (s) {
      case 'EXPERT_RESPONDED':
        return (
          <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40 text-xs font-black flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Expert Responded
          </span>
        );
      case 'WAITING_FOR_EXPERT':
        return (
          <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/40 text-xs font-bold flex items-center gap-1 animate-pulse">
            <Clock className="w-3.5 h-3.5" /> Waiting for Expert
          </span>
        );
      case 'MORE_INFORMATION_REQUIRED':
        return (
          <span className="px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/40 text-xs font-bold flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" /> More Info Required
          </span>
        );
      case 'ACCEPTED':
      case 'ACTIVE':
        return (
          <span className="px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-700 dark:text-blue-300 border border-blue-500/40 text-xs font-bold flex items-center gap-1">
            <UserCheck className="w-3.5 h-3.5" /> Consultation Active
          </span>
        );
      case 'AI_ANALYZING':
        return (
          <span className="px-2.5 py-1 rounded-full bg-teal-500/20 text-teal-700 dark:text-teal-300 border border-teal-500/40 text-xs font-bold flex items-center gap-1 animate-pulse">
            <Sparkles className="w-3.5 h-3.5" /> AI Analyzing
          </span>
        );
      case 'MATCHING_EXPERT':
        return (
          <span className="px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/40 text-xs font-bold flex items-center gap-1">
            <Search className="w-3.5 h-3.5" /> Matching Specialist
          </span>
        );
      case 'COMPLETED':
        return (
          <span className="px-2.5 py-1 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Completed
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="px-2.5 py-1 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 text-xs font-bold">
            Cancelled
          </span>
        );
      case 'FAILED':
        return (
          <span className="px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-700 text-xs font-bold">
            Submission Failed
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full bg-teal-500/20 text-teal-700 dark:text-teal-300 text-xs font-bold">
            Submitted
          </span>
        );
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-black text-slate-900 dark:text-white">
          My Expert Consultations ({consultations.length})
        </h2>
        <button
          onClick={onOpenAsk}
          className="px-3.5 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>New Question</span>
        </button>
      </div>

      {consultations.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 p-10 rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-600 mx-auto flex items-center justify-center">
            <Sprout className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white">No Consultations Yet</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Got crop disease, yellow leaves, or pest issues? Ask a verified agricultural specialist today.
            </p>
          </div>
          <button
            onClick={onOpenAsk}
            className="px-5 py-2.5 rounded-2xl bg-emerald-600 text-white font-black text-xs inline-flex items-center gap-2 shadow-md"
          >
            <span>Ask Your First Question</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {consultations.map((cons) => (
            <div
              key={cons.id}
              onClick={() => onOpenConsultation(cons.id)}
              className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all cursor-pointer space-y-3 hover:border-emerald-500"
            >
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-black text-sm text-slate-900 dark:text-white">
                    🌾 {cons.cropName}
                  </span>
                  <span className="text-xs text-slate-400">&bull;</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {new Date(cons.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>
                {getStatusBadge(cons.status)}
              </div>

              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 font-medium line-clamp-2">
                "{cons.questionText}"
              </p>

              {/* AI Pre-Analysis Badge & Assigned Expert Preview */}
              <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  {cons.assignedExpertName ? (
                    <span className="flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400">
                      <ShieldCheck className="w-3.5 h-3.5" /> {cons.assignedExpertName}
                    </span>
                  ) : (
                    <span className="text-slate-400">Matching Expert...</span>
                  )}
                </div>

                <div className="flex items-center gap-1 text-emerald-600 font-bold">
                  <span>Open Consultation Room</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// =========================================================================
// SUB-VIEW 4: CONSULTATION ROOM / THREAD INTERFACE
// =========================================================================
interface ConsultationRoomViewProps {
  consultation: FarmerConsultation;
  onBack: () => void;
  onRefresh: () => void;
  onOpenFeedback: () => void;
  currentUserRole: 'farmer' | 'expert' | 'admin';
  userName: string;
  onShowToast: (msg: string) => void;
}

const ConsultationRoomView: React.FC<ConsultationRoomViewProps> = ({
  consultation,
  onBack,
  onRefresh,
  onOpenFeedback,
  currentUserRole,
  userName,
  onShowToast,
}) => {
  const { t, language } = useI18n();
  const [replyText, setReplyText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isListeningVoice, setIsListeningVoice] = useState(false);
  const [stagedReplyImages, setStagedReplyImages] = useState<StagedMediaItem[]>([]);
  const [overrideAction, setOverrideAction] = useState<'confirmed' | 'corrected' | 'rejected' | 'requested_info' | null>(null);
  const [showOriginalMap, setShowOriginalMap] = useState<Record<string, boolean>>({});
  const recognizerRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isTerminal = consultation.status === 'COMPLETED' || consultation.status === 'CANCELLED';

  const handleSpeakMessage = (text: string, lang = 'en') => {
    speakText(text, lang as any);
  };

  const handleUploadReplyPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    for (let i = 0; i < files.length; i++) {
      try {
        const compressed = await expertClient.compressImageForLowBandwidth(files[i]);
        setStagedReplyImages((prev) => [
          ...prev,
          {
            id: `reply-img-${Date.now()}-${i}`,
            url: compressed,
            tag: 'leaf',
            caption: 'Follow-up field observation',
            mimeType: 'image/jpeg',
          },
        ]);
      } catch {
        onShowToast('Could not process photo.');
      }
    }
    e.target.value = '';
  };

  const toggleVoiceReply = () => {
    if (isListeningVoice) {
      recognizerRef.current?.stop();
      setIsListeningVoice(false);
      return;
    }
    const rec = createSpeechRecognizer(language, {
      onResult: (transcribed: string) => {
        setReplyText((prev) => (prev ? `${prev} ${transcribed}` : transcribed));
      },
      onError: (err: any) => {
        onShowToast(`Microphone: ${err?.error || err}`);
        setIsListeningVoice(false);
      },
      onEnd: () => {
        setIsListeningVoice(false);
      },
    });
    if (rec) {
      recognizerRef.current = rec;
      rec.start();
      setIsListeningVoice(true);
      onShowToast('Listening... Speak your response.');
    }
  };

  const handleAcceptConsultation = async () => {
    try {
      await expertClient.updateStatus(consultation.id, 'ACCEPTED');
      onRefresh();
      onShowToast('Consultation request accepted. Case is now active.');
    } catch {
      onShowToast('Could not accept consultation.');
    }
  };

  const handleCompleteConsultation = async () => {
    try {
      await expertClient.updateStatus(consultation.id, 'COMPLETED', undefined, 'Case solved and completed by agricultural specialist.');
      onRefresh();
      onShowToast('Consultation marked as completed.');
    } catch {
      onShowToast('Could not update status.');
    }
  };

  const handleSendReply = async () => {
    if (!replyText.trim() && stagedReplyImages.length === 0) return;

    setIsSending(true);
    try {
      await expertClient.sendMessage(consultation.id, {
        sender: currentUserRole === 'expert' ? 'expert' : 'farmer',
        senderName: currentUserRole === 'expert' ? consultation.assignedExpertName || 'Agronomist' : userName || 'Kisan',
        text: replyText.trim() || (stagedReplyImages.length > 0 ? 'Attached field observation photo.' : ''),
        originalLanguage: language,
        media: stagedReplyImages.length > 0 ? stagedReplyImages : undefined,
        isHumanOverride: currentUserRole === 'expert' ? Boolean(overrideAction) : undefined,
        humanOverrideAction: currentUserRole === 'expert' && overrideAction ? overrideAction : undefined,
      });

      setReplyText('');
      setStagedReplyImages([]);
      setOverrideAction(null);
      onRefresh();
      onShowToast('Message sent successfully.');
    } catch (err) {
      onShowToast('Could not send message. Please retry.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Bar with Back Button */}
      <div className="flex items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-emerald-600"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Questions</span>
        </button>

        <div className="flex items-center gap-2">
          {consultation.status.toLowerCase().includes('responded') && (
            <button
              onClick={onOpenFeedback}
              className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black flex items-center gap-1 shadow-sm"
            >
              <Star className="w-3.5 h-3.5 fill-slate-950" />
              <span>Rate Consultation</span>
            </button>
          )}

          <span className="px-3 py-1 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
            {consultation.cropName} &bull; Case #{consultation.id.slice(-4)}
          </span>
        </div>
      </div>

      {/* AI Pre-Analysis Banner (Assistance Layer) */}
      {consultation.aiPreAnalysis && (
        <div className="bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-950 text-white p-4 sm:p-5 rounded-3xl border border-emerald-700/80 shadow-md space-y-2">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-black text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Krishi AI Pre-Analysis Assist
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[11px] px-2 py-0.5 rounded-md bg-emerald-800/80 text-emerald-200 font-bold uppercase">
                Confidence: {consultation.aiPreAnalysis.confidenceLevel || 'EVALUATED'}
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded-md bg-emerald-800 text-emerald-200 font-bold uppercase">
                Severity: {consultation.aiPreAnalysis.severity}
              </span>
            </div>
          </div>
          <p className="text-xs sm:text-sm font-medium text-emerald-100">
            <strong>Suspected:</strong> {consultation.aiPreAnalysis.possibleIssue} &bull; {consultation.aiPreAnalysis.assistanceSummary}
          </p>
          <div className="text-[11px] text-amber-300 font-bold flex items-center gap-1">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            <span>{consultation.aiPreAnalysis.immediateSafetyNote}</span>
          </div>
        </div>
      )}

      {/* Attached Crop Images Carousel */}
      {consultation.stagedImages && consultation.stagedImages.length > 0 && (
        <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <span className="text-xs font-bold text-slate-500 uppercase block">
            Field Evidence Photos ({consultation.stagedImages.length})
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {consultation.stagedImages.map((img) => (
              <div key={img.id} className="relative aspect-square rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700">
                <img src={img.url} alt={img.caption} className="w-full h-full object-cover" />
                <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/70 text-[10px] font-black text-white uppercase">
                  {img.tag}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Message Thread */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="text-sm font-black text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-2">
          <span>Consultation Dialogue</span>
        </h3>

        <div className="space-y-3.5">
          {consultation.messages.map((msg) => {
            const isMe =
              (currentUserRole === 'farmer' && msg.sender === 'farmer') ||
              (currentUserRole === 'expert' && msg.sender === 'expert');
            const isShowingOriginal = Boolean(showOriginalMap[msg.id]);

            return (
              <div
                key={msg.id}
                className={`p-4 rounded-3xl space-y-2 text-xs sm:text-sm ${
                  msg.isAiSummary
                    ? 'bg-amber-500/15 border-2 border-amber-500/40 text-slate-900 dark:text-amber-100 ml-0 mr-auto max-w-xl'
                    : msg.sender === 'expert'
                    ? 'bg-emerald-500/15 border border-emerald-500/40 text-slate-900 dark:text-white ml-0 mr-auto max-w-xl'
                    : msg.sender === 'system'
                    ? 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 text-center mx-auto max-w-md'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white ml-auto mr-0 max-w-xl'
                }`}
              >
                <div className="flex items-center justify-between gap-2 border-b border-black/10 dark:border-white/10 pb-1.5 flex-wrap">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {msg.sender === 'expert' && <ShieldCheck className="w-4 h-4 text-emerald-500" />}
                    {msg.isAiSummary && <Sparkles className="w-4 h-4 text-amber-500" />}
                    <span className="font-black text-xs">{msg.senderName}</span>
                    {msg.isAiSummary && (
                      <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-800 dark:text-amber-300 text-[9px] font-black uppercase">
                        AI-GENERATED SUMMARY
                      </span>
                    )}
                    {msg.isHumanOverride && (
                      <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-[9px] font-black uppercase">
                        HUMAN OVERRIDE: {msg.humanOverrideAction?.toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {msg.originalText && msg.originalText !== msg.text && (
                      <button
                        type="button"
                        onClick={() => setShowOriginalMap((prev) => ({ ...prev, [msg.id]: !prev[msg.id] }))}
                        className="text-[10px] text-emerald-700 dark:text-emerald-300 font-bold hover:underline"
                      >
                        {isShowingOriginal ? 'Show Translated' : 'Show Original'}
                      </button>
                    )}
                    <button
                      onClick={() => handleSpeakMessage(isShowingOriginal ? msg.originalText || msg.text : msg.text, msg.originalLanguage)}
                      className="p-1 text-slate-500 hover:text-emerald-500"
                      title="Listen with voice"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[10px] text-slate-400">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>

                <div className="whitespace-pre-line leading-relaxed font-medium">
                  {isShowingOriginal ? (msg.originalText || msg.text) : msg.text}
                </div>

                {msg.media && msg.media.length > 0 && (
                  <div className="flex items-center gap-2 pt-1 flex-wrap">
                    {msg.media.map((m) => (
                      <div key={m.id} className="w-20 h-20 rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700">
                        <img src={m.url} alt={m.caption || 'Attached photo'} className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* More Information Required Banner for Farmer */}
        {(consultation.status === 'MORE_INFORMATION_REQUIRED' || (consultation.status as string) === 'info_requested') && (
          <div className="p-3.5 rounded-2xl bg-amber-500/15 border-2 border-amber-500/40 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong className="block font-bold">More Information Requested by Specialist</strong>
              <span>Please type your answer or clarify field observations below so the specialist can finalize your prescription.</span>
            </div>
          </div>
        )}

        {/* Expert Override & Action Bar (Visible only to Expert role) */}
        {currentUserRole === 'expert' && !isTerminal && (
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Expert Lifecycle Actions:</span>
              <div className="flex items-center gap-2">
                {consultation.status === 'WAITING_FOR_EXPERT' && (
                  <button
                    onClick={handleAcceptConsultation}
                    className="px-3 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm"
                  >
                    ✅ Accept Case
                  </button>
                )}
                {consultation.status !== 'COMPLETED' && (
                  <button
                    onClick={handleCompleteConsultation}
                    className="px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs shadow-sm"
                  >
                    ✔️ Mark as Resolved
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {(
                [
                  { id: 'confirmed', label: '✅ Confirm AI Diagnosis' },
                  { id: 'corrected', label: '✏️ Correct / Override AI' },
                  { id: 'rejected', label: '❌ Reject AI Assessment' },
                  { id: 'requested_info', label: '❓ Request More Info / Photo' },
                ] as const
              ).map((act) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => setOverrideAction(overrideAction === act.id ? null : act.id)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all ${
                    overrideAction === act.id
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {act.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Staged Reply Photos Preview */}
        {stagedReplyImages.length > 0 && (
          <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            {stagedReplyImages.map((img) => (
              <div key={img.id} className="relative w-14 h-14 rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700">
                <img src={img.url} alt="Staged" className="w-full h-full object-cover" />
                <button
                  onClick={() => setStagedReplyImages((prev) => prev.filter((i) => i.id !== img.id))}
                  className="absolute top-0.5 right-0.5 bg-black/70 text-white p-0.5 rounded-full"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Closed / Completed Banner or Message Input Box */}
        {isTerminal ? (
          <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800 text-center text-slate-600 dark:text-slate-300 text-xs font-bold space-y-1">
            <p>🔒 This consultation has been completed and closed.</p>
            {!consultation.feedback && (
              <button
                onClick={onOpenFeedback}
                className="mt-1 px-4 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black inline-flex items-center gap-1 shadow-sm"
              >
                <Star className="w-3.5 h-3.5 fill-slate-950" />
                <span>Rate this Consultation</span>
              </button>
            )}
          </div>
        ) : (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              className="hidden"
              onChange={handleUploadReplyPhoto}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-emerald-500 hover:border-emerald-500 transition-colors"
              title="Attach photo"
            >
              <Camera className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={toggleVoiceReply}
              className={`p-3 rounded-2xl border transition-colors ${
                isListeningVoice
                  ? 'bg-rose-500 text-white border-rose-500 animate-pulse'
                  : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-emerald-500'
              }`}
              title="Speak message"
            >
              <Mic className="w-4 h-4" />
            </button>

            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendReply()}
              placeholder={
                currentUserRole === 'expert'
                  ? 'Type professional diagnostic response, dosage, and cultural practices...'
                  : 'Reply or ask for further clarification...'
              }
              className="flex-1 px-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
            />

            <button
              onClick={handleSendReply}
              disabled={isSending || (!replyText.trim() && stagedReplyImages.length === 0)}
              className="px-4 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-md disabled:opacity-50 active:scale-95 transition-transform shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>Send</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// =========================================================================
// SUB-VIEW 5: EXPERT DESK (FOR AGRONOMISTS & DOCTORS TO REVIEW & REPLY)
// =========================================================================
interface ExpertDeskViewProps {
  consultations: FarmerConsultation[];
  onOpenConsultation: (id: string) => void;
  onRefresh: () => void;
  onShowToast: (msg: string) => void;
}

const ExpertDeskView: React.FC<ExpertDeskViewProps> = ({
  consultations,
  onOpenConsultation,
  onRefresh,
  onShowToast,
}) => {
  const [availability, setAvailability] = useState<'available_now' | 'busy' | 'offline'>('available_now');

  return (
    <div className="space-y-4">
      {/* Expert Profile & Availability Strip */}
      <div className="bg-amber-500/10 border-2 border-amber-500/30 rounded-3xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-500 text-slate-950 font-black flex items-center justify-center text-lg">
            👨‍🔬
          </div>
          <div>
            <h2 className="text-base font-black text-slate-900 dark:text-white">
              Dr. Rameshwar Patil (Senior Plant Pathologist Desk)
            </h2>
            <p className="text-xs text-amber-800 dark:text-amber-300 font-bold">
              KVK Baramati & ICAR Extension Network &bull; Verified ID #ICAR-CPP-2012-4491
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Status:</span>
          <select
            value={availability}
            onChange={(e) => {
              setAvailability(e.target.value as any);
              onShowToast(`Availability changed to ${e.target.value}`);
            }}
            className="px-3 py-1.5 rounded-xl border border-amber-400 bg-white dark:bg-slate-800 text-xs font-bold"
          >
            <option value="available_now">🟢 Available Now</option>
            <option value="busy">🟡 Busy</option>
            <option value="offline">⚪ Offline</option>
          </select>
        </div>
      </div>

      {/* Incoming Farmer Queue */}
      <div className="space-y-3">
        <h3 className="text-base font-black text-slate-900 dark:text-white">
          Incoming Questions from Farmers ({consultations.length})
        </h3>

        <div className="space-y-3">
          {consultations.map((cons) => (
            <div
              key={cons.id}
              className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-slate-900 dark:text-white">
                    🧑‍🌾 {cons.farmerName} ({cons.farmerLocation.district}, {cons.farmerLocation.state})
                  </span>
                  <span className="text-xs text-slate-400">&bull;</span>
                  <span className="text-xs font-bold text-emerald-600">{cons.cropName}</span>
                </div>
                <span className="text-xs text-slate-400">
                  {new Date(cons.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200">
                "{cons.questionText}"
              </p>

              {cons.aiPreAnalysis && (
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 text-xs text-slate-600 dark:text-slate-300">
                  <strong>AI Suspect:</strong> {cons.aiPreAnalysis.possibleIssue} (Severity: {cons.aiPreAnalysis.severity})
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => onOpenConsultation(cons.id)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center gap-1.5 shadow-sm"
                >
                  <span>Open & Send Diagnosis</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// SUB-VIEW 6: ADMIN QUALITY & VERIFICATION DESK
// =========================================================================
interface AdminDeskViewProps {
  experts: ExpertProfile[];
  categories: ExpertCategory[];
  organizations: VerifiedOrganization[];
  onRefresh: () => void;
  onShowToast: (msg: string) => void;
}

const AdminDeskView: React.FC<AdminDeskViewProps> = ({
  experts,
  categories,
  organizations,
  onRefresh,
  onShowToast,
}) => {
  const handleVerify = async (expertId: string, status: 'verified' | 'rejected' | 'suspended') => {
    await expertClient.adminVerifyExpert(expertId, status, 'Reviewed by Krishi Rakshak Administrator');
    onRefresh();
    onShowToast(`Expert status updated to ${status.toUpperCase()}`);
  };

  return (
    <div className="space-y-4">
      <div className="bg-teal-500/10 border-2 border-teal-500/30 rounded-3xl p-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-teal-600" />
            <span>Krishi Rakshak National Quality & Verification Desk</span>
          </h2>
          <p className="text-xs text-teal-800 dark:text-teal-300 font-bold mt-0.5">
            ICAR / University credentials validation, complaint audits, and expert certifications.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-base font-black text-slate-900 dark:text-white">
          Expert Verification Queue ({experts.length})
        </h3>

        <div className="space-y-3">
          {experts.map((exp) => (
            <div
              key={exp.id}
              className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5">
                <img
                  src={exp.avatarUrl}
                  alt={exp.name}
                  className="w-14 h-14 rounded-2xl object-cover border border-slate-300 dark:border-slate-700 shrink-0"
                />
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-black text-sm text-slate-900 dark:text-white">{exp.name}</h4>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                        exp.verificationStatus === 'verified'
                          ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                          : exp.verificationStatus === 'pending'
                          ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300'
                          : 'bg-rose-500/20 text-rose-700'
                      }`}
                    >
                      {exp.verificationStatus}
                    </span>
                  </div>
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 font-bold">
                    {exp.specialization} &bull; {exp.education}
                  </p>
                  <p className="text-xs text-slate-500">
                    Registration #{exp.registrationNumber} &bull; {exp.organizationName || exp.state}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                {exp.verificationStatus !== 'verified' && (
                  <button
                    onClick={() => handleVerify(exp.id, 'verified')}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow-sm"
                  >
                    Approve & Verify
                  </button>
                )}
                {exp.verificationStatus === 'verified' && (
                  <button
                    onClick={() => handleVerify(exp.id, 'suspended')}
                    className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs shadow-sm"
                  >
                    Suspend
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// MODAL 1: EXPERT PROFILE DETAILS MODAL
// =========================================================================
interface ExpertProfileModalProps {
  expert: ExpertProfile;
  onClose: () => void;
  onBookAppointment: () => void;
  onAskQuestion: () => void;
}

const ExpertProfileModal: React.FC<ExpertProfileModalProps> = ({
  expert,
  onClose,
  onBookAppointment,
  onAskQuestion,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3.5">
            <img
              src={expert.avatarUrl}
              alt={expert.name}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-emerald-500/40"
            />
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-lg font-black text-slate-900 dark:text-white">{expert.name}</h3>
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
              </div>
              <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                {expert.specialization}
              </p>
              <p className="text-xs text-slate-500 font-medium">
                {expert.organizationName || `${expert.district}, ${expert.state}`}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
          {expert.bio}
        </p>

        {/* Credentials & Qualifications */}
        <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl space-y-2 text-xs">
          <div className="font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Verified Academic Credentials & Certifications:
          </div>
          <ul className="list-disc list-inside text-slate-600 dark:text-slate-300 space-y-1">
            <li><strong>Education:</strong> {expert.education}</li>
            <li><strong>Professional Registration:</strong> {expert.registrationNumber || 'ICAR Registered'}</li>
            {expert.certifications.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
        </div>

        {/* Languages & Crops */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="bg-emerald-500/10 p-3 rounded-2xl border border-emerald-500/20">
            <span className="font-bold text-emerald-800 dark:text-emerald-300 block mb-1">Languages:</span>
            <span className="font-medium text-slate-700 dark:text-slate-300">{expert.languages.join(', ')}</span>
          </div>
          <div className="bg-teal-500/10 p-3 rounded-2xl border border-teal-500/20">
            <span className="font-bold text-teal-800 dark:text-teal-300 block mb-1">Crops Covered:</span>
            <span className="font-medium text-slate-700 dark:text-slate-300">{expert.cropsCovered.join(', ')}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
          <button
            onClick={onBookAppointment}
            className="flex-1 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Calendar className="w-4 h-4" />
            <span>Book Appointment</span>
          </button>
          <button
            onClick={onAskQuestion}
            className="flex-1 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md"
          >
            <span>Ask Direct Question</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// =========================================================================
// MODAL 2: APPOINTMENT BOOKING MODAL
// =========================================================================
interface AppointmentBookingModalProps {
  expert: ExpertProfile;
  userName: string;
  onClose: () => void;
  onBooked: (appt: any) => void;
}

const AppointmentBookingModal: React.FC<AppointmentBookingModalProps> = ({
  expert,
  userName,
  onClose,
  onBooked,
}) => {
  const [selectedSlot, setSelectedSlot] = useState(
    expert.availableSlots?.[0] || 'Tomorrow 10:00 AM - 10:30 AM'
  );
  const [consultationMode, setConsultationMode] = useState<'voice' | 'scheduled'>('voice');
  const [cropName, setCropName] = useState('Tomato');
  const [isBooking, setIsBooking] = useState(false);

  const handleConfirm = async () => {
    setIsBooking(true);
    try {
      const appt = await expertClient.bookAppointment({
        farmerId: 'farmer-user-1',
        farmerName: userName || 'Kisan',
        expertId: expert.id,
        date: new Date().toISOString().split('T')[0],
        timeSlot: selectedSlot,
        consultationType: consultationMode,
        cropName,
      });
      if (appt) onBooked(appt);
    } catch {
      // ignore
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <span className="text-[10px] font-bold text-amber-600 uppercase">SCHEDULE CONSULTATION</span>
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              Appointment with {expert.name}
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Target Crop:</label>
            <input
              type="text"
              value={cropName}
              onChange={(e) => setCropName(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Available Time Slots (IST):</label>
            <div className="space-y-1.5">
              {expert.availableSlots && expert.availableSlots.length > 0 ? (
                expert.availableSlots.map((slot) => (
                  <div
                    key={slot}
                    onClick={() => setSelectedSlot(slot)}
                    className={`p-2.5 rounded-xl border-2 cursor-pointer font-bold transition-all ${
                      selectedSlot === slot
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                        : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    🕒 {slot}
                  </div>
                ))
              ) : (
                <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-semibold">
                  ⚠️ No remaining appointment slots available for this specialist. Please send a direct question or check back tomorrow.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={isBooking || !selectedSlot || !expert.availableSlots || expert.availableSlots.length === 0}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center gap-1.5 shadow-md disabled:opacity-40"
          >
            <span>Confirm Booking (Free)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// =========================================================================
// MODAL 3: EXPERT ONBOARDING / REGISTRATION MODAL
// =========================================================================
interface ExpertRegistrationModalProps {
  categories: ExpertCategory[];
  organizations: VerifiedOrganization[];
  onClose: () => void;
  onRegistered: (newExp: ExpertProfile) => void;
}

const ExpertRegistrationModal: React.FC<ExpertRegistrationModalProps> = ({
  categories,
  organizations,
  onClose,
  onRegistered,
}) => {
  const [name, setName] = useState('');
  const [specialization, setSpecialization] = useState('Plant Pathologist');
  const [education, setEducation] = useState('Ph.D. in Plant Pathology');
  const [experienceYears, setExperienceYears] = useState('10');
  const [state, setState] = useState('Karnataka');
  const [district, setDistrict] = useState('Mandya');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [bio, setBio] = useState('');
  const [cropsCovered, setCropsCovered] = useState('Paddy, Tomato, Cotton, Sugarcane');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    try {
      const created = await expertClient.registerExpert({
        name: name.trim(),
        specialization,
        education,
        experienceYears: Number(experienceYears) || 5,
        state,
        district,
        registrationNumber: registrationNumber || `REG-${Date.now().toString().slice(-4)}`,
        bio: bio.trim() || 'Verified agricultural specialist.',
        cropsCovered: cropsCovered.split(',').map((c) => c.trim()),
      });
      onRegistered(created);
    } catch {
      // ignore
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <span className="text-[10px] font-bold text-emerald-600 uppercase">EXPERT ONBOARDING</span>
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              Apply to Join Krishi Rakshak Expert Network
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Full Name & Title</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Dr. Anand Sharma"
              className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Specialization</label>
              <select
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
              >
                <option value="Plant Pathologist">Plant Pathologist</option>
                <option value="Agronomist">Agronomist</option>
                <option value="Entomologist">Entomologist (Pest Expert)</option>
                <option value="Soil Scientist">Soil Scientist</option>
                <option value="Horticulture Specialist">Horticulture Specialist</option>
                <option value="Organic Farming Expert">Organic Farming Expert</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Experience (Years)</label>
              <input
                type="number"
                value={experienceYears}
                onChange={(e) => setExperienceYears(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Degree & University</label>
            <input
              type="text"
              required
              value={education}
              onChange={(e) => setEducation(e.target.value)}
              placeholder="e.g. Ph.D. in Agronomy, UAS Bangalore"
              className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Crops Covered (Comma Separated)</label>
            <input
              type="text"
              value={cropsCovered}
              onChange={(e) => setCropsCovered(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-black text-xs flex items-center gap-1.5 shadow-md"
            >
              <span>Submit for Verification</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

// =========================================================================
// MODAL 4: FEEDBACK & RATING MODAL
// =========================================================================
interface ConsultationFeedbackModalProps {
  consultation: FarmerConsultation;
  onClose: () => void;
  onSubmit: (fb: any) => void;
}

const ConsultationFeedbackModal: React.FC<ConsultationFeedbackModalProps> = ({
  consultation,
  onClose,
  onSubmit,
}) => {
  const [helpfulness, setHelpfulness] = useState(5);
  const [communication, setCommunication] = useState(5);
  const [relevance, setRelevance] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const fb = await expertClient.submitFeedback(consultation.id, {
        helpfulness,
        communication,
        relevance,
        comment,
      });
      if (fb) onSubmit(fb);
    } catch {
      // ignore
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
            <span>Rate Your Consultation</span>
          </h3>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
              Helpfulness & Accuracy of Advice (1-5★)
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setHelpfulness(s)}
                  className={`w-9 h-9 rounded-xl font-black text-xs flex items-center justify-center ${
                    helpfulness >= s ? 'bg-amber-400 text-slate-950' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                  }`}
                >
                  {s}★
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
              Feedback or Farmer Comments (Optional)
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="e.g. The copper spray prescription stopped the blight within 4 days."
              rows={3}
              className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-medium"
            />
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow-md"
          >
            <span>Submit Genuine Rating</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
