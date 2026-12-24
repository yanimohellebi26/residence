import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createApiStore } from '../data/apiStore';
import type { Outcome, Resident, ResidenceData, Store } from '../data/types';
import { clearDemo, createVisitorStore } from '../data/visitorStore';

const UNKNOWN: Resident = { id: '', name: 'Ancien résident' };

interface ResidenceContextType {
  data: ResidenceData;
  me: Resident;
  resident: (id: string) => Resident;
  store: Store;
  /**
   * Lance une action du magasin et reporte son résultat à l'écran.
   * Rend l'identifiant créé (ou une chaîne vide) si elle a réussi, null sinon.
   */
  run: (action: Promise<Outcome>, done?: string) => Promise<string | null>;
  /** Mode visiteur seulement : retrouve les données de départ. */
  resetDemo: () => void;
}

const ResidenceContext = createContext<ResidenceContextType | undefined>(undefined);

type Notice = { text: string; error?: boolean; key: number };

export function ResidenceProvider({ userId, children }: { userId: string | null; children: ReactNode }) {
  // Pas d'identifiant : c'est un visiteur, dont les données restent dans l'onglet.
  const [version, setVersion] = useState(0);
  const store = useMemo(() => (userId ? createApiStore(userId) : createVisitorStore()),
    // « version » force un magasin neuf après une remise à zéro.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [userId, version]);
  const [data, setData] = useState<ResidenceData | null>(null);
  const [failure, setFailure] = useState('');
  const [notice, setNotice] = useState<Notice | null>(null);
  const timer = useRef<number>();

  const say = useCallback((text: string, error = false) => {
    window.clearTimeout(timer.current);
    setNotice({ text, error, key: Date.now() });
    timer.current = window.setTimeout(() => setNotice(null), error ? 9000 : 5000);
  }, []);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const load = useCallback(async () => {
    const result = await store.load();
    if ('error' in result) setFailure(result.error);
    else {
      setFailure('');
      setData(result.data);
    }
  }, [store]);

  useEffect(() => {
    void load();
    if (!userId) return;
    // Avec un compte, on relit quand la personne revient sur l'onglet : les voisins ont pu écrire.
    window.addEventListener('focus', load);
    return () => window.removeEventListener('focus', load);
  }, [load, userId]);

  if (!data) {
    return (
      <div className="waiting">
        {failure ? (
          <>
            <p role="alert">{failure}</p>
            <button type="button" className="button" onClick={load}>Réessayer</button>
          </>
        ) : <p role="status">Ouverture de la porte…</p>}
      </div>
    );
  }

  const resident = (id: string) => data.residents.find((r) => r.id === id) ?? UNKNOWN;

  const run = async (action: Promise<Outcome>, done?: string) => {
    const result = await action;
    if ('error' in result) {
      say(result.error, true);
      return null;
    }
    setData((current) => current && { ...current, ...result.patch });
    if (done) say(done);
    return result.id ?? '';
  };

  const resetDemo = () => {
    clearDemo();
    setVersion((v) => v + 1);
    say('La démonstration est revenue à son état de départ.');
  };

  return (
    <ResidenceContext.Provider value={{ data, me: resident(data.me), resident, store, run, resetDemo }}>
      {children}
      <div className="toast-area" role="status">
        {notice && <p key={notice.key} className={notice.error ? 'toast toast-error' : 'toast'}>{notice.text}</p>}
      </div>
    </ResidenceContext.Provider>
  );
}

export function useResidence() {
  const context = useContext(ResidenceContext);
  if (!context) throw new Error('useResidence doit être utilisé dans ResidenceProvider');
  return context;
}
