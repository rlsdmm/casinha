// Casinha 3D · o medidor e a qualidade. Conta os quadros, diz em português se está liso e, no automático, alivia o desenho sozinho.
//  alta: sombra viva em tudo · média: sombra da casa refeita de vez em quando, bolinha de sombra embaixo das pessoas · leve: só a luz
import { clamp, guardado } from "./base.js?v=1";

export const NIVEIS = { alta: { nome: "Alta", px: 2, sombra: 2048, viva: true }, media: { nome: "Média", px: 1.25, sombra: 2048, viva: false }, leve: { nome: "Leve", px: 1, sombra: 0, viva: false } };
const ORDEM = ["leve", "media", "alta"];
export const JUIZO = { liso: { nome: "Está liso", curto: "Liso" }, meio: { nome: "Dá pra jogar", curto: "Ok" }, pesado: { nome: "Está pesado", curto: "Pesado" }, medindo: { nome: "Medindo", curto: "Medindo" } };

export class Desempenho {
  constructor(aplica, placa = ""){
    this.aplica = aplica; this.placa = placa; this.modo = guardado.le("qualidade") || "auto"; if (this.modo !== "auto" && !NIVEIS[this.modo]) this.modo = "auto";
    const fraca = /swiftshader|llvmpipe|basic render|software/i.test(placa), dedo = typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches, nuc = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4;
    const g = guardado.le("nivel"); this.nivel = this.modo !== "auto" ? this.modo : NIVEIS[g] ? g : fraca ? "leve" : dedo || nuc < 4 || mem < 4 ? "media" : "alta"; this.escala = 1; this.zera(); this.ruins = this.bons = 0; this.trava = 0; this.pena = 20000; this.t = 0; this.cpu = 0; this.aplica(this.nivel, this.escala);
  }
  zera(){ this.q = []; this.soma = 0; this.jan = []; this.janS = 0; }
  escolhe(modo){ this.modo = modo; guardado.grava("qualidade", modo === "auto" ? null : modo); if (modo !== "auto") this.troca(modo, 1); this.ruins = this.bons = 0; }
  troca(n, e){ const mudou = n !== this.nivel; this.nivel = n; this.escala = e; if (this.modo === "auto") guardado.grava("nivel", n); this.aplica(n, e, mudou); this.zera(); }
  pula(){ this.jan = []; this.janS = 0; } // voltou de uma pausa: esses quadros não contam
  quadro(ms, cpu){
    if (ms > 1000) return this.pula(); this.t += ms; this.cpu += (cpu - this.cpu) * .05; this.q.push(ms); this.soma += ms; while (this.soma > 7000 && this.q.length > 20) this.soma -= this.q.shift();
    this.jan.push(ms); this.janS += ms; if (this.janS < 1600 || this.jan.length < 10) return; const o = this.jan.sort((a, b) => a - b), n = Math.max(6, Math.floor(o.length * .9)); let s = 0; for (let i = 0; i < n; i++) s += o[i]; const fps = 1000 * n / s; this.pula(); if (this.modo !== "auto" || this.preso) return;
    if (fps < 47){ this.bons = 0; if (++this.ruins >= 2){ this.ruins = 0; this.piora(); } } else { this.ruins = 0; if (fps > 56 && ++this.bons >= 7 && this.t > this.trava){ this.bons = 0; this.melhora(); } }
  }
  piora(){ const min = this.nivel === "leve" ? .62 : .78; if (this.escala > min + .02) this.troca(this.nivel, Math.max(min, this.escala - .19)); else if (this.nivel !== "leve") this.troca(ORDEM[ORDEM.indexOf(this.nivel) - 1], 1); else return; this.trava = this.t + this.pena; this.pena = Math.min(this.pena * 2, 600000); }
  melhora(){ if (this.escala < .99) this.troca(this.nivel, Math.min(1, this.escala + .19)); else if (this.nivel !== "alta" && this.pena < 70000) this.troca(ORDEM[ORDEM.indexOf(this.nivel) + 1], .81); else return; this.trava = this.t + 12000; }
  static conta(q){ // média, o pior 1% e as engasgadas
    if (q.length < 20) return null; let s = 0; for (const v of q) s += v; const o = [...q].sort((a, b) => b - a), k = Math.max(1, Math.round(q.length * .01)); let p = 0; for (let i = 0; i < k; i++) p += o[i]; const fps = 1000 * q.length / s, eng = q.filter(v => v > Math.max(50, 2.6 * s / q.length)).length;
    return { fps, baixo: 1000 * k / p, engasgos: eng, seg: s / 1000, v: fps >= 50 && eng / (s / 1000) < .8 ? "liso" : fps >= 27 ? "meio" : "pesado" };
  }
  juizo(){ const c = this.soma > 3500 ? Desempenho.conta(this.q) : null; return c || { v: "medindo", fps: 0 }; }
}
// nome curto do navegador e do sistema, só pra copiar no resultado
export function aparelho(){
  const u = navigator.userAgent, m = /Edg\/(\d+)/.exec(u) || /OPR\/(\d+)/.exec(u) || /SamsungBrowser\/(\d+)/.exec(u) || /Firefox\/(\d+)/.exec(u) || /Chrome\/(\d+)/.exec(u) || /Version\/(\d+).*Safari/.exec(u), nav = /Edg\//.test(u) ? "Edge" : /OPR\//.test(u) ? "Opera" : /SamsungBrowser/.test(u) ? "Samsung Internet" : /Firefox/.test(u) ? "Firefox" : /Chrome/.test(u) ? "Chrome" : /Safari/.test(u) ? "Safari" : "navegador";
  const so = /Android/.test(u) ? "Android" : /iPhone|iPad/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1) ? "iPhone ou iPad" : /Windows/.test(u) ? "Windows" : /Mac/.test(u) ? "Mac" : /CrOS/.test(u) ? "Chromebook" : /Linux/.test(u) ? "Linux" : "outro sistema"; return nav + (m ? " " + m[1] : "") + " no " + so;
}
