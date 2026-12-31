// Crea publicar/descargas/Manual_Kit_Soldadura_V1.pdf con Chrome en modo oculto.
// Pasa dos veces: la primera averigua en que pagina cae cada seccion y la segunda completa el indice.
// Uso: node herramientas/generar-pdf.mjs   (necesita Google Chrome y pdftotext, de poppler)
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFileSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
const R = path.join(import.meta.dirname, '..'), chrome = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const pdf = path.join(R, 'publicar/descargas/Manual_Kit_Soldadura_V1.pdf'), notas = path.join(R, 'herramientas/.paginas.json');
const construir = () => execFileSync('node', [path.join(R, 'herramientas/construir.mjs')], { stdio: 'inherit' });
function imprimir() {
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-pdf-'));
  const tmp = path.join(perfil, 'manual.pdf');   // fuera de carpetas sincronizadas
  try { execFileSync(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${perfil}`, '--no-pdf-header-footer', `--print-to-pdf=${tmp}`, pathToFileURL(path.join(R, 'impresion/manual.html')).href], { stdio: 'ignore', timeout: 90000 }); fs.copyFileSync(tmp, pdf); }
  finally { fs.rmSync(perfil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
  const mapa = {};
  execFileSync('pdftotext', ['-raw', pdf, '-'], { encoding: 'utf8', maxBuffer: 1e8 }).split('\f').forEach((t, i) => { for (const m of t.replace(/\s/g, '').matchAll(/§([\w-]+)§/g)) mapa[m[1]] ??= i + 1; });
  return mapa;
}
let previo = '';
for (let i = 0; i < 3; i++) {
  construir(); const m = JSON.stringify(imprimir());
  if (m === previo) break;
  if (m === '{}') throw new Error('No se encontraron las marcas de sección en el PDF');
  previo = m; fs.writeFileSync(notas, m);
}
console.log('PDF listo:', pdf);
