// Tarjeta microSD virtual: protocolo SPI y un disco FAT16 en memoria.
(() => {
  const SECTORES = 8192, FAT = 32, RAIZ = 1 + 2 * FAT, DATOS = RAIZ + 32;

  class TarjetaSD {
    constructor() { this.formatear(); this.reiniciar(); }

    formatear() {
      this.s = new Map();
      const b = this.sector(0), v = new DataView(b.buffer);
      b.set([0xEB, 0x3C, 0x90]);
      b.set([...'MSDOS5.0'].map(c => c.charCodeAt(0)), 3);
      v.setUint16(11, 512, true); b[13] = 1; v.setUint16(14, 1, true); b[16] = 2;
      v.setUint16(17, 512, true); v.setUint16(19, SECTORES, true); b[21] = 0xF8;
      v.setUint16(22, FAT, true); v.setUint16(24, 63, true); v.setUint16(26, 255, true);
      b[36] = 0x80; b[38] = 0x29; b.set([...'KITSOLDADURFAT16   '].map(c => c.charCodeAt(0)), 43);
      b[510] = 0x55; b[511] = 0xAA;
      for (const f of [1, 1 + FAT]) this.sector(f).set([0xF8, 0xFF, 0xFF, 0xFF]);
    }
    sector(n) { if (!this.s.has(n)) this.s.set(n, new Uint8Array(512)); return this.s.get(n); }

    reiniciar() { this.cmd = []; this.cola = []; this.acmd = false; this.lista = false; this.escribe = null; }

    // Un byte de ida y uno de vuelta, como en el bus SPI real.
    byte(x) {
      const r = this.cola.length ? this.cola.shift() : 0xFF;
      if (this.escribe) {
        const e = this.escribe;
        if (!e.datos) { if (x === 0xFE) e.datos = []; }
        else {
          e.datos.push(x);
          if (e.datos.length === 514) {
            this.sector(e.n).set(e.datos.slice(0, 512));
            this.cola = [0x05, 0x00, 0xFF]; this.escribe = null;
          }
        }
        return r;
      }
      if (this.cmd.length || (x & 0xC0) === 0x40) {
        this.cmd.push(x);
        if (this.cmd.length === 6) { this.comando(this.cmd); this.cmd = []; }
      }
      return r;
    }

    comando(c) {
      const n = c[0] & 0x3F, arg = ((c[1] << 24) | (c[2] << 16) | (c[3] << 8) | c[4]) >>> 0;
      const app = this.acmd; this.acmd = false;
      const r1 = this.lista ? 0 : 1;
      const resp = (...b) => { this.cola = [0xFF, ...b]; };
      if (n === 0) { this.lista = false; resp(1); }
      else if (n === 8) resp(r1, 0, 0, 1, c[4]);
      else if (n === 55) { this.acmd = true; resp(r1); }
      else if (n === 41 && app) { this.lista = true; resp(0); }
      else if (n === 58) resp(r1, 0xC0, 0xFF, 0x80, 0);
      else if (n === 13) resp(0, 0);
      else if (n === 17) resp(0, 0xFF, 0xFE, ...this.sector(arg), 0xFF, 0xFF);
      else if (n === 24) { resp(0); this.escribe = { n: arg, datos: null }; }
      else resp(4 | r1);
    }

    archivos() {
      const lista = [];
      for (let i = 0; i < 512; i++) {
        const e = this.sector(RAIZ + (i >> 4)).subarray((i % 16) * 32, (i % 16) * 32 + 32);
        if (e[0] === 0) break;
        if (e[0] === 0xE5 || e[11] & 0x18 || e[11] === 0x0F) continue;
        const txt = (a, b) => String.fromCharCode(...e.subarray(a, b)).trim();
        const ext = txt(8, 11), v = new DataView(e.buffer, e.byteOffset, 32);
        lista.push({ nombre: (txt(0, 8) + (ext && '.' + ext)).toLowerCase(), cluster: v.getUint16(26, true), tam: v.getUint32(28, true) });
      }
      return lista;
    }

    leer(nombre) {
      const f = this.archivos().find(a => a.nombre === nombre);
      if (!f) return null;
      const out = new Uint8Array(f.tam);
      let c = f.cluster;
      for (let p = 0; p < f.tam && c >= 2 && c < 0xFFF0; p += 512) {
        out.set(this.sector(DATOS + c - 2).subarray(0, Math.min(512, f.tam - p)), p);
        const fat = this.sector(1 + (c >> 8)), k = (c & 255) * 2;
        c = fat[k] | (fat[k + 1] << 8);
      }
      return new TextDecoder().decode(out);
    }
  }
  globalThis.TarjetaSD = TarjetaSD;
})();
