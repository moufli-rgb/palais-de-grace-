import { createClient } from '@supabase/supabase-js';
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from './supabaseConfig';

const url = SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL;
const key = SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
// Tolère une adresse collée avec des espaces ou « /rest/v1 ».
export const supabase = url && key ? createClient(new URL(url.trim()).origin, key.trim()) : null;

/** Correspondance entre les champs du site et les colonnes de la table « registre ». */
const COLUMNS = {
  id: 'id', referenceCode: 'reference', lastName: 'nom', firstName: 'prenom', phone: 'telephone',
  profession: 'profession', gender: 'sexe', city: 'localisation', emergencyContact: 'urgence',
  status: 'statut', createdAt: 'cree_le', updatedAt: 'modifie_le',
};
type Row = Record<string, unknown>;
const toRow = (category: string, data: object): Row => ({
  categorie: category,
  ...Object.fromEntries(Object.entries(COLUMNS).map(([site, col]) => [col, (data as Row)[site] ?? (col.endsWith('_le') ? new Date().toISOString() : col === 'statut' ? 'actif' : '')])),
});
const fromRow = (row: Row): Row => Object.fromEntries(Object.entries(COLUMNS).map(([site, col]) => [site, row[col]]));

export const CACHE = { ouvrier: 'pdg_registre_ouvriers_v1', fidele: 'pdg_registre_fideles_v1' } as const;
const QUEUE = 'pdg_file_attente';
type Category = keyof typeof CACHE;
type Op =
  | { op: 'insert' | 'update'; id: string; category: Category; data: object }
  | { op: 'delete'; id: string };

const read = <T>(k: string): T[] => {
  try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch { return []; }
};
export const pending = () => read<Op>(QUEUE).length;
const notify = (error = '') => { dispatchEvent(new CustomEvent('pdg-sync', { detail: error })); };

function push(op: Op) {
  localStorage.setItem(QUEUE, JSON.stringify([...read<Op>(QUEUE), op]));
}
export function queue(op: Op) {
  if (!supabase) return;
  push(op);
  notify();
  void sync();
}

/** Une seule fois par appareil : envoie les fiches déjà saisies. */
export function migrateLocal() {
  if (localStorage.getItem('pdg_migre')) return;
  (Object.keys(CACHE) as Category[]).forEach((category) =>
    read<{ id: string }>(CACHE[category]).forEach((data) => push({ op: 'insert', id: data.id, category, data })),
  );
  localStorage.setItem('pdg_migre', '1');
}

async function run() {
  if (!supabase || !(await supabase.auth.getSession()).data.session) return;
  const table = () => supabase!.from('registre');
  // 1. Envoyer les modifications en attente, dans l'ordre.
  while (pending()) {
    const o = read<Op>(QUEUE)[0];
    const { error } =
      o.op === 'delete'
        ? await table().delete().eq('id', o.id)
        : o.op === 'insert'
          ? await table().upsert(toRow(o.category, o.data), { onConflict: 'id', ignoreDuplicates: true })
          : await table().update(toRow(o.category, o.data)).eq('id', o.id);
    if (error) throw error;
    localStorage.setItem(QUEUE, JSON.stringify(read<Op>(QUEUE).slice(1)));
  }
  // 2. Recevoir le registre commun.
  const rows: Row[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await table().select('*').order('id').range(from, from + 999);
    if (error) throw error;
    rows.push(...data);
    if (data.length < 1000) break;
  }
  if (pending()) return; // une saisie est arrivée entre-temps
  (Object.keys(CACHE) as Category[]).forEach((c) =>
    localStorage.setItem(CACHE[c], JSON.stringify(rows.filter((r) => r.categorie === c).map(fromRow))),
  );
}

let running: Promise<void> | null = null;
export function sync(): Promise<void> {
  running ??= run()
    .then(() => notify())
    .catch((e) => notify(e.message || 'Connexion impossible'))
    .finally(() => { running = null; });
  return running;
}
