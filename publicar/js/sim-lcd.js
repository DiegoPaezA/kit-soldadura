// LCD 16x2 (HD44780) detras de un adaptador I2C PCF8574, en modo de 4 bits.
(() => {
  class LCD {
    constructor() {
      this.ram = new Uint8Array(128).fill(32); this.cg = new Uint8Array(64);
      this.dir = 0; this.enCG = false; this.dirCG = 0;
      this.luz = false; this.encendido = false; this.cuatro = false;
      this.nibble = null; this.previo = 0; this.inc = 1; this.version = 0;
    }
    escribir(b) {                       // P0=RS P1=RW P2=E P3=luz P4..P7=datos
      if (this.luz !== !!(b & 8)) { this.luz = !!(b & 8); this.version++; }
      if ((this.previo & 4) && !(b & 4) && !(b & 2)) this.pulso(this.previo >> 4, this.previo & 1);
      this.previo = b;
    }
    pulso(n, rs) {
      if (!this.cuatro) { if (n === 2 && !rs) this.cuatro = true; return; }
      if (this.nibble === null) { this.nibble = n; return; }
      const v = (this.nibble << 4) | n; this.nibble = null;
      rs ? this.dato(v) : this.orden(v);
      this.version++;
    }
    dato(v) {
      if (this.enCG) { this.cg[this.dirCG] = v; this.dirCG = (this.dirCG + 1) & 63; return; }
      this.ram[this.dir] = v; this.dir = (this.dir + this.inc) & 127;
    }
    orden(v) {
      if (v & 128) { this.enCG = false; this.dir = v & 127; }
      else if (v & 64) { this.enCG = true; this.dirCG = v & 63; }
      else if (v & 32 || v & 16) { /* funcion y desplazamiento: sin efecto visible aqui */ }
      else if (v & 8) this.encendido = !!(v & 4);
      else if (v & 4) this.inc = v & 2 ? 1 : -1;
      else if (v & 2) { this.dir = 0; this.enCG = false; }
      else if (v & 1) { this.ram.fill(32); this.dir = 0; this.inc = 1; this.enCG = false; }
    }
    codigos(fila) { return this.encendido ? [...this.ram.subarray(fila * 64, fila * 64 + 16)] : Array(16).fill(32); }
    texto(fila) {
      return this.codigos(fila).map(c => c === 0xDF ? '°' : c === 0xFF ? '█' : c < 16 ? '□' : c < 32 ? ' ' : String.fromCharCode(c)).join('');
    }
  }
  globalThis.LCD1602 = LCD;
})();
