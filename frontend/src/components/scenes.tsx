import type { ReactNode } from 'react';

// Décors des pièces, dessinés pour ce projet. Le mur vient de la feuille de style :
// un décor ne contient que les meubles, posés sur le sol (y = 150).

const INK = '#14233f';
const LAMP = '#ffd98a';
const WHITE = '#f3f6fc';
const NIGHT = '#24407a';
const WOOD = '#8a5a44';
const RED = '#e4694f';
const BLUE = '#4f86d9';
const GREEN = '#3f8f73';
const OCHRE = '#e6b04a';

function Scene({ children, wide = 320 }: { children: ReactNode; wide?: number }) {
  return (
    <svg className="scene" viewBox={`0 0 ${wide} 150`} preserveAspectRatio="xMaxYMax meet" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

/** Une personne debout, les pieds au point (x, 150). */
function Person({ x, shirt, skin, hair, bun, flip }: { x: number; shirt: string; skin: string; hair: string; bun?: boolean; flip?: boolean }) {
  return (
    <g transform={`translate(${x} 150)${flip ? ' scale(-1 1)' : ''}`}>
      <path d="M-8 0v-34h16V0h-6v-24h-4V0z" fill={INK} />
      <path d="M-11-32v-20q0-11 11-11t11 11v20z" fill={shirt} />
      <path d="M8-52q7 6 11 17" stroke={shirt} strokeWidth="6" strokeLinecap="round" fill="none" />
      <circle cx="19.500" cy="-33" r="3" fill={skin} />
      <path d="M-3-68h6v8h-6z" fill={skin} />
      <circle cx="0" cy="-73" r="8.500" fill={skin} />
      <path d="M-9.500-71q-1-13 9.500-13 9 0 9 8-7 1-11-3-1 6-7.500 8z" fill={hair} />
      {bun && <circle cx="-6" cy="-85" r="4.500" fill={hair} />}
    </g>
  );
}

function Window({ x, y, w = 46, h = 56 }: { x: number; y: number; w?: number; h?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M-4-4h${w + 8}v${h + 8}h-${w + 8}z`} fill={WHITE} />
      <path d={`M0 0h${w}v${h}h-${w}z`} fill={NIGHT} />
      <circle cx={w * 0.72} cy={h * 0.27} r="6" fill={LAMP} />
      <path d={`M0 ${h}v-14h10v-8h12v12h${w - 34}v-6h12v16z`} fill={INK} />
      <path d={`M${w / 2 - 1.500} 0h3v${h}h-3z`} fill={WHITE} />
      <path d={`M-8 ${h + 4}h${w + 16}v5h-${w + 16}z`} fill={WHITE} />
    </g>
  );
}

function Plant({ x, tall = 1 }: { x: number; tall?: number }) {
  return (
    <g transform={`translate(${x} 150)`}>
      <g transform={`translate(0 -18) scale(1 ${tall})`} fill={GREEN}>
        <path d="M0 0q-22-8-22-30 18 4 22 30z" />
        <path d="M0 0q22-8 22-30-18 4-22 30z" />
        <path d="M0 0q-9-22 0-46 9 24 0 46z" />
      </g>
      <path d="M-11-20h22l-3 20H-8z" fill={RED} />
    </g>
  );
}

export function BedroomScene() {
  return (
    <Scene>
      <Window x={134} y={26} />
      {/* étagère */}
      <path d="M28 62h70v4H28z" fill={WOOD} />
      <path d="M34 40h7v22h-7zM42 36h6v26h-6zM60 44h8v18h-8z" fill={BLUE} />
      <path d="M49 42h9v20h-9zM69 38h6v24h-6z" fill={RED} />
      <circle cx="87" cy="55" r="7" fill={WHITE} />
      {/* bureau, lampe et ordinateur */}
      <path d="M24 104h92v5H24zM30 109h4v41h-4zM106 109h4v41h-4z" fill={WOOD} />
      <path d="M58 82h32v20H58zM52 101h44v3H52z" fill={INK} />
      <path d="M61 85h26v14H61z" fill="#9fc0f0" />
      <path d="M34 104v-3h12v3zM39 102V80l10-8" stroke={INK} strokeWidth="2.500" fill="none" />
      <path d="M45 66l14 8-8 8z" fill={LAMP} />
      {/* chaise */}
      <path d="M76 122h22v4H76zM78 126h3v24h-3zM93 126h3v24h-3zM95 98h3v26h-3z" fill={INK} />
      {/* guitare */}
      <g transform="rotate(12 202 120)">
        <path d="M200 62h5v50h-5z" fill={INK} />
        <circle cx="202.500" cy="114" r="11" fill={OCHRE} />
        <circle cx="202.500" cy="131" r="15" fill={OCHRE} />
        <circle cx="202.500" cy="120" r="5" fill={INK} />
      </g>
      {/* lit */}
      <path d="M222 94h6v56h-6zM304 112h6v38h-6z" fill={WOOD} />
      <path d="M228 124h78v14h-78z" fill={WHITE} />
      <path d="M230 112h26q4 0 4 6v6h-30z" fill={WHITE} />
      <path d="M252 118h54v24h-54z" fill={BLUE} />
      <path d="M252 118h54v6h-54z" fill="#86aeea" />
      <path d="M246 30h44v44h-44z" fill={WHITE} />
      <path d="M250 34h36v36h-36z" fill={RED} />
      <circle cx="268" cy="52" r="10" fill={LAMP} />
    </Scene>
  );
}

const LandingDoor = ({ x, n, open }: { x: number; n: string; open?: boolean }) => (
  <g transform={`translate(${x} 0)`}>
    <path d="M-4 52h50v98H-4z" fill={WHITE} />
    <path d="M0 56h42v94H0z" fill={open ? LAMP : BLUE} />
    {open && <path d="M0 56l16 7v94l-16-7z" fill={BLUE} />}
    {!open && <circle cx="35" cy="106" r="2.500" fill={LAMP} />}
    {!open && <text x="21" y="82" textAnchor="middle" fontSize="17" fontWeight="800" fill={INK}>{n}</text>}
    <path d="M-2 147h46v3H-2z" fill={INK} />
  </g>
);

export function LandingScene() {
  return (
    <Scene>
      <LandingDoor x={20} n="21" />
      <LandingDoor x={128} n="22" open />
      <LandingDoor x={252} n="25" />
      <path d="M100 64h10v14h-10z" fill={LAMP} />
      <path d="M226 64h10v14h-10z" fill={LAMP} />
      <Person x={156} shirt={RED} skin="#8d5a3c" hair={INK} />
      <Person x={208} shirt={GREEN} skin="#f0c8a0" hair={WOOD} bun flip />
      <path d="M84 138h26v12H84z" fill={WOOD} />
      <path d="M88 130h16v8H88z" fill={WHITE} />
    </Scene>
  );
}

export function LoungeScene() {
  return (
    <Scene>
      {/* guirlande */}
      <path d="M0 18q40 22 80 4t80 4 80-2 80 0" fill="none" stroke={INK} strokeWidth="1.500" />
      {[14, 40, 66, 96, 124, 150, 182, 210, 238, 270, 298].map((x, i) => (
        <circle key={x} cx={x} cy={[26, 31, 27, 23, 30, 30, 26, 29, 28, 24, 28][i]} r="3.500" fill={LAMP} />
      ))}
      {/* lampadaire */}
      <path d="M36 74h3v72h-3zM26 146h23v4H26z" fill={INK} />
      <path d="M25 74l6-22h13l6 22z" fill={LAMP} />
      {/* deux voisins dans le canapé */}
      <path d="M72 88q0-10 10-10h104q10 0 10 10v34H72z" fill={BLUE} />
      <g>
        <circle cx="110" cy="70" r="9" fill="#f0c8a0" />
        <path d="M100 70q0-13 11-12 9 0 9 8-10 0-13-2-2 5-7 6z" fill={INK} />
        <path d="M97 116V96q0-13 13-13t13 13v20z" fill={OCHRE} />
        <circle cx="160" cy="68" r="9" fill="#6f452f" />
        <path d="M150 67q-1-13 10-12 11 0 10 12-4-6-10-6t-10 6z" fill={INK} />
        <path d="M147 116V94q0-13 13-13t13 13v22z" fill={GREEN} />
      </g>
      <path d="M64 100q0-7 7-7t7 7v18h112v-18q0-7 7-7t7 7v42H64z" fill="#3a6cba" />
      <path d="M70 142h6v8h-6zM192 142h6v8h-6z" fill={INK} />
      {/* table basse et jeu */}
      <path d="M96 124h80v5H96zM104 129h4v21h-4zM164 129h4v21h-4z" fill={WOOD} />
      <path d="M116 120h38v4h-38z" fill={WHITE} />
      <path d="M121 114h5v6h-5zM134 112h5v8h-5zM145 115h5v5h-5z" fill={RED} />
      {/* écran */}
      <path d="M228 46h76v50h-76z" fill={INK} />
      <path d="M231 49h70v44h-70z" fill={WHITE} />
      <path d="M231 93l22-24 14 14 12-10 22 20z" fill={BLUE} />
      <circle cx="282" cy="62" r="6" fill={OCHRE} />
      <Plant x={222} />
      <path d="M250 128h50v22h-50z" fill={WOOD} />
      <path d="M254 133h42v3h-42zM254 141h42v3h-42z" fill={INK} opacity=".35" />
    </Scene>
  );
}

export function HallScene() {
  return (
    <Scene>
      {/* vitrine des annonces */}
      <path d="M22 34h104v66H22z" fill={INK} />
      <path d="M26 38h96v58H26z" fill="#c9d8ee" />
      <path d="M31 43h26v32H31z" fill={WHITE} />
      <path d="M62 43h22v20H62z" fill={LAMP} />
      <path d="M62 67h22v24H62z" fill={WHITE} />
      <path d="M89 43h28v26H89z" fill="#f2b7a8" />
      <path d="M89 73h28v18H89z" fill={WHITE} />
      <path d="M35 49h18v2H35zM35 54h14v2H35zM35 59h18v2H35zM66 49h14v2H66zM66 73h14v2H66zM66 78h10v2H66zM93 50h20v2H93zM93 55h14v2H93zM93 79h20v2H93z" fill={INK} />
      {/* vélo */}
      <g fill="none" stroke={INK} strokeWidth="3">
        <circle cx="50" cy="133" r="15" />
        <circle cx="98" cy="133" r="15" />
      </g>
      <path d="M50 133l14-24h26l8 24M64 109l12 24 14-24M76 133H50M60 104h10M88 109l-3-9h9" fill="none" stroke={RED} strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round" />
      {/* porte vitrée */}
      <path d="M160 26h96v124h-96z" fill={WHITE} />
      <path d="M165 31h41v119h-41zM210 31h41v119h-41z" fill={NIGHT} />
      <path d="M165 150v-34h12v-14h16v22h13v26zM210 150v-26h14v-16h13v24h14v18z" fill={INK} />
      <circle cx="236" cy="52" r="8" fill={LAMP} />
      <path d="M200 84h3v22h-3zM213 84h3v22h-3z" fill={OCHRE} />
      {/* interphone */}
      <path d="M268 78h18v30h-18z" fill={INK} />
      <path d="M272 83h10v2h-10zM272 88h10v2h-10z" fill={WHITE} />
      <circle cx="277" cy="99" r="3" fill={LAMP} />
      <Plant x={302} tall={1.300} />
    </Scene>
  );
}

export function MailboxScene() {
  const boxes = Array.from({ length: 12 }, (_, i) => ({ x: 12 + (i % 4) * 38, y: 24 + Math.floor(i / 4) * 34, letter: [1, 4, 6, 11].includes(i) }));
  return (
    <Scene wide={176}>
      <path d="M6 18h164v112H6z" fill={INK} />
      {boxes.map(({ x, y, letter }) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <path d="M0 0h34v30H0z" fill="#7f95b8" />
          {letter && <path d="M8-1h19v11H8z" fill={WHITE} />}
          <path d="M5 6h24v4H5z" fill={INK} />
          <path d="M5 16h15v6H5z" fill={WHITE} />
          <circle cx="27" cy="19" r="2" fill={LAMP} />
        </g>
      ))}
      <path d="M20 130h6v20h-6zM150 130h6v20h-6z" fill={INK} />
    </Scene>
  );
}

const Washer = ({ x, on }: { x: number; on?: boolean }) => (
  <g transform={`translate(${x} 150)`}>
    <path d="M0-66h54V0H0z" fill={WHITE} />
    <path d="M0-66h54v14H0z" fill="#c9d8ee" />
    <circle cx="44" cy="-59" r="3" fill={on ? RED : INK} />
    <path d="M6-61h20v4H6z" fill={INK} />
    <circle cx="27" cy="-27" r="19" fill={INK} />
    <circle cx="27" cy="-27" r="14" fill={on ? BLUE : '#8fa6c9'} />
    {on && <path className="drum" d="M17-31q6-8 12-2t9 0q-1 12-11 13-9 0-10-11z" fill={OCHRE} />}
  </g>
);

export function LaundryScene() {
  return (
    <Scene>
      <path d="M14 34q70 16 126 2" fill="none" stroke={INK} strokeWidth="1.500" />
      <path d="M30 38h22l7 7-6 6-3-3v24H32V48l-3 3-6-6z" fill={RED} />
      <path d="M76 41h11v16l9 9-6 6-14-12z" fill={OCHRE} />
      <path d="M104 40h26v30h-10V52h-6v18h-10z" fill={BLUE} />
      <Washer x={126} on />
      <Washer x={186} />
      <Washer x={246} on />
      <path d="M52 122h50l-6 28H58z" fill={WOOD} />
      <path d="M56 122q4-14 16-9 8-10 18 0 8 0 8 9z" fill={WHITE} />
      <path d="M306 60h10v90h-10z" fill="#8fa6c9" />
    </Scene>
  );
}

/** Une volée de dix marches, pleine sous les nez de marche. */
const FLIGHT = `M0 0${'v-15h12'.repeat(10)}v26L0 26z`;

/** Cage d'escalier : quatre volées, une par étage, avec un cadre au-dessus de chacune. */
export function StairScene() {
  return (
    <svg className="scene stairs" viewBox="0 0 120 600" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      {[BLUE, GREEN, OCHRE, RED].map((color, i) => (
        <g key={color} transform={`translate(${i % 2 ? 120 : 0} ${600 - i * 150})${i % 2 ? ' scale(-1 1)' : ''}`}>
          <path d={FLIGHT} fill="#7c5563" />
          <path d="M6-46L114-181M6-46v38M60-113v38" stroke={INK} strokeWidth="2.500" fill="none" />
          <path d="M14-124h32v34H14z" fill={WHITE} />
          <path d="M18-120h24v26H18z" fill={color} />
        </g>
      ))}
    </svg>
  );
}

/** La même cage vue de près, pour l'en-tête des photos. */
export function StairwellScene() {
  return (
    <Scene>
      <path d="M40 150v-18h40v-18h40v-18h40V78h40V60h40V42h40V24h40v126z" fill="#7c5563" />
      <path d="M40 132h40v4H40zM80 114h40v4H80zM120 96h40v4h-40zM160 78h40v4h-40zM200 60h40v4h-40zM240 42h40v4h-40zM280 24h40v4h-40z" fill="#f0c9cc" />
      <path d="M50 88L320-34M50 88v46M130 52v46M210 16v46M290-20v46" stroke={INK} strokeWidth="4" fill="none" />
      <path d="M10 34h52v40H10z" fill={WHITE} />
      <path d="M15 39h42v30H15z" fill={BLUE} />
      <path d="M15 69l13-16 10 9 7-6 12 13z" fill={INK} />
      <path d="M128 6h34v28h-34z" fill={WHITE} />
      <path d="M133 11h24v18h-24z" fill={OCHRE} />
      <g transform="translate(0 -36)"><Person x={100} shirt={BLUE} skin="#e2b48c" hair={INK} /></g>
    </Scene>
  );
}
