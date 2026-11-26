import React from 'react';
import { motion } from 'framer-motion';
import { Gauge, Layers, Calendar, CheckSquare, Sprout, Plus, Activity } from 'lucide-react';

export const Scene5Tracker: React.FC = () => {
  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950 flex items-center justify-center font-sans p-4 sm:p-8">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950/40" />

      <div className="relative z-10 w-full max-w-5xl flex flex-col items-center space-y-5">
        {/* Category Header */}
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center space-y-2"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 border border-teal-500/40 text-teal-300 text-xs font-bold uppercase tracking-wider">
            <Gauge className="w-3.5 h-3.5 text-teal-400" />
            <span>Dedicated Farm Operations Hub</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            FARM TRACKER
          </h2>

          <p className="text-base sm:text-xl text-teal-200/90 font-medium max-w-lg mx-auto">
            Track crops, activities & farm records
          </p>
        </motion.div>

        {/* Dedicated Dashboard Module Display */}
        <motion.div
          initial={{ opacity: 0, y: 25, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="w-full bg-slate-900/95 border border-teal-500/30 rounded-3xl p-5 sm:p-6 shadow-2xl shadow-teal-950/50 backdrop-blur-md space-y-4"
        >
          {/* Dashboard Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-teal-500/20 flex items-center justify-center text-teal-400">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-bold text-white">Active Farm Management Dashboard</h4>
                <span className="text-xs text-slate-400">2 Active Fields • 4 Scheduled Tasks</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-slate-950 rounded-lg text-xs font-semibold text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
                <Sprout className="w-3.5 h-3.5" /> Field #1 (Wheat)
              </span>
              <span className="px-3 py-1 bg-slate-950 rounded-lg text-xs font-semibold text-teal-400 border border-teal-500/30 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Day 45 (Flowering)
              </span>
            </div>
          </div>

          {/* Grid of Farm Metrics & Activity Logs */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Field Status Box */}
            <div className="md:col-span-5 bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
              <span className="text-xs font-bold text-teal-400 uppercase tracking-wider block">Field Status Overview</span>
              
              <div className="space-y-2">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Soil Moisture Level</span>
                    <span className="font-bold text-teal-300">64% (Optimal)</span>
                  </div>
                  <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-teal-400 rounded-full w-[64%]" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Nutrient Cycle (NPK)</span>
                    <span className="font-bold text-emerald-300">Balanced</span>
                  </div>
                  <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-400 rounded-full w-[82%]" />
                  </div>
                </div>
              </div>
            </div>

            {/* Scheduled Tasks List */}
            <div className="md:col-span-7 bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-teal-400 uppercase tracking-wider">Log & Activity Records</span>
                <span className="text-[11px] text-slate-400">Updated 10m ago</span>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="p-2 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckSquare className="w-4 h-4 text-emerald-400" />
                    <span className="text-white font-medium">Bio-Fertilizer Application</span>
                  </div>
                  <span className="text-emerald-400 text-[11px] font-semibold bg-emerald-500/10 px-2 py-0.5 rounded">Completed Today</span>
                </div>

                <div className="p-2 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-amber-400" />
                    <span className="text-white font-medium">Scheduled Drip Irrigation</span>
                  </div>
                  <span className="text-amber-400 text-[11px] font-semibold bg-amber-500/10 px-2 py-0.5 rounded">Tomorrow 06:00 AM</span>
                </div>
              </div>
            </div>
          </div>

        </motion.div>
      </div>
    </div>
  );
};
