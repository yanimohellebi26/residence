import library from '../data/photos.json';

export interface Credit {
  /** Ce que montre l'image, pour qui ne la voit pas. */
  alt: string;
  width: number;
  height: number;
  title: string;
  author: string;
  license: string;
  licenseUrl?: string;
  source?: string;
  /** Affiche d'événement : on la montre entière, jamais recadrée dans le détail. */
  poster?: boolean;
  /** Cadrage quand l'image est coupée, comme object-position. */
  focus?: string;
}

export const LIBRARY = library as Record<string, Credit>;

/** Affiche ou photo en hauteur : la fiche la montre entière, à côté du texte. */
export const isTall = (name?: string) => {
  const photo = name ? LIBRARY[name] : undefined;
  return !!photo && photo.height > photo.width;
};

const files = import.meta.glob<string>('../assets/photos/*.webp', { eager: true, query: '?url', import: 'default' });
const file = (name: string, width: number) => files[`../assets/photos/${name}-${width}.webp`];

/** Une image de la bibliothèque, en deux tailles. Rien si le nom est inconnu. */
export function Photo({ name, sizes, described, eager }: { name: string; sizes: string; described?: boolean; eager?: boolean }) {
  const photo = LIBRARY[name];
  if (!photo) return null;
  return (
    <img
      src={file(name, 480)}
      srcSet={`${file(name, 480)} 480w, ${file(name, 1200)} 1200w`}
      sizes={sizes}
      width={photo.width}
      height={photo.height}
      alt={described ? photo.alt : ''}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      style={photo.focus ? { objectPosition: photo.focus } : undefined}
    />
  );
}
