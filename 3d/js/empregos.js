// Casinha 3D · trabalho e escola: as profissões, quem sai a que horas, quanto traz pra casa e quando é promovido. Só regra, sem desenho.
//  · e.trab[id] = { c: profissão, n: nível, d: desempenho (0 a 100), de: primeiro dia, falta: dia em que não vai } · e.p[id].fora = { k: "trab" ou "escola", ate, de } enquanto está fora de casa
//  · quem trabalha sai a pé pela calçada, some na ponta e volta do mesmo jeito. Só existe com dinheiro ligado (e.din)
//  · criança nunca fica sozinha em casa: o emprego que deixaria isso acontecer nem pode ser aceito, e na dúvida o adulto fica
import * as CR from "./carro.js?v=30";
import { estuda, ehAdulto, foraComigo } from "./fases.js?v=30";
import * as ES from "./escola.js?v=30";
import { formado, COMECA } from "./cursos.js?v=30";
import { capricho } from "./lugares.js?v=30";
import { noTrabalho, doTrabalho, saber } from "./saberes.js?v=30";
import { genero } from "./lacos.js?v=30";
import * as NG from "./negocio.js?v=30";
import * as EC from "./economia.js?v=30";
import { reais } from "./precos.js?v=30";
import { clamp, hash } from "./base.js?v=30";

const DIA = 1440, ESCOLA = [7.6, 12], BUSCAR = 18.5, TURNO_EXTRA = 25, ANDANDO = .25;
const g = (o, a) => [o, a], j = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l[l.length - 1];
// h = horário · gosta = jeitos que combinam com a profissão · cansa = quanto pesa cada hora · n = [nome dele, nome dela, quanto ganha por dia]
export const PROFISSOES = [
  { id: "padaria", nome: "Padaria", ic: "bolo", h: [7, 13], gosta: ["cozinheiro", "organizado", "comilao"], cansa: { energia: -5.4 }, n: [["Balconista", 0, 125], ["Ajudante de padeiro", 0, 165], g("Padeiro", "Padeira").concat(215), g("Confeiteiro", "Confeiteira").concat(280), g("Dono da padaria", "Dona da padaria").concat(390)] },
  { id: "escritorio", nome: "Escritório", ic: "carta", h: [9, 17], gosta: ["organizado", "caseiro", "timido"], cansa: { energia: -4.6, diversao: -5.6 }, n: [["Recepcionista", 0, 155], ["Assistente", 0, 205], ["Analista", 0, 270], ["Gerente", 0, 360], g("Diretor", "Diretora").concat(500)] },
  { id: "hospital", nome: "Hospital", ic: "coracao", h: [8, 16], gosta: ["organizado", "romantico", "sociavel"], cansa: { energia: -5.8 }, n: [["Recepcionista", 0, 150], g("Técnico de enfermagem", "Técnica de enfermagem").concat(210), g("Enfermeiro", "Enfermeira").concat(285), ["Residente", 0, 385], g("Médico", "Médica").concat(560)] },
  { id: "escola", nome: "Escola", ic: "livro", h: [7.5, 12.5], gosta: ["nerd", "sociavel", "brincalhao"], cansa: { energia: -5.6, social: 4 }, n: [g("Monitor", "Monitora").concat(120), ["Auxiliar de turma", 0, 155], g("Professor", "Professora").concat(205), g("Coordenador", "Coordenadora").concat(270), g("Diretor da escola", "Diretora da escola").concat(370)] },
  { id: "computador", nome: "Computadores", ic: "controle", h: [10, 18], gosta: ["nerd", "timido", "caseiro"], cansa: { energia: -4.4, social: -1 }, n: [["Suporte técnico", 0, 160], g("Programador", "Programadora").concat(220), ["Projetista de jogos", 0, 300], ["Chefe de equipe", 0, 400], g("Dono do estúdio", "Dona do estúdio").concat(570)] },
  { id: "jardim", nome: "Jardinagem", ic: "flor", h: [8, 13], gosta: ["jardineiro", "aventureiro", "organizado"], cansa: { energia: -6, higiene: -8, diversao: -2 }, n: [["Ajudante de jardim", 0, 110], g("Jardineiro", "Jardineira").concat(150), ["Florista", 0, 200], ["Paisagista", 0, 270], g("Dono da floricultura", "Dona da floricultura").concat(370)] },
  { id: "arte", nome: "Ateliê", ic: "pincel", h: [13, 18], gosta: ["artista", "romantico", "bagunceiro"], cansa: { energia: -3.8, diversao: -1 }, n: [["Ajudante de ateliê", 0, 105], g("Pintor de retratos", "Pintora de retratos").concat(150), g("Ilustrador", "Ilustradora").concat(210), ["Artista de galeria", 0, 300], ["Artista famoso", "Artista famosa", 440]] },
  { id: "musica", nome: "Palco", ic: "violao", h: [17, 22], gosta: ["brincalhao", "paquerador", "artista", "sociavel"], cansa: { energia: -5.4, social: 5, diversao: 0 }, n: [["Quem monta o som", 0, 115], ["Músico de barzinho", "Musicista de barzinho", 160], ["Músico de banda", "Musicista de banda", 225], g("Cantor", "Cantora").concat(320), ["Estrela do palco", 0, 470]] },
  { id: "restaurante", nome: "Restaurante", ic: "panela", h: [16, 22], gosta: ["cozinheiro", "comilao", "aventureiro"], cansa: { energia: -5.8, higiene: -6, fome: -1 }, n: [["Ajudante de cozinha", 0, 130], g("Garçom", "Garçonete").concat(170), g("Cozinheiro", "Cozinheira").concat(230), ["Subchefe", 0, 310], ["Chefe de cozinha", 0, 440]] }
];
// cuidar da própria loja: não é vaga, não tem salário nem promoção. Só existe pra quem tem uma (negocio.js)
const LOJA = { id: "loja", nome: "A loja", ic: "chave", h: [9, 17], gosta: ["organizado", "sociavel"], cansa: { energia: -5, social: 3 }, n: [["Dono da loja", "Dona da loja", 0]] };
const DE = new Map([...PROFISSOES, LOJA].map(p => [p.id, p])), ONDE = { padaria: "padaria", restaurante: "cantina", jardim: "praca", arte: "estudio", musica: "estudio" };
// o salário acompanha o movimento do lugar
export const salarioDe = (v, t) => Math.round(salario(t) * (ONDE[t.c] ? EC.salarial(v, ONDE[t.c]) : 1));
export const profissao = id => DE.get(id) || null;
export const cargo = (f, t) => { const p = DE.get(t.c), n = p.n[t.n]; return genero(f) === "a" && n[1] || n[0]; }, salario = t => DE.get(t.c).n[t.n][2];
export const horas = h => Math.floor(h) + "h" + (h % 1 ? String(Math.round(h % 1 * 60)).padStart(2, "0") : ""), horario = p => "das " + horas(p.h[0]) + " às " + horas(p.h[1]);
export const ajudaDe = c => { const s = saber(doTrabalho(c)); return s ? s.nome.toLowerCase() : ""; };
const combina = (f, p) => f.tracos.filter(t => p.gosta.includes(t)).length;

const gripado = (v, id) => { const g = (v.e.p[id] || {}).gr; return !!g && g.f > 45; }; // gripe.js: com gripe forte a criança fica em casa, e alguém fica com ela
export const comeca = (v, id, c) => c !== "loja" && formado(v, id, c) ? COMECA : 0; // diploma da área pula os dois primeiros cargos
const crianca = (v, id) => v.ficha(id).idade === "crianca", diaDe = min => Math.floor(min / DIA), util = d => d % 7 < 5;
// o horário de cada um neste dia, ou nada
const escolar = (v, id) => estuda(v.ficha(id)), adulto = (v, id) => ehAdulto(v.ficha(id));
export function turnoDe(v, id, d = diaDe(v.e.min)){ const e = v.e; if (!e.din || !util(d) || e.fer && e.fer.quem.includes(id)) return null; if (escolar(v, id) && gripado(v, id)) return null; if (escolar(v, id)) return ES.horas(v, id, d) || ESCOLA; const t = e.trab && e.trab[id]; return t && DE.has(t.c) && d >= t.de && t.falta !== d ? DE.get(t.c).h : null; }
export const temEmprego = (v, id) => !!(v.e.din && v.e.trab && v.e.trab[id]);
// sai já já? devolve em quantos minutos começa o próximo horário de hoje
export function falta(v, id){ const t = turnoDe(v, id), s = v.e.p[id]; if (!t || !s || s.fora || (s.foiDia === diaDe(v.e.min))) return null; const m = t[0] * 60 - v.e.min % DIA; return m > -60 ? m : null; }
export const ondeEsta = (v, id) => { const s = v.e.p[id], f = s && s.fora; return f ? { nome: { escola: "Na escola", hospital: "No hospital", creche: "Na creche", festa: "Numa festa", carro: "Passeando de carro" }[f.k] || "No trabalho", volta: f.espera ? "Espera alguém chegar em casa" : "Volta às " + horas(f.ate % DIA / 60) } : null; };
const emCasa = v => v.e.onde ? v.e.fam.filter(id => !v.e.onde.quem.includes(id) && !v.e.p[id].fora) : v.e.fam.filter(id => !v.e.p[id].fora && !(v.de.get(id) && v.de.get(id).s.pl && v.de.get(id).s.pl.k === "trab")), adultoEmCasa = v => emCasa(v).some(id => adulto(v, id));

// "" = pode aceitar; senão, o porquê
export function podeEmprego(v, id, c){
  const f = v.ficha(id), T = v.e.trab || {}, p = DE.get(c); if (!p || c === "loja" && !NG.temLoja(v)) return "Essa vaga não existe mais"; if (f.idade !== "adulto") return "Só adulto trabalha"; if (f.fase === "idoso") return f.nome + " já se aposentou"; if (T[id] && T[id].c === c) return "É o emprego de agora";
  const filhos = v.e.fam.filter(q => crianca(v, q)); if (!filhos.length) return ""; const L = v.e.fam.filter(q => adulto(v, q)).map(q => q === id ? p.h : T[q] && DE.has(T[q].c) ? DE.get(T[q].c).h : null);
  for (let h = 0; h < 24; h += .25){ if (h >= ESCOLA[0] - .5 && h < BUSCAR) continue; if (L.every(t => t && h >= t[0] - .5 && h < t[1] + .25)) return "Não ficaria ninguém com " + j(filhos.map(q => v.nome(q))); } return "";
}

// ---- os comandos do jogador
export function aplicar(v, c){
  const e = v.e; if (c.t === "dinheiro"){ if (!!c.v === !!e.din) return false; const g = e.cofre; if (c.v){ e.din = g ? g.din : { g: (v.gasto || 0) + (c.g || 0) }; e.trab = g ? g.trab : {}; e.cofre = null; } else { e.cofre = { din: e.din, trab: e.trab }; e.din = e.trab = null; } if (!c.v) for (const id of e.fam){ const p = v.de.get(id); if (e.p[id] && e.p[id].fora){ if (!foraComigo(e.p[id].fora)) volta(v, id, true); } else if (p && p.s.pl && p.s.pl.k === "trab") desiste(v, p); } return true; }
  if (!e.din || !e.fam.includes(c.p) || !e.trab) return false; const f = v.ficha(c.p), T = e.trab[c.p];
  if (c.t === "faltar"){ const m = falta(v, c.p); if (!T || m == null) return false; T.falta = diaDe(e.min); const at = !!(e.p[c.p] || {}).gr; if (!at) T.d = Math.max(2, T.d - 14); v.avisa("cama", f.nome + (at ? " vai ficar em casa hoje, com atestado" : " vai faltar hoje. O pessoal do trabalho não gostou muito"), null); const p = v.de.get(c.p); if (p && p.s.pl && p.s.pl.k === "trab") desiste(v, p); return true; }
  if (c.t !== "emprego") return false; if (e.p[c.p] && e.p[c.p].fora) return false;
  if (!c.c){ if (!T) return false; delete e.trab[c.p]; e.trab = Object.assign({}, e.trab); const p = v.de.get(c.p); if (p && p.s.pl && p.s.pl.k === "trab") desiste(v, p); v.avisa("saida", f.nome + (T.c === "loja" ? " não cuida mais da loja" : " pediu demissão"), null); return true; }
  if (podeEmprego(v, c.p, c.c)) return false; const p = DE.get(c.c), H = v.hora(), d = diaDe(e.min), hoje = util(d) && H < p.h[0] - .6 && e.p[c.p].foiDia !== d; let de = hoje ? d : d + 1; while (!util(de)) de++; e.trab = Object.assign({}, e.trab, { [c.p]: { c: c.c, n: comeca(v, c.p, c.c), d: 40, de } });
  v.avisa("estrela", f.nome + (c.c === "loja" ? " vai cuidar da loja! Começa " : " conseguiu o emprego! Começa ") + (hoje ? "hoje" : de === d + 1 ? "amanhã" : "na segunda") + ", " + horario(p), null); return true;
}
function desiste(v, p){ delete p.s.pl; p.some = 0; p.esc = 1; p.cam = null; p.folga = .5; }

// ---- o dia a dia (uma vez por minuto do jogo)
export function tique(R){
  const v = R.v, e = v.e; if (!e.din) return; const d = diaDe(e.min), H = v.hora();
  for (const id of [...e.fam]){
    const s = e.p[id]; if (!s) continue; const p = v.de.get(id); if (s.fora){ if (e.min >= s.fora.ate && !foraComigo(s.fora)) chegou(R, id); continue; }
    if (p && p.s.pl && p.s.pl.k === "trab" && !p.par && e.min > (p.s.pl.lim || 0)) p.some = 1; // tapou o portão? vai assim mesmo
    const t = turnoDe(v, id, d); if (!t || s.foiDia === d || H < t[0] - 1.35 || H >= t[1] - 1) continue; if (p && p.s.pl) continue;
    if (p && p.dormindo && !e.onde){ v.largaTudo(p); p.falhou.dormir = p.falhou.cochilar = e.min + 70; p.folga = 0; v.pensa(p, "relogio", 3); continue; } if (H < t[0] - ANDANDO) continue; if (e.onde && e.onde.quem.includes(id)) continue;
    if (adulto(v, id) && emCasa(v).some(q => crianca(v, q)) && !emCasa(v).some(q => q !== id && adulto(v, q))){ const f = v.e.fam.filter(q => crianca(v, q)); if (f.some(q => { const m = falta(v, q); return m != null && m < 60; }) && H < t[0] + .7) continue; s.foiDia = d; v.avisa("casinha", v.nome(id) + " não foi trabalhar pra não deixar " + j(f.map(q => v.nome(q))) + " sem ninguém", p); continue; }
    if (!p){ partiu(R, id); continue; } if (p.desliza || ((p.par || p.tranca) && H < t[0] + .3)) continue; sai(R, p, t);
  }
}
const lado = (v, id) => { const t = v.e.trab[id]; return escolar(v, id) ? 1 : hash(t ? t.c : id) % 2 ? 1 : -1; };
function sai(R, p, t){ const v = R.v; R.solta(p); p.s.fila = p.par ? p.s.fila : []; const c = CR.levaPraoTrabalho(v, p) || R.ponta(lado(v, p.id), p.i % 3) || [6.5, 12.5]; p.s.pl = { k: "trab", x: c[0], z: c[1], n: 0, lim: Math.round(v.e.min + 45) }; p.cam = null; v.pensa(p, p.idade !== "adulto" ? "livro" : "relogio", 2.5); }
// saiu de cena
export function partiu(R, id){
  const v = R.v, e = v.e, s = e.p[id], d = diaDe(e.min), t = turnoDe(v, id, d), cr = escolar(v, id), p = v.de.get(id); if (!t){ if (p) desiste(v, p); return; } if (p){ p.s.pl = null; v.salva(); v.tiraGente(id, true); } delete s.pl; s.vaga = null; s.fila = []; s.foiDia = d; const T = e.trab[id];
  s.fora = { k: cr ? "escola" : "trab", de: Math.round(e.min), ate: d * DIA + t[1] * 60, h: p ? Math.round(v.humor(p)) : 55 }; if (T) T.foi = d; if (cr) ES.foi(v, id); else if (adulto(v, id)) v.creche(s.fora.ate);
}
// de agora até a hora de buscar, vai ter sempre um adulto em casa? Se um sai antes de o outro chegar, a criança fica no turno da tarde
function alguemFica(v){
  const e = v.e, d = diaDe(e.min), L = v.e.fam.filter(id => adulto(v, id) && e.p[id]).map(id => { const s = e.p[id], t = turnoDe(v, id, d), o = e.onde && e.onde.quem.includes(id); return { de: s.fora ? s.fora.ate % DIA / 60 : o ? 24 : 0, sai: !s.fora && s.foiDia !== d && t && v.hora() < t[1] - 1 ? t[0] - .4 : 99, volta: t ? t[1] + .05 : 99 }; });
  for (let h = v.hora(); h < BUSCAR; h += .2) if (!L.some(a => h >= a.de - .01 && !(h >= a.sai && h < a.volta))) return false; return true;
}
// deu a hora de voltar
function chegou(R, id){
  const v = R.v, e = v.e, s = e.p[id], fo = s.fora, cr = escolar(v, id); if (crianca(v, id) && !(adultoEmCasa(v) && alguemFica(v))){ if (!fo.espera) s.fora = Object.assign({}, fo, { espera: Math.round(e.min) }); return; }
  if (cr){ const q = fo.espera && e.min - fo.espera > 90; if (q && saldo(v) >= TURNO_EXTRA){ e.din = { g: e.din.g - TURNO_EXTRA }; v.avisa("moeda", v.nome(id) + " ficou no turno da tarde da escola: " + reais(TURNO_EXTRA), null); } } else paga(v, id, fo);
  cansa(v, id, fo); volta(v, id); if (cr){ ES.voltou(v, id, fo.h); ES.depois(v, id); v.de.has(id) && v.sente(v.de.get(id), "Aprendi uma coisa nova", 5, 240); }
}
export const saldo = v => v.e.din ? v.e.din.g - (v.gasto || 0) : Infinity;
function cansa(v, id, fo){
  const n = v.e.p[id].nec, h = (v.e.min - fo.de) / 60, T = v.e.trab[id], c = Object.assign({ fome: -3.6, energia: -4.6, higiene: -3, diversao: -4, social: 1.5 }, fo.k === "escola" ? { energia: -3.4, diversao: -1, social: 5 } : T ? DE.get(T.c).cansa : null); for (const k in c) n[k] = clamp(n[k] + c[k] * h, Math.min(n[k], 14), 100); n.banheiro = Math.max(40, Math.min(n.banheiro, 62));
}
function paga(v, id, fo){
  const e = v.e, T = e.trab[id]; if (!T) return; const f = v.ficha(id), p = DE.get(T.c), cap = capricho(fo); if (T.c === "loja") return NG.voltou(v, id, cap); const ganho = Math.round(salarioDe(v, T) * (1 + .25 * cap)); e.din = { g: e.din.g + ganho }; const t = Object.assign({}, T); const q = clamp(5 + (fo.h - 52) * .24 + combina(f, p) * 3 + noTrabalho(v, id, T.c) + cap * 8, -14, 24); t.d = Math.round(clamp(t.d + (q > 0 ? q * (e.son && e.son.p[id] && e.son.p[id].s === "c-" + T.c ? 1.8 : 1) * (formado(v, id, T.c) ? 1.3 : 1) / (1 + T.n * .3) : q), 0, 100) * 10) / 10; let msg = f.nome + " voltou do trabalho com " + reais(ganho) + (cap > .3 ? ", mais que o normal pelo capricho" : ""), ic = "moeda";
  if (t.d >= 100 && t.n < p.n.length - 1){ const bonus = ganho * 2; t.n++; t.d = 20; e.din = { g: e.din.g + bonus }; ic = "estrela"; msg = f.nome + " foi promovid" + genero(f) + ": agora é " + cargo(f, t).replace(/^./, c => c.toLowerCase()) + " e trouxe " + reais(ganho + bonus); if (v.rua) v.rua.noticia("estrela", f.nome + " foi promovid" + genero(f) + " no trabalho", [id]); }
  else if (t.d <= 0){ e.trab = Object.assign({}, e.trab); delete e.trab[id]; v.avisa("partido", f.nome + " perdeu o emprego. Dá pra procurar outro quando quiser", null); return; } else if (t.d < 14 && T.d >= 14) v.avisa("raio", "O trabalho de " + f.nome + " está por um fio: tente sair de casa mais feliz", null);
  e.trab = Object.assign({}, e.trab, { [id]: t }); v.avisa(ic, msg, null); if (ic === "estrela") orgulho(v, id);
}
function orgulho(v, id){ const s = v.e.p[id], t = "Fui promovid" + genero(v.ficha(id)); s.sent = [...(s.sent || []).filter(x => x.t !== t), { t, v: 14, ate: v.e.min + 1440 }].slice(-6); }
// de novo em casa: entra pela ponta da calçada. ja = aparece direto (o dinheiro foi desligado)
export function volta(v, id, ja){
  const e = v.e, s = e.p[id], R = v.rua; s.fora = null; s.vaga = null; s.fila = []; if (e.onde || v.de.has(id)) return; const cr = CR.desce(v, id), c = cr || R && R.ponta(e.trab ? lado(v, id) : 1, 0), d = R && R.entrada(0) || [6.5, 10.9, Math.PI]; if (c && !ja){ s.x = c[0]; s.z = c[1]; s.pl = { k: "vem", x: d[0], z: d[1], ry: d[2], por: "casa" }; } else [s.x, s.z, s.ry] = d;
  const p = v.poeGente(id); p.mora = true; if (c && !ja) p.esc = 0; if (cr) CR.chegou(v, id, p); v.arrumaCamas();
}
// veio morar com a família: quem trabalhava continua trabalhando
const DO_PROF = [[/padeir|sorvet|mercad/i, "padaria"], [/m[úu]sic/i, "musica"], [/m[ée]dic|enferm|veterin|dentist/i, "hospital"], [/professor/i, "escola"], [/flor/i, "jardim"], [/ilustr|fot[óo]g|costur|marcen/i, "arte"], [/arquit|jornal/i, "escritorio"], [/astr[ôo]n/i, "computador"]];
export function traz(v, id){
  const e = v.e, f = v.ficha(id); if (!e.din || f.idade !== "adulto" || f.fase === "idoso" || e.trab[id]) return; const c = (DO_PROF.find(([r]) => r.test(f.prof || "")) || [])[1] || PROFISSOES[hash(id) % PROFISSOES.length].id; if (podeEmprego(v, id, c)) return; let de = diaDe(e.min) + 1; while (!util(de)) de++; e.trab = Object.assign({}, e.trab, { [id]: { c, n: 1, d: 45, de } });
}
// alguém tem hora marcada daqui a pouco? (as visitas esperam)
export function quemSai(v, min = 60, so){ if (!v.e.din) return null; for (const id of so ? [so] : v.e.fam){ const m = falta(v, id); if (m != null && m <= min && m > -30) return id; } return null; }
