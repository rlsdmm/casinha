// Casinha 3D · o tempo lá fora: estações, chuva, temporal e neve, e o que muda na vida por causa deles. Só regra, sem desenho (ceu.js desenha).
//  · quase nada é guardado: o tempo de cada dia sai da semente da rua (e.rua.sem) e do número do dia, então os dois aparelhos veem a mesma chuva e dá pra fazer previsão que sempre acerta
//  · e.semclima = o jogador desligou chuva e neve · e.bon = { x, z, em } o boneco de neve do quintal, que derrete com a neve
//  · o dia do jogo vira às 5h. As estações seguem as datas de festas.js: carnaval no verão, São João no inverno, Dia das Crianças na primavera, Natal no verão de novo
import { hash, clamp, suave } from "./base.js?v=27";
import { LOTE, PORTAO, P, Q, OX, OZ, NI, lugar } from "./planta.js?v=27";
import { usoDe } from "./catalogo.js?v=27";
import { ACOES, faz } from "./acoes.js?v=27";
import { dataDe, ANO } from "./festas.js?v=27";
import { naViagem } from "./destinos.js?v=27";

const DIA = 1440, NADA = { k: "sol", f: 0, n: 0, neve: 0, molhado: 0 };
export const ESTACOES = { verao: { nome: "Verão", ic: "sol", chega: "O verão chegou. Dias quentes, com pancada de chuva no fim da tarde" }, outono: { nome: "Outono", ic: "folhaseca", chega: "O outono chegou, e as folhas começaram a mudar de cor" }, inverno: { nome: "Inverno", ic: "neve", chega: "O inverno chegou. Pode até nevar" }, primavera: { nome: "Primavera", ic: "flor", chega: "A primavera chegou, e o jardim está florido" } };
export const TEMPOS = { sol: { nome: "Sol", ic: "sol" }, nublado: { nome: "Nublado", ic: "nuvem" }, chuva: { nome: "Chuva", ic: "chuva" }, temporal: { nome: "Temporal", ic: "temporal" }, neve: { nome: "Neve", ic: "neve" } };
// quanto de cada tempo cabe em cada estação, em cem
const CHANCE = { verao: [["sol", 54], ["nublado", 12], ["chuva", 19], ["temporal", 15]], outono: [["sol", 44], ["nublado", 26], ["chuva", 26], ["temporal", 4]], inverno: [["sol", 36], ["nublado", 24], ["chuva", 12], ["neve", 28]], primavera: [["sol", 58], ["nublado", 16], ["chuva", 23], ["temporal", 3]] };

export const diaDe = min => Math.floor((min - 300) / DIA);
export const estacao = d => { const x = ((d % ANO) + ANO) % ANO; return x >= 25 || x <= 4 ? "verao" : x <= 11 ? "outono" : x <= 18 ? "inverno" : "primavera"; };
const guarda = new Map();
// o tempo do dia d: { k, de, ate } com as horas em minutos desde as 5h da manhã
export function doDia(v, d, la){
  if (v.e.ceu && v.e.ceu.d === d && !la) return v.e.ceu; // escolhido no painel (adm.js)
  if (!v.e.rua || v.e.semclima || d < 0) return { k: "sol", de: 0, ate: 0 }; const s = v.e.rua.sem || 1, L = la || (naViagem(v) || {}).id || "", c = s + ":" + d + L; let r = guarda.get(c); if (r) return r;
  const E = estacao(d), h = n => hash("ceu" + s + "." + d + "." + n) % 1000 / 1000, x = ((d % ANO) + ANO) % ANO; let k = "sol", q = h(1) * 100; for (const [n, p] of CHANCE[E]){ k = n; if ((q -= p) < 0) break; }
  if (d < 1) k = "sol"; else if (x === 14) k = "neve"; else if (dataDe(d) && k !== "sol") k = "nublado"; // todo inverno neva pelo menos um dia, e em dia de festa não chove
  if (L === "praia") k = k === "neve" || h(4) < .7 ? "sol" : k; else if (L === "serra" && E === "inverno") k = h(4) < .62 ? "neve" : k; else if (L === "capital" && k === "temporal") k = "chuva";
  const de = k === "neve" ? 90 + h(2) * 150 : k === "temporal" ? 540 + h(2) * 200 : k === "chuva" ? E === "verao" ? 480 + h(2) * 180 : 120 + h(2) * 520 : 0, dura = k === "neve" ? 480 + h(3) * 260 : k === "temporal" ? 110 + h(3) * 90 : k === "chuva" ? E === "verao" ? 90 + h(3) * 90 : 170 + h(3) * 240 : 0;
  r = { k, de: Math.round(de), ate: Math.round(de + dura) }; if (guarda.size > 60) guarda.clear(); guarda.set(c, r); return r;
}
// o que está acontecendo agora: k = o tempo · f = força da chuva ou da neve · n = quanto o céu fechou · neve = neve no chão · molhado = chão molhado (tudo de 0 a 1)
// la = o destino que a maquete está mostrando (lá pode fazer sol com neve aqui)
export function agora(v, min = v.e.min, la){
  const d = diaDe(min), t = min - 300 - d * DIA, D = doDia(v, d, la), O = doDia(v, d - 1, la); if (D.k === "sol" && O.k !== "neve") return NADA;
  const cai = D.k !== "sol" && D.k !== "nublado", f = cai ? suave(D.de, D.de + 24, t) * (1 - suave(D.ate - 35, D.ate, t)) : 0, n = D.k === "nublado" ? .55 * suave(0, 90, t) * (1 - suave(1290, 1430, t)) : cai ? (D.k === "neve" ? .5 : D.k === "temporal" ? 1 : .8) * suave(D.de - 90, D.de + 10, t) * (1 - suave(D.ate - 20, D.ate + 60, t)) : 0;
  let neve = D.k === "neve" ? suave(D.de + 10, D.de + 190, t) : 0; if (O.k === "neve") neve = Math.max(neve, 1 - suave(270, 500, t)); // a de ontem derrete no fim da manhã
  const molhado = cai && D.k !== "neve" ? suave(D.de, D.de + 40, t) * (1 - suave(D.ate + 20, D.ate + 170, t)) : O.k === "neve" ? suave(270, 330, t) * (1 - suave(500, 640, t)) * .7 : 0;
  return { k: f > .02 ? D.k : n > .25 ? "nublado" : "sol", f, n, neve, molhado };
}
export const chove = v => { const a = agora(v); return a.f > .2 && a.k !== "neve"; }, neva = v => { const a = agora(v); return a.f > .2 && a.k === "neve"; }, temNeve = v => agora(v).neve > .45;
export function previsao(v, n = 3){ // hoje e os próximos dias, com o período em que cai água
  const d = diaDe(v.e.min), L = []; for (let i = 0; i < n; i++){ const D = doDia(v, d + i), T = TEMPOS[D.k], h = (300 + D.de) / 60, cai = D.k !== "sol" && D.k !== "nublado", foi = !i && cai && v.e.min - 300 - d * DIA > D.ate; L.push({ em: i, k: D.k, ic: T.ic, nome: T.nome, quando: !cai ? "O dia inteiro" : foi ? "Já passou" : h < 11 ? "De manhã" : h < 14.5 ? "Depois do almoço" : "No fim da tarde" }); } return L;
}

// ---- o que não combina com o tempo de agora. "" = pode
const CEU = { sol: 1, estrelas: 1, sombra: 1, piscina: 1, nadar: 1, brincagua: 1, correr: 1, regarhorta: 1, churrasco: 1, pulacama: 1, balancar: 1 }, SO_SOL = { sol: 1, estrelas: 1, sombra: 1 };
const laFora = m => !!m && lugar(m.x, m.z) < 0;
export function impede(v, a, m){
  if (!CEU[a] || (m && !laFora(m))) return ""; const c = agora(v); if (c.f > .2) return c.k === "neve" ? "Está nevando" : a === "regarhorta" ? "A chuva já está regando" : "Está chovendo"; if (c.neve > .45 && a !== "churrasco" && a !== "correr") return "Está tudo coberto de neve"; if (SO_SOL[a] && c.n > .6) return "O céu está fechado"; return "";
}
// na hora de escolher sozinho: com chuva ninguém procura o que fazer no quintal
export function puxa(v, a, m){ const c = agora(v); if (impede(v, a, m)) return 0; if (c.f > .2 && m && laFora(m)) return .08; if (a === "lareira" && estacao(diaDe(v.e.min)) === "inverno") return 1.8; return 1; }
export const praSeco = (v, x, z) => !(lugar(x, z) < 0 && agora(v).f > .2);
// um canto dentro de casa pra quem estava à toa na chuva
function abrigo(v, p){ let r = null, md = 1e9; const R = v.regiaoDe(p); for (const c of P.comodos) if (c.tipo !== "banheiro") for (const k of c.cel){ const x = OX + (k % NI + .5) * Q, z = OZ + ((k / NI | 0) + .5) * Q, d = Math.hypot(x - p.x, z - p.z); if (d < md && v.limpo(x, z, .25) && v.mapa.regiao(x, z) === R && !v.gente.some(g => g !== p && Math.hypot(g.x - x, g.z - z) < .6)){ md = d; r = [x, z]; } } return r; }

// ---- uma vez por minuto do jogo
export function tique(v){
  const e = v.e; if (!e.rua || !v.rua) return; const c = agora(v), d = diaDe(e.min), H = v.hora(), D = doDia(v, d); if (e.bon && (c.neve < .25 || e.onde)) if (!e.onde){ e.bon = null; v.avisa("neve", "O boneco de neve derreteu. Até o próximo inverno", null); }
  // os avisos: a estação que chega e o tempo que vira
  if (!e.onde && H > 6.5 && H < 12 && v._est !== d){ const E = estacao(d); if (v._est != null || E !== estacao(d - 1)) if (E !== estacao(d - 1)) v.avisa(ESTACOES[E].ic, ESTACOES[E].chega, null); v._est = d; }
  const cai = c.f > .2 ? c.k : ""; if (v._cai == null) v._cai = cai; if (cai !== v._cai){ v._cai = cai; if (cai && !e.onde) v.avisa(TEMPOS[cai].ic, cai === "neve" ? "Está nevando!" : cai === "temporal" ? "Vem temporal aí. Melhor ficar em casa" : "Começou a chover", null); if (cai) for (const p of v.gente) if (p.nosso && !p.dormindo && p.idade !== "bebe") v.pensa(p, TEMPOS[cai].ic, 3); }
  for (const p of v.gente){
    if (p.idade === "bebe" || p.dormindo || p.some) continue; const fora = lugar(p.x, p.z) < 0, s = p.s;
    if (c.f > .2 && fora){
      p.pingo = (p.pingo || 0) + 1; const brinca = p.acao && (p.acao.a === "nachuva" || p.acao.a === "guerraneve" || p.acao.a === "bonecodeneve");
      if (p.nosso && c.k !== "neve" && p.pingo === 6 && !brinca) p.idade === "crianca" ? v.sente(p, "Tomei banho de chuva", 4, 120) : v.sente(p, "Peguei chuva", -3, 120);
      if (p.nosso && v.e.auto && !p.acao && !p.par && !p.vaga && !(p.cam && p.cam.length) && !p.s.pl && !p.colo && e.min - s.cmd > 6){ const a = abrigo(v, p); if (a) p.cam = v.rota(p, a[0], a[1]); }
    } else p.pingo = 0;
    if (p.nosso && !fora && s.ceu !== d && c.f > .5 && H > 6 && v.sorte() < .06){ s.ceu = d; if (c.k === "temporal" && p.idade === "crianca") v.sente(p, "Medo de trovão", -4, 120); else c.k === "neve" ? v.sente(p, "Está nevando lá fora", 6, 300) : v.sente(p, "Barulhinho de chuva", 5, 240); }
  }
}

// ---- o que dá pra fazer com a chuva e com a neve
function clareira(v, p, r){ let q = null, md = 1e9; const R = v.regiaoDe(p); for (let z = LOTE.z0 + 1.6; z < PORTAO.z - .7; z += .5) for (let x = LOTE.x0 + 1.6; x < LOTE.x1 - 1.6; x += .5){ if (lugar(x, z) >= 0 || Math.abs(x - 6.5) < 1.1 && z > 8) continue; const d = Math.hypot(x - p.x, z - p.z); if (d < md && v.limpo(x, z, r) && v.mapa.regiao(x, z) === R){ md = d; q = [+x.toFixed(2), +z.toFixed(2)]; } } return q; }
const emCasa = v => (!v.e.onde || !!naViagem(v)) && !v.e.fogo && !v.e.roubo;
export const JUNTOS_CL = {
  dancarchuva: { cat: "amor", amor: 1, aba: "mimo", base: .4, duo: "nachuva", nome: "Dançar na chuva", rotulo: () => "Dançar na chuva", frase: "Dançar na chuva com %", ic: "chuva", nec: { social: 6 }, am: 3, ro: 4, min: 2.6, perto: .75, some: (v, p, q, R) => !R.casal || !emCasa(v) || !(p.nosso || p.mora) || !(q.nosso || q.mora) || !chove(v), quer: (v, p, q, R) => R.casal && R.ro > 45 && !v.magoa(p, q) && !q.dormindo && v.sorte() < .03 ? 1 : 0, trava: (v, p) => clareira(v, p, .8) ? "" : "Falta espaço no quintal" },
  boladeneve: { cat: "bem", base: .12, duo: "guerraneve", nome: "Fazer guerra de bola de neve", frase: "Fazer guerra de bola de neve com %", ic: "neve", nec: { social: 8, diversao: 6 }, am: 3, min: 2.4, perto: .85, some: (v, p, q) => !emCasa(v) || !temNeve(v) || p.idade === "bebe" || q.idade === "bebe" || p.f.fase === "idoso" || q.f.fase === "idoso" || !v.dia(), quer: (v, p, q) => v.magoa(p, q) || q.dormindo ? 0 : 1, trava: (v, p) => clareira(v, p, 1.3) ? "" : "Falta espaço no quintal" }
};
const espera = (com, lim) => faz("", null, 1, null, { ate: "par", com, lim, soc: 1 }), SO_CASA = { em: [], fora: 1, nec: {} }, J = (s, o) => Object.assign(s, o);
export const ondeDuo = (v, a, duo) => clareira(v, a, duo === "guerraneve" ? 1.3 : .8), meuDuo = d => d === "nachuva" || d === "guerraneve";
export const ACOES_CL = {
  nachuva: { ...SO_CASA, nome: "Dançar na chuva", ger: "Dançando na chuva", ic: "chuva", passos(v, p, a, q){ const [x, z] = a.acao.pos, s = a.acao.lado; return [{ k: "irx", x: x + s * .34, z, corre: 1, olha: [x - s, z] }, J(espera(q.id, 25), { pose: "pe", gesto: "ri" }), faz("pe", "danca", 22, { diversao: 34, social: 26, higiene: -4 }, { soc: 1, com: q.id, olhaPar: q.id, musica: s < 0 ? "eu" : undefined, tom: "lenta" }), faz("pe", "derrete", 3, { social: 6 }, { olhaPar: q.id })]; }, sente: ["Dançamos na chuva", 14, 900] },
  guerraneve: { ...SO_CASA, nome: "Guerra de bola de neve", ger: "Numa guerra de bola de neve", ic: "neve", passos(v, p, a, q){ const [x, z] = a.acao.pos, s = a.acao.lado, L = [{ k: "irx", x: x + s * 1.05, z, corre: 1, olha: [x - s, z] }, J(espera(q.id, 25), { pose: "pe", gesto: "ri" })]; for (let i = 0; i < 4; i++) L.push(faz("pe", "baixo", 1.6, null, { olhaPar: q.id }), faz("pe", "arremessa", 1.8, { diversao: 9, social: 6, energia: -1.5 }, { olhaPar: q.id, neve: q.id }), faz("pe", (i + (s > 0 ? 1 : 0)) % 2 ? "ri" : "surpresa", 1.4, null, { olhaPar: q.id })); return L; }, sente: ["Guerra de bola de neve", 10, 420] },
  bonecodeneve: { nome: "Fazer um boneco de neve", ger: "Fazendo um boneco de neve", ic: "neve", em: ["eu"], base: .16, pref: 1.2, nec: { diversao: 44 }, some: (v, p) => !emCasa(v) || v.e.onde || !temNeve(v) || !!v.e.bon || !v.dia() || p.idade === "bebe" || !(p.nosso || p.mora) || v.gente.some(q => q !== p && q.acao && q.acao.a === "bonecodeneve"), passos(v, p){ const c = clareira(v, p, .9); if (!c) return "Falta espaço no quintal"; const [x, z] = c; return [{ k: "irx", x, z: z + .62, olha: [x, z] }, faz("pe", "baixo", 9, { diversao: 14 }), { k: "irx", x: x + .62, z, olha: [x, z] }, faz("pe", "baixo", 9, { diversao: 14 }), { k: "irx", x, z: z + .62, olha: [x, z] }, faz("pe", "arruma2", 5, { diversao: 8 }), { k: "ev", ev: "boneconeve", x, z }, faz("pe", "viva", 3, { diversao: 8, energia: -4 })]; }, sente: ["Fiz um boneco de neve", 9, 480] }
};
export const meu = ev => ev === "boneconeve";
export function evento(v, p, s){ if (temNeve(v)) v.e.bon = { x: s.x, z: s.z, em: Math.round(v.e.min) }; }
export function aplicar(v, c){ if (!!v.e.semclima === !c.v) return false; v.e.semclima = c.v ? null : 1; guarda.clear(); if (!c.v) v.e.bon = null; v._cai = ""; return true; }
// quem anda na chuva sem nada na mão abre o guarda-chuva
export const guardaChuva = (v, p) => p.vel > .02 && !p.corre && p.idade !== "bebe" && lugar(p.x, p.z) < 0 && chove(v);
export const intensidade = c => clamp(c.f * (c.k === "temporal" ? 1.35 : 1), 0, 1.35);
