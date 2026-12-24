import type { ReactNode } from 'react';
import { useResidence } from '../contexts/ResidenceContext';
import type { Resident } from '../data/types';
import { address } from '../utils/floors';
import { linkTo } from '../utils/router';
import { Avatar } from './Avatar';

/** Une personne, sa chambre, et le lien vers sa fiche. Sans lien si elle n'est plus dans la résidence. */
export function Author({ resident, note = address(resident) }: { resident: Resident; note?: ReactNode }) {
  const { data } = useResidence();
  const content = (
    <>
      <Avatar resident={resident} />
      <span><span className="author-name">{resident.name}{resident.id === data.me && ' (vous)'}</span>{note && <span className="muted">{note}</span>}</span>
    </>
  );
  return resident.id
    ? <a className="author" {...linkTo(`/classement/${encodeURIComponent(resident.id)}`)}>{content}</a>
    : <p className="author">{content}</p>;
}
