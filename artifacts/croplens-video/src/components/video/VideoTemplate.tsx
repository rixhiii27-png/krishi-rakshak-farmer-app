import {
  VideoCanvas,
  type VideoAspectRatio,
  VideoPausedContext,
  useVideoPlayer,
} from '@/lib/video';
import { AnimatePresence, motion } from 'framer-motion';
import { Leaf } from 'lucide-react';
import { useEffect } from 'react';

import { Scene1 } from './video_scenes/Scene1';
import { Scene2 } from './video_scenes/Scene2';
import { Scene3 } from './video_scenes/Scene3';
import { Scene4 } from './video_scenes/Scene4';
import { Scene5 } from './video_scenes/Scene5';
import { Scene6 } from './video_scenes/Scene6';

export const SCENE_DURATIONS = {
  opening: 4200,
  scan: 4100,
  result: 4300,
  toolkit: 4000,
  access: 4100,
  close: 4500,
};

const VIDEO_ASPECT_RATIO: VideoAspectRatio = '9:16';

const SCENE_COMPONENTS = {
  opening: Scene1,
  scan: Scene2,
  result: Scene3,
  toolkit: Scene4,
  access: Scene5,
  close: Scene6,
} as const;

export default function VideoTemplate({
  durations = SCENE_DURATIONS,
  loop = true,
  paused = false,
  onSceneChange,
}: {
  durations?: Record<string, number>;
  loop?: boolean;
  paused?: boolean;
  onSceneChange?: (sceneKey: string) => void;
} = {}) {
  const { currentScene, currentSceneKey } = useVideoPlayer({
    durations,
    loop,
    paused,
  });

  useEffect(() => {
    onSceneChange?.(currentSceneKey);
  }, [currentSceneKey, onSceneChange]);

  const baseSceneKey = currentSceneKey.replace(/_r[12]$/, '') as keyof typeof SCENE_COMPONENTS;
  const sceneIndex = Object.keys(SCENE_DURATIONS).indexOf(baseSceneKey);
  const SceneComponent = SCENE_COMPONENTS[baseSceneKey] ?? SCENE_COMPONENTS.opening;

  return (
    <VideoPausedContext.Provider value={paused}>
      <VideoCanvas
        className="video-root"
        aspectRatio={VIDEO_ASPECT_RATIO}
        style={{ backgroundColor: 'var(--color-bg-dark)' }}
      >
        <div className="video-noise" />
        <motion.div
          aria-hidden="true"
          style={{
            position: 'absolute',
            zIndex: 1,
            width: '68vmin',
            height: '68vmin',
            borderRadius: '50%',
            background: 'var(--color-primary)',
            opacity: 0.13,
            filter: 'blur(1px)',
          }}
          animate={{
            x: sceneIndex === 0 ? '58vmin' : sceneIndex === 1 ? '-20vmin' : sceneIndex === 2 ? '56vmin' : sceneIndex === 3 ? '-12vmin' : sceneIndex === 4 ? '46vmin' : '5vmin',
            y: sceneIndex === 0 ? '118vmin' : sceneIndex === 1 ? '32vmin' : sceneIndex === 2 ? '-10vmin' : sceneIndex === 3 ? '124vmin' : sceneIndex === 4 ? '-14vmin' : '110vmin',
            scale: sceneIndex === 2 ? 1.8 : sceneIndex === 4 ? 0.75 : 1,
          }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
        />
        <motion.div
          aria-hidden="true"
          style={{
            position: 'absolute',
            zIndex: 1,
            right: '-24vmin',
            top: '41vmin',
            width: '48vmin',
            height: '48vmin',
            borderRadius: '50%',
            border: '.18vmin solid rgba(244,186,75,.32)',
          }}
          animate={{
            rotate: sceneIndex * 22,
            scale: sceneIndex === 3 ? 1.3 : 1,
          }}
          transition={{ duration: 1.7, ease: 'easeInOut' }}
        />
        <div className="video-wordmark">
          <div className="video-wordmark-mark">
            <Leaf size="3.2vmin" strokeWidth={2.3} />
          </div>
          <div>
            CropLens<span className="video-wordmark-sub">field companion</span>
          </div>
        </div>
        <AnimatePresence mode="sync">
          <SceneComponent key={currentSceneKey} />
        </AnimatePresence>
      </VideoCanvas>
    </VideoPausedContext.Provider>
  );
}
