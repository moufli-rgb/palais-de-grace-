export type PersonCategory = 'ouvrier' | 'fidele';

export type Gender = 'homme' | 'femme';

export type RecordStatus = 'actif' | 'en_attente' | 'a_verifier' | 'inactif';

export type AppView = 'accueil' | 'enregistrer' | 'registre';

export interface PersonDraft {
  firstName: string;
  lastName: string;
  gender: Gender;
  phone: string;
  profession: string;
  city: string; // localisation
  emergencyContact: string;
}

export interface PersonRecord extends PersonDraft {
  id: string;
  referenceCode: string;
  status: RecordStatus;
  createdAt: string;
  updatedAt: string;
}
export type WorkerRecord = PersonRecord;
export type MemberRecord = PersonRecord;

export type UnifiedRecord =
  | (WorkerRecord & { category: 'ouvrier' })
  | (MemberRecord & { category: 'fidele' });

export const BRAND_LOGO = '/assets/aistudio/logo_3a9d320a.png';


export const STATUS_LABELS: Record<RecordStatus, string> = {
  actif: 'Validé',
  en_attente: 'En attente',
  a_verifier: 'À vérifier',
  inactif: 'Archivé',
};

