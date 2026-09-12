import { motion } from 'framer-motion';
import { Languages, Mic, WifiOff } from 'lucide-react';
import { SafeFrame } from '@/lib/video';

const languageChips = ['हिन्दी', 'ಕನ್ನಡ', 'English'];

export function Scene5() {
  return (
    <motion.section
      className="scene-shell"
      initial={{ clipPath: 'circle(0% at 16% 82%)' }}
      animate={{ clipPath: 'circle(145% at 16% 82%)' }}
      exit={{ clipPath: 'circle(0% at 88% 18%)', scale: 1.04 }}
      transition={{ duration: .9, ease: [0.16, 1, .3, 1] }}
      style={{ background: '#e48667', color: '#153c35' }}
    >
      <div className="absolute inset-0" style={{ background: 'linear-gradient(160deg, #e8a17f, #f4ba4b 110%)' }} />
      <div className="absolute" style={{ width: '75vmin', height: '75vmin', borderRadius: '50%', border: '1px solid rgba(21,60,53,.16)', left: '-34vmin', bottom: '-18vmin' }} />
      <SafeFrame>
        <motion.div className="scene-kicker" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .25, duration: .4 }} style={{ color: 'rgba(21,60,53,.68)' }}>
          Built for real field days
        </motion.div>
        <motion.h2 className="scene-title" initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .4, duration: .64 }} style={{ color: '#153c35', maxWidth: '89%' }}>
          Help that<br /><span style={{ color: '#f7f0df' }}>speaks farmer.</span>
        </motion.h2>
        <motion.div className="ui-card" initial={{ opacity: 0, scale: .86, y: 60 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ delay: .7, duration: .8, ease: [0.16, 1, .3, 1] }} style={{ position: 'absolute', left: '6vmin', right: '6vmin', top: '77vmin', padding: '4vmin', background: '#f2ead8', color: '#153c35' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '2vmin' }}>
              <div style={{ width: '10vmin', height: '10vmin', borderRadius: '3vmin', display: 'grid', placeItems: 'center', background: '#153c35', color: '#f4ba4b' }}><Mic size="5vmin" /></div>
              <div><div className="ui-label" style={{ color: '#55796b' }}>Ask CropLens</div><div style={{ marginTop: '.7vmin', fontFamily: 'var(--font-display)', fontSize: '4.9vmin', lineHeight: .9, letterSpacing: '-.06em' }}>“What now?”</div></div>
            </div>
            <Languages size="6vmin" color="#c9785e" strokeWidth={1.4} />
          </div>
          <div style={{ height: '10vmin', marginTop: '4vmin', display: 'flex', alignItems: 'center', gap: '.9vmin', padding: '0 1vmin' }}>
            {[2, 5, 3, 7, 4, 9, 3, 6, 2, 7, 4, 8, 3, 5, 2, 7, 4, 6, 3, 8, 5, 2, 6, 4].map((height, index) => (
              <motion.span key={index} animate={{ height: [`${height}vmin`, `${Math.max(1.5, height - 2)}vmin`, `${height}vmin`] }} transition={{ duration: 1.15 + index * .02, repeat: Infinity, ease: 'easeInOut', delay: index * .025 }} style={{ width: '.65vmin', borderRadius: '99px', background: index % 4 === 0 ? '#c9785e' : '#55796b' }} />
            ))}
          </div>
          <div style={{ display: 'flex', gap: '1.4vmin', flexWrap: 'wrap', marginTop: '2vmin' }}>
            {languageChips.map((chip, index) => <motion.span key={chip} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.32 + index * .14 }} style={{ borderRadius: '99px', padding: '1.1vmin 1.8vmin', background: index === 0 ? '#f4ba4b' : '#d9e8d5', fontSize: '1.9vmin', fontWeight: 700 }}>{chip}</motion.span>)}
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, x: 25 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.55, duration: .45 }} style={{ position: 'absolute', right: '6vmin', bottom: '11vmin', display: 'flex', alignItems: 'center', gap: '1.2vmin', fontFamily: 'var(--font-mono)', fontSize: '1.6vmin', color: '#153c35' }}>
          <WifiOff size="2.7vmin" /> Works without signal
        </motion.div>
      </SafeFrame>
    </motion.section>
  );
}