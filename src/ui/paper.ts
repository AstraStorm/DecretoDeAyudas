// Aspecto de los papeles y retratos. Sin imágenes externas: todo CSS y SVG.
import type { Applicant, DocDef, Look } from '../engine/types';

export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** Texto de artículo: **así** se marca lo importante (se muestra en negrita). */
export const rich = (s: string) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
/** El mismo texto sin marcas (para títulos, auditoría…). */
export const plain = (s: string) => s.replace(/\*\*/g, '');

/** Pequeño desorden determinista por documento (giro, desalineado, tinta). */
function jitter(id: string, k: number): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= k * 374761393;
  return ((h >>> 0) % 1000) / 1000;
}

const val = (d: DocDef, key: string) => d.lines.find(([k]) => k.toLowerCase().startsWith(key.toLowerCase()))?.[1] ?? '';

/** Qué tipo de dato es cada etiqueta (para el modo inspección). */
const FIELD_KIND: Record<string, string> = {
  Persona: 'name', Titular: 'name', 'Demandado/a': 'name', 'Destinatario/a': 'name', 'Progenitor/a': 'name', 'DNI/NIE': 'num', Pensionista: 'name',
};

/** Envuelve un valor como campo inspeccionable. */
export const fld = (kind: string, value: string, html: string, extra = '') => {
  const tag = extra.includes('data-block') ? 'div' : 'span';
  return `<${tag} class="fld" data-k="${kind}" data-v="${esc(value)}" ${extra}>${html}</${tag}>`;
};

/** Clave de una cara (para comparar la foto del documento con la persona). */
export const lookKey = (l: Look) => [l.skin, l.hair, l.hairStyle, l.beard ?? '', l.glasses ?? '', l.face ?? ''].join('|');

const isoOf = (dmy: string) => dmy.split('/').reverse().join('-');

/** Filas etiqueta/valor con un poco de desalineado y tinta gastada. */
function rows(d: DocDef, skip: string[] = []): string {
  return d.lines
    .filter(([k]) => !skip.includes(k))
    .map(([k, v], i) => {
      const off = Math.round((jitter(d.id, i + 7) - 0.5) * 10);
      const ink = 0.72 + jitter(d.id, i + 20) * 0.28;
      return k
        ? `<div class="p-row" style="margin-left:${off}px"><span class="p-k">${esc(k)}</span><span class="p-v" style="opacity:${ink.toFixed(2)}">${FIELD_KIND[k] ? fld(FIELD_KIND[k], v, esc(v)) : esc(v)}</span></div>`
        : `<p class="p-txt" style="margin-left:${off}px;opacity:${ink.toFixed(2)}">${esc(v)}</p>`;
    })
    .join('');
}

const foot = (d: DocDef) => (d.footer ? `<div class="p-foot">${esc(d.footer)}</div>` : '');

/** Mini retrato para documentos de identidad. */
function photo(owner?: Applicant, look?: Look): string {
  const who = look && owner ? { ...owner, look } : owner;
  return `<div class="id-photo">${who ? portraitSVG(who) : ''}</div>`;
}

/** Fondo de seguridad de las tarjetas: ondas finas (guilloche). */
function guilloche(color: string, seed: string): string {
  const k = 2 + Math.floor(jitter(seed, 31) * 3);
  const paths = Array.from({ length: 14 }, (_, i) => {
    const y = 6 + i * 9;
    let d = `M0 ${y}`;
    for (let x = 0; x <= 340; x += 10) d += ` L${x} ${(y + Math.sin((x / 340) * Math.PI * k * 2 + i * 0.6) * 5).toFixed(1)}`;
    return `<path d="${d}"/>`;
  }).join('');
  return `<svg class="guilloche" viewBox="0 0 340 130" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="${color}" stroke-width="0.6" opacity="0.55">${paths}</g><circle cx="250" cy="70" r="46" fill="none" stroke="${color}" stroke-width="0.6" opacity="0.4"/><circle cx="250" cy="70" r="36" fill="none" stroke="${color}" stroke-width="0.6" opacity="0.35"/></svg>`;
}

/** Firma garabateada a partir de un nombre. */
const signature = (name: string) => `<span class="idsig">${esc(name.split(' ')[0])} ${esc((name.split(' ')[1] ?? '').slice(0, 1))}.</span>`;

const SHIELD = `<svg viewBox="0 0 40 48" class="shield" aria-hidden="true"><path d="M4 4h32v20c0 12-8 18-16 22C12 42 4 36 4 24Z" fill="#c9b37a" stroke="#6b5a2a" stroke-width="2"/><path d="M4 18h32M20 4v42" stroke="#6b5a2a" stroke-width="1.5"/><circle cx="20" cy="4" r="4" fill="#b3261e"/></svg>`;
const BARCODE = (seed: string) => `<div class="barcode">${Array.from({ length: 34 }, (_, i) => `<i style="width:${1 + Math.floor(jitter(seed, i + 40) * 3)}px"></i>`).join('')}</div>`;

/** Figura de cuerpo entero para la cola del pasillo (de espaldas a la luz, pequeña). */
const QF_IDLES = ['watch', 'look', 'tap', 'scratch', 'sway', 'arms', 'look', 'tap'];

/** Figura de la cola: cuerpo entero con cara, ropa, piernas y brazos que se mueven por separado. */
export function queueFigureSVG(L: Look, seed: string): string {
  const j = (k: number) => jitter(seed, k);
  const legs = ['#2c3442', '#4a3f35', '#3b4a5e', '#55504a', '#22262c'][Math.floor(j(9) * 5)];
  const shoe = j(15) > 0.6 ? '#f2f2ea' : j(15) > 0.3 ? '#2a1d14' : '#111';
  const dark = 'rgba(0,0,0,0.18)';
  const hair = {
    bald: `<path d="M12 9 Q20 5 28 9" stroke="${L.hair}" stroke-width="2" fill="none"/>`,
    long: `<path d="M10 14 Q10 2 20 2 Q30 2 30 14 L32 30 Q26 24 26 14 L14 14 Q14 24 8 30Z" fill="${L.hair}"/>`,
    bun: `<circle cx="20" cy="2" r="4" fill="${L.hair}"/><path d="M11 12 Q11 3 20 3 Q29 3 29 12Z" fill="${L.hair}"/>`,
    curly: `<g fill="${L.hair}"><circle cx="12.5" cy="8" r="4.6"/><circle cx="20" cy="4" r="5.2"/><circle cx="27.5" cy="8" r="4.6"/><circle cx="16" cy="5" r="4"/><circle cx="24" cy="5" r="4"/></g>`,
    perm: `<g fill="${L.hair}"><circle cx="12" cy="9" r="4.5"/><circle cx="17" cy="4" r="4.5"/><circle cx="23" cy="4" r="4.5"/><circle cx="28" cy="9" r="4.5"/></g>`,
    wrap: `<path d="M9.5 15 Q9 1 20 1 Q31 1 30.5 15 Q30 22 26 25 L26 12 L14 12 L14 25 Q10 22 9.5 15Z" fill="${L.accent ?? '#d8a21f'}"/>`,
    quiff: `<path d="M11 12 Q9 2 20 0 Q31 1 29 12Z" fill="${L.hair}"/>`,
    ponytail: `<path d="M28 8 Q37 14 31 26" stroke="${L.hair}" stroke-width="4" fill="none" stroke-linecap="round" class="qf-tail"/><path d="M11 12 Q11 3 20 3 Q29 3 29 12Z" fill="${L.hair}"/>`,
    short: `<path d="M11 12 Q11 3 20 3 Q29 3 29 12Z" fill="${L.hair}"/>`,
    slick: `<path d="M11 12 Q11 2 21 2 Q29 3 29 12Z" fill="${L.hair}"/><path d="M14 6 Q20 3 27 6" stroke="rgba(255,255,255,0.5)" stroke-width="1" fill="none"/>`,
    dreads: `<path d="M11 12 Q11 3 20 3 Q29 3 29 12Z" fill="${L.hair}"/><path d="M11 10 L9 30 M14 11 L13 32 M27 11 L28 32 M29 10 L31 29" stroke="${L.hair}" stroke-width="2.6" stroke-linecap="round"/>`,
  }[L.hairStyle];
  // la melena larga cae por detrás de la cara
  const hairBack = L.hairStyle === 'long' ? `<path d="M10 14 Q8 26 9 30 L31 30 Q32 26 30 14Z" fill="${L.hair}"/>` : '';
  const brow = L.browColor ?? L.hair;
  const bw = L.brows === 'worried' ? ['M14 8.6 L18 7.6', 'M22 7.6 L26 8.6'] : L.brows === 'smug' ? ['M14 7.6 L18 8.2', 'M22 8.2 L26 7.2'] : ['M14 8 L18 8', 'M22 8 L26 8'];
  const mouth = L.brows === 'worried' || L.tired ? 'M17.5 17.6 Q20 16.4 22.5 17.6' : j(16) > 0.5 ? 'M17.5 16.6 Q20 18.6 22.5 16.6' : 'M18 17 L22 17';
  const blush = L.sunburn ? 0.6 : 0.18;
  const beard = L.beard === 'full'
    ? `<path d="M11.4 14 Q12 23.5 20 23.6 Q28 23.5 28.6 14 Q27 18.8 24 18.6 Q20 17.4 16 18.6 Q13 18.8 11.4 14Z" fill="${L.hair}"/><path d="M17.6 17.4 Q20 18.6 22.4 17.4" stroke="#6b2c22" stroke-width="0.9" fill="none"/>`
    : L.beard === 'stubble' ? '<path d="M12 15 Q13 23 20 23.2 Q27 23 28 15 Q24 19.6 20 19.4 Q16 19.6 12 15Z" fill="rgba(40,30,25,0.22)"/>'
      : L.beard === 'mustache' ? `<path d="M16.6 15.6 Q20 14.2 23.4 15.6 Q22 16.6 20 16 Q18 16.6 16.6 15.6Z" fill="${L.hair}"/>` : '';
  const specs = L.glasses === 'sun'
    ? '<g fill="#111"><rect x="13" y="9.4" width="6" height="3.6" rx="1.4"/><rect x="21" y="9.4" width="6" height="3.6" rx="1.4"/></g><path d="M19 10.4 L21 10.4" stroke="#111" stroke-width="0.8"/>'
    : L.glasses ? `<g fill="none" stroke="#222" stroke-width="0.8">${L.glasses === 'round' ? '<circle cx="16" cy="11" r="2.6"/><circle cx="24" cy="11" r="2.6"/>' : '<rect x="13.2" y="9" width="5.6" height="4" rx="0.8"/><rect x="21.2" y="9" width="5.6" height="4" rx="0.8"/>'}<path d="M18.6 10.6 L21.4 10.6"/></g>` : '';
  const face = `
      <g class="qf-eyes"><ellipse cx="16" cy="11" rx="1.15" ry="1.35" fill="#1b1b1b"/><ellipse cx="24" cy="11" rx="1.15" ry="1.35" fill="#1b1b1b"/><circle cx="16.4" cy="10.5" r="0.4" fill="#fff"/><circle cx="24.4" cy="10.5" r="0.4" fill="#fff"/></g>
      <path d="${bw[0]} ${bw[1]}" stroke="${brow}" stroke-width="1.1" stroke-linecap="round" fill="none"/>
      <path d="M20 12 Q21.4 14.6 19.6 14.8" stroke="rgba(0,0,0,0.28)" stroke-width="0.8" fill="none" stroke-linecap="round"/>
      ${L.tired || L.age === 2 ? '<path d="M14.6 12.9 Q16 13.6 17.4 12.9 M22.6 12.9 Q24 13.6 25.4 12.9" stroke="rgba(0,0,0,0.22)" stroke-width="0.6" fill="none"/>' : ''}
      <path d="${mouth}" stroke="#6b2c22" stroke-width="1" stroke-linecap="round" fill="none" class="qf-mouth"/>
      <circle cx="13.6" cy="14.6" r="1.6" fill="#e0756a" opacity="${blush}"/><circle cx="26.4" cy="14.6" r="1.6" fill="#e0756a" opacity="${blush}"/>
      ${L.freckles ? '<g fill="#a0603a" opacity="0.6"><circle cx="14" cy="13.4" r="0.35"/><circle cx="15.4" cy="14.2" r="0.35"/><circle cx="25" cy="13.6" r="0.35"/><circle cx="26.2" cy="14.4" r="0.35"/></g>' : ''}
      ${L.mole ? '<circle cx="24.6" cy="16.4" r="0.5" fill="#3a2418"/>' : ''}
      ${beard}${specs}`;
  const ring = L.hoops ? 1.8 : 0.8;
  const ears = `<ellipse cx="11" cy="13" rx="1.6" ry="2.4" fill="${L.skin}"/><ellipse cx="29" cy="13" rx="1.6" ry="2.4" fill="${L.skin}"/>${L.earrings || L.hoops ? `<circle cx="11" cy="16.6" r="${ring}" fill="none" stroke="#d8b23a" stroke-width="0.7"/><circle cx="29" cy="16.6" r="${ring}" fill="none" stroke="#d8b23a" stroke-width="0.7"/>` : ''}`;
  const hat = L.beanie ? `<path d="M10.5 11 Q10 0 20 0 Q30 0 29.5 11Z" fill="${L.accent ?? '#7a2f2f'}"/><rect x="10" y="8.6" width="20" height="3" rx="1.2" fill="${L.accent ?? '#7a2f2f'}" stroke="rgba(0,0,0,0.2)"/>`
    : L.accessory === 'cap' ? `<path d="M11 9 Q11 1 20 1 Q29 1 29 9Z" fill="${L.accent ?? '#2f5d7a'}"/><path d="M20 8 Q30 7 34 9.6 L20 10Z" fill="${L.accent ?? '#2f5d7a'}" stroke="rgba(0,0,0,0.25)" stroke-width="0.5"/>`
      : L.accessory === 'headphones' ? '<path d="M10 13 Q10 0 20 0 Q30 0 30 13" stroke="#222" stroke-width="1.8" fill="none"/><rect x="8" y="10" width="4" height="7" rx="2" fill="#222"/><rect x="28" y="10" width="4" height="7" rx="2" fill="#222"/>' : '';
  // ropa: cuerpo con luz a un lado y sombra al otro, y el detalle de cada prenda
  const o = L.outfit;
  const torso = `<path d="M8 56 Q7 30 20 26 Q33 30 32 56Z" fill="${L.shirt}"/><path d="M8 56 Q7 30 14 28 Q12 42 13 56Z" fill="rgba(255,255,255,0.08)"/><path d="M32 56 Q33 32 27 28 Q29 42 28 56Z" fill="${dark}"/>`;
  const buttons = '<g fill="rgba(0,0,0,0.3)"><circle cx="20" cy="38" r="0.6"/><circle cx="20" cy="44" r="0.6"/><circle cx="20" cy="50" r="0.6"/></g>';
  const detail = o === 'tie' ? '<path d="M16 27 L20 31 L24 27" stroke="#f4f1e6" stroke-width="2" fill="none"/><path d="M19 30 L21 30 L22 44 L20 47 L18 44Z" fill="#8b1e1e"/>'
    : o === 'collar' || o === 'polo' || o === 'pijo' ? `<path d="M15 27 L20 32 L18 34 Z M25 27 L20 32 L22 34Z" fill="${o === 'pijo' ? '#f4f1e6' : 'rgba(255,255,255,0.35)'}"/>${o !== 'polo' ? buttons : ''}`
      : o === 'hoodie' ? '<path d="M13 28 Q20 36 27 28" stroke="rgba(0,0,0,0.3)" stroke-width="2.4" fill="none"/><path d="M18 33 L18 40 M22 33 L22 40" stroke="#f4f1e6" stroke-width="0.7"/><path d="M13 46 L27 46 L26 53 L14 53Z" fill="rgba(0,0,0,0.12)"/>'
        : o === 'vest' ? '<path d="M11 28 L18 28 L17 56 L10 56Z M29 28 L22 28 L23 56 L30 56Z" fill="#c9e12a"/><path d="M10 44 L17 44 M23 44 L30 44" stroke="#eee" stroke-width="1.6"/>'
          : o === 'apron' ? '<path d="M14 34 L26 34 L27 56 L13 56Z" fill="#f4f1e6" opacity="0.92"/><path d="M14 34 L11 27 M26 34 L29 27" stroke="#f4f1e6" stroke-width="1"/>'
            : o === 'cardigan' ? '<path d="M20 30 L20 56" stroke="rgba(0,0,0,0.3)" stroke-width="1"/><g fill="#d9c27a"><circle cx="21.4" cy="36" r="0.7"/><circle cx="21.4" cy="42" r="0.7"/><circle cx="21.4" cy="48" r="0.7"/></g>'
              : o === 'scrubs' ? '<path d="M15 27 L20 33 L25 27" stroke="rgba(0,0,0,0.25)" stroke-width="1" fill="none"/><rect x="23" y="36" width="5" height="4" fill="rgba(0,0,0,0.12)"/>'
                : o === 'chandal' ? '<path d="M20 28 L20 56" stroke="#ddd" stroke-width="0.8"/><path d="M9 34 L9 54 M31 34 L31 54" stroke="#f4f1e6" stroke-width="1.2"/>'
                  : o === 'patches' ? '<rect x="12" y="40" width="5" height="5" fill="rgba(0,0,0,0.18)" transform="rotate(-8 14 42)"/><rect x="23" y="34" width="4" height="4" fill="rgba(255,255,255,0.18)"/>'
                    : '<path d="M16 27.4 Q20 30 24 27.4" stroke="rgba(0,0,0,0.25)" stroke-width="0.9" fill="none"/>';
  const neckwear = L.accessory === 'pearls' ? '<path d="M15 28 Q20 33 25 28" stroke="#f4f1e6" stroke-width="1.6" stroke-dasharray="0.1 2" stroke-linecap="round" fill="none"/>'
    : L.accessory === 'chain' ? '<path d="M15 28 Q20 34 25 28" stroke="#d8b23a" stroke-width="0.8" fill="none"/>'
      : L.accessory === 'pin' ? '<circle cx="25" cy="34" r="1.2" fill="#c8102e" stroke="#ffc400" stroke-width="0.5"/>' : '';
  const holdsPhone = L.accessory === 'phone';
  const v = j(13);
  const folder = v > 0.46 && v <= 0.56 ? '<rect x="1" y="44" width="9" height="12" rx="1" fill="#e9d89a" stroke="rgba(0,0,0,0.3)" stroke-width="0.6" transform="rotate(-6 5 50)"/>' : '';
  const prop = L.age === 2 || v > 0.86 ? '<g class="qf-cane"><path d="M35 52 L37 89" stroke="#6a4a2a" stroke-width="2.2" stroke-linecap="round"/><path d="M33 52 Q35 49 37 52" stroke="#6a4a2a" stroke-width="2.2" fill="none"/></g>'
    : v > 0.66 ? `<path d="M2 52 L2 66 L12 66 L12 52Z" fill="${j(14) > 0.5 ? '#e8e0cc' : '#b3261e'}" stroke="rgba(0,0,0,0.3)"/><path d="M4 52 Q7 45 10 52" stroke="rgba(0,0,0,0.4)" fill="none"/>`
      : v > 0.56 ? '<g class="qf-case"><rect x="31" y="62" width="9" height="22" rx="2" fill="#2f5d7a"/><path d="M35.5 62 L35.5 52" stroke="#555" stroke-width="1.2"/><circle cx="33" cy="85" r="1.4" fill="#111"/><circle cx="38" cy="85" r="1.4" fill="#111"/></g>' : '';
  const hand = holdsPhone
    ? '<g class="qf-phone"><rect x="30.4" y="48" width="4.4" height="8" rx="0.9" fill="#111"/><rect x="31" y="49" width="3.2" height="5.6" fill="#7fb3d5" opacity="0.8"/></g>'
    : '<rect x="30.6" y="47" width="3.8" height="2" rx="0.6" fill="#d8b23a" class="qf-watch" opacity="0.85"/>';
  const idle = holdsPhone ? 'phone' : L.age === 2 ? 'sway' : QF_IDLES[Math.floor(j(17) * QF_IDLES.length)];
  return `<svg viewBox="0 0 40 92" class="qfig__svg qf-idle--${idle}" style="--qd:${(j(18) * 6).toFixed(2)}s;--qb:${(3.4 + j(19) * 2.5).toFixed(2)}s" aria-hidden="true">
    <ellipse cx="20" cy="90" rx="13" ry="2.5" fill="rgba(0,0,0,0.25)" class="qf-shadow"/>
    <g class="qf-leg qf-leg--l"><rect x="12" y="54" width="7" height="33" rx="2" fill="${legs}"/><path d="M11 86 Q11 84 13 84 L19 84 L20 89 L11 89Z" fill="${shoe}"/></g>
    <g class="qf-leg qf-leg--r"><rect x="21" y="54" width="7" height="33" rx="2" fill="${legs}"/><path d="M21 84 L27 84 Q29 84 29 86 L29 89 L20 89Z" fill="${shoe}"/></g>
    <g class="qf-top">
      ${hairBack}${torso}${detail}${neckwear}
      <g class="qf-arm qf-arm--l"><rect x="5" y="30" width="5" height="22" rx="2.5" fill="${L.shirt}"/><rect x="5" y="30" width="5" height="22" rx="2.5" fill="${dark}" opacity="0.4"/><circle cx="7.5" cy="53" r="2.6" fill="${L.skin}"/>${folder}</g>
      <g class="qf-arm qf-arm--r"><rect x="30" y="30" width="5" height="22" rx="2.5" fill="${L.shirt}"/><circle cx="32.5" cy="53" r="2.6" fill="${L.skin}"/>${hand}</g>
      ${prop}
      <g class="qf-head">
        <rect x="17" y="20" width="6" height="8" fill="${L.skin}"/><rect x="17" y="24" width="6" height="4" fill="rgba(0,0,0,0.12)"/>
        ${ears}
        <ellipse cx="20" cy="13" rx="9" ry="10" fill="${L.skin}"/>
        ${face}
        ${hair}${hat}
      </g>
    </g>
  </svg>`;
}

/** Garabato de firma: inicial y primer apellido del primer nombre propio que aparezca. */
const scrawl = (v: string) => {
  const m = v.match(/([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+) ([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)/);
  return m ? `${m[1][0]}. ${m[2]}` : v;
};

/** Papeles con vida: manchas de café, dobleces, esquinas dobladas, grapas y notas a boli. */
function wear(d: DocDef): string {
  if (['dni', 'pasaporte', 'carnet', 'busca', 'resolucion', 'multa'].includes(d.type)) return '';
  const j = (k: number) => jitter(d.id, 60 + k);
  const out: string[] = [];
  if (j(0) < 0.3) out.push(`<i class="wear wear--coffee" style="left:${(10 + j(1) * 70).toFixed(0)}%;top:${(15 + j(2) * 60).toFixed(0)}%;--s:${(0.7 + j(3) * 0.6).toFixed(2)}"></i>`);
  if (j(4) < 0.55) out.push(`<i class="wear wear--fold" style="top:${(30 + j(5) * 40).toFixed(0)}%"></i>`);
  if (j(6) < 0.35) out.push('<i class="wear wear--ear"></i>');
  if (j(7) < 0.4) out.push(`<i class="wear wear--staple" style="left:${j(8) > 0.5 ? 8 : 86}%"></i>`);
  if (j(9) < 0.2) out.push(`<i class="wear wear--note" style="--r:${((j(10) - 0.5) * 16).toFixed(1)}deg">${['¡Urgente!', 'copia', 'ver dorso', 'llamar', '✔', 'ojo', 'pendiente'][Math.floor(j(11) * 7)]}</i>`);
  if (j(12) < 0.25) out.push('<i class="wear wear--holes"></i>');
  if (j(13) < 0.18) out.push(`<i class="wear wear--crumple"></i>`);
  return out.join('');
}

/** Documento abierto: cada tipo tiene su propio diseño. */
export function paperHTML(d: DocDef, owner?: Applicant): string {
  const html = paperBody(d, owner);
  const w = wear(d);
  return w ? html.replace(/^(\s*<div [^>]*>)/, `$1${w}`) : html;
}

function paperBody(d: DocDef, owner?: Applicant): string {
  const rot = (jitter(d.id, 1) - 0.5) * 3;
  const style = `style="--rot:${rot.toFixed(2)}deg"`;
  const isNIE = /^NIE/.test(d.title);
  const isCopy = /fotocopia/i.test(d.title);

  if (d.type === 'dni') {
    const surname = val(d, 'Apellidos'), first = val(d, 'Nombre');
    const num = val(d, isNIE ? 'NIE' : 'DNI') || val(d, 'DNI');
    const nat = val(d, 'Nacionalidad');
    const mrz = `${isNIE ? 'IR' : 'ID'}ESP${num.replace(/\W/g, '')}<<<<<<<<<<\n${val(d, 'Nacimiento').split('/').reverse().join('').slice(2)}<${/\d/.test(val(d, 'Validez')) ? val(d, 'Validez').split('/').reverse().join('').slice(2) : '991231'}${nat}<<<<<<<\n${surname.replace(/ /g, '<')}<<${first.replace(/ /g, '<')}<<<<<<<<`;
    const ghost = owner ? `<div class="idcard__ghost">${portraitSVG(d.photo ? { ...owner, look: d.photo } : owner)}</div>` : '';
    return `<div class="paper idcard ${isNIE ? 'idcard--nie' : ''} ${isCopy ? 'idcard--copy' : ''}" ${style}>
      <div class="idcard__front">
        ${guilloche(isNIE ? '#3f7a4a' : '#6a4a9a', d.id)}
        <div class="idcard__band"><span class="idcard__flag"></span><b>ESPAÑA</b><small>${isNIE ? 'PERMISO DE RESIDENCIA · RESIDENCIA Y TRABAJO' : 'DOCUMENTO NACIONAL DE IDENTIDAD'}</small></div>
        <div class="idcard__body">
          ${fld('photo', lookKey(d.photo ?? owner?.look ?? ({} as Look)), photo(owner, d.photo), 'data-block')}
          <div class="idcard__fields">
            <div class="idf"><small>APELLIDOS</small><b>${fld('name', `${first} ${surname}`, esc(surname))}</b></div>
            <div class="idf"><small>NOMBRE</small><b>${fld('name', `${first} ${surname}`, esc(first))}</b></div>
            <div class="idf idf--row"><span><small>SEXO</small><b>${esc(val(d, 'Sexo'))}</b></span><span><small>NACIONALIDAD</small><b class="idnat">${esc(nat)}</b></span></div>
            <div class="idf idf--row"><span><small>NACIMIENTO</small><b>${esc(val(d, 'Nacimiento'))}</b></span><span><small>VALIDEZ</small><b class="idvalid">${fld('valid', d.facts?.validUntil ?? isoOf(val(d, 'Validez')), esc(val(d, 'Validez')))}</b></span></div>
            <div class="idf"><small>${isNIE ? 'NIE' : 'DNI'}</small><b class="idnum">${fld('num', num, esc(num))}</b></div>
          </div>
          ${ghost}
          <div class="idcard__chip"></div><div class="idcard__holo"></div>
        </div>
        <div class="idcard__sigline"><small>Firma del titular</small>${signature(first)}</div>
      </div>
      <div class="idcard__back">
        <div class="idf"><small>LUGAR DE NACIMIENTO</small><b>${esc(val(d, 'Lugar de nacimiento'))}</b></div>
        <div class="idf"><small>DOMICILIO</small><b>${esc(val(d, 'Domicilio'))}</b></div>
        <pre class="idcard__mrz">${esc(mrz)}</pre>
      </div>
      ${isCopy ? `<div class="p-foot">${esc(d.footer ?? 'Fotocopia. No acredita nada por sí sola.')}</div>` : ''}
    </div>`;
  }

  if (d.type === 'nomina') {
    const amount = d.lines[d.lines.length - 1];
    return `<div class="paper payslip" ${style}>
      <div class="payslip__co"><b>${esc(d.title.split('·').slice(1).join('·').trim() || d.title)}</b><small>CIF B-${Math.floor(jitter(d.id, 2) * 9e7 + 1e7)} · ${esc(d.title.split('·')[0].trim())}</small></div>
      <table class="payslip__t">${d.lines.slice(0, -1).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${FIELD_KIND[k] ? fld(FIELD_KIND[k], v, esc(v)) : esc(v)}</td></tr>`).join('')}
        <tr class="dim"><td>Devengos / Deducciones</td><td>· · ·</td></tr></table>
      <div class="payslip__net"><span>${esc(amount[0])}</span>${fld('amount', d.tell === 'tipex' ? 'tipex' : 'ok', d.tell === 'tipex' ? `<b class="tipex"><i class="tipex__blob"></i><span class="tipex__hand">${esc(amount[1])}</span></b>` : `<b>${esc(amount[1])}</b>`)}</div>
      <div class="payslip__sign"><span>Sello de la empresa</span><i class="payslip__stamp">${esc((d.title.split('·')[1] ?? '').trim().split(' ').slice(0, 2).join(' ').toUpperCase())}</i></div>
      ${foot(d)}
    </div>`;
  }

  if (d.type === 'padron' || d.type === 'mojado') {
    return `<div class="paper cert ${d.type === 'mojado' ? 'cert--wet' : ''}" ${style}>
      <div class="cert__head">${SHIELD}<div><b>AYUNTAMIENTO</b><small>Secretaría · Padrón Municipal de Habitantes</small></div></div>
      <div class="cert__title">${esc(d.title.toUpperCase())}</div>
      <p class="cert__lead">D./Dña. Secretario/a del Ayuntamiento CERTIFICA que, según los datos del Padrón:</p>
      ${rows(d)}
      ${foot(d)}
      ${fld('seal', d.tell === 'sinsello' ? 'none' : d.type === 'mojado' ? 'wet' : 'ok', `<div class="cert__sign"><small>Firma y sello:</small>${d.tell === 'sinsello' || d.type === 'mojado' ? '<span class="cert__empty"></span>' : '<span class="scrawl scrawl--sm">~Secretaría~</span><span class="p-seal">AYTO.<br>VALDEMORA</span>'}</div>`, 'data-block')}
      ${d.type === 'mojado' ? '<div class="wet-blot"></div><div class="wet-blot wet-blot--2"></div>' : ''}
    </div>`;
  }

  if (d.type === 'desahucio') {
    const court = /burofax/i.test(d.title);
    return `<div class="paper court ${court ? 'court--burofax' : ''}" ${style}>
      <div class="court__head">${court ? '<b>BUROFAX</b><small>Correos · Certificado con acuse de recibo</small>' : `${SHIELD}<div><b>ADMINISTRACIÓN DE JUSTICIA</b><small>${esc(d.title)}</small></div>`}</div>
      ${court ? `<div class="court__sub">${esc(d.title.split('·')[1] ?? '')}</div>` : ''}
      ${rows(d)}
      ${foot(d)}
      <div class="court__stamp">${court ? 'URGENTE' : 'LANZAMIENTO'}</div>
    </div>`;
  }

  if (d.type === 'resguardo') {
    return `<div class="paper ticket" ${style}>
      <div class="ticket__head">*** OFICINA DE ATENCIÓN ***<br>${esc(d.title.split('·')[1]?.trim() ?? d.title)}</div>
      <div class="ticket__sep">--------------------------------</div>
      ${d.lines.map(([k, v]) => `<div class="ticket__row"><span>${esc(k)}</span><span>${esc(v)}</span></div>`).join('')}
      <div class="ticket__sep">--------------------------------</div>
      ${BARCODE(d.id)}
      <div class="ticket__foot">${esc(d.footer ?? '')}</div>
    </div>`;
  }

  if (d.type === 'ficha') {
    return `<div class="paper indexcard" ${style}><div class="indexcard__hole"></div><div class="indexcard__title">${esc(d.title)}</div>${rows(d)}${foot(d)}</div>`;
  }

  if (d.type === 'familia') {
    return `<div class="paper booklet" ${style}><div class="booklet__orn">❦ LIBRO DE FAMILIA ❦</div><div class="booklet__title">${esc(d.title.split('·')[1]?.trim() ?? d.title)}</div>${rows(d)}${foot(d)}</div>`;
  }

  if (d.type === 'carta') {
    return `<div class="paper letter" ${style}>
      <div class="letter__head"><span class="letter__logo">AV</span><div><b>Asociación Vecinal «El Progreso»</b><small>Fundada en 1987 · «Por un barrio de los de siempre»</small></div></div>
      <div class="letter__title">${esc(d.title)}</div>
      ${d.lines.map(([k, v]) => (k === 'Firma' ? `<div class="letter__sign">${esc(v)}<span class="scrawl">~${esc(scrawl(v))}~</span></div>` : `<p>${esc(v)}</p>`)).join('')}
      ${foot(d)}
    </div>`;
  }

  if (d.type === 'aviso') {
    return `<div class="paper printout" ${style}><div class="printout__holes"></div><div class="printout__body"><div class="printout__title">${esc(d.title)}</div>${rows(d)}${foot(d)}</div><div class="printout__holes printout__holes--r"></div></div>`;
  }

  if (d.type === 'nota') {
    return `<div class="paper postit" ${style}><div class="postit__title">${esc(d.title.replace('Nota · ', ''))}</div>${d.lines.map(([, v]) => `<p>${esc(v)}</p>`).join('')}${foot(d)}</div>`;
  }

  if (d.type === 'sobre') {
    return `<div class="paper envelope" ${style}>
      <div class="envelope__flap"></div>
      <div class="envelope__note">${esc(val(d, 'Nota'))}</div>
      <div class="envelope__money"><i></i><i></i><i></i><b>${esc(val(d, 'Contenido'))}</b></div>
    </div>`;
  }

  if (d.type === 'pasaporte') {
    const esp = val(d, 'Nacionalidad') === 'ESP';
    const full = `${val(d, 'Nombre')} ${val(d, 'Apellidos')}`;
    const num = val(d, 'Nº personal');
    return `<div class="paper passport ${esp ? '' : 'passport--foreign'}" ${style}>
      <div class="passport__band">${esp ? 'UNIÓN EUROPEA · REINO DE ESPAÑA' : esc(d.title.split('·')[1]?.trim().toUpperCase() ?? '')} · PASAPORTE / PASSPORT</div>
      <div class="passport__body">
        ${fld('photo', lookKey(d.photo ?? owner?.look ?? ({} as Look)), photo(owner, d.photo), 'data-block')}
        <div class="passport__fields">
          <div class="idf"><small>PASAPORTE Nº</small><b>${esc(val(d, 'Pasaporte'))}</b></div>
          <div class="idf"><small>APELLIDOS / SURNAME</small><b>${fld('name', full, esc(val(d, 'Apellidos')))}</b></div>
          <div class="idf"><small>NOMBRE / GIVEN NAMES</small><b>${fld('name', full, esc(val(d, 'Nombre')))}</b></div>
          <div class="idf idf--row"><span><small>NACIONALIDAD</small><b class="idnat">${esc(val(d, 'Nacionalidad'))}</b></span><span><small>NACIMIENTO</small><b>${esc(val(d, 'Nacimiento'))}</b></span></div>
          <div class="idf"><small>LUGAR DE NACIMIENTO</small><b>${esc(val(d, 'Lugar de nacimiento'))}</b></div>
          <div class="idf idf--row"><span><small>Nº PERSONAL</small><b class="idnum">${fld('num', num, esc(num))}</b></span><span><small>VALIDEZ</small><b class="idvalid">${fld('valid', d.facts?.validUntil ?? '', esc(val(d, 'Validez')))}</b></span></div>
        </div>
      </div>
      <pre class="idcard__mrz">P&lt;${esc(val(d, 'Nacionalidad'))}${esc(val(d, 'Apellidos').replace(/ /g, '<'))}&lt;&lt;${esc(val(d, 'Nombre').replace(/ /g, '<'))}&lt;&lt;&lt;&lt;&lt;&lt;
${esc(val(d, 'Pasaporte'))}&lt;${esc(val(d, 'Nacionalidad'))}&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;</pre>
    </div>`;
  }

  if (d.type === 'carnet') {
    const full = `${val(d, 'Nombre')} ${val(d, 'Apellidos')}`;
    const num = val(d, 'DNI/NIE');
    return `<div class="paper license" ${style}>
      <div class="license__band"><span class="license__eu">E</span><b>PERMISO DE CONDUCCIÓN</b><small>REINO DE ESPAÑA</small></div>
      <div class="license__body">
        ${fld('photo', lookKey(d.photo ?? owner?.look ?? ({} as Look)), photo(owner, d.photo), 'data-block')}
        <div class="passport__fields">
          <div class="idf"><small>1. APELLIDOS</small><b>${fld('name', full, esc(val(d, 'Apellidos')))}</b></div>
          <div class="idf"><small>2. NOMBRE</small><b>${fld('name', full, esc(val(d, 'Nombre')))}</b></div>
          <div class="idf"><small>3. NACIMIENTO</small><b>${esc(val(d, 'Nacimiento'))}</b></div>
          <div class="idf idf--row"><span><small>4b. VALIDEZ</small><b>${fld('valid', d.facts?.validUntil ?? '', esc(val(d, 'Validez')))}</b></span><span><small>5. DNI/NIE</small><b class="idnum">${fld('num', num, esc(num))}</b></span></div>
          <div class="idf"><small>9. CLASE</small><b>B 🚗</b></div>
        </div>
      </div>
      <div class="license__note">Válido para conducir. <b>No</b> es documento de identidad para trámites de ayudas.</div>
    </div>`;
  }

  if (d.type === 'busca') {
    return `<div class="paper wanted" ${style}>
      <div class="wanted__head"><span>POLICÍA LOCAL · VALDEMORA</span><b>BUSCA Y CAPTURA</b></div>
      <div class="wanted__grid">${(d.faces ?? []).map((f) => `<div class="wanted__card">${fld('photo', lookKey(f.look), `<div class="wanted__photo">${portraitSVG({ id: f.name, name: f.name, household: '', address: '', look: f.look })}</div>`, 'data-block')}<div class="wanted__name">${fld('name', f.name, esc(f.name))}</div><div class="wanted__crime">${esc(f.crime)}</div></div>`).join('')}</div>
      <div class="wanted__foot">Si alguno se presenta en la ventanilla: <b>no le atienda, DETÉNGALO</b>. Recompensa: 60 €.</div>
    </div>`;
  }

  if (d.type === 'resolucion') {
    const verdict = val(d, 'Resolución');
    const tone = /CONCEDIDA|CERRADO/.test(verdict) ? 'si' : /PROVISIONAL|PRORROGADO/.test(verdict) ? 'prov' : 'no';
    return `<div class="paper resol" ${style}>
      <div class="resol__head">${SHIELD}<div><b>AYUNTAMIENTO DE VALDEMORA</b><small>Ventanilla 4 · Resolución de ayuda al alquiler</small></div></div>
      ${d.lines.filter(([k]) => k !== 'Resolución').map(([k, v]) => `<div class="p-row"><span class="p-k">${esc(k)}</span><span class="p-v">${esc(v)}</span></div>`).join('')}
      <div class="resol__stamp resol__stamp--${tone}"><small>RESOLUCIÓN</small>${esc(verdict)}</div>
      ${foot(d)}
    </div>`;
  }

  if (d.type === 'multa') {
    return `<div class="paper fine" ${style}>
      <div class="fine__holes"></div>
      <div class="fine__body">
        <div class="fine__head">AYUNTAMIENTO DE VALDEMORA · AUDITORÍA</div>
        <div class="fine__title">${esc(d.title)}</div>
        ${d.lines.map(([k, v]) => (k ? `<div class="fine__row"><span>${esc(k)}</span><b>${esc(v)}</b></div>` : `<p>${esc(v)}</p>`)).join('')}
        ${foot(d)}
      </div>
      <div class="fine__holes fine__holes--r"></div>
    </div>`;
  }

  // registro, listado
  return `<div class="paper typed" ${style}>
    <div class="typed__head">${SHIELD}<div><b>AYUNTAMIENTO · SERVICIOS SOCIALES</b><small>Documento interno · No sacar de la ventanilla</small></div></div>
    <div class="typed__title">${esc(d.title)}</div>
    <table class="typed__t">${d.lines.map(([k, v], i) => `<tr class="${i === 0 && d.type === 'listado' ? 'th' : ''}"><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}</table>
    ${foot(d)}
    ${d.type === 'listado' ? '<div class="p-seal p-seal--violet">CONCEJALÍA</div>' : ''}
  </div>`;
}

/** Documento cerrado (recién entregado): tarjeta, hoja doblada o tique. */
export function closedHTML(d: DocDef, owner?: Applicant): string {
  const rot = (jitter(d.id, 5) - 0.5) * 16;
  if (d.type === 'dni') {
    return `<div class="closed closed--card ${/^NIE/.test(d.title) ? 'closed--nie' : ''} ${/fotocopia/i.test(d.title) ? 'closed--copy' : ''}" style="--rot:${rot.toFixed(1)}deg">${photo(owner)}<span>${/^NIE/.test(d.title) ? 'NIE' : 'DNI'}</span></div>`;
  }
  if (d.type === 'pasaporte') return `<div class="closed closed--passport ${/ESP/.test(d.lines.find(([k]) => k === 'Nacionalidad')?.[1] ?? '') ? '' : 'closed--passport-foreign'}" style="--rot:${rot.toFixed(1)}deg"><span>PASAPORTE</span></div>`;
  if (d.type === 'carnet') return `<div class="closed closed--card closed--license" style="--rot:${rot.toFixed(1)}deg">${photo(owner, d.photo)}<span>B 🚗</span></div>`;
  if (d.type === 'sobre') return `<div class="closed closed--envelope" style="--rot:${rot.toFixed(1)}deg"><span>✉ Sobre</span></div>`;
  if (d.type === 'resguardo') return `<div class="closed closed--ticket" style="--rot:${rot.toFixed(1)}deg">${BARCODE(d.id)}<span>Resguardo</span></div>`;
  if (d.type === 'nota') return `<div class="closed closed--postit" style="--rot:${rot.toFixed(1)}deg"><span>Nota</span></div>`;
  return `<div class="closed closed--sheet closed--${d.type}" style="--rot:${rot.toFixed(1)}deg"><span>${DOC_ICON[d.type]} ${esc(d.title)}</span></div>`;
}

export const DOC_ICON: Record<DocDef['type'], string> = {
  dni: '🪪', nomina: '💶', padron: '🏛', resguardo: '🧾', desahucio: '⚖', ficha: '🗂', familia: '📗',
  carta: '✉', aviso: '⚠', registro: '📋', listado: '📜', nota: '📌', mojado: '💧', sobre: '💰', multa: '🖨', resolucion: '🗎', busca: '🚨', pasaporte: '📕', carnet: '🚗',
};

/** Retrato plano tras el cristal de la ventanilla, con partes animables:
 *  .pt-body (respira), .pt-head (balanceo), .pt-eyes (parpadeo), .pt-mouth (habla). */
export function portraitSVG(a: Applicant): string {
  const L = a.look;
  const { skin, hair, shirt, hairStyle } = L;
  const age = L.age ?? 0;
  const accent = L.accent ?? '#b3261e';
  // cada persona parpadea a su ritmo
  const blink = 3.2 + jitter(a.id, 3) * 2.6, delay = jitter(a.id, 4) * 3;
  const [rx, ry] = { oval: [42, 48], round: [45, 46], long: [38, 51], square: [44, 47] }[L.face ?? 'oval'];
  const browC = L.browColor ?? (hairStyle === 'wrap' ? '#1b1410' : hair);
  const shade = 'rgba(0,0,0,0.14)';

  const hairBack = {
    long: `<path d="M54 74 Q56 30 100 30 Q144 30 146 74 L152 156 Q138 126 136 84 L64 84 Q62 126 48 156Z" fill="${hair}"/>`,
    ponytail: `<path d="M134 54 Q172 70 160 136 Q154 104 136 86Z" fill="${hair}"/>`,
    dreads: `<g stroke="${hair}" stroke-width="9" stroke-linecap="round" fill="none">${[62, 72, 128, 138, 66, 134].map((x, i) => `<path d="M${x} 70 Q${x + (i % 2 ? 6 : -6)} 110 ${x + (x < 100 ? -6 : 6)} ${150 + (i % 3) * 8}"/>`).join('')}</g><g stroke="rgba(0,0,0,0.25)" stroke-width="1.4">${[62, 72, 128, 138].map((x) => `<path d="M${x - 4} 96 L${x + 4} 98 M${x - 4} 116 L${x + 4} 118"/>`).join('')}</g>`,
    wrap: `<ellipse cx="100" cy="40" rx="52" ry="32" fill="${accent}"/><ellipse cx="124" cy="16" rx="18" ry="11" fill="${accent}"/>`,
  }[hairStyle as 'long' | 'ponytail' | 'wrap' | 'dreads'] ?? '';

  const curls = (cs: [number, number, number][]) => `<g fill="${hair}">${cs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
  const hairFront = {
    short: `<path d="M58 70 Q60 34 100 32 Q140 34 142 70 Q132 52 100 50 Q68 52 58 70Z" fill="${hair}"/>`,
    long: `<path d="M56 76 Q58 32 100 32 Q142 32 144 76 Q128 52 100 52 Q72 52 56 76Z" fill="${hair}"/>`,
    bald: `<path d="M60 78 Q58 60 66 56 L64 82Z M140 78 Q142 60 134 56 L136 82Z" fill="${hair}"/><ellipse cx="88" cy="50" rx="12" ry="5" fill="rgba(255,255,255,0.22)"/>`,
    bun: `<circle cx="100" cy="26" r="16" fill="${hair}"/><path d="M58 72 Q60 36 100 36 Q140 36 142 72 Q130 54 100 52 Q70 54 58 72Z" fill="${hair}"/>`,
    curly: curls([60, 74, 88, 102, 116, 130, 142].map((x, i) => [x, 44 + (i % 2) * 6, 14] as [number, number, number]).concat([[56, 64, 11], [144, 64, 11]])),
    ponytail: `<path d="M57 76 Q58 32 100 32 Q142 32 143 76 Q134 46 100 45 Q66 46 57 76Z" fill="${hair}"/><path d="M84 36 Q92 44 92 50" stroke="rgba(0,0,0,0.2)" stroke-width="2" fill="none"/>`,
    quiff: `<path d="M58 72 Q54 40 78 28 Q100 10 134 24 Q150 34 142 72 Q136 48 108 46 Q76 48 58 72Z" fill="${hair}"/><path d="M84 26 Q106 16 128 26" stroke="rgba(255,255,255,0.25)" stroke-width="3" fill="none"/>`,
    perm: curls([[60, 56, 11], [70, 42, 11], [84, 34, 11], [100, 31, 11], [116, 34, 11], [130, 42, 11], [140, 56, 11], [56, 70, 9], [144, 70, 9]]),
    wrap: `<path d="M56 76 Q56 38 100 36 Q144 38 144 76 Q128 54 100 54 Q72 54 56 76Z" fill="${accent}"/><path d="M62 60 Q100 44 138 60 M66 50 Q100 36 134 50" stroke="rgba(255,255,255,0.45)" stroke-width="3" fill="none" stroke-dasharray="6 5"/>`,
    slick: `<path d="M57 74 Q56 34 102 31 Q144 33 143 72 Q140 50 118 46 Q90 42 70 52 Q60 60 57 74Z" fill="${hair}"/><path d="M72 46 Q100 34 132 44 M78 52 Q102 42 128 50" stroke="rgba(255,255,255,0.45)" stroke-width="2.4" fill="none"/>`,
    dreads: `<path d="M57 74 Q58 32 100 32 Q142 32 143 74 Q130 50 100 50 Q70 50 57 74Z" fill="${hair}"/><path d="M60 52 Q100 40 140 52" stroke="${accent}" stroke-width="5" fill="none"/>`,
  }[hairStyle];

  const browPath = {
    flat: ['M77 80 Q84 76 92 79', 'M108 79 Q116 76 123 80'],
    smug: ['M76 76 Q85 77 93 82', 'M107 82 Q115 77 124 76'],
    worried: ['M77 81 Q85 79 92 75', 'M108 75 Q115 79 123 81'],
  }[L.brows ?? 'flat'];

  const wrinkles = (age >= 1 ? `<path d="M84 108 Q82 114 86 120 M116 108 Q118 114 114 120" stroke="${shade}" stroke-width="1.6" fill="none"/>` : '')
    + (age >= 2 ? `<path d="M82 64 Q100 60 118 64 M86 70 Q100 67 114 70" stroke="${shade}" stroke-width="1.4" fill="none"/><path d="M72 90 l-5 -2 M72 94 l-5 1 M128 90 l5 -2 M128 94 l5 1" stroke="${shade}" stroke-width="1.2"/>` : '');
  const bags = L.tired ? `<path d="M78 99 Q84 103 90 99 M110 99 Q116 103 122 99" stroke="rgba(80,40,60,0.3)" stroke-width="1.8" fill="none"/>` : '';

  const beard = {
    full: `<path d="M60 96 Q62 136 100 140 Q138 136 140 96 Q134 118 120 122 Q100 112 80 122 Q66 118 60 96Z" fill="${hair}"/>`,
    stubble: `<path d="M62 100 Q66 134 100 138 Q134 134 138 100 Q130 122 100 124 Q70 122 62 100Z" fill="${hair}" opacity="0.28"/>`,
    mustache: `<path d="M86 113 Q93 107 100 111 Q107 107 114 113 Q107 112 100 115 Q93 112 86 113Z" fill="${hair}"/>`,
  }[L.beard as 'full'] ?? '';

  const glasses = L.glasses === 'round'
    ? `<g fill="rgba(255,255,255,0.14)" stroke="#2a2a2a" stroke-width="2.2"><circle cx="84" cy="92" r="10"/><circle cx="116" cy="92" r="10"/><path d="M94 91 Q100 87 106 91 M74 90 L60 86 M126 90 L140 86" fill="none"/></g>`
    : L.glasses === 'square'
      ? `<g fill="rgba(255,255,255,0.12)" stroke="#1d1d1d" stroke-width="2.6"><rect x="72" y="84" width="24" height="16" rx="3"/><rect x="104" y="84" width="24" height="16" rx="3"/><path d="M96 90 L104 90 M72 88 L60 85 M128 88 L140 85" fill="none"/></g>`
      : L.glasses === 'sun'
        ? `<g stroke="#111" stroke-width="2.4"><path d="M70 85 L97 85 Q97 102 84 102 Q70 102 70 85Z M103 85 L130 85 Q130 102 117 102 Q103 102 103 85Z" fill="#1d1d24"/><path d="M97 88 L103 88 M70 87 L58 84 M130 87 L142 84" fill="none"/></g><path d="M74 88 L82 88" stroke="rgba(255,255,255,0.5)" stroke-width="2"/>`
        : '';
  const earrings = L.hoops
    ? `<g fill="none" stroke="#d4a62a" stroke-width="2.6"><circle cx="56" cy="116" r="9"/><circle cx="144" cy="116" r="9"/></g>`
    : L.earrings ? `<circle cx="57" cy="108" r="3" fill="#d4a62a"/><circle cx="143" cy="108" r="3" fill="#d4a62a"/>` : '';
  const burn = L.sunburn ? `<ellipse cx="100" cy="102" rx="8" ry="6" fill="rgba(230,60,50,0.4)"/><circle cx="74" cy="104" r="10" fill="rgba(230,60,50,0.3)"/><circle cx="126" cy="104" r="10" fill="rgba(230,60,50,0.3)"/><path d="M80 62 Q100 58 120 62" stroke="rgba(230,60,50,0.35)" stroke-width="6" fill="none"/>` : '';

  const outfit = {
    tee: `<path d="M84 146 Q100 160 116 146" stroke="rgba(0,0,0,0.22)" stroke-width="4" fill="none"/>`,
    collar: `<path d="M86 143 L100 160 L90 168 L78 150Z M114 143 L100 160 L110 168 L122 150Z" fill="#f1efe6" stroke="rgba(0,0,0,0.12)"/>`,
    tie: `<path d="M86 145 L100 182 L114 145Z" fill="#f4f4f0"/><path d="M96 150 L104 150 L107 186 L100 196 L93 186Z" fill="${accent}"/><rect x="95" y="146" width="10" height="7" rx="2" fill="${accent}"/><path d="M86 145 L100 182 L90 200 L66 162Z M114 145 L100 182 L110 200 L134 162Z" fill="rgba(0,0,0,0.22)"/>`,
    hoodie: `<path d="M68 152 Q100 126 132 152 Q100 166 68 152Z" fill="rgba(0,0,0,0.25)"/><path d="M93 160 L91 184 M107 160 L109 184" stroke="#eee" stroke-width="2.5" stroke-linecap="round"/>`,
    vest: `<path d="M38 200 Q40 160 84 147 L96 200Z M162 200 Q160 160 116 147 L104 200Z" fill="#c9e12a"/><path d="M48 180 L92 180 M108 180 L152 180" stroke="#e8ecef" stroke-width="6"/><path d="M48 180 L92 180 M108 180 L152 180" stroke="rgba(0,0,0,0.12)" stroke-width="1"/>`,
    apron: `<path d="M78 160 L122 160 L128 200 L72 200Z" fill="#f3f1ea" stroke="rgba(0,0,0,0.12)"/><path d="M80 160 L88 145 M120 160 L112 145" stroke="#f3f1ea" stroke-width="4"/>`,
    cardigan: `<path d="M88 145 L100 200 L112 145Z" fill="${L.accent ?? '#ebe4d2'}"/><path d="M88 145 L98 200 M112 145 L102 200" stroke="rgba(0,0,0,0.25)" stroke-width="2"/><circle cx="94" cy="170" r="2" fill="rgba(0,0,0,0.35)"/><circle cx="95.5" cy="184" r="2" fill="rgba(0,0,0,0.35)"/>`,
    scrubs: `<path d="M86 146 L100 168 L114 146" stroke="rgba(0,0,0,0.25)" stroke-width="3" fill="none"/><rect x="118" y="172" width="18" height="14" rx="2" fill="rgba(0,0,0,0.1)"/><path d="M124 168 L124 176" stroke="#2a5aa8" stroke-width="2"/>`,
    polo: `<path d="M84 143 L100 156 L92 164 L78 150Z M116 143 L100 156 L108 164 L122 150Z" fill="${shirt}" stroke="rgba(0,0,0,0.25)"/><path d="M100 156 L100 178" stroke="rgba(0,0,0,0.25)" stroke-width="2"/><circle cx="100" cy="166" r="1.6" fill="#eee"/><circle cx="100" cy="173" r="1.6" fill="#eee"/><path d="M122 168 q4 -4 8 0 q-4 4 -8 0" fill="${accent}"/>`,
    chandal: `<path d="M38 200 Q40 158 82 147 M162 200 Q160 158 118 147" stroke="#f4f4f4" stroke-width="5" fill="none"/><path d="M44 200 Q46 162 84 151 M156 200 Q154 162 116 151" stroke="#f4f4f4" stroke-width="3" fill="none"/><path d="M100 150 L100 200" stroke="#ddd" stroke-width="3"/><path d="M90 146 Q100 154 110 146" stroke="rgba(0,0,0,0.3)" stroke-width="4" fill="none"/>`,
    pijo: `<path d="M86 143 L100 158 L90 164 L80 150Z M114 143 L100 158 L110 164 L120 150Z" fill="#f4f6fb"/><path d="M34 168 Q100 132 166 168 Q160 182 140 174 Q100 160 60 174 Q40 182 34 168Z" fill="${accent}"/><path d="M92 168 Q86 186 94 196 M108 168 Q114 186 106 196" stroke="${accent}" stroke-width="9" fill="none" stroke-linecap="round"/>`,
    patches: `<path d="M68 152 Q100 126 132 152 Q100 166 68 152Z" fill="rgba(0,0,0,0.25)"/><rect x="48" y="170" width="18" height="14" fill="#c9a227" transform="rotate(-8 57 177)"/><circle cx="140" cy="178" r="9" fill="#2f6b3a"/><path d="M134 178 L146 178 M140 172 L140 184" stroke="#e0352a" stroke-width="2"/><rect x="104" y="184" width="16" height="12" fill="#7a3b6e" transform="rotate(6 112 190)"/><path d="M93 160 L91 184 M107 160 L109 184" stroke="#eee" stroke-width="2.5" stroke-linecap="round"/>`,
  }[L.outfit ?? 'tee'];

  const pearls = L.accessory === 'pearls'
    ? `<g fill="#f7f3ea" stroke="rgba(0,0,0,0.15)" stroke-width="0.6">${Array.from({ length: 9 }, (_, i) => `<circle cx="${(84 + i * 4).toFixed(1)}" cy="${(146 + Math.sin((Math.PI * i) / 8) * 9).toFixed(1)}" r="2.4"/>`).join('')}</g>`
    : '';
  const chain = L.accessory === 'chain' ? `<path d="M84 146 Q100 172 116 146" stroke="#e0b030" stroke-width="3" fill="none" stroke-dasharray="3 1.5"/><circle cx="100" cy="164" r="5" fill="#e0b030" stroke="#a07a10"/><path d="M100 160 L100 168 M96 164 L104 164" stroke="#a07a10" stroke-width="1.4"/>` : '';
  const pin = L.accessory === 'pin' ? `<rect x="122" y="164" width="12" height="9" fill="#b3261e"/><rect x="122" y="166.5" width="12" height="4" fill="#f1bf00"/>` : '';
  const phones = L.accessory === 'headphones' ? `<path d="M74 152 Q100 172 126 152" stroke="#222" stroke-width="5" fill="none"/><ellipse cx="74" cy="152" rx="7" ry="9" fill="#333"/><ellipse cx="126" cy="152" rx="7" ry="9" fill="#333"/>` : '';
  const phone = L.accessory === 'phone'
    ? `<g class="pt-phone"><rect x="148" y="112" width="24" height="42" rx="4" fill="#1d1d1f"/><rect x="151" y="117" width="18" height="30" rx="2" fill="#3a6ea5"/><circle class="pt-rec" cx="164" cy="121" r="2.6" fill="#ff3b30"/><ellipse cx="160" cy="160" rx="12" ry="10" fill="${skin}"/><path d="M152 154 Q150 146 156 146" stroke="${skin}" stroke-width="6" stroke-linecap="round" fill="none"/></g>`
    : '';
  const marks = (L.freckles ? `<g fill="rgba(120,60,30,0.35)">${[[74, 100], [79, 104], [70, 105], [84, 102], [126, 100], [121, 104], [130, 105], [116, 102], [96, 99], [104, 99]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3"/>`).join('')}</g>` : '')
    + (L.mole ? `<circle cx="${jitter(a.id, 50) > 0.5 ? 122 : 80}" cy="${112 + Math.round(jitter(a.id, 51) * 6)}" r="1.9" fill="#3b2418"/>` : '')
    + (L.scar ? `<path d="M118 66 L126 84 M119 72 L123 70 M121 77 L125 75" stroke="rgba(150,60,60,0.55)" stroke-width="1.8" fill="none"/>` : '')
    + (L.nosering ? `<circle cx="105" cy="106" r="2.6" fill="none" stroke="#c9c9cf" stroke-width="1.4"/>` : '');
  const tattoo = L.tattoo ? `<g stroke="#2a3a5a" stroke-width="1.6" fill="none" opacity="0.75"><path d="M110 132 q6 -6 10 0 q-4 6 -10 0"/><path d="M112 140 l6 4 l-2 -7"/></g>` : '';
  const beanie = L.beanie ? `<path d="M56 70 Q56 22 100 22 Q144 22 144 70Z" fill="${accent}"/><rect x="54" y="60" width="92" height="14" rx="6" fill="${accent}" stroke="rgba(0,0,0,0.2)"/><path d="M62 64 L62 72 M72 63 L72 73 M82 63 L82 73 M92 63 L92 73 M102 63 L102 73 M112 63 L112 73 M122 63 L122 73 M132 63 L132 73" stroke="rgba(0,0,0,0.18)" stroke-width="2"/><circle cx="100" cy="20" r="9" fill="${accent}" stroke="rgba(0,0,0,0.15)"/>` : '';
  // lágrimas y sudor: solo se ven cuando llora o se pone nervioso
  const tears = `<g class="pt-tears"><path class="pt-tear" d="M80 99 q-3 8 0 12 q3 -4 0 -12Z" fill="#8fc4ea"/><path class="pt-tear pt-tear--r" d="M120 99 q-3 8 0 12 q3 -4 0 -12Z" fill="#8fc4ea"/><path d="M76 98 Q84 102 90 98 M110 98 Q116 102 124 98" stroke="rgba(200,60,60,0.35)" stroke-width="2.4" fill="none"/></g>`;
  const sweat = `<g class="pt-sweat"><path d="M138 66 q-4 8 0 11 q4 -3 0 -11Z" fill="#a8d8f5" stroke="#6aa8d0" stroke-width="0.8"/><path d="M62 72 q-3 6 0 8 q3 -2 0 -8Z" fill="#a8d8f5" stroke="#6aa8d0" stroke-width="0.8"/></g>`;
  const blush = `<g class="pt-angry"><ellipse cx="100" cy="76" rx="34" ry="20" fill="rgba(220,40,30,0.22)"/><path d="M128 58 l6 -6 M134 62 l6 -2 M131 52 l2 -7" stroke="#c0392b" stroke-width="2.4" stroke-linecap="round"/></g>`;
  const cap = L.accessory === 'cap' ? `<path d="M58 68 Q58 28 100 28 Q142 28 142 68Z" fill="${accent}"/><path d="M58 66 Q100 56 162 70 Q122 76 58 72Z" fill="${accent}" stroke="rgba(0,0,0,0.2)"/>` : '';

  return `<svg viewBox="0 0 200 200" class="portrait" aria-hidden="true" style="--blink:${blink.toFixed(2)}s;--blink-delay:${delay.toFixed(2)}s">
    <ellipse cx="100" cy="198" rx="80" ry="8" fill="rgba(0,0,0,0.18)"/>
    <g class="pt-body">
      <path d="M26 200 Q30 148 100 144 Q170 148 174 200Z" fill="${shirt}"/>
      <path d="M26 200 Q30 160 58 150 L54 200Z M174 200 Q170 160 142 150 L146 200Z" fill="rgba(0,0,0,0.12)"/>
      <rect x="88" y="120" width="24" height="30" fill="${skin}"/>
      <rect x="88" y="120" width="24" height="12" fill="rgba(0,0,0,0.16)"/>
      ${outfit}${pearls}${pin}${phones}${chain}${tattoo}
      <g class="pt-head">
        ${hairBack}
        <path d="M58 92 Q49 91 52 101 Q55 109 61 106 M142 92 Q151 91 148 101 Q145 109 139 106" fill="${skin}"/>
        <path d="M55 96 Q57 100 59 101 M145 96 Q143 100 141 101" stroke="${shade}" stroke-width="1.6" fill="none"/>
        <ellipse cx="100" cy="88" rx="${rx}" ry="${ry}" fill="${skin}"/>
        <path d="M${100 + rx - 6} ${88 - ry * 0.5} Q${100 + rx + 2} 88 ${100 + rx - 8} ${88 + ry * 0.6}" stroke="rgba(0,0,0,0.07)" stroke-width="8" fill="none" stroke-linecap="round"/>
        <circle cx="76" cy="106" r="8" fill="rgba(220,80,80,0.13)"/><circle cx="124" cy="106" r="8" fill="rgba(220,80,80,0.13)"/>
        ${wrinkles}${bags}${burn}${marks}
        ${L.beanie ? beanie : `${hairFront}${cap}`}
        <g class="pt-brows" fill="none" stroke="${browC}" stroke-width="3.6" stroke-linecap="round"><path class="pt-brow-l" d="${browPath[0]}"/><path class="pt-brow-r" d="${browPath[1]}"/></g>
        <g class="pt-eyes">
          <ellipse cx="84" cy="91" rx="5.4" ry="5.8" fill="#fff"/><ellipse cx="116" cy="91" rx="5.4" ry="5.8" fill="#fff"/>
          <g class="pt-iris">
          <circle cx="85" cy="92" r="3.6" fill="${L.eyes ?? '#3b2a1f'}"/><circle cx="117" cy="92" r="3.6" fill="${L.eyes ?? '#3b2a1f'}"/>
          <circle cx="85" cy="92" r="1.7" fill="#0d0d0d"/><circle cx="117" cy="92" r="1.7" fill="#0d0d0d"/>
          <circle cx="86.3" cy="90.6" r="1" fill="#fff"/><circle cx="118.3" cy="90.6" r="1" fill="#fff"/>
          </g>
        </g>
        <path d="M99 95 Q95 106 99 108 Q102 109 105 107" stroke="rgba(0,0,0,0.28)" stroke-width="2" fill="none" stroke-linecap="round"/>
        ${beard}
        <ellipse class="pt-mouth" cx="100" cy="118" rx="9" ry="2.4" fill="#6b2e24"/>
        <path class="pt-smile" d="M89 115 Q100 126 111 115" stroke="#6b2e24" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path class="pt-frown" d="M90 121 Q100 113 110 121" stroke="#6b2e24" stroke-width="3" fill="none" stroke-linecap="round"/>
        ${glasses}${earrings}${tears}${sweat}${blush}
      </g>
      ${phone}
    </g>
  </svg>`;
}

/** Regalos para la pared: dibujos a cera y recuerdos. */
export function giftSVG(kind: string): string {
  const wob = 'stroke-linecap="round" stroke-linejoin="round" fill="none"';
  const art: Record<string, string> = {
    gato: `<rect width="60" height="50" fill="#fffdf2"/><path d="M14 40 Q12 22 22 18 L20 8 L28 15 Q32 13 36 15 L42 8 L40 20 Q48 26 44 40Z" stroke="#e07a1f" stroke-width="2.4" ${wob}/><circle cx="27" cy="25" r="1.6" fill="#222"/><circle cx="36" cy="25" r="1.6" fill="#222"/><path d="M29 30 Q31.5 32 34 30 M18 28 L8 26 M18 31 L8 33 M44 28 L54 26 M44 31 L54 33" stroke="#222" stroke-width="1.2" ${wob}/><path d="M44 38 Q54 34 52 24" stroke="#e07a1f" stroke-width="2.4" ${wob}/>`,
    casa: `<rect width="60" height="50" fill="#fffdf2"/><path d="M12 44 L12 24 L30 10 L48 24 L48 44Z" stroke="#b3261e" stroke-width="2.4" ${wob}/><rect x="25" y="32" width="9" height="12" stroke="#5a3a1a" stroke-width="2" fill="#c98a4a"/><path d="M38 16 L38 8 L43 8 L43 20" stroke="#555" stroke-width="2" ${wob}/><path d="M40 6 Q44 2 48 5" stroke="#999" stroke-width="1.4" ${wob}/><circle cx="50" cy="8" r="4" fill="#ffd23f"/>`,
    sol: `<rect width="60" height="50" fill="#fffdf2"/><circle cx="30" cy="25" r="11" fill="#ffd23f" stroke="#e0a000" stroke-width="2"/><path d="M30 6 L30 11 M30 39 L30 44 M11 25 L16 25 M44 25 L49 25 M17 12 L20 15 M40 35 L43 38 M43 12 L40 15 M20 35 L17 38" stroke="#e0a000" stroke-width="2.2" ${wob}/><rect x="22" y="21" width="7" height="4" rx="1.5" fill="#222"/><rect x="31" y="21" width="7" height="4" rx="1.5" fill="#222"/><path d="M25 30 Q30 34 35 30" stroke="#222" stroke-width="1.4" ${wob}/>`,
    flores: `<rect width="60" height="50" fill="#fffdf2"/><path d="M20 46 L22 26 M32 46 L32 20 M42 46 L40 28" stroke="#3c7a3c" stroke-width="2.2" ${wob}/>${[[22, 22, '#e0352a'], [32, 16, '#d84ea0'], [40, 24, '#e0a000']].map(([x, y, c]) => `<g fill="${c}"><circle cx="${x}" cy="${+y - 4}" r="3.4"/><circle cx="${+x + 4}" cy="${y}" r="3.4"/><circle cx="${x}" cy="${+y + 4}" r="3.4"/><circle cx="${+x - 4}" cy="${y}" r="3.4"/></g><circle cx="${x}" cy="${y}" r="2.4" fill="#ffd23f"/>`).join('')}`,
    corazon: `<rect width="60" height="50" fill="#fbe3e3"/><path d="M30 42 Q8 28 14 16 Q20 8 30 18 Q40 8 46 16 Q52 28 30 42Z" fill="#e0352a" stroke="#a01818" stroke-width="1.4"/><text x="30" y="27" font-size="6" text-anchor="middle" fill="#fff" font-family="cursive">gracias</text>`,
    comedor: `<rect width="60" height="50" fill="#fffdf2"/>${[10, 22, 34, 46].map((x, i) => `<circle cx="${x}" cy="20" r="4" fill="${['#f0c7a6', '#8a5a3c', '#c8956c', '#f3d6b8'][i]}" stroke="#222" stroke-width="0.8"/><path d="M${x} 24 L${x} 34 M${x - 4} 28 L${x + 4} 28 M${x} 34 L${x - 3} 42 M${x} 34 L${x + 3} 42" stroke="${['#e0352a', '#2f5d7a', '#3c7a3c', '#d84ea0'][i]}" stroke-width="2" ${wob}/>`).join('')}<text x="30" y="10" font-size="6" text-anchor="middle" fill="#2f5d7a" font-family="cursive">PARA LA SEÑORA DEL SELLO</text>`,
    estampita: `<rect width="60" height="50" fill="#f6eed8"/><rect x="18" y="4" width="24" height="42" rx="3" fill="#2f4a8a" stroke="#c9a227" stroke-width="2"/><ellipse cx="30" cy="16" rx="6" ry="6" fill="#ffd23f" opacity="0.7"/><circle cx="30" cy="17" r="3.6" fill="#efc6a8"/><path d="M24 40 Q30 18 36 40Z" fill="#f4f4f0"/>`,
    marcapaginas: `<rect width="60" height="50" fill="transparent"/><rect x="22" y="2" width="16" height="46" fill="#2f6b3a"/><path d="M22 48 L30 42 L38 48" fill="#f4efdf"/><text x="30" y="20" font-size="5" text-anchor="middle" fill="#fff" transform="rotate(-90 30 20)" font-family="monospace">BIBLIOTECA</text>`,
    postal: `<rect width="60" height="50" fill="#2f8fb0"/><rect x="0" y="32" width="60" height="18" fill="#e0b060"/><circle cx="44" cy="14" r="7" fill="#ffd23f"/><path d="M8 32 L14 18 L20 32 M30 32 Q34 22 40 32" fill="#2f6b3a"/><text x="6" y="46" font-size="7" fill="#7a2a1a" font-family="cursive">Dakar</text>`,
    iman: `<rect width="60" height="50" fill="transparent"/><rect x="10" y="10" width="40" height="30" rx="6" fill="#6a3d5c" stroke="#3a1d34" stroke-width="2"/><text x="30" y="29" font-size="7" text-anchor="middle" fill="#fff" font-family="sans-serif">Valladolid</text>`,
    foto: `<rect width="60" height="50" fill="#f4f4f0"/><rect x="8" y="5" width="44" height="34" fill="#9aa8b0"/><circle cx="30" cy="18" r="6" fill="#e3b796"/><path d="M18 39 Q30 24 42 39Z" fill="#8a8a4a"/><path d="M24 17 L36 17" stroke="#5a4a3a" stroke-width="1.2"/><text x="30" y="47" font-size="5" text-anchor="middle" fill="#1f3d8a" font-family="cursive">Con cariño, Rodrigo</text>`,
  };
  // los regalos de los colegas
  art.chapa = `<rect width="60" height="50" fill="transparent"/><circle cx="30" cy="25" r="17" fill="#c9a227" stroke="#8a6a10" stroke-width="2"/>${Array.from({ length: 21 }, (_, i) => { const a = (i / 21) * Math.PI * 2; return `<circle cx="${(30 + Math.cos(a) * 18).toFixed(1)}" cy="${(25 + Math.sin(a) * 18).toFixed(1)}" r="2" fill="#8a6a10"/>`; }).join('')}<text x="30" y="29" font-size="8" text-anchor="middle" fill="#7a1a1a" font-family="serif" font-weight="700">PACO</text>`;
  art['chapa-politica'] = `<rect width="60" height="50" fill="transparent"/><circle cx="30" cy="25" r="19" fill="#2f8f4a" stroke="#f1bf00" stroke-width="3"/><text x="30" y="23" font-size="7" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="700">VOTA</text><text x="30" y="32" font-size="8" text-anchor="middle" fill="#f1bf00" font-family="sans-serif" font-weight="900">FELIPE</text>`;
  art.skin = `<rect width="60" height="50" fill="#2a2a3a" rx="4"/><text x="30" y="11" font-size="5" text-anchor="middle" fill="#e8c35a" font-family="sans-serif">PEGATINA · 0,03 €</text><ellipse cx="30" cy="29" rx="10" ry="9" fill="#f4f4f0"/><circle cx="34" cy="26" r="1.6" fill="#111"/><path d="M39 28 L45 29 L39 31Z" fill="#e0a000"/><path d="M27 19 Q29 14 31 19 Q33 14 34 20" fill="#e0352a"/><path d="M26 38 L24 44 M32 38 L33 44" stroke="#e0a000" stroke-width="1.6"/>`;
  art.ficha = `<rect width="60" height="50" fill="transparent"/><circle cx="30" cy="25" r="18" fill="#b3261e" stroke="#f4f4f0" stroke-width="3" stroke-dasharray="5 4"/><circle cx="30" cy="25" r="11" fill="#f4e6c0"/><text x="30" y="28" font-size="7" text-anchor="middle" fill="#7a1a1a" font-family="serif" font-weight="700">777</text>`;
  // lo que compra usted también se cuelga
  art.bandera = `<rect width="60" height="50" fill="transparent"/><path d="M4 4 L4 48" stroke="#6a4a2a" stroke-width="2.4"/><path d="M5 6 Q30 2 56 7 L56 37 Q30 32 5 36Z" fill="#aa151b"/><path d="M5 13.5 Q30 9.5 56 14.5 L56 29.5 Q30 24.5 5 28.5Z" fill="#f1bf00"/><rect x="13" y="15" width="7" height="10" rx="1.5" fill="#aa151b" stroke="#7a5a10" stroke-width="0.8"/>`;
  art.futbol = `<rect width="60" height="50" fill="transparent"/><path d="M2 14 L58 6 L58 18 L2 26Z" fill="#f4f4f4" stroke="#bbb"/><path d="M2 20 L58 12" stroke="#5a2a8a" stroke-width="3"/><path d="M6 26 L4 44 M12 25 L11 42 M50 18 L52 36 M56 17 L57 34" stroke="#f4f4f4" stroke-width="2"/><text x="30" y="15" font-size="5.5" text-anchor="middle" fill="#5a2a8a" font-family="sans-serif" transform="rotate(-8 30 15)">CLÁSICO</text>`;
  art.diploma = `<rect width="60" height="50" fill="#f6eed8" stroke="#a07b2c" stroke-width="2"/><text x="30" y="14" font-size="6" text-anchor="middle" fill="#3a2a12" font-family="serif">DIPLOMA</text><text x="30" y="24" font-size="7" text-anchor="middle" fill="#2f6b3a" font-family="serif">مرحبا</text><text x="30" y="33" font-size="4.5" text-anchor="middle" fill="#555" font-family="serif">Árabe online · Nivel A1</text><circle cx="48" cy="41" r="5" fill="#b3261e"/>`;
  art.decimo = `<rect width="60" height="50" fill="transparent"/><rect x="4" y="8" width="52" height="34" fill="#e8f0f6" stroke="#5a7a9a"/><text x="30" y="20" font-size="5" text-anchor="middle" fill="#2f4a6a" font-family="serif">LOTERÍA NACIONAL</text><text x="30" y="32" font-size="9" text-anchor="middle" fill="#b3261e" font-family="monospace">07421</text>`;
  art.poster = `<rect width="60" height="50" fill="#1d1d24"/><rect x="2" y="2" width="56" height="46" fill="none" stroke="#e8c35a"/><path d="M6 44 L20 18 L30 30 L40 12 L54 44Z" fill="#d84ea0" opacity="0.8"/><circle cx="44" cy="12" r="5" fill="#ffb347"/><text x="30" y="40" font-size="11" text-anchor="middle" fill="#fff" font-family="Impact, sans-serif" font-weight="900">GTA VI</text>`;
  return `<svg viewBox="0 0 60 50" class="gift-svg" aria-hidden="true">${art[kind] ?? art.corazon}</svg>`;
}
