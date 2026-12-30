import { createClient } from '@supabase/supabase-js';
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from './supabaseConfig';

const url = SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL;
const key = SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const supabase = url && key ? createClient(url, key) : null;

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
  const table = () => supabase!.from('fiches');
  // 1. Envoyer les modifications en attente, dans l'ordre.
  while (pending()) {
    const o = read<Op>(QUEUE)[0];
    const { error } =
      o.op === 'delete'
        ? await table().delete().eq('id', o.id)
        : o.op === 'insert'
          ? await table().upsert({ id: o.id, category: o.category, data: o.data }, { ignoreDuplicates: true })
          : await table().update({ data: o.data, updated_at: new Date().toISOString() }).eq('id', o.id);
    if (error) throw error;
    localStorage.setItem(QUEUE, JSON.stringify(read<Op>(QUEUE).slice(1)));
  }
  // 2. Recevoir le registre commun.
  const rows: { category: Category; data: object }[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await table().select('category,data').order('id').range(from, from + 999);
    if (error) throw error;
    rows.push(...data);
    if (data.length < 1000) break;
  }
  if (pending()) return; // une saisie est arrivée entre-temps
  (Object.keys(CACHE) as Category[]).forEach((c) =>
    localStorage.setItem(CACHE[c], JSON.stringify(rows.filter((r) => r.category === c).map((r) => r.data))),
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
