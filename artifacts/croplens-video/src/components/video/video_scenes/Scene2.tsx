import { motion } from 'framer-motion';
import { Camera, ScanLine } from 'lucide-react';
import { MediaFrame, SafeFrame } from '@/lib/video';

export function Scene2() {
  return (
    <motion.section
      className="scene-shell"
      initial={{ clipPath: 'circle(0% at 88% 13%)', scale: 1.04 }}
      animate={{ clipPath: 'circle(145% at 88% 13%)', scale: 1 }}
      exit={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%, 0 88%, 100% 62%)' }}
      transition={{ duration: .85, ease: [0.16, 1, .3, 1] }}
      style={{ background: '#e7ead8', color: '#153c35' }}
    >
      <div className="absolute inset-0" style={{ background: 'radial-gradient(circle at 80% 34%, rgba(244,186,75,.5), transparent 31%), linear-gradient(135deg, #d9e8d5 0%, #f2ead8 66%)' }} />
      <div className="absolute" style={{ width: '70vmin', height: '70vmin', borderRadius: '50%', border: '1px solid rgba(21,60,53,.12)', right: '-31vmin', top: '20vmin' }} />
      <SafeFrame>
        <motion.div className="scene-kicker" initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .28, duration: .45 }} style={{ color: '#55796b' }}>
          01 / start with a clear photo
        </motion.div>
        <motion.h2 className="scene-title" initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .42, duration: .65 }} style={{ color: '#153c35', maxWidth: '80%' }}>
          Point.<br /><span style={{ color: '#c9785e' }}>Scan.</span>
        </motion.h2>
        <motion.div
          className="phone-frame"
          initial={{ opacity: 0, y: 80, rotate: 5 }}
          animate={{ opacity: 1, y: 0, rotate: 2 }}
          transition={{ delay: .58, duration: .9, ease: [0.16, 1, .3, 1] }}
          style={{ position: 'absolute', width: '61vmin', height: '111vmin', left: '20vmin', top: '53vmin', transformOrigin: 'center top' }}
        >
          <MediaFrame className="absolute inset-0" position="center">
            <img src={`${import.meta.env.BASE_URL}assets/tomato-leaf.png`} alt="" style={{ background: 'linear-gradient(145deg,#739970,#d4dfb6)' }} />
          </MediaFrame>
          <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(16,47,42,.05) 40%, rgba(16,47,42,.72) 100%)' }} />
          <div className="scan-reticle" style={{ top: '28%', left: '22%' }} />
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '210%' }}
            transition={{ delay: 1, duration: 1.35, ease: 'easeInOut' }}
            style={{ position: 'absolute', left: 0, top: '50%', width: '42%', height: '.55vmin', background: '#f4ba4b', boxShadow: '0 0 2vmin #f4ba4b' }}
          />
          <div style={{ position: 'absolute', left: '7vmin', right: '7vmin', bottom: '7vmin', color: '#f7f0df' }}>
            <div className="ui-label" style={{ color: '#f4ba4b' }}>CropLens camera</div>
            <div style={{ marginTop: '1.4vmin', fontFamily: 'var(--font-display)', fontSize: '5.8vmin', lineHeight: .95, letterSpacing: '-.07em' }}>Looking closely…</div>
          </div>
        </motion.div>
        <motion.div className="ui-card" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.32, duration: .55 }} style={{ position: 'absolute', right: '6vmin', top: '74vmin', padding: '2.6vmin', width: '31vmin', color: '#153c35' }}>
          <Camera size="4.8vmin" strokeWidth={1.5} />
          <div className="ui-label" style={{ marginTop: '1.6vmin' }}>one photo</div>
          <div style={{ marginTop: '.7vmin', fontFamily: 'var(--font-display)', fontSize: '4.5vmin', lineHeight: .95, letterSpacing: '-.06em' }}>No guesswork.</div>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.48, type: 'spring', stiffness: 360, damping: 20 }} style={{ position: 'absolute', right: '8vmin', top: '50vmin', color: '#c9785e' }}>
          <ScanLine size="10vmin" strokeWidth={1} />
        </motion.div>
      </SafeFrame>
    </motion.section>
  );
}