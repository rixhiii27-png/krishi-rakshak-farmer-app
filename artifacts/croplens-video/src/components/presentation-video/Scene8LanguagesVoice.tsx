import React from 'react';
import { motion } from 'framer-motion';
import { Languages, Mic, Volume2, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';

const INDIAN_LANGUAGES = [
  { name: 'हिन्दी', code: 'Hindi' },
  { name: 'தமிழ்', code: 'Tamil' },
  { name: 'తెలుగు', code: 'Telugu' },
  { name: 'বাংলা', code: 'Bengali' },
  { name: 'मराठी', code: 'Marathi' },
  { name: 'ગુજરાતી', code: 'Gujarati' },
  { name: 'ਪੰਜਾਬੀ', code: 'Punjabi' },
  { name: 'ಕನ್ನಡ', code: 'Kannada' },
  { name: 'മലയാളം', code: 'Malayalam' },
  { name: 'ଓଡ଼ିଆ', code: 'Odia' },
  { name: 'অসমীয়া', code: 'Assamese' },
  { name: 'English', code: 'English' },
];

export const Scene8LanguagesVoice: React.FC = () => {
  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950 flex items-center justify-center font-sans p-4 sm:p-8">
      {/* Background Radial Glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-amber-950/40" />

      <div className="relative z-10 w-full max-w-5xl flex flex-col items-center text-center space-y-6">
        
        {/* Category Header */}
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-2"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold uppercase tracking-wider mx-auto">
            <Languages className="w-3.5 h-3.5 text-amber-400" />
            <span>Pan-India Accessibility</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            22 INDIAN LANGUAGES
          </h2>

          <p className="text-base sm:text-xl text-amber-200/90 font-medium">
            Written + Voice
          </p>
        </motion.div>

        {/* 22 Languages Expanding Grid */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="w-full grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5 max-w-4xl"
        >
          {INDIAN_LANGUAGES.map((lang, idx) => (
            <motion.div
              key={lang.code}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.1 + idx * 0.04 }}
              className="bg-slate-900/90 border border-amber-500/30 rounded-xl p-2.5 text-center shadow-lg hover:border-amber-400 transition-colors backdrop-blur-md"
            >
              <span className="text-base font-bold text-white block">{lang.name}</span>
              <span className="text-[10px] text-amber-300 font-medium">{lang.code}</span>
            </motion.div>
          ))}
        </motion.div>

        {/* Workflow Pipeline: VOICE INPUT -> AI UNDERSTANDS -> WRITTEN + VOICE RESPONSE */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="w-full max-w-3xl bg-slate-900/95 border border-slate-800 rounded-2xl p-4 shadow-xl backdrop-blur-md flex flex-wrap items-center justify-around gap-3 text-xs"
        >
          <div className="flex items-center gap-2 text-amber-400 font-bold">
            <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center">
              <Mic className="w-4 h-4 animate-pulse" />
            </div>
            <span>VOICE INPUT</span>
          </div>

          <ArrowRight className="w-4 h-4 text-slate-500 hidden sm:block" />

          <div className="flex items-center gap-2 text-emerald-400 font-bold">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <span>AI UNDERSTANDS</span>
          </div>

          <ArrowRight className="w-4 h-4 text-slate-500 hidden sm:block" />

          <div className="flex items-center gap-2 text-teal-300 font-bold">
            <div className="w-8 h-8 rounded-full bg-teal-500/20 flex items-center justify-center">
              <Volume2 className="w-4 h-4 text-teal-400" />
            </div>
            <span>WRITTEN + VOICE RESPONSE</span>
          </div>
        </motion.div>

      </div>
    </div>
  );
};
