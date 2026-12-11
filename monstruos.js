/*
 * Bingo de figuras monstruo: dibujo de las 36 figuras (6 formas x 6 colores).
 * Todo el SVG se genera a partir de constantes de este fichero (nunca de datos externos).
 */
'use strict';

const FORMAS = ['semicirculo', 'cuadrado', 'rombo', 'triangulo', 'circulo', 'rectangulo'];
const COLORES = [
  { nombre: 'verde', cuerpo: '#3DAE63', sombra: '#2B8A4B' },
  { nombre: 'rojo', cuerpo: '#EE4F5C', sombra: '#C73642' },
  { nombre: 'azul', cuerpo: '#3F86E0', sombra: '#2C68B8' },
  { nombre: 'amarillo', cuerpo: '#FBC93D', sombra: '#DDA414' },
  { nombre: 'naranja', cuerpo: '#F57C2B', sombra: '#D05E12' },
  { nombre: 'negro', cuerpo: '#3D3A4B', sombra: '#26232F' }
];
const TOTAL_FIGURAS = FORMAS.length * COLORES.length; // 36

const TINTA = '#232030';
const PIEL = '#F8B35A';      // brazos y piernas, como en las fichas del cole

/* Geometría de cada forma en una caja de 200 x 200 */
const GEOMETRIA = {
  circulo: {
    cuerpo: '<circle cx="100" cy="92" r="54"/>',
    cara: [100, 86, 74], brazos: [[50, 104], [150, 104]], piernas: [138, [80, 120]],
    cabeza: [[78, 46], [122, 46]]
  },
  cuadrado: {
    cuerpo: '<rect x="48" y="40" width="104" height="104" rx="6"/>',
    cara: [100, 82, 82], brazos: [[48, 96], [152, 96]], piernas: [144, [76, 124]],
    cabeza: [[72, 40], [128, 40]]
  },
  rectangulo: {
    cuerpo: '<rect x="64" y="34" width="72" height="114" rx="6"/>',
    cara: [100, 76, 58], brazos: [[64, 96], [136, 96]], piernas: [148, [84, 116]],
    cabeza: [[78, 34], [122, 34]]
  },
  triangulo: {
    cuerpo: '<path d="M100 26 L162 146 L38 146 Z"/>',
    cara: [100, 106, 62], brazos: [[70, 98], [130, 98]], piernas: [146, [78, 122]],
    cabeza: [[94, 34], [106, 34]]
  },
  rombo: {
    cuerpo: '<path d="M100 22 L154 90 L100 158 L46 90 Z"/>',
    cara: [100, 86, 54], brazos: [[48, 90], [152, 90]], piernas: [140, [88, 112]],
    cabeza: [[92, 32], [108, 32]]
  },
  semicirculo: {
    cuerpo: '<path d="M40 128 A60 60 0 0 1 160 128 Z"/>',
    cara: [100, 102, 76], brazos: [[44, 114], [156, 114]], piernas: [128, [72, 100, 128]],
    cabeza: [[76, 78], [124, 78]]
  }
};

/* Generador pseudoaleatorio con semilla: cada figura sale siempre con la misma cara */
function semilla(n) {
  let t = (n * 2654435761) >>> 0;
  return function () {
    t = (t + 0x6D2B79F5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function figura(id) {
  return { id, forma: FORMAS[Math.floor(id / COLORES.length)], color: COLORES[id % COLORES.length] };
}

function trazo(d, ancho) {
  return `<path d="${d}" fill="none" stroke="${TINTA}" stroke-width="${ancho + 5}" stroke-linecap="round" stroke-linejoin="round"/>` +
         `<path d="${d}" fill="none" stroke="${PIEL}" stroke-width="${ancho}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function mano(x, y) {
  let s = '';
  for (const a of [-0.9, 0, 0.9]) {
    const dx = Math.sin(a) * 9, dy = -Math.cos(a) * 9;
    s += trazo(`M${x} ${y} l${dx.toFixed(1)} ${dy.toFixed(1)}`, 5);
  }
  return s + `<circle cx="${x}" cy="${y}" r="6" fill="${PIEL}" stroke="${TINTA}" stroke-width="2.5"/>`;
}

function extremidades(g, rnd) {
  let s = '';
  const arriba = rnd() < 0.55;
  g.brazos.forEach(([x, y], i) => {
    const lado = i === 0 ? -1 : 1;
    const hx = x + lado * 30, hy = arriba ? y - 34 : y + 26;
    const cx = x + lado * 22, cy = arriba ? y + 4 : y - 4;
    s += trazo(`M${x} ${y} Q${cx} ${cy} ${hx} ${hy}`, 8);
    s += arriba ? mano(hx, hy) : `<circle cx="${hx}" cy="${hy}" r="7" fill="${PIEL}" stroke="${TINTA}" stroke-width="2.5"/>`;
  });
  const [py, xs] = g.piernas;
  xs.forEach((x) => {
    const lado = x < 100 ? -1 : x > 100 ? 1 : 0;
    s += trazo(`M${x} ${py - 6} L${x + lado * 4} ${py + 26}`, 8);
    s += `<ellipse cx="${x + lado * 9}" cy="${py + 30}" rx="13" ry="6.5" fill="${PIEL}" stroke="${TINTA}" stroke-width="2.5"/>`;
  });
  return s;
}

function cabeza(g, color, rnd) {
  const tipo = Math.floor(rnd() * 4); // 0 nada, 1 cuernos, 2 antenas, 3 antenas rizadas
  if (tipo === 0) return '';
  let s = '';
  g.cabeza.forEach(([x, y], i) => {
    const lado = i === 0 ? -1 : 1;
    if (tipo === 1) {
      s += `<path d="M${x - 7} ${y + 5} L${x + lado * 5} ${y - 18} L${x + 7} ${y + 5} Z" ` +
           `fill="#FFF6E0" stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"/>`;
    } else if (tipo === 2) {
      s += `<path d="M${x} ${y + 4} L${x + lado * 10} ${y - 20}" stroke="${TINTA}" stroke-width="3.5" stroke-linecap="round"/>` +
           `<circle cx="${x + lado * 11}" cy="${y - 24}" r="6" fill="${color.cuerpo}" stroke="${TINTA}" stroke-width="3"/>`;
    } else {
      s += `<path d="M${x} ${y + 4} C${x} ${y - 14}, ${x + lado * 18} ${y - 22}, ${x + lado * 16} ${y - 10} ` +
           `C${x + lado * 14} ${y - 2}, ${x + lado * 6} ${y - 8}, ${x + lado * 9} ${y - 13}" fill="none" stroke="${TINTA}" stroke-width="3.5" stroke-linecap="round"/>`;
    }
  });
  return s;
}

function ojo(x, y, r, rnd, color) {
  const mx = (rnd() - 0.5) * r * 0.5, my = (rnd() - 0.3) * r * 0.4;
  let s = `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${TINTA}" stroke-width="3"/>` +
          `<circle cx="${(x + mx).toFixed(1)}" cy="${(y + my).toFixed(1)}" r="${(r * 0.52).toFixed(1)}" fill="${TINTA}"/>` +
          `<circle cx="${(x + mx + r * 0.2).toFixed(1)}" cy="${(y + my - r * 0.22).toFixed(1)}" r="${(r * 0.18).toFixed(1)}" fill="#fff"/>`;
  if (rnd() < 0.18) { // párpado medio cerrado, para dar gracia
    s += `<path d="M${x - r - 1.5} ${y} A${r + 1.5} ${r + 1.5} 0 0 1 ${x + r + 1.5} ${y} Z" fill="${color.sombra}" stroke="${TINTA}" stroke-width="3"/>`;
  }
  return s;
}

function cara(g, color, forma, rnd) {
  const [cx, cy, ancho] = g.cara;
  const n = 1 + Math.floor(rnd() * 3);
  let s = '';
  const oy = cy - 10;
  if (n === 1) s += ojo(cx, oy - 2, ancho * 0.21, rnd, color);
  else if (n === 2) { const r = ancho * 0.15; s += ojo(cx - ancho * 0.21, oy, r, rnd, color) + ojo(cx + ancho * 0.21, oy, r, rnd, color); }
  else if (forma === 'rectangulo') { const r = ancho * 0.16; s += ojo(cx, oy - 22, r, rnd, color) + ojo(cx, oy + 1, r, rnd, color) + ojo(cx, oy + 24, r, rnd, color); }
  else { const r = ancho * 0.12; s += ojo(cx - ancho * 0.28, oy + 2, r, rnd, color) + ojo(cx, oy - 6, r, rnd, color) + ojo(cx + ancho * 0.28, oy + 2, r, rnd, color); }

  const my = (n === 3 && forma === 'rectangulo') ? oy + 48 : cy + 18;
  const w = ancho * 0.24;
  const boca = Math.floor(rnd() * 5);
  const linea = `stroke="${TINTA}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"`;
  if (boca === 0) {
    s += `<path d="M${cx - w} ${my - 3} Q${cx} ${my + 12} ${cx + w} ${my - 3}" fill="none" ${linea}/>`;
  } else if (boca === 1) {
    s += `<path d="M${cx - w * 0.55} ${my + 2} l4 9 l4 -8 Z M${cx + w * 0.55} ${my + 2} l-4 9 l-4 -8 Z" fill="#fff" ${linea}/>` +
         `<path d="M${cx - w} ${my - 3} Q${cx} ${my + 12} ${cx + w} ${my - 3}" fill="none" ${linea}/>`;
  } else if (boca === 2) {
    s += `<path d="M${cx - w} ${my - 4} Q${cx} ${my + 22} ${cx + w} ${my - 4} Z" fill="#7A1E2C" ${linea}/>` +
         `<path d="M${cx - w * 0.45} ${my + 7} Q${cx} ${my + 2} ${cx + w * 0.45} ${my + 7} Q${cx} ${my + 16} ${cx - w * 0.45} ${my + 7} Z" fill="#F47E93"/>`;
  } else if (boca === 3) {
    s += `<rect x="${cx - w}" y="${my - 6}" width="${w * 2}" height="13" rx="6" fill="#fff" ${linea}/>` +
         `<path d="M${cx - w * 0.33} ${my - 6} v13 M${cx} ${my - 6} v13 M${cx + w * 0.33} ${my - 6} v13 M${cx - w} ${my + 0.5} h${w * 2}" fill="none" stroke="${TINTA}" stroke-width="2"/>`;
  } else {
    s += `<path d="M${cx - w * 0.15} ${my + 2} v9 a${w * 0.32} ${w * 0.32} 0 0 0 ${w * 0.64} 0 v-9 Z" fill="#F47E93" ${linea}/>` +
         `<path d="M${cx - w} ${my - 3} Q${cx} ${my + 9} ${cx + w} ${my - 3}" fill="none" ${linea}/>`;
  }
  return s;
}

/* Devuelve el SVG (texto) de la figura con ese id (0-35) */
function monstruoSVG(id) {
  const f = figura(id);
  const g = GEOMETRIA[f.forma];
  const rnd = semilla(id + 11);
  const cuerpo = g.cuerpo.replace('/>', ` fill="${f.color.cuerpo}" stroke="${TINTA}" stroke-width="5" stroke-linejoin="round"/>`);
  return `<svg class="monstruo" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">` +
         extremidades(g, rnd) + cabeza(g, f.color, rnd) + cuerpo + cara(g, f.color, f.forma, rnd) + `</svg>`;
}

if (typeof module !== 'undefined') module.exports = { monstruoSVG, TOTAL_FIGURAS, FORMAS, COLORES, figura };
