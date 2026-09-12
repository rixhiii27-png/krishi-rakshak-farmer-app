import { motion } from 'framer-motion';
import { Leaf } from 'lucide-react';
import { MediaFrame, SafeFrame } from '@/lib/video';

export function Scene1() {
  return (
    <motion.section
      className="scene-shell"
      initial={{ clipPath: 'inset(100% 0 0 0)' }}
      animate={{ clipPath: 'inset(0% 0 0 0)' }}
      exit={{ clipPath: 'circle(0% at 88% 13%)', scale: 1.05 }}
      transition={{ duration: .9, ease: [0.16, 1, .3, 1] }}
      style={{ background: '#163e36' }}
    >
      <MediaFrame className="absolute inset-0 opacity-75" position="right">
        <img src={`${import.meta.env.BASE_URL}assets/farmer-field.jpg`} alt="" />
      </MediaFrame>
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(16,47,42,.18) 0%, rgba(16,47,42,.4) 45%, #102f2a 92%)' }} />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, #102f2a 0%, rgba(16,47,42,.68) 42%, rgba(16,47,42,.12) 100%)' }} />
      <SafeFrame>
        <div style={{ position: 'absolute', left: '6vmin', bottom: '15vmin', width: '82%' }}>
          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ delay: .45, duration: .55 }}
            className="hairline"
            style={{ width: '26%', color: '#f4ba4b', marginBottom: '4vmin' }}
          />
          <motion.div
            className="scene-kicker"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: .6, duration: .45 }}
          >
            A field companion for India
          </motion.div>
          <motion.h1
            className="scene-title"
            initial={{ opacity: 0, y: 32, rotate: 1.5 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ delay: .78, duration: .78, ease: [0.16, 1, .3, 1] }}
            style={{ color: '#f7f0df', maxWidth: '86%' }}
          >
            Every leaf<br />has a story.
          </motion.h1>
          <motion.p
            className="scene-copy"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.35, duration: .55 }}
            style={{ color: 'rgba(247,240,223,.72)', maxWidth: '67%' }}
          >
            When the crop changes, a farmer needs the next useful answer.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, scale: .8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: .95, type: 'spring', stiffness: 360, damping: 22 }}
            style={{ position: 'absolute', right: '-3vmin', bottom: '4vmin', color: '#f4ba4b' }}
          >
            <Leaf size="9vmin" strokeWidth={1.15} />
          </motion.div>
        </div>
      </SafeFrame>
    </motion.section>
  );
}