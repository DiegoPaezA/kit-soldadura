// Iconos del manual: trazo de 2 en una cuadricula de 24. Para agregar uno, dibujalo aqui y usalo con ic('nombre').
const T = d => `<path d="${d}"/>`;
export const ICONOS = {
  // navegacion
  casa: T('M3 11.5 12 3.5l9 8M5.5 9.5V20.5h13V9.5M10 20.5V14.5h4v6'),
  placa: '<rect x="6" y="6" width="12" height="12" rx="1.5"/>' + T('M9.5 2.5V6M14.5 2.5V6M9.5 18v3.5M14.5 18v3.5M2.5 9.5H6M2.5 14.5H6M18 9.5h3.5M18 14.5h3.5'),
  cautin: T('M12.5 8.5 18 3l3 3-5.5 5.5zM14 10 4 20M5 13.5c-1.6-1.6 1.6-3 0-5M9 9c-1.6-1.6 1.6-3 0-5'),
  bandera: T('M5.5 21V4H18l-2.8 4.2L18 12.5H5.5'),
  codigo: T('M7.5 7 2.5 12l5 5M16.5 7l5 5-5 5M13.8 4.5l-3.6 15'),
  simulador: '<rect x="3" y="4" width="18" height="13" rx="2"/>' + T('M8 21h8M12 17v4M10.3 7.8v5.4l4.4-2.7z'),
  combinar: T('M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4.5'),
  ayuda: '<circle cx="12" cy="12" r="9"/>' + T('M9.3 9.4a2.8 2.8 0 1 1 4.1 2.5c-1 .5-1.4 1.1-1.4 2M12 17v.01'),
  menu: T('M4 6.5h16M4 12h16M4 17.5h16'), cerrar: T('M6 6l12 12M18 6 6 18'),
  izquierda: T('M20 12H4.5M11 5.5 4.5 12l6.5 6.5'), derecha: T('M4 12h15.5M13 5.5l6.5 6.5-6.5 6.5'),
  // acciones
  descargar: T('M12 3.5v12M6.5 10l5.5 5.5 5.5-5.5M4 20.5h16'),
  copiar: '<rect x="8.5" y="8.5" width="12" height="12" rx="2"/>' + T('M15.5 8.5v-3a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3'),
  abrir: T('M3 19.5v-15h6.5l2 3H21v12z'), pausa: T('M8.5 5v14M15.5 5v14'), correr: T('M7 4.5v15l12.5-7.5z'),
  reiniciar: T('M20 12a8 8 0 1 1-2.3-5.7L20 8.6M20 4v4.6h-4.6'),
  enviar: T('M3.5 11.5 20.5 4 14 20.5l-3-6.5zM11 14l4-4'), limpiar: T('M4 7h16M9 7V4h6v3M6 7l1 13.5h10L18 7'),
  // estados
  bien: T('M4.5 12.5 10 18 19.5 7'), alerta: T('M12 3.5 21.5 20h-19zM12 10v4.5M12 17.2v.01'),
  // temas de los ejemplos
  diagnostico: T('M2.5 12.5H7l3-8 4 15 3-7h4.5'),
  led: T('M7.5 14V9a4.5 4.5 0 0 1 9 0v5M5.5 14h13M10 14v7M14 14v5'),
  pulsador: '<rect x="3.5" y="14" width="17" height="6.5" rx="1.5"/>' + T('M8 14v-3h8v3M12 2.5v5M9.5 5.2 12 7.7l2.5-2.5'),
  perilla: '<circle cx="12" cy="13" r="6"/>' + T('M12 13 8.8 9.8M3.5 19a10.5 10.5 0 1 1 17 0'),
  sensor: T('M9.5 13.5V5.5a2.5 2.5 0 0 1 5 0v8a4.5 4.5 0 1 1-5 0zM12 9v8'),
  pantalla: '<rect x="2.5" y="5.5" width="19" height="13" rx="2"/>' + T('M6.5 10h6M6.5 14h11'),
  motor: '<circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="2"/>' + T('M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1'),
  datos: T('M4 8h15.5M15 3.5 19.5 8 15 12.5M20 16H4.5M9 11.5 4.5 16 9 20.5'),
  proyecto: T('M12 3.5l9 4.7-9 4.7-9-4.7zM3 12.5l9 4.7 9-4.7M3 16.7l9 4.7 9-4.7')
};
export const ICONO_TEMA = { '00_Diagnostico': 'diagnostico', '01_Salidas_LED': 'led', '02_Entradas_Digitales': 'pulsador', '03_Entrada_Analogica': 'perilla', '04_Sensores': 'sensor', '05_Pantalla_I2C': 'pantalla', '06_Actuadores': 'motor', '07_Comunicacion': 'datos', '08_Proyectos': 'proyecto' };
export const ic = (n, c = '') => { if (!ICONOS[n]) throw new Error('No existe el icono ' + n); return `<svg class="ic${c && ' ' + c}" aria-hidden="true"><use href="#i-${n}"/></svg>`; };
// Cada pagina lleva solo los que usa, mas los que cambia el navegador.
const VIVOS = ['pausa', 'correr', 'copiar', 'bien', 'alerta', 'menu', 'cerrar', 'codigo', 'simulador'];
export const hojaIconos = html => `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.keys(ICONOS).filter(n => VIVOS.includes(n) || html.includes(`#i-${n}"`)).map(n => `<symbol id="i-${n}" viewBox="0 0 24 24">${ICONOS[n]}</symbol>`).join('')}</svg>`;
