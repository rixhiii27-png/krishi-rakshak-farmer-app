import { motion } from 'framer-motion';
import { BookOpen, CloudSun, Newspaper, Store } from 'lucide-react';
import { SafeFrame } from '@/lib/video';

const tools = [
  { label: 'Weather today', value: '29°', note: '18% rain', icon: CloudSun, color: '#c9e1e0', tilt: -4 },
  { label: 'Market prices', value: '₹7,420', note: 'Tur dal / quintal', icon: Store, color: '#f6d58a', tilt: 3 },
  { label: 'Crop guides', value: '8 crops', note: 'Saved on phone', icon: BookOpen, color: '#c5dcb8', tilt: -2 },
  { label: 'Field news', value: '4 updates', note: 'Useful today', icon: Newspaper, color: '#e9b7a2', tilt: 4 },
];

export function Scene4() {
  return (
    <motion.section
      className="scene-shell"
      initial={{ clipPath: 'polygon(0 0, 100% 0, 100% 0, 0 0)' }}
      animate={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)' }}
      exit={{ clipPath: 'polygon(0 100%, 100% 100%, 100% 100%, 0 100%)' }}
      transition={{ duration: .82, ease: [0.16, 1, .3, 1] }}
      style={{ background: '#f2ead8', color: '#153c35' }}
    >
      <div className="absolute inset-0" style={{ background: 'linear-gradient(145deg, #f2ead8, #d9e8d5)' }} />
      <motion.div animate={{ rotate: [0, 8, 0], x: [0, 2, 0] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }} className="absolute" style={{ width: '70vmin', height: '70vmin', border: '1px solid rgba(21,60,53,.12)', borderRadius: '50%', right: '-26vmin', top: '-18vmin' }} />
      <SafeFrame>
        <motion.div className="scene-kicker" initial={{ opacity: 0, y: -15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .24, duration: .42 }} style={{ color: '#55796b' }}>
          More than a scan
        </motion.div>
        <motion.h2 className="scene-title" initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .4, duration: .62 }} style={{ color: '#153c35', maxWidth: '83%' }}>
          One place<br />for <span style={{ color: '#c9785e' }}>the day.</span>
        </motion.h2>
        <motion.p className="scene-copy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .84, duration: .45 }} style={{ color: '#55796b', maxWidth: '74%' }}>
          Practical context around every crop decision.
        </motion.p>
        <div style={{ position: 'absolute', left: '6vmin', right: '6vmin', top: '76vmin', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3vmin' }}>
          {tools.map(({ label, value, note, icon: Icon, color, tilt }, index) => (
            <motion.div key={label} initial={{ opacity: 0, y: 55, rotate: tilt * 2 }} animate={{ opacity: 1, y: 0, rotate: tilt }} transition={{ delay: .72 + index * .13, duration: .58, ease: [0.16, 1, .3, 1] }} style={{ padding: '3.2vmin 3vmin', minHeight: '28vmin', borderRadius: '3.2vmin', background: color, boxShadow: '0 1.3vmin 3vmin rgba(21,60,53,.12)', color: '#153c35' }}>
              <Icon size="5vmin" strokeWidth={1.45} />
              <div className="ui-label" style={{ marginTop: '2.8vmin', color: 'rgba(21,60,53,.65)' }}>{label}</div>
              <div style={{ marginTop: '.8vmin', fontFamily: 'var(--font-display)', fontSize: '5.6vmin', lineHeight: .9, letterSpacing: '-.07em' }}>{value}</div>
              <div style={{ marginTop: '1.5vmin', fontSize: '1.9vmin', color: 'rgba(21,60,53,.64)' }}>{note}</div>
            </motion.div>
          ))}
        </div>
      </SafeFrame>
    </motion.section>
  );
}