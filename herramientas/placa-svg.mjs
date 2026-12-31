// Dibuja la placa a partir de contenido/placa.mjs.
import { COMPONENTES, TITULOS, CONTORNOS, ZONAS } from '../contenido/placa.mjs';
const pad = (x, y, cuadrado, r = 15) => (cuadrado
  ? `<rect class="pad" x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}"/>`
  : `<circle class="pad" cx="${x}" cy="${y}" r="${r}"/>`) + `<circle class="hueco" cx="${x}" cy="${y}" r="7"/>`;
const txt = (s, x, y, cl = 'silk', anc = 'middle', tam = 27) => `<text class="${cl}" x="${x}" y="${y}" text-anchor="${anc}" font-size="${tam}">${s}</text>`;
const BANDAS = { '10 kΩ': ['#6b3d1e', '#111', '#e07b1a'], '1 kΩ': ['#6b3d1e', '#111', '#c62828'], '2 kΩ': ['#c62828', '#111', '#c62828'], '330 Ω': ['#e07b1a', '#e07b1a', '#6b3d1e'], '270 Ω': ['#c62828', '#7b3fa0', '#6b3d1e'], '470 Ω': ['#e8c21a', '#7b3fa0', '#6b3d1e'] };
// [dx, dy, ancla] del rotulo cuando la posicion por defecto choca con otra pieza
const ROTULO = { C1: [0, -52], R12: [0, 52] };

function cuerpo(k) {
  const { x, y } = k;
  switch (k.tipo) {
    case 'res': {
      const L = k.l / 2, b = BANDAS[k.valor] || [];
      const g = pad(-L, 0) + pad(L, 0) + `<path class="pata" d="M${-L} 0H${L}"/><rect class="res" x="-62" y="-22" width="124" height="44" rx="16"/>`
        + b.map((c, i) => `<rect x="${-38 + i * 24}" y="-22" width="10" height="44" fill="${c}"/>`).join('') + '<rect x="40" y="-22" width="8" height="44" fill="#b8912f"/>';
      return `<g transform="translate(${x} ${y})${k.vert ? ' rotate(90)' : ''}">${g}</g>` + (k.vert ? txt(k.id, x - 32, y + 98, 'silk', 'end', 24) : txt(k.id, x, y - 32, 'silk', 'middle', 24));
    }
    case 'diodo': return pad(x - k.l / 2, y) + pad(x + k.l / 2, y) + `<path class="pata" d="M${x - k.l / 2} ${y}H${x + k.l / 2}"/><rect class="negro" x="${x - 50}" y="${y - 27}" width="100" height="54" rx="6"/><rect x="${x + 28}" y="${y - 27}" width="12" height="54" fill="#ddd"/>` + txt(k.id, x - 88, y - 32, 'silk', 'middle', 24);
    case 'cap': return pad(x - 25, y) + pad(x + 25, y) + `<rect class="cap" x="${x - 40}" y="${y - 30}" width="80" height="60" rx="26"/>` + txt('104', x, y + 9, 'marca', 'middle', 24) + txt(k.id, x - 40, y - 42, 'silk', 'start', 24);
    case 'elec': return `<circle class="elec" cx="${x}" cy="${y}" r="${k.r}"/><path fill="#c9d3dc" d="M${x + k.r * .6} ${y - k.r * .8}A${k.r} ${k.r} 0 0 1 ${x + k.r * .6} ${y + k.r * .8}Z"/><circle fill="none" stroke="#7d8d9c" stroke-width="3" cx="${x}" cy="${y}" r="${k.r - 12}"/>` + txt('+', x - k.r + 24, y + 11, 'marca claro', 'middle', 34) + txt(k.id, x - k.r, y - k.r - 8, 'silk', 'start', 24);
    case 'led': return `<circle class="halo ${k.verde ? 'verde' : ''}" cx="${x}" cy="${y}" r="92"/><circle class="led ${k.verde ? 'verde' : ''}" cx="${x}" cy="${y}" r="50"/><path class="plano" d="M${x - 46} ${y - 26}V${y + 26}"/><circle class="brillo ${k.verde ? 'verde' : ''}" cx="${x}" cy="${y}" r="50"/><circle cx="${x - 16}" cy="${y - 18}" r="9" fill="#fff" opacity=".55"/>` + txt(k.id, x - 4, y - 62, 'silk', 'middle', 25) + (k.zona === 'salidas' ? txt(k.pin + (['D5', 'D6'].includes(k.pin) ? '~' : ''), x, y + 86) : '');
    case 'sw': return [[-62, -43], [62, -43], [-62, 43], [62, 43]].map(([a, b]) => pad(x + a, y + b)).join('') + `<rect class="swbase" x="${x - 58}" y="${y - 58}" width="116" height="116" rx="10"/><circle class="tecla" cx="${x}" cy="${y}" r="33"/>` + txt(k.id, x - 62, y - 70, 'silk', 'middle', 24) + txt(k.pin, x + 40, y - 68, 'silk', 'middle', 32);
    case 'dip': return `<rect class="dip" x="${x - 62}" y="${y - 88}" width="124" height="176" rx="6"/>` + txt('ON', x - 34, y - 54, 'marca claro', 'middle', 24)
      + [0, 1].map(i => `<g class="via" data-dip="dip${i + 1}"><rect x="${x - 49 + i * 52}" y="${y - 42}" width="46" height="88" fill="transparent"/><rect fill="#20262b" x="${x - 43 + i * 52}" y="${y - 36}" width="34" height="72"/><rect class="palanca" x="${x - 40 + i * 52}" y="${y + 2}" width="28" height="30"/></g>` + txt(i + 1, x - 26 + i * 52, y + 72, 'marca claro', 'middle', 24)).join('') + txt('SW2', x - 36, y - 98, 'silk', 'middle', 24) + txt('1:D8', x + 72, y - 26, 'silk', 'start', 25) + txt('2:D12', x + 72, y + 12, 'silk', 'start', 25);
    case 'pot': return `<rect class="pot" x="${x - 92}" y="${y - 92}" width="184" height="184" rx="8"/><g class="perilla" transform="translate(${x} ${y})"><circle r="58" fill="#e9eef2"/><rect x="-8" y="-50" width="16" height="66" rx="4" fill="#24476e"/></g>` + txt('R11', x - 70, y - 104, 'silk', 'middle', 24) + txt('POT A6', x, y + 140, 'silk', 'middle', 34);
    case 'to92': return [-25, 0, 25].map(d => pad(x + d, y, false, 11)).join('') + `<path class="negro" d="M${x - 36} ${y + 26}H${x + 36}A46 46 0 1 0 ${x - 36} ${y + 26}Z"/>` + txt('2222', x, y - 2, 'marca claro', 'middle', 22) + txt('Q1', x - 38, y - 54, 'silk', 'middle', 24);
    case 'jp': return [0, 1].map(i => pad(x + i * k.dx, y, !i)).join('') + `<rect class="base" x="${x - 25}" y="${y - 25}" width="${k.dx + 50}" height="50"/>` + [0, 1].map(i => `<rect class="pin" x="${x + i * k.dx - 6}" y="${y - 6}" width="12" height="12"/>`).join('') + `<rect class="puente" x="${x - 20}" y="${y - 20}" width="${k.dx + 40}" height="40" rx="6"/>` + txt(k.id, x - 24, y - 34, 'silk', 'start', 24);
    case 'tira': {
      const n = k.pines.length, vert = !!k.dy, x0 = Math.min(x, x + k.dx * (n - 1)) - 25, y0 = Math.min(y, y + k.dy * (n - 1)) - 25;
      const w = Math.abs(k.dx) * (n - 1) + 50, a = Math.abs(k.dy) * (n - 1) + 50, der = x > 1800;
      return `<rect class="base" x="${x0}" y="${y0}" width="${w}" height="${a}"/>` + k.pines.map((s, i) => {
        const px = x + i * k.dx, py = y + i * k.dy;
        return pad(px, py, !i, 14) + `<rect class="pin" x="${px - 6}" y="${py - 6}" width="12" height="12"/>` + (vert ? txt(s, px + (der ? -38 : 38), py + 9, 'silk', der ? 'end' : 'start', 26) : txt(s, px, py + 58, 'silk', 'middle', 24));
      }).join('') + (vert ? `<text class="silk" font-size="24" text-anchor="middle" transform="translate(${der ? 1916 : 42} ${y0 + a / 2}) rotate(-90)">${k.id}</text>` : txt(k.id, x0, y0 - 9, 'silk', 'start', 24)) + (['J10', 'J11'].includes(k.id) ? txt(k.pin, x0 - 14, y + 9, 'silk', 'end', 26) : '');
    }
    case 'bornera': return `<rect class="born" x="${x - 74}" y="${y - 97}" width="149" height="195" rx="4"/>` + [-49, 49].map(d => `<circle fill="#c9d1d6" cx="${x}" cy="${y + d}" r="30"/><path stroke="#5d6a70" stroke-width="7" d="M${x - 20} ${y + d - 12}L${x + 20} ${y + d + 12}"/>`).join('') + (k.signos ? k.signos.map((s, i) => txt(s, x - 112, y - 49 + 98 * i + 18, 'silk', 'middle', 56)).join('') + txt('5V MÁX', x - 155, y + 146) : txt('MOTOR D11', x - 175, y + 128, 'silk', 'middle', 25)) + txt(k.id, x - 92, y + 92, 'silk', 'end', 26);
    case 'nano': {
      const izq = ['D13', '3V3', 'REF', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', '5V', 'RST', 'GND', 'VIN'], der = ['D12', 'D11', 'D10', 'D9', 'D8', 'D7', 'D6', 'D5', 'D4', 'D3', 'D2', 'GND', 'RST', 'RX0', 'TX1'];
      return '<rect class="nano" x="816" y="20" width="347" height="815" rx="10"/><rect class="usb" x="935" y="0" width="108" height="78" rx="6"/>'
        + izq.map((s, i) => pad(841, 74 + 49 * i, false, 13) + txt(s, 872, 83 + 49 * i, 'marca claro', 'start', 24)).join('') + der.map((s, i) => pad(1136, 74 + 49 * i, false, 13) + txt(s, 1106, 83 + 49 * i, 'marca claro', 'end', 24)).join('')
        + '<rect class="negro" transform="translate(989 470) rotate(45)" x="-62" y="-62" width="124" height="124" rx="4"/>' + txt('328P', 989, 479, 'marca claro', 'middle', 26)
        + '<g class="reset"><rect x="952" y="636" width="74" height="54" rx="6" fill="#c9d1d6"/><circle cx="989" cy="663" r="17" fill="#f3f5f6"/></g>' + txt('RESET', 989, 724, 'marca claro', 'middle', 20) + txt('NANO', 989, 250, 'marca claro', 'middle', 40);
    }
  }
}
const ACTIVOS = { sw: 1, jp: 1, dip: 1, pot: 1 };

// partes: componentes resaltados. interactiva: componentes enfocables con teclado.
export function placaSVG({ partes = null, interactiva = false, clase = '', titulo = 'Placa Kit de Soldadura V1 vista desde arriba' } = {}) {
  const orden = [...COMPONENTES].sort((a, b) => (a.tipo === 'led') - (b.tipo === 'led'));
  const comps = orden.map(k => {
    const at = interactiva ? ` tabindex="0" role="button" aria-label="${k.id}, ${k.nombre}"` : '';
    return `<g class="comp t-${k.tipo}${partes?.includes(k.id) ? ' sel' : ''}${ACTIVOS[k.tipo] ? ' activo' : ''}" data-id="${k.id}"${at}><title>${k.id}: ${k.nombre}</title>${cuerpo(k)}</g>`;
  }).join('');
  return `<svg class="placa ${clase}${partes ? ' con-seleccion' : ''}" viewBox="-6 -6 1944 1944" role="${interactiva ? 'group' : 'img'}" aria-label="${titulo}">`
    + '<rect class="mascara" x="0" y="0" width="1932" height="1932" rx="26"/>' + [[95, 95], [1833, 95], [95, 1834], [1833, 1834]].map(([x, y]) => `<circle class="borde" cx="${x}" cy="${y}" r="42"/><circle class="hoyo" cx="${x}" cy="${y}" r="31"/>`).join('')
    + CONTORNOS.map(d => `<path class="contorno" d="${d}"/>`).join('') + TITULOS.map(([s, x, y]) => txt(s, x, y, 'silk titulo', 'middle', 48)).join('')
    + txt('KIT DE SOLDADURA', 1600, 1790, 'silk', 'middle', 34) + txt('V1 2027', 1600, 1834, 'silk', 'middle', 40) + txt('Prof. Diego Páez', 1600, 1876, 'silk', 'middle', 30) + txt('I.T. 26 DE MARZO', 1600, 1910, 'silk', 'middle', 26) + txt('microSD', 1680, 1326, 'silk', 'middle', 34)
    + comps + '</svg>';
}
