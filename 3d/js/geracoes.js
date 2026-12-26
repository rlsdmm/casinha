// Casinha 3D · as gerações: histórias dos mais velhos, coisas que passam de um pro outro, palpite de avó, e a despedida (só se a chave estiver ligada). Só regra, sem desenho.
//  · e.her = { id: [{ n: objeto, de: quem deu }] } · e.morte = 1 os idosos morrem de velhice (começa desligada) · e.mortos = { id: { d: dia, par } } = quem já se foi: a ficha fica guardada
import { ehAdulto, menor, estuda, ehBebe } from "./fases.js?v=14";
import { genero, parentesco } from "./lacos.js?v=14";
import { hash } from "./base.js?v=14";
import { marca, lista } from "./memorias.js?v=14";
import { reais } from "./precos.js?v=14";

const DIA = 1440, VELHICE = [0, 84, 42, 21], HERANCA = 1500; // dias de idoso até a despedida, em cada ritmo
export const idoso = f => f.fase === "idoso", OBJETOS = ["o relógio de bolso", "o caderno de receitas", "a caixinha de música", "o rádio antigo", "a máquina de costura", "o álbum de fotos", "o anel da família", "a câmera antiga", "o canivete de estimação", "o lenço bordado"];
const F = v => i => v.ficha(i), hoje = v => Math.floor((v.e.min - 300) / DIA);
export const seFoi = (v, id) => (v.e.mortos && v.e.mortos[id]) || null;
export const DESCE = /^(filh|net|bisnet|sobrinh)/, descende = (v, velho, novo) => DESCE.test(v.parente(velho, novo) || "");
export const temHeranca = (v, id) => (v.e.her && v.e.her[id]) || [];
export const objetoDe = id => OBJETOS[hash(id + "objeto") % OBJETOS.length], jaPassou = (v, id) => Object.values(v.e.her || {}).some(L => L.some(x => x.de === id));
function entrega(v, de, para){ v.e.her = Object.assign({}, v.e.her, { [para]: [...temHeranca(v, para), { n: objetoDe(de), de }] }); marca(v, para, "ganhei", de, null, objetoDe(de)); }

// ---- a família em volta de alguém: tudo sai de "pais"
export function arvore(v, id){
  const f = F(v), pais = i => (f(i) && f(i).pais || []).filter(q => f(q)), P = pais(id), todos = [...new Set([...v.e.fam, ...(v.rua ? v.rua.moradores() : []), ...Object.keys(v.e.fic)])].filter(q => q !== id && f(q)), filhosDe = i => todos.filter(q => (f(q).pais || []).includes(i)), par = v.parDe(id) || (seFoi(v, id) || {}).par || Object.keys(v.e.mortos || {}).find(q => v.e.mortos[q].par === id) || null, filhos = filhosDe(id), netos = [...new Set(filhos.flatMap(filhosDe))];
  return { avos: [...new Set(P.flatMap(pais))], pais: P, irmaos: todos.filter(q => /^irm/.test(parentesco(f, id, q))), par: par && f(par) ? [par] : [], filhos, netos, bisnetos: [...new Set(netos.flatMap(filhosDe))] };
}

// ---- histórias da família
const ANTIGAS = ["como era a rua antes de ter calçada", "o baile em que choveu dentro do salão", "a vez em que o bode comeu a roupa do varal", "a viagem de trem que durou três dias", "o primeiro rádio da casa", "o dia em que nevou só no quintal, e ninguém acredita"];
export function depois(v, o){
  const { tipo, a, b } = o, R = v.rel(a, b);
  if (tipo === "contos"){ const L = lista(v, a.id).filter(x => !x.mau), x = L.length && v.sorte() < .65 ? L[Math.floor(v.sorte() * L.length)].texto : null, t = x ? x.charAt(0).toLowerCase() + x.slice(1) : ANTIGAS[Math.floor(v.sorte() * ANTIGAS.length)]; v.avisa("arvoregen", a.nome + " contou pra " + b.nome + ": " + (x ? "“" + x + "”" : t), a); marca(v, b.id, "conto", a.id, null, t); R.am = Math.min(100, R.am + 3); }
  if (tipo === "passarobjeto" && !jaPassou(v, a.id)){ entrega(v, a.id, b.id); v.avisa("presente", a.nome + " passou " + objetoDe(a.id) + " pra " + b.nome, b); v.sente(b, "Ganhei uma coisa da família", 15, 1440); v.sente(a, "Ficou em boas mãos", 11, 1440); R.am = Math.min(100, R.am + 10); }
  if (tipo === "palpite"){ v.avisa("fofoca", a.nome + " deu palpite na criação d" + (deQuem(v, b) || "as crianças"), a); if (v.sorte() < .3){ R.am = Math.min(100, R.am + 7); v.sente(b, "O conselho até ajudou", 5, 240); } }
}
const deQuem = (v, b) => { const q = v.e.fam.find(i => (menor(v.ficha(i)) || estuda(v.ficha(i))) && (v.ficha(i).pais || []).includes(b.id)); return q ? "e " + v.nome(q) : ""; };
export const temCria = (v, p) => p.nosso && v.e.fam.some(i => (menor(v.ficha(i)) || estuda(v.ficha(i))) && (v.ficha(i).pais || []).includes(p.id));
export function cena(tipo, k, v){ if (tipo === "contos") return [v % 3 === 2 ? "ri" : "fala", k > .85 ? "palmas" : v % 4 === 1 ? "surpresa" : v % 4 === 3 ? "ri" : "ouve"]; if (tipo === "passarobjeto") return k < .5 ? ["da", "surpresa", "presente"] : ["ri", "derrete", null, "presente"]; if (tipo === "palpite") return [v % 2 ? "fala" : "fala", v % 2 ? "emburra" : "ouve"]; return null; }
export const meu = () => false; export function evento(){}

// ---- a chave dos Ajustes
export function aplicar(v, c){ const k = c.v ? 1 : 0; if (k === (v.e.morte ? 1 : 0)) return false; v.e.morte = k; if (!k) v.e.fim = null; if (k && v.e.ida) for (const id of [...v.e.fam, ...(v.rua ? v.rua.moradores() : [])]) if (idoso(v.ficha(id)) && v.e.ida.f[id] == null) v.e.ida.f[id] = hash(id + "velhice") % 40 / 100; return true; }
export const diasDeVelhice = r => VELHICE[r];
// um dia a mais pra quem já é idoso (idades.js chama)
export function amanhece(v, id){ const e = v.e, I = e.ida; if (!e.morte || !I.r || (e.fim && e.fim[id])) return; I.f[id] = (I.f[id] == null ? hash(id + "velhice") % 40 / 100 : I.f[id]) + 1 / VELHICE[I.r]; if (I.f[id] >= 1) e.fim = Object.assign({}, e.fim, { [id]: hoje(v) }); }
const fica = (v, id) => { const e = v.e, L = e.fam.includes(id) ? e.fam : v.rua && v.rua.r.mora[v.rua.casaDe(id)] || [], outros = L.filter(q => q !== id), ad = outros.some(q => ehAdulto(v.ficha(q))); return e.fam.includes(id) ? !outros.length || (!ad && outros.length) : outros.length && !ad; }; // ninguém deixa criança sozinha nem casa vazia
export function tique(v){
  const e = v.e; if (!e.fim || !e.morte || e.onde || e.fogo) return; for (const id in e.fim){ if (!v.ficha(id) || (!e.fam.includes(id) && !(v.rua && v.rua.moradores().includes(id)))){ const n = Object.assign({}, e.fim); delete n[id]; e.fim = n; continue; } if (fica(v, id)) continue; const p = v.de.get(id), H = v.hora(); if (p ? (p.nosso && p.dormindo && H > 3 && H < 9 && !p.par) : !e.fam.includes(id) && H > 5 && H < 9) despede(v, id); }
}
export function despede(v, id){
  const e = v.e, f = v.ficha(id), nosso = e.fam.includes(id), a = genero(f), R = v.rua, par = v.parDe(id), n = Object.assign({}, e.fim); delete n[id]; e.fim = Object.keys(n).length ? n : null; const casa = R && R.casaDe(id);
  const perto = [...new Set([...e.fam, ...(R ? R.moradores() : [])])].filter(q => q !== id && v.ficha(q)), am = q => { const x = e.rel[q < id ? q + "|" + id : id + "|" + q]; return x ? x.am : -99; }, parentes = perto.filter(q => v.parente(id, q)), herda = parentes.filter(q => descende(v, id, q)).sort((x, y) => am(y) - am(x))[0];
  e.mortos = Object.assign({}, e.mortos, { [id]: { d: Math.floor(e.min / DIA), par } }); if (par){ const x = v.rel(id, par); x.casal = false; x.laco = null; } if (nosso){ e.fam = e.fam.filter(q => q !== id); } if (casa && R.r.mora[casa]) R.r.mora[casa] = R.r.mora[casa].filter(q => q !== id);
  if (v.de.has(id)) v.tiraGente(id); delete e.p[id]; if (e.ida){ delete e.ida.f[id]; delete e.ida.hoje[id]; delete e.ida.pen[id]; } if (e.trab && e.trab[id]){ e.trab = Object.assign({}, e.trab); delete e.trab[id]; } for (const k of ["jov", "nome"]) if (e[k] && e[k][id]) delete e[k][id];
  for (const q of perto){ const x = am(q); if (!(q === par || v.parente(id, q) || x > 35)) continue; if (e.fam.includes(q)) marca(v, q, "saudade", id); const s = e.p[q]; if (s && !ehBebe(v.ficha(q))) (s.sent = s.sent || []).push({ t: "Saudade de " + f.nome, v: q === par ? -16 : x > 55 ? -12 : -7, ate: e.min + (q === par ? 5 : 3) * DIA }); }
  let r = ""; if (herda && !jaPassou(v, id) && e.fam.includes(herda)){ entrega(v, id, herda); r = " Deixou " + objetoDe(id) + " pra " + v.nome(herda); } if (e.din && (nosso || (herda && e.fam.includes(herda)))){ const g = nosso ? HERANCA : HERANCA * .6; e.din = { g: e.din.g + g }; r += (r ? " e " : " Deixou ") + reais(g) + " pra família"; }
  if (nosso || perto.some(q => e.fam.includes(q) && (v.parente(id, q) || am(q) > 35))) v.avisa("saudade", f.nome + " se despediu dormindo, em paz." + (r ? r + "." : ""), null); if (R) R.noticia("saudade", f.nome + " se foi, bem velhinh" + a + ". A rua toda sente saudade", [id, ...(par ? [par] : [])]); v.versao++; if (v.arrumaCamas) v.arrumaCamas();
}
