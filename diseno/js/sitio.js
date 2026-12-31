// Interaccion comun del manual: explorador, filtros, copiar, avance y planificador.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const guardar = (k, v) => { try { localStorage.setItem('kit:' + k, JSON.stringify(v)); } catch { /* modo privado */ } };
  const leer = (k, d) => { try { return JSON.parse(localStorage.getItem('kit:' + k)) ?? d; } catch { return d; } };

  const menu = $('#menu-boton');
  if (menu) menu.onclick = () => { const a = menu.getAttribute('aria-expanded') !== 'true'; menu.setAttribute('aria-expanded', a); $('#menu').classList.toggle('abierto', a); kitBoton(menu, a ? 'cerrar' : 'menu', a ? 'Cerrar' : 'Menú'); };

  for (const b of $$('[data-copiar]')) b.onclick = async () => {
    const codigo = $(b.dataset.copiar).textContent;
    try { await navigator.clipboard.writeText(codigo); kitBoton(b, 'bien', 'Código copiado'); }
    catch { getSelection().selectAllChildren($(b.dataset.copiar)); kitBoton(b, 'copiar', 'Seleccionado: pulsa Ctrl+C'); }
    setTimeout(() => { kitBoton(b, 'copiar', 'Copiar el código'); }, 1800);
  };

  for (const i of $$('input[data-guardar]')) { i.checked = leer(i.dataset.guardar, false); i.addEventListener('change', () => { guardar(i.dataset.guardar, i.checked); avance(); }); }
  function avance() {
    for (const c of $$('[data-avance]')) { const t = $$(`input[data-guardar^="${c.dataset.avance}"]`); c.textContent = `${t.filter(x => x.checked).length} de ${t.length} pasos`; }
    for (const e of $$('[data-ejemplo]')) { const s = leer('sim:' + e.dataset.ejemplo, false), p = leer('placa:' + e.dataset.ejemplo, false), m = $('.marca-avance', e); if (m) m.innerHTML = p ? kitIcono('bien') + 'Validado en la placa' : s ? kitIcono('simulador') + 'Probado en el simulador' : ''; }
  }
  avance();

  // Catalogo
  const filtros = $('#filtros');
  if (filtros) {
    const aplicar = () => {
      const cat = filtros.elements.categoria.value, niv = filtros.elements.nivel.value, sinModulos = filtros.elements.solo.checked, q = filtros.elements.q.value.trim().toLowerCase();
      let n = 0;
      for (const e of $$('[data-ejemplo]')) { const ok = (!cat || e.dataset.cat === cat) && (!niv || e.dataset.nivel === niv) && (!sinModulos || e.dataset.extra === '0') && (!q || e.textContent.toLowerCase().includes(q)); e.hidden = !ok; n += ok; }
      for (const s of $$('.grupo-ej')) s.hidden = !$$('[data-ejemplo]', s).some(e => !e.hidden);
      $('#cuenta').textContent = n ? `${n} ${n === 1 ? 'ejemplo' : 'ejemplos'}` : 'Ningún ejemplo coincide. Quita algún filtro.';
    };
    filtros.addEventListener('input', aplicar); filtros.onsubmit = e => e.preventDefault(); aplicar();
  }

  // Explorador de la placa
  const ficha = $('#ficha');
  if (ficha) {
    const mapa = $('.explorador .placa');
    const mostrar = id => {
      const k = KIT_COMPONENTES[id]; if (!k) return;
      for (const g of $$('.comp', mapa)) g.classList.toggle('sel', g.dataset.id === id);
      mapa.classList.add('con-seleccion');
      ficha.innerHTML = `<h2>${id}: ${k.nombre}</h2><dl><dt>Valor</dt><dd>${k.valor}</dd>${k.pin ? `<dt>Pin</dt><dd>${k.pin}</dd>` : ''}<dt>Zona</dt><dd>${k.zona}</dd></dl><p>${k.texto}</p>` + (k.ejemplos.length ? `<h3>Ejemplos que lo usan</h3><ul>${k.ejemplos.map(([s, t]) => `<li><a href="ejemplos/${s}.html">${t}</a></li>`).join('')}</ul>` : '');
      history.replaceState(null, '', '#' + id);
    };
    mapa.addEventListener('click', e => { const g = e.target.closest('.comp'); if (g) mostrar(g.dataset.id); });
    mapa.addEventListener('keydown', e => { const g = e.target.closest('.comp'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); mostrar(g.dataset.id); } });
    $('#buscar-comp').addEventListener('change', e => mostrar(e.target.value));
    if (KIT_COMPONENTES[location.hash.slice(1)]) mostrar(location.hash.slice(1));
  }

  // Armado: el dibujo senala las piezas del paso actual.
  const taller = $('.taller');
  if (taller) {
    const pasos = $$('li[data-partes]', taller), mapa = $('.placa', taller), pie = $('figcaption', taller);
    const ver = li => {
      const ids = li ? li.dataset.partes.split(' ') : [];
      for (const p of pasos) p.classList.toggle('actual', p === li);
      for (const g of $$('.comp', mapa)) g.classList.toggle('sel', ids.includes(g.dataset.id));
      mapa.classList.toggle('con-seleccion', !!li);
      pie.textContent = li ? `${$('b', li).textContent} Piezas: ${ids.join(', ')}.` : 'Terminaste todos los pasos. Sigue con la revisión antes de alimentar.';
    };
    const pendiente = () => pasos.find(p => !$('input', p).checked);
    for (const p of pasos) { p.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') ver(p); }); p.addEventListener('focusin', () => ver(p)); p.addEventListener('change', () => ver(pendiente())); }
    $('.checks', taller).addEventListener('pointerleave', () => ver(pendiente()));
    ver(pendiente());
  }

  // Planificador
  const plan = $('#plan');
  if (plan) {
    const calcular = () => {
      const el = KIT_USOS.filter(u => plan.elements[u.id].checked), pines = {}, sim = {};
      for (const u of el) { for (const p of u.pines) (pines[p] ??= []).push(u.nombre); for (const [k, v] of Object.entries(u.sim || {})) sim[k] = v; }
      const choques = {}; for (const [p, l] of Object.entries(pines)) if (l.length > 1) (choques[l.join(' y ')] ??= []).push(p);
      const pide = [...new Set(el.flatMap(u => u.pide || []))];
      if (el.some(u => u.fuente)) pide.push('Conecta una fuente de 5 V en J1.');
      // Un filtro no puede estar puesto y retirado a la vez: lo decide el sensor digital.
      for (const u of KIT_USOS) plan.elements[u.id].closest('label').classList.toggle('choca', plan.elements[u.id].checked && u.pines.some(p => pines[p].length > 1));
      if (!el.length) { $('#resultado').innerHTML = '<p>Marca los elementos que quieres usar y aquí verás si pueden trabajar juntos.</p>'; return; }
      const lista = Object.entries(choques);
      const q = new URLSearchParams(Object.entries(sim)).toString();
      $('#resultado').innerHTML = (lista.length
        ? `<p class="veredicto mal">${kitIcono('alerta')}Hay pines en conflicto</p><ul>${lista.map(([n, p]) => `<li>${n} usan ${p.join(', ')}. Elige solo uno.</li>`).join('')}</ul>`
        : `<p class="veredicto bien">${kitIcono('bien')}Esta combinación funciona</p>`)
        + (pide.length ? `<h3>Antes de empezar</h3><ul>${pide.map(x => `<li>${x}</li>`).join('')}</ul>` : '')
        + `<h3>Pines ocupados</h3><p>${Object.keys(pines).sort((a, b) => b[0].localeCompare(a[0]) || a.slice(1) - b.slice(1)).join(', ')}</p>` + (!lista.length && q ? `<p><a class="boton" href="simulador.html?${q}">${kitIcono('simulador')}Abrir estas conexiones en el simulador</a></p>` : '');
    };
    plan.addEventListener('change', calcular); calcular();
  }

  // Portada: la placa ejecuta un ejemplo real mientras esta a la vista.
  const portada = $('.portada .placa');
  if (portada && globalThis.PlacaViva) {
    // Arranca apagada y, encendida, va a un tercio de la velocidad para seguir la luz con la vista.
    const p = new PlacaViva(portada, { ritmo: 0.35 }), b = $('#portada-correr');
    let quiere = false;
    const poner = () => { kitBoton(b, quiere ? 'pausa' : 'correr', quiere ? 'Pausar la placa' : 'Encender la placa'); };
    p.cargar(KIT_PROGRAMAS.secuencia.hex, {}); poner();
    b.onclick = () => { quiere = !quiere; p.correr(quiere); poner(); };
    new IntersectionObserver(([e]) => p.correr(quiere && e.isIntersecting)).observe(portada);
  }
})();
