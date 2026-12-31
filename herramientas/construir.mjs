// Genera publicar/ (la pagina lista para subir) a partir de contenido/, arduino/ y diseno/.
// Uso: node herramientas/construir.mjs
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { execFileSync } from 'node:child_process';
import { COMPONENTES, ZONAS, PINES, USOS, CATEGORIAS } from '../contenido/placa.mjs';
import { PASOS_ARMADO } from '../contenido/armado.mjs'; import { SITIO } from '../contenido/sitio.mjs'; import { placaSVG } from './placa-svg.mjs'; import { ic, hojaIconos, ICONO_TEMA } from './iconos.mjs';

const R = path.join(import.meta.dirname, '..'), OUT = path.join(R, 'publicar'), LIB = path.join(R, 'arduino/KitSoldadura');
const leer = f => fs.readFileSync(path.join(R, f), 'utf8');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const NIVEL = ['', 'Inicial', 'Intermedio', 'Avanzado'];
const slug = n => n.toLowerCase().replaceAll('_', '-');
const lista = (a, t = 'ul', c = '') => `<${t}${c && ` class="${c}"`}>${a.map(x => `<li>${esc(x)}</li>`).join('')}</${t}>`;

// ---- ejemplos ----
const ejemplos = Object.keys(CATEGORIAS).flatMap(cat => {
  const g = fs.readdirSync(path.join(LIB, 'examples', cat)).map(n => {
    const d = path.join(LIB, 'examples', cat, n), ino = fs.readFileSync(path.join(d, n + '.ino'), 'utf8');
    const huella = crypto.createHash('sha256').update(ino).digest('hex');
    const sha = path.join(R, 'arduino/hex', n + '.sha256');
    if (!fs.existsSync(sha) || fs.readFileSync(sha, 'utf8').trim() !== huella) throw new Error(`${n}: el .hex no corresponde al .ino. Ejecuta herramientas/compilar-ejemplos.sh`);
    const e = { n, cat, slug: slug(n), ino, hex: leer(`arduino/hex/${n}.hex`), ...JSON.parse(fs.readFileSync(path.join(d, 'guia.json'), 'utf8')) };
    for (const id of e.partes) if (!COMPONENTES.some(c => c.id === id)) throw new Error(`${n}: no existe el componente ${id}`);
    return e;
  });
  return g.sort((a, b) => a.nivel - b.nivel || ORDEN(a.n) - ORDEN(b.n));
});
function ORDEN(n) {
  const o = ['Parpadeo', 'Secuencia', 'Brillo_PWM', 'Pulsador', 'Conmutar_Antirrebote', 'DIP_Modos', 'Leer_Potenciometro', 'Pot_Controla_Brillo', 'Luz_LDR', 'Temperatura_TMP36', 'Ambiente_DHT11', 'Distancia_HCSR04', 'Humedad_Suelo', 'Escaner_I2C', 'Hola_LCD', 'Servo_Barrido', 'Servo_Potenciometro', 'Dos_Servos', 'Motor_DC', 'Rele', 'Comandos_Serie', 'Bluetooth_LED', 'Semaforo_Peatonal', 'Juego_Reflejos', 'Parqueadero', 'Riego_Automatico', 'Estacion_Ambiental'];
  const i = o.indexOf(n); return i < 0 ? 99 : i;
}

// ---- piezas ----
const RE = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(#\w+|\b(?:void|int|int8_t|uint8_t|byte|bool|char|float|long|unsigned|const|volatile|static|enum|struct|if|else|for|while|do|switch|case|break|return|true|false|default|HIGH|LOW|INPUT|OUTPUT|FALLING)\b)|(\b\d[\w.]*\b)|(\b[A-Za-z_]\w*(?=\s*\())/g;
const resaltar = src => {
  let o = '', i = 0;
  for (const m of src.matchAll(RE)) { o += esc(src.slice(i, m.index)); const cl = 'cskNf'[m.slice(1).findIndex(x => x !== undefined)].toLowerCase(); o += `<span class="${cl}">${esc(m[0])}</span>`; i = m.index + m[0].length; }
  return o + esc(src.slice(i));
};
const tabla = (cab, filas) => `<div class="tabla"><table><thead><tr>${cab.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${filas.map(f => `<tr>${f.map((c, i) => i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const tablaPines = tabla(['Pin', 'Se usa para', 'Detalle'], PINES);
const materiales = () => {
  const g = {};
  for (const c of COMPONENTES) { const k = ({ res: 'Resistencia de 1/4 W ', cap: 'Capacitor ', elec: 'Capacitor electrolítico ', diodo: 'Diodo ', to92: 'Transistor ', pot: 'Potenciómetro ', sw: 'Pulsador ', dip: 'DIP switch de ', tira: '', bornera: '', jp: '', led: '', nano: '' })[c.tipo] + c.valor; (g[c.tipo === 'nano' ? 'Arduino Nano' : k] ??= []).push(c.id); }
  g['Tira hembra de 15 pines (zócalo del Nano)'] = ['U1', 'U1']; g['Puente (jumper) de 2,54 mm'] = ['JP1', 'JP2', 'JP3'];
  return tabla(['Componente', 'Cantidad', 'Referencias'], Object.entries(g).map(([k, v]) => [k, v.length, [...new Set(v)].join(', ')]));
};
const pasosArmado = `<ul class="checks">${PASOS_ARMADO.map(([t, d, ids], i) => `<li data-partes="${ids.join(' ')}"><label><input type="checkbox" data-guardar="armado:${i}"><span><b>${i + 1}. ${t}.</b> ${d}<br><small>${ids.join(', ')}</small></span></label></li>`).join('')}</ul>`;
{ const v = PASOS_ARMADO.flatMap(p => p[2]), f = COMPONENTES.filter(c => !v.includes(c.id)).map(c => c.id); if (f.length || new Set(v).size !== v.length) throw new Error('Armado incompleto o repetido: ' + f); }

const fragmento = (n, raiz) => leer(`contenido/paginas/${n}.html`).replaceAll('{{raiz}}', raiz).replaceAll('{{url}}', SITIO.url).replaceAll('{{anio}}', SITIO.anio).replaceAll('{{total}}', ejemplos.length).replace('{{pasos_armado}}', () => pasosArmado).replace('{{lista_materiales}}', materiales);
const datosComp = Object.fromEntries(COMPONENTES.map(c => [c.id, { nombre: c.nombre, valor: c.valor, texto: c.texto, pin: c.pin, zona: ZONAS[c.zona].nombre, ejemplos: ejemplos.filter(e => e.partes.includes(c.id)).map(e => [e.slug, e.titulo]) }]));

const MENU = [['index.html', 'Inicio', 'casa'], ['placa.html', 'La placa', 'placa'], ['armado.html', 'Armado', 'cautin'], ['inicio.html', 'Primeros pasos', 'bandera'], ['ejemplos.html', 'Ejemplos', 'codigo'], ['simulador.html', 'Simulador', 'simulador'], ['planificador.html', 'Combinar módulos', 'combinar'], ['ayuda.html', 'Ayuda', 'ayuda']];
function pagina(archivo, titulo, cuerpo, { raiz = '', css = [], scripts = [], desc = '', activo = archivo, ancho = true } = {}) {
  cuerpo = cuerpo.replace(/<p class="nota">([\s\S]*?)<\/p>/g, (_, t) => `<div class="nota">${ic('alerta')}<p>${t}</p></div>`);
  let html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title><meta name="description" content="${esc(desc || 'Manual interactivo, ejemplos de Arduino y simulador de la placa Kit de Soldadura V1.')}">
<meta name="author" content="${SITIO.nombre}"><link rel="icon" href="${raiz}icono.svg" type="image/svg+xml">${['sitio.css', 'placa.css', ...css].map(c => `<link rel="stylesheet" href="${raiz}css/${c}">`).join('')}</head>
<body><a class="saltar" href="#contenido">Ir al contenido</a>
<header class="cabeza"><div class="ancho"><a class="marca-sitio" href="${raiz}index.html"><img src="${raiz}icono.svg" width="30" height="30" alt=""><span>Kit de Soldadura V1<small>${SITIO.nombre}</small></span></a>${activo === 'index.html' ? '' : `<a class="a-inicio" href="${raiz}index.html" aria-label="Inicio">${ic('casa')}</a>`}<button id="menu-boton" aria-expanded="false" aria-controls="menu">${ic('menu')}<span>Menú</span></button><nav id="menu" aria-label="Principal">${MENU.map(([h, t, i]) => `<a href="${raiz}${h}"${h === activo ? ' aria-current="page"' : ''}>${ic(i)}${t}</a>`).join('')}</nav></div></header>
<main id="contenido"${ancho ? ' class="ancho"' : ' style="padding-top:0"'}>${cuerpo}</main>
<footer class="pie"><div class="ancho"><div class="firma"><img src="${raiz}marca/simbolo.svg" width="88" height="55" alt=""><p><b>${SITIO.nombre}</b><span>${SITIO.lema}</span><span>${SITIO.institucion}, ${SITIO.anio}</span><span><a href="${raiz}ayuda.html#licencia">Licencia y cómo citar</a></span></p></div>${activo === 'index.html' ? '' : `<a class="con-ic" href="${raiz}index.html">${ic('casa')}Volver al inicio</a>`}<a class="con-ic" href="${raiz}descargas/Manual_Kit_Soldadura_V1.pdf">${ic('descargar')}Manual en PDF</a><a class="con-ic" href="${raiz}descargas/KitSoldadura.zip">${ic('descargar')}Ejemplos para Arduino</a><a class="con-ic" href="${raiz}descargas/Esquematico_Kit_V1.pdf">${ic('descargar')}Esquemático</a></div></footer>
<script src="${raiz}js/iconos.js"></script>${scripts.map(s => `<script src="${raiz}${s}"></script>`).join('')}<script src="${raiz}js/sitio.js"></script></body></html>`;
  html = html.replace('<a class="saltar"', () => hojaIconos(html) + '<a class="saltar"');
  const f = path.join(OUT, archivo); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html);
}
const SIM = ['js/vendor/avr8js.js', 'js/sim-sd.js', 'js/sim-lcd.js', 'js/sim-nucleo.js', 'js/sim-ui.js'];

// ---- salida: solo se renuevan las carpetas generadas ----
fs.mkdirSync(OUT, { recursive: true });
for (const d of ['css', 'js', 'fonts', 'ejemplos', 'programas']) fs.rmSync(path.join(OUT, d), { recursive: true, force: true });
for (const d of ['css', 'js', 'fonts']) fs.cpSync(path.join(R, 'diseno', d), path.join(OUT, d), { recursive: true });
fs.cpSync(path.join(R, 'contenido/marca/simbolo.svg'), path.join(OUT, 'marca/simbolo.svg'));
fs.mkdirSync(path.join(OUT, 'programas')); fs.mkdirSync(path.join(OUT, 'descargas'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'icono.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="5" fill="#0f5a3f"/><circle cx="16" cy="16" r="9" fill="#d9a93f"/><circle cx="16" cy="16" r="4" fill="#083524"/></svg>');
fs.writeFileSync(path.join(OUT, 'js/datos.js'), `globalThis.KIT_COMPONENTES=${JSON.stringify(datosComp)};globalThis.KIT_USOS=${JSON.stringify(USOS)};`);
for (const e of ejemplos) fs.writeFileSync(path.join(OUT, 'programas', e.slug + '.js'), `(globalThis.KIT_PROGRAMAS??={})[${JSON.stringify(e.slug)}]=${JSON.stringify({ titulo: e.titulo, resumen: e.resumen, observa: e.observa, config: e.simulador, hex: e.hex })};`);
const zip = path.join(OUT, 'descargas/KitSoldadura.zip'); fs.rmSync(zip, { force: true });
execFileSync('zip', ['-qrX', zip, 'KitSoldadura', '-x', '*.DS_Store', '-x', '*/guia.json'], { cwd: path.join(R, 'arduino') });
fs.copyFileSync(path.join(R, 'contenido/Esquematico_Kit_V1.pdf'), path.join(OUT, 'descargas/Esquematico_Kit_V1.pdf'));

// ---- portada ----
const conteo = c => ejemplos.filter(e => e.cat === c).length;
pagina('index.html', 'Kit de Soldadura V1: manual, ejemplos y simulador', `
<section class="portada"><div class="ancho"><div class="texto"><p class="saludo">¡Hola! Te damos la bienvenida.</p>
<h1>Arma la placa, prográmala y comprueba que funciona</h1>
<p class="guia">Manual de la placa didáctica con Arduino Nano: ${ejemplos.length} ejemplos listos para cargar y un simulador que ejecuta esos mismos programas en el navegador.</p>
</div>
<div class="fila acciones"><a class="boton" href="simulador.html">${ic('simulador')}Abrir el simulador</a><a class="boton claro" href="ejemplos.html">${ic('codigo')}Ver los ejemplos</a><a class="boton claro" href="descargas/Manual_Kit_Soldadura_V1.pdf">${ic('descargar')}Descargar el PDF</a></div>
<div class="tablero">${placaSVG({ interactiva: true, clase: 'interactiva' })}</div><div class="fila control"><button id="portada-correr" class="claro">${ic('correr')}<span>Encender la placa</span></button><p class="pie-placa" style="margin:0">Ejemplo <a href="ejemplos/secuencia.html">Secuencia de luces</a>, a ritmo lento. Enciende la placa, retira JP1 con un clic y mira LED1.</p></div></div></section>
<div class="ancho"><h2>Por dónde empezar</h2><ul class="rutas">
<li><a class="con-ic" href="armado.html">${ic('cautin')}Tengo las piezas</a><p>Suelda en orden, marca cada paso y revisa antes de alimentar.</p></li>
<li><a class="con-ic" href="inicio.html">${ic('bandera')}Ya soldé la placa</a><p>Prepara Arduino IDE, instala los ejemplos y ejecuta el autodiagnóstico.</p></li>
<li><a class="con-ic" href="simulador.html">${ic('simulador')}Todavía no tengo la placa</a><p>Prueba los programas en el simulador y cárgalos cuando la tengas.</p></li></ul>
<h2>Ejemplos por tema</h2><ul class="cats">${Object.entries(CATEGORIAS).map(([k, [n, z, d]]) => `<li style="--c:${ZONAS[z].color}">${ic(ICONO_TEMA[k], 'tema')}<span><a href="ejemplos.html#${slug(k)}">${n}</a><br>${d}</span><span class="n">${conteo(k)}</span></li>`).join('')}</ul>
<h2>Antes de conectar nada</h2>${fragmento('seguridad', '')}</div>`, { ancho: false, scripts: [...SIM, 'programas/secuencia.js'] });

// ---- la placa ----
pagina('placa.html', 'La placa', `<h1>Conoce la placa</h1><p class="guia">Mide 100 × 100 mm y agrupa sus componentes por función. Toca cualquiera para ver qué hace, en qué pin está y qué ejemplos lo usan.</p>
<div class="explorador"><div>${placaSVG({ interactiva: true, clase: 'interactiva' })}</div><aside><label for="buscar-comp"><b>Buscar por referencia</b></label><br><select id="buscar-comp"><option value="">Elige un componente</option>${Object.entries(ZONAS).map(([z, { nombre }]) => `<optgroup label="${nombre}">${COMPONENTES.filter(c => c.zona === z).map(c => `<option value="${c.id}">${c.id}: ${c.nombre}</option>`).join('')}</optgroup>`).join('')}</select><div id="ficha" aria-live="polite"><h2>Elige un componente</h2><p>Tócalo en el dibujo o búscalo en la lista.</p></div></aside></div>
<h2 id="pines">Mapa de pines</h2>${tablaPines}<p>Algunos pines sirven a dos módulos. Comprueba tu combinación en <a href="planificador.html">Combinar módulos</a>.</p>
<h2 id="seguridad">Reglas de alimentación y seguridad</h2>${fragmento('seguridad', '')}`, { scripts: ['js/datos.js'] });

pagina('armado.html', 'Armado y soldadura', `<h1>Arma y suelda la placa</h1><p class="guia">Llevas <b data-avance="armado:">0</b>. El avance se guarda en este navegador.</p>${fragmento('armado', '').replace(pasosArmado, () => `<div class="taller">${pasosArmado}<figure>${placaSVG({ titulo: 'Ubicación de las piezas del paso actual' })}<figcaption aria-live="polite"></figcaption></figure></div>`)}`);
pagina('inicio.html', 'Primeros pasos', `<h1>Primeros pasos</h1><p class="guia">De la placa soldada al primer programa funcionando.</p>${fragmento('inicio', '')}`);
pagina('ayuda.html', 'Ayuda y glosario', `<h1>Ayuda</h1><p class="guia">Busca el síntoma y sigue la revisión. Si no sabes por dónde empezar, ejecuta el <a href="ejemplos/autodiagnostico.html">Autodiagnóstico</a>.</p>${fragmento('ayuda', '')}`);
pagina('planificador.html', 'Combinar módulos', `<h1>Combinar módulos</h1><p class="guia">Marca lo que quieres usar en tu proyecto. Verás los pines en conflicto y los puentes que debes poner o retirar.</p><div class="plan"><form id="plan"><fieldset style="border:0;padding:0;margin:0"><legend class="saltar">Elementos</legend>${USOS.map(u => `<label><input type="checkbox" name="${u.id}"> ${u.nombre}</label>`).join('')}</fieldset></form><div id="resultado" aria-live="polite"></div></div>`, { scripts: ['js/datos.js'] });

// ---- catalogo ----
pagina('ejemplos.html', 'Ejemplos', `<h1>Ejemplos</h1><p class="guia">Cada ejemplo trae el montaje, el código, lo que debes observar y retos para modificarlo.</p>
<form id="filtros"><label>Buscar<input type="search" name="q" placeholder="servo, LCD, millis"></label><label>Tema<select name="categoria"><option value="">Todos</option>${Object.entries(CATEGORIAS).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select></label><label>Nivel<select name="nivel"><option value="">Todos</option><option value="1">Inicial</option><option value="2">Intermedio</option><option value="3">Avanzado</option></select></label><label class="marca"><input type="checkbox" name="solo"> Solo con la placa, sin módulos</label></form><p id="cuenta" aria-live="polite"></p>
${Object.entries(CATEGORIAS).map(([k, [n, z, d]]) => `<section class="grupo-ej" id="${slug(k)}"><h2 style="--c:${ZONAS[z].color}">${ic(ICONO_TEMA[k], 'tema')}${n}</h2><ul class="lista-ej">${ejemplos.filter(e => e.cat === k).map(e => `<li data-ejemplo="${e.slug}" data-cat="${k}" data-nivel="${e.nivel}" data-extra="${e.materiales ? 1 : 0}"><a href="ejemplos/${e.slug}.html">${e.titulo}</a><span>${e.resumen}</span><span>${NIVEL[e.nivel]}</span><span class="marca-avance"></span></li>`).join('')}</ul></section>`).join('')}`);

ejemplos.forEach((e, i) => {
  const a = ejemplos[i - 1], s = ejemplos[i + 1], [cat] = CATEGORIAS[e.cat];
  pagina(`ejemplos/${e.slug}.html`, e.titulo, `<nav class="migas" aria-label="Ubicación"><a class="con-ic" href="../index.html">${ic('casa')}Inicio</a><span aria-hidden="true">/</span><a href="../ejemplos.html">Ejemplos</a><span aria-hidden="true">/</span><a href="../ejemplos.html#${slug(e.cat)}">${cat}</a></nav><h1>${e.titulo}</h1><p class="guia">${e.resumen}</p>
<div class="fila"><a class="boton" href="../simulador.html?p=${e.slug}">${ic('simulador')}Probar en el simulador</a><button class="claro" data-copiar="#codigo">${ic('copiar')}<span>Copiar el código</span></button><a class="boton claro" href="${e.n}.ino" download>${ic('descargar')}Descargar .ino</a></div>
<div class="ejemplo"><div><h2 id="montaje">Montaje</h2>${e.fuente ? '<p class="nota"><b>Necesita fuente externa.</b> Conecta 5 V en J1 y comprueba antes la polaridad.</p>' : ''}${lista(e.montaje, 'ol', 'pasos')}
<h2 id="observa">Qué debes observar</h2><p>${esc(e.observa)}</p><h2 id="codigo-t">Código</h2><p>En Arduino IDE: <i>Archivo, Ejemplos, KitSoldadura, ${e.cat}, ${e.n}</i>.</p><pre tabindex="0"><code id="codigo">${resaltar(e.ino)}</code></pre>
<h2 id="idea">Cómo funciona</h2><p>${esc(e.idea)}</p><h2 id="retos">Retos</h2>${e.retos.map(([t, p]) => `<details><summary>${esc(t)}</summary><p>${esc(p)}</p></details>`).join('')}
${e.fallas.length ? `<h2 id="fallas">Si no funciona</h2><dl class="fallas">${e.fallas.map(([t, p]) => `<dt>${esc(t)}</dt><dd>${esc(p)}</dd>`).join('')}</dl>` : ''}</div>
<aside class="lateral">${placaSVG({ partes: e.partes, titulo: 'Componentes usados: ' + e.partes.join(', ') })}<p>Usa ${e.partes.join(', ')}.</p>
${e.ajustes.length ? `<h2>Ajusta la placa</h2>${lista(e.ajustes)}` : ''}${e.materiales ? `<h2>Materiales adicionales</h2>${lista(e.materiales)}` : ''}${e.librerias ? `<h2>Bibliotecas</h2>${lista(e.librerias)}` : ''}<p>Nivel: ${NIVEL[e.nivel].toLowerCase()}.</p>
<h2>Tu avance</h2><ul class="validar"><li><label><input type="checkbox" data-guardar="sim:${e.slug}"> Funciona en el simulador</label></li><li><label><input type="checkbox" data-guardar="placa:${e.slug}"> Funciona en mi placa</label></li></ul></aside></div>
<nav class="anterior" aria-label="Otros ejemplos">${a ? `<a href="${a.slug}.html">${ic('izquierda')}<span><small>Anterior</small>${a.titulo}</span></a>` : '<span></span>'}${s ? `<a class="sig" href="${s.slug}.html"><span><small>Siguiente</small>${s.titulo}</span>${ic('derecha')}</a>` : ''}</nav>`, { raiz: '../', activo: 'ejemplos.html', desc: e.resumen });
  fs.writeFileSync(path.join(OUT, 'ejemplos', e.n + '.ino'), e.ino);
});

// ---- simulador ----
const sel = (k, t, ops) => `<div class="conexion"><label for="c-${k}">${t}</label><select id="c-${k}" data-conector="${k}">${ops.map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select></div>`;
const N = ['nada', 'Nada'], ana = [['ldr', 'Módulo LDR'], ['tmp36', 'Temperatura TMP36'], ['suelo', 'Humedad del suelo'], ['gas', 'Sensor de gas'], ['generico', 'Voltaje ajustable']];
const des = (k, t, min, max, u, esc = 1) => `<label class="deslizador" data-ver="${k}"><span>${t}</span><input type="range" min="${min}" max="${max}" data-valor="${k}" data-escala="${esc}" data-unidad="${u}"><output></output></label>`;
const servo = n => `<div class="modulo" data-ver="servo${n}" id="servo${n}"><h3>Servo ${n}</h3><svg viewBox="0 0 120 90" aria-hidden="true"><path d="M14 60a46 46 0 0 1 92 0" fill="none" stroke="#8fa39a" stroke-width="2" stroke-dasharray="3 5"/><rect x="36" y="46" width="48" height="40" rx="4" fill="#1f5fa6"/><g class="brazo"><rect x="55" y="14" width="10" height="52" rx="5" fill="#fff" stroke="#14231d" stroke-width="2"/></g><circle cx="60" cy="60" r="7" fill="#d9a93f"/></svg><output></output></div>`;
pagina('simulador.html', 'Simulador', `<div id="simulador"><div class="barra"><h1>Simulador de la placa</h1><label>Programa<select id="programa"><option value="">Mi archivo .hex</option>${Object.entries(CATEGORIAS).map(([k, [n]]) => `<optgroup label="${n}">${ejemplos.filter(e => e.cat === k).map(e => `<option value="${e.slug}">${e.titulo}</option>`).join('')}</optgroup>`).join('')}</select></label>
<span><input type="file" id="archivo" accept=".hex"><label for="archivo" class="boton claro">${ic('abrir')}Abrir mi .hex</label></span><button id="correr" disabled>${ic('pausa')}<span>Pausar</span></button><button id="reiniciar" class="claro" disabled>${ic('reiniciar')}Reiniciar</button><span id="tiempo"></span></div>
<p id="sim-error" role="alert" hidden></p><ul id="avisos" role="status" hidden></ul>
<div class="mesa"><div class="col">${placaSVG({ interactiva: true, clase: 'interactiva' })}
<div class="mandos"><button class="claro" data-boton="sw1">SW1</button><button class="claro" data-boton="sw3">SW3</button><button class="claro" data-boton="sw4">SW4</button><label><input type="checkbox" data-conmuta="dip1"> DIP 1 ON</label><label><input type="checkbox" data-conmuta="dip2"> DIP 2 ON</label><label>R11 <input type="range" min="0" max="100" data-valor="pot" data-escala="100" data-unidad=" %"><output></output></label></div>
<div id="info"><p>Presiona los botones, gira el potenciómetro arrastrándolo y quita o pon los puentes con un clic. Toca otro componente para saber qué hace.</p></div></div>
<div class="col"><section class="panel" id="guia-prog"></section>
<section class="panel"><h2>Módulos conectados</h2><p id="sin-modulos">No hay módulos. Agrégalos en «Conexiones».</p><div class="modulos">
<div class="modulo ancho2" data-ver="lcd"><div id="lcd" role="img"></div></div>
<div class="ancho2">${des('luz', 'Luz', 0, 100, ' %')}${des('temp', 'Temperatura', 0, 50, ' °C')}${des('humedad', 'Humedad', 20, 90, ' %')}${des('distancia', 'Distancia', 2, 450, ' cm')}${des('suelo', 'Suelo', 0, 100, ' %')}${des('gas', 'Gas', 0, 100, ' %')}${des('generico', 'Señal', 0, 100, ' %')}</div>
${servo(1)}${servo(2)}
<div class="modulo" data-ver="motor" id="motor"><h3>Motor DC</h3><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="none" stroke="#8fa39a" stroke-width="2"/><g class="aspas">${[0, 120, 240].map(a => `<path transform="rotate(${a} 60 60)" d="M60 60C44 44 48 18 60 12c14 8 14 34 0 48Z" fill="#b3261e"/>`).join('')}</g><circle cx="60" cy="60" r="8" fill="#14231d"/></svg><output></output></div>
<div class="modulo" data-ver="rele" id="rele"><h3>Relé</h3><svg viewBox="0 0 120 80" aria-hidden="true"><path d="M5 60H35M85 60H115M85 30H115" stroke="#14231d" stroke-width="4"/><path class="contacto" d="M35 60L85 60" stroke="#b3261e" stroke-width="6"/><circle cx="35" cy="60" r="5"/><circle cx="85" cy="60" r="5"/><circle cx="85" cy="33" r="5"/></svg><output></output></div>
<div class="modulo ancho2" data-ver="bluetooth"><h3>Celular por Bluetooth</h3><pre class="consola" id="bt-texto" tabindex="0"></pre><form class="envio" id="bt-form"><input type="text" name="texto" aria-label="Mensaje por Bluetooth" placeholder="Prueba con 1" autocomplete="off"><button>${ic('enviar')}Enviar</button></form></div>
<div class="modulo ancho2" data-ver="microsd"><h3>Archivos de la microSD</h3><ul id="archivos"></ul></div></div></section>
<section class="panel"><h2>Monitor serie</h2><pre class="consola" id="serie" tabindex="0" aria-label="Salida del monitor serie"></pre><form class="envio" id="serie-form"><input type="text" name="texto" aria-label="Mensaje para el Nano" autocomplete="off"><button>${ic('enviar')}Enviar</button><button type="button" class="claro" id="serie-limpiar">${ic('limpiar')}Limpiar</button></form></section>
<section class="panel"><details open id="conexiones"><summary>Conexiones</summary><div class="puentes"><label><input type="checkbox" data-puente="fuente"> Fuente de 5 V en J1</label><label><input type="checkbox" data-puente="jp1"> JP1</label><label><input type="checkbox" data-puente="jp2"> JP2</label><label><input type="checkbox" data-puente="jp3"> JP3</label></div>
<div class="conexiones">${sel('j8', 'J8, Sensor 1', [N, ...ana, ['dht11', 'DHT11'], ['hcsr04', 'HC-SR04 (usa J9)']])}${sel('j9', 'J9, Sensor 2', [N, ...ana, ['dht11', 'DHT11'], ['eco', 'ECHO del HC-SR04']]).replace('value="eco"', 'value="eco" hidden')}${sel('j12', 'J12, Sensor 3', [N, ...ana])}
${sel('j3', 'J3, pantalla', [N, ['lcd', 'LCD 16x2 I2C']])}${sel('dirLcd', 'Dirección LCD', [[39, '0x27'], [63, '0x3F']])}${sel('j4', 'J4, relé', [N, ['rele', 'Módulo relé']])}${sel('releActivo', 'El relé activa con', [['LOW', 'LOW'], ['HIGH', 'HIGH']])}
${sel('j10', 'J10, servo 1', [N, ['servo', 'Servo']])}${sel('j11', 'J11, servo 2', [N, ['servo', 'Servo']])}${sel('j2', 'J2, motor', [N, ['motor', 'Motor DC']])}${sel('j13', 'J13, Bluetooth', [N, ['bluetooth', 'HC-05 o HC-06']])}${sel('j14', 'J14, microSD', [N, ['microsd', 'Módulo microSD']])}</div></details>
<details id="pines"><summary>Pines en vivo</summary><div class="tabla"><table><thead><tr><th>Pin</th><th>Modo</th><th>Estado</th></tr></thead><tbody></tbody></table></div></details></section></div></div>
<h2>Prueba tu propio programa</h2><ol class="pasos"><li>En Arduino IDE elige la placa Arduino Nano y usa <i>Programa, Exportar binario compilado</i>.</li><li>Arrastra a esta página el archivo <code>.ino.hex</code> de la carpeta del programa. No uses el que dice <code>with_bootloader</code>.</li><li>Conecta aquí los mismos módulos y comprueba el resultado. Después carga el programa en tu placa.</li></ol>
<p class="nota">El archivo se queda en tu computador: el simulador no lo envía a ningún servidor. Tampoco detecta soldaduras frías, cables flojos ni fuentes insuficientes.</p></div>`, { css: ['simulador.css'], scripts: ['js/datos.js', ...SIM] });

// ---- version para imprimir (origen del PDF) ----
const tomo = [];
const cap = (id, t, html, sub = false) => { tomo.push([id, t, sub]); return `<section class="${sub ? 'sub' : 'cap'}" id="p-${id}"><${sub ? 'h2' : 'h1'}><span class="ancla">§${id}§</span>${t}</${sub ? 'h2' : 'h1'}>${html}</section>`; };
const bajar = h => h.replace(/<(\/?)h2/g, '<$1h3');
const cuerpoImp = cap('placa', 'La placa', `<p>Mide 100 × 100 mm. Los componentes están agrupados por función y cada conector lleva impreso el nombre de sus pines.</p><div class="mapa">${placaSVG()}</div><h3>Reglas de alimentación y seguridad</h3>${fragmento('seguridad', SITIO.url)}<h3 class="salto">Mapa de pines</h3>${tablaPines}`)
  + cap('componentes', 'Función de cada componente', Object.entries(ZONAS).map(([z, { nombre }]) => `<h3>${nombre}</h3>` + tabla(['Ref.', 'Valor', 'Función'], COMPONENTES.filter(c => c.zona === z).map(c => [c.id, c.valor, `<b>${c.nombre}${c.pin ? ` (${c.pin})` : ''}.</b> ${c.texto}`]))).join(''))
  + cap('armado', 'Armado y soldadura', bajar(fragmento('armado', SITIO.url)))
  + cap('inicio', 'Primeros pasos', bajar(fragmento('inicio', SITIO.url)))
  + cap('combinar', 'Combinar módulos', `<p>Estas parejas comparten pines y no deben usarse a la vez.</p>${tabla(['Elemento', 'No combinar con', 'Pines'], USOS.flatMap((u, i) => USOS.slice(i + 1).map(w => [u, w, u.pines.filter(p => w.pines.includes(p))]).filter(x => x[2].length).map(([u, w, p]) => [u.nombre, w.nombre, p.join(', ')])))}<h3>Ajustes por módulo</h3>${tabla(['Módulo', 'Antes de usarlo'], USOS.filter(u => u.pide || u.fuente).map(u => [u.nombre, [...(u.pide || []), ...(u.fuente ? ['Conecta 5 V en J1.'] : [])].join(' ')]))}`)
  + Object.entries(CATEGORIAS).map(([k, [n, , d]]) => cap(slug(k), 'Ejemplos: ' + n, `<p>${d}</p>` + ejemplos.filter(e => e.cat === k).map(e => cap(e.slug, e.titulo, `<div class="ej-cab"><div><p><b>${e.resumen}</b></p><p>Nivel ${NIVEL[e.nivel].toLowerCase()}. Usa ${e.partes.join(', ')}.</p>${e.ajustes.length ? `<h3>Ajusta la placa</h3>${lista(e.ajustes)}` : ''}${e.materiales ? `<h3>Materiales adicionales</h3>${lista(e.materiales)}` : ''}${e.librerias ? `<p><b>Bibliotecas:</b> ${e.librerias.join(', ')}.</p>` : ''}<h3>Montaje</h3>${e.fuente ? '<p><b>Necesita 5 V en J1.</b> Comprueba antes la polaridad.</p>' : ''}${lista(e.montaje, 'ol')}</div><div>${placaSVG({ partes: e.partes })}<p class="enlace">Pruébalo en el simulador:<br><a href="${SITIO.url}simulador.html?p=${e.slug}">${SITIO.url}simulador.html?p=${e.slug}</a></p></div></div><h3>Qué debes observar</h3><p>${esc(e.observa)}</p><h3>Código</h3><pre><code>${resaltar(e.ino)}</code></pre><h3>Cómo funciona</h3><p>${esc(e.idea)}</p><h3>Retos</h3><ul>${e.retos.map(([t, p]) => `<li><b>${esc(t)}</b> ${esc(p)}</li>`).join('')}</ul>${e.fallas.length ? `<h3>Si no funciona</h3><ul>${e.fallas.map(([t, p]) => `<li><b>${esc(t)}.</b> ${esc(p)}</li>`).join('')}</ul>` : ''}`, true)).join(''))).join('')
  + cap('ayuda', 'Ayuda y glosario', bajar(fragmento('ayuda', SITIO.url)));
let paginas = {}; const fp = path.join(R, 'herramientas/.paginas.json'); if (fs.existsSync(fp)) paginas = JSON.parse(fs.readFileSync(fp));
// Los capitulos se registran despues que sus ejemplos: se reordena por posicion en el documento.
tomo.sort((a, b) => cuerpoImp.indexOf(`id="p-${a[0]}"`) - cuerpoImp.indexOf(`id="p-${b[0]}"`));
fs.mkdirSync(path.join(R, 'impresion'), { recursive: true });
fs.writeFileSync(path.join(R, 'impresion/manual.html'), `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Manual Kit de Soldadura V1</title><link rel="stylesheet" href="../diseno/css/sitio.css"><link rel="stylesheet" href="../diseno/css/placa.css"><link rel="stylesheet" href="../diseno/css/imprimir.css"></head><body>
<section class="tapa"><h1>Kit de Soldadura V1</h1><p>Manual de uso, armado y programación con Arduino Nano</p>${placaSVG()}<div class="autor-tapa"><img src="../contenido/marca/logo.png" alt=""><p class="pie-tapa"><b>${SITIO.autor}</b><br>${SITIO.institucion}, ${SITIO.anio}<br>Versión interactiva y simulador: <a href="${SITIO.url}">${SITIO.url}</a></p></div></section>
<section class="indice"><h1>Contenido</h1><ol>${tomo.map(([id, t, s]) => `<li class="${s ? 's' : 'c'}"><a href="#p-${id}">${t}</a><i></i><span>${paginas[id] ?? ''}</span></li>`).join('')}</ol></section>${cuerpoImp}</body></html>`);
console.log(`Sitio generado: ${ejemplos.length} ejemplos, ${COMPONENTES.length} componentes`);
