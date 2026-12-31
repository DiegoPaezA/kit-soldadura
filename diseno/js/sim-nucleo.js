// Nucleo del simulador: ATmega328P (avr8js) + electronica de la placa Kit V1.
// No usa el DOM, asi que se prueba igual en Node (ver pruebas/).
(() => {
  const A = globalThis.avr8js;
  const HZ = 16e6, US = 16;
  const PINES = ['D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13',
    'A0', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7'];
  const donde = p => p < 8 ? ['D', p] : p < 14 ? ['B', p - 8] : ['C', p - 14];
  const D = Object.fromEntries(PINES.map((n, i) => [n, i]));

  const CONFIG = {
    jp1: true, jp2: true, jp3: true, fuente: false,
    j3: 'nada', dirLcd: 0x27, j4: 'nada', releActivo: 'LOW',
    j8: 'nada', j9: 'nada', j12: 'nada',
    j10: 'nada', j11: 'nada', j2: 'nada', j13: 'nada', j14: 'nada'
  };
  const ENTRADAS = {
    sw1: false, sw3: false, sw4: false, dip1: false, dip2: false, pot: 0.5,
    luz: 60, temp: 24, humedad: 55, distancia: 30, suelo: 40, gas: 20, generico: 50
  };

  function leerHex(texto) {
    const prog = new Uint8Array(0x8000);
    let base = 0, datos = 0, fin = false;
    for (const l of texto.split(/\r?\n/)) {
      if (!l) continue;
      if (!/^:([0-9a-f]{2}){5,}$/i.test(l)) throw new Error('El archivo no tiene formato Intel HEX.');
      const b = l.slice(1).match(/../g).map(h => parseInt(h, 16));
      if (b.reduce((s, x) => s + x, 0) & 255) throw new Error('El archivo .hex está dañado (suma de control).');
      if (b[3] === 1) { fin = true; break; }
      if (b[3] === 2) base = ((b[4] << 8) | b[5]) * 16;
      if (b[3] === 4) base = ((b[4] << 8) | b[5]) * 65536;
      if (b[3] !== 0) continue;
      const dir = base + (b[1] << 8) + b[2];
      if (dir + b[0] > prog.length) throw new Error('El programa no cabe en un Arduino Nano. ¿Se compiló para otra placa?');
      prog.set(b.slice(4, 4 + b[0]), dir); datos += b[0];
    }
    if (!datos || !fin) throw new Error('El archivo .hex está vacío o incompleto.');
    return new Uint16Array(prog.buffer);
  }

  // Nodo RC: resistencia de 1 k en serie y, con el puente puesto, 100 nF a GND.
  class Filtro {
    constructor(sim, pin) { this.sim = sim; this.pin = pin; this.v = 0; this.meta = 0; this.t = 0; this.ev = null; }
    fijar(nivel, conCapacitor) {
      const cpu = this.sim.cpu, tau = 100 * US;
      if (this.ev) { cpu.clearClockEvent(this.ev); this.ev = null; }
      if (!conCapacitor) { this.v = this.meta = nivel ? 5 : 0; this.t = cpu.cycles; this.sim.poner(this.pin, nivel); return; }
      this.v = this.meta + (this.v - this.meta) * Math.exp(-(cpu.cycles - this.t) / tau);
      this.t = cpu.cycles; this.meta = nivel ? 5 : 0;
      const umbral = nivel ? 2.6 : 2.1;                      // umbrales tipicos del ATmega328P a 5 V
      const falta = nivel ? this.v < umbral : this.v > umbral;
      const espera = falta ? tau * Math.log((this.meta - this.v) / (this.meta - umbral)) : 0;
      this.ev = cpu.addClockEvent(() => { this.ev = null; this.sim.poner(this.pin, nivel); }, Math.max(1, Math.round(espera)));
    }
    descargar() { this.v = this.meta = 0; this.t = this.sim.cpu.cycles; }
  }

  class KitSim {
    constructor(hex, { config = {}, entradas = {}, tarjeta } = {}) {
      this.programa = leerHex(hex);
      this.config = { ...CONFIG, ...config };
      this.entradas = { ...ENTRADAS, ...entradas };
      this.sd = tarjeta || new globalThis.TarjetaSD();
      this.alSerial = () => {}; this.alBluetooth = () => {};
      this.reiniciar();
    }

    reiniciar() {
      const cpu = this.cpu = new A.CPU(this.programa);
      this.puertos = {
        B: new A.AVRIOPort(cpu, A.portBConfig), C: new A.AVRIOPort(cpu, A.portCConfig), D: new A.AVRIOPort(cpu, A.portDConfig)
      };
      new A.AVRTimer(cpu, A.timer0Config); new A.AVRTimer(cpu, A.timer1Config); new A.AVRTimer(cpu, A.timer2Config);
      this.usart = new A.AVRUSART(cpu, A.usart0Config, HZ);
      this.adc = new A.AVRADC(cpu, A.adcConfig);
      this.twi = new A.AVRTWI(cpu, A.twiConfig, HZ);
      this.spi = new A.AVRSPI(cpu, A.spiConfig, HZ);

      this.pin = PINES.map(() => ({ modo: 2, nivel: false, desde: 0, alto: 0, corte: 0, ultimo: 0, flancos: 0 }));
      this.lcd = new globalThis.LCD1602(); this.sd.reiniciar();
      this.filtros = { [D.A2]: new Filtro(this, D.A2), [D.A3]: new Filtro(this, D.A3) };
      this.servos = { j10: { angulo: 90, meta: null }, j11: { angulo: 90, meta: null } };
      this.motor = 0; this.fase = 0; this.colaSerial = []; this.colaBT = [];
      this.btOcupado = false; this.btLee = false; this.dhtBajo = null; this.trigAlto = null; this.eco = false;
      this.ultimaMecanica = 0; this.semilla = 1;

      for (const [k, p] of Object.entries(this.puertos)) p.addListener(() => this.cambioPuerto(k));
      this.usart.onByteTransmit = b => this.alSerial(b);
      this.usart.onRxComplete = () => this.alimentarSerial();
      this.adc.onADCRead = e => cpu.addClockEvent(() => this.adc.completeADCRead(this.leerADC(e)), this.adc.sampleCycles);
      this.conectarI2C(); this.conectarSPI();
      this.aplicarEntradas(); this.reposo();
    }

    // ---- pines -------------------------------------------------------------
    poner(p, nivel) { const [k, i] = donde(p); this.puertos[k].setPin(i, !!nivel); if (this.pin[p].modo > 1) this.pin[p].nivel = !!nivel; }
    estado(p) { const [k, i] = donde(p); return this.puertos[k].pinState(i); }
    baja(p) { return this.pin[p].modo === 0; }

    cambioPuerto(k) {
      const base = { D: 0, B: 8, C: 14 }[k], n = k === 'D' ? 8 : 6;
      for (let i = 0; i < n; i++) {
        const p = base + i, m = this.puertos[k].pinState(i), r = this.pin[p];
        if (m === r.modo) continue;
        const antes = r.modo, t = this.cpu.cycles;
        if (antes === 1) { r.alto += t - r.desde; }
        if (m === 1) r.desde = t;
        r.modo = m; if (m < 2) { r.nivel = m === 1; r.flancos++; }
        this.alCambiar(p, m, antes, t);
      }
    }

    alCambiar(p, m, antes, t) {
      const c = this.config;
      if ((p === D.D9 || p === D.D10) && c[p === D.D9 ? 'j10' : 'j11'] === 'servo') {
        const r = this.pin[p];
        if (m === 1) r.pulso = t;
        else if (antes === 1 && r.pulso) {
          const us = (t - r.pulso) / US;
          if (us > 400 && us < 2600) this.servos[p === D.D9 ? 'j10' : 'j11'].meta = Math.max(0, Math.min(180, (us - 544) / (2400 - 544) * 180));
        }
      }
      if (p === D.D3 && c.j13 === 'bluetooth') this.escucharBT(m, antes);
      if (p === D.A2 && c.j8 === 'hcsr04') {
        if (m === 1) this.trigAlto = t;
        else if (m === 0 && this.trigAlto !== null) { if (t - this.trigAlto >= 9 * US) this.dispararEco(); this.trigAlto = null; }
      }
      for (const [conector, q] of [['j8', D.A2], ['j9', D.A3]]) {
        if (p !== q || c[conector] !== 'dht11') continue;
        if (m === 0) { this.dhtBajo = t; this.filtros[q].descargar(); }
        else if (this.dhtBajo !== null) { if (t - this.dhtBajo > 1000 * US) this.responderDHT(q); this.dhtBajo = null; }
      }
    }

    // Fraccion del tiempo en alto desde la ultima consulta (brillo, velocidad).
    ciclo(p) {
      const r = this.pin[p], t = this.cpu.cycles;
      if (r.modo === 1) { r.alto += t - r.desde; r.desde = t; }
      const total = t - r.corte;
      if (total > 0) { r.ultimo = r.alto / total; r.alto = 0; r.corte = t; }
      return r.ultimo;
    }

    // ---- entradas de la placa ----------------------------------------------
    configurar(cambios) {
      const antes = this.config; this.config = { ...antes, ...cambios };
      if (cambios.j3 !== undefined && cambios.j3 !== antes.j3 || cambios.dirLcd) this.lcd = new globalThis.LCD1602();
      if (cambios.j14 !== undefined) this.sd.reiniciar();
      this.reposo(); this.aplicarEntradas();
    }
    mover(cambios) { Object.assign(this.entradas, cambios); this.aplicarEntradas(); }

    aplicarEntradas() {
      const e = this.entradas;
      if (!this.btOcupado) this.poner(D.D2, !e.sw1);
      this.poner(D.D3, !e.sw3); this.poner(D.D7, !e.sw4);
      this.poner(D.D8, !e.dip1); this.poner(D.D12, !e.dip2);
    }
    reposo() {
      this.eco = false;
      for (const [k, p, jp] of [['j8', D.A2, 'jp2'], ['j9', D.A3, 'jp3']]) {
        const alto = this.config[k] === 'dht11';
        const f = this.filtros[p];
        if (f.ev) { this.cpu.clearClockEvent(f.ev); f.ev = null; }
        f.v = f.meta = alto ? 5 : 0; f.t = this.cpu.cycles; this.poner(p, alto);
      }
    }

    voltios(canal) {
      const c = this.config, e = this.entradas;
      const sensor = t => t === 'ldr' ? 0.25 + 4.5 * (1 - e.luz / 100)
        : t === 'tmp36' ? 0.5 + e.temp / 100
        : t === 'suelo' ? (800 - 4.5 * e.suelo) * 5 / 1023
        : t === 'gas' ? 0.3 + 4.2 * e.gas / 100
        : t === 'generico' ? 5 * e.generico / 100 : null;
      if (canal === 6) return 5 * e.pot;
      if (canal === 7) return sensor(c.j12);
      if (canal === 2) return sensor(c.j8);
      if (canal === 3) return sensor(c.j9);
      if (canal < 6) return this.pin[14 + canal].nivel ? 5 : 0;
      return 0;
    }
    azar() { this.semilla = (this.semilla * 16807) % 2147483647; return this.semilla / 2147483647 - 0.5; }

    leerADC(entrada) {
      if (entrada.channel === undefined) return 225;           // referencia interna de 1,1 V
      const k = entrada.channel;
      let v = this.voltios(k);
      const libre = v === null;                                 // pin sin nada conectado: ruido
      if (libre) v = 1.6;
      const filtrado = k === 6 || (k === 2 && this.config.jp2) || (k === 3 && this.config.jp3);
      v += this.azar() * (libre ? 0.8 : filtrado ? 0.008 : 0.045);
      const ref = this.adc.referenceVoltageType === A.ADCReference.Internal1V1 ? 1.1 : 5;
      return Math.max(0, Math.min(1023, Math.floor(v / ref * 1024)));
    }

    // ---- modulos digitales -------------------------------------------------
    secuencia(pasos) {                                          // [[microsegundos, funcion], ...]
      let i = 0;
      const seguir = () => { pasos[i++][1](); if (i < pasos.length) this.cpu.addClockEvent(seguir, Math.max(1, Math.round(pasos[i][0] * US))); };
      this.cpu.addClockEvent(seguir, Math.max(1, Math.round(pasos[0][0] * US)));
    }
    linea(p, nivel) { this.filtros[p].fijar(nivel, p === D.A2 ? this.config.jp2 : this.config.jp3); }

    responderDHT(p) {
      const h = Math.round(this.entradas.humedad), t = Math.round(this.entradas.temp * 10);
      const b = [h, 0, Math.floor(t / 10), t % 10]; b.push(b.reduce((s, x) => s + x, 0) & 255);
      const pon = n => () => this.linea(p, n);
      const pasos = [[1, pon(1)], [25, pon(0)], [80, pon(1)], [80, pon(0)]];
      for (const x of b) for (let i = 7; i >= 0; i--) pasos.push([50, pon(1)], [(x >> i) & 1 ? 70 : 26, pon(0)]);
      pasos.push([50, pon(1)]);
      this.secuencia(pasos);
    }
    dispararEco() {
      if (this.config.j9 !== 'eco' || this.eco) return;
      this.eco = true;
      const cm = this.entradas.distancia, us = cm > 400 ? 38000 : cm * 2 / 0.0343;
      this.secuencia([[450, () => this.linea(D.A3, 1)], [us, () => { this.linea(D.A3, 0); this.eco = false; }]]);
    }

    conectarI2C() {
      const yo = this, twi = this.twi; let activo = false;
      twi.eventHandler = {
        start() { twi.completeStart(); },
        stop() { activo = false; twi.completeStop(); },
        connectToSlave(dir) { activo = yo.config.j3 === 'lcd' && dir === yo.config.dirLcd; twi.completeConnect(activo); },
        writeByte(b) { if (activo) yo.lcd.escribir(b); twi.completeWrite(activo); },
        readByte() { twi.completeRead(0xFF); }
      };
    }
    conectarSPI() {
      const spi = this.spi;
      spi.onByte = b => {
        let r = 0xFF;
        const elegida = this.config.j14 === 'microsd' && this.baja(D.D10);
        if (elegida) r = this.sd.byte(b);
        if (this.entradas.dip2) r = 0;                          // DIP 2 en ON lleva D12 a GND
        this.cpu.addClockEvent(() => spi.completeTransfer(r), spi.transferCycles);
      };
    }

    // ---- puertos serie -----------------------------------------------------
    enviarSerial(txt) { this.colaSerial.push(...new TextEncoder().encode(txt)); this.alimentarSerial(); }
    alimentarSerial() { if (this.colaSerial.length && !this.usart.rxBusy && this.usart.writeByte(this.colaSerial[0])) this.colaSerial.shift(); }

    enviarBluetooth(txt) { this.colaBT.push(...new TextEncoder().encode(txt)); this.siguienteBT(); }
    siguienteBT() {
      if (this.btOcupado || !this.colaBT.length || this.config.j13 !== 'bluetooth') return;
      this.btOcupado = true;
      const b = this.colaBT.shift(), T = 1e6 / 9600;
      const pon = n => () => this.poner(D.D2, n && !this.entradas.sw1);
      const pasos = [[1, pon(0)]];
      for (let i = 0; i < 8; i++) pasos.push([T, pon((b >> i) & 1)]);
      pasos.push([T, pon(1)], [T * 3, () => { this.btOcupado = false; this.aplicarEntradas(); this.siguienteBT(); }]);
      this.secuencia(pasos);
    }
    escucharBT(m, antes) {
      if (this.btLee || m !== 0 || antes !== 1) return;
      this.btLee = true;
      const T = 1e6 / 9600; let b = 0;
      const pasos = [];
      for (let i = 0; i < 8; i++) pasos.push([i ? T : T * 1.5, () => { if (this.pin[D.D3].modo === 1) b |= 1 << i; }]);
      pasos.push([T, () => { this.btLee = false; if (this.pin[D.D3].modo === 1) this.alBluetooth(b); }]);
      this.secuencia(pasos);
    }

    // ---- ejecucion ---------------------------------------------------------
    correr(ciclos) {
      const cpu = this.cpu, fin = cpu.cycles + ciclos;
      while (cpu.cycles < fin) { A.avrInstruction(cpu); cpu.tick(); }
      this.alimentarSerial();
      this.mecanica();
    }
    segundos() { return this.cpu.cycles / HZ; }

    mecanica() {
      const dt = this.segundos() - this.ultimaMecanica; this.ultimaMecanica = this.segundos();
      const c = this.config;
      for (const k of ['j10', 'j11']) {
        const s = this.servos[k];
        if (c[k] !== 'servo' || !c.fuente || s.meta === null) continue;
        const paso = 500 * dt;                                  // un SG90 gira unos 500 grados/s
        s.angulo += Math.max(-paso, Math.min(paso, s.meta - s.angulo));
      }
      this.d11 = this.ciclo(D.D11);
      const objetivo = c.j2 === 'motor' && c.fuente ? this.d11 : 0;
      this.motor += (objetivo - this.motor) * Math.min(1, dt / 0.15);
      this.fase += this.motor * dt * 1400;
    }

    leds() {
      return {
        LED1: this.config.jp1 ? this.ciclo(D.D4) : 0, LED2: this.ciclo(D.D5), LED3: this.ciclo(D.D6),
        LED4: this.ciclo(D.D13), LED5: this.ciclo(D.A0), LED6: 1, LED7: this.config.fuente ? 1 : 0
      };
    }
    rele() {
      if (this.config.j4 !== 'rele') return false;
      const m = this.pin[D.A1].modo;
      return m < 2 && (m === 0) === (this.config.releActivo === 'LOW');
    }

    avisos() {
      const c = this.config, e = this.entradas, a = [];
      const usa = p => this.pin[p].flancos > 0;
      if (!c.jp1 && this.pin[D.D4].modo === 1) a.push('D4 está en alto, pero LED1 no enciende porque falta el puente JP1.');
      if (c.j13 === 'bluetooth' && (e.sw1 || e.sw3)) a.push('Con el Bluetooth conectado no presiones SW1 ni SW3: comparten D2 y D3.');
      if (c.j14 === 'microsd' && e.dip2) a.push('DIP 2 está en ON y bloquea la microSD. Ponlo en OFF.');
      if (c.j14 === 'microsd' && c.j2 === 'motor') a.push('La microSD y el motor comparten D11. Desconecta el motor.');
      if (c.j14 === 'microsd' && c.j11 === 'servo') a.push('La microSD y el servo 2 comparten D10. Desconecta el servo.');
      if (c.j8 === 'dht11' && c.jp2) a.push('El DHT11 no responde con JP2 puesto: el filtro deforma su señal.');
      if (c.j9 === 'dht11' && c.jp3) a.push('El DHT11 no responde con JP3 puesto: el filtro deforma su señal.');
      if (c.j8 === 'hcsr04' && (c.jp2 || c.jp3)) a.push('Retira JP2 y JP3 con el HC-SR04: el filtro altera los pulsos.');
      if (!c.fuente && ((c.j10 === 'servo' && usa(D.D9)) || (c.j11 === 'servo' && usa(D.D10)))) a.push('El servo recibe señal, pero falta la fuente de 5 V en J1.');
      if (!c.fuente && c.j2 === 'motor' && this.d11 > 0.05) a.push('El motor recibe señal, pero falta la fuente de 5 V en J1.');
      return a;
    }
  }

  globalThis.KitSim = KitSim;
  KitSim.PINES = PINES; KitSim.D = D; KitSim.HZ = HZ; KitSim.CONFIG = CONFIG; KitSim.ENTRADAS = ENTRADAS; KitSim.leerHex = leerHex;
})();
