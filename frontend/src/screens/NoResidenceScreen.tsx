import { useEffect, useState, type FormEvent } from 'react';
import { focusFirstError, readForm, TextField } from '../components/Field';
import { EntrancePhoto } from './LandingScreen';
import { useAuth } from '../contexts/AuthContext';
import { apiClient } from '../utils/api';

/** Compte connecté sans résidence : demander à un modérateur, ou créer la sienne. */
export function NoResidenceScreen() {
  const { signOut, refreshUser } = useAuth();
  const [residences, setResidences] = useState<{ id: string; name: string; memberCount: number }[] | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [missing, setMissing] = useState<Record<string, string>>({});

  useEffect(() => {
    void apiClient.getResidences().then(({ data, error: failure }) => {
      setResidences(data?.residences ?? []);
      if (failure) setError(failure);
    });
  }, []);

  const ask = async (id: string, name: string) => {
    const result = await apiClient.joinResidence(id);
    setError(result.error ?? '');
    setMessage(result.error ? '' : `Demande envoyée à ${name}. Vous entrerez dès qu’un modérateur l’aura acceptée.`);
  };

  const open = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const read = readForm(form);
    const found = Object.fromEntries(['name', 'address', 'code'].filter((f) => !read(f)).map((f) => [f, 'Ce champ est nécessaire.']));
    setMissing(found);
    if (Object.keys(found).length) return focusFirstError(form);
    const result = await apiClient.createResidence(read('name'), read('address'), read('code'));
    if (result.error) setError(result.error);
    else await refreshUser();
  };

  return (
    <main className="landing">
      <div className="landing-text">
        <h1>Vous n’avez pas encore de résidence</h1>
        {error && <p className="field-error" role="alert">{error}</p>}
        <p role="status" className="sent">{message}</p>
        <section aria-labelledby="demander">
          <h2 id="demander">Rejoindre une résidence</h2>
          {residences === null && <p className="empty" role="status">Chargement…</p>}
          {residences?.length === 0 && <p className="empty">Aucune résidence n’est encore ouverte.</p>}
          <ul className="requests">
            {residences?.map((r) => (
              <li key={r.id}>
                <p><strong>{r.name}</strong>, {r.memberCount} {r.memberCount > 1 ? 'membres' : 'membre'}</p>
                <button type="button" className="button" onClick={() => ask(r.id, r.name)} aria-label={`Demander à rejoindre ${r.name}`}>Demander</button>
              </li>
            ))}
          </ul>
          <button type="button" className="button" onClick={refreshUser}>Voir si ma demande est acceptée</button>
        </section>
        <form className="panel" onSubmit={open} noValidate aria-labelledby="ouvrir">
          <h2 id="ouvrir">Créer une résidence</h2>
          <TextField label="Nom" name="name" maxLength={80} error={missing.name} />
          <TextField label="Adresse" name="address" maxLength={160} autoComplete="street-address" error={missing.address} />
          <TextField label="Code d’accès" name="code" maxLength={40} hint="Jamais montré aux autres" error={missing.code} />
          <button type="submit" className="button button-main">Créer la résidence</button>
        </form>
        <button type="button" className="text-button" onClick={signOut}>Se déconnecter</button>
      </div>
      <EntrancePhoto />
    </main>
  );
}
