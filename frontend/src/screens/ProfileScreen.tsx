import { useState, type FormEvent } from 'react';
import { EventRow } from '../components/EventRow';
import { focusFirstError, readForm, TextArea, TextField } from '../components/Field';
import { NoticeRow } from '../components/NoticeRow';
import { PageTitle } from '../components/PageTitle';
import { useAuth } from '../contexts/AuthContext';
import { useResidence } from '../contexts/ResidenceContext';
import { ranked, tallies } from '../data/ranking';
import { upcoming } from '../utils/dates';
import { address, floorLabel, floorNumber } from '../utils/floors';
import { linkTo } from '../utils/router';

export function ProfileScreen() {
  const { data, me } = useResidence();
  const { isVisitor } = useAuth();
  const [editing, setEditing] = useState(false);
  const events = upcoming(data.events).filter((e) => e.participants.going.includes(me.id) || e.participants.maybe.includes(me.id));
  const notices = data.notices.filter((n) => n.authorId === me.id);
  const tally = ranked(tallies(data), 'total').find((r) => r.id === me.id);

  if (editing) {
    return (
      <>
        <PageTitle title="Modifier mon profil" />
        <ProfileForm onClose={() => setEditing(false)} />
      </>
    );
  }

  return (
    <>
      <PageTitle title={me.name} note={address(me) || 'Votre chambre n’est pas encore renseignée'}>
        <button type="button" className="button" onClick={() => setEditing(true)}>Modifier mon profil</button>
      </PageTitle>

      <div className="profile">
        <section className="profile-about" aria-labelledby="presentation">
          <h2 id="presentation">Présentation</h2>
          <p>{me.bio || 'Vous n’avez pas encore écrit de présentation.'}</p>
          {!!me.interests?.length && <p className="muted">{me.interests.join(', ')}</p>}
          {tally && (
            <p>
              <a {...linkTo(`/classement/${encodeURIComponent(me.id)}`)}>
                {tally.total} {tally.total > 1 ? 'points' : 'point'}, {tally.rank === 1 ? '1er' : `${tally.rank}e`} au classement
              </a>
            </p>
          )}
        </section>

        <section aria-labelledby="mes-evenements">
          <div className="section-head">
            <h2 id="mes-evenements">Vos prochains événements</h2>
            <a {...linkTo('/evenements')}>Tout voir</a>
          </div>
          {events.length === 0 && <p className="empty">Vous n’avez répondu à aucun événement.</p>}
          <ul className="rows">{events.map((event) => <EventRow key={event.id} event={event} dated />)}</ul>
        </section>

        <section aria-labelledby="mes-annonces">
          <div className="section-head">
            <h2 id="mes-annonces">Vos annonces</h2>
            <a {...linkTo('/annonces/nouvelle')}>Publier</a>
          </div>
          {notices.length === 0 && <p className="empty">Vous n’avez rien publié.</p>}
          <ul className="rows">{notices.map((notice) => <NoticeRow key={notice.id} notice={notice} />)}</ul>
        </section>

        <footer className="profile-foot muted">
          {isVisitor && <p>Vous visitez l’application : les résidents sont inventés et vos essais restent dans cet onglet.</p>}
          <p><a {...linkTo('/credits')}>Crédits des photos</a></p>
        </footer>
      </div>
    </>
  );
}

function ProfileForm({ onClose }: { onClose: () => void }) {
  const { me, store, run } = useResidence();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const read = readForm(form);
    if (!read('name')) {
      setError('Indiquez votre nom.');
      return focusFirstError(form);
    }
    setBusy(true);
    const saved = await run(store.updateProfile({
      name: read('name'), room: read('room'), floor: read('floor'), bio: read('bio'),
      interests: [...new Set(read('interests').split(',').map((i) => i.trim()).filter(Boolean))].slice(0, 20),
    }), 'Profil enregistré.');
    setBusy(false);
    if (saved !== null) onClose();
  };

  const floors = [0, 1, 2, 3];
  const floor = floorNumber(me.floor);
  return (
    <form className="panel" onSubmit={submit} noValidate>
      <TextField label="Nom" name="name" defaultValue={me.name} maxLength={60} autoComplete="name" error={error} />
      <div className="field-row">
        <TextField label="Chambre" name="room" defaultValue={me.room} maxLength={20} />
        <div className="field">
          <label htmlFor="floor">Étage</label>
          <select id="floor" name="floor" defaultValue={floor ?? ''}>
            <option value="">Non précisé</option>
            {floor !== null && !floors.includes(floor) && <option value={floor}>{floorLabel(String(floor))}</option>}
            {floors.map((n) => <option key={n} value={n}>{floorLabel(String(n))}</option>)}
          </select>
        </div>
      </div>
      <TextArea label="Présentation" name="bio" defaultValue={me.bio} maxLength={500} />
      <TextField label="Centres d’intérêt" hint="Séparés par des virgules" name="interests" defaultValue={me.interests?.join(', ')} />
      <p className="pair">
        <button type="submit" className="button button-main" disabled={busy}>Enregistrer</button>
        <button type="button" className="button" onClick={onClose}>Annuler</button>
      </p>
    </form>
  );
}
