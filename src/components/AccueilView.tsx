import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ClipboardList, UserCheck, Users } from 'lucide-react';
import { BRAND_LOGO, type PersonCategory } from '../types';
import { Counter } from './fx';
import { EASE } from './motion';

interface AccueilViewProps {
  workerCount: number;
  memberCount: number;
  onStartRegistration: (category: PersonCategory) => void;
  onOpenRegistry: () => void;
}

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.8, ease: EASE },
});

/** Sceau : des points de lumière se rassemblent, un anneau d’or se trace autour du logo. */
function Seal() {
  const reduced = useReducedMotion();
  return (
    <div className="relative w-44 h-44 sm:w-52 sm:h-52 flex items-center justify-center">
      <div className="halo" />
      <svg viewBox="-100 -100 200 200" fill="none" aria-hidden="true" className="absolute inset-0 w-full h-full overflow-visible">
        <motion.circle r="80" stroke="#C6A45C" strokeWidth="1.5" transform="rotate(-90)"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.3, duration: 1.5, ease: EASE }} />
        <motion.circle r="70" stroke="#145A32" strokeOpacity="0.25" transform="rotate(90)"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.6, duration: 1.5, ease: EASE }} />
        {!reduced && <circle r="80" className="pulse" stroke="#C6A45C" />}
        <g className="comet"><circle cy="-80" r="7" fill="#C6A45C" opacity="0.25" /><circle cy="-80" r="3" fill="#C6A45C" /></g>
      </svg>
      {!reduced && Array.from({ length: 16 }, (_, i) => {
        const angle = (i / 16) * Math.PI * 2;
        const far = 130 + (i % 3) * 30;
        const near = 92 + (i % 2) * 12;
        return (
          <motion.span key={i} aria-hidden="true" className="absolute w-1.5 h-1.5 rounded-full bg-[#C6A45C]"
            initial={{ x: Math.cos(angle) * far, y: Math.sin(angle) * far, opacity: 0 }}
            animate={{ x: Math.cos(angle + 0.9) * near, y: Math.sin(angle + 0.9) * near, opacity: [0, 1, i % 2 ? 0.45 : 0] }}
            transition={{ delay: i * 0.03, duration: 1.7, ease: EASE }} />
        );
      })}
      <motion.img src={BRAND_LOGO} alt="Logo officiel PDG"
        initial={{ opacity: 0, scale: 0.6, rotate: -35 }} animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ delay: 0.5, duration: 1.3, ease: EASE }}
        className="relative w-24 h-24 sm:w-28 sm:h-28 object-contain mix-blend-multiply" />
    </div>
  );
}

/** Les lettres montent en or, puis prennent leur vert profond. */
function Title() {
  let n = 0;
  return (
    <h1 aria-label="Registre des membres" className="font-serif text-[clamp(2.6rem,11vw,4.25rem)] leading-[1.02] font-semibold text-[#145A32]">
      {['Registre des', 'membres'].map((line) => (
        <span key={line} aria-hidden="true" className="block overflow-hidden whitespace-nowrap pb-[0.12em] -mb-[0.06em]">
          {line.split('').map((letter) => {
            const delay = 0.8 + n++ * 0.04;
            return (
              <motion.span key={n} className="inline-block whitespace-pre"
                initial={{ y: '115%', color: '#C6A45C' }} animate={{ y: 0, color: '#145A32' }}
                transition={{ y: { delay, duration: 0.8, ease: EASE }, color: { delay: delay + 0.45, duration: 0.7 } }}>
                {letter}
              </motion.span>
            );
          })}
        </span>
      ))}
    </h1>
  );
}

export function AccueilView({
  workerCount,
  memberCount,
  onStartRegistration,
  onOpenRegistry,
}: AccueilViewProps) {
  return (
    <section className="relative overflow-hidden max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-14 min-h-[calc(100dvh-8.5rem)] md:min-h-[calc(100dvh-5rem)] flex items-center justify-center">
      <svg aria-hidden="true" viewBox="0 0 400 700" fill="none" preserveAspectRatio="xMidYMin slice" className="absolute inset-0 w-full h-full pointer-events-none">
        {[0, 1].map((i) => (
          <motion.path key={i} d={`M${14 + i * 14} 700V200a${186 - i * 14} ${186 - i * 14} 0 0 1 ${372 - i * 28} 0V700`}
            stroke="#C6A45C" strokeOpacity={0.3 - i * 0.14}
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.2 + i * 0.25, duration: 2.4, ease: EASE }} />
        ))}
      </svg>

      <div className="relative w-full flex flex-col items-center text-center">
        <Seal />
        <div className="mt-5">
          <Title />
        </div>
        <motion.div className="h-px w-16 bg-[#C6A45C] mt-3" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 1.6, duration: 0.8, ease: EASE }} />
        <motion.p {...fadeUp(1.45)} className="mt-4 text-[15.5px] sm:text-[17px] leading-relaxed text-[#506157] max-w-xs sm:max-w-md">
          Espace réservé aux responsables pour enregistrer et gérer les ouvriers et les fidèles.
        </motion.p>

        <div className="w-full max-w-sm sm:max-w-md grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
          <motion.div {...fadeUp(1.65)}>
            <motion.button type="button" whileTap={{ scale: 0.96 }} onClick={() => onStartRegistration('ouvrier')}
              className="premium group w-full inline-flex items-center justify-center gap-3 min-h-[58px] px-5 rounded-2xl bg-[#145A32] text-white text-base font-medium whitespace-nowrap cursor-pointer">
              <span className="icon-pop flex w-8 h-8 items-center justify-center rounded-full border border-[#C6A45C]/70">
                <UserCheck className="w-4 h-4 text-[#E7D8B5]" />
              </span>
              <span>Nouvel ouvrier</span>
              <ArrowRight className="nudge-x w-4 h-4 text-[#C6A45C]" />
            </motion.button>
          </motion.div>
          <motion.div {...fadeUp(1.8)}>
            <motion.button type="button" whileTap={{ scale: 0.96 }} onClick={() => onStartRegistration('fidele')}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[58px] px-5 rounded-2xl bg-white text-[#145A32] border border-[#C6A45C]/70 text-base font-medium hover:bg-[#F7F9F7] whitespace-nowrap cursor-pointer">
              <Users className="w-4 h-4 text-[#8C6D2C]" />
              <span>Nouveau fidèle</span>
            </motion.button>
          </motion.div>
        </div>

        <motion.div {...fadeUp(1.95)} className="w-full max-w-sm mt-5 flex justify-center">
          <button
            type="button"
            onClick={onOpenRegistry}
            className="w-full max-w-sm rounded-2xl border border-[#C6A45C]/50 bg-white/80 p-4 cursor-pointer"
          >
            <span className="grid grid-cols-2 divide-x divide-[#C6A45C]/40">
              {([[workerCount, 'ouvrier'], [memberCount, 'fidèle']] as const).map(([n, label]) => (
                <span key={label} className="flex flex-col">
                  <span className="font-serif text-5xl text-[#145A32] tabular-nums"><Counter to={n} /></span>
                  <span className="text-sm text-[#506157]">{n > 1 ? `${label}s` : label}</span>
                </span>
              ))}
            </span>
            <span className="mt-3 flex items-center justify-center gap-2 text-sm font-medium text-[#145A32]">
              <ClipboardList className="w-4 h-4 text-[#C6A45C]" />
              Consulter le registre
              <ArrowRight className="nudge-x w-3.5 h-3.5 text-[#C6A45C]" />
            </span>
          </button>
        </motion.div>
      </div>
    </section>
  );
}
