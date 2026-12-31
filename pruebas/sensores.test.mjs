import test from 'node:test'; import a from 'node:assert/strict'; import { Banco } from './banco.mjs';
const ult = (s, re) => +[...s.matchAll(re)].at(-1)[1];

test('Luz_LDR', () => { const b = new Banco('Luz_LDR', { entradas: { luz: 90 } }); b.ms(200); a.equal(b.leds(), '00000'); b.mover({ luz: 5 }).ms(200); a.equal(b.leds(), '10000'); });
test('Temperatura_TMP36: grados y alarma', () => { const b = new Banco('Temperatura_TMP36', { entradas: { temp: 25 } }); b.ms(300); a.ok(Math.abs(ult(b.serial, /temperatura:([\d.]+)/g) - 25) < 1); b.mover({ temp: 35 }).ms(1200); a.equal(b.leds(), '10000'); });
test('DHT11: lee sin JP3 y falla con JP3', () => {
  const b = new Banco('Ambiente_DHT11', { entradas: { temp: 27, humedad: 63 } }); b.ms(2300); a.match(b.serial, /temperatura:27\.0\thumedad:63/);
  const c = new Banco('Ambiente_DHT11', { config: { jp3: true } }); c.ms(3000); a.match(c.serial, /Sin respuesta/); a.match(c.sim.avisos().join(), /JP3/);
});
test('HC-SR04: distancia, barra y fuera de alcance', () => {
  const b = new Banco('Distancia_HCSR04', { entradas: { distancia: 25 } }); b.ms(300); a.ok(Math.abs(ult(b.serial, /cm:([\d.]+)/g) - 25) < 0.5); a.equal(b.leds(), '11100');
  b.mover({ distancia: 500 }).ms(400); a.match(b.serial, /Fuera de alcance/); a.equal(b.leds(), '00000');
});
test('HC-SR04 con JP2/JP3: se desvia un poco', () => { const m = jp => { const b = new Banco('Distancia_HCSR04', { config: { jp2: jp, jp3: jp }, entradas: { distancia: 25 } }); b.ms(300); return ult(b.serial, /cm:([\d.]+)/g); }; const d = m(true) - m(false); a.ok(d > 0 && d < 1.5, String(d)); });
test('Humedad_Suelo', () => { const b = new Banco('Humedad_Suelo', { entradas: { suelo: 70 } }); b.ms(100); a.ok(Math.abs(ult(b.serial, /humedad:(\d+)/g) - 70) < 4); a.equal(b.leds(), '00000'); b.mover({ suelo: 10 }).ms(600); a.equal(b.leds(), '10000'); });
test('Filtro_RC: menos ruido con JP2', () => { const v = jp2 => { const b = new Banco('Filtro_RC', { config: { jp2 } }); b.ms(400); return ult(b.serial, /mV:(\d+)/g); }; a.ok(v(true) < v(false)); });
test('Escaner_I2C: 0x27, 0x3F y ninguno', () => {
  const b = new Banco('Escaner_I2C'); b.ms(400); a.match(b.serial, /Modulo en 0x27/);
  const c = new Banco('Escaner_I2C', { config: { dirLcd: 0x3F } }); c.ms(400); a.match(c.serial, /0x3F/);
  const d = new Banco('Escaner_I2C', { config: { j3: 'nada' } }); d.ms(400); a.match(d.serial, /Ninguno/);
});
test('Hola_LCD', () => { const b = new Banco('Hola_LCD'); b.ms(3600); a.equal(b.sim.lcd.texto(0), 'Kit Soldadura V1'); a.match(b.sim.lcd.texto(1), /^Tiempo: [23] s/); a.ok(b.sim.lcd.luz); });
test('Panel_LCD', () => { const b = new Banco('Panel_LCD', { entradas: { pot: 0.5, dip1: true } }); b.ms(1800); a.match(b.sim.lcd.texto(0), /^ (49|50)% D1:ON  D2:0/); a.match(b.sim.lcd.texto(1), /^█{7,8} +$/); });
