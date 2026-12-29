import type {
  MemberFormDraft,
  MemberRecord,
  RecordStatus,
  WorkerFormDraft,
  WorkerRecord,
} from '../types';
import { cleanText, generateRecordId, generateReferenceCode, LIMITS } from './validation';

const STORAGE_KEY_WORKERS = 'pdg_registre_ouvriers_v1';
const STORAGE_KEY_MEMBERS = 'pdg_registre_fideles_v1';

interface StoredData {
  workers: WorkerRecord[];
  members: MemberRecord[];
}

function safeReadArray<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function safeWriteArray<T>(key: string, items: T[]): void {
  localStorage.setItem(key, JSON.stringify(items));
}

export function loadAllRecords(): StoredData {
  const workers = safeReadArray<WorkerRecord>(STORAGE_KEY_WORKERS).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
  const members = safeReadArray<MemberRecord>(STORAGE_KEY_MEMBERS).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
  return { workers, members };
}

export function addWorkerRecord(draft: WorkerFormDraft): WorkerRecord {
  const now = new Date().toISOString();
  const record: WorkerRecord = {
    id: generateRecordId('ouv'),
    referenceCode: generateReferenceCode('ouvrier'),
    firstName: cleanText(draft.firstName, LIMITS.nameMax),
    lastName: cleanText(draft.lastName, LIMITS.nameMax),
    gender: draft.gender,
    birthDate: draft.birthDate.trim() || undefined,
    phone: cleanText(draft.phone, LIMITS.phoneMax),
    email: cleanText(draft.email, LIMITS.emailMax).toLowerCase() || undefined,
    city: cleanText(draft.city, LIMITS.cityMax),
    neighborhood: cleanText(draft.neighborhood, LIMITS.neighborhoodMax) || undefined,
    department: cleanText(draft.department, LIMITS.departmentMax),
    roleTitle: cleanText(draft.roleTitle, LIMITS.roleTitleMax),
    availability: draft.availability,
    startYear: Math.round(draft.startYear),
    trainingCompleted: Boolean(draft.trainingCompleted),
    emergencyContact:
      cleanText(draft.emergencyContact, LIMITS.emergencyContactMax) || undefined,
    notes: cleanText(draft.notes, LIMITS.notesMax) || undefined,
    status: draft.status,
    createdAt: now,
    updatedAt: now,
  };

  const existing = safeReadArray<WorkerRecord>(STORAGE_KEY_WORKERS);
  safeWriteArray(STORAGE_KEY_WORKERS, [record, ...existing]);
  return record;
}

export function addMemberRecord(draft: MemberFormDraft): MemberRecord {
  const now = new Date().toISOString();
  const record: MemberRecord = {
    id: generateRecordId('fid'),
    referenceCode: generateReferenceCode('fidele'),
    firstName: cleanText(draft.firstName, LIMITS.nameMax),
    lastName: cleanText(draft.lastName, LIMITS.nameMax),
    gender: draft.gender,
    birthDate: draft.birthDate.trim() || undefined,
    phone: cleanText(draft.phone, LIMITS.phoneMax),
    email: cleanText(draft.email, LIMITS.emailMax).toLowerCase() || undefined,
    city: cleanText(draft.city, LIMITS.cityMax),
    neighborhood: cleanText(draft.neighborhood, LIMITS.neighborhoodMax) || undefined,
    maritalStatus: draft.maritalStatus,
    familySize: Math.round(draft.familySize),
    baptized: Boolean(draft.baptized),
    homeGroup: cleanText(draft.homeGroup, LIMITS.homeGroupMax) || undefined,
    arrivalYear: Math.round(draft.arrivalYear),
    notes: cleanText(draft.notes, LIMITS.notesMax) || undefined,
    status: draft.status,
    createdAt: now,
    updatedAt: now,
  };

  const existing = safeReadArray<MemberRecord>(STORAGE_KEY_MEMBERS);
  safeWriteArray(STORAGE_KEY_MEMBERS, [record, ...existing]);
  return record;
}

export function updateWorkerRecord(
  id: string,
  updates: {
    phone: string;
    email: string;
    city: string;
    neighborhood: string;
    department: string;
    roleTitle: string;
    availability: WorkerRecord['availability'];
    trainingCompleted: boolean;
    emergencyContact: string;
    notes: string;
    status: RecordStatus;
  },
): WorkerRecord | null {
  const items = safeReadArray<WorkerRecord>(STORAGE_KEY_WORKERS);
  const idx = items.findIndex((item) => item.id === id);
  if (idx === -1) return null;

  const updated: WorkerRecord = {
    ...items[idx],
    phone: cleanText(updates.phone, LIMITS.phoneMax),
    email: cleanText(updates.email, LIMITS.emailMax).toLowerCase() || undefined,
    city: cleanText(updates.city, LIMITS.cityMax),
    neighborhood: cleanText(updates.neighborhood, LIMITS.neighborhoodMax) || undefined,
    department: cleanText(updates.department, LIMITS.departmentMax),
    roleTitle: cleanText(updates.roleTitle, LIMITS.roleTitleMax),
    availability: updates.availability,
    trainingCompleted: Boolean(updates.trainingCompleted),
    emergencyContact:
      cleanText(updates.emergencyContact, LIMITS.emergencyContactMax) || undefined,
    notes: cleanText(updates.notes, LIMITS.notesMax) || undefined,
    status: updates.status,
    updatedAt: new Date().toISOString(),
  };

  items[idx] = updated;
  safeWriteArray(STORAGE_KEY_WORKERS, items);
  return updated;
}

export function updateMemberRecord(
  id: string,
  updates: {
    phone: string;
    email: string;
    city: string;
    neighborhood: string;
    maritalStatus: MemberRecord['maritalStatus'];
    familySize: number;
    baptized: boolean;
    homeGroup: string;
    notes: string;
    status: RecordStatus;
  },
): MemberRecord | null {
  const items = safeReadArray<MemberRecord>(STORAGE_KEY_MEMBERS);
  const idx = items.findIndex((item) => item.id === id);
  if (idx === -1) return null;

  const updated: MemberRecord = {
    ...items[idx],
    phone: cleanText(updates.phone, LIMITS.phoneMax),
    email: cleanText(updates.email, LIMITS.emailMax).toLowerCase() || undefined,
    city: cleanText(updates.city, LIMITS.cityMax),
    neighborhood: cleanText(updates.neighborhood, LIMITS.neighborhoodMax) || undefined,
    maritalStatus: updates.maritalStatus,
    familySize: Math.round(updates.familySize),
    baptized: Boolean(updates.baptized),
    homeGroup: cleanText(updates.homeGroup, LIMITS.homeGroupMax) || undefined,
    notes: cleanText(updates.notes, LIMITS.notesMax) || undefined,
    status: updates.status,
    updatedAt: new Date().toISOString(),
  };

  items[idx] = updated;
  safeWriteArray(STORAGE_KEY_MEMBERS, items);
  return updated;
}

export function deleteStoredRecord(category: 'ouvrier' | 'fidele', id: string): void {
  const key = category === 'ouvrier' ? STORAGE_KEY_WORKERS : STORAGE_KEY_MEMBERS;
  const items = safeReadArray<{ id: string }>(key);
  safeWriteArray(
    key,
    items.filter((item) => item.id !== id),
  );
}

export function exportRecordsCsv(workers: WorkerRecord[], members: MemberRecord[]): void {
  const headers = [
    'Référence',
    'Catégorie',
    'Statut',
    'Prénom',
    'Nom',
    'Genre',
    'Téléphone',
    'E-mail',
    'Ville',
    'Quartier',
    'Département / Cellule',
    'Fonction / Situation',
    'Année',
    'Formation / Baptême',
    'Remarques',
  ];

  const escapeCsv = (val: string | number | boolean | undefined): string => {
    const str = String(val ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows: string[] = [headers.map(escapeCsv).join(';')];

  for (const w of workers) {
    rows.push(
      [
        w.referenceCode,
        'Ouvrier',
        w.status,
        w.firstName,
        w.lastName,
        w.gender,
        w.phone,
        w.email ?? '',
        w.city,
        w.neighborhood ?? '',
        w.department,
        w.roleTitle,
        w.startYear,
        w.trainingCompleted ? 'Formé' : 'À former',
        w.notes ?? '',
      ]
        .map(escapeCsv)
        .join(';'),
    );
  }

  for (const m of members) {
    rows.push(
      [
        m.referenceCode,
        'Fidèle',
        m.status,
        m.firstName,
        m.lastName,
        m.gender,
        m.phone,
        m.email ?? '',
        m.city,
        m.neighborhood ?? '',
        m.homeGroup ?? '',
        m.maritalStatus,
        m.arrivalYear,
        m.baptized ? 'Baptisé' : 'Non baptisé',
        m.notes ?? '',
      ]
        .map(escapeCsv)
        .join(';'),
    );
  }

  const blob = new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `pdg-registre-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportBackupJson(workers: WorkerRecord[], members: MemberRecord[]): void {
  const payload = JSON.stringify(
    {
      source: 'PDG',
      exportedAt: new Date().toISOString(),
      workers,
      members,
    },
    null,
    2,
  );
  const blob = new Blob([payload], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `pdg-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function importBackupJson(raw: string): { added: number } {
  const parsed = JSON.parse(raw) as Partial<StoredData>;
  const incomingWorkers = Array.isArray(parsed.workers) ? parsed.workers : [];
  const incomingMembers = Array.isArray(parsed.members) ? parsed.members : [];

  const currentWorkers = safeReadArray<WorkerRecord>(STORAGE_KEY_WORKERS);
  const currentMembers = safeReadArray<MemberRecord>(STORAGE_KEY_MEMBERS);

  const workerIds = new Set(currentWorkers.map((w) => w.id));
  const memberIds = new Set(currentMembers.map((m) => m.id));

  let added = 0;
  for (const w of incomingWorkers) {
    if (w && typeof w.id === 'string' && typeof w.firstName === 'string' && !workerIds.has(w.id)) {
      currentWorkers.unshift(w);
      workerIds.add(w.id);
      added += 1;
    }
  }
  for (const m of incomingMembers) {
    if (m && typeof m.id === 'string' && typeof m.firstName === 'string' && !memberIds.has(m.id)) {
      currentMembers.unshift(m);
      memberIds.add(m.id);
      added += 1;
    }
  }

  safeWriteArray(STORAGE_KEY_WORKERS, currentWorkers);
  safeWriteArray(STORAGE_KEY_MEMBERS, currentMembers);
  return { added };
}
