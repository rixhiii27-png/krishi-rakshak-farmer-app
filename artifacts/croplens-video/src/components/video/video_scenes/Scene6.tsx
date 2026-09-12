import { motion } from 'framer-motion';
import { Leaf } from 'lucide-react';
import { MediaFrame, SafeFrame } from '@/lib/video';

export function Scene6() {
  return (
    <motion.section
      className="scene-shell"
      initial={{ clipPath: 'inset(100% 0 0 0)', scale: 1.06 }}
      animate={{ clipPath: 'inset(0% 0 0 0)', scale: 1 }}
      exit={{ clipPath: 'circle(0% at 88% 13%)', scale: 1.07 }}
      transition={{ duration: 1, ease: [0.16, 1, .3, 1] }}
      style={{ background: '#163e36', color: '#f7f0df' }}
    >
      <MediaFrame className="absolute inset-0 opacity-55" position="right">
        <img src={`${import.meta.env.BASE_URL}assets/farmer-field.jpg`} alt="" />
      </MediaFrame>
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(16,47,42,.2), #102f2a 78%)' }} />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, #102f2a 3%, rgba(16,47,42,.55), rgba(16,47,42,.1))' }} />
      <SafeFrame>
        <div style={{ position: 'absolute', left: '6vmin', right: '6vmin', bottom: '15vmin' }}>
          <motion.div initial={{ scaleX: 0, opacity: 0 }} animate={{ scaleX: 1, opacity: 1 }} transition={{ delay: .45, duration: .65 }} className="hairline" style={{ width: '100%', color: '#f4ba4b', marginBottom: '5vmin' }} />
          <motion.div className="scene-kicker" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .72, duration: .4 }}>CropLens / field companion</motion.div>
          <motion.h2 className="scene-title" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .88, duration: .82, ease: [0.16, 1, .3, 1] }} style={{ maxWidth: '93%' }}>
            Look closely.<br /><span style={{ color: '#f4ba4b' }}>Grow confidently.</span>
          </motion.h2>
          <motion.p className="scene-copy" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.45, duration: .5 }} style={{ color: 'rgba(247,240,223,.72)', maxWidth: '70%' }}>
            Scan a crop. Understand the result. Take the next good step.
          </motion.p>
          <motion.div initial={{ opacity: 0, scale: .7, rotate: -10 }} animate={{ opacity: 1, scale: 1, rotate: -5 }} transition={{ delay: 1.4, type: 'spring', stiffness: 260, damping: 18 }} style={{ position: 'absolute', right: '1vmin', top: '-4vmin', width: '15vmin', height: '15vmin', borderRadius: '4vmin 4vmin 4vmin 1vmin', display: 'grid', placeItems: 'center', background: '#f4ba4b', color: '#153c35', boxShadow: '1vmin 1.2vmin 0 rgba(0,0,0,.16)' }}>
            <Leaf size="8vmin" strokeWidth={1.4} />
          </motion.div>
        </div>
      </SafeFrame>
    </motion.section>
  );
}