import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Lock,
  Pause,
  Play,
  Repeat,
} from 'lucide-react';

import VideoTemplate, { SCENE_DURATIONS } from './VideoTemplate';
import { useSceneControls } from './useSceneControls';

const SCENE_DETAILS: Record<string, { title: string; filePath: string }> = {
  opening: {
    title: 'The field decision',
    filePath: 'src/components/video/video_scenes/Scene1.tsx',
  },
  scan: {
    title: 'Scan your crop',
    filePath: 'src/components/video/video_scenes/Scene2.tsx',
  },
  result: {
    title: 'Clear disease guidance',
    filePath: 'src/components/video/video_scenes/Scene3.tsx',
  },
  toolkit: {
    title: 'Weather and market tools',
    filePath: 'src/components/video/video_scenes/Scene4.tsx',
  },
  access: {
    title: 'Voice, language, offline',
    filePath: 'src/components/video/video_scenes/Scene5.tsx',
  },
  close: {
    title: 'CropLens promise',
    filePath: 'src/components/video/video_scenes/Scene6.tsx',
  },
};

function formatTime(durationMs: number) {
  const totalSeconds = Math.max(0, Math.floor(durationMs / 1000));
  return `${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, '0')}`;
}

function PlaybackStatus({
  sceneKeys,
  activeIndex,
  activeDuration,
  activeStartTime,
  totalDuration,
  tick,
  paused,
  onJumpTo,
}: {
  sceneKeys: string[];
  activeIndex: number;
  activeDuration: number;
  activeStartTime: number;
  totalDuration: number;
  tick: number;
  paused: boolean;
  onJumpTo: (index: number) => void;
}) {
  const [elapsed, setElapsed] = useState(0);
  const elapsedBaseRef = useRef(0);

  useEffect(() => {
    setElapsed(0);
    elapsedBaseRef.current = 0;
  }, [tick]);

  useEffect(() => {
    if (paused) return undefined;
    const start = performance.now();
    const timer = window.setInterval(() => {
      setElapsed(elapsedBaseRef.current + performance.now() - start);
    }, 60);
    return () => {
      window.clearInterval(timer);
      elapsedBaseRef.current += performance.now() - start;
    };
  }, [paused, tick]);

  const progress = activeDuration
    ? Math.min(1, elapsed / activeDuration)
    : 0;
  const totalElapsed = Math.min(
    totalDuration,
    activeStartTime + Math.min(elapsed, activeDuration),
  );

  return (
    <>
      <div className="flex flex-1 items-center gap-1.5">
        {sceneKeys.map((key, index) => (
          <button
            key={key}
            className="relative h-2.5 min-h-2.5 flex-1 overflow-hidden rounded-full bg-white/20 transition-all hover:h-3.5"
            onClick={() => onJumpTo(index)}
            aria-label={`Jump to scene ${index + 1}`}
            type="button"
          >
            <span
              className="absolute inset-y-0 left-0 rounded-full bg-white/90"
              style={{
                width: `${index === activeIndex ? progress * 100 : 0}%`,
              }}
            />
          </button>
        ))}
      </div>
      <span className="shrink-0 font-mono text-xs text-white/70">
        {activeIndex + 1}/{sceneKeys.length}
      </span>
      <span className="shrink-0 font-mono text-xs tabular-nums text-white/70">
        {formatTime(totalElapsed)} / {formatTime(totalDuration)}
      </span>
    </>
  );
}

export default function VideoWithControls() {
  const isIframed =
    typeof window !== 'undefined' && window.self !== window.top;
  const {
    sceneKeys,
    activeIndex,
    locked,
    paused,
    mountKey,
    tick,
    durations,
    activeDuration,
    activeStartTime,
    totalDuration,
    onSceneChange,
    jumpTo,
    toggleLock,
    togglePause,
  } = useSceneControls(SCENE_DURATIONS);
  const sensorRef = useRef<HTMLDivElement | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [tapPinned, setTapPinned] = useState(false);

  const handleJumpTo = useCallback(
    (index: number) => {
      jumpTo(index);
      const key = sceneKeys[index];
      const details = SCENE_DETAILS[key];
      if (details) {
        window.parent.postMessage(
          {
            type: 'REPLIT_VIDEO_SCENE_SELECTED',
            payload: {
              sceneIndex: index,
              sceneCount: sceneKeys.length,
              sceneTitle: details.title,
              filePath: details.filePath,
              lineNumber: 1,
            },
          },
          '*',
        );
      }
    },
    [jumpTo, sceneKeys],
  );

  useEffect(() => {
    if (!paused) return undefined;
    const animations = document
      .getAnimations()
      .filter((animation) => animation.playState === 'running');
    animations.forEach((animation) => animation.pause());
    return () => animations.forEach((animation) => animation.play());
  }, [paused]);

  useEffect(() => {
    if (!(collapsed && tapPinned)) return undefined;
    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') return;
      if (!sensorRef.current?.contains(event.target as Node)) {
        setTapPinned(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [collapsed, tapPinned]);

  if (!isIframed) return <VideoTemplate />;

  const visible = !collapsed || hovering || tapPinned;

  return (
    <div className="relative h-screen w-full">
      <VideoTemplate
        key={mountKey}
        durations={durations}
        paused={paused}
        onSceneChange={onSceneChange}
      />
      <div
        ref={sensorRef}
        className="absolute bottom-0 left-0 right-0 z-50 flex h-1/4 flex-col justify-end"
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') setHovering(true);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') setHovering(false);
        }}
        onPointerDown={(event) => {
          if (event.pointerType !== 'mouse' && collapsed) setTapPinned(true);
        }}
      >
        <div className="flex-1" aria-hidden="true" />
        <div
          className={`flex items-center gap-2 bg-black/60 px-3 py-2 backdrop-blur-md transition-all duration-200 ${
            visible
              ? 'translate-y-0 opacity-100'
              : 'pointer-events-none translate-y-full opacity-0'
          }`}
          aria-hidden={!visible}
        >
          <button
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white"
            onClick={togglePause}
            aria-label={paused ? 'Play video' : 'Pause video'}
            type="button"
          >
            {paused ? <Play size={18} /> : <Pause size={18} />}
          </button>
          <button
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
              locked ? 'bg-white/15 text-white' : 'text-white/70 hover:bg-white/10'
            }`}
            onClick={toggleLock}
            aria-label={locked ? 'Unlock current scene' : 'Loop current scene'}
            type="button"
          >
            {locked ? <Lock size={17} /> : <Repeat size={17} />}
          </button>
          <div className="h-6 w-px bg-white/15" aria-hidden="true" />
          <PlaybackStatus
            sceneKeys={sceneKeys}
            activeIndex={activeIndex}
            activeDuration={activeDuration}
            activeStartTime={activeStartTime}
            totalDuration={totalDuration}
            tick={tick}
            paused={paused}
            onJumpTo={handleJumpTo}
          />
          <button
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white"
            onClick={() => {
              setCollapsed((value) => !value);
              setHovering(false);
              setTapPinned(false);
            }}
            aria-label={collapsed ? 'Show controls' : 'Hide controls'}
            type="button"
          >
            {collapsed ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>
        </div>
      </div>
    </div>
  );
}