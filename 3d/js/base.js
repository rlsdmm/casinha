// Casinha 3D · contas que todo mundo usa. Unidade do mundo: 1 = 1 metro. x cresce pro leste, z cresce pro sul (rua), y pra cima.
export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const mist = (a, b, k) => a + (b - a) * k;
export const suave = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
// chega perto de b sem pular, no mesmo ritmo com 20 ou 60 quadros por segundo
export const perseguir = (a, b, vel, dt) => b + (a - b) * Math.exp(-vel * dt);
export const difAng = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
export const girarPara = (a, b, vel, dt) => a + difAng(a, b) * (1 - Math.exp(-vel * dt));
export const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
// sorteio com semente: mesma semente, mesma sequência (o desenho da casa sai igual em todo aparelho)
export function sorteio(semente){
  let s = semente >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// ponto (x, z) do móvel -> mundo: giro em radianos, a frente do móvel é +z
export const paraMundo = (o, x, z) => { const c = Math.cos(o.ry), s = Math.sin(o.ry); return [o.x + x * c + z * s, o.z - x * s + z * c]; };
export const paraLocal = (o, x, z) => { const c = Math.cos(o.ry), s = Math.sin(o.ry), dx = x - o.x, dz = z - o.z; return [dx * c - dz * s, dx * s + dz * c]; };
export const guardado = { // o navegador pode negar (aba anônima, página embutida): o jogo segue sem lembrar
  sala: false, // jogando a dois: casa e família ficam em outro lugar, e as de quem joga sozinho não são tocadas
  // modo criativo (endereço com ?criativo): tudo numa gaveta à parte. Só os ajustes do aparelho são os mesmos
  criativo: /[?&]criativo\b/.test(globalThis.location && location.search || ""),
  onde(k){ return "casinha3d-" + (this.criativo && !["nivel", "qualidade", "paredes", "som", "viu", "adm"].includes(k) ? "criativo-" : "") + (this.sala && ["casa", "familia", "casa-antes"].includes(k) ? "dois-" : "") + k; },
  le(k){ try { return localStorage.getItem(this.onde(k)); } catch (e){ return null; } },
  grava(k, v){ try { v == null ? localStorage.removeItem(this.onde(k)) : localStorage.setItem(this.onde(k), v); } catch (e){} }
};
