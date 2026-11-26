import React from 'react';
import { motion } from 'framer-motion';
import { Store, ShoppingBasket, ArrowRight, TrendingUp, ShieldCheck, MapPin } from 'lucide-react';

export const Scene3Marketing: React.FC = () => {
  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950 flex items-center justify-center font-sans p-4 sm:p-8">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950/40" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent" />

      <div className="relative z-10 w-full max-w-5xl flex flex-col items-center text-center space-y-6">
        {/* Category Pill */}
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase tracking-wider"
        >
          <Store className="w-3.5 h-3.5 text-amber-400" />
          <span>Direct Marketplace Connection</span>
        </motion.div>

        {/* Header Title */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="space-y-2"
        >
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            SMART MARKETING
          </h2>
          <p className="text-base sm:text-xl text-amber-200/90 font-medium max-w-xl mx-auto">
            Connect farmers with buyers & market opportunities
          </p>
        </motion.div>

        {/* Flow Diagram: FARMER -> MARKET -> BUYER */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="w-full grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 pt-2"
        >
          {/* Step 1: Farmer */}
          <div className="relative bg-slate-900/90 border border-slate-800 rounded-2xl p-5 text-left shadow-xl shadow-slate-950/60 backdrop-blur-md flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
                1. Farmer
              </span>
              <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-300">
                <ShoppingBasket className="w-4 h-4" />
              </div>
            </div>
            <div>
              <h4 className="text-lg font-bold text-white mb-1">Direct Harvest Listings</h4>
              <p className="text-xs text-slate-400">List fresh organic crops with verified quality ratings directly from fields.</p>
            </div>
          </div>

          {/* Step 2: Market */}
          <div className="relative bg-slate-900/90 border border-amber-500/40 rounded-2xl p-5 text-left shadow-xl shadow-amber-950/30 backdrop-blur-md flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/30">
                2. Market
              </span>
              <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-300">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div>
              <h4 className="text-lg font-bold text-white mb-1">Transparent Mandi Pricing</h4>
              <p className="text-xs text-slate-400">Live regional mandi rates & price trend analysis to eliminate middlemen loss.</p>
            </div>
          </div>

          {/* Step 3: Buyer */}
          <div className="relative bg-slate-900/90 border border-slate-800 rounded-2xl p-5 text-left shadow-xl shadow-slate-950/60 backdrop-blur-md flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase text-teal-400 bg-teal-500/10 px-2.5 py-1 rounded-lg border border-teal-500/20">
                3. Buyer
              </span>
              <div className="w-8 h-8 rounded-full bg-teal-500/20 flex items-center justify-center text-teal-300">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>
            <div>
              <h4 className="text-lg font-bold text-white mb-1">Verified Bulk Buyers</h4>
              <p className="text-xs text-slate-400">Direct procurement contracts with food processors, exporters & wholesalers.</p>
            </div>
          </div>
        </motion.div>

        {/* Animated Connecting Arrow Ribbon */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="flex items-center gap-3 bg-slate-900/90 border border-slate-800 px-5 py-2.5 rounded-full text-xs font-medium text-slate-300"
        >
          <span className="text-emerald-400 font-bold">FARMER</span>
          <ArrowRight className="w-4 h-4 text-amber-400 animate-pulse" />
          <span className="text-amber-400 font-bold">SMART MANDI</span>
          <ArrowRight className="w-4 h-4 text-teal-400 animate-pulse" />
          <span className="text-teal-400 font-bold">DIRECT BUYERS</span>
        </motion.div>
      </div>
    </div>
  );
};
