export type PersonCategory = 'ouvrier' | 'fidele';

export type Gender = 'homme' | 'femme';

export type RecordStatus = 'actif' | 'en_attente' | 'a_verifier' | 'inactif';

export type WorkerAvailability =
  | 'dimanche'
  | 'semaine'
  | 'dimanche_et_semaine'
  | 'ponctuel';

export type MaritalStatus = 'celibataire' | 'marie' | 'veuf' | 'fiance';

export type AppView = 'accueil' | 'enregistrer' | 'registre';

export interface WorkerRecord {
  id: string;
  referenceCode: string;
  firstName: string;
  lastName: string;
  gender: Gender;
  birthDate?: string;
  phone: string;
  email?: string;
  city: string;
  neighborhood?: string;
  department: string;
  roleTitle: string;
  availability: WorkerAvailability;
  startYear: number;
  trainingCompleted: boolean;
  emergencyContact?: string;
  notes?: string;
  status: RecordStatus;
  createdAt: string;
  updatedAt: string;
}

export interface MemberRecord {
  id: string;
  referenceCode: string;
  firstName: string;
  lastName: string;
  gender: Gender;
  birthDate?: string;
  phone: string;
  email?: string;
  city: string;
  neighborhood?: string;
  maritalStatus: MaritalStatus;
  familySize: number;
  baptized: boolean;
  homeGroup?: string;
  arrivalYear: number;
  notes?: string;
  status: RecordStatus;
  createdAt: string;
  updatedAt: string;
}

export type UnifiedRecord =
  | (WorkerRecord & { category: 'ouvrier' })
  | (MemberRecord & { category: 'fidele' });

export interface WorkerFormDraft {
  firstName: string;
  lastName: string;
  gender: Gender;
  birthDate: string;
  phone: string;
  email: string;
  city: string;
  neighborhood: string;
  department: string;
  roleTitle: string;
  availability: WorkerAvailability;
  startYear: number;
  trainingCompleted: boolean;
  emergencyContact: string;
  notes: string;
  status: RecordStatus;
}

export interface MemberFormDraft {
  firstName: string;
  lastName: string;
  gender: Gender;
  birthDate: string;
  phone: string;
  email: string;
  city: string;
  neighborhood: string;
  maritalStatus: MaritalStatus;
  familySize: number;
  baptized: boolean;
  homeGroup: string;
  arrivalYear: number;
  notes: string;
  status: RecordStatus;
}

export const BRAND_LOGO = '/assets/aistudio/logo_3a9d320a.png';

export const AVATAR_ASSETS = {
  welcomeHost: '/src/assets/images/avatar_welcome_host_1798584493666.jpg',
  workerGuide: '/src/assets/images/avatar_worker_guide_1798584491261.jpg',
  memberGuide: '/src/assets/images/avatar_member_guide_1798584492846.jpg',
  confirmationElder: '/src/assets/images/avatar_confirmation_elder_1798584492955.jpg',
} as const;

export const DEPARTMENT_NAMES: string[] = [
  'Accueil & Protocole',
  'Louange & Musique',
  'Intercession & Prière',
  'Médias & Sonorisation',
  'Enfance & Jeunesse',
  'Action Sociale & Diaconat',
  'Intendance & Logistique',
  'Autre département',
];

export const STATUS_LABELS: Record<RecordStatus, string> = {
  actif: 'Validé',
  en_attente: 'En attente',
  a_verifier: 'À vérifier',
  inactif: 'Archivé',
};

export const AVAILABILITY_LABELS: Record<WorkerAvailability, string> = {
  dimanche: 'Dimanche uniquement',
  semaine: 'En semaine',
  dimanche_et_semaine: 'Dimanche et semaine',
  ponctuel: 'Service ponctuel',
};

export const MARITAL_LABELS: Record<MaritalStatus, string> = {
  celibataire: 'Célibataire',
  marie: 'Marié(e)',
  fiance: 'Fiancé(e)',
  veuf: 'Veuf / Veuve',
};
