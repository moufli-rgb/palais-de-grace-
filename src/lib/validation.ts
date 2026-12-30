import type { PersonDraft } from '../types';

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

export function validateDraft(d: PersonDraft): ValidationErrors {
  const errors: ValidationErrors = {};
  if (d.lastName.trim().length < LIMITS.nameMin) errors.lastName = 'Indiquez le nom (2 caractères minimum).';
  if (d.firstName.trim().length < LIMITS.nameMin) errors.firstName = 'Indiquez le prénom (2 caractères minimum).';
  if (!PHONE_REGEX.test(d.phone.trim())) errors.phone = 'Numéro invalide (8 à 24 caractères).';
  if (!d.profession.trim()) errors.profession = 'Indiquez la profession.';
  if (d.city.trim().length < LIMITS.cityMin) errors.city = 'Indiquez la localisation.';
  if (!PHONE_REGEX.test(d.emergencyContact.trim())) errors.emergencyContact = 'Numéro d’urgence invalide (8 à 24 caractères).';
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
