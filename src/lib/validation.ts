import type { MemberFormDraft, WorkerFormDraft } from '../types';

export const OPTIONAL_EMAIL_REGEX = /^([^@\s]+@[^@\s]+\.[^@\s]+)?$/;
export const OPTIONAL_DATE_REGEX = /^([0-9]{4}-[0-9]{2}-[0-9]{2})?$/;
export const PHONE_REGEX = /^[0-9+\s\-().]{8,24}$/;
export const REF_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const LIMITS = {
  nameMin: 2,
  nameMax: 60,
  cityMin: 2,
  cityMax: 80,
  neighborhoodMax: 100,
  departmentMin: 2,
  departmentMax: 80,
  roleTitleMin: 2,
  roleTitleMax: 80,
  homeGroupMax: 80,
  emergencyContactMax: 100,
  notesMax: 400,
  phoneMin: 8,
  phoneMax: 24,
  emailMax: 120,
  yearMin: 1950,
  yearMax: 2030,
  familyMin: 1,
  familyMax: 25,
} as const;

export function generateReferenceCode(category: 'ouvrier' | 'fidele'): string {
  const year = new Date().getFullYear();
  const prefix = category === 'ouvrier' ? 'PDG-OUV' : 'PDG-FID';
  let suffix = '';
  for (let i = 0; i < 5; i += 1) {
    suffix += REF_CODE_CHARS[Math.floor(Math.random() * REF_CODE_CHARS.length)];
  }
  return `${prefix}-${year}-${suffix}`;
}

export function generateRecordId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function cleanText(value: string, maxLength: number): string {
  return value.trim().replace(/\s+/g, ' ').slice(0, maxLength);
}

export type ValidationErrors = Record<string, string>;

export function validateWorkerDraft(draft: WorkerFormDraft): ValidationErrors {
  const errors: ValidationErrors = {};

  if (draft.firstName.trim().length < LIMITS.nameMin) {
    errors.firstName = 'Indiquez le prénom (2 caractères minimum).';
  }
  if (draft.lastName.trim().length < LIMITS.nameMin) {
    errors.lastName = 'Indiquez le nom de famille (2 caractères minimum).';
  }
  if (draft.birthDate && !OPTIONAL_DATE_REGEX.test(draft.birthDate)) {
    errors.birthDate = 'Format de date invalide.';
  }
  if (!PHONE_REGEX.test(draft.phone.trim())) {
    errors.phone = 'Numéro de téléphone invalide (8 à 24 chiffres ou +).';
  }
  if (draft.email.trim() && !OPTIONAL_EMAIL_REGEX.test(draft.email.trim())) {
    errors.email = 'Adresse e-mail invalide.';
  }
  if (draft.city.trim().length < LIMITS.cityMin) {
    errors.city = 'Indiquez la ville de résidence.';
  }
  if (draft.department.trim().length < LIMITS.departmentMin) {
    errors.department = 'Sélectionnez le département.';
  }
  if (draft.roleTitle.trim().length < LIMITS.roleTitleMin) {
    errors.roleTitle = 'Précisez la fonction (ex. Hôte, Chantre).';
  }
  if (
    !Number.isInteger(draft.startYear) ||
    draft.startYear < LIMITS.yearMin ||
    draft.startYear > LIMITS.yearMax
  ) {
    errors.startYear = `Année entre ${LIMITS.yearMin} et ${LIMITS.yearMax}.`;
  }

  return errors;
}

export function validateMemberDraft(draft: MemberFormDraft): ValidationErrors {
  const errors: ValidationErrors = {};

  if (draft.firstName.trim().length < LIMITS.nameMin) {
    errors.firstName = 'Indiquez le prénom (2 caractères minimum).';
  }
  if (draft.lastName.trim().length < LIMITS.nameMin) {
    errors.lastName = 'Indiquez le nom de famille (2 caractères minimum).';
  }
  if (draft.birthDate && !OPTIONAL_DATE_REGEX.test(draft.birthDate)) {
    errors.birthDate = 'Format de date invalide.';
  }
  if (!PHONE_REGEX.test(draft.phone.trim())) {
    errors.phone = 'Numéro de téléphone invalide (8 à 24 chiffres ou +).';
  }
  if (draft.email.trim() && !OPTIONAL_EMAIL_REGEX.test(draft.email.trim())) {
    errors.email = 'Adresse e-mail invalide.';
  }
  if (draft.city.trim().length < LIMITS.cityMin) {
    errors.city = 'Indiquez la ville de résidence.';
  }
  if (
    !Number.isInteger(draft.familySize) ||
    draft.familySize < LIMITS.familyMin ||
    draft.familySize > LIMITS.familyMax
  ) {
    errors.familySize = `Nombre entre ${LIMITS.familyMin} et ${LIMITS.familyMax}.`;
  }
  if (
    !Number.isInteger(draft.arrivalYear) ||
    draft.arrivalYear < LIMITS.yearMin ||
    draft.arrivalYear > LIMITS.yearMax
  ) {
    errors.arrivalYear = `Année entre ${LIMITS.yearMin} et ${LIMITS.yearMax}.`;
  }

  return errors;
}

export function formatFrenchDate(isoString: string | null | undefined): string {
  if (!isoString) return '—';
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return '—';
  try {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(parsed);
  } catch {
    return '—';
  }
}
