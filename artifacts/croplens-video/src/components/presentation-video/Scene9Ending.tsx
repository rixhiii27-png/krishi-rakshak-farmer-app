import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sprout, Camera, Store, CloudRain, Gauge, BookOpen, Bot, Languages, ShieldCheck, Sparkles, Award } from 'lucide-react';

const CORE_MODULES = [
  { name: 'Crop Lens', icon: Camera, color: 'text-emerald-400', bg: 'bg-emerald-500/20' },
  { name: 'Smart Marketing', icon: Store, color: 'text-amber-400', bg: 'bg-amber-500/20' },
  { name: 'Weather Forecast', icon: CloudRain, color: 'text-sky-400', bg: 'bg-sky-500/20' },
  { name: 'Farm Tracker', icon: Gauge, color: 'text-teal-400', bg: 'bg-teal-500/20' },
  { name: 'Crop Guide', icon: BookOpen, color: 'text-green-400', bg: 'bg-green-500/20' },
  { name: 'Krishi AI Copilot', icon: Bot, color: 'text-emerald-300', bg: 'bg-emerald-500/20' },
  { name: '22 Indian Languages', icon: Languages, color: 'text-amber-300', bg: 'bg-amber-500/20' },
];

export const Scene9Ending: React.FC = () => {
  const [flashIndex, setFlashIndex] = useState(0);
  const [showFinalLogo, setShowFinalLogo] = useState(false);

  useEffect(() => {
    // Rapid montage flashes for first 1.4 seconds, then reveal final logo
    const interval = setInterval(() => {
      setFlashIndex((prev) => {
        if (prev >= CORE_MODULES.length - 1) {
          clearInterval(interval);
          setShowFinalLogo(true);
          return prev;
        }
        return prev + 1;
      });
    }, 180);

    return () => clearInterval(interval);
  }, []);

  const currentMod = CORE_MODULES[flashIndex];
  const IconComponent = currentMod.icon;

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950 flex items-center justify-center font-sans p-4 sm:p-8">
      {/* Background Hero Farmland */}
      <motion.div
        className="absolute inset-0 bg-cover bg-center opacity-30 scale-105"
        style={{ backgroundImage: `url('/images/farmland.jpg')` }}
        initial={{ scale: 1.1 }}
        animate={{ scale: 1.0 }}
        transition={{ duration: 3 }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-slate-950/60" />

      {/* Rapid Flashes Before Final Logo */}
      <AnimatePresence mode="wait">
        {!showFinalLogo ? (
          <motion.div
            key={`flash-${flashIndex}`}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1.1 }}
            exit={{ opacity: 0, scale: 1.3 }}
            transition={{ duration: 0.15 }}
            className="relative z-10 flex flex-col items-center justify-center space-y-4"
          >
            <div className={`w-28 h-28 rounded-3xl ${currentMod.bg} border border-emerald-500/40 flex items-center justify-center shadow-2xl backdrop-blur-md`}>
              <IconComponent className={`w-14 h-14 ${currentMod.color}`} />
            </div>
            <h3 className="text-3xl sm:text-4xl font-black text-white tracking-wider uppercase">
              {currentMod.name}
            </h3>
          </motion.div>
        ) : (
          /* Final Grand Ending Reveal */
          <motion.div
            key="final-logo"
            initial={{ opacity: 0, scale: 0.85, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, type: 'spring', stiffness: 120 }}
            className="relative z-10 text-center flex flex-col items-center space-y-4 max-w-4xl"
          >
            {/* Top Subtitle Pill */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="px-4 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs sm:text-sm font-extrabold uppercase tracking-widest backdrop-blur-md shadow-lg"
            >
              ONE PLATFORM. COMPLETE FARMING ASSISTANCE.
            </motion.div>

            {/* Glowing Shield Logo Icon */}
            <div className="relative my-2">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-br from-emerald-400 via-green-500 to-teal-700 p-0.5 shadow-2xl shadow-emerald-500/50 flex items-center justify-center">
                <div className="w-full h-full bg-slate-950 rounded-[22px] flex items-center justify-center backdrop-blur-md border border-emerald-400/40">
                  <Sprout className="w-12 h-12 sm:w-14 sm:h-14 text-emerald-400 drop-shadow-[0_0_15px_rgba(52,211,153,0.9)]" />
                </div>
              </div>
              <div className="absolute -inset-4 rounded-full bg-emerald-500/30 blur-2xl pointer-events-none animate-pulse" />
            </div>

            {/* Brand Title */}
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight text-white drop-shadow-lg">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-emerald-100 to-emerald-400">
                KRISHI RAKSHAK
              </span>
            </h1>

            {/* Final Tagline */}
            <p className="text-lg sm:text-2xl font-bold text-emerald-300 tracking-wide">
              Empowering Farmers with AI
            </p>

            {/* Grid of All Core Capabilities */}
            <div className="pt-4 flex flex-wrap justify-center gap-2 max-w-2xl text-[11px] font-semibold text-slate-300">
              <span className="px-2.5 py-1 bg-slate-900/90 border border-slate-800 rounded-lg">Crop Lens AI</span>
              <span className="px-2.5 py-1 bg-slate-900/90 border border-slate-800 rounded-lg">Smart Marketing</span>
              <span className="px-2.5 py-1 bg-slate-900/90 border border-slate-800 rounded-lg">GPS Weather</span>
              <span className="px-2.5 py-1 bg-slate-900/90 border border-slate-800 rounded-lg">Farm Tracker</span>
              <span className="px-2.5 py-1 bg-slate-900/90 border border-slate-800 rounded-lg">Crop Guide</span>
              <span className="px-2.5 py-1 bg-slate-900/90 border border-slate-800 rounded-lg">Krishi AI</span>
              <span className="px-2.5 py-1 bg-slate-900/90 border border-slate-800 rounded-lg">22 Languages</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
