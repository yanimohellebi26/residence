import { Heart } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Avatar } from '../components/Avatar';
import { focusFirstError, readForm, SelectField, TextArea, TextField } from '../components/Field';
import { PageTitle } from '../components/PageTitle';
import { Photo } from '../components/Photo';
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
      <PageTitle title="Annonces">
        {!composing && <a className="button" {...linkTo('/annonces/nouvelle')}>Publier une annonce</a>}
      </PageTitle>

      {composing && <NoticeForm />}

      {urgent.map((notice) => (
        <article key={notice.id} className="alert alert-wide">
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

      {shown.length === 0 && <p className="empty">Aucune annonce pour l’instant. <a {...linkTo('/annonces/nouvelle')}>En publier une</a></p>}
      {shown.length > 0 && (
        <div className="notices">
          {shown.map((notice) => (
            <article key={notice.id} className="notice">
              {notice.image && <Photo name={notice.image} described sizes="(min-width: 48rem) 12rem, 100vw" />}
              <h2>{notice.title}</h2>
              <p className="muted">{notice.category ?? 'Info'}</p>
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
      <Avatar resident={author} />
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
    if (!read('title')) found.title = 'Donnez un titre à l’annonce.';
    if (!read('content')) found.content = 'Écrivez votre annonce.';
    setErrors(found);
    if (Object.keys(found).length) return focusFirstError(form);

    setBusy(true);
    const id = await run(
      store.createNotice({ title: read('title'), content: read('content'), category: read('category') }),
      'Annonce publiée.',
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
        <button type="submit" className="button button-main" disabled={busy}>Publier l’annonce</button>
        <a className="button" {...linkTo('/annonces')}>Annuler</a>
      </p>
    </form>
  );
}
