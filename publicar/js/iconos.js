// Iconos que cambian en el navegador. Los dibujos vienen en la pagina (herramientas/iconos.mjs).
globalThis.kitIcono = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
globalThis.kitBoton = (b, icono, texto) => { b.innerHTML = kitIcono(icono) + '<span></span>'; b.lastChild.textContent = texto; };
