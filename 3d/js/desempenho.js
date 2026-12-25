// Casinha 3D · o medidor e a qualidade. Conta os quadros, diz em português se está liso e, no automático, alivia o desenho sozinho.
//  alta: sombra viva em tudo · média: sombra da casa refeita de vez em quando, bolinha de sombra embaixo das pessoas · leve: só a luz
import { clamp, guardado } from "./base.js?v=10";

export const NIVEIS = { alta: { nome: "Alta", px: 2, sombra: 2048, viva: true }, media: { nome: "Média", px: 1.6, sombra: 2048, viva: false }, leve: { nome: "Leve", px: 1.15, sombra: 0, viva: false } };
// a escada: primeiro perde a sombra viva, depois um pouco de nitidez, por último toda sombra
const DEGRAUS = [["alta", 1], ["media", 1], ["media", .8], ["leve", 1], ["leve", .8], ["leve", .62]];
export const JUIZO = { liso: { nome: "Está liso", curto: "Liso" }, meio: { nome: "Dá pra jogar", curto: "Ok" }, pesado: { nome: "Está pesado", curto: "Pesado" }, medindo: { nome: "Medindo", curto: "Medindo" } };

export class Desempenho {
  constructor(aplica, placa = ""){
    this.aplica = aplica; this.placa = placa; this.modo = guardado.le("qualidade") || "auto"; if (this.modo !== "auto" && !NIVEIS[this.modo]) this.modo = "auto";
    const fraca = /swiftshader|llvmpipe|basic render|software/i.test(placa), dedo = typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches, nuc = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4;
    const g = guardado.le("nivel"); this.nivel = this.modo !== "auto" ? this.modo : NIVEIS[g] ? g : fraca ? "leve" : dedo || nuc < 4 || mem < 4 ? "media" : "alta"; this.d = DEGRAUS.findIndex(x => x[0] === this.nivel); this.escala = 1; this.zera(); this.ruins = this.bons = this.trava = this.teto = this.t = this.cpu = 0; this.pena = 20000; this.prova = null; this.aplica(this.nivel, this.escala);
  }
  zera(){ this.q = []; this.soma = 0; this.jan = []; this.janS = 0; }
  escolhe(modo){ this.modo = modo; this.teto = 0; this.prova = null; this.ruins = this.bons = 0; guardado.grava("qualidade", modo === "auto" ? null : modo); this.d = DEGRAUS.findIndex(x => x[0] === (modo === "auto" ? this.nivel : modo)); this.vai(this.d); }
  vai(d){ this.d = d; const [n, e] = DEGRAUS[d], mudou = n !== this.nivel; this.nivel = n; this.escala = e; if (this.modo === "auto") guardado.grava("nivel", n); this.aplica(n, e, mudou); this.zera(); }
  pula(){ this.jan = []; this.janS = 0; } // voltou de uma pausa: esses quadros não contam
  quadro(ms, cpu){
    if (ms > 1000) return this.pula(); this.t += ms; this.cpu += (cpu - this.cpu) * .05; this.q.push(ms); this.soma += ms; while (this.soma > 7000 && this.q.length > 20) this.soma -= this.q.shift();
    this.jan.push(ms); this.janS += ms; if (this.janS < 1600 || this.jan.length < 10) return; const o = this.jan.sort((a, b) => a - b), n = Math.max(6, Math.floor(o.length * .9)); let s = 0; for (let i = 0; i < n; i++) s += o[i]; const fps = 1000 * n / s; this.pula(); if (this.modo === "auto" && !this.preso) this.ajusta(fps);
  }
  // devagar: desce um degrau por vez até ficar liso. Se nem o último resolve, fica no mais bonito entre os que deram o mesmo ritmo
  // (é o caso do celular em economia de bateria, que trava em 30: não adianta enfear o desenho)
  ajusta(fps){
    if (this.teto){ if (fps > this.teto * .8 && fps < this.teto * 1.35) return; this.teto = 0; this.ruins = 1; }
    if (fps < 47){
      this.bons = 0; if (++this.ruins < 2 && !this.prova) return; this.ruins = 0; (this.prova = this.prova || {})[this.d] = fps; if (this.d < DEGRAUS.length - 1) return this.vai(this.d + 1);
      const m = Math.max(...Object.values(this.prova)), k = Object.keys(this.prova).map(Number).sort((a, b) => a - b).find(d => this.prova[d] > m * .92); this.teto = this.prova[k]; this.prova = null; if (k !== this.d) this.vai(k); return;
    }
    this.ruins = 0; if (this.prova){ this.prova = null; this.trava = this.t + this.pena; this.pena = Math.min(this.pena * 2, 900000); }
    if (fps < 56) this.bons = 0; else if (++this.bons >= 6 && this.d > 0 && this.t > this.trava){ this.bons = 0; this.trava = this.t + 8000; this.vai(this.d - 1); }
  }
  static conta(q){ // média, o pior 1% e as engasgadas
    if (q.length < 20) return null; let s = 0; for (const v of q) s += v; const o = [...q].sort((a, b) => b - a), k = Math.max(1, Math.round(q.length * .01)); let p = 0; for (let i = 0; i < k; i++) p += o[i]; const fps = 1000 * q.length / s, eng = q.filter(v => v > Math.max(50, 2.6 * s / q.length)).length;
    return { fps, baixo: 1000 * k / p, engasgos: eng, seg: s / 1000, v: fps >= 50 && eng / (s / 1000) < .8 ? "liso" : fps >= 27 ? "meio" : "pesado" };
  }
  juizo(){ const c = this.soma > 3500 ? Desempenho.conta(this.q) : null; if (c && this.teto) c.teto = 1; return c || { v: "medindo", fps: 0 }; }
}
// nome curto do navegador e do sistema, só pra copiar no resultado
export function aparelho(){
  const u = navigator.userAgent, m = /Edg\/(\d+)/.exec(u) || /OPR\/(\d+)/.exec(u) || /SamsungBrowser\/(\d+)/.exec(u) || /Firefox\/(\d+)/.exec(u) || /Chrome\/(\d+)/.exec(u) || /Version\/(\d+).*Safari/.exec(u), nav = /Edg\//.test(u) ? "Edge" : /OPR\//.test(u) ? "Opera" : /SamsungBrowser/.test(u) ? "Samsung Internet" : /Firefox/.test(u) ? "Firefox" : /Chrome/.test(u) ? "Chrome" : /Safari/.test(u) ? "Safari" : "navegador";
  const so = /Android/.test(u) ? "Android" : /iPhone|iPad/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1) ? "iPhone ou iPad" : /Windows/.test(u) ? "Windows" : /Mac/.test(u) ? "Mac" : /CrOS/.test(u) ? "Chromebook" : /Linux/.test(u) ? "Linux" : "outro sistema"; return nav + (m ? " " + m[1] : "") + " no " + so;
}
