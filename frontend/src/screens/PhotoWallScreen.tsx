import { useState, type FormEvent } from 'react';
import { Author } from '../components/Author';
import { readForm, TextField } from '../components/Field';
import { PageTitle } from '../components/PageTitle';
import { LIBRARY, Photo } from '../components/Photo';
import { Back, Missing } from '../components/Split';
import { useResidence } from '../contexts/ResidenceContext';
import type { Photo as SharedPhoto } from '../data/types';
import { since } from '../utils/dates';
import { linkTo, navigate } from '../utils/router';

export function PhotoWallScreen({ detail }: { detail: string }) {
  const { data } = useResidence();
  if (detail === 'ajouter') return <PhotoForm />;
  const index = data.photos.findIndex((p) => p.id === detail);
  if (index >= 0) return <PhotoView photo={data.photos[index]} previous={data.photos[index - 1]} next={data.photos[index + 1]} />;
  return (
    <>
      <PageTitle title="Photos">
        <a className="button" {...linkTo('/photos/ajouter')}>Ajouter une photo</a>
      </PageTitle>
      {detail ? <Missing title="Cette photo est introuvable" to="/photos" back="Voir les photos" /> : <Wall photos={data.photos} />}
    </>
  );
}

function Wall({ photos }: { photos: SharedPhoto[] }) {
  const { resident } = useResidence();
  if (photos.length === 0) return <p className="empty">Aucune photo pour l’instant. <a {...linkTo('/photos/ajouter')}>Ajouter la première</a></p>;
  return (
    <ul className="wall">
      {photos.map((photo) => (
        <li key={photo.id}>
          <a {...linkTo(`/photos/${photo.id}`)}>
            <Photo name={photo.image} described sizes="(min-width: 64rem) 24rem, (min-width: 40rem) 50vw, 100vw" />
            {photo.caption && <span className="wall-caption">{photo.caption}</span>}
            <span className="muted">{resident(photo.authorId).name}, {since(photo.createdAt)}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function PhotoView({ photo, previous, next }: { photo: SharedPhoto; previous?: SharedPhoto; next?: SharedPhoto }) {
  const { resident } = useResidence();
  const author = resident(photo.authorId);
  const credit = LIBRARY[photo.image];
  return (
    <article className="photo">
      <Back to="/photos">Toutes les photos</Back>
      <Photo key={photo.image} name={photo.image} described sizes="(min-width: 64rem) 70vw, 100vw" eager />
      <div className="photo-text">
        <PageTitle title={photo.caption || `Photo de ${author.name}`} note={since(photo.createdAt)} />
        <Author resident={author} />
        {(previous || next) && (
          <nav className="pair" aria-label="Autres photos">
            {previous && <a className="button" {...linkTo(`/photos/${previous.id}`)}>Précédente</a>}
            {next && <a className="button" {...linkTo(`/photos/${next.id}`)}>Suivante</a>}
          </nav>
        )}
        {credit && <p className="muted">Cliché : {credit.author}, {credit.license}. <a {...linkTo('/credits')}>Crédits</a></p>}
      </div>
    </article>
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
    <>
      <PageTitle title="Ajouter une photo" note="On choisit dans une petite bibliothèque : l’application n’envoie aucun fichier." />
      <form className="panel panel-photos" onSubmit={submit} noValidate>
        <fieldset className="library">
          <legend className="sr-only">Photo</legend>
          {Object.entries(LIBRARY).filter(([, { poster }]) => !poster).map(([name, { alt }]) => (
            <label key={name}>
              <input type="radio" name="image" value={name} checked={image === name} onChange={() => { setImage(name); setMissing(false); }} />
              <Photo name={name} sizes="12rem" />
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
    </>
  );
}
