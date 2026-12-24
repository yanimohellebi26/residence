import { Clock, Heart, Tag, TriangleAlert } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Author } from '../components/Author';
import { focusFirstError, readForm, SelectField, TextArea, TextField } from '../components/Field';
import { NoticeRow } from '../components/NoticeRow';
import { PageTitle } from '../components/PageTitle';
import { isTall, Photo } from '../components/Photo';
import { Back, Missing, Split } from '../components/Split';
import { useResidence } from '../contexts/ResidenceContext';
import { IMPORTANT, NOTICE_CATEGORIES } from '../data/channels';
import type { Notice } from '../data/types';
import { since } from '../utils/dates';
import { linkTo, navigate } from '../utils/router';

const NEW = 'nouvelle';

export function AnnouncementsScreen({ detail }: { detail: string }) {
  const { data } = useResidence();
  const [filter, setFilter] = useState<string | null>(null);
  const urgent = data.notices.filter((n) => n.category === IMPORTANT);
  const others = data.notices.filter((n) => n.category !== IMPORTANT);
  const shown = filter ? others.filter((n) => n.category === filter) : others;
  const count = (category: string) => others.filter((n) => n.category === category).length;

  const open = data.notices.find((n) => n.id === detail);
  const creating = detail === NEW;
  const missing = !!detail && !creating && !open;
  // Comme pour les événements, le panneau de droite montre toujours quelque chose.
  const beside = open ?? shown[0] ?? urgent[0];
  const current = creating || missing ? undefined : beside?.id;

  return (
    <Split
      open={detail}
      list={<>
        <PageTitle title="Annonces">
          {!creating && <a className="button" {...linkTo('/annonces/nouvelle')}>Publier une annonce</a>}
        </PageTitle>

        {urgent.map((notice) => (
          <a key={notice.id} className="alert" {...linkTo(`/annonces/${notice.id}`)} aria-current={notice.id === current ? 'true' : undefined}>
            <TriangleAlert aria-hidden="true" />
            <span className="alert-title">{notice.title}</span>
          </a>
        ))}

        {others.length > 0 && (
          <div className="filters" role="group" aria-label="Trier les annonces">
            <button type="button" aria-pressed={!filter} onClick={() => setFilter(null)}>Toutes <span>({others.length})</span></button>
            {NOTICE_CATEGORIES.filter((category) => count(category) > 0).map((category) => (
              <button key={category} type="button" aria-pressed={filter === category} onClick={() => setFilter(filter === category ? null : category)}>
                {category} <span>({count(category)})</span>
              </button>
            ))}
          </div>
        )}

        {shown.length === 0 && <p className="empty">Aucune annonce pour l’instant. <a {...linkTo('/annonces/nouvelle')}>En publier une</a></p>}
        <ul className="rows">{shown.map((notice) => <NoticeRow key={notice.id} notice={notice} current={notice.id === current} />)}</ul>
      </>}
      detail={creating ? <NoticeForm />
        : missing ? <Missing title="Cette annonce est introuvable" to="/annonces" back="Voir les annonces" />
          : beside && <NoticeDetail key={beside.id} notice={beside} />}
    />
  );
}

function NoticeDetail({ notice }: { notice: Notice }) {
  const { resident, store, run } = useResidence();
  return (
    <article className="sheet" data-tall={isTall(notice.image) || undefined} aria-labelledby="notice-title">
      <Back to="/annonces">Toutes les annonces</Back>
      {notice.image && <div className="sheet-image"><Photo name={notice.image} described sizes={isTall(notice.image) ? '(min-width: 64rem) 17rem, 60vw' : '(min-width: 64rem) 44rem, 100vw'} eager /></div>}
      <div className="sheet-main">
        <h2 id="notice-title" tabIndex={-1}>{notice.title}</h2>
        <ul className="facts">
          {notice.category && <li><Tag aria-hidden="true" /> {notice.category}</li>}
          <li><Clock aria-hidden="true" /> Publiée {since(notice.createdAt)}</li>
        </ul>
        <p className="notice-text">{notice.content}</p>
        <Author resident={resident(notice.authorId)} />
        <p>
          <button
            type="button"
            className="button like"
            aria-pressed={notice.liked}
            onClick={() => run(store.likeNotice(notice.id, !notice.liked))}
          >
            <Heart aria-hidden="true" /> J’aime <span>{notice.likes}</span>
          </button>
        </p>
      </div>
    </article>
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
    if (id !== null) navigate(id ? `/annonces/${id}` : '/annonces');
  };

  return (
    <form className="panel" onSubmit={submit} noValidate aria-labelledby="nouvelle-annonce">
      <h2 id="nouvelle-annonce" tabIndex={-1}>Publier une annonce</h2>
      <TextField label="Titre" name="title" maxLength={120} error={errors.title} />
      <SelectField label="Rubrique" name="category" options={me.isModerator ? [...NOTICE_CATEGORIES, IMPORTANT] : NOTICE_CATEGORIES} />
      <TextArea label="Annonce" name="content" maxLength={2000} error={errors.content} />
      <p className="pair">
        <button type="submit" className="button button-main" disabled={busy}>Publier l’annonce</button>
        <a className="button" {...linkTo('/annonces')}>Annuler</a>
      </p>
    </form>
  );
}
