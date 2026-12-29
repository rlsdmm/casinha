// Casinha 3D · o passar dos anos: bebê, criança, adolescente, adulto, idoso. Só regra, sem desenho. A despedida dos idosos é outra história (geracoes.js), e só com a chave ligada.
//  · e.ida = { r: ritmo (0 parado, 1 devagar, 2 normal, 3 rápido), d: último dia contado, f: { id: quanto da fase já passou, de 0 a 1 }, hoje: { id: dia } = quem faz aniversário e ainda não comemorou, jeito: { id: [três jeitos] } = quem cresceu e espera o jogador escolher, pen: { id: aposentadoria por dia } }
//  · quem muda de fase ganha uma ficha nova em e.fic, que vale mais que a original. O que a pessoa viveu (laços, nome, roupas) continua
//  · f.viu = os adultos que conheceram essa pessoa criança: com eles nunca tem romance · f.turma = quem era criança junto
import * as FE from "./festas.js?v=21";
import { marca } from "./memorias.js?v=21";
import { geraPessoa, mix, JEITOS, NAO_JUNTO, SO_ADULTO } from "./vizinhos.js?v=21";
import { genero } from "./lacos.js?v=21";
import { salario, profissao } from "./empregos.js?v=21";
import { reais } from "./precos.js?v=21";
import { hash } from "./base.js?v=21";
import { ehBebe, diz } from "./fases.js?v=21";
import * as BB from "./bebes.js?v=21";
import * as FM from "./geracoes.js?v=21";
import { cresceu } from "./sonhos.js?v=21";

const DIA = 1440, DURA = [null, { bebe: 10, crianca: 20, jovem: 20, adulto: 168 }, { bebe: 5, crianca: 10, jovem: 10, adulto: 84 }, { bebe: 3, crianca: 5, jovem: 5, adulto: 42 }], PISO = 90, VIRA = { bebe: "crianca", crianca: "jovem", jovem: "adulto", adulto: "idoso" }; // dias de cada fase em cada ritmo
export const RITMOS = [[0, "Parado"], [1, "Devagar"], [2, "Normal"], [3, "Rápido"]];
export const dias = r => DURA[r];
export const fase = f => f.idade !== "adulto" ? f.idade : f.fase === "idoso" ? "idoso" : "adulto";
const hoje = v => Math.floor((v.e.min - 300) / DIA), dura = (r, f) => DURA[r || 2][f.idade], todos = v => [...v.e.fam, ...(v.rua ? v.rua.moradores() : [])];
// cada um começa num ponto diferente da vida: ninguém faz aniversário todo mundo no mesmo dia
const comeco = id => .04 + hash(id + "idade") % 1000 / 1000 * .5;
export function inicia(v){
  const e = v.e, velho = e.min > DIA * 2; e.ida = { r: 2, d: hoje(v), f: {}, hoje: {}, jeito: {}, pen: {} }; for (const id of todos(v)) if (fase(v.ficha(id)) !== "idoso") e.ida.f[id] = comeco(id);
  if (velho) v.avisa("bolo", "Agora o tempo passa pra todo mundo: criança cresce e adulto envelhece. O ritmo fica em Ajustes", null);
}
// quantos dias faltam pra próxima fase, ou nada
export function falta(v, id){ const I = v.e.ida, f = v.ficha(id); if (!I || !I.r || !f || f.servico || fase(f) === "idoso") return null; if (I.hoje[id] != null) return 0; return Math.max(1, Math.ceil((1 - (I.f[id] == null ? comeco(id) : I.f[id])) * dura(I.r, f) - 1e-6)); }
export function dizIdade(v, id){
  const f = v.ficha(id), x = fase(f), a = genero(f), n = falta(v, id), eu = x === "bebe" ? "Bebê. " + BB.fase(v, id) : diz(f, a), g = BB.dizGravida(v, id); if (g) return eu + ". " + g; if (n == null) return eu; if (!n) return "Hoje é aniversário " + (a === "a" ? "dela" : "dele");
  return eu + (x === "adulto" ? ". Fica idos" + a + " em " : x === "jovem" ? ". Vira adult" + a + " em " : ". Cresce em ") + n + (n > 1 ? " dias" : " dia");
}
export const fazHoje = (v, id) => !!(v.e.ida && v.e.ida.hoje[id] != null);
export const pensao = (v, id) => { const f = v.ficha(id); return v.e.din && f && f.fase === "idoso" ? v.e.ida && v.e.ida.pen[id] || PISO : 0; };

// ---- a ficha de quem mudou de fase
const CABELO = { f: { puffs: "black", rabo: "longo", franja: "ondulado" }, m: {} };
// de criança pra adolescente: quase o tamanho de adulto, mais fino, com o rosto e a cor de sempre
function jovem(v, f){
  const A = geraPessoa(f.id, hash(f.id + "adulto" + (v.rua ? v.rua.r.sem : "")), { corpo: f.ap.corpo }), c = f.ap.cabelo, ap = Object.assign({}, f.ap, { idade: "adulto", jovem: 1, alt: +(Math.min(1, f.alt0 || A.ap.alt || 1) * .925).toFixed(3), porte: "magro", cabelo: Object.assign({}, c, { t: CABELO[f.ap.corpo][c.t] || c.t }) }); return Object.assign({}, f, { idade: "jovem", ap, prof: "Estudante", sobre: "Cresceu aqui na rua.", cresceu: hoje(v) });
}
function adulta(v, f){
  const A = geraPessoa(f.id, hash(f.id + "adulto" + (v.rua ? v.rua.r.sem : "")), { corpo: f.ap.corpo }), t = f.ap.cabelo.t, c = f.ap.cabelo, L = todos(v).filter(q => q !== f.id && v.ficha(q)), ap = Object.assign({}, f.ap, { idade: "adulto", alt: f.alt0 || A.ap.alt, cabelo: Object.assign({}, c, { t: CABELO[f.ap.corpo][t] || t }) }); delete ap.jovem; delete ap.porte; for (const k of ["porte", "brinco"]) if (A.ap[k]) ap[k] = A.ap[k]; for (const k of ["barba", "bigode"]) if (A.ap[k]) ap[k] = f.natural || c.c;
  const n = Object.assign({}, f, { idade: "adulto", ap, prof: A.prof, sobre: "Cresceu aqui na rua.", cresceu: hoje(v), turma: L.filter(q => v.ficha(q).idade === "jovem"), viu: L.filter(q => { const g = v.ficha(q); return g.idade === "adulto" && !(g.turma || []).includes(f.id); }) }); delete n.comeca; return n;
}
function idosa(f){
  const k = .56 + hash(f.id + "grisalho") % 100 / 100 * .3, cinza = c => mix(c, "#ded8dc", k), ap = Object.assign({}, f.ap, { idoso: 1, alt: +((f.ap.alt || 1) * .965).toFixed(3), cabelo: Object.assign({}, f.ap.cabelo, { c: cinza(f.ap.cabelo.c) }) }); for (const k of ["barba", "bigode"]) if (ap[k]) ap[k] = cinza(ap[k]); if (!ap.oculos && hash(f.id + "oculos") % 5 < 2) ap.oculos = "#6b4a5e";
  const n = Object.assign({}, f, { fase: "idoso", ap, trab: null, prof: (f.prof ? f.prof + " aposentad" : "Aposentad") + genero(f) }); delete n.sono; return n;
}
// a ficha mudou: quem está em cena passa a ser essa pessoa sem parar o que está fazendo
export function troca(v, id){ const p = v.de.get(id), f = v.ficha(id); if (p && p.f !== f){ p.f = f; p.nome = f.nome; p.idade = f.idade; p.tracos = f.tracos; } v.versao++; }
const LIMITE = { crianca: 2, jovem: 3, adulto: 9 }; // até quantos jeitos, pra ganhar mais um ao entrar nessa fase
export function cresce(v, id, quieto){
  const e = v.e, I = e.ida, f = v.ficha(id), era = fase(f), nosso = e.fam.includes(id), p = v.de.get(id); if (era === "idoso") return; const vira = VIRA[era], ap = Object.assign({}, f.ap, { idade: "crianca" }); delete ap.barriga; e.fic[id] = era === "bebe" ? Object.assign({}, f, { idade: "crianca", ap, cresceu: hoje(v) }) : era === "crianca" ? jovem(v, f) : era === "jovem" ? adulta(v, f) : idosa(f); delete I.hoje[id]; const a = genero(f), n = f.nome; if (era !== "adulto") I.f[id] = 0; else delete I.f[id];
  if (era !== "adulto"){
    if (era === "bebe") BB.cresceu(v, id); const virou = { crianca: "criança", jovem: "adolescente", adulto: "adult" + a }[vira];
    if (nosso){ if (era !== "bebe") marca(v, id, "cresci"); if (vira === "adulto") cresceu(v, f); if (f.tracos.length < LIMITE[vira]) I.jeito[id] = opcoes(v, id); v.avisa("estrela", n + " cresceu! Agora é " + virou + (vira === "adulto" && e.din ? " e já pode trabalhar" : vira === "crianca" ? " e já vai pra escola" : ""), p); } if (v.rua) v.rua.noticia("bolo", n + " fez aniversário e já é " + virou, [id]);
  } else {
    const T = e.trab && e.trab[id], C = e.cofre && e.cofre.trab, t = T || C && C[id]; if (t && profissao(t.c)) I.pen[id] = Math.max(PISO, Math.round(salario(t) * .45 / 5) * 5); if (T){ e.trab = Object.assign({}, e.trab); delete e.trab[id]; if (p && p.s.pl && p.s.pl.k === "trab"){ delete p.s.pl; p.some = 0; p.esc = 1; p.cam = null; } } if (C && C[id]){ e.cofre = Object.assign({}, e.cofre, { trab: Object.assign({}, C) }); delete e.cofre.trab[id]; }
    if (nosso) v.avisa("bolo", n + " entrou na melhor idade" + (T ? " e se aposentou: recebe " + reais(pensao(v, id)) + " por dia, de segunda a sexta" : ""), p); if (v.rua) v.rua.noticia("bolo", n + " fez aniversário e entrou na melhor idade", [id]);
  }
  troca(v, id); if (p) v.arrumaCamas(); if (p && !quieto) v.sente(p, "Que festa boa", 12, 1200);
}
// três jeitos que a pessoa ainda não tem e que não brigam com os dela
function opcoes(v, id){ const f = v.ficha(id), L = JEITOS.filter(t => (f.idade === "adulto" || !SO_ADULTO.includes(t)) && !f.tracos.includes(t) && !NAO_JUNTO.some(([a, b]) => (t === a && f.tracos.includes(b)) || (t === b && f.tracos.includes(a)))), r = []; while (r.length < 3 && L.length) r.push(L.splice(Math.floor(v.sorte() * L.length), 1)[0]); return r; }

// quem foi embora da rua e não é mãe, pai nem amigo de ninguém daqui sai da memória: o jogo guardado não cresce pra sempre
function esquece(v, T){
  const e = v.e, fica = new Set([...T, ...Object.keys(e.mortos || {})]); for (let l = [...fica], n = 0; n < 3; n++){ l = l.flatMap(id => v.ficha(id) && v.ficha(id).pais || []); for (const q of l) fica.add(q); } for (const k in e.rel){ const [a, b] = k.split("|"), x = e.rel[k]; if (Math.abs(x.am) > 25 || x.laco) for (const [f, q] of [[a, b], [b, a]]) if (e.fam.includes(f)) fica.add(q); } for (const id in e.p) fica.add(id);
  for (const id in e.fic) if (!fica.has(id)) delete e.fic[id]; for (const k in e.rel) if (k.split("|").some(i => !fica.has(i))) delete e.rel[k];
}

// ---- um dia a mais pra todo mundo
function amanhece(v){
  const e = v.e, I = e.ida, d = hoje(v); I.d = d; const T = todos(v);
  if (e.din && Math.floor(e.min / DIA) % 7 < 5) for (const id of e.fam){ const g = pensao(v, id); if (g) e.din = { g: e.din.g + g }; }
  if (v.rua) esquece(v, T); if (!I.r) return; for (const id in I.hoje) if (T.includes(id)) cresce(v, id, 1); else delete I.hoje[id]; // não deu pra comemorar: cresce do mesmo jeito
  for (const id in I.f) if (!T.includes(id)) delete I.f[id];
  for (const id of T){ const f = v.ficha(id); if (!f) continue; if (fase(f) === "idoso"){ FM.amanhece(v, id); continue; } if (f.cresceu === d || f.nasceu === d) continue; I.f[id] = (I.f[id] == null ? comeco(id) : I.f[id]) + 1 / dura(I.r, f); if (I.f[id] < 1 - 1e-6) continue; if (!e.fam.includes(id)){ cresce(v, id, 1); continue; } I.hoje[id] = d; v.avisa("bolo", "Hoje é aniversário de " + f.nome + ". À noitinha tem bolo", v.de.get(id)); }
}
// chega a noitinha, está todo mundo em casa: hora do bolo. Também dá pra comemorar antes, tocando na própria pessoa
function festa(v){
  const e = v.e, H = v.hora(); if (!e.auto || e.onde || e.fogo || FE.seguraBolo(v) || !FE.horaDoBolo(v) && H < 17.5 || H > 23.5) return; for (const id in e.ida.hoje){
    const p = v.de.get(id); if (v.gente.some(q => q.acao && q.acao.a === "festejar")) return; if (!p || !p.nosso || ehBebe(p) || p.s.pl || p.dormindo || p.par || p.tranca || p.desliza || (p.acao && !p.acao.auto) || p.s.fila.some(a => !a.auto) || (p.falhou.festejar != null && e.min - p.falhou.festejar < 40)) continue; if (H < 19.5 && !FE.horaDoBolo(v) && e.fam.some(q => e.p[q] && e.p[q].fora)) continue; v.largaTudo(p); v.poe(p, { a: "festejar", auto: 1 }); p.folga = 0; return;
  }
}
export function tique(v, h){ if (!v.e.ida) inicia(v); if ((v._it = (v._it || 0) + h) < 1) return; v._it = 0; if (hoje(v) > v.e.ida.d) amanhece(v); festa(v); }

// ---- a festa: o bolo vai pra mesa, quem está perto vem cantar, a pessoa sopra as velas e muda
const EVS = new Set(["niver", "sopra", "cresce"]); export const meu = ev => EVS.has(ev);
export function evento(v, p, s){
  const e = v.e; if (s.ev === "niver"){
    if (s.m && !e.comida && v.mv.has(s.m)) e.comida = { n: Math.min(10, v.gente.filter(q => q.nosso || q.mora || (q.s.pl && q.s.pl.k === "visita")).length + 3), ate: e.min + 480, m: s.m, bolo: 2, velas: 1 }; p.item = null; chama(v, p);
  } else if (s.ev === "sopra"){ if (e.comida && e.comida.velas) e.comida = Object.assign({}, e.comida, { velas: 0 }); } else if (fazHoje(v, p.id)) cresce(v, p.id);
}
export function canta(v, p, id){ const b = v.de.get(id); if (b) chama(v, b, p); }
function chama(v, p, colo){ for (const q of v.gente) if (q !== colo && !ehBebe(q) && !(q.acao && BB.ACOES_BB[q.acao.a]) && !cantando(q, p) && q !== p && !q.dormindo && !ocupado(q) && !q.tranca && !(q.faz && q.faz.priv) && !(q.s.pl && q.s.pl.k !== "visita") && (!q.acao || q.acao.auto) && !q.s.fila.some(a => !a.auto) && v.regiaoDe(q) === v.regiaoDe(p)){ v.largaTudo(q); v.poe(q, { a: "parabens", com: p.id, auto: 1 }); q.folga = 0; } }
const ocupado = q => q.par && !(q.par.a.acao && q.par.a.acao.auto && ["conversar", "piada", "elogiar", "fofocar"].includes(q.par.tipo)); // papo que começou sozinho para pra cantar parabéns
const cantando = (q, p) => !!q.acao && q.acao.a === "parabens" && q.acao.com === p.id;
// as velas esperam quem está vindo, mas não a noite toda
export function esperou(v, p, s){ if (Math.floor(s.t / 3) !== s.ch){ s.ch = Math.floor(s.t / 3); chama(v, p); } if (s.t < 5) return false; if (s.t > 34) return true; const L = v.gente.filter(q => q !== p && (cantando(q, p) || q.s.fila.some(a => a.a === "parabens"))); if (!L.every(q => q.gesto === "palmas")) return false; s.ok = s.ok || s.t; return s.t - s.ok > 3; }

// ---- os comandos do jogador
export function aplicar(v, c){
  const I = v.e.ida; if (!I) return false; if (c.t === "ritmo"){ const r = Math.max(0, Math.min(3, c.v | 0)); if (r === I.r) return false; I.r = r; if (!r) for (const id in I.hoje){ I.f[id] = .99; delete I.hoje[id]; } if (!r) v.e.fim = null; return true; }
  const L = I.jeito[c.p], f = v.ficha(c.p); if (!L || !L.includes(c.v)) return false; delete I.jeito[c.p]; v.e.fic[c.p] = Object.assign({}, f, { tracos: [...f.tracos, c.v] }); troca(v, c.p); return true;
}
