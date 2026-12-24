import { useEffect, useRef, type ReactNode } from 'react';
import { visit } from '../utils/router';
import type { RoomId } from './Building';

interface Props { room: RoomId; title: string; place: string; scene?: ReactNode; children?: ReactNode }

/** Le mur de la pièce : titre, endroit dans l'immeuble, décor et action principale. */
export function RoomHeader({ room, title, place, scene, children }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);

  // En changeant de pièce, le lecteur d'écran et le clavier repartent du titre.
  useEffect(() => {
    document.title = `${title} - Résidence`;
    if (visit.moved) heading.current?.focus({ preventScroll: true });
    visit.moved = true;
    window.scrollTo?.(0, 0);
  }, [title]);

  return (
    <header className="wall" data-room={room}>
      <div className="wall-text">
        <h1 ref={heading} tabIndex={-1}>{title}</h1>
        <p>{place}</p>
        {children && <div className="wall-actions">{children}</div>}
      </div>
      {scene}
    </header>
  );
}
