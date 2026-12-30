import { useEffect, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ClipboardList, Plus, Printer } from 'lucide-react';
import { addRecord } from '../lib/storageService';
import { validateDraft, type ValidationErrors } from '../lib/validation';
import type { PersonCategory, PersonDraft, UnifiedRecord } from '../types';
import { AvatarGuide } from './AvatarGuide';
import { Burst } from './fx';
import { DigitalCard } from './DigitalCard';
import { EASE, RevealTitle } from './motion';

interface RegistrationFlowProps {
  initialCategory: PersonCategory;
  onCategoryChange: (cat: PersonCategory) => void;
  onRecordCreated: (record: UnifiedRecord) => void;
  onGoToRegistry: () => void;
  onBackHome: () => void;
}

const EMPTY: PersonDraft = { firstName: '', lastName: '', gender: 'homme', phone: '', profession: '', city: '', emergencyContact: '' };

const FIELDS = [
  ['lastName', 'Nom', 'Ex. Kouassi', 'text'],
  ['firstName', 'Prénom', 'Ex. Emmanuel', 'text'],
  ['phone', 'Téléphone', 'Ex. 01 97 00 00 00', 'tel'],
  ['profession', 'Profession', 'Ex. Enseignant', 'text'],
  ['city', 'Localisation', 'Ville, quartier', 'text'],
  ['emergencyContact', 'Numéro à contacter en cas d’urgence', 'Ex. 01 66 00 00 00', 'tel'],
] as const;

export function RegistrationFlow({
  initialCategory,
  onCategoryChange,
  onRecordCreated,
  onGoToRegistry,
  onBackHome,
}: RegistrationFlowProps) {
  const [category, setCategory] = useState<PersonCategory>(initialCategory);
  const [draft, setDraft] = useState<PersonDraft>(EMPTY);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [savedRecord, setSavedRecord] = useState<UnifiedRecord | null>(null);

  useEffect(() => {
    setCategory(initialCategory);
    setErrors({});
    setFormError(null);
    setSavedRecord(null);
  }, [initialCategory]);

  const switchCategory = (next: PersonCategory) => {
    if (next === category) return;
    setCategory(next);
    onCategoryChange(next);
    setErrors({});
    setFormError(null);
  };

  const handleResetForAnother = (nextCat: PersonCategory) => {
    setDraft(EMPTY);
    setSavedRecord(null);
    switchCategory(nextCat);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const found = validateDraft(draft);
    setErrors(found);
    if (Object.keys(found).length) return setFormError('Veuillez corriger les champs signalés.');
    setFormError(null);
    try {
      const unified: UnifiedRecord = { ...addRecord(category, draft), category };
      setSavedRecord(unified);
      onRecordCreated(unified);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setFormError('Enregistrement impossible sur cet appareil.');
    }
  };

  const filled = FIELDS.filter(([k]) => draft[k].trim()).length;

  if (savedRecord) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12 space-y-8 relative">
        <Burst />
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="no-print text-center space-y-3"
        >
          <AvatarGuide
            name="Fiche enregistrée"
            role={savedRecord.referenceCode}
            size="seal"
            message={`La fiche de ${savedRecord.firstName} ${savedRecord.lastName} est ajoutée au registre PDG.`}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, rotateY: -100, y: 60, transformPerspective: 900 }}
          animate={{ opacity: 1, rotateY: 0, y: 0, transformPerspective: 900 }}
          transition={{ delay: 0.9, duration: 1.1, ease: EASE }}
        >
          <DigitalCard record={savedRecord} />
        </motion.div>

        <div className="no-print flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl border border-[#C6A45C]/65 bg-white text-sm font-medium text-[#145A32] hover:bg-[#F7F9F7] transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#8C6D2C]" />
            <span>Imprimer la carte</span>
          </button>

          <button
            type="button"
            onClick={() => handleResetForAnother(category)}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl bg-[#145A32] text-white text-sm font-medium hover:bg-[#0E4225] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#E7D8B5]" />
            <span>Nouvelle fiche</span>
          </button>

          <button
            type="button"
            onClick={onGoToRegistry}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border border-[#145A32]/20 bg-white text-sm font-medium text-[#16241C] hover:bg-[#F7F9F7] transition-colors cursor-pointer"
          >
            <ClipboardList className="w-4 h-4 text-[#145A32]" />
            <span>Voir le registre</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-10">
      {/* Header & Category Switch */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#145A32]/10">
        <div>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#506157] hover:text-[#145A32] mb-2 min-h-[32px] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Accueil</span>
          </button>
          <h1 className="font-serif text-[clamp(1.9rem,3.4vw,2.65rem)] font-semibold text-[#145A32] leading-tight">
            <RevealTitle
              key={category}
              text={category === 'ouvrier' ? 'Enregistrer un ouvrier' : 'Enregistrer un fidèle'}
            />
          </h1>
        </div>

        <div
          role="tablist"
          aria-label="Catégorie à enregistrer"
          className="inline-grid grid-cols-2 p-1 rounded-xl bg-[#F7F9F7] border border-[#145A32]/10 w-full sm:w-auto sm:min-w-[250px]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={category === 'ouvrier'}
            onClick={() => switchCategory('ouvrier')}
            className={`relative min-h-[42px] px-4 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
              category === 'ouvrier'
                ? 'text-[#145A32]'
                : 'text-[#506157] hover:text-[#145A32]'
            }`}
          >
            {category === 'ouvrier' && (
              <motion.span
                layoutId="category-pill"
                transition={{ duration: 0.45, ease: EASE }}
                className="absolute inset-0 rounded-lg bg-white shadow-sm border border-[#C6A45C]/50"
              />
            )}
            <span className="relative">Ouvrier</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={category === 'fidele'}
            onClick={() => switchCategory('fidele')}
            className={`relative min-h-[42px] px-4 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
              category === 'fidele'
                ? 'text-[#145A32]'
                : 'text-[#506157] hover:text-[#145A32]'
            }`}
          >
            {category === 'fidele' && (
              <motion.span
                layoutId="category-pill"
                transition={{ duration: 0.45, ease: EASE }}
                className="absolute inset-0 rounded-lg bg-white shadow-sm border border-[#C6A45C]/50"
              />
            )}
            <span className="relative">Fidèle</span>
          </button>
        </div>
      </div>

      <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Compact Avatar Guide */}
        <div className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="lg:hidden">
            <AvatarGuide
              name={category === 'ouvrier' ? 'Ouvriers' : 'Fidèles'}
              role="Saisie responsable"
              size="compact"
              message={
                category === 'ouvrier'
                  ? 'Renseignez les coordonnées de l’ouvrier.'
                  : 'Renseignez les coordonnées du fidèle.'
              }
            />
          </div>
          <div className="hidden lg:flex flex-col items-center rounded-3xl bg-[#F7F9F7] border border-[#145A32]/8 p-6">
            <AvatarGuide
              name={category === 'ouvrier' ? 'Fiche Ouvrier' : 'Fiche Fidèle'}
              role="Saisie par responsable"
              size="medium"
              message={
                category === 'ouvrier'
                  ? 'Un identifiant unique PDG-OUV est créé dès la validation.'
                  : 'Un identifiant unique PDG-FID est créé dès la validation.'
              }
            />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-4" noValidate>
          <div className="sticky top-12 md:top-16 z-20 bg-white py-2">
            <div className="flex justify-between text-xs text-[#506157] mb-1.5">
              <span>Champs obligatoires</span>
              <span className="tabular-nums">{filled} sur {FIELDS.length}</span>
            </div>
            <div className="h-1 rounded-full bg-[#145A32]/10 overflow-hidden">
              <motion.div className="h-full origin-left bg-gradient-to-r from-[#145A32] to-[#C6A45C]" initial={false} animate={{ scaleX: filled / FIELDS.length }} transition={{ duration: 0.6, ease: EASE }} />
            </div>
          </div>

          {FIELDS.map(([k, label, placeholder, type]) => (
            <div key={k}>
              <label htmlFor={k} className="block text-[13px] font-medium text-[#16241C] mb-1.5">{label} *</label>
              <input
                id={k}
                type={type}
                placeholder={placeholder}
                maxLength={type === 'tel' ? 24 : 80}
                value={draft[k]}
                onChange={(e) => {
                  setDraft((d) => ({ ...d, [k]: e.target.value }));
                  setErrors((p) => ({ ...p, [k]: '' }));
                }}
                className={`w-full min-h-[52px] px-4 rounded-xl border bg-white text-base focus:outline-none ${errors[k] ? 'border-red-600/70' : 'border-[#145A32]/20 focus:border-[#145A32]'}`}
              />
              {errors[k] && <p className="mt-1.5 text-xs text-red-700">{errors[k]}</p>}
            </div>
          ))}

          <fieldset>
            <legend className="text-[13px] font-medium text-[#16241C] mb-1.5">Sexe *</legend>
            <div className="grid grid-cols-2 gap-3">
              {(['homme', 'femme'] as const).map((g) => (
                <button key={g} type="button" aria-pressed={draft.gender === g} onClick={() => setDraft((d) => ({ ...d, gender: g }))}
                  className={`min-h-[52px] rounded-xl border text-sm font-medium capitalize ${draft.gender === g ? 'bg-[#145A32] border-[#145A32] text-white' : 'border-[#145A32]/20 bg-white text-[#506157]'}`}>
                  {g}
                </button>
              ))}
            </div>
          </fieldset>

          {formError && <p role="alert" className="text-sm text-red-700">{formError}</p>}
          <button type="submit" className="w-full min-h-[56px] rounded-2xl bg-[#145A32] text-white font-medium cursor-pointer">
            Enregistrer la fiche
          </button>
        </form>
      </div>
    </div>
  );
}
