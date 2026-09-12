import { motion } from 'framer-motion';
import { Check, Droplets, Leaf, ShieldCheck } from 'lucide-react';
import { SafeFrame } from '@/lib/video';

export function Scene3() {
  const symptoms = ['Brown rings', 'Yellowing leaves', 'Starts low'];
  return (
    <motion.section
      className="scene-shell"
      initial={{ clipPath: 'inset(0 0 100% 0)' }}
      animate={{ clipPath: 'inset(0 0 0% 0)' }}
      exit={{ clipPath: 'circle(0% at 12% 88%)', scale: 1.05 }}
      transition={{ duration: .85, ease: [0.16, 1, .3, 1] }}
      style={{ background: '#102f2a', color: '#f7f0df' }}
    >
      <div className="absolute" style={{ width: '94vmin', height: '94vmin', borderRadius: '50%', background: 'rgba(244,186,75,.12)', right: '-48vmin', top: '8vmin' }} />
      <div className="absolute" style={{ width: '50vmin', height: '50vmin', borderRadius: '50%', border: '1px solid rgba(247,240,223,.12)', left: '-30vmin', bottom: '12vmin' }} />
      <SafeFrame>
        <motion.div className="scene-kicker" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .25, duration: .4 }}>
          02 / understand the signal
        </motion.div>
        <motion.h2 className="scene-title" initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .4, duration: .65 }} style={{ maxWidth: '92%' }}>
          From image<br />to <span style={{ color: '#f4ba4b' }}>action.</span>
        </motion.h2>
        <motion.div className="ui-card" initial={{ opacity: 0, y: 70, rotate: -2 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ delay: .7, duration: .8, ease: [0.16, 1, .3, 1] }} style={{ position: 'absolute', left: '6vmin', right: '6vmin', top: '73vmin', padding: '4vmin', background: '#f2ead8', color: '#153c35' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div className="ui-label" style={{ color: '#55796b' }}>Likely issue</div>
              <div style={{ marginTop: '1.1vmin', fontFamily: 'var(--font-display)', fontSize: '6.2vmin', lineHeight: .92, letterSpacing: '-.07em' }}>Tomato<br />early blight</div>
            </div>
            <div style={{ width: '14vmin', height: '14vmin', borderRadius: '50%', border: '1.3vmin solid #f4ba4b', borderLeftColor: 'rgba(244,186,75,.25)', display: 'grid', placeItems: 'center', transform: 'rotate(-28deg)' }}>
              <span style={{ transform: 'rotate(28deg)', fontFamily: 'var(--font-mono)', fontSize: '2.3vmin' }}>87.4%</span>
            </div>
          </div>
          <div style={{ marginTop: '3vmin', display: 'grid', gap: '1.4vmin' }}>
            {symptoms.map((item, index) => (
              <motion.div key={item} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.18 + index * .13, duration: .35 }} style={{ display: 'flex', alignItems: 'center', gap: '1.5vmin', paddingTop: '1.3vmin', borderTop: '1px solid rgba(21,60,53,.14)', fontSize: '2.25vmin', color: '#55796b' }}>
                <span className="mini-dot" style={{ width: '1.6vmin', height: '1.6vmin', boxShadow: 'none', background: index === 0 ? '#c9785e' : '#9bbf8c' }} />{item}
              </motion.div>
            ))}
          </div>
          <motion.div initial={{ opacity: 0, scale: .95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.65, duration: .4 }} style={{ marginTop: '3vmin', padding: '2.1vmin', borderRadius: '2vmin', background: '#d9e8d5', display: 'flex', alignItems: 'center', gap: '1.6vmin' }}>
            <ShieldCheck size="4.5vmin" color="#55796b" />
            <div><div className="ui-label" style={{ color: '#55796b' }}>Recommended action</div><div style={{ marginTop: '.5vmin', fontSize: '2.3vmin', lineHeight: 1.25 }}>Remove affected leaves. Water at the soil.</div></div>
          </motion.div>
        </motion.div>
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.2, duration: .5 }} style={{ position: 'absolute', left: '7vmin', top: '55vmin', display: 'flex', gap: '2.5vmin', color: '#b9d6c7' }}>
          <Leaf size="7vmin" strokeWidth={1} /><Droplets size="7vmin" strokeWidth={1} />
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.9 }} style={{ position: 'absolute', right: '6vmin', bottom: '12vmin', display: 'flex', alignItems: 'center', gap: '1vmin', color: '#a7cf83', fontFamily: 'var(--font-mono)', fontSize: '1.5vmin' }}>
          <Check size="2.4vmin" /> Clear next step
        </motion.div>
      </SafeFrame>
    </motion.section>
  );
}