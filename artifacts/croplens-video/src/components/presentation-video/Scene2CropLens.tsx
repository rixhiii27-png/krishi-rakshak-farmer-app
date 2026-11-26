import React from 'react';
import { motion } from 'framer-motion';
import { Camera, ScanLine, CheckCircle2, AlertTriangle, ShieldCheck, Sparkles } from 'lucide-react';

export const Scene2CropLens: React.FC = () => {
  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950 flex items-center justify-center font-sans p-4 sm:p-8">
      {/* Background Farmland Macro */}
      <motion.div
        className="absolute inset-0 bg-cover bg-center opacity-30"
        style={{ backgroundImage: `url('/images/cropleaf.jpg')` }}
        initial={{ scale: 1.1 }}
        animate={{ scale: 1.0 }}
        transition={{ duration: 4, ease: 'linear' }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-slate-950/90" />

      {/* Main Split Layout: Left Text Banner, Right Smartphone UI Simulation */}
      <div className="relative z-10 w-full max-w-6xl grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        
        {/* Left Text Header */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="md:col-span-5 flex flex-col justify-center space-y-3"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold uppercase tracking-wider w-fit">
            <Camera className="w-3.5 h-3.5 text-emerald-400" />
            <span>AI Vision Diagnosis</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            CROP LENS
          </h2>

          <p className="text-base sm:text-xl text-emerald-200/90 font-medium leading-relaxed">
            Identify crops, plants & diseases with AI
          </p>

          <div className="pt-2 flex flex-col gap-2 text-xs sm:text-sm text-slate-300">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Instant Leaf Pathology Detection</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Actionable Organic Treatment Steps</span>
            </div>
          </div>
        </motion.div>

        {/* Right Smartphone UI Mockup */}
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="md:col-span-7 flex justify-center"
        >
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-3xl overflow-hidden shadow-2xl shadow-emerald-950/50">
            {/* Phone Top Notch Bar */}
            <div className="h-8 bg-slate-950 px-4 flex items-center justify-between text-[11px] text-slate-400">
              <span className="font-semibold text-emerald-400">KRISHI LENS AI</span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Live Camera
              </span>
            </div>

            {/* Camera Viewfinder Box */}
            <div className="relative h-64 sm:h-72 bg-slate-950 overflow-hidden flex items-center justify-center">
              <img
                src="/images/cropleaf.jpg"
                alt="Target Crop"
                className="w-full h-full object-cover opacity-90"
              />

              {/* Laser Scanning Line Animation */}
              <motion.div
                className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_15px_rgba(52,211,153,1)] z-20"
                initial={{ top: '10%' }}
                animate={{ top: ['10%', '85%', '10%'] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              />

              {/* Target Bounding Reticle Box */}
              <div className="absolute inset-8 border-2 border-dashed border-emerald-400/80 rounded-2xl pointer-events-none flex items-center justify-center">
                <div className="w-12 h-12 border-t-2 border-l-2 border-emerald-300 absolute top-0 left-0" />
                <div className="w-12 h-12 border-t-2 border-r-2 border-emerald-300 absolute top-0 right-0" />
                <div className="w-12 h-12 border-b-2 border-l-2 border-emerald-300 absolute bottom-0 left-0" />
                <div className="w-12 h-12 border-b-2 border-r-2 border-emerald-300 absolute bottom-0 right-0" />
              </div>

              {/* Scanning Status Badge */}
              <div className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                <ScanLine className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                <span>Scanning Pathology...</span>
              </div>
            </div>

            {/* AI Result Card Pop Up */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.7 }}
              className="p-4 bg-slate-900 border-t border-slate-800 space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> Fungal Leaf Spot
                    </span>
                    <span className="text-xs font-semibold text-emerald-400">98.4% Confidence</span>
                  </div>
                  <h4 className="text-base font-bold text-white mt-1">
                    Early Blight (Alternaria solani)
                  </h4>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 space-y-1">
                <span className="font-semibold text-emerald-400 block">Recommended Action:</span>
                <p className="text-slate-300">Apply Copper Fungicide (0.2%) solution during early morning. Ensure proper spacing for airflow.</p>
              </div>
            </motion.div>

          </div>
        </motion.div>
      </div>
    </div>
  );
};
