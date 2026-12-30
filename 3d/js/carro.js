// Casinha 3D · o carro da família: comprar, dar uma volta, ir trabalhar com ele e lavar. Só regra, sem desenho (garagem.js desenha).
//  · e.carro = { m: modelo, c: cor, suj: 0 a 100 }
//  · e.saiu = { k: "volta" | "trab", ids, fase: "entra" | "fora", de, ate, lim } enquanto alguém está usando. O lugar do carro sai da conta do relógio, então os dois aparelhos veem igual
import { clamp } from "./base.js?v=29";
import { reais } from "./precos.js?v=29";

let quemSai, some, quemVai, marca, faz, chove; export const liga = o => { ({ quemSai, some, quemVai, marca, faz, chove } = o); }; // vida.js entrega: importar daqui faria uma roda de arquivos que se esperam
export const MODELOS = [
  { nome: "Compacto", preco: 1600, lug: 4, diz: "Pequeno, fácil de estacionar. Cabem quatro." },
  { nome: "Perua", preco: 2400, lug: 6, diz: "Comprida, com bagageiro no teto. Cabem seis." },
  { nome: "Jipinho", preco: 3200, lug: 4, diz: "Rodão, estepe atrás e capota de lona. Cabem quatro." }
];
export const CORES = [["Vermelho", "#e4574a"], ["Azul", "#3f8fd0"], ["Amarelo", "#f2b441"], ["Verde", "#4fa77e"], ["Creme", "#f3e3c3"], ["Rosa", "#ef8fab"], ["Roxo", "#8268b8"], ["Grafite", "#4b4a5c"]];
export const VAGA = { x: 10.4, z: 13.56 }, GASOLINA = 8, PINTURA = 90, PASSEIO = 50;
const junta = l => l.length < 2 ? l[0] || "" : l.slice(0, -1).join(", ") + " e " + l[l.length - 1];
const PE = 12.5, VISTAS = ["Deu pra ver a cidade inteira lá do mirante", "Teve pastel na beira da estrada", "O rádio tocou a música preferida de todo mundo", "Um arco-íris apareceu no caminho", "Passaram devagarinho pela orla", "Pararam pra tomar um sorvete"];

export const revende = v => Math.round(MODELOS[v.e.carro.m].preco * .6 / 10) * 10;
export const carroLivre = v => !!v.e.carro && !v.e.saiu && !dentro(v), dentro = v => v.gente.some(p => p.faz && p.faz.oculto === "carro"); // dentro = um casal está namorando nele: vidro embaçado e ninguém sai com ele
// onde o carro está: null = longe. k = tamanho (some e aparece na ponta da rua), v = velocidade
export function lugarDoCarro(e){
  if (!e.carro) return null; const s = e.saiu; if (!s || s.fase !== "fora") return { x: VAGA.x, k: 1, v: 0 };
  const t = e.min - s.de, u = s.ate - e.min; if (t < 6 && t < (s.ate - s.de) / 2){ const a = Math.max(0, t - .4), x = VAGA.x + .7 * a * a, k = clamp((15.4 - x) / 1, 0, 1); return k > 0 ? { x, k, v: 1.4 * a } : null; }
  if (u < 6){ const a = Math.max(0, u), x = VAGA.x - .7 * a * a, k = clamp((x + 2.6) / 1, 0, 1); return k > 0 ? { x, k, v: 1.4 * a } : null; } return null;
}

// ---- comprar e cuidar
export const podeComprar = (v, m) => v.e.onde ? "Só na casa de vocês" : v.e.carro ? "Vocês já têm um carro" : v.e.din && v.saldo < MODELOS[m].preco ? "Faltam " + reais(MODELOS[m].preco - Math.max(0, v.saldo)) : "";
export const naRuaDoCarro = v => !v.e.carro ? "" : v.e.saiu ? v.e.saiu.k === "trab" ? v.nome(v.e.saiu.ids[0]) + " foi trabalhar com ele" : junta(v.e.saiu.ids.map(id => v.nome(id))) + (v.e.saiu.ids.length > 1 ? " saíram com ele" : " saiu com ele") : "";
export function aplicar(v, c){
  const e = v.e; if (c.f === "compra"){ const M = MODELOS[c.m], k = c.c | 0; if (!M || !CORES[k] || podeComprar(v, c.m)) return false; if (e.din) e.din = { g: e.din.g - M.preco }; e.carro = { m: c.m, c: k, suj: 0 }; for (const p of v.nossos()) if (p.idade !== "bebe"){ v.sente(p, "Temos um carro!", 10, 1440); marca(v, p.id, "carro", null, null, M.nome.toLowerCase()); if (!p.dormindo) v.pensa(p, "carro", 3); } v.avisa("carro", "O carro novo está na porta: um " + CORES[k][0].toLowerCase() + " que é só de vocês", null); return true; }
  if (!e.carro) return false; if (c.f === "volta") return sai(v, c.p, c.com || []);
  if (e.saiu) return false; if (c.f === "vende"){ const g = revende(v); if (e.din) e.din = { g: e.din.g + g }; e.carro = null; for (const p of v.gente) if (p.acao && p.acao.a === "lavarcarro") v.larga(p); v.avisa("carro", "O carro foi vendido" + (e.din ? " por " + reais(g) : ""), null); return true; }
  if (c.f === "cor"){ if (!CORES[c.c] || c.c === e.carro.c || e.din && v.saldo < PINTURA) return false; if (e.din) e.din = { g: e.din.g - PINTURA }; e.carro = Object.assign({}, e.carro, { c: c.c }); return true; } return false;
}

// ---- dar uma volta
const lugares = (v, n) => { const L = []; for (const dx of [-.5, .3, -1.2, 1, -1.9, 1.7]){ const k = v.mapa.perto(VAGA.x + dx, PE, 4); if (k >= 0) L.push([v.mapa.cx(k % v.mapa.w), v.mapa.cz(k / v.mapa.w | 0)]); } return L.length ? L[n % L.length] : null; };
// quem vai de verdade: criança não fica sozinha em casa. "" = pode; senão, o porquê
export function quemSaiDeCarro(v, ids){ const q = quemVai(v.rua, ids); return { ids: q.ids, junto: q.junto }; }
export function podeSair(v, p, com = []){
  const e = v.e, H = v.hora(), q = v.de.get(p), M = e.carro && MODELOS[e.carro.m]; if (!M) return "Falta comprar um carro"; if (e.saiu) return naRuaDoCarro(v); if (dentro(v)) return "O carro está ocupado"; if (e.onde) return "Só na casa de vocês"; if (!q || !v.rua) return "Não está em casa"; if (q.idade !== "adulto") return "Só gente grande dirige"; if (e.fogo) return "Agora não: tem fogo em casa"; if (e.roubo) return "Agora não: tem ladrão em casa"; if (H < 7 || H >= 22) return "Está tarde pra passear de carro"; if (!v.rua.aberto()) return "Tem alguma coisa tapando o portão"; if (e.din && v.saldo < GASOLINA) return "Falta dinheiro pra gasolina";
  const { ids, junto } = quemSaiDeCarro(v, [p, ...com]); if (ids.length > M.lug) return "Cabem só " + M.lug + " no carro"; for (const id of ids){ const g = v.de.get(id); if (!g || g.s.pl) return v.nome(id) + " está de saída"; if (g.dormindo && g.idade !== "bebe") return g.nome + " está dormindo" + (junto.includes(id) ? " e não pode ficar sem um adulto" : ""); if (g.nec.energia < 12) return g.nome + " está sem energia"; }
  const t = quemSai(v, PASSEIO + 35); if (t && ids.includes(t)) return "Daqui a pouco " + v.nome(t) + " tem hora marcada"; if (t && v.ficha(t).idade !== "adulto") return "Daqui a pouco " + v.nome(t) + " vai pra escola"; return "";
}
export function sai(v, p, com){
  const m = podeSair(v, p, com); if (m){ v.avisa("carro", m, v.de.get(p) || null); return false; } const e = v.e, { ids } = quemSaiDeCarro(v, [p, ...com]); let n = 0;
  for (const id of ids){ const g = v.de.get(id); if (g.idade === "bebe") continue; v.largaTudo(g); g.s.fila = []; const c = lugares(v, n++) || [VAGA.x, PE]; g.s.pl = { k: "carro", x: c[0], z: c[1] }; g.cam = null; v.pensa(g, "carro", 2.5); }
  e.saiu = { k: "volta", ids, fase: "entra", de: Math.round(e.min), ate: 0, lim: Math.round(e.min + 40) }; return true;
}
// quem trabalha e acha o carro livre vai com ele. Devolve onde a pessoa entra
export function levaPraoTrabalho(v, p){ if (!carroLivre(v) || p.idade !== "adulto" || v.e.din && v.saldo < GASOLINA) return null; const c = lugares(v, 0); if (!c) return null; v.e.saiu = { k: "trab", ids: [p.id], fase: "entra", de: Math.round(v.e.min), ate: 0, lim: Math.round(v.e.min + 50) }; return c; }
// voltou: desce do lado do carro
export function desce(v, id){ const s = v.e.saiu; if (!s || s.fase !== "fora" || !s.ids.includes(id)) return null; const c = lugares(v, s.ids.indexOf(id)); return c; }
export function chegou(v, id, p){
  const s = v.e.saiu; if (!s || !s.ids.includes(id) || p.idade === "bebe") return; if (s.k === "trab"){ p.nec.energia = Math.min(100, p.nec.energia + 9); return; }
  p.nec.diversao = Math.min(100, p.nec.diversao + 34); if (s.ids.length > 1) p.nec.social = Math.min(100, p.nec.social + 22); v.sente(p, s.ids.length > 1 ? "Passeio de carro em boa companhia" : "Volta de carro pra espairecer", 9, 420);
}
const suja = (v, n) => { const c = v.e.carro; v.e.carro = Object.assign({}, c, { suj: Math.min(100, Math.round(c.suj + n * (chove(v) ? 2 : 1))) }); };
// uma vez por minuto do jogo
export function tique(v){
  const e = v.e, s = e.saiu; if (!s) return; if (!e.carro){ e.saiu = null; return; }
  if (s.fase === "entra"){
    if (s.k === "trab"){ const f = e.p[s.ids[0]] && e.p[s.ids[0]].fora, p = v.de.get(s.ids[0]); if (f && f.k === "trab") parte(v, s, f.ate); else if (!p || !p.s.pl || p.s.pl.k !== "trab") e.saiu = null; return; }
    const G = s.ids.map(id => v.de.get(id)).filter(p => p && p.idade !== "bebe"), nao = e.fogo || e.roubo || !G.length || G.some(p => !p.s.pl || p.s.pl.k !== "carro"); if (nao){ for (const p of G) if (p.s.pl && p.s.pl.k === "carro"){ delete p.s.pl; p.cam = null; p.folga = .5; } e.saiu = null; return; }
    if (e.min < s.lim && G.some(p => !p.noCarro)) return; const ate = Math.round(e.min + PASSEIO); for (const p of G) p.noCarro = 0; for (const id of s.ids) some(v, id, "carro", ate); parte(v, s, ate); return;
  }
  if (e.min < s.ate || s.k === "volta" && e.min < s.ate + 30 && s.ids.some(id => e.p[id] && e.p[id].fora && e.p[id].fora.k === "carro")) return;
  if (s.k === "volta"){ const G = s.ids.map(id => v.de.get(id)).filter(p => p && p.idade !== "bebe"); for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++){ const a = G[i], b = G[j]; v.sinal(a, b, v.mexe(a, b, 5, v.podeAmar(a, b) && v.rel(a, b).casal ? 4 : 0)); } if (G.length) v.avisa("carro", junta(G.map(p => p.nome)) + (G.length > 1 ? " voltaram" : " voltou") + " do passeio. " + VISTAS[Math.floor(v.sorte() * VISTAS.length)], G[0]); }
  e.saiu = null;
}
function parte(v, s, ate){ const e = v.e; if (e.din) e.din = { g: e.din.g - GASOLINA }; suja(v, s.k === "trab" ? 9 : 16); e.saiu = Object.assign({}, s, { fase: "fora", de: Math.round(e.min), ate }); }
// a pessoa está indo pro carro (chamado por rua.js)
export function vive(R, p, h){ const pl = p.s.pl; if (p.noCarro) return R.v.vira(p, 0, h); if (R.segue(p, pl.x, pl.z, h)) p.noCarro = 1; }

// ---- o que dá pra fazer com ele
const suj = v => v.e.carro ? v.e.carro.suj : 0;
export const ACOES_CR = {
  lavarcarro: { nome: "Lavar o carro", ger: "Lavando o carro", ic: "balde", em: [], base: .12, quem: "adulto", jovem: 1, nec: { diversao: 6 }, onde: v => { const c = lugares(v, 0); return c ? { x: c[0], z: c[1] } : null; }, some: v => !v.e.carro, hora: (h, v) => v.e.carro && suj(v) > 55 && v.dia() && !chove(v) ? 1 : 0,
    pode: v => v.e.onde || !v.e.carro ? "Só na casa de vocês" : v.e.saiu ? "O carro não está aqui" : suj(v) < 12 ? "Está brilhando" : chove(v) ? "Está chovendo" : v.gente.some(q => q.acao && q.acao.a === "lavarcarro") ? "Já tem gente lavando" : true,
    passos(v, p){ if (!carroLivre(v)) return "O carro não está aqui"; const L = [0, 1, 2].map(n => lugares(v, n)).filter(Boolean); return L.length ? L.flatMap(([x, z]) => [{ k: "irx", x, z, olha: [x, VAGA.z] }, faz("pe", "esfrega", 6, { diversao: 2, higiene: -2 }, { som: "agua", lava: 1 })]).concat({ k: "ev", ev: "crlavou" }) : null; } }
};
export const JUNTO_CR = {
  passeiocarro: { cat: "bem", nome: "Passear de carro", rotulo: () => "Passear de carro", frase: "Passear de carro com %", ic: "carro", nec: { social: 4 }, am: 2, ro: 0, min: 2.2, perto: .8, base: .5, some: (v, p, q) => !v.e.carro || v.e.onde || !p.nosso || !q.nosso || p.idade !== "adulto", quer: () => 0, trava: (v, p, q) => podeSair(v, p.id, [q.id]) }
};
export function opcoes(v, p){ const L = []; if (!p || p.idade === "bebe") return L; const A = ACOES_CR.lavarcarro, ok = p.idade === "crianca" ? "Só gente grande" : A.pode(v); L.push({ a: "lavarcarro", nome: A.nome, ic: "balde", pode: ok === true, motivo: ok === true ? "" : ok }); return L; }
// por conta própria: carro bem sujo num dia bonito
export const vontades = (v, p) => v.e.carro && !v.e.onde && p.nosso && p.idade === "adulto" && suj(v) > 60 && v.dia() && ACOES_CR.lavarcarro.pode(v) === true && !(v.e.min - (p.falhou.lavarcarro == null ? -999 : p.falhou.lavarcarro) < 90) ? [[.12 * v.sorte(), { a: "lavarcarro", auto: 1 }]] : [];
export const meu = ev => ev === "crlavou";
export function evento(v, p){ if (v.e.carro) v.e.carro = Object.assign({}, v.e.carro, { suj: 0 }); v.sente(p, "O carro está brilhando", 5, 300); }
