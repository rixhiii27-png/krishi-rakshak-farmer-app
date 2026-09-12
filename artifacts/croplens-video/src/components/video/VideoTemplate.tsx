import {
  VideoCanvas,
  type VideoAspectRatio,
  useVideoPlayer,
} from '@/lib/video';
import { AnimatePresence, motion } from 'framer-motion';
import { Leaf } from 'lucide-react';

import { Scene1 } from './video_scenes/Scene1';
import { Scene2 } from './video_scenes/Scene2';
import { Scene3 } from './video_scenes/Scene3';
import { Scene4 } from './video_scenes/Scene4';
import { Scene5 } from './video_scenes/Scene5';
import { Scene6 } from './video_scenes/Scene6';

const SCENE_DURATIONS = {
  opening: 4200,
  scan: 4100,
  result: 4300,
  toolkit: 4000,
  access: 4100,
  close: 4500,
};

const VIDEO_ASPECT_RATIO: VideoAspectRatio = '9:16';

export default function VideoTemplate() {
  const { currentScene } = useVideoPlayer({
    durations: SCENE_DURATIONS,
  });

  const scene = [
    <Scene1 key="opening" />,
    <Scene2 key="scan" />,
    <Scene3 key="result" />,
    <Scene4 key="toolkit" />,
    <Scene5 key="access" />,
    <Scene6 key="close" />,
  ][currentScene];

  return (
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
          opacity: .13,
          filter: 'blur(1px)',
        }}
        animate={{
          x: currentScene === 0 ? '58vmin' : currentScene === 1 ? '-20vmin' : currentScene === 2 ? '56vmin' : currentScene === 3 ? '-12vmin' : currentScene === 4 ? '46vmin' : '5vmin',
          y: currentScene === 0 ? '118vmin' : currentScene === 1 ? '32vmin' : currentScene === 2 ? '-10vmin' : currentScene === 3 ? '124vmin' : currentScene === 4 ? '-14vmin' : '110vmin',
          scale: currentScene === 2 ? 1.8 : currentScene === 4 ? .75 : 1,
        }}
        transition={{ duration: 1.4, ease: [0.16, 1, .3, 1] }}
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
        animate={{ rotate: currentScene * 22, scale: currentScene === 3 ? 1.3 : 1 }}
        transition={{ duration: 1.7, ease: 'easeInOut' }}
      />
      <div className="video-wordmark">
        <div className="video-wordmark-mark"><Leaf size="3.2vmin" strokeWidth={2.3} /></div>
        <div>CropLens<span className="video-wordmark-sub">field companion</span></div>
      </div>
      <AnimatePresence mode="sync">
        {scene}
      </AnimatePresence>
    </VideoCanvas>
  );
}
