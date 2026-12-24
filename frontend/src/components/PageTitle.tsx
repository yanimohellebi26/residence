import { useEffect, useRef, type ReactNode } from 'react';
import { visit } from '../utils/router';

/** Titre de l'écran et ses actions. En changeant d'écran, le lecteur d'écran et le clavier repartent d'ici. */
export function PageTitle({ title, note, children }: { title: string; note?: ReactNode; children?: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    document.title = `${title} - Résidence`;
    if (visit.moved) heading.current?.focus({ preventScroll: true });
    visit.moved = true;
    window.scrollTo?.(0, 0);
  }, [title]);

  return (
    <header className="page-title">
      <div>
        <h1 ref={heading} tabIndex={-1}>{title}</h1>
        {note && <p className="muted">{note}</p>}
      </div>
      {children && <div className="page-actions">{children}</div>}
    </header>
  );
}
