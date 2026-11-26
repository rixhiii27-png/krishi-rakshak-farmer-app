import React from 'react';
import { motion } from 'framer-motion';
import { CloudRain, MapPin, Thermometer, Wind, Droplets, SunMedium, ShieldAlert } from 'lucide-react';

export const Scene4Weather: React.FC = () => {
  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950 flex items-center justify-center font-sans p-4 sm:p-8">
      {/* Dynamic Weather Sky Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-sky-950/50" />
      
      {/* Radar Scan Rings */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
        <div className="w-[500px] h-[500px] rounded-full border border-sky-400/30 animate-ping" />
        <div className="w-[300px] h-[300px] rounded-full border border-sky-400/50" />
      </div>

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Left Side: Category Header */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="md:col-span-5 flex flex-col justify-center space-y-3"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/20 border border-sky-500/40 text-sky-300 text-xs font-bold uppercase tracking-wider w-fit">
            <MapPin className="w-3.5 h-3.5 text-sky-400 animate-bounce" />
            <span>Hyperlocal GPS Radar</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            WEATHER FORECAST
          </h2>

          <p className="text-base sm:text-xl text-sky-200/90 font-medium leading-relaxed">
            Location-based insights for smarter farming
          </p>

          <div className="p-3 bg-slate-900/90 border border-sky-500/30 rounded-xl text-xs text-sky-200 space-y-1">
            <span className="font-bold text-sky-400 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-amber-400" /> Agricultural Advisory
            </span>
            <p className="text-slate-300">Moderate rainfall expected in 48 hours. Hold pesticide application to minimize chemical runoff.</p>
          </div>
        </motion.div>

        {/* Right Side: Interactive Weather Dashboard Card */}
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="md:col-span-7"
        >
          <div className="bg-slate-900/90 border border-sky-500/30 rounded-3xl p-5 sm:p-6 shadow-2xl shadow-sky-950/60 backdrop-blur-md space-y-5">
            {/* Header location */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-sky-500/20 flex items-center justify-center text-sky-400">
                  <CloudRain className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">Punjab District Farm Zone</h4>
                  <span className="text-xs text-slate-400">GPS: 31.5143° N, 75.9115° E</span>
                </div>
              </div>
              <span className="text-xs font-bold bg-sky-500/10 text-sky-300 px-3 py-1 rounded-full border border-sky-500/30">
                Live Field Feed
              </span>
            </div>

            {/* Weather Metrics Grid */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
                <Thermometer className="w-5 h-5 text-amber-400 mx-auto mb-1" />
                <span className="text-xs text-slate-400 block">Temp</span>
                <span className="text-lg font-bold text-white">28°C</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
                <Droplets className="w-5 h-5 text-sky-400 mx-auto mb-1" />
                <span className="text-xs text-slate-400 block">Humidity</span>
                <span className="text-lg font-bold text-white">78%</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
                <Wind className="w-5 h-5 text-teal-400 mx-auto mb-1" />
                <span className="text-xs text-slate-400 block">Wind</span>
                <span className="text-lg font-bold text-white">12 km/h</span>
              </div>
            </div>

            {/* 4-Day Forecast Pill Strip */}
            <div className="grid grid-cols-4 gap-2 pt-1 text-center text-xs">
              <div className="p-2 bg-slate-950 rounded-xl border border-sky-500/30">
                <span className="text-slate-400 block">Today</span>
                <SunMedium className="w-4 h-4 text-amber-400 mx-auto my-1" />
                <span className="font-bold text-white">29°C</span>
              </div>
              <div className="p-2 bg-slate-950 rounded-xl border border-slate-800">
                <span className="text-slate-400 block">Tomorrow</span>
                <CloudRain className="w-4 h-4 text-sky-400 mx-auto my-1" />
                <span className="font-bold text-white">26°C</span>
              </div>
              <div className="p-2 bg-slate-950 rounded-xl border border-slate-800">
                <span className="text-slate-400 block">Thu</span>
                <CloudRain className="w-4 h-4 text-sky-400 mx-auto my-1" />
                <span className="font-bold text-white">25°C</span>
              </div>
              <div className="p-2 bg-slate-950 rounded-xl border border-slate-800">
                <span className="text-slate-400 block">Fri</span>
                <SunMedium className="w-4 h-4 text-amber-400 mx-auto my-1" />
                <span className="font-bold text-white">28°C</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
