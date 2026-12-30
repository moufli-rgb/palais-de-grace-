import type { MemberRecord, PersonCategory, PersonDraft, PersonRecord, WorkerRecord } from '../types';
import { cleanText, generateRecordId, generateReferenceCode, LIMITS } from './validation';

import { queue } from './sync';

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

const clean = (d: PersonDraft): PersonDraft => ({
  firstName: cleanText(d.firstName, LIMITS.nameMax),
  lastName: cleanText(d.lastName, LIMITS.nameMax),
  gender: d.gender,
  phone: cleanText(d.phone, LIMITS.phoneMax),
  profession: cleanText(d.profession, 80),
  city: cleanText(d.city, LIMITS.cityMax),
  emergencyContact: cleanText(d.emergencyContact, LIMITS.phoneMax),
});
const keyOf = (c: PersonCategory) => (c === 'ouvrier' ? STORAGE_KEY_WORKERS : STORAGE_KEY_MEMBERS);

export function addRecord(category: PersonCategory, draft: PersonDraft): PersonRecord {
  const now = new Date().toISOString();
  const record: PersonRecord = {
    ...clean(draft),
    id: generateRecordId(category === 'ouvrier' ? 'ouv' : 'fid'),
    referenceCode: generateReferenceCode(category),
    status: 'actif',
    createdAt: now,
    updatedAt: now,
  };
  safeWriteArray(keyOf(category), [record, ...safeReadArray<PersonRecord>(keyOf(category))]);
  queue({ op: 'insert', id: record.id, category, data: record });
  return record;
}

export function updateRecord(category: PersonCategory, id: string, updates: PersonDraft & Pick<PersonRecord, 'status'>): void {
  const items = safeReadArray<PersonRecord>(keyOf(category));
  const i = items.findIndex((item) => item.id === id);
  if (i === -1) return;
  items[i] = { ...items[i], ...clean(updates), status: updates.status, updatedAt: new Date().toISOString() };
  safeWriteArray(keyOf(category), items);
  queue({ op: 'update', id, category, data: items[i] });
}

export function deleteStoredRecord(category: 'ouvrier' | 'fidele', id: string): void {
  const key = category === 'ouvrier' ? STORAGE_KEY_WORKERS : STORAGE_KEY_MEMBERS;
  const items = safeReadArray<{ id: string }>(key);
  safeWriteArray(
    key,
    items.filter((item) => item.id !== id),
  );
  queue({ op: 'delete', id });
}

export function exportRecordsCsv(workers: WorkerRecord[], members: MemberRecord[]): void {
  const headers = ['Référence', 'Catégorie', 'Statut', 'Nom', 'Prénom', 'Sexe', 'Téléphone', 'Profession', 'Localisation', 'Urgence'];

  const escapeCsv = (val: string | number | boolean | undefined): string => {
    const str = String(val ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows: string[] = [headers.map(escapeCsv).join(';')];

  for (const [label, list] of [['Ouvrier', workers], ['Fidèle', members]] as const) {
    for (const r of list) {
      rows.push([r.referenceCode, label, r.status, r.lastName, r.firstName, r.gender, r.phone, r.profession, r.city, r.emergencyContact].map(escapeCsv).join(';'));
    }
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
      queue({ op: 'insert', id: w.id, category: 'ouvrier', data: w });
      added += 1;
    }
  }
  for (const m of incomingMembers) {
    if (m && typeof m.id === 'string' && typeof m.firstName === 'string' && !memberIds.has(m.id)) {
      currentMembers.unshift(m);
      memberIds.add(m.id);
      queue({ op: 'insert', id: m.id, category: 'fidele', data: m });
      added += 1;
    }
  }

  safeWriteArray(STORAGE_KEY_WORKERS, currentWorkers);
  safeWriteArray(STORAGE_KEY_MEMBERS, currentMembers);
  return { added };
}
