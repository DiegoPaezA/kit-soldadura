import test from 'node:test'; import a from 'node:assert/strict'; import fs from 'node:fs'; import { Banco, ejemplos } from './banco.mjs';
test('Registro_microSD: archivo, pausa y DIP 2', () => {
  const b = new Banco('Registro_microSD', { entradas: { pot: 1 } }); b.ms(3300);
  a.match(b.sim.sd.leer('datos.csv'), /^segundos,lectura\r\n1,1023\r\n2,1023\r\n/); b.pulsar('sw4'); const n = b.sim.sd.leer('datos.csv').length; b.ms(1500); a.equal(b.sim.sd.leer('datos.csv').length, n); a.match(b.serial, /En pausa/);
  const c = new Banco('Registro_microSD', { entradas: { dip2: true } }); c.ms(2600); a.match(c.serial, /No hay tarjeta/); a.match(c.sim.avisos().join(), /DIP 2/);
});
test('Parqueadero: abre, no cierra con carro, cierra', () => {
  const b = new Banco('Parqueadero', { entradas: { distancia: 80 } }); b.ms(600); a.ok(b.sim.servos.j10.angulo < 4); b.mover({ distancia: 8 }).ms(800); a.ok(Math.abs(b.sim.servos.j10.angulo - 90) < 4);
  b.pulsar('sw4', 200); b.ms(300); a.ok(b.sim.servos.j10.angulo > 85); b.mover({ distancia: 80 }).ms(3800); a.ok(b.sim.servos.j10.angulo < 4);
});
test('Estacion_Ambiental: LCD y archivo', () => { const b = new Banco('Estacion_Ambiental', { entradas: { temp: 26, humedad: 58 } }); b.ms(11500); a.match(b.sim.lcd.texto(0), /Temp: 26\.0°C/); a.match(b.sim.lcd.texto(1), /Hum: 58% {2}SD ok/); a.match(b.sim.sd.leer('clima.csv'), /^\d+,26\.0,58\r\n/); });
test('Juego_Reflejos: adelanto y punto', () => {
  const b = new Banco('Juego_Reflejos'); b.ms(300); b.pulsar('sw1'); a.match(b.serial, /J1 se adelanto\. {2}J1 0 - 1 J2/); b.ms(900);
  let i = 0; while (b.ms(20).at(-1).LED3 < 0.5 && i++ < 300); b.pulsar('sw1'); a.match(b.serial, /\d+ ms\r\nPunto\. {2}J1 1 - 1 J2/);
});
test('Archivo .hex invalido da un mensaje claro', () => { a.throws(() => KitSim.leerHex('hola'), /Intel HEX/); a.throws(() => KitSim.leerHex(':00000001FF'), /vacío/); a.throws(() => KitSim.leerHex(':0100000001FD'), /dañado/); });
test('Todos los ejemplos tienen prueba', () => { const t = fs.readdirSync(import.meta.dirname).map(f => fs.readFileSync(import.meta.dirname + '/' + f, 'utf8')).join(); for (const e of ejemplos) a.ok(t.includes(`Banco('${e.n}'`), e.n); });
