// Casinha 3D · a gripe: como se pega, como passa e quem cuida. Só regra, sem desenho.
//  · mora na pessoa: e.p[id].gr = { f: quanto ainda falta passar (100 a 0), de: quando começou } · e.p[id].grv = até quando não pega de novo
//  · vem de ficar na chuva, do frio e de ficar perto de quem está gripado. Passa sozinha em uns dois dias; descanso, chá e carinho apressam
//  · é um imprevisto: com os imprevistos desligados ninguém gripa. Bebê, grávida e quem está viajando também não
import { faz, vai, nele } from "./acoes.js?v=26";
import { gravida } from "./bebes.js?v=26";
import { agora, estacao, diaDe } from "./clima.js?v=26";
import { naViagem } from "./destinos.js?v=26";
import { lugar } from "./planta.js?v=26";
import { clamp } from "./base.js?v=26";

const DIA = 1440, PASSA = 100 / (2.2 * DIA), FORTE = 45, LIVRE = 12 * DIA;
export const doente = (v, id) => { const s = v.e.p[id]; return !!(s && s.gr && s.gr.f > 0); }, forte = (v, id) => doente(v, id) && v.e.p[id].gr.f > FORTE;
const pega = (v, p) => p.nosso && p.idade !== "bebe" && !v.e.calmo && !naViagem(v) && !doente(v, p.id) && !(p.s.grv > v.e.min) && !gravida(v, p.id) && v.e.min > 3 * DIA;
export function gripa(v, p, por){ if (!pega(v, p)) return false; p.s.gr = { f: 100, de: Math.round(v.e.min) }; v.avisa("termometro", p.nome + " pegou uma gripe" + (por ? " " + por : "") + ". Descanso, chá e carinho ajudam", p); v.pensa(p, "termometro", 4); return true; }
export function melhora(v, id, x){ const s = v.e.p[id]; if (!doente(v, id)) return false; const f = s.gr.f - x; if (f > 0){ s.gr = Object.assign({}, s.gr, { f: Math.round(f * 100) / 100 }); return true; } s.gr = null; s.grv = Math.round(v.e.min + LIVRE); s.sent = (s.sent || []).filter(q => q.t !== "Gripe"); const p = v.de.get(id); if (p) v.sente(p, "Sarei da gripe", 8, 600); v.avisa("coracao", v.nome(id) + " sarou da gripe", p || null); return true; }
// uma vez por minuto do jogo
export function tique(v){
  const e = v.e, d = diaDe(e.min), E = estacao(d); for (const id of e.fam) if (doente(v, id)) melhora(v, id, PASSA * ((v.de.get(id) || {}).dormindo ? 2.4 : 1));
  if (e.onde && !naViagem(v) && e.onde.casa !== "nos"){ for (const p of v.nossos()) if (doente(v, p.id)) sintoma(v, p); return; }
  for (const p of v.nossos()){
    if (doente(v, p.id)){ sintoma(v, p); continue; } if (e.calmo || p.s.pl) continue;
    if (agora(v).f > .2 && agora(v).k !== "neve" && lugar(p.x, p.z) < 0 && (p.pingo || 0) === 25 && p.s.grc !== d){ p.s.grc = d; if (v.sorte() < (E === "inverno" ? .3 : .15)){ gripa(v, p, "depois da chuva"); continue; } }
    if (p.s.grd !== d && v.hora() > 9){ p.s.grd = d; if (v.sorte() < { inverno: .03, outono: .015, primavera: .006, verao: .004 }[E]){ gripa(v, p, ""); continue; } }
    const q = v.nossos().find(q => q !== p && forte(v, q.id) && Math.hypot(q.x - p.x, q.z - p.z) < 1.3 && Math.abs((q.y || 0) - (p.y || 0)) < 1); if (q && v.sorte() < .0012) gripa(v, p, "de " + q.nome);
  }
}
function sintoma(v, p){
  const s = p.s, k = s.gr.f / 100; p.nec.energia = clamp(p.nec.energia - .025 * k * (p.dormindo ? 0 : 1), 0, 100); if (!(s.sent || []).some(x => x.t === "Gripe")) v.sente(p, "Gripe", k > .45 ? -8 : -4, 240);
  if (!p.dormindo && !p.par && !p.tranca && !p.desliza && !s.pl && !p.some && (!p.acao || p.acao.auto && !p.vaga) && v.sorte() < .012 * (.4 + k)){ v.largaTudo(p); v.poe(p, { a: "espirro", auto: 1 }); p.folga = 0; }
}
const eu = (v, p) => p.nosso && doente(v, p.id);
export const ACOES_GR = {
  espirro: { nome: "Espirrar", ger: "Espirrando", ic: "termometro", em: [], fora: 1, nec: {}, passos: () => [faz("pe", "espirro", 2.2, null, { espirro: 1 })] },
  repousar: { base: 1.1, nome: "Repousar da gripe", ger: "Repousando", ic: "cama", em: ["camacasal", "camasolteiro", "sofa"], nec: { energia: 30 }, pref: 1, some: (v, p) => !eu(v, p), hora: (h, v, p) => eu(v, p) && !(p.s.grr > v.e.min) ? 1.2 : 0,
    passos(v, p, a){ const c = a && a.movel ? vai(v, p, this.em, { so: a.movel }) : p.cama && !v.ocupada(v.posto(...p.cama), p) ? { k: "ir", m: p.cama[0], v: p.cama[1] } : vai(v, p, ["camacasal", "camasolteiro", "sofa"]); return c && [c, faz("", v.posto(c.m, c.v).pose === "deita" ? "dorme" : "cochila", 110, { energia: 30 }, { sono: 1, priv: 1 }), { k: "ev", ev: "repousou" }]; } },
  chazinho: { base: .8, nome: "Tomar um chá com mel", ger: "Tomando um chá com mel", ic: "caneca", em: ["fogao", "cafeteira"], nec: { energia: 5, diversao: 4 }, some: (v, p) => !eu(v, p) || !!v.e.onde && !naViagem(v), hora: (h, v, p) => eu(v, p) && !(p.s.grt > v.e.min) ? 1 : 0, pode: (v, p) => p.s.grt > v.e.min ? "Já tomou um faz pouco" : p.idade === "crianca" && !v.nossos().some(q => q.idade === "adulto" && !q.dormindo) ? "Precisa de um adulto pra esquentar a água" : true,
    passos(v, p, a){ const g = nele(v, p, a, ["cafeteira", "fogao"], { espera: 1 }); if (!g) return null; const c = vai(v, p, ["sofa", "poltrona", "cadeira"]); return [g, faz("pe", "pega", 4), ...(c ? [Object.assign(c, { item: "caneca" })] : []), faz(c ? "" : "pe", "bebe", 12, { energia: 5, diversao: 4, banheiro: -6 }, { item: "caneca", soc: 1 }), { k: "ev", ev: "chazinho" }]; } }
};
export const JUNTOS_GR = { cuidargripe: { cat: "bem", lar: 1, base: .5, nome: "Cuidar", frase: "Cuidar de %", ic: "termometro", nec: { social: 14 }, am: 8, ro: 1, min: 7, perto: .6, pref: 1.4, some: (v, p, q) => !q.nosso || !doente(v, q.id) || q.s.grk > v.e.min || p.idade === "bebe", quer: (v, p, q) => v.mesmaCasa(p, q) && !q.dormindo && !(p.acao && !p.acao.auto) ? 1 : 0, senteB: ["Cuidaram de mim", 11, 480], senteA: ["Cuidei de quem eu gosto", 5, 240] } };
export const meu = ev => ev === "repousou" || ev === "chazinho";
export function evento(v, p, s){ if (!doente(v, p.id)) return; if (s.ev === "repousou"){ p.s.grr = Math.round(v.e.min + 300); melhora(v, p.id, 7); } else { p.s.grt = Math.round(v.e.min + 240); v.sente(p, "Chá quentinho", 6, 240); melhora(v, p.id, 10); } }
// alguém acabou de cuidar de b
export function depois(v, o){ if (o.tipo !== "cuidargripe" || !doente(v, o.b.id)) return; o.b.s.grk = Math.round(v.e.min + 360); melhora(v, o.b.id, 14); }
// no hospital: a doutora reconhece na hora
export function consulta(v, p){ if (!doente(v, p.id)) return false; v.avisa("coracao", "É só uma gripe. A doutora deu um remédio pra " + p.nome + ", e logo passa", p); melhora(v, p.id, 55); return true; }
