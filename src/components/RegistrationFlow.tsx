import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, Plus, Printer, ClipboardList } from 'lucide-react';
import { addMemberRecord, addWorkerRecord } from '../lib/storageService';
import {
  LIMITS,
  validateMemberDraft,
  validateWorkerDraft,
  type ValidationErrors,
} from '../lib/validation';
import {
  AVAILABILITY_LABELS,
  DEPARTMENT_NAMES,
  MARITAL_LABELS,
  STATUS_LABELS,
  type Gender,
  type MaritalStatus,
  type MemberFormDraft,
  type PersonCategory,
  type RecordStatus,
  type UnifiedRecord,
  type WorkerAvailability,
  type WorkerFormDraft,
} from '../types';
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

const CURRENT_YEAR = new Date().getFullYear();

const makeWorkerDraft = (): WorkerFormDraft => ({
  firstName: '',
  lastName: '',
  gender: 'homme',
  birthDate: '',
  phone: '',
  email: '',
  city: '',
  neighborhood: '',
  department: DEPARTMENT_NAMES[0],
  roleTitle: '',
  availability: 'dimanche',
  startYear: CURRENT_YEAR,
  trainingCompleted: false,
  emergencyContact: '',
  notes: '',
  status: 'actif',
});

const makeMemberDraft = (): MemberFormDraft => ({
  firstName: '',
  lastName: '',
  gender: 'femme',
  birthDate: '',
  phone: '',
  email: '',
  city: '',
  neighborhood: '',
  maritalStatus: 'celibataire',
  familySize: 1,
  baptized: false,
  homeGroup: '',
  arrivalYear: CURRENT_YEAR,
  notes: '',
  status: 'actif',
});

const inputClass = (hasError?: boolean) =>
  `w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border bg-white text-[16px] text-[#16241C] placeholder:text-[#506157]/55 transition-colors focus:outline-none focus:ring-2 focus:ring-[#145A32]/20 ${
    hasError
      ? 'border-red-600/70 focus:border-red-700'
      : 'border-[#145A32]/20 focus:border-[#145A32]'
  }`;

const labelClass = 'block text-[13px] font-medium text-[#16241C] mb-1.5';
const errorClass = 'mt-1.5 text-xs text-red-700 leading-snug';

export function RegistrationFlow({
  initialCategory,
  onCategoryChange,
  onRecordCreated,
  onGoToRegistry,
  onBackHome,
}: RegistrationFlowProps) {
  const [category, setCategory] = useState<PersonCategory>(initialCategory);
  const [workerDraft, setWorkerDraft] = useState<WorkerFormDraft>(makeWorkerDraft);
  const [memberDraft, setMemberDraft] = useState<MemberFormDraft>(makeMemberDraft);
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

  const handleResetForAnother = (nextCat: PersonCategory = category) => {
    setWorkerDraft(makeWorkerDraft());
    setMemberDraft(makeMemberDraft());
    setCategory(nextCat);
    onCategoryChange(nextCat);
    setErrors({});
    setFormError(null);
    setSavedRecord(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors =
      category === 'ouvrier'
        ? validateWorkerDraft(workerDraft)
        : validateMemberDraft(memberDraft);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setFormError('Veuillez corriger les champs signalés avant d’enregistrer.');
      return;
    }

    setErrors({});
    setFormError(null);

    if (category === 'ouvrier') {
      const rec = addWorkerRecord(workerDraft);
      const unified: UnifiedRecord = { ...rec, category: 'ouvrier' };
      setSavedRecord(unified);
      onRecordCreated(unified);
    } else {
      const rec = addMemberRecord(memberDraft);
      const unified: UnifiedRecord = { ...rec, category: 'fidele' };
      setSavedRecord(unified);
      onRecordCreated(unified);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Indicateur visuel uniquement : la validation reste inchangée.
  const draft = category === 'ouvrier' ? workerDraft : memberDraft;
  const required = [draft.firstName, draft.lastName, draft.phone, draft.city];
  if (category === 'ouvrier') required.push(workerDraft.roleTitle);
  const filled = required.filter((v) => v.trim()).length;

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
                  ? 'Renseignez les coordonnées et le département de service.'
                  : 'Renseignez les coordonnées et le foyer du fidèle.'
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

        {/* Fast Single-Page Entry Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-6" noValidate>
          <div className="sticky top-12 md:top-16 z-20 bg-white py-2">
            <div className="flex justify-between text-xs text-[#506157] mb-1.5">
              <span>Champs obligatoires</span>
              <span className="tabular-nums">{filled} sur {required.length}</span>
            </div>
            <div className="h-1 rounded-full bg-[#145A32]/10 overflow-hidden">
              <motion.div
                className="h-full origin-left bg-gradient-to-r from-[#145A32] to-[#C6A45C]"
                initial={false}
                animate={{ scaleX: filled / required.length }}
                transition={{ duration: 0.6, ease: EASE }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="firstName" className={labelClass}>
                Prénom *
              </label>
              <input
                id="firstName"
                type="text"
                maxLength={LIMITS.nameMax}
                placeholder="Ex. Emmanuel"
                value={
                  category === 'ouvrier' ? workerDraft.firstName : memberDraft.firstName
                }
                onChange={(e) => {
                  const v = e.target.value;
                  if (category === 'ouvrier') setWorkerDraft((d) => ({ ...d, firstName: v }));
                  else setMemberDraft((d) => ({ ...d, firstName: v }));
                  setErrors((prev) => ({ ...prev, firstName: '' }));
                }}
                className={inputClass(Boolean(errors.firstName))}
              />
              {errors.firstName && <p className={errorClass}>{errors.firstName}</p>}
            </div>

            <div>
              <label htmlFor="lastName" className={labelClass}>
                Nom de famille *
              </label>
              <input
                id="lastName"
                type="text"
                maxLength={LIMITS.nameMax}
                placeholder="Ex. Kouassi"
                value={category === 'ouvrier' ? workerDraft.lastName : memberDraft.lastName}
                onChange={(e) => {
                  const v = e.target.value;
                  if (category === 'ouvrier') setWorkerDraft((d) => ({ ...d, lastName: v }));
                  else setMemberDraft((d) => ({ ...d, lastName: v }));
                  setErrors((prev) => ({ ...prev, lastName: '' }));
                }}
                className={inputClass(Boolean(errors.lastName))}
              />
              {errors.lastName && <p className={errorClass}>{errors.lastName}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className={labelClass}>Genre *</span>
              <div className="grid grid-cols-2 gap-2.5">
                {(['homme', 'femme'] as Gender[]).map((g) => {
                  const selected =
                    category === 'ouvrier'
                      ? workerDraft.gender === g
                      : memberDraft.gender === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => {
                        if (category === 'ouvrier') setWorkerDraft((d) => ({ ...d, gender: g }));
                        else setMemberDraft((d) => ({ ...d, gender: g }));
                      }}
                      className={`min-h-[48px] rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#145A32] border-[#145A32] text-white'
                          : 'bg-white border-[#145A32]/20 text-[#16241C] hover:bg-[#F7F9F7]'
                      }`}
                    >
                      {g === 'homme' ? 'Homme' : 'Femme'}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="phone" className={labelClass}>
                Téléphone *
              </label>
              <input
                id="phone"
                type="tel"
                maxLength={LIMITS.phoneMax}
                placeholder="+33 6 12 34 56 78"
                value={category === 'ouvrier' ? workerDraft.phone : memberDraft.phone}
                onChange={(e) => {
                  const v = e.target.value;
                  if (category === 'ouvrier') setWorkerDraft((d) => ({ ...d, phone: v }));
                  else setMemberDraft((d) => ({ ...d, phone: v }));
                  setErrors((prev) => ({ ...prev, phone: '' }));
                }}
                className={inputClass(Boolean(errors.phone))}
              />
              {errors.phone && <p className={errorClass}>{errors.phone}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="city" className={labelClass}>
                Ville *
              </label>
              <input
                id="city"
                type="text"
                maxLength={LIMITS.cityMax}
                placeholder="Ex. Paris"
                value={category === 'ouvrier' ? workerDraft.city : memberDraft.city}
                onChange={(e) => {
                  const v = e.target.value;
                  if (category === 'ouvrier') setWorkerDraft((d) => ({ ...d, city: v }));
                  else setMemberDraft((d) => ({ ...d, city: v }));
                  setErrors((prev) => ({ ...prev, city: '' }));
                }}
                className={inputClass(Boolean(errors.city))}
              />
              {errors.city && <p className={errorClass}>{errors.city}</p>}
            </div>

            <div>
              <label htmlFor="neighborhood" className={labelClass}>
                Quartier (optionnel)
              </label>
              <input
                id="neighborhood"
                type="text"
                maxLength={LIMITS.neighborhoodMax}
                placeholder="Quartier ou commune"
                value={
                  category === 'ouvrier'
                    ? workerDraft.neighborhood
                    : memberDraft.neighborhood
                }
                onChange={(e) => {
                  const v = e.target.value;
                  if (category === 'ouvrier')
                    setWorkerDraft((d) => ({ ...d, neighborhood: v }));
                  else setMemberDraft((d) => ({ ...d, neighborhood: v }));
                }}
                className={inputClass(false)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="email" className={labelClass}>
                E-mail (optionnel)
              </label>
              <input
                id="email"
                type="email"
                maxLength={LIMITS.emailMax}
                placeholder="nom@exemple.fr"
                value={category === 'ouvrier' ? workerDraft.email : memberDraft.email}
                onChange={(e) => {
                  const v = e.target.value;
                  if (category === 'ouvrier') setWorkerDraft((d) => ({ ...d, email: v }));
                  else setMemberDraft((d) => ({ ...d, email: v }));
                  setErrors((prev) => ({ ...prev, email: '' }));
                }}
                className={inputClass(Boolean(errors.email))}
              />
              {errors.email && <p className={errorClass}>{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="birthDate" className={labelClass}>
                Date de naissance (optionnel)
              </label>
              <input
                id="birthDate"
                type="date"
                max={new Date().toISOString().slice(0, 10)}
                value={
                  category === 'ouvrier' ? workerDraft.birthDate : memberDraft.birthDate
                }
                onChange={(e) => {
                  const v = e.target.value;
                  if (category === 'ouvrier') setWorkerDraft((d) => ({ ...d, birthDate: v }));
                  else setMemberDraft((d) => ({ ...d, birthDate: v }));
                  setErrors((prev) => ({ ...prev, birthDate: '' }));
                }}
                className={inputClass(Boolean(errors.birthDate))}
              />
              {errors.birthDate && <p className={errorClass}>{errors.birthDate}</p>}
            </div>
          </div>

          {/* Category-Specific Fields */}
          {category === 'ouvrier' ? (
            <div key="ouvrier" className="stagger pt-4 border-t border-[#145A32]/10 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="department" className={labelClass}>
                    Département *
                  </label>
                  <select
                    id="department"
                    value={workerDraft.department}
                    onChange={(e) =>
                      setWorkerDraft((d) => ({ ...d, department: e.target.value }))
                    }
                    className={inputClass(Boolean(errors.department))}
                  >
                    {DEPARTMENT_NAMES.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="roleTitle" className={labelClass}>
                    Fonction *
                  </label>
                  <input
                    id="roleTitle"
                    type="text"
                    maxLength={LIMITS.roleTitleMax}
                    placeholder="Ex. Hôte d’accueil, Chantre"
                    value={workerDraft.roleTitle}
                    onChange={(e) => {
                      setWorkerDraft((d) => ({ ...d, roleTitle: e.target.value }));
                      setErrors((prev) => ({ ...prev, roleTitle: '' }));
                    }}
                    className={inputClass(Boolean(errors.roleTitle))}
                  />
                  {errors.roleTitle && <p className={errorClass}>{errors.roleTitle}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="availability" className={labelClass}>
                    Disponibilité
                  </label>
                  <select
                    id="availability"
                    value={workerDraft.availability}
                    onChange={(e) =>
                      setWorkerDraft((d) => ({
                        ...d,
                        availability: e.target.value as WorkerAvailability,
                      }))
                    }
                    className={inputClass(false)}
                  >
                    {(Object.keys(AVAILABILITY_LABELS) as WorkerAvailability[]).map((k) => (
                      <option key={k} value={k}>
                        {AVAILABILITY_LABELS[k]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="startYear" className={labelClass}>
                    Année d’entrée au service
                  </label>
                  <input
                    id="startYear"
                    type="number"
                    min={LIMITS.yearMin}
                    max={LIMITS.yearMax}
                    value={workerDraft.startYear}
                    onChange={(e) =>
                      setWorkerDraft((d) => ({
                        ...d,
                        startYear: parseInt(e.target.value || String(CURRENT_YEAR), 10),
                      }))
                    }
                    className={`${inputClass(Boolean(errors.startYear))} tabular-nums`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="emergencyContact" className={labelClass}>
                  Contact d’urgence (optionnel)
                </label>
                <input
                  id="emergencyContact"
                  type="text"
                  maxLength={LIMITS.emergencyContactMax}
                  placeholder="Nom et téléphone"
                  value={workerDraft.emergencyContact}
                  onChange={(e) =>
                    setWorkerDraft((d) => ({ ...d, emergencyContact: e.target.value }))
                  }
                  className={inputClass(false)}
                />
              </div>

              <label className="flex items-center gap-3 p-3.5 rounded-xl bg-[#F7F9F7] border border-[#145A32]/10 cursor-pointer min-h-[48px]">
                <input
                  type="checkbox"
                  checked={workerDraft.trainingCompleted}
                  onChange={(e) =>
                    setWorkerDraft((d) => ({ ...d, trainingCompleted: e.target.checked }))
                  }
                  className="w-5 h-5 accent-[#145A32]"
                />
                <span className="text-sm text-[#16241C]">Formation des ouvriers suivie</span>
              </label>
            </div>
          ) : (
            <div key="fidele" className="stagger pt-4 border-t border-[#145A32]/10 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="maritalStatus" className={labelClass}>
                    Situation familiale
                  </label>
                  <select
                    id="maritalStatus"
                    value={memberDraft.maritalStatus}
                    onChange={(e) =>
                      setMemberDraft((d) => ({
                        ...d,
                        maritalStatus: e.target.value as MaritalStatus,
                      }))
                    }
                    className={inputClass(false)}
                  >
                    {(Object.keys(MARITAL_LABELS) as MaritalStatus[]).map((k) => (
                      <option key={k} value={k}>
                        {MARITAL_LABELS[k]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="familySize" className={labelClass}>
                    Personnes au foyer
                  </label>
                  <input
                    id="familySize"
                    type="number"
                    min={LIMITS.familyMin}
                    max={LIMITS.familyMax}
                    value={memberDraft.familySize}
                    onChange={(e) =>
                      setMemberDraft((d) => ({
                        ...d,
                        familySize: parseInt(e.target.value || '1', 10),
                      }))
                    }
                    className={`${inputClass(Boolean(errors.familySize))} tabular-nums`}
                  />
                </div>

                <div>
                  <label htmlFor="arrivalYear" className={labelClass}>
                    Année d’arrivée
                  </label>
                  <input
                    id="arrivalYear"
                    type="number"
                    min={LIMITS.yearMin}
                    max={LIMITS.yearMax}
                    value={memberDraft.arrivalYear}
                    onChange={(e) =>
                      setMemberDraft((d) => ({
                        ...d,
                        arrivalYear: parseInt(e.target.value || String(CURRENT_YEAR), 10),
                      }))
                    }
                    className={`${inputClass(Boolean(errors.arrivalYear))} tabular-nums`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="homeGroup" className={labelClass}>
                  Cellule / groupe de maison (optionnel)
                </label>
                <input
                  id="homeGroup"
                  type="text"
                  maxLength={LIMITS.homeGroupMax}
                  placeholder="Ex. Cellule Centre"
                  value={memberDraft.homeGroup}
                  onChange={(e) =>
                    setMemberDraft((d) => ({ ...d, homeGroup: e.target.value }))
                  }
                  className={inputClass(false)}
                />
              </div>

              <label className="flex items-center gap-3 p-3.5 rounded-xl bg-[#F7F9F7] border border-[#145A32]/10 cursor-pointer min-h-[48px]">
                <input
                  type="checkbox"
                  checked={memberDraft.baptized}
                  onChange={(e) =>
                    setMemberDraft((d) => ({ ...d, baptized: e.target.checked }))
                  }
                  className="w-5 h-5 accent-[#145A32]"
                />
                <span className="text-sm text-[#16241C]">Baptisé(e)</span>
              </label>
            </div>
          )}

          {/* Status & Notes */}
          <div className="pt-4 border-t border-[#145A32]/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="status" className={labelClass}>
                Statut initial
              </label>
              <select
                id="status"
                value={category === 'ouvrier' ? workerDraft.status : memberDraft.status}
                onChange={(e) => {
                  const st = e.target.value as RecordStatus;
                  if (category === 'ouvrier') setWorkerDraft((d) => ({ ...d, status: st }));
                  else setMemberDraft((d) => ({ ...d, status: st }));
                }}
                className={inputClass(false)}
              >
                {(Object.keys(STATUS_LABELS) as RecordStatus[]).map((k) => (
                  <option key={k} value={k}>
                    {STATUS_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="notes" className={labelClass}>
                Remarque (optionnel)
              </label>
              <input
                id="notes"
                type="text"
                maxLength={LIMITS.notesMax}
                placeholder="Observation utile"
                value={category === 'ouvrier' ? workerDraft.notes : memberDraft.notes}
                onChange={(e) => {
                  const v = e.target.value;
                  if (category === 'ouvrier') setWorkerDraft((d) => ({ ...d, notes: v }));
                  else setMemberDraft((d) => ({ ...d, notes: v }));
                }}
                className={inputClass(false)}
              />
            </div>
          </div>

          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-red-600/30 bg-red-50/70 px-4 py-3 text-sm text-red-800"
            >
              {formError}
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onBackHome}
              className="min-h-[48px] px-5 rounded-xl border border-[#145A32]/20 bg-white text-sm font-medium text-[#506157] hover:text-[#145A32] transition-colors cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 min-h-[52px] px-7 rounded-xl bg-[#145A32] text-white text-[15px] font-medium hover:bg-[#0E4225] active:scale-[0.985] transition-all cursor-pointer"
            >
              <Check className="w-4 h-4 text-[#E7D8B5]" />
              <span>Enregistrer la fiche</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
