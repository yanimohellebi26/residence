import { ArrowLeft } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { linkTo } from '../utils/router';

const PHONE = '(max-width: 63.99rem)';

/**
 * Une liste et la fiche choisie, côte à côte sur ordinateur, l'une après l'autre sur téléphone.
 * `open` identifie la fiche demandée par l'adresse ; vide, le téléphone montre la liste.
 */
export function Split({ list, detail, open }: { list: ReactNode; detail: ReactNode; open: string }) {
  const pane = useRef<HTMLDivElement>(null);
  const listScroll = useRef(0);
  const shown = useRef('');
  // Position de la liste juste avant le clic, tant qu'elle est encore affichée.
  const lastScroll = window.scrollY;

  useEffect(() => {
    if (shown.current === open) return;
    const first = !shown.current;
    shown.current = open;
    if (!window.matchMedia?.(PHONE).matches) return;
    if (!open) window.scrollTo(0, listScroll.current);
    else {
      // La fiche remplace la liste : on repart de son titre, sans perdre l'endroit où l'on était.
      if (first) listScroll.current = lastScroll;
      window.scrollTo(0, 0);
      pane.current?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <div className="split" data-open={open ? true : undefined}>
      <div className="split-list">{list}</div>
      <div className="split-detail" ref={pane}>{detail}</div>
    </div>
  );
}

export function Back({ to, children }: { to: string; children: ReactNode }) {
  return <a className="back" {...linkTo(to)}><ArrowLeft aria-hidden="true" /> {children}</a>;
}

/** Une adresse qui ne mène à rien, par exemple un contenu créé dans un autre onglet. */
export function Missing({ title, to, back }: { title: string; to: string; back: string }) {
  return (
    <div className="missing">
      <h2 tabIndex={-1}>{title}</h2>
      <p>Le lien est peut-être incomplet, ou le contenu a été créé dans un autre onglet.</p>
      <p><a className="button" {...linkTo(to)}>{back}</a></p>
    </div>
  );
}
