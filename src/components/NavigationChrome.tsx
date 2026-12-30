import { motion } from 'framer-motion';
import { ClipboardList, Home, UserPlus } from 'lucide-react';
import { BRAND_LOGO, type AppView } from '../types';

interface NavigationChromeProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onQuickAdd: () => void;
}

const NAV_ITEMS: { id: AppView; label: string; icon: typeof Home }[] = [
  { id: 'accueil', label: 'Accueil', icon: Home },
  { id: 'enregistrer', label: 'Enregistrer', icon: UserPlus },
  { id: 'registre', label: 'Registre', icon: ClipboardList },
];

export function TopHeader({ currentView, onNavigate, onQuickAdd }: NavigationChromeProps) {
  return (
    <header className="sticky top-0 z-30 w-full bg-white/95 backdrop-blur-md border-b border-[#145A32]/10 pt-safe no-print">
      {/* Mobile compact header (48px) */}
      <div className="md:hidden h-12 px-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate('accueil')}
          className="flex items-center gap-2 min-h-[44px] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <img
            src={BRAND_LOGO}
            alt="Logo PDG"
            className="w-8 h-8 object-contain mix-blend-multiply"
          />
          <span className="font-serif text-[22px] font-semibold tracking-tight text-[#145A32]">
            PDG
          </span>
        </button>

        <button
          type="button"
          onClick={onQuickAdd}
          className="text-xs font-medium text-white bg-[#145A32] rounded-lg px-3.5 min-h-[36px] whitespace-nowrap shrink-0 hover:bg-[#0E4225] transition-colors cursor-pointer"
        >
          + Ajouter
        </button>
      </div>

      {/* Desktop 3-zone Top Bar Contract */}
      <div className="hidden md:flex max-w-6xl mx-auto h-16 px-6 lg:px-10 items-center justify-between gap-8">
        {/* Zone 1: Brand mark */}
        <button
          type="button"
          onClick={() => onNavigate('accueil')}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <img
            src={BRAND_LOGO}
            alt="Logo PDG"
            className="w-9 h-9 object-contain mix-blend-multiply"
          />
          <span className="font-serif text-[25px] font-semibold tracking-tight text-[#145A32]">
            PDG
          </span>
        </button>

        {/* Zone 2: 3 concise single-line text navigation links */}
        <nav className="flex items-center gap-8" aria-label="Navigation principale">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              data-active={currentView === item.id}
              className={`nav-link-grace text-sm font-medium whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer ${
                currentView === item.id
                  ? 'text-[#145A32]'
                  : 'text-[#506157] hover:text-[#145A32]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onQuickAdd}
            className="px-5 py-2.5 text-sm font-medium text-white bg-[#145A32] rounded-lg hover:bg-[#0E4225] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Nouvelle fiche
          </button>
        </div>
      </div>
    </header>
  );
}

export function MobileBottomNav({
  currentView,
  onNavigate,
}: {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
}) {
  return (
    <nav
      aria-label="Navigation mobile"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#145A32]/12 pb-safe no-print"
    >
      <div className="grid grid-cols-3 h-14 items-center">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = currentView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center min-h-[44px] w-full transition-colors cursor-pointer ${
                active ? 'text-[#145A32]' : 'text-[#506157]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="nav-indicator"
                  aria-hidden="true"
                  className="absolute top-0 inset-x-7 h-[2px] bg-[#C6A45C] rounded-full"
                />
              )}
              <Icon className="w-[19px] h-[19px]" strokeWidth={active ? 2.1 : 1.7} />
              <span
                className={`text-[11px] leading-none mt-1 whitespace-nowrap ${
                  active ? 'font-semibold' : 'font-medium'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
