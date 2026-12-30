import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { BRAND_LOGO } from '../types';
import { CACHE, migrateLocal, pending, supabase, sync } from '../lib/sync';

/** Réserve le registre aux responsables autorisés et maintient la synchronisation. */
export function Gate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<'loading' | 'out' | 'in'>(supabase ? 'loading' : 'in');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState({ waiting: pending(), error: '' });

  async function open() {
    const session = (await supabase!.auth.getSession()).data.session;
    if (!session) return setState('out');
    const uid = session.user.id;
    const { data, error } = await supabase!.from('responsables').select('user_id').eq('user_id', uid);
    // Hors ligne : accepté seulement si ce compte a déjà été vérifié sur cet appareil.
    const allowed = error ? localStorage.getItem('pdg_verifie') === uid : data.length > 0;
    if (!allowed) {
      await supabase!.auth.signOut();
      setMessage(error ? 'Vérification impossible. Vérifiez la connexion.' : 'Ce compte n’est pas autorisé.');
      return setState('out');
    }
    localStorage.setItem('pdg_verifie', uid);
    migrateLocal();
    await sync();
    setState('in');
  }

  useEffect(() => {
    if (!supabase) return;
    void open();
    const update = (e: Event) => setStatus({ waiting: pending(), error: (e as CustomEvent).detail });
    const again = () => void sync();
    addEventListener('pdg-sync', update);
    addEventListener('online', again);
    addEventListener('focus', again);
    return () => {
      removeEventListener('pdg-sync', update);
      removeEventListener('online', again);
      removeEventListener('focus', again);
    };
  }, []);

  async function signIn(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setMessage('');
    setState('loading');
    const { error } = await supabase!.auth.signInWithPassword({ email: String(f.get('email')), password: String(f.get('password')) });
    if (error) {
      setMessage('Connexion refusée. Vérifiez l’adresse, le mot de passe et le réseau.');
      return setState('out');
    }
    await open();
  }

  async function signOut() {
    await sync();
    if (pending()) return setStatus({ waiting: pending(), error: 'Synchronisez avant de vous déconnecter' });
    await supabase!.auth.signOut();
    Object.values(CACHE).forEach((k) => localStorage.removeItem(k));
    setState('out');
  }

  const field = 'w-full min-h-[52px] px-4 rounded-xl border border-[#145A32]/25 text-base';

  if (state === 'loading') return <p role="status" className="min-h-dvh grid place-items-center text-[#145A32] animate-pulse">Chargement du registre…</p>;

  if (state === 'out')
    return (
      <main className="min-h-dvh grid place-items-center px-5">
        <form onSubmit={signIn} className="stagger w-full max-w-sm space-y-4 text-center">
          <img src={BRAND_LOGO} alt="Logo officiel PDG" className="w-24 h-24 mx-auto object-contain" />
          <h1 className="font-serif text-3xl font-semibold text-[#145A32]">Espace responsables</h1>
          <input name="email" type="email" required autoComplete="username" aria-label="Adresse e-mail" placeholder="Adresse e-mail" className={field} />
          <input name="password" type="password" required autoComplete="current-password" aria-label="Mot de passe" placeholder="Mot de passe" className={field} />
          {message && <p role="alert" className="text-sm text-red-700">{message}</p>}
          <button type="submit" className="w-full min-h-[54px] rounded-xl bg-[#145A32] text-white font-medium">Se connecter</button>
        </form>
      </main>
    );

  return (
    <>
      <div role="status" className="no-print flex justify-between items-center gap-3 px-4 py-1.5 text-xs bg-[#F7F9F7] text-[#506157]">
        <span>
          {!supabase ? 'Base de données non connectée : fiches gardées sur cet appareil seulement'
            : status.waiting ? `${status.waiting} modification(s) en attente`
            : status.error ? 'Hors ligne' : 'Registre synchronisé'}
          {status.error && ` · ${status.error}`}
        </span>
        {supabase && <button type="button" onClick={signOut} className="underline shrink-0">Se déconnecter</button>}
      </div>
      {children}
    </>
  );
}
