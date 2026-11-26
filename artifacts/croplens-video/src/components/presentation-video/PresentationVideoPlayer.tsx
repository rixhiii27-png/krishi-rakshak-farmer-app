import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Maximize2, X, Award, Sparkles } from 'lucide-react';
import { audioSynth } from './audioSynth';

import { Scene1Intro } from './Scene1Intro';
import { Scene2CropLens } from './Scene2CropLens';
import { Scene3Marketing } from './Scene3Marketing';
import { Scene4Weather } from './Scene4Weather';
import { Scene5Tracker } from './Scene5Tracker';
import { Scene6CropGuide } from './Scene6CropGuide';
import { Scene7KrishiAI } from './Scene7KrishiAI';
import { Scene8LanguagesVoice } from './Scene8LanguagesVoice';
import { Scene9Ending } from './Scene9Ending';

export interface SceneConfig {
  id: string;
  title: string;
  duration: number; // in ms
  component: React.ComponentType;
}

export const SCENE_LIST: SceneConfig[] = [
  { id: 'intro', title: '0–3s Intro', duration: 3000, component: Scene1Intro },
  { id: 'croplens', title: '3–7s Crop Lens', duration: 4000, component: Scene2CropLens },
  { id: 'marketing', title: '7–11s Marketing', duration: 4000, component: Scene3Marketing },
  { id: 'weather', title: '11–14s Weather', duration: 3000, component: Scene4Weather },
  { id: 'tracker', title: '14–17s Farm Tracker', duration: 3000, component: Scene5Tracker },
  { id: 'guide', title: '17–20s Crop Guide', duration: 3000, component: Scene6CropGuide },
  { id: 'ai', title: '20–23s Krishi AI', duration: 3000, component: Scene7KrishiAI },
  { id: 'languages', title: '23–27s 22 Languages', duration: 4000, component: Scene8LanguagesVoice },
  { id: 'ending', title: '27–30s Ending', duration: 3000, component: Scene9Ending },
];

export const TOTAL_DURATION_MS = SCENE_LIST.reduce((acc, s) => acc + s.duration, 0); // 30,000 ms

interface PresentationVideoPlayerProps {
  onClose?: () => void;
  autoPlay?: boolean;
}

export const PresentationVideoPlayer: React.FC<PresentationVideoPlayerProps> = ({
  onClose,
  autoPlay = true,
}) => {
  const [currentSceneIdx, setCurrentSceneIdx] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Sound triggers on scene change
  useEffect(() => {
    if (!isPlaying) return;
    if (currentSceneIdx === 1) audioSynth.playScanBeep();
    else if (currentSceneIdx === 6) audioSynth.playVoiceWave();
    else if (currentSceneIdx === 7) audioSynth.playVoiceWave();
    else audioSynth.playSwoosh();
  }, [currentSceneIdx, isPlaying]);

  // Main Timer Loop
  useEffect(() => {
    if (!isPlaying) {
      audioSynth.stopMusic();
      return;
    }

    audioSynth.startMusic();

    const startTime = Date.now() - elapsedMs;
    const interval = setInterval(() => {
      const currentElapsed = Date.now() - startTime;

      if (currentElapsed >= TOTAL_DURATION_MS) {
        setElapsedMs(TOTAL_DURATION_MS);
        setIsPlaying(false);
        clearInterval(interval);
        return;
      }

      setElapsedMs(currentElapsed);

      // Determine active scene based on cumulative time
      let accumulated = 0;
      for (let i = 0; i < SCENE_LIST.length; i++) {
        accumulated += SCENE_LIST[i].duration;
        if (currentElapsed < accumulated) {
          setCurrentSceneIdx(i);
          break;
        }
      }
    }, 40);

    return () => clearInterval(interval);
  }, [isPlaying]);

  const handleTogglePlay = () => {
    if (elapsedMs >= TOTAL_DURATION_MS) {
      // Replay from start
      setElapsedMs(0);
      setCurrentSceneIdx(0);
      setIsPlaying(true);
    } else {
      setIsPlaying(!isPlaying);
    }
  };

  const handleRestart = () => {
    setElapsedMs(0);
    setCurrentSceneIdx(0);
    setIsPlaying(true);
    audioSynth.playSwoosh();
  };

  const handleToggleMute = () => {
    const muted = audioSynth.toggleMute();
    setIsMuted(muted);
  };

  const handleJumpToScene = (idx: number) => {
    let targetElapsed = 0;
    for (let i = 0; i < idx; i++) {
      targetElapsed += SCENE_LIST[i].duration;
    }
    setElapsedMs(targetElapsed);
    setCurrentSceneIdx(idx);
    setIsPlaying(true);
    audioSynth.playClickTick();
  };

  const handleToggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const CurrentSceneComponent = SCENE_LIST[currentSceneIdx].component;
  const secondsElapsed = Math.min(30, Math.floor(elapsedMs / 1000));

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-6xl mx-auto bg-slate-950 rounded-3xl overflow-hidden border border-slate-800 shadow-2xl font-sans"
    >
      {/* 16:9 Aspect Ratio Outer Frame Container */}
      <div className="relative w-full aspect-video bg-slate-950 overflow-hidden">
        
        {/* Active Scene Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`scene-${currentSceneIdx}`}
            className="w-full h-full"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          >
            <CurrentSceneComponent />
          </motion.div>
        </AnimatePresence>

        {/* Top Floating Header Overlay Controls */}
        <div className="absolute top-4 left-4 right-4 z-30 flex items-center justify-between pointer-events-auto">
          {/* Pitch Badge */}
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/80 border border-emerald-500/40 text-white text-xs font-bold backdrop-blur-md shadow-lg">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>30s Hackathon Pitch Video</span>
            <span className="text-slate-500">|</span>
            <span className="text-emerald-400 font-mono">00:{secondsElapsed.toString().padStart(2, '0')} / 00:30</span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleToggleMute}
              className="p-2.5 rounded-full bg-slate-900/80 border border-slate-700/80 text-white hover:text-emerald-400 hover:border-emerald-500/50 backdrop-blur-md transition-all"
              title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
            >
              {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
            <button
              onClick={handleToggleFullscreen}
              className="p-2.5 rounded-full bg-slate-900/80 border border-slate-700/80 text-white hover:text-emerald-400 hover:border-emerald-500/50 backdrop-blur-md transition-all"
              title="Toggle Fullscreen"
            >
              <Maximize2 size={16} />
            </button>
            {onClose && (
              <button
                onClick={onClose}
                className="p-2.5 rounded-full bg-slate-900/80 border border-slate-700/80 text-white hover:text-rose-400 hover:border-rose-500/50 backdrop-blur-md transition-all"
                title="Close Presentation"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Bottom Motion Video Player Control Bar */}
        <div className="absolute bottom-0 left-0 right-0 z-30 p-4 bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent flex flex-col gap-2.5">
          
          {/* Scene Progress Bar */}
          <div className="relative w-full h-2 bg-slate-800 rounded-full overflow-hidden flex gap-0.5">
            {SCENE_LIST.map((scene, idx) => {
              const sceneStartMs = SCENE_LIST.slice(0, idx).reduce((a, b) => a + b.duration, 0);
              const sceneEndMs = sceneStartMs + scene.duration;
              const sceneProgress = Math.max(
                0,
                Math.min(1, (elapsedMs - sceneStartMs) / scene.duration)
              );

              return (
                <div
                  key={scene.id}
                  onClick={() => handleJumpToScene(idx)}
                  className="relative flex-1 h-full bg-slate-800 cursor-pointer hover:bg-slate-700 transition-colors"
                  title={scene.title}
                >
                  <div
                    className={`h-full transition-all ${
                      idx < currentSceneIdx
                        ? 'bg-emerald-400'
                        : idx === currentSceneIdx
                        ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,1)]'
                        : 'bg-transparent'
                    }`}
                    style={{
                      width: `${idx === currentSceneIdx ? sceneProgress * 100 : idx < currentSceneIdx ? 100 : 0}%`,
                    }}
                  />
                </div>
              );
            })}
          </div>

          {/* Controls & Scene Pills Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2">
              <button
                onClick={handleTogglePlay}
                className="px-4 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all"
              >
                {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                <span>{isPlaying ? 'Pause' : elapsedMs >= TOTAL_DURATION_MS ? 'Replay' : 'Play Video'}</span>
              </button>
              <button
                onClick={handleRestart}
                className="px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-slate-300 hover:text-white text-xs flex items-center gap-1 transition-colors"
              >
                <RotateCcw size={13} />
                <span>Restart</span>
              </button>
            </div>

            {/* Scene Selector Pills */}
            <div className="flex items-center gap-1 overflow-x-auto max-w-full pb-1 scrollbar-none">
              {SCENE_LIST.map((scene, idx) => (
                <button
                  key={scene.id}
                  onClick={() => handleJumpToScene(idx)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all ${
                    idx === currentSceneIdx
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
                      : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {scene.title}
                </button>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
