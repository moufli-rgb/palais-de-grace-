import { useEffect, useState } from 'react';
import { animate, motion, useReducedMotion } from 'framer-motion';
import { Arches, EASE } from './motion';

/** Ouverture : arches dorées sur vert, puis le rideau se lève. Une fois par session, passable au toucher. */
export function Intro({ onDone }: { onDone: () => void }) {
  const reduced = useReducedMotion();
  useEffect(() => {
    const t = setTimeout(onDone, reduced ? 0 : 2300);
    return () => clearTimeout(t);
  }, [onDone, reduced]);
  return (
    <motion.div
      onClick={onDone}
      className="intro fixed inset-0 z-[60] bg-[#145A32] flex flex-col items-center justify-center"
      exit={{ y: '-100%', borderBottomLeftRadius: '50% 18%', borderBottomRightRadius: '50% 18%' }}
      transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
    >
      <Arches className="w-48" />
      <div className="flex font-serif text-6xl text-white mt-6 overflow-hidden">
        {['P', 'D', 'G'].map((l, i) => (
          <motion.span key={l} className="px-1.5" initial={{ y: '110%', rotate: 12 }} animate={{ y: 0, rotate: 0 }} transition={{ delay: 0.7 + i * 0.14, duration: 0.8, ease: EASE }}>
            {l}
          </motion.span>
        ))}
      </div>
      <motion.div className="h-px w-40 bg-[#C6A45C] mt-3" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 1.2, duration: 0.9, ease: EASE }} />
    </motion.div>
  );
}

/** Voile en arche qui balaie l’écran à chaque changement d’interface. */
export function Curtain() {
  if (useReducedMotion()) return null;
  return (
    <motion.div
      aria-hidden="true"
      className="no-print fixed inset-x-0 top-0 h-dvh z-50 pointer-events-none bg-[#145A32] border-y-4 border-[#C6A45C] rounded-t-[50%_12%] rounded-b-[50%_12%]"
      initial={{ y: '101%' }}
      animate={{ y: ['101%', '0%', '-102%'] }}
      transition={{ duration: 0.8, times: [0, 0.45, 1], ease: 'easeInOut' }}
    />
  );
}

/** Rosace géométrique : se dessine puis tourne lentement. */
export function RoseWindow({ children }: { children: React.ReactNode }) {
  const draw = (delay: number) => ({ initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { delay, duration: 1.6, ease: EASE } });
  return (
    <div className="relative w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center">
      <div className="halo" />
      <svg viewBox="-100 -100 200 200" fill="none" aria-hidden="true" className="absolute inset-0 w-full h-full">
        <g className="spin">
          {Array.from({ length: 12 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 30})`}>
              <motion.path d="M0 -38C18 -52 18 -74 0 -88C-18 -74 -18 -52 0 -38Z" stroke={i % 2 ? '#C6A45C' : '#145A32'} strokeWidth="1.2" {...draw(0.1 + i * 0.07)} />
            </g>
          ))}
        </g>
        <circle r="94" stroke="#C6A45C" strokeDasharray="2 7" className="spin-back" />
        <motion.circle r="36" stroke="#C6A45C" {...draw(0.8)} />
        <g className="orbit"><circle cy="-94" r="4" fill="#C6A45C" /><circle cy="94" r="2.5" fill="#145A32" /></g>
      </svg>
      {children}
    </div>
  );
}

/** Poussières de lumière dorée. */
export function Motes() {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: 14 }, (_, i) => (
        <span key={i} className="mote" style={{ left: `${(i * 37) % 97}%`, width: 4 + (i % 3) * 3, height: 4 + (i % 3) * 3, animationDelay: `${-i * 1.3}s`, animationDuration: `${9 + (i % 5) * 2}s` }} />
      ))}
    </div>
  );
}

export function Counter({ to }: { to: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const c = animate(0, to, { duration: 1.8, delay: 0.6, ease: 'easeOut', onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [to]);
  return <>{n}</>;
}

/** Éclat doré à la confirmation. */
export function Burst() {
  return (
    <div aria-hidden="true" className="no-print absolute left-1/2 top-16 pointer-events-none">
      {Array.from({ length: 28 }, (_, i) => {
        const a = (i / 28) * Math.PI * 2, d = 90 + (i % 4) * 30;
        return (
          <motion.span key={i} className={`absolute w-2 h-2 ${i % 3 ? 'bg-[#C6A45C] rounded-full' : 'bg-[#145A32]'}`}
            initial={{ x: 0, y: 0, opacity: 1, scale: 0 }}
            animate={{ x: Math.cos(a) * d, y: Math.sin(a) * d, opacity: 0, scale: 1.4, rotate: 200 }}
            transition={{ duration: 1.4, delay: 0.7, ease: EASE }} />
        );
      })}
    </div>
  );
}

/** Ondes au toucher et apparition au défilement. */
export function useFx() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ripple = (e: PointerEvent) => {
      const b = (e.target as Element).closest('button');
      if (!b) return;
      const r = b.getBoundingClientRect();
      const s = document.createElement('span');
      s.className = 'ripple';
      s.style.left = `${e.clientX}px`;
      s.style.top = `${e.clientY}px`;
      s.style.width = s.style.height = `${Math.min(r.width, 220)}px`;
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 700);
    };
    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver((entries) => {
      entries.filter((e) => e.isIntersecting).forEach((e, i) => {
        io.unobserve(e.target);
        e.target.animate(
          [{ opacity: 0, transform: 'translateY(40px) scale(0.95)' }, { opacity: 1, transform: 'none' }],
          { duration: 750, delay: i * 90, easing: 'cubic-bezier(0.16,1,0.3,1)', fill: 'backwards' },
        );
      });
    });
    const scan = () =>
      document.querySelectorAll('main form > *, main form .stagger > *, main li, main tbody tr, main article').forEach((el) => {
        if (!seen.has(el)) { seen.add(el); io.observe(el); }
      });
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    scan();
    addEventListener('pointerdown', ripple);
    return () => { io.disconnect(); mo.disconnect(); removeEventListener('pointerdown', ripple); };
  }, []);
}
