import { useResidence } from '../contexts/ResidenceContext';
import type { Notice } from '../data/types';
import { since } from '../utils/dates';
import { linkTo } from '../utils/router';
import { Photo } from './Photo';

/** Une annonce dans une liste. */
export function NoticeRow({ notice, current }: { notice: Notice; current?: boolean }) {
  const { resident } = useResidence();
  return (
    <li className="notice-row">
      <a {...linkTo(`/annonces/${notice.id}`)} aria-current={current ? 'true' : undefined}>
        <span className="event-text">
          <span className="event-title">{notice.title}</span>
          <span className="clip">{notice.content}</span>
          <span className="muted">{[notice.category, resident(notice.authorId).name, since(notice.createdAt)].filter(Boolean).join(', ')}</span>
        </span>
        {notice.image && <Photo name={notice.image} sizes="6rem" />}
      </a>
    </li>
  );
}
