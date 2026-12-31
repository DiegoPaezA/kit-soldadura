// Conecta el dibujo de la placa con el nucleo del simulador.
(() => {
  const D = () => KitSim.D;

  class PlacaViva {
    constructor(svg, opciones = {}) {
      this.svg = svg; this.op = opciones; this.sim = null; this.corriendo = false; this.brillo = {};
      this.config = { ...KitSim.CONFIG }; this.entradas = { ...KitSim.ENTRADAS };
      this.tarjeta = new TarjetaSD();
      this.el = id => svg.querySelector(`[data-id="${id}"]`);
      this.eventos(); this.pintarFijo();
      this.cuadro = this.cuadro.bind(this);
    }
    cargar(hex, config) {
      if (config) this.config = { ...KitSim.CONFIG, ...config };
      const sim = new KitSim(hex, { config: this.config, entradas: this.entradas, tarjeta: this.tarjeta });
      sim.alSerial = b => this.op.alSerial?.(b); sim.alBluetooth = b => this.op.alBluetooth?.(b);
      this.sim = sim; this.pintarFijo(); this.op.alCambiar?.();
    }
    reiniciar() { this.sim?.reiniciar(); this.op.alReiniciar?.(); }
    correr(si) {
      if (this.corriendo === si) return;
      this.corriendo = si; this.antes = performance.now(); this.credito = 0; this.velocidad = 1;
      if (si) requestAnimationFrame(this.cuadro);
    }
    cuadro(ahora) {
      if (!this.corriendo) return;
      const dt = Math.min(0.05, Math.max(0, (ahora - this.antes) / 1000)); this.antes = ahora;
      if (this.sim && dt > 0) {
        const limite = performance.now() + 24, total = dt * KitSim.HZ * (this.op.ritmo ?? 1); let hechos = 0;
        try {
          while (hechos < total && performance.now() < limite) { const n = Math.min(40000, total - hechos); this.sim.correr(n); hechos += n; }
        } catch (e) { this.corriendo = false; this.op.alError?.(e); return; }
        this.velocidad = this.velocidad * 0.95 + hechos / total * 0.05;
        this.pintar();
      }
      requestAnimationFrame(this.cuadro);
    }
    pintar() {
      const l = this.sim.leds();
      for (const [k, v] of Object.entries(l)) {
        const b = this.brillo[k] = (this.brillo[k] ?? 0) * 0.35 + v * 0.65;
        const vis = b < 0.004 ? 0 : Math.sqrt(b), g = this.el(k);
        g.querySelector('.brillo').style.opacity = vis; g.querySelector('.halo').style.opacity = vis * 0.8;
      }
      this.op.alPintar?.(this.sim);
    }
    pintarFijo() {
      const e = this.entradas, c = this.config;
      for (const [id, k] of [['SW1', 'sw1'], ['SW3', 'sw3'], ['SW4', 'sw4']]) { this.el(id).classList.toggle('pulsado', e[k]); this.el(id).setAttribute('aria-pressed', e[k]); }
      for (const g of this.svg.querySelectorAll('.via')) g.querySelector('.palanca').style.transform = e[g.dataset.dip] ? 'translateY(-36px)' : '';
      for (const id of ['JP1', 'JP2', 'JP3']) { this.el(id).classList.toggle('sin-puente', !c[id.toLowerCase()]); }
      const p = this.el('R11').querySelector('.perilla'); p.setAttribute('transform', `translate(185 1588) rotate(${-135 + 270 * e.pot})`);
      for (const [id, k] of Object.entries({ J1: 'fuente', J2: 'j2', J3: 'j3', J4: 'j4', J8: 'j8', J9: 'j9', J10: 'j10', J11: 'j11', J12: 'j12', J13: 'j13', J14: 'j14' })) this.el(id).classList.toggle('conectado', c[k] === true || (typeof c[k] === 'string' && c[k] !== 'nada'));
    }
    mover(x) { Object.assign(this.entradas, x); this.sim?.mover(x); this.pintarFijo(); this.op.alCambiar?.(); }
    configurar(x) { Object.assign(this.config, x); this.sim?.configurar(x); this.pintarFijo(); this.op.alCambiar?.(); }

    eventos() {
      const svg = this.svg, botones = { SW1: 'sw1', SW3: 'sw3', SW4: 'sw4' };
      let presionado = null, giro = null;
      const comp = e => e.target.closest?.('.comp');
      const accion = (g, objetivo) => {
        const id = g.dataset.id;
        if (id.startsWith('JP')) this.configurar({ [id.toLowerCase()]: !this.config[id.toLowerCase()] });
        else if (id === 'SW2') { const k = objetivo?.closest?.('.via')?.dataset.dip; if (k) this.mover({ [k]: !this.entradas[k] }); }
        else if (id === 'U1' && objetivo?.closest?.('.reset')) this.reiniciar();
        this.op.alTocar?.(id);
      };
      svg.addEventListener('pointerdown', e => {
        const g = comp(e); if (!g) return;
        const id = g.dataset.id;
        if (botones[id] || id === 'R11') this.op.alTocar?.(id);
        if (botones[id]) { presionado = botones[id]; svg.setPointerCapture(e.pointerId); this.mover({ [presionado]: true }); }
        if (id === 'R11') { giro = { y: e.clientY, x: e.clientX, v: this.entradas.pot }; svg.setPointerCapture(e.pointerId); e.preventDefault(); }
      });
      svg.addEventListener('pointermove', e => { if (giro) this.mover({ pot: Math.max(0, Math.min(1, giro.v + (e.clientX - giro.x - (e.clientY - giro.y)) / 160)) }); });
      const soltar = () => { if (presionado) { this.mover({ [presionado]: false }); presionado = null; } giro = null; };
      svg.addEventListener('pointerup', soltar); svg.addEventListener('pointercancel', soltar);
      svg.addEventListener('click', e => { const g = comp(e); if (g) accion(g, e.target); });
      svg.addEventListener('keydown', e => {
        const g = comp(e); if (!g) return; const id = g.dataset.id;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (botones[id]) { if (!e.repeat) this.mover({ [botones[id]]: true }); } else if (id === 'SW2') { const n = !(this.entradas.dip1); this.mover({ dip1: n }); } else accion(g, null); }
        if (id === 'R11' && /^Arrow/.test(e.key)) { e.preventDefault(); this.mover({ pot: Math.max(0, Math.min(1, this.entradas.pot + (/Up|Right/.test(e.key) ? .05 : -.05))) }); }
      });
      svg.addEventListener('keyup', e => { const id = comp(e)?.dataset.id; if (botones[id]) this.mover({ [botones[id]]: false }); });
      svg.addEventListener('focusout', soltar);
    }
  }
  globalThis.PlacaViva = PlacaViva;

  // ---- pagina del simulador -----------------------------------------------
  const raiz = document.getElementById('simulador');
  if (!raiz) return;
  const $ = s => raiz.querySelector(s), $$ = s => [...raiz.querySelectorAll(s)];
  const params = new URLSearchParams(location.search);
  let serie = '', bt = '', cola = '', colaBT = '', ultimoPanel = 0, archivosPrevios = '';
  const dec = new TextDecoder();

  const placa = new PlacaViva($('.placa'), {
    alSerial: b => { cola += String.fromCharCode(b); }, alBluetooth: b => { colaBT += String.fromCharCode(b); },
    alCambiar: () => sincronizar(), alPintar: s => paneles(s), alReiniciar: () => limpiarSerie(),
    alTocar: id => informar(id),
    alError: e => mostrarError('El programa ejecutó una instrucción que el simulador no reconoce. ' + e.message)
  });
  globalThis.placaViva = placa;

  const mostrarError = t => { const m = $('#sim-error'); m.textContent = t; m.hidden = !t; };
  function limpiarSerie() { serie = bt = cola = colaBT = ''; $('#serie').textContent = ''; $('#bt-texto').textContent = ''; }

  // Datos de cada componente, escritos por el generador.
  const INFO = globalThis.KIT_COMPONENTES || {};
  function informar(id) {
    const k = INFO[id]; if (!k) return;
    $('#info').innerHTML = `<b>${id}: ${k.nombre}</b> <span>${k.valor}${k.pin ? ', ' + k.pin : ''}</span><p>${k.texto}</p>`;
    const s = $(`[data-conector="${id.toLowerCase()}"]`); if (s) { s.closest('.conexion').classList.add('aviso-foco'); setTimeout(() => s.closest('.conexion').classList.remove('aviso-foco'), 1200); s.closest('details').open = true; }
  }

  function sincronizar() {
    const c = placa.config, e = placa.entradas;
    for (const s of $$('[data-conector]')) s.value = c[s.dataset.conector];
    for (const i of $$('[data-puente]')) i.checked = c[i.dataset.puente];
    for (const i of $$('[data-conmuta]')) i.checked = e[i.dataset.conmuta];
    for (const i of $$('[data-valor]')) { const f = +i.dataset.escala || 1; i.value = e[i.dataset.valor] * f; i.nextElementSibling.textContent = Math.round(i.value) + i.dataset.unidad; }
    $('[data-conector="j9"]').disabled = c.j8 === 'hcsr04';
    $('[data-conector="dirLcd"]').closest('.conexion').hidden = c.j3 !== 'lcd'; $('[data-conector="releActivo"]').closest('.conexion').hidden = c.j4 !== 'rele';
    const en = (...t) => ['j8', 'j9', 'j12'].some(k => t.includes(c[k]));
    const ver = { luz: en('ldr'), temp: en('tmp36', 'dht11'), humedad: en('dht11'), distancia: c.j8 === 'hcsr04', suelo: en('suelo'), gas: en('gas'), generico: en('generico'),
      lcd: c.j3 === 'lcd', servo1: c.j10 === 'servo', servo2: c.j11 === 'servo', motor: c.j2 === 'motor', rele: c.j4 === 'rele', bluetooth: c.j13 === 'bluetooth', microsd: c.j14 === 'microsd' };
    for (const el of $$('[data-ver]')) el.hidden = !ver[el.dataset.ver];
    $('#sin-modulos').hidden = Object.values(ver).some(Boolean);
  }

  function pintarLCD(lcd) {
    const caja = $('#lcd'); caja.classList.toggle('luz', lcd.luz);
    if (caja.version === lcd.version && caja.lcd === lcd) return; caja.version = lcd.version; caja.lcd = lcd;
    caja.setAttribute('aria-label', 'LCD: ' + lcd.texto(0) + ' / ' + lcd.texto(1));
    caja.innerHTML = [0, 1].map(f => lcd.codigos(f).map(c => {
      if (c < 16) { let r = ''; for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) if (lcd.cg[(c & 7) * 8 + y] >> (4 - x) & 1) r += `<rect x="${x}" y="${y}" width="1" height="1"/>`; return `<i><svg viewBox="0 0 5 8">${r}</svg></i>`; }
      const t = c === 0xDF ? '°' : c === 0xFF ? '█' : c < 32 ? ' ' : String.fromCharCode(c);
      return `<i>${t.replace('&', '&amp;').replace('<', '&lt;')}</i>`;
    }).join('')).join('');
  }
  const agregar = (el, texto) => { const abajo = el.scrollHeight - el.scrollTop - el.clientHeight < 40; el.textContent = texto; if (abajo) el.scrollTop = el.scrollHeight; };

  function paneles(s) {
    if (placa.config.j3 === 'lcd') pintarLCD(s.lcd);
    for (const [i, k] of [[1, 'j10'], [2, 'j11']]) if (placa.config[k] === 'servo') { $(`#servo${i} .brazo`).setAttribute('transform', `rotate(${90 - s.servos[k].angulo} 60 60)`); $(`#servo${i} output`).textContent = Math.round(s.servos[k].angulo) + '°'; }
    if (placa.config.j2 === 'motor') { $('#motor .aspas').setAttribute('transform', `rotate(${s.fase % 360} 60 60)`); $('#motor output').textContent = Math.round(s.motor * 100) + ' %'; }
    if (placa.config.j4 === 'rele') { const r = s.rele(); $('#rele').classList.toggle('activo', r); $('#rele output').textContent = r ? 'Activado' : 'En reposo'; }
    const t = performance.now(); if (t - ultimoPanel < 120) return; ultimoPanel = t;
    if (cola) { serie = (serie + cola.replace(/\r/g, '')).slice(-12000); cola = ''; agregar($('#serie'), serie); }
    if (colaBT) { bt = (bt + colaBT.replace(/\r/g, '')).slice(-4000); colaBT = ''; agregar($('#bt-texto'), bt); }
    const a = s.avisos(), caja = $('#avisos'), html = a.map(x => `<li>${x}</li>`).join('');
    if (caja.dataset.h !== html) { caja.dataset.h = html; caja.innerHTML = html; caja.hidden = !a.length; }
    $('#tiempo').textContent = s.segundos().toFixed(1) + ' s' + (placa.velocidad < 0.9 ? `, a ${Math.round(placa.velocidad * 100)} % de la velocidad real` : '');
    if (placa.config.j14 === 'microsd') {
      const l = s.sd.archivos(), h = l.map(f => `<li><button type="button" data-archivo="${f.nombre}">${f.nombre}</button> ${f.tam} bytes</li>`).join('') || '<li>La tarjeta está vacía.</li>';
      if (h !== archivosPrevios) $('#archivos').innerHTML = archivosPrevios = h;
    }
    if ($('#pines').open) $('#pines tbody').innerHTML = KitSim.PINES.slice(2).map((n, i) => {
      const p = i + 2, analog = p > 19;
      const m = analog ? null : s.pin[p], v = p >= 16 && p <= 17 && s.config[p === 16 ? 'j8' : 'j9'] !== 'nada' ? s.voltios(p - 14) : analog ? s.voltios(p - 14) : null;
      const uso = analog ? 'Analógica' : ['Salida', 'Salida', 'Entrada', 'Entrada con pull-up'][m.modo];
      const val = analog || (m.modo > 1 && v !== null && v !== undefined) ? (v === null ? 'sin conectar' : v.toFixed(2) + ' V') : m.nivel ? 'HIGH' : 'LOW';
      return `<tr><th>${n}</th><td>${uso}</td><td class="${val}">${val}</td></tr>`;
    }).join('');
  }

  // ---- programas ----
  const cargados = globalThis.KIT_PROGRAMAS = globalThis.KIT_PROGRAMAS || {};
  function traer(slug) {
    return cargados[slug] ? Promise.resolve(cargados[slug]) : new Promise((ok, mal) => {
      const s = document.createElement('script'); s.src = `programas/${slug}.js`; s.onload = () => ok(cargados[slug]); s.onerror = () => mal(new Error('No se pudo abrir el programa ' + slug)); document.head.append(s);
    });
  }
  async function elegir(slug, configExtra) {
    try {
      const p = await traer(slug); limpiarSerie(); mostrarError('');
      placa.cargar(p.hex, configExtra || p.config); $('#programa').value = slug;
      $('#guia-prog').innerHTML = `<h2>${p.titulo}</h2><p>${p.resumen}</p><p><b>Qué observar:</b> ${p.observa}</p><p><a class="con-ic" href="ejemplos/${slug}.html">${kitIcono('codigo')}Abrir la guía y el código</a></p>`;
      history.replaceState(null, '', configExtra ? location.search : '?p=' + slug); arrancar(true);
    } catch (e) { mostrarError(e.message); }
  }
  function arrancar(si) { placa.correr(si); kitBoton($('#correr'), si ? 'pausa' : 'correr', si ? 'Pausar' : 'Continuar'); $('#correr').disabled = $('#reiniciar').disabled = !placa.sim; }

  async function abrirArchivo(f) {
    if (!f) return;
    try {
      const txt = await f.text(); KitSim.leerHex(txt);
      if (/with_bootloader/.test(f.name)) throw new Error('Elige el archivo .hex que no dice «with_bootloader».');
      limpiarSerie(); mostrarError(''); placa.cargar(txt); $('#programa').value = '';
      const h = document.createElement('div'); h.innerHTML = '<h2></h2><p>Este es tu programa compilado. Conecta los módulos que usa y compara el resultado con tu placa.</p>'; h.firstChild.textContent = f.name; $('#guia-prog').replaceChildren(h); arrancar(true);
    } catch (e) { mostrarError(e.message); }
  }

  raiz.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'programa') t.value && elegir(t.value);
    else if (t.id === 'archivo') { abrirArchivo(t.files[0]); t.value = ''; }
    else if (t.dataset.puente) placa.configurar({ [t.dataset.puente]: t.checked });
    else if (t.dataset.conmuta) placa.mover({ [t.dataset.conmuta]: t.checked });
    else if (t.dataset.conector) {
      const k = t.dataset.conector, x = { [k]: k === 'dirLcd' ? +t.value : t.value };
      if (k === 'j8') { if (t.value === 'hcsr04') x.j9 = 'eco'; else if (placa.config.j9 === 'eco') x.j9 = 'nada'; }
      placa.configurar(x);
    }
  });
  raiz.addEventListener('input', e => { const t = e.target; if (t.dataset.valor) placa.mover({ [t.dataset.valor]: t.value / (+t.dataset.escala || 1) }); });
  for (const b of $$('[data-boton]')) {
    const k = b.dataset.boton, f = v => () => { if (placa.entradas[k] !== v) placa.mover({ [k]: v }); b.classList.toggle('pulsado', v); };
    b.addEventListener('pointerdown', f(true)); for (const x of ['pointerup', 'pointerleave', 'pointercancel', 'blur']) b.addEventListener(x, f(false));
    b.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); f(true)(); } }); b.addEventListener('keyup', f(false));
  }
  $('#correr').onclick = () => arrancar(!placa.corriendo);
  $('#reiniciar').onclick = () => { placa.reiniciar(); arrancar(true); };
  $('#serie-form').onsubmit = e => { e.preventDefault(); const i = e.target.elements.texto; placa.sim?.enviarSerial(i.value + '\n'); i.value = ''; };
  $('#bt-form').onsubmit = e => { e.preventDefault(); const i = e.target.elements.texto; placa.sim?.enviarBluetooth(i.value); i.value = ''; };
  $('#serie-limpiar').onclick = () => { serie = ''; $('#serie').textContent = ''; };
  $('#archivos').onclick = e => {
    const n = e.target.dataset.archivo; if (!n) return;
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([placa.tarjeta.leer(n)], { type: 'text/csv' })); a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  for (const ev of ['dragover', 'drop']) document.addEventListener(ev, e => { e.preventDefault(); if (ev === 'drop') abrirArchivo(e.dataTransfer.files[0]); });

  // ?p=ejemplo abre un programa; ?j3=lcd&... abre solo las conexiones.
  const extra = {};
  for (const [k, v] of params) if (k in KitSim.CONFIG) extra[k] = v === 'true' ? true : v === 'false' ? false : k === 'dirLcd' ? +v : v;
  const opciones = [...$('#programa').options].map(o => o.value), pedido = params.get('p');
  if (Object.keys(extra).length) elegir('autodiagnostico', extra); else elegir(opciones.includes(pedido) && pedido ? pedido : 'secuencia');
})();
