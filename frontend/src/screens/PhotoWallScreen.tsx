import { useState, type FormEvent } from 'react';
import { readForm, TextField } from '../components/Field';
import { PageTitle } from '../components/PageTitle';
import { LIBRARY, Photo } from '../components/Photo';
import { useResidence } from '../contexts/ResidenceContext';
import { since } from '../utils/dates';
import { linkTo, navigate } from '../utils/router';

export function PhotoWallScreen({ adding }: { adding: boolean }) {
  const { data, resident } = useResidence();
  return (
    <>
      <PageTitle title="Photos">
        {!adding && <a className="button" {...linkTo('/photos/ajouter')}>Ajouter une photo</a>}
      </PageTitle>

      {adding && <PhotoForm />}

      {data.photos.length === 0 && <p className="empty">Aucune photo pour l’instant. <a {...linkTo('/photos/ajouter')}>Ajouter la première</a></p>}
      <ul className="wall">
        {data.photos.map((photo) => {
          const author = resident(photo.authorId);
          return (
            <li key={photo.id}>
              <figure>
                <Photo name={photo.image} described sizes="(min-width: 64rem) 24rem, 100vw" />
                <figcaption>
                  {photo.caption && <strong>{photo.caption}</strong>}
                  <span className="muted">{author.name}, {since(photo.createdAt)}</span>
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
    const id = await run(store.addPhoto({ image, caption: readForm(e.currentTarget)('caption') }), 'Photo ajoutée.');
    setBusy(false);
    if (id !== null) navigate('/photos');
  };

  return (
    <form className="panel" onSubmit={submit} noValidate aria-labelledby="nouvelle-photo">
      <h2 id="nouvelle-photo">Ajouter une photo</h2>
      <fieldset className="library">
        <legend>Choisissez dans la bibliothèque. L’application n’envoie aucun fichier de votre appareil.</legend>
        {Object.entries(LIBRARY).filter(([, { poster }]) => !poster).map(([name, { alt }]) => (
          <label key={name}>
            <input type="radio" name="image" value={name} checked={image === name} onChange={() => { setImage(name); setMissing(false); }} />
            <Photo name={name} sizes="9rem" />
            <span className="sr-only">{alt}</span>
          </label>
        ))}
      </fieldset>
      {missing && <p className="field-error" role="alert">Choisissez une image.</p>}
      <TextField label="Légende" name="caption" maxLength={160} />
      <p className="pair">
        <button type="submit" className="button button-main" disabled={busy}>Ajouter la photo</button>
        <a className="button" {...linkTo('/photos')}>Annuler</a>
      </p>
    </form>
  );
}
