import React from 'react';
import { motion } from 'framer-motion';
import { Sprout, Sparkles, ShieldCheck, Award } from 'lucide-react';

export const Scene1Intro: React.FC = () => {
  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950 flex items-center justify-center font-sans">
      {/* Background Image with Cinematic Pan & Zoom */}
      <motion.div
        className="absolute inset-0 bg-cover bg-center opacity-40 scale-105 filter brightness-90 contrast-110"
        style={{ backgroundImage: `url('/images/farmland.jpg')` }}
        initial={{ scale: 1.15, filter: 'blur(4px)' }}
        animate={{ scale: 1.02, filter: 'blur(0px)' }}
        transition={{ duration: 3, ease: 'easeOut' }}
      />

      {/* Dark Ambient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-950/40" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-emerald-500/15 via-transparent to-transparent" />

      {/* Grid Tech Lines */}
      <div 
        className="absolute inset-0 opacity-15 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(rgba(52, 211, 153, 0.4) 1px, transparent 1px)`,
          backgroundSize: '24px 24px'
        }}
      />

      {/* Floating Sparkles & Particles */}
      <motion.div
        className="absolute top-1/4 left-1/4 text-emerald-400/40"
        animate={{ y: [-10, 10, -10], rotate: [0, 45, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Sparkles size={32} />
      </motion.div>

      {/* Main Content Reveal */}
      <div className="relative z-10 text-center px-6 max-w-4xl flex flex-col items-center">
        {/* Hackathon Badge */}
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs sm:text-sm font-semibold tracking-wider uppercase backdrop-blur-md mb-5 shadow-lg shadow-emerald-950/40"
        >
          <Award className="w-4 h-4 text-emerald-400" />
          <span>National Hackathon 2026 Presentation</span>
        </motion.div>

        {/* Logo Icon Shield Reveal */}
        <motion.div
          initial={{ scale: 0, rotate: -180, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2, type: 'spring', stiffness: 140 }}
          className="relative mb-6"
        >
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-br from-emerald-500 via-green-600 to-teal-800 p-0.5 shadow-2xl shadow-emerald-500/30 flex items-center justify-center">
            <div className="w-full h-full bg-slate-950/90 rounded-[22px] flex items-center justify-center backdrop-blur-sm border border-emerald-400/30">
              <Sprout className="w-12 h-12 sm:w-14 sm:h-14 text-emerald-400 drop-shadow-[0_0_12px_rgba(52,211,153,0.8)]" />
            </div>
          </div>
          {/* Glowing Aura Ring */}
          <motion.div
            className="absolute -inset-3 rounded-full bg-emerald-500/20 blur-xl pointer-events-none"
            animate={{ scale: [1, 1.25, 1], opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 2.5, repeat: Infinity }}
          />
        </motion.div>

        {/* Main Title */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white mb-3 drop-shadow-md"
        >
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-emerald-100 to-emerald-400">
            KRISHI RAKSHAK
          </span>
        </motion.h1>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="text-lg sm:text-2xl text-emerald-300/90 font-medium tracking-wide max-w-xl"
        >
          Smart Farming. Smarter Future.
        </motion.p>

        {/* Subtle Tech Pill Bar */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.9 }}
          className="mt-8 flex items-center gap-3 text-xs text-slate-400 font-medium bg-slate-900/80 px-4 py-2 rounded-xl border border-slate-800/80 backdrop-blur-sm"
        >
          <span className="flex items-center gap-1.5 text-emerald-400">
            <ShieldCheck className="w-4 h-4" /> AI-Powered Agriculture
          </span>
          <span className="text-slate-600">•</span>
          <span>Multilingual Platform</span>
        </motion.div>
      </div>
    </div>
  );
};
