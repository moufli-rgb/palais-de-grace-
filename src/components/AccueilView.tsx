import { motion } from 'framer-motion';
import { ArrowRight, ClipboardList, UserCheck, Users } from 'lucide-react';
import { BRAND_LOGO, type PersonCategory } from '../types';
import { Counter, Motes, RoseWindow } from './fx';
import { EASE, RevealTitle } from './motion';

interface AccueilViewProps {
  workerCount: number;
  memberCount: number;
  onStartRegistration: (category: PersonCategory) => void;
  onOpenRegistry: () => void;
}

export function AccueilView({
  workerCount,
  memberCount,
  onStartRegistration,
  onOpenRegistry,
}: AccueilViewProps) {
  return (
    <section className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-16 lg:py-20 min-h-[calc(100dvh-8.5rem)] md:min-h-[calc(100dvh-5rem)] flex items-center">
      <Motes />
      <div className="relative w-full flex justify-center">
        {/* Main Focal Action Area */}
        <div
          className="stagger flex flex-col items-center text-center space-y-6"
        >
          <RoseWindow>
            <motion.img
              src={BRAND_LOGO}
              alt="Logo officiel PDG"
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 90, damping: 12, delay: 0.5 }}
              className="relative w-20 h-20 sm:w-28 sm:h-28 object-contain mix-blend-multiply"
            />
          </RoseWindow>

          <div className="space-y-2.5">
            <h1 className="font-serif text-[clamp(2.35rem,5vw,3.75rem)] leading-[1.06] font-semibold text-[#145A32] [text-wrap:balance]">
              <RevealTitle text="Registre des membres" delay={0.15} />
            </h1>
            <p className="text-[15.5px] sm:text-[17px] leading-relaxed text-[#506157] max-w-md mx-auto">
              Espace réservé aux responsables pour enregistrer et gérer les ouvriers et les
              fidèles.
            </p>
          </div>

          <div className="w-full max-w-sm sm:max-w-md grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => onStartRegistration('ouvrier')}
              className="inline-flex items-center justify-center gap-2 min-h-[54px] px-5 rounded-xl bg-[#145A32] text-white text-[15px] font-medium hover:bg-[#0E4225] active:scale-[0.985] transition-all whitespace-nowrap cursor-pointer"
            >
              <UserCheck className="w-4 h-4 text-[#E7D8B5] shrink-0" />
              <span>Nouvel ouvrier</span>
            </button>

            <button
              type="button"
              onClick={() => onStartRegistration('fidele')}
              className="inline-flex items-center justify-center gap-2 min-h-[54px] px-5 rounded-xl bg-white text-[#145A32] border border-[#C6A45C]/70 gold-trace text-[15px] font-medium hover:bg-[#F7F9F7] active:scale-[0.985] transition-all whitespace-nowrap cursor-pointer"
            >
              <Users className="w-4 h-4 text-[#8C6D2C] shrink-0" />
              <span>Nouveau fidèle</span>
            </button>
          </div>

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
        </div>

      </div>
    </section>
  );
}
