import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Globe,
  User,
  ArrowRight,
  ArrowLeft,
  Check,
  ShieldCheck,
  Smartphone,
  MapPin,
  Sprout,
  Volume2,
  Navigation,
} from 'lucide-react';
import { useI18n } from '@/components/i18n-context';
import { KrishiLogo } from '@/components/krishi-logo';
import { type AppLanguage, languageOptions } from '@/lib/i18n';
import { speakText } from '@/lib/voice';
import { ALL_INDIAN_AGRICULTURAL_DISTRICTS } from '@/lib/location-service';

interface OnboardingFlowProps {
  onComplete: (userName: string, authType: string) => void;
}

const COMMON_INDIAN_CROPS = [
  { id: 'wheat', name: 'Wheat / गेहूँ', icon: '🌾' },
  { id: 'rice', name: 'Rice (Paddy) / धान', icon: '🍚' },
  { id: 'cotton', name: 'Cotton / कपास', icon: '🌱' },
  { id: 'tomato', name: 'Tomato / टमाटर', icon: '🍅' },
  { id: 'sugarcane', name: 'Sugarcane / गन्ना', icon: '🎋' },
  { id: 'potato', name: 'Potato / आलू', icon: '🥔' },
  { id: 'onion', name: 'Onion / प्याज', icon: '🧅' },
  { id: 'maize', name: 'Maize (Corn) / मक्का', icon: '🌽' },
  { id: 'mustard', name: 'Mustard / सरसों', icon: '🌼' },
  { id: 'soybean', name: 'Soybean / सोयाबीन', icon: '🌿' },
  { id: 'mango', name: 'Mango / आम', icon: '🥭' },
  { id: 'chilli', name: 'Chilli / मिर्च', icon: '🌶️' },
];

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ onComplete }) => {
  const { language, setLanguage } = useI18n();
  const [step, setStep] = useState<'splash' | 'language' | 'name' | 'location' | 'crops'>('splash');

  const [userName, setUserName] = useState<string>(() => {
    try {
      return localStorage.getItem('krishi_user_name') || '';
    } catch {
      return '';
    }
  });
  const [selectedCrops, setSelectedCrops] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('krishi_selected_crops');
      return saved ? JSON.parse(saved) : ['wheat', 'tomato'];
    } catch {
      return ['wheat', 'tomato'];
    }
  });

  const [locationGranted, setLocationGranted] = useState<boolean>(false);
  const [locationDetecting, setLocationDetecting] = useState<boolean>(false);
  const [locationName, setLocationName] = useState<string>('');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('');

  // Auto-advance Splash after 1.8 seconds (faster for mobile)
  useEffect(() => {
    if (step !== 'splash') return;
    const timer = setTimeout(() => {
      setStep('language');
    }, 1800);
    return () => clearTimeout(timer);
  }, [step]);

  const toggleCrop = (id: string) => {
    setSelectedCrops((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const handleRequestGps = () => {
    if (!('geolocation' in navigator)) {
      setLocationName('GPS not supported in browser. You can select your district below.');
      return;
    }

    setLocationDetecting(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocationDetecting(false);
        setLocationGranted(true);
        setLocationName(`Lat ${pos.coords.latitude.toFixed(2)}, Lon ${pos.coords.longitude.toFixed(2)} (GPS Active)`);
        try {
          localStorage.setItem('krishi_gps_allowed', 'true');
        } catch {}
      },
      (err) => {
        setLocationDetecting(false);
        setLocationName('GPS permission needed. You can select your district below.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleFinishOnboarding = (type = 'guest') => {
    const finalName = userName.trim() || 'Kisan';
    try {
      localStorage.setItem('krishi_user_name', finalName);
      localStorage.setItem('krishi_selected_crops', JSON.stringify(selectedCrops));
      localStorage.setItem('krishi_user_auth', JSON.stringify({ type, authenticated: true, timestamp: Date.now() }));
      localStorage.setItem('krishi_auth_active', 'true');
      localStorage.setItem('krishi_onboarding_completed', 'true');
    } catch {
      // storage optional
    }
    onComplete(finalName, type);
  };

  const stepNumber = step === 'splash' ? 1 : step === 'language' ? 2 : step === 'name' ? 3 : step === 'location' ? 4 : 5;

  return (
    <div className="fixed inset-0 z-50 bg-[#063b2c] text-white flex flex-col justify-between overflow-y-auto font-sans">
      <div className="fixed -top-32 -left-32 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed -bottom-32 -right-32 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header / Progress */}
      <div className="relative z-10 px-5 pt-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {step !== 'splash' && (
            <div className="flex items-center gap-1.5 bg-emerald-950/80 px-3 py-1.5 rounded-full border border-emerald-800/60">
              <span className="text-xs font-bold text-emerald-400">Step {stepNumber} of 5</span>
              <div className="flex gap-1 ml-1.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <span
                    key={s}
                    className={`w-2 h-2 rounded-full transition-all ${
                      stepNumber >= s ? 'bg-emerald-400 scale-110' : 'bg-emerald-900'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Skip button is ALWAYS visible so users are never trapped */}
        <button
          onClick={() => handleFinishOnboarding('guest')}
          className="text-xs font-bold px-4 py-2 rounded-full bg-emerald-900/80 text-emerald-300 border border-emerald-700/60 hover:bg-emerald-800 active:scale-95 transition-all shadow-sm cursor-pointer ml-auto"
        >
          Skip & Enter App &rarr;
        </button>
      </div>

      {/* Main Flow Container */}
      <div className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-6 my-auto max-w-lg w-full mx-auto">
        <AnimatePresence mode="wait">
          {/* SCREEN 1: SPLASH SCREEN */}
          {step === 'splash' && (
            <motion.div
              key="splash"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.4 }}
              className="text-center flex flex-col items-center justify-center py-10"
            >
              <div className="relative mb-6">
                <motion.div
                  animate={{ scale: [1, 1.08, 1], opacity: [0.5, 0.9, 0.5] }}
                  transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
                  className="absolute inset-0 bg-emerald-400/25 rounded-full blur-2xl"
                />
                <KrishiLogo size="2xl" showText={false} />
              </div>

              <motion.h1
                initial={{ y: 15, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.15 }}
                className="text-3xl sm:text-4xl font-black tracking-wider text-white uppercase mb-2"
              >
                KRISHI RAKSHAK
              </motion.h1>

              <motion.p
                initial={{ y: 15, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.25 }}
                className="text-emerald-300 font-bold text-base sm:text-lg max-w-xs mx-auto mb-6"
              >
                Your AI Farming Companion
              </motion.p>

              <div className="w-36 h-2 bg-emerald-950 rounded-full overflow-hidden mb-6 border border-emerald-900">
                <motion.div
                  initial={{ x: '-100%' }}
                  animate={{ x: '0%' }}
                  transition={{ duration: 2.2, ease: 'linear' }}
                  className="w-full h-full bg-gradient-to-r from-emerald-400 to-teal-300"
                />
              </div>

              <button
                onClick={() => setStep('language')}
                className="py-3 px-6 rounded-2xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-sm font-bold hover:bg-emerald-500/30 transition-all flex items-center gap-2"
              >
                <span>Start Now / शुरू करें</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}

          {/* SCREEN 2: CHOOSE LANGUAGE */}
          {step === 'language' && (
            <motion.div
              key="language"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full"
            >
              <div className="text-center mb-5">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 mb-2">
                  <Globe className="w-6 h-6" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white mb-1">
                  Choose Your Language
                </h2>
                <p className="text-emerald-300 font-medium text-sm">
                  अपनी भाषा का चयन करें &bull; ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ
                </p>
              </div>

              {/* Language Cards Grid */}
              <div className="grid grid-cols-2 gap-2.5 mb-5 max-h-[380px] overflow-y-auto pr-1">
                {languageOptions.map((lang) => {
                  const isSelected = language === lang.code;
                  return (
                    <button
                      key={lang.code}
                      onClick={() => setLanguage(lang.code as AppLanguage)}
                      className={`p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all min-h-[58px] ${
                        isSelected
                          ? 'bg-emerald-500/30 border-emerald-400 shadow-md ring-2 ring-emerald-400/40'
                          : 'bg-emerald-950/70 border-emerald-800/80 hover:bg-emerald-900/60 text-slate-200'
                      }`}
                    >
                      <div className="min-w-0 pr-1">
                        <div className="font-extrabold text-white text-base leading-tight">
                          {lang.native}
                        </div>
                        <div className="text-xs text-emerald-300/80 font-medium truncate">{lang.english}</div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <span
                          role="button"
                          tabIndex={0}
                          onClick={(e) => {
                            e.stopPropagation();
                            speakText(lang.native, lang.code);
                          }}
                          className="p-1 rounded-lg text-emerald-400 hover:bg-emerald-800/50"
                          title="Listen pronunciation"
                        >
                          <Volume2 className="w-4 h-4" />
                        </span>
                        {isSelected && (
                          <div className="w-5 h-5 rounded-full bg-emerald-400 text-slate-950 flex items-center justify-center">
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => setStep('name')}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black text-lg shadow-xl hover:from-emerald-400 hover:to-teal-300 active:scale-[0.99] transition-all flex items-center justify-center gap-2 min-h-[52px]"
              >
                <span>Continue &rarr;</span>
              </button>
            </motion.div>
          )}

          {/* SCREEN 3: ENTER NAME */}
          {step === 'name' && (
            <motion.div
              key="name"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full"
            >
              <div className="text-center mb-5">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 mb-2">
                  <User className="w-6 h-6" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white mb-1">
                  What is your Name?
                </h2>
                <p className="text-emerald-300 font-medium text-sm">
                  आपका नाम क्या है? / ನಿಮ್ಮ ಹೆಸರೇನು?
                </p>
              </div>

              <div className="bg-emerald-950/70 border border-emerald-800/80 rounded-3xl p-5 shadow-xl mb-5">
                <label className="block text-xs font-bold text-emerald-300 uppercase tracking-wider mb-2">
                  Farmer Name / किसान का नाम
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="e.g. Ramesh Patel, Sardar Singh"
                    className="w-full bg-emerald-900/50 border border-emerald-700/70 rounded-2xl py-3.5 px-4 text-white placeholder-emerald-600 focus:outline-none focus:border-emerald-400 text-lg font-bold min-h-[48px]"
                    autoFocus
                  />
                  {userName && (
                    <button
                      type="button"
                      onClick={() => setUserName('')}
                      className="absolute right-3.5 top-3.5 text-emerald-400 hover:text-emerald-200 text-lg font-bold"
                    >
                      &times;
                    </button>
                  )}
                </div>

                <div className="mt-4">
                  <div className="text-xs text-emerald-400/80 font-semibold mb-2">Quick presets:</div>
                  <div className="flex flex-wrap gap-2">
                    {['Kisan Bhai', 'Ramesh Patel', 'Sardar Singh', 'Priya Sharma'].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setUserName(preset)}
                        className="text-xs px-3 py-1.5 rounded-full bg-emerald-900/60 border border-emerald-700/50 text-emerald-300 font-medium hover:bg-emerald-800"
                      >
                        + {preset}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep('language')}
                  className="py-3.5 px-5 rounded-2xl bg-emerald-900/50 border border-emerald-800 text-emerald-300 font-bold text-sm hover:bg-emerald-800/60 min-h-[48px]"
                >
                  <ArrowLeft className="w-4 h-4 inline mr-1" /> Back
                </button>
                <button
                  onClick={() => setStep('location')}
                  className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black text-base shadow-xl hover:from-emerald-400 hover:to-teal-300 active:scale-[0.99] transition-all flex items-center justify-center gap-2 min-h-[48px]"
                >
                  <span>Next: Location</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}

          {/* SCREEN 4: ALLOW LOCATION */}
          {step === 'location' && (
            <motion.div
              key="location"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full"
            >
              <div className="text-center mb-5">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 mb-2">
                  <MapPin className="w-6 h-6" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white mb-1">
                  Farm Location & GPS
                </h2>
                <p className="text-emerald-300 font-medium text-sm">
                  स्थानीय मौसम और मंडी भाव के लिए / For local weather & mandis
                </p>
              </div>

              <div className="bg-emerald-950/70 border border-emerald-800/80 rounded-3xl p-5 shadow-xl mb-5 space-y-4">
                <button
                  type="button"
                  onClick={handleRequestGps}
                  disabled={locationDetecting}
                  className="w-full py-4 px-4 rounded-2xl bg-emerald-500/20 border-2 border-emerald-400 text-emerald-200 font-black text-base shadow-lg hover:bg-emerald-500/30 active:scale-[0.99] transition-all flex items-center justify-center gap-3 min-h-[52px]"
                >
                  <Navigation className={`w-5 h-5 text-emerald-400 ${locationDetecting ? 'animate-spin' : ''}`} />
                  <span>{locationDetecting ? 'Acquiring Device GPS...' : locationGranted ? '✅ GPS Location Detected' : '📍 Detect My GPS Location'}</span>
                </button>

                {locationName && (
                  <p className="text-xs text-emerald-300 text-center font-medium bg-emerald-900/40 p-2.5 rounded-xl border border-emerald-700/50">
                    {locationName}
                  </p>
                )}

                <div className="border-t border-emerald-800/60 pt-3">
                  <label className="block text-xs font-bold text-emerald-400 uppercase mb-2">
                    Or Choose Agricultural District / जिला चुनें:
                  </label>
                  <select
                    value={selectedDistrict}
                    onChange={(e) => {
                      setSelectedDistrict(e.target.value);
                      setLocationGranted(true);
                      setLocationName(`Selected: ${e.target.value}`);
                    }}
                    className="w-full bg-emerald-900/50 border border-emerald-700/70 rounded-2xl py-3 px-3 text-white text-sm font-semibold focus:outline-none focus:border-emerald-400 min-h-[46px]"
                  >
                    <option value="">Select your district...</option>
                    {ALL_INDIAN_AGRICULTURAL_DISTRICTS.slice(0, 35).map((d) => (
                      <option key={`${d.state}-${d.district}`} value={`${d.placeName}, ${d.district} (${d.state})`}>
                        {d.placeName}, {d.district} ({d.state})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep('name')}
                  className="py-3.5 px-5 rounded-2xl bg-emerald-900/50 border border-emerald-800 text-emerald-300 font-bold text-sm hover:bg-emerald-800/60 min-h-[48px]"
                >
                  <ArrowLeft className="w-4 h-4 inline mr-1" /> Back
                </button>
                <button
                  onClick={() => setStep('crops')}
                  className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black text-base shadow-xl hover:from-emerald-400 hover:to-teal-300 active:scale-[0.99] transition-all flex items-center justify-center gap-2 min-h-[48px]"
                >
                  <span>Next: My Crops</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}

          {/* SCREEN 5: OPTIONAL CROP SELECTION & QUICK AUTH */}
          {step === 'crops' && (
            <motion.div
              key="crops"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full"
            >
              <div className="text-center mb-4">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 mb-2">
                  <Sprout className="w-6 h-6" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white mb-1">
                  What crops do you grow?
                </h2>
                <p className="text-emerald-300 font-medium text-xs sm:text-sm">
                  अपनी मुख्य फसलें चुनें / Select your main crops
                </p>
              </div>

              {/* Crop Selector Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4 max-h-[260px] overflow-y-auto pr-1">
                {COMMON_INDIAN_CROPS.map((crop) => {
                  const isSelected = selectedCrops.includes(crop.id);
                  return (
                    <button
                      key={crop.id}
                      type="button"
                      onClick={() => toggleCrop(crop.id)}
                      className={`p-2.5 rounded-2xl border text-left flex items-center gap-2 transition-all min-h-[48px] ${
                        isSelected
                          ? 'bg-emerald-500/30 border-emerald-400 shadow-md ring-2 ring-emerald-400/40 text-white font-black'
                          : 'bg-emerald-950/70 border-emerald-800/80 hover:bg-emerald-900/60 text-emerald-200'
                      }`}
                    >
                      <span className="text-xl">{crop.icon}</span>
                      <span className="text-xs font-bold truncate leading-tight">{crop.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Direct Enter into KRISHI RAKSHAK without Google or OTP */}
              <div className="space-y-2 mb-4">
                <button
                  type="button"
                  onClick={() => handleFinishOnboarding('guest')}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black text-lg shadow-xl hover:from-emerald-400 hover:to-teal-300 active:scale-[0.99] transition-all flex items-center justify-center gap-2 min-h-[52px]"
                >
                  <span>Enter Krishi Rakshak (ऐप शुरू करें) &rarr;</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="relative z-10 p-3 text-center text-[11px] text-emerald-400/60 border-t border-emerald-900/40">
        KRISHI RAKSHAK &bull; Indian Agricultural AI Companion &bull; 22 Languages
      </div>
    </div>
  );
};
