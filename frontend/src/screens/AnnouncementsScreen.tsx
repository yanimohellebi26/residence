import { Heart } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Door } from '../components/Door';
import { focusFirstError, readForm, SelectField, TextArea, TextField } from '../components/Field';
import { RoomHeader } from '../components/RoomHeader';
import { HallScene } from '../components/scenes';
import { useResidence } from '../contexts/ResidenceContext';
import { IMPORTANT, NOTICE_CATEGORIES } from '../data/channels';
import type { Notice } from '../data/types';
import { since } from '../utils/dates';
import { address } from '../utils/floors';
import { linkTo, navigate } from '../utils/router';

export function AnnouncementsScreen({ composing }: { composing: boolean }) {
  const { data } = useResidence();
  const [filter, setFilter] = useState<string | null>(null);
  const urgent = data.notices.filter((n) => n.category === IMPORTANT);
  const others = data.notices.filter((n) => n.category !== IMPORTANT);
  const shown = filter ? others.filter((n) => n.category === filter) : others;
  const count = (category: string) => others.filter((n) => n.category === category).length;

  return (
    <>
      <RoomHeader room="annonces" title="Annonces" place="Dans la vitrine du hall, au rez-de-chaussée" scene={<HallScene />}>
        {!composing && <a className="button button-ink" {...linkTo('/annonces/nouvelle')}>Publier une annonce</a>}
      </RoomHeader>

      {composing && <NoticeForm />}

      {urgent.map((notice) => (
        <article key={notice.id} className="plate">
          <h2>{notice.title}</h2>
          <p>{notice.content}</p>
          <Signature notice={notice} />
        </article>
      ))}

      <div className="filters" role="group" aria-label="Trier les annonces">
        <button type="button" aria-pressed={!filter} onClick={() => setFilter(null)}>Toutes ({others.length})</button>
        {NOTICE_CATEGORIES.filter((category) => count(category) > 0).map((category) => (
          <button key={category} type="button" aria-pressed={filter === category} onClick={() => setFilter(filter === category ? null : category)}>
            {category} ({count(category)})
          </button>
        ))}
      </div>

      {shown.length === 0 && <p className="empty">La vitrine est vide. <a {...linkTo('/annonces/nouvelle')}>Écrire la première annonce</a></p>}
      {shown.length > 0 && (
        <div className="vitrine">
          {shown.map((notice) => (
            <article key={notice.id} className="sheet" data-category={notice.category}>
              <p className="sheet-kind">{notice.category ?? 'Info'}</p>
              <h2>{notice.title}</h2>
              <p>{notice.content}</p>
              <Signature notice={notice} />
            </article>
          ))}
        </div>
      )}
    </>
  );
}

function Signature({ notice }: { notice: Notice }) {
  const { resident, store, run } = useResidence();
  const author = resident(notice.authorId);
  return (
    <footer className="signature">
      <Door resident={author} />
      <p><span className="signature-name">{author.name}</span><br />{address(author)}, {since(notice.createdAt)}</p>
      <button
        type="button"
        className="like"
        aria-pressed={notice.liked}
        aria-label={`J’aime « ${notice.title} », ${notice.likes}`}
        onClick={() => run(store.likeNotice(notice.id, !notice.liked))}
      >
        <Heart aria-hidden="true" /> {notice.likes}
      </button>
    </footer>
  );
}

function NoticeForm() {
  const { me, store, run } = useResidence();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const read = readForm(form);
    const found: Record<string, string> = {};
    if (!read('title')) found.title = 'Il faut un titre pour être lu de loin.';
    if (!read('content')) found.content = 'Écrivez votre annonce.';
    setErrors(found);
    if (Object.keys(found).length) return focusFirstError(form);

    setBusy(true);
    const id = await run(
      store.createNotice({ title: read('title'), content: read('content'), category: read('category') }),
      'Annonce publiée dans le hall.',
    );
    setBusy(false);
    if (id !== null) navigate('/annonces');
  };

  return (
    <form className="panel" onSubmit={submit} noValidate aria-labelledby="nouvelle-annonce">
      <h2 id="nouvelle-annonce">Publier une annonce</h2>
      <div className="field-row field-row-wide">
        <TextField label="Titre" name="title" maxLength={120} error={errors.title} />
        <SelectField label="Rubrique" name="category" options={me.isModerator ? [...NOTICE_CATEGORIES, IMPORTANT] : NOTICE_CATEGORIES} />
      </div>
      <TextArea label="Annonce" name="content" maxLength={2000} error={errors.content} />
      <p className="pair">
        <button type="submit" className="button" disabled={busy}>Publier l’annonce</button>
        <a className="button button-quiet" {...linkTo('/annonces')}>Annuler</a>
      </p>
    </form>
  );
}
