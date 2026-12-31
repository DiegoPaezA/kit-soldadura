// Banco de pruebas: ejecuta el .hex real de cada ejemplo en la placa simulada.
import fs from 'node:fs';
import path from 'node:path';
const raiz = path.join(import.meta.dirname, '..');
for (const f of ['vendor/avr8js', 'sim-sd', 'sim-lcd', 'sim-nucleo']) await import(path.join(raiz, 'diseno/js', f + '.js'));
const EJ = path.join(raiz, 'arduino/KitSoldadura/examples');
export const ejemplos = fs.readdirSync(EJ).flatMap(c => fs.readdirSync(path.join(EJ, c)).map(n => ({ n, dir: path.join(EJ, c, n) })));

export class Banco {
  constructor(nombre, { config = {}, entradas = {} } = {}) {
    const { dir } = ejemplos.find(e => e.n === nombre);
    const guia = JSON.parse(fs.readFileSync(path.join(dir, 'guia.json')));
    this.sim = new KitSim(fs.readFileSync(path.join(raiz, 'arduino/hex', nombre + '.hex'), 'utf8'),
      { config: { ...guia.simulador, ...config }, entradas });
    this.serial = ''; this.bt = '';
    this.sim.alSerial = b => { this.serial += String.fromCharCode(b); };
    this.sim.alBluetooth = b => { this.bt += String.fromCharCode(b); };
  }
  // Avanza y devuelve el brillo de los LED en cada cuadro de 10 ms.
  ms(t) {
    const h = [];
    for (let i = 0; i < t; i += 10) { this.sim.correr(160000); h.push(this.sim.leds()); }
    return h;
  }
  leds() { this.ms(10); this.ms(20); const l = this.sim.leds(); this.ms(20); return Object.values(this.sim.leds()).slice(0, 5).map(x => +(x > 0.5)).join(''); }
  mover(e) { this.sim.mover(e); return this; }
  pulsar(k, t = 60) { this.mover({ [k]: true }); this.ms(t); this.mover({ [k]: false }); this.ms(60); }
}
