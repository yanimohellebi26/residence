import { useState, type FormEvent } from 'react';
import { Door } from '../components/Door';
import { readForm, TextField } from '../components/Field';
import { Picture, PICTURES } from '../components/pictures';
import { RoomHeader } from '../components/RoomHeader';
import { StairwellScene } from '../components/scenes';
import { useResidence } from '../contexts/ResidenceContext';
import { since } from '../utils/dates';
import { linkTo, navigate } from '../utils/router';

export function PhotoWallScreen({ adding }: { adding: boolean }) {
  const { data, resident } = useResidence();
  return (
    <>
      <RoomHeader room="photos" title="Photos" place="Accrochées dans la cage d’escalier" scene={<StairwellScene />}>
        {!adding && <a className="button button-ink" {...linkTo('/photos/ajouter')}>Accrocher une photo</a>}
      </RoomHeader>

      {adding && <PhotoForm />}

      {data.photos.length === 0 && <p className="empty">Le mur est vide. <a {...linkTo('/photos/ajouter')}>Accrocher la première photo</a></p>}
      <ul className="stairwell">
        {data.photos.map((photo) => {
          const author = resident(photo.authorId);
          return (
            <li key={photo.id}>
              <figure>
                <div className="frame"><Picture name={photo.image} described /></div>
                <figcaption>
                  <Door resident={author} size="small" />
                  <span>{photo.caption && <strong>{photo.caption}</strong>}<span className="meta">{author.name}, {since(photo.createdAt)}</span></span>
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function PhotoForm() {
  const { store, run } = useResidence();
  const [image, setImage] = useState('');
  const [missing, setMissing] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!image) return setMissing(true);
    setBusy(true);
    const id = await run(store.addPhoto({ image, caption: readForm(e.currentTarget)('caption') }), 'Photo accrochée dans l’escalier.');
    setBusy(false);
    if (id !== null) navigate('/photos');
  };

  return (
    <form className="panel" onSubmit={submit} noValidate aria-labelledby="nouvelle-photo">
      <h2 id="nouvelle-photo">Accrocher une photo</h2>
      <fieldset className="library">
        <legend>Choisissez dans la bibliothèque. L’application n’envoie aucun fichier de votre appareil.</legend>
        {Object.entries(PICTURES).map(([name, { label }]) => (
          <label key={name}>
            <input type="radio" name="image" value={name} checked={image === name} onChange={() => { setImage(name); setMissing(false); }} />
            <Picture name={name} />
            <span className="sr-only">{label}</span>
          </label>
        ))}
      </fieldset>
      {missing && <p className="field-error" role="alert">Choisissez une image à accrocher.</p>}
      <TextField label="Légende" name="caption" maxLength={160} />
      <p className="pair">
        <button type="submit" className="button" disabled={busy}>Accrocher la photo</button>
        <a className="button button-quiet" {...linkTo('/photos')}>Annuler</a>
      </p>
    </form>
  );
}
