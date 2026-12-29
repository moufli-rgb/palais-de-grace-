import { motion } from 'framer-motion';
import { ArrowRight, ClipboardList, UserCheck, Users } from 'lucide-react';
import { AVATAR_ASSETS, BRAND_LOGO, type PersonCategory } from '../types';
import { AvatarGuide } from './AvatarGuide';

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
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-16 lg:py-20 min-h-[calc(100dvh-8.5rem)] md:min-h-[calc(100dvh-5rem)] flex items-center">
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Main Focal Action Area */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left space-y-6"
        >
          <div className="flex items-center gap-3.5">
            <img
              src={BRAND_LOGO}
              alt="Logo officiel PDG"
              className="w-20 h-20 sm:w-24 sm:h-24 object-contain mix-blend-multiply"
            />
          </div>

          <div className="space-y-2.5">
            <h1 className="font-serif text-[clamp(2.35rem,5vw,3.75rem)] leading-[1.06] font-semibold text-[#145A32] [text-wrap:balance]">
              Registre des membres
            </h1>
            <p className="text-[15.5px] sm:text-[17px] leading-relaxed text-[#506157] max-w-md mx-auto lg:mx-0">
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
              className="inline-flex items-center justify-center gap-2 min-h-[54px] px-5 rounded-xl bg-white text-[#145A32] border border-[#C6A45C]/70 text-[15px] font-medium hover:bg-[#F7F9F7] active:scale-[0.985] transition-all whitespace-nowrap cursor-pointer"
            >
              <Users className="w-4 h-4 text-[#8C6D2C] shrink-0" />
              <span>Nouveau fidèle</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenRegistry}
            className="inline-flex items-center gap-2 pt-2 text-sm font-medium text-[#145A32] hover:text-[#0E4225] transition-colors cursor-pointer min-h-[44px]"
          >
            <ClipboardList className="w-4 h-4 text-[#C6A45C]" />
            <span>Consulter le registre</span>
            <span className="text-[#506157] font-normal tabular-nums">
              · {workerCount} {workerCount > 1 ? 'ouvriers' : 'ouvrier'} · {memberCount}{' '}
              {memberCount > 1 ? 'fidèles' : 'fidèle'}
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-[#C6A45C]" />
          </button>
        </motion.div>

        {/* Quiet Welcoming Avatar Companion */}
        <div className="hidden lg:flex lg:col-span-5 justify-end">
          <AvatarGuide
            src={AVATAR_ASSETS.welcomeHost}
            alt="Hôte d’accueil PDG"
            name="Accueil PDG"
            role="Espace responsables"
            size="hero"
            priority
            message="Choisissez une catégorie pour saisir une nouvelle fiche ou ouvrez le registre."
          />
        </div>
      </div>
    </section>
  );
}
