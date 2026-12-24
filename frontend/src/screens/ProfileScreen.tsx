import { useState, type FormEvent } from 'react';
import { Door } from '../components/Door';
import { focusFirstError, readForm, TextArea, TextField } from '../components/Field';
import { RoomHeader } from '../components/RoomHeader';
import { BedroomScene } from '../components/scenes';
import { useAuth } from '../contexts/AuthContext';
import { useResidence } from '../contexts/ResidenceContext';
import { upcoming } from '../components/Building';
import { since, when } from '../utils/dates';
import { address, floorLabel, floorNumber } from '../utils/floors';
import { linkTo } from '../utils/router';

export function ProfileScreen() {
  const { data, me, resetDemo } = useResidence();
  const { isVisitor } = useAuth();
  const [editing, setEditing] = useState(false);
  const events = upcoming(data.events).filter((e) => e.participants.going.includes(me.id) || e.participants.maybe.includes(me.id));
  const notices = data.notices.filter((n) => n.authorId === me.id);

  return (
    <>
      <RoomHeader room="profil" title={me.name} place={address(me) || 'Votre chambre n’est pas encore renseignée'} scene={<BedroomScene />}>
        {!editing && <button type="button" className="button button-ink" onClick={() => setEditing(true)}>Modifier mon profil</button>}
      </RoomHeader>

      <div className="profile">
        {editing ? <ProfileForm onClose={() => setEditing(false)} /> : (
          <section className="profile-card" aria-labelledby="sur-la-porte">
            <Door resident={me} size="large" />
            <div>
              <h2 id="sur-la-porte">Ce que lisent les voisins</h2>
              <p>{me.bio || 'Vous n’avez pas encore écrit de présentation.'}</p>
              {!!me.interests?.length && <ul className="interests">{me.interests.map((i) => <li key={i}>{i}</li>)}</ul>}
            </div>
          </section>
        )}

        <section aria-labelledby="mes-evenements">
          <h2 id="mes-evenements">Vos prochains événements</h2>
          {events.length === 0 && <p className="empty">Vous n’avez répondu à aucun événement. <a {...linkTo('/evenements')}>Voir le salon</a></p>}
          <ul className="plain">
            {events.map((event) => (
              <li key={event.id}>
                <a {...linkTo(`/evenements/${event.id}`)}>{event.title}</a>
                <span className="meta">{when(event)}{event.participants.maybe.includes(me.id) && ', peut-être'}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="mes-annonces">
          <h2 id="mes-annonces">Vos annonces</h2>
          {notices.length === 0 && <p className="empty">Rien dans la vitrine à votre nom. <a {...linkTo('/annonces/nouvelle')}>Publier une annonce</a></p>}
          <ul className="plain">
            {notices.map((notice) => <li key={notice.id}><strong>{notice.title}</strong><span className="meta">{since(notice.createdAt)}, {notice.likes} j’aime</span></li>)}
          </ul>
        </section>

        {isVisitor && (
          <section aria-labelledby="demo">
            <h2 id="demo">Démonstration</h2>
            <p>Tout ce que vous avez changé tient dans cet onglet et disparaît quand vous le fermez.</p>
            <button type="button" className="button button-quiet" onClick={resetDemo}>Remettre la démonstration à zéro</button>
          </section>
        )}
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
      setError('Le nom s’affiche sur votre boîte aux lettres : il en faut un.');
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
    <form className="panel" onSubmit={submit} noValidate aria-labelledby="modifier">
      <h2 id="modifier">Modifier mon profil</h2>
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
        <button type="submit" className="button" disabled={busy}>Enregistrer</button>
        <button type="button" className="button button-quiet" onClick={onClose}>Annuler</button>
      </p>
    </form>
  );
}
