import { motion } from 'framer-motion';

export const EASE = [0.16, 1, 0.3, 1] as const;

/** Révélation d’un titre mot par mot, derrière un masque. */
export function RevealTitle({ text, delay = 0 }: { text: string; delay?: number }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(' ').map((word, i) => (
          <span key={`${word}-${i}`}>
            <span className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em]">
              <motion.span
                className="inline-block"
                initial={{ y: '110%' }}
                animate={{ y: 0 }}
                transition={{ duration: 0.8, delay: delay + i * 0.09, ease: EASE }}
              >
                {word}
              </motion.span>
            </span>{' '}
          </span>
        ))}
      </span>
    </>
  );
}

const draw = (delay: number) => ({
  initial: { pathLength: 0, opacity: 0 },
  animate: { pathLength: 1, opacity: 1 },
  transition: { duration: 1.4, delay, ease: EASE },
});

/** Arches qui se dessinent, inspirées d’un porche d’église. */
export function Arches({ className = '', check = false }: { className?: string; check?: boolean }) {
  return (
    <svg viewBox="0 0 200 240" fill="none" strokeLinecap="round" className={className} aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <motion.path
          key={i}
          d={`M${14 + i * 18} 230V${100}a${86 - i * 18} ${86 - i * 18} 0 0 1 ${172 - i * 36} 0V230`}
          stroke={i % 2 ? '#C6A45C' : '#145A32'}
          strokeWidth={i % 2 ? 1.6 : 1}
          {...draw(i * 0.18)}
        />
      ))}
      <motion.path
        d={check ? 'M82 150l13 13 25-28' : 'M100 118v62M84 136h32'}
        stroke="#C6A45C"
        strokeWidth="3"
        strokeLinejoin="round"
        {...draw(0.9)}
      />
    </svg>
  );
}
