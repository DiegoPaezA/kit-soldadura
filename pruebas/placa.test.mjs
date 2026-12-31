import test from 'node:test'; import a from 'node:assert/strict'; import { Banco } from './banco.mjs';
const max = (h, k) => Math.max(...h.map(l => l[k])), min = (h, k) => Math.min(...h.map(l => l[k]));

test('Autodiagnostico: recorre LED y aprueba al mover todo', () => {
  const b = new Banco('Autodiagnostico'); const h = b.ms(3500);
  for (const k of ['LED1', 'LED2', 'LED3', 'LED4', 'LED5']) a.ok(max(h, k) > 0.9, k);
  for (const k of ['sw1', 'sw3', 'sw4', 'dip1', 'dip2']) b.pulsar(k);
  a.doesNotMatch(b.serial, /PLACA LISTA/);
  b.mover({ pot: 0 }).ms(60); b.mover({ pot: 1 }).ms(60);
  a.match(b.serial, /Sin modulos/); a.match(b.serial, /PLACA LISTA/);
});
test('Parpadeo: medio segundo, y JP1 corta LED1', () => {
  const b = new Banco('Parpadeo'); b.ms(250); a.ok(b.ms(50).at(-1).LED1 > 0.9); b.ms(450); a.ok(b.ms(50).at(-1).LED1 < 0.1);
  const c = new Banco('Parpadeo', { config: { jp1: false } }); a.equal(max(c.ms(700), 'LED1'), 0);
  c.sim.reiniciar(); c.ms(200); a.match(c.sim.avisos().join(), /JP1/);
});
test('Secuencia: un LED a la vez, ida y vuelta', () => {
  const b = new Banco('Secuencia'); const orden = [];
  for (const l of b.ms(1100)) { const i = Object.values(l).slice(0, 5).findIndex(x => x > 0.9); if (i >= 0 && orden.at(-1) !== i) orden.push(i); }
  a.equal(orden.slice(0, 9).join(''), '012343210');
});
test('Brillo_PWM: LED2 y LED3 opuestos', () => {
  const b = new Banco('Brillo_PWM'); b.ms(400); const l = b.ms(40).at(-1);
  a.ok(l.LED2 > 0.1 && l.LED2 < 0.5); a.ok(Math.abs(l.LED2 + l.LED3 - 1) < 0.1);
});
test('Contador_Binario: 1, 2, 3...', () => { const b = new Banco('Contador_Binario'); b.ms(2900); a.match(b.serial, /0 = 00000\r\n1 = 00001\r\n2 = 00010\r\n3 = 00011/); a.equal(b.leds(), '00100'); });
test('Pulsador', () => { const b = new Banco('Pulsador'); a.equal(b.leds(), '00000'); b.mover({ sw4: true }); a.equal(b.leds(), '10000'); b.mover({ sw4: false }); a.equal(b.leds(), '00000'); });
test('Conmutar: ignora rebotes y cuenta una vez', () => {
  const b = new Banco('Conmutar_Antirrebote'); b.ms(50);
  for (let i = 0; i < 4; i++) { b.mover({ sw1: true }); b.sim.correr(32000); b.mover({ sw1: false }); b.sim.correr(32000); }
  b.pulsar('sw1', 100); a.equal(b.leds(), '01000'); b.pulsar('sw1', 100); a.equal(b.leds(), '00000');
});
test('DIP_Modos: cuatro modos', () => {
  const b = new Banco('DIP_Modos'); a.equal(b.leds(), '00000'); b.mover({ dip1: true }); a.equal(b.leds(), '11111');
  b.mover({ dip2: true }); a.match(b.leds(), /10101|01010/); b.mover({ dip1: false }); const h = b.ms(1000); a.ok(max(h, 'LED1') > .9 && min(h, 'LED1') < .1);
  a.match(b.serial, /Modo 0\r\nModo 1\r\nModo 3\r\nModo 2/);
});
test('Interrupciones: cuenta durante el delay', () => {
  const b = new Banco('Interrupciones'); b.ms(300); for (let i = 0; i < 3; i++) { b.pulsar('sw1'); b.ms(150); } b.pulsar('sw3'); b.ms(1500);
  a.match(b.serial, /Cuenta: 2\r\n/);
});
test('Leer_Potenciometro', () => { const b = new Banco('Leer_Potenciometro', { entradas: { pot: 0.5 } }); b.ms(150); b.mover({ pot: 1 }).ms(250); a.match(b.serial, /voltios:2\.5/); a.match(b.serial, /lectura:1023\tvoltios:5\.00/); });
test('Pot_Controla_Brillo', () => { const b = new Banco('Pot_Controla_Brillo', { entradas: { pot: 0.25 } }); b.ms(200); a.ok(Math.abs(b.ms(50).at(-1).LED2 - 0.25) < 0.06); });
test('Vumetro', () => { const b = new Banco('Vumetro', { entradas: { pot: 0 } }); a.equal(b.leds(), '00000'); b.mover({ pot: 0.5 }); a.equal(b.leds(), '11000'); b.mover({ pot: 1 }); a.equal(b.leds(), '11111'); });
