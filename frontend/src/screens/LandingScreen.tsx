import { useEffect, useState, type FormEvent } from 'react';
import { readForm, TextField } from '../components/Field';
import { LIBRARY, Photo } from '../components/Photo';
import { useAuth } from '../contexts/AuthContext';
import { apiClient } from '../utils/api';
import { linkTo, visit } from '../utils/router';
import { accountsOpen } from '../utils/supabase/info';

export function LandingScreen() {
  const { enterVisitorMode, authView } = useAuth();
  useEffect(() => {
    document.title = 'Résidence';
    visit.moved = true;
  }, []);

  return (
    <main className="landing">
      <div className="landing-text">
        <p className="wordmark">Résidence</p>
        <h1>L’application de votre résidence étudiante</h1>
        <p className="lead">On y trouve les événements, les annonces, le forum et les machines à laver libres.</p>
        <button type="button" className="button button-main button-large" onClick={enterVisitorMode}>Explorer en visiteur</button>
        {accountsOpen
          ? (authView === 'signup' ? <SignupForm /> : <LoginForm />)
          : <p className="muted">La connexion est fermée : la base de données des comptes est en pause. La visite marche sans compte, avec des résidents inventés.</p>}
        <p className="muted"><a className="landing-code" href="https://github.com/yanimohellebi26/residence">Code source</a></p>
      </div>
      <EntrancePhoto />
    </main>
  );
}

/** La façade, à côté de l'entrée, avec son crédit. */
export function EntrancePhoto() {
  const { author, license } = LIBRARY.facade;
  return (
    <figure className="landing-photo">
      <Photo name="facade" sizes="(min-width: 64rem) 55vw, 100vw" described eager />
      <figcaption>Photo : <a {...linkTo('/credits')}>{author}, {license}</a></figcaption>
    </figure>
  );
}

/** Envoi commun aux deux formulaires : un seul message d'erreur, un bouton occupé. */
function useSubmit(send: (read: (name: string) => string) => Promise<{ error?: string }>) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const read = readForm(e.currentTarget);
    setError('');
    setBusy(true);
    const result = await send(read);
    setBusy(false);
    if (result.error) setError(result.error);
  };
  return { onSubmit, busy, message: error && <p className="field-error" role="alert">{error}</p> };
}

function LoginForm() {
  const { signIn, setAuthView } = useAuth();
  const { onSubmit, busy, message } = useSubmit((read) => signIn(read('email'), read('password')));
  return (
    <form className="panel" onSubmit={onSubmit} aria-labelledby="connexion">
      <h2 id="connexion">Se connecter</h2>
      <TextField label="Email étudiant" name="email" type="email" autoComplete="email" required />
      <TextField label="Mot de passe" name="password" type="password" autoComplete="current-password" required />
      {message}
      <p className="pair">
        <button type="submit" className="button button-main" disabled={busy}>Se connecter</button>
        <button type="button" className="button" onClick={() => setAuthView('signup')}>Créer un compte</button>
      </p>
    </form>
  );
}

function SignupForm() {
  const { signUp, setAuthView } = useAuth();
  const [residences, setResidences] = useState<{ id: string; name: string }[]>([]);
  useEffect(() => {
    void apiClient.getResidences().then(({ data }) => setResidences(data?.residences ?? []));
  }, []);
  const { onSubmit, busy, message } = useSubmit((read) => signUp(read('email'), read('password'), {
    name: read('name'), floor: read('floor'), room: read('room'), residenceId: read('residence') || undefined,
  }));
  return (
    <form className="panel" onSubmit={onSubmit} aria-labelledby="inscription">
      <h2 id="inscription">Rejoindre une résidence</h2>
      <TextField label="Nom" name="name" autoComplete="name" maxLength={60} required />
      <TextField label="Email étudiant" name="email" type="email" autoComplete="email" required />
      <TextField label="Mot de passe" hint="8 caractères au moins" name="password" type="password" autoComplete="new-password" minLength={8} required />
      <div className="field-row">
        <TextField label="Chambre" name="room" maxLength={20} />
        <TextField label="Étage" name="floor" maxLength={20} />
      </div>
      <div className="field">
        <label htmlFor="residence">Résidence</label>
        <select id="residence" name="residence" defaultValue="">
          <option value="">Choisir plus tard</option>
          {residences.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
      </div>
      {message}
      <p className="pair">
        <button type="submit" className="button button-main" disabled={busy}>Créer mon compte</button>
        <button type="button" className="button" onClick={() => setAuthView('login')}>Retour à la connexion</button>
      </p>
    </form>
  );
}
