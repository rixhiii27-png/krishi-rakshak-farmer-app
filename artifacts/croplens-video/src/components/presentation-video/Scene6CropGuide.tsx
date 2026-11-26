import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Sprout, ShieldCheck, Sun, Droplets, CheckCircle2 } from 'lucide-react';

export const Scene6CropGuide: React.FC = () => {
  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950 flex items-center justify-center font-sans p-4 sm:p-8">
      {/* Background Accent */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-green-950/40" />

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Left Side Header */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="md:col-span-5 flex flex-col justify-center space-y-3"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold uppercase tracking-wider w-fit">
            <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
            <span>Agronomic Knowledge Base</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            CROP GUIDE
          </h2>

          <p className="text-base sm:text-xl text-emerald-200/90 font-medium leading-relaxed">
            Practical guidance for better crop care
          </p>

          <p className="text-xs sm:text-sm text-slate-300">
            Comprehensive stage-by-stage cultivation practices tailored to regional climate, soil type, and crop variety.
          </p>
        </motion.div>

        {/* Right Side: Crop Knowledge Card */}
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="md:col-span-7"
        >
          <div className="bg-slate-900/95 border border-emerald-500/30 rounded-3xl p-5 sm:p-6 shadow-2xl shadow-emerald-950/50 backdrop-blur-md space-y-4">
            {/* Guide Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <Sprout className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-white">Wheat (Triticum aestivum) Guide</h4>
                  <span className="text-xs text-emerald-400 font-semibold">Rabi Season • Optimal Growth Protocol</span>
                </div>
              </div>
            </div>

            {/* Cultivation Stage Steps */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 text-left space-y-1">
                <span className="text-[11px] font-bold uppercase text-emerald-400">Stage 1: Sowing</span>
                <h5 className="text-xs font-semibold text-white">Seed Rate & Treatment</h5>
                <p className="text-[11px] text-slate-400">100 kg/ha. Treat with Trichoderma (4g/kg) to prevent root rot.</p>
              </div>

              <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 text-left space-y-1">
                <span className="text-[11px] font-bold uppercase text-amber-400">Stage 2: Care</span>
                <h5 className="text-xs font-semibold text-white">Irrigation Cycle</h5>
                <p className="text-[11px] text-slate-400">First irrigation at Crown Root Initiation (21 days post sowing).</p>
              </div>

              <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 text-left space-y-1">
                <span className="text-[11px] font-bold uppercase text-teal-400">Stage 3: Harvest</span>
                <h5 className="text-xs font-semibold text-white">Maturity Sign</h5>
                <p className="text-[11px] text-slate-400">Harvest when grain moisture drops below 12% for safe storage.</p>
              </div>
            </div>

            <div className="p-3 bg-slate-950 rounded-2xl border border-emerald-500/20 flex items-center justify-between text-xs">
              <span className="text-slate-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Complete guides for over 40+ Indian crops
              </span>
              <span className="text-emerald-400 font-bold">Verified by ICAR</span>
            </div>

          </div>
        </motion.div>
      </div>
    </div>
  );
};
