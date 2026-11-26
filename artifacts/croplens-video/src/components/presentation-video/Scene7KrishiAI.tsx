import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Mic, Bot, Send, User, CheckCircle2 } from 'lucide-react';

export const Scene7KrishiAI: React.FC = () => {
  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950 flex items-center justify-center font-sans p-4 sm:p-8">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950/50" />

      {/* Glowing Floating Orbs */}
      <div className="absolute top-1/3 left-1/3 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none animate-pulse" />

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Left Side Header */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="md:col-span-5 flex flex-col justify-center space-y-3"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold uppercase tracking-wider w-fit">
            <Bot className="w-3.5 h-3.5 text-emerald-400" />
            <span>24/7 Voice & Chat Copilot</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            KRISHI AI
          </h2>

          <p className="text-base sm:text-xl text-emerald-200/90 font-medium leading-relaxed">
            Your intelligent agricultural assistant
          </p>

          <p className="text-xs sm:text-sm text-slate-300">
            Ask any farming question in your native spoken language. Receives instant expert advice backed by agricultural science.
          </p>
        </motion.div>

        {/* Right Side: Chat Interface Mockup */}
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="md:col-span-7"
        >
          <div className="bg-slate-900/95 border border-emerald-500/30 rounded-3xl p-5 shadow-2xl shadow-emerald-950/60 backdrop-blur-md space-y-4">
            
            {/* Chat Top Header Bar */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                    KRISHI AI Expert <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  </h4>
                  <span className="text-[11px] text-emerald-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Online • Ready for Voice Input
                  </span>
                </div>
              </div>
            </div>

            {/* Conversation Bubbles */}
            <div className="space-y-3 text-xs">
              
              {/* Farmer Question */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.4 }}
                className="flex items-start justify-end gap-2"
              >
                <div className="max-w-[85%] bg-emerald-600 text-white p-3 rounded-2xl rounded-tr-none shadow-md">
                  <div className="flex items-center gap-1.5 text-[10px] text-emerald-200 mb-1">
                    <Mic className="w-3 h-3 text-amber-300 animate-pulse" /> Voice Question (Hindi / English)
                  </div>
                  <p className="font-medium">"How do I protect my cotton crop from pink bollworm organic control?"</p>
                </div>
                <div className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center text-slate-300">
                  <User className="w-4 h-4" />
                </div>
              </motion.div>

              {/* KRISHI AI Response */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.7 }}
                className="flex items-start gap-2"
              >
                <div className="w-7 h-7 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="max-w-[85%] bg-slate-950 border border-slate-800 text-slate-200 p-3 rounded-2xl rounded-tl-none shadow-md space-y-2">
                  <div className="flex items-center justify-between text-[10px] text-emerald-400 font-semibold">
                    <span>KRISHI AI Advisory</span>
                    <span>Confidence: 99.1%</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed">
                    1. Install pheromone traps (5/acre) to monitor bollworm adult moths.<br />
                    2. Spray Neem oil extract (5% solution) or release Trichogramma egg parasitoids.
                  </p>
                </div>
              </motion.div>

            </div>

            {/* Input bar simulation */}
            <div className="pt-2 flex items-center gap-2">
              <div className="flex-1 bg-slate-950 border border-slate-800 rounded-full px-4 py-2 text-xs text-slate-400 flex items-center justify-between">
                <span>Ask Krishi AI anything...</span>
                <Mic className="w-4 h-4 text-emerald-400 animate-pulse" />
              </div>
              <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-slate-950">
                <Send className="w-4 h-4" />
              </div>
            </div>

          </div>
        </motion.div>
      </div>
    </div>
  );
};
