import type { ReactNode } from 'react';

// Bibliothèque de dessins originaux : photos du mur et illustrations des événements.
// Chaque dessin tient dans 240 × 180.

const INK = '#14233f';
const LAMP = '#ffd98a';
const WHITE = '#f3f6fc';
const NIGHT = '#24407a';
const WOOD = '#8a5a44';
const RED = '#d9634a';
const BLUE = '#4f86d9';
const GREEN = '#3f8f73';
const OCHRE = '#e6b04a';

interface Picture { label: string; art: ReactNode }

export const PICTURES: Record<string, Picture> = {
  chat: {
    label: 'Un chat roux endormi sur les marches de l’escalier',
    art: (
      <>
        <path d="M0 0h240v180H0z" fill="#d9a0a6" />
        <path d="M0 180v-28h60v-32h60V88h60V56h60v124z" fill="#7c5563" />
        <path d="M0 152h60v5H0zM60 120h60v5H60zM120 88h60v5h-60zM180 56h60v5h-60z" fill="#f0c9cc" />
        <path d="M20 40L216-88" stroke={INK} strokeWidth="6" transform="translate(0 70)" />
        <g>
          <path d="M66 119q-4-32 28-33 26 0 27 33z" fill="#e08a45" />
          <path d="M118 117q18 2 18-10 0-8-7-7" fill="none" stroke="#e08a45" strokeWidth="8" strokeLinecap="round" />
          <circle cx="72" cy="102" r="14" fill="#e08a45" />
          <path d="M60 94l1-13 10 7zM74 88l9-8 2 13z" fill="#e08a45" />
          <path d="M63 103q3 3 6 0M74 103q3 3 6 0" fill="none" stroke={INK} strokeWidth="1.800" strokeLinecap="round" />
          <path d="M94 87q2 8-1 14M104 89q3 8 1 15M113 96q2 6 1 11" fill="none" stroke="#b96527" strokeWidth="3.500" strokeLinecap="round" />
        </g>
      </>
    ),
  },
  velos: {
    label: 'Un vélo retourné sur l’établi pendant une réparation',
    art: (
      <>
        <path d="M0 0h240v180H0z" fill="#8fb5a4" />
        <path d="M0 142h240v38H0z" fill="#52796a" />
        <path d="M24 26h192v6H24z" fill={WOOD} />
        <path d="M40 32v22M60 32v16M176 32v24M196 32v14" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        <path d="M34 54h12v10H34zM170 56h12v8h-12z" fill={RED} />
        <circle cx="60" cy="54" r="6" fill="none" stroke={INK} strokeWidth="4" />
        <circle cx="196" cy="54" r="8" fill="none" stroke={INK} strokeWidth="4" />
        <g fill="none" stroke={INK} strokeWidth="5">
          <circle cx="74" cy="96" r="29" />
          <circle cx="168" cy="96" r="29" />
        </g>
        <path d="M74 67v58M45 96h58M54 76l40 40M94 76l-40 40M168 67v58M139 96h58M148 76l40 40M188 76l-40 40" stroke={WHITE} strokeWidth="1.500" opacity=".7" />
        <path d="M74 96l28 44h44l22-44M102 140l24-44 20 44M126 96H74" fill="none" stroke={BLUE} strokeWidth="6" strokeLinejoin="round" />
        <path d="M94 146h22M140 140l8 10h14" stroke={INK} strokeWidth="6" strokeLinecap="round" />
        <path d="M196 158h30v12h-30z" fill={RED} />
        <path d="M204 158v-6h14v6" fill="none" stroke={INK} strokeWidth="3" />
        <path d="M14 162l34 6" stroke={WHITE} strokeWidth="6" strokeLinecap="round" />
      </>
    ),
  },
  toit: {
    label: 'Les toits de la ville au coucher du soleil',
    art: (
      <>
        <path d="M0 0h240v180H0z" fill="#e7a48c" />
        <path d="M0 0h240v52H0z" fill="#8c7fa6" />
        <path d="M0 52h240v30H0z" fill="#c78d98" />
        <circle cx="164" cy="96" r="25" fill={LAMP} />
        <path d="M0 180v-66h26V98h30v14h22V92h16v26h34v-14h40v20h26v-18h22v12h24v66z" fill="#6b5f86" />
        <path d="M0 180v-36h40l14-14 14 14h34v-22h30v26h44l16-16 16 16h32v32z" fill={INK} />
        <path d="M108 130h7v8h-7zM119 130h7v8h-7zM20 154h8v9h-8zM160 158h8v9h-8zM208 158h8v9h-8zM84 156h8v9h-8z" fill={LAMP} />
        <path d="M50 24q6-7 12 0 6-7 12 0M86 40q5-6 10 0 5-6 10 0" fill="none" stroke={INK} strokeWidth="2.500" strokeLinecap="round" />
        <path d="M200 144v-30M192 118h16M194 124h12" stroke={INK} strokeWidth="2.500" />
      </>
    ),
  },
  jeux: {
    label: 'Un plateau de jeu vu de dessus, avec des mains autour',
    art: (
      <>
        <path d="M0 0h240v180H0z" fill="#a96a52" />
        <path d="M0 58h240M0 120h240" stroke="#935a45" strokeWidth="3" />
        <g transform="rotate(-6 120 92)">
          <path d="M66 40h108v104H66z" fill={WHITE} />
          <path d="M74 48h92v88H74z" fill="#79a78f" />
          <path d="M74 48h23v22H74zM120 48h23v22h-23zM97 70h23v22H97zM143 70h23v22h-23zM74 92h23v22H74zM120 92h23v22h-23zM97 114h23v22H97zM143 114h23v22h-23z" fill="#d5e4db" />
          <circle cx="108" cy="82" r="8" fill={RED} />
          <circle cx="132" cy="104" r="8" fill={BLUE} />
          <circle cx="155" cy="60" r="8" fill={OCHRE} />
        </g>
        <path d="M-4 128q34-16 54-10 12 5 4 13-14 3-20 12-14 22-38 26z" fill="#8d5a3c" />
        <path d="M-6 142l24-12 14 26-38 22z" fill={BLUE} />
        <path d="M246 30q-30-2-46 10-10 9 0 14 14-2 22 5 12 12 24 14z" fill="#f0c8a0" />
        <path d="M246 24l-22 6-4 32 26 16z" fill={GREEN} />
        <g transform="translate(186 118) rotate(18)">
          <path d="M0 0h24v24H0z" fill={WHITE} />
          <circle cx="7" cy="7" r="2.600" fill={INK} /><circle cx="17" cy="17" r="2.600" fill={INK} /><circle cx="12" cy="12" r="2.600" fill={INK} />
        </g>
        <g transform="translate(26 20) rotate(-14)">
          <path d="M0 0h26v38H0z" fill={WHITE} /><path d="M4 4h18v30H4z" fill={RED} />
          <path d="M16 4h26v38H16z" fill={WHITE} transform="rotate(12 16 4)" /><path d="M20 8h18v30H20z" fill={BLUE} transform="rotate(12 16 4)" />
        </g>
      </>
    ),
  },
  soupe: {
    label: 'Une grande marmite fumante sur la cuisinière',
    art: (
      <>
        <path d="M0 0h240v180H0z" fill="#9dbcc4" />
        <path d="M0 0h240v90H0z" fill="#b8d0d5" />
        <path d="M0 30h240M0 60h240M40 0v30M100 0v30M160 0v30M220 0v30M10 30v30M70 30v30M130 30v30M190 30v30M40 60v30M100 60v30M160 60v30M220 60v30" stroke="#9dbcc4" strokeWidth="2.500" />
        <path d="M0 138h240v42H0z" fill={WHITE} />
        <path d="M0 138h240v6H0z" fill="#b6c3da" />
        <circle cx="70" cy="162" r="8" fill={INK} /><circle cx="110" cy="162" r="8" fill={INK} /><circle cx="150" cy="162" r="8" fill={INK} />
        <path d="M58 82h118v46q0 10-10 10H68q-10 0-10-10z" fill="#3a5a96" />
        <path d="M52 78h130v10H52z" fill={INK} />
        <path d="M40 96h18v10H40zM176 96h18v10h-18z" fill={INK} />
        <path d="M64 78q12-10 26-3 12-9 26-2 14-7 28 1 14-5 24 4z" fill="#e2893f" />
        <path d="M150 76L186 18" stroke={WOOD} strokeWidth="7" strokeLinecap="round" />
        <path d="M88 62q-10-12 0-24t0-22M116 60q-10-12 0-24t0-22M140 58q-8-10 0-20" fill="none" stroke={WHITE} strokeWidth="6" strokeLinecap="round" opacity=".85" />
        <path d="M206 128h22v10h-22z" fill={RED} /><path d="M12 126q14-14 28 0v12H12z" fill={GREEN} />
      </>
    ),
  },
  violoncelle: {
    label: 'Un violoncelle posé contre une chaise, près de la fenêtre',
    art: (
      <>
        <path d="M0 0h240v180H0z" fill="#d1b07c" />
        <path d="M0 146h240v34H0z" fill="#8f6a4a" />
        <path d="M20 20h72v84H20z" fill={WHITE} /><path d="M26 26h28v72H26zM58 26h28v72H58z" fill="#8fb3e6" />
        <path d="M26 98V80q14-10 28 0v18zM58 98V74q14 8 28 0v24z" fill={GREEN} />
        <g transform="rotate(14 150 100)">
          <path d="M146 12h8v70h-8z" fill={INK} />
          <path d="M143 6h14v12h-14z" fill={WOOD} />
          <path d="M150 58q26 0 24 22-1 10-8 14 12 8 12 26 0 28-28 28t-28-28q0-18 12-26-7-4-8-14-2-22 24-22z" fill="#a9522f" />
          <path d="M138 98q4 7 0 14M162 98q-4 7 0 14" fill="none" stroke={INK} strokeWidth="2.500" strokeLinecap="round" />
          <path d="M147 116h6v26h-6zM140 108h20v4h-20z" fill={INK} />
          <path d="M150 148v16" stroke={INK} strokeWidth="3" />
        </g>
        <path d="M186 34L218 156" stroke={WOOD} strokeWidth="4" strokeLinecap="round" />
        <path d="M44 124h46v7H44zM48 131h5v36h-5zM82 131h5v36h-5z" fill={INK} />
        <path d="M50 112h34v12H50z" fill={WHITE} /><path d="M55 116h24v2H55zM55 120h18v1.500H55z" fill={INK} />
      </>
    ),
  },
  course: {
    label: 'Trois coureurs au petit matin le long du parc',
    art: (
      <>
        <path d="M0 0h240v180H0z" fill="#a9c4e4" />
        <path d="M0 74h240v40H0z" fill="#d6dff0" />
        <circle cx="46" cy="66" r="17" fill="#f6d9a0" />
        <path d="M0 116q30-46 62-20 20-44 58-10 30-38 62-4 30-22 58 6v40H0z" fill="#5f9684" />
        <path d="M0 122h240v58H0z" fill="#5d6f92" /><path d="M0 122h240v5H0z" fill={WHITE} />
        {[[62, RED, '#f0c8a0', INK], [122, OCHRE, '#6f452f', INK], [180, GREEN, '#e2b48c', WOOD]].map(([x, shirt, skin, hair]) => (
          <g key={x} transform={`translate(${x} 160)`}>
            <path d="M-2-34l12 14-2 18M-2-34l-9 16-14 4" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M-8-32l3-28q9-6 15 0l-2 28z" fill={String(shirt)} />
            <path d="M6-56l10 10 9-7M-4-56l-9 9 5 9" fill="none" stroke={String(skin)} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="6" cy="-71" r="8.500" fill={String(skin)} />
            <path d="M-3-70q-1-13 10-12 8 1 7 7-7 0-11-2-1 5-6 7z" fill={String(hair)} />
          </g>
        ))}
      </>
    ),
  },
  cinema: {
    label: 'Des spectateurs de dos devant un film projeté sur le mur',
    art: (
      <>
        <path d="M0 0h240v180H0z" fill="#2b3f6e" />
        <path d="M120 176L46 18h148z" fill="#6f8ac2" opacity=".35" />
        <path d="M42 14h156v88H42z" fill={WHITE} />
        <path d="M46 18h148v80H46z" fill="#e3a07f" />
        <path d="M46 98V80l34-26 28 24 24-34 62 44v10z" fill="#7d5a70" />
        <circle cx="160" cy="38" r="9" fill={LAMP} />
        <path d="M0 180v-24q120-20 240 0v24z" fill={INK} />
        {[[38, '#c98a5d'], [84, INK], [128, '#6e4630'], [172, INK], [210, '#b4553d']].map(([x, hair], i) => (
          <g key={x}>
            <circle cx={Number(x)} cy={138 + (i % 2) * 5} r="13" fill={i % 2 ? '#3d5da0' : String(hair)} />
            <path d={`M${Number(x) - 21} 180q0-30 21-30t21 30z`} fill={[RED, GREEN, OCHRE, BLUE, '#8c7fa6'][i]} />
          </g>
        ))}
      </>
    ),
  },
  crepes: {
    label: 'Une crêpe qui saute au-dessus de la poêle',
    art: (
      <>
        <path d="M0 0h240v180H0z" fill="#c9857a" />
        <path d="M0 140h240v40H0z" fill={WHITE} /><path d="M0 140h240v5H0z" fill="#d5b9b5" />
        <path d="M150 118h84v9h-84z" fill={INK} />
        <path d="M48 112h106q-3 24-20 24H68q-17 0-20-24z" fill={INK} />
        <path d="M58 54q42-26 86-4 6 12-10 10-34-10-66 6-16 2-10-12z" fill="#f0c06a" />
        <path d="M74 54q26-12 54-2M84 60q14-5 26-3" fill="none" stroke="#c98f3c" strokeWidth="4" strokeLinecap="round" />
        <path d="M80 98q-6-8 0-16M102 98q-6-8 0-16M124 98q-6-8 0-16" fill="none" stroke={WHITE} strokeWidth="4" strokeLinecap="round" />
        <path d="M18 136q0-10 4-10h28q4 0 4 10l-4 10H22z" fill={BLUE} />
        <path d="M196 60h26v58h-26z" fill="#fbe9c2" /><path d="M200 50h18v10h-18z" fill={RED} /><path d="M200 78h18v20h-18z" fill={OCHRE} />
        <path d="M166 150q26-8 52 0 0 10-26 10t-26-10z" fill="#f0c06a" /><path d="M166 145q26-8 52 0 0 9-26 9t-26-9z" fill="#f5d28e" />
      </>
    ),
  },
  neige: {
    label: 'La cour de la résidence sous la neige, un bonhomme de neige au milieu',
    art: (
      <>
        <path d="M0 0h240v180H0z" fill={NIGHT} />
        <path d="M14 26h84v104H14zM150 14h76v116h-76z" fill="#51689c" />
        <path d="M10 18h92v10H10zM146 6h84v10h-84z" fill={WHITE} />
        <path d="M26 42h14v16H26zM70 42h14v16H70zM48 74h14v16H48zM162 32h14v16h-14zM200 62h14v16h-14zM180 94h14v16h-14z" fill={LAMP} />
        <path d="M48 42h14v16H48zM26 74h14v16H26zM70 74h14v16H70zM182 32h12v16h-12zM200 32h14v16h-14zM162 62h14v16h-14zM182 62h12v16h-12z" fill="#33497f" />
        <path d="M0 132q60-14 120-4t120-4v56H0z" fill={WHITE} />
        <circle cx="122" cy="138" r="23" fill="#dfe8f7" /><circle cx="122" cy="106" r="15" fill="#dfe8f7" />
        <circle cx="117" cy="103" r="2" fill={INK} /><circle cx="127" cy="103" r="2" fill={INK} />
        <path d="M122 107l15 3-15 3z" fill="#e2893f" /><path d="M107 116q15 8 30 0v7q-15 8-30 0z" fill={RED} /><path d="M131 120h8v18h-8z" fill={RED} />
        <path d="M110 92h24v4h-24zM114 78h16v14h-16z" fill={INK} />
        <path d="M100 134L78 118M144 134l22-14" stroke={WOOD} strokeWidth="4" strokeLinecap="round" />
        {[[20, 14], [58, 8], [116, 22], [134, 52], [108, 60], [10, 108], [140, 90], [234, 30], [104, 40], [236, 100], [44, 114]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="2.500" fill={WHITE} />
        ))}
      </>
    ),
  },
  etude: {
    label: 'Une table de révision, cahiers ouverts et tasses vides',
    art: (
      <>
        <path d="M0 0h240v180H0z" fill="#7d9cc0" />
        <path d="M10 14h220v152H10z" fill="#c99b6d" /><path d="M10 14h220v6H10z" fill="#ddb58b" />
        <g transform="rotate(-8 84 90)">
          <path d="M36 50h48v74H36zM86 50h48v74H86z" fill={WHITE} />
          <path d="M42 60h34v3H42zM42 70h28v3H42zM42 80h34v3H42z" fill={INK} />
          <path d="M94 112V64M94 112h34M96 106q10-2 14-22t16-14" fill="none" stroke={BLUE} strokeWidth="3" />
          <path d="M42 94h34v20H42z" fill={LAMP} />
        </g>
        <path d="M158 92h58v52h-58z" fill={INK} /><path d="M162 96h50v32h-50z" fill="#9fc0f0" />
        <path d="M168 104h24v3h-24zM168 111h34v3h-34zM168 118h18v3h-18z" fill={INK} />
        <circle cx="178" cy="52" r="19" fill={WHITE} /><circle cx="178" cy="52" r="13" fill="#6e4630" /><path d="M196 46q13 0 12 8t-13 6" fill="none" stroke={WHITE} strokeWidth="5" />
        <path d="M128 142l28-20" stroke={RED} strokeWidth="6" strokeLinecap="round" />
        <path d="M28 142h34v12H28z" fill={GREEN} />
      </>
    ),
  },
};

const BY_CATEGORY: Record<string, string> = {
  Jeux: 'jeux', Cinéma: 'cinema', Cuisine: 'crepes', Sport: 'course', Entraide: 'etude',
};

export const eventPicture = (category?: string) => BY_CATEGORY[category ?? ''] ?? 'toit';

/** Dessin de la bibliothèque. Sans « described », il est décoratif et reste muet. */
export function Picture({ name, described }: { name: string; described?: boolean }) {
  const picture = PICTURES[name] ?? PICTURES.toit;
  return (
    <svg
      className="picture"
      viewBox="0 0 240 180"
      preserveAspectRatio="xMidYMid slice"
      {...(described ? { role: 'img', 'aria-label': picture.label } : { 'aria-hidden': true })}
      focusable="false"
    >
      {picture.art}
    </svg>
  );
}
