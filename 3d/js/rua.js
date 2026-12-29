// Casinha 3D · a rua: quem mora em cada casa, quem está passando, quem tocou a campainha, quem está de visita e as novidades. Só regra, sem desenho.
//  · vizinho só tem corpo enquanto está no terreno: entra por uma ponta da calçada e some pela outra. Fora daí ele é um nome na lista de moradores
//  · s.pl = o plano de quem é de fora: passa (atravessa a calçada), vem (a caminho da porta), toca (esperando abrirem), visita (dentro de casa, decide sozinho) e sai
//  · tudo que precisa ser guardado mora em vida.e.rua, sem função nem referência: dá pra virar JSON
import { estuda, menor } from "./fases.js?v=25";
import * as MM from "./memorias.js?v=25";
import { amanhece, nova } from "./novidades.js?v=25";
import { emVisita, podeVisitar, quemVai } from "./visita.js?v=25";
import { CASAS_DA_RUA, LACOS_DA_RUA, geraPessoa } from "./vizinhos.js?v=25";
import { par, novoLaco, lacoDe, genero, quimica, parentesco } from "./lacos.js?v=25";
import { TRACOS } from "./acoes.js?v=25";
import * as TR from "./empregos.js?v=25";
import * as PD from "./predio.js?v=25";
import { trabalha } from "./apuros.js?v=25";
import { vive as ronda } from "./roubo.js?v=25";
import * as CR from "./carro.js?v=25";
import * as ES from "./escola.js?v=25";
import * as LU from "./lugares.js?v=25";
import * as FR from "./ferias.js?v=25";
import { naViagem } from "./destinos.js?v=25";
import * as NG from "./negocio.js?v=25";
import * as FE from "./festas.js?v=25";
import * as CA from "./carinhos.js?v=25";
import { P, LOTE, lugar, andarDe } from "./planta.js?v=25";
import { CAT } from "./catalogo.js?v=25";
import { clamp, hash } from "./base.js?v=25";

export const CABEM = 6; // quanta gente mora numa casa só
const DE_FORA = 4, NOS = CASAS_DA_RUA.findIndex(c => c.id === "nos"), DIA = 1440;
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), junta = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l[l.length - 1], o = f => genero(f);
const PALAVRA = t => TRACOS[t].nome; // "Tímido(a)"
export const jeito = (f, t) => PALAVRA(t).replace(/ão\(ona\)/, o(f) === "a" ? "ona" : "ão").replace(/o\(a\)/, o(f)).replace(/\(a\)/, o(f) === "a" ? "a" : "");

export class Rua {
  static nova(e, sorte){ return { v: 1, sem: Math.floor(sorte() * 1e9), mora: Object.fromEntries(CASAS_DA_RUA.filter(c => c.id !== "nos").map(c => [c.id, [...c.gente]])), prox: e.min + 5, sino: e.min + 24, dia: Math.floor((e.min - 300) / DIA), saiu: {}, nao: {}, sabe: {}, queda: [], nov: [], lida: 0, n: 0, veio: 0 }; }
  constructor(vida){
    this.v = vida; this.t = 0; const e = vida.e; if (!e.rua || e.rua.v !== 1) e.rua = Rua.nova(e, vida.sorte); this.r = e.rua;
    for (const k in LACOS_DA_RUA) if (!e.rel[k]) e.rel[k] = Object.assign(novoLaco(), LACOS_DA_RUA[k], { con: 1 });
    for (const c in this.r.mora) this.r.mora[c] = this.r.mora[c].filter(id => vida.ficha(id) && !e.fam.includes(id));
    for (const id in e.p) if (!e.fam.includes(id)){ if (e.p[id].pl && vida.ficha(id) && !vida.de.has(id)) vida.poeGente(id); else delete e.p[id]; } // quem estava aqui quando o jogo fechou continua aqui
  }
  // ---- quem é quem
  moradores(){ return Object.values(this.r.mora).flat(); }
  casaDe(id){ if (this.v.e.fam.includes(id)) return "nos"; for (const c in this.r.mora) if (this.r.mora[c].includes(id)) return c; return null; }
  casa(c){ return PD.eh(c) ? { id: c, nome: "Porta " + c.slice(2) + " do prédio", ao: "pra porta " + c.slice(2), em: "Visitando a porta " + c.slice(2), cor: ["#e3d6f7", "#8d74c4"] } : CASAS_DA_RUA.find(x => x.id === c) || LU.lugarDe(c); }
  lado(id){ const on = this.v.e.onde, n = c => CASAS_DA_RUA.findIndex(x => x.id === c); if (on && LU.eh(on.casa)) return hash(id) % 2 ? 1 : -1; return n(this.casaDe(id)) < (on ? n(on.casa) : NOS) ? -1 : 1; } // a casa dele fica pra oeste ou pra leste desta
  naRua(p){ return !!p.s.pl && p.s.pl.k !== "visita"; }
  deVisita(p){ return !!p.s.pl && p.s.pl.k === "visita"; }
  grupo(p){ const g = p.s.pl && p.s.pl.g; return g == null ? [p] : this.v.gente.filter(q => q.s.pl && q.s.pl.g === g); }
  fora(){ return this.v.gente.filter(p => !p.nosso && !p.mora); } // nem é da família, nem mora nesta casa
  naPorta(){ const L = this.fora().filter(p => p.s.pl && p.s.pl.k === "toca" && !p.some); return L.length ? this.grupo(L.find(p => !p.s.pl.n) || L[0]) : []; }
  // "aqui" (no nosso terreno), "casa", "saiu" ou "dorme"
  onde(id){ return this.v.de.has(id) ? "aqui" : this.agenda(id); }
  agenda(id){
    const v = this.v, f = v.ficha(id), H = v.hora(), cr = menor(f); if (FE.recebe(v, id)) return "casa"; if (this.r.saiu[id] > v.e.min) return "saiu";
    const [a, b] = f.sono || (cr ? [21, 7] : f.fase === "idoso" ? [22, 6] : [23.3, 7]); if (a < b ? H >= a && H < b : H >= a || H < b) return "dorme"; const t = this.turno(f); return (t && H >= t[0] && H < t[1]) || LU.destino(this, id) ? "saiu" : "casa";
  }
  turno(f, dia = Math.floor(this.v.e.min / DIA)){ if (this.v.e.fam.includes(f.id)) return TR.turnoDe(this.v, f.id, dia); if (NG.func(this.v, f.id)) return NG.turnoFunc(dia); const d = dia % 7; if (d > 4 || f.idade === "bebe") return null; return estuda(f) ? [7.6, 12] : f.fase === "idoso" ? null : f.trab === undefined ? [9, 17] : f.trab; }
  // o melhor laço entre um vizinho e alguém da casa
  melhor(id){ let am = -100, ro = 0, com = null, con = 0; for (const f of this.v.e.fam){ const R = this.v.e.rel[par(id, f)]; if (!R || !R.con) continue; con = 1; if (R.am > am){ am = R.am; com = f; } if (R.ro > ro) ro = R.ro; } return { am: con ? am : 0, ro, com, con }; }

  // ---- as novidades
  noticia(ic, t, ids = []){ const N = this.r.nov; N.unshift({ min: Math.round(this.v.e.min), ic, t, ids, n: ++this.r.n }); if (N.length > 24) N.length = 24; }
  novas(){ return this.r.nov.filter(n => n.n > this.r.lida).length; }
  leu(){ this.r.lida = this.r.n; }
  sabe(id){ return (this.r.sabe[id] || []).filter(t => TRACOS[t]); }
  // conversando a gente descobre o jeito da pessoa, um de cada vez
  papo(a, b){
    if (a.nosso === b.nosso) return; const q = a.nosso ? b : a, S = this.r.sabe[q.id] || (this.r.sabe[q.id] = []), falta = q.tracos.filter(t => !S.includes(t)); if (!falta.length || this.v.sorte() > .5) return;
    const t = falta[Math.floor(this.v.sorte() * falta.length)]; S.push(t); if (!LU.aqui(this.v)) this.v.avisa("ideia", "Descobriram um jeito de " + q.nome + ": " + jeito(q.f, t).toLowerCase(), q);
  }
  // de quem esse vizinho gosta em segredo: a pessoa com quem ele mais combina. Quem já tem par não suspira por ninguém
  queda(id){
    const v = this.v, f = v.ficha(id); if (f.idade !== "adulto" || v.parDe(id)) return null; if (id === "osvaldo" && this.moradores().includes("cida") && !v.parDe("cida")) return "cida"; // cada jogo tem o seu tempero: o mesmo par pode dar certo numa rua e em outra não
    let r = null, m = .12; for (const q of this.moradores()){ if (q === id || v.parDe(q) || !v.podeAmar({ id, idade: f.idade }, { id: q, idade: v.ficha(q).idade })) continue; const R = v.e.rel[par(id, q)], s = quimica(f, v.ficha(q)) + (hash(this.r.sem + par(id, q)) % 100 - 50) / 110 + (R ? R.ro / 80 + Math.min(0, R.am) / 200 : 0); if (s > m){ m = s; r = q; } } return r;
  }
  fofoca(a, b){
    const v = this.v, r = this.r, conta = a.nosso && !b.nosso ? b : a, L = []; if (a.nosso === b.nosso && !a.nosso) return;
    for (const id of this.moradores()){ if (id === a.id || id === b.id) continue; const f = v.ficha(id), q = this.queda(id); if (q && q !== a.id && q !== b.id && !r.queda.includes(id)) L.push([3, "coracao", f.nome + " suspira escondido por " + v.nome(q), id, null]); for (const t of f.tracos) if (!this.sabe(id).includes(t)) L.push([1, "fofoca", f.nome + " é " + jeito(f, t).toLowerCase(), id, t]); }
    if (!L.length) return; let s = 0; for (const l of L) s += l[0]; s *= v.sorte(); const l = L.find(l => (s -= l[0]) <= 0) || L[0]; if (l[4]) (r.sabe[l[3]] || (r.sabe[l[3]] = [])).push(l[4]); else r.queda.push(l[3]);
    v.avisa(l[1], conta.nome + " contou: " + l[2], conta);
  }

  // ---- entrar e sair de cena
  corpo(id, x, z, ry){ const r = this.v.sorte, H = this.v.hora(); return { x, z, ry, nec: { fome: 58 + r() * 34, energia: H > 19 ? 52 + r() * 20 : 68 + r() * 28, banheiro: 62 + r() * 34, higiene: 72 + r() * 26, diversao: 40 + r() * 34, social: 26 + r() * 34 }, fila: [], sent: [], cmd: -999, ult: {}, roupa: hash(id + Math.floor(this.v.e.min / DIA)) % 3 }; }
  ponta(lado, n = 0){ const M = this.v.mapa, k = M.perto((lado < 0 ? LOTE.x0 + .5 : LOTE.x1 - .5) - lado * (n >> 1) * .5, 12.5 + (n % 2 ? .2 : -.4), 9); return k < 0 ? null : [M.cx(k % M.w), M.cz(k / M.w | 0)]; }
  aberto(){ const p = this.ponta(1), v = this.v; return !!p && v.mapa.regiao(...p) === v.bom(); } // dá pra ir da calçada até a casa?
  // onde a visita espera: do lado de fora da porta da rua mais perto do portão. Sem casa, logo depois do portão
  entrada(n = 0){
    const v = this.v, M = v.mapa, bom = v.bom(), lar = PD.lar(); let r = null, md = 1e9;
    for (const d of LU.estou(v, "praca") ? [] : P.portas){ if (lar ? d !== lar.d : (d.a < 0) === (d.b < 0) || andarDe(d.z)) continue; const k = lar ? lar.k : d.b < 0 ? 1 : -1, nx = d.nx * k, nz = d.nz * k, s = Math.hypot(d.x - 6.5, d.z - 11) + (d.v.t === "portafrente" ? 0 : 3); if (s >= md) continue; for (const [f, g] of n % 2 ? [[.95, .62], [.95, -.62], [1.5, .3], [1.5, -.3]] : [[.8, 0], [.8, .3], [.8, -.3], [1.2, 0]]){ const x = d.x + nx * f + nz * g, z = d.z + nz * f + nx * g; if (M.livre(x, z) && M.regiao(x, z) === bom && lugar(x, z) === (lar ? lar.l : -1)){ md = s; r = [x, z, Math.atan2(d.x - x, d.z - z)]; break; } } }
    if (r) return r; const c = M.perto(6.3 + (n % 2) * .6, 10.7, 20, bom); return c < 0 ? null : [M.cx(c % M.w), M.cz(c / M.w | 0), Math.PI];
  }
  chega(ids, lado, pl){
    const v = this.v, g = ++this.r.veio; ids.forEach((id, n) => { const c = PD.ponto(v, id, n) || this.ponta(lado, n); if (!c || v.de.has(id)) return; v.e.p[id] = this.corpo(id, c[0], c[1], c.length > 2 ? c[2] : -lado * Math.PI / 2); v.e.p[id].pl = Object.assign({ g, n }, pl(n)); const p = v.poeGente(id); p.esc = 0; p.pausa = n * .35; }); return g;
  }
  livres(){ const fe = FE.rolando(this.v) || FE.naDeles(this.v); return Math.min((fe ? 8 : DE_FORA) - this.fora().length, (fe ? 12 : 9) - this.v.gente.length); } // em dia de festa cabe mais gente
  passa(){ // alguém atravessa a calçada: indo pro trabalho, voltando, ou só dando uma volta
    const v = this.v, r = this.r, e = v.e, H = v.hora(), C = [];
    for (const id of this.moradores()){ const f = v.ficha(id); if (f.idade === "bebe" || FE.recebe(v, id)) continue; const volta = r.saiu[id], t = this.turno(f); if (v.de.has(id) || (e.onde && this.casaDe(id) === e.onde.casa)) continue; if (volta != null){ if (e.min >= volta){ if (e.min > volta + 100) delete r.saiu[id]; else C.push([2.6, id, 1]); } continue; } if (this.onde(id) !== "casa" || (!r.boas && this.casaDe(id) === "cida")) continue; const indo = t && H > t[0] - 1.1 && H < t[0], faz = e.min - ((r.passou || (r.passou = {}))[id] || -9999); C.push([indo ? 3 : (faz < 300 ? .15 : 1) * (.6 + (f.tracos.includes("aventureiro") ? .5 : 0) + (f.tracos.includes("fofoqueiro") ? .7 : 0) - (f.tracos.includes("caseiro") ? .35 : 0)) * (f.idade === "crianca" ? .5 : 1), id, 0, indo ? t : null]); }
    if (!C.length) return; let s = 0; for (const c of C) s += c[0]; s *= v.sorte(); const [, id, volta, t] = C.find(c => (s -= c[0]) <= 0) || C[0], casa = this.casaDe(id), ids = [id], L = this.lado(id);
    if (!t) for (const q of r.mora[casa] || []) if (q !== id && ids.length < Math.min(2, this.livres()) && !v.de.has(q) && (volta ? r.saiu[q] != null && Math.abs(r.saiu[q] - r.saiu[id]) < 8 : this.onde(q) === "casa" && v.sorte() < .55)) ids.push(q);
    if (v.ficha(id).idade === "crianca" && ids.length < 2 && v.sorte() < .5) return; const ate = Math.round(volta ? 0 : t ? Math.floor(e.min / DIA) * DIA + t[1] * 60 + v.sorte() * 40 : e.min + 50 + v.sorte() * 130);
    for (const q of ids){ if (volta) delete r.saiu[q]; else r.saiu[q] = ate; (r.passou || (r.passou = {}))[q] = Math.round(e.min); } const de = volta ? -L : L; this.chega(ids, de, n => { const f = volta && PD.ponto(v, ids[n], n) || this.ponta(-de, n); return { k: "passa", x: f[0], z: f[1], pressa: t ? 1 : 0 }; });
  }
  segue(p, x, z, h){ const v = this.v; if (!p.cam){ p.cam = v.rota(p, x, z); if (!p.cam) return true; } return v.anda(p, h); }
  // o que faz quem está na calçada ou na porta
  vive(p, h){
    const v = this.v, pl = p.s.pl; if (pl.k === "posto") return LU.vive(this, p, h); if (p.vaga) return v.levanta(p, p.x, p.z + 1); p.pose = "pe"; p.gesto = null; p.item = pl.bolo ? "bolo" : null; if (pl.k === "servico") return trabalha(v, p, h); if (pl.k === "carro") return CR.vive(this, p, h); if (pl.k === "roubo" || pl.k === "policia") return ronda(this, p, h); if (pl.k === "doceira") return CA.vende(this, p, h); const mira = q => v.vira(p, Math.atan2(q.x - p.x, q.z - p.z), h);
    const q = v.gente.find(q => q.par && q.par.a === q && q.par.b === p && q.par.fase === "chega"); if (q && dist(p, q) < 9 && (pl.esp = (pl.esp || 0) + h) < 45){ p.cam = null; p.olha = q.id; mira(q); return; } p.olha = null; // alguém vem falar comigo: paro e espero
    if (p.acena > 0){ p.acena -= h; const g = v.de.get(p.viu); if (g){ mira(g); p.olha = g.id; } p.gesto = p.cara || "aceno"; if (p.acena <= 0) p.cam = null; return; }
    if (pl.k === "passa"){
      if (p.viu == null && Math.abs(p.x - 6.5) < 6) for (const g of v.gente) if (g.nosso && !g.dormindo && !g.par && lugar(g.x, g.z) < 0 && dist(p, g) < 6.5 && v.conhece(p, g)){ const R = v.rel(p, g); p.viu = g.id; if (R.am < -35){ p.cara = "provoca"; v.pensa(p, "lingua", 2); } else { p.cara = "aceno"; v.pensa(p, "aceno", 2); if (R.am > 0) v.sinal(p, g, v.mexe(p, g, .8, 0)); } p.acena = 2.2; p.cam = null; return; }
      if (this.segue(p, pl.x, pl.z, h)) p.some = 1; return;
    }
    if (pl.k === "vem"){ if (!this.segue(p, pl.x, pl.z, h) || !v.vira(p, pl.ry, h)) return; if (pl.por === "casa"){ delete p.s.pl; p.mora = true; p.folga = .3; v.arrumaCamas(); return; } pl.k = "toca"; pl.t = 0; if (!pl.n){ if (pl.conv) return this.entra(p); v.avisa("sino", junta(this.grupo(p).map(q => q.nome)) + this.motivo(p), p); } return; }
    if (pl.k === "toca"){ pl.t += h; v.vira(p, pl.ry, h); const c = pl.t % 24; p.gesto = !pl.n && c < 1.7 ? "sino" : c > 13 && c < 19 && !pl.bolo ? "celular" : null; if (!pl.n && c < h) v.pensa(p, "sino", 2.4); if (p.gesto === "celular") p.item = "celular"; return; }
    if ((pl.k === "sai" || pl.k === "trab") && this.segue(p, pl.x, pl.z, h)) p.some = 1;
  }
  motivo(p){ const pl = p.s.pl, um = this.grupo(p).length < 2; return { bolo: um ? " trouxe um bolo" : " trouxeram um bolo", oi: um ? " veio se apresentar" : " vieram se apresentar", brincar: " veio brincar", reclamar: " veio reclamar do barulho", diretora: " veio conhecer a casa", namoro: " veio ver " + this.v.nome(this.v.parDe(p.id)), convite: um ? " chegou" : " chegaram", festa: um ? " chegou pra festa" : " chegaram pra festa" }[pl.por] || (um ? " veio fazer uma visita" : " vieram fazer uma visita"); }

  // ---- visitas
  vem(ids, por, extra){ const L = this.lado(ids[0]); this.chega(ids, L, n => { const c = this.entrada(n) || [6.5, 11, Math.PI]; return Object.assign({ k: "vem", x: c[0], z: c[1], ry: c[2], por }, n ? null : extra); }); for (const id of ids) this.r.nao[id] = Math.round(this.v.e.min + (por === "namoro" ? 700 : 1700)); }
  visita(){ // alguém resolve aparecer. Quem ainda não conhece vem se apresentar; quem gosta de vocês vem mais
    const v = this.v, r = this.r, H = v.hora(), e = v.e, C = []; if (!r.boas && this.moradores().includes("cida") && this.onde("cida") === "casa" && !this.melhor("cida").con){ r.boas = 1; const ids = ["cida"]; if (this.livres() > 1 && this.onde("teo") === "casa") ids.push("teo"); this.vem(ids, "bolo", { bolo: 1 }); return true; }
    const nossa = v.nossos().find(p => p.idade === "crianca" && !p.dormindo); for (const id of this.moradores()){ if (this.onde(id) !== "casa" || r.nao[id] > e.min) continue; const f = v.ficha(id), M = this.melhor(id), tem = t => f.tracos.includes(t); if (f.idade === "crianca"){ if (nossa && H > 13 && H < 18.2 && M.am > -10) C.push([.7, id, "brincar"]); continue; }
      if (!M.con) C.push([.8 + (tem("sociavel") ? .5 : 0) - (tem("timido") ? .4 : 0), id, "oi"]); else if (M.am < -25){ if (tem("rabugento")) C.push([.7, id, "reclamar"]); } else { const am = v.parDe(id), nosso = am && e.fam.includes(am); C.push([.14 + Math.max(0, M.am) / 55 + (tem("sociavel") || tem("fofoqueiro") ? .4 : 0) + (nosso ? 1.8 : 0), id, nosso ? "namoro" : tem("cozinheiro") && v.sorte() < .4 ? "bolo" : ""]); } }
    if (!C.length) return false; let s = 0; for (const c of C) s += c[0]; s *= v.sorte(); const [, id, por] = C.find(c => (s -= c[0]) <= 0) || C[0], ids = [id]; if (!["namoro", "reclamar"].includes(por)) for (const q of r.mora[this.casaDe(id)] || []) if (q !== id && ids.length < Math.min(2, this.livres()) && this.onde(q) === "casa" && v.sorte() < .5) ids.push(q);
    this.vem(ids, ids.length > 1 && por === "brincar" ? "" : por, por === "bolo" ? { bolo: 1 } : null); return true;
  }
  entra(b, a){ // alguém abriu a porta (a), ou o jogador mandou entrar
    const v = this.v, e = v.e, pl0 = b.s.pl; if (!pl0 || pl0.k === "visita") return; if (pl0.pressa) return v.avisa("relogio", b.nome + " está com pressa e deixou pra outro dia", b);
    const G = this.grupo(b), fica = pl0.por === "reclamar" ? 35 : pl0.por === "porta" ? 50 + v.sorte() * 40 : pl0.por === "diretora" ? 55 : FE.rolando(v) && FE.convidado(v, b.id) ? e.fes.fim + 5 - e.min : 100 + v.sorte() * 110; for (const p of G){ this.solta(p); p.s.pl = { k: "visita", g: pl0.g, n: p.s.pl.n, por: p.s.pl.por, ate: Math.round(e.min + fica) }; delete this.r.saiu[p.id]; p.folga = .4 + p.i * .3; }
    if (pl0.bolo){ const m = !e.comida && v.ondeServe(null); if (m) v.poe(b, { a: "trazerbolo", auto: 1 }); else this.daBolo(b); }
    const livre = q => q.nosso && !q.dormindo && !(q.faz && q.faz.priv), N = v.gente.filter(livre).sort((x, y) => (x.idade !== b.idade) - (y.idade !== b.idade) || dist(x, b) - dist(y, b)); for (const p of G){ const q = p === b && a ? a : N.find(q => q.idade === p.idade) || N[0]; if (!q) continue; const novo = !v.conhece(p, q); if (novo || pl0.por === "reclamar" || v.sorte() < .75) v.poe(p, { a: novo ? "cumprimentar" : pl0.por === "reclamar" ? "reclamar" : p.idade === "crianca" && q.idade === "crianca" && v.tem("brinquedos") ? "brincarjunto" : "conversar", com: q.id, auto: 1 }); }
    for (const q of v.nossos()) if (!q.dormindo) v.sente(q, "Casa com visita", q.tracos.includes("sociavel") ? 7 : q.tracos.includes("timido") ? 0 : 3, 180);
  }
  daBolo(p){ const v = this.v; for (const q of v.gente) if (!q.dormindo && (q.nosso || this.deVisita(q))){ q.nec.fome = clamp(q.nec.fome + 18, 0, 100); if (q.nosso) v.sente(q, "Bolo de vizinha", 6, 240); } v.avisa("bolo", p.nome + " trouxe um bolo e cada um ganhou um pedaço", p); }
  poeBolo(p, s){ const v = this.v, e = v.e; p.item = null; if (e.comida || !v.mv.has(s.m)) return this.daBolo(p); e.comida = { n: Math.min(10, v.gente.filter(q => !this.naRua(q)).length + 4), ate: e.min + 480, m: s.m, bolo: 1 }; v.avisa("bolo", p.nome + " deixou um bolo na mesa", p); }
  // larga o que estava fazendo sem cortar a conversa que está terminando agora
  solta(p){ const v = this.v; if (p.par && p.par.b === p){ p.s.fila = []; v.limpa(p); } else if (p.par) p.s.fila = p.acao ? [p.acao] : []; else v.largaTudo(p); }
  despede(b, tchau = true){ for (const p of this.grupo(b)){ this.solta(p); const pl = p.s.pl, c = PD.ponto(this.v, p.id, pl.n) || this.ponta(this.lado(p.id), pl.n) || [6.5, 12.5]; p.s.pl = { k: "sai", g: pl.g, n: pl.n, x: c[0], z: c[1] }; p.cam = null; p.item = null; if (tchau && !p.par){ const q = this.v.nossos().filter(q => !q.dormindo).sort((x, y) => dist(x, p) - dist(y, p))[0]; p.viu = q ? q.id : null; p.cara = "aceno"; p.acena = 1.8; this.v.pensa(p, "aceno", 2); } } }
  zanga(p, com){ const on = this.v.e.onde; if (LU.aqui(this.v)) return; if (on && p.mora){ if (com.nosso && p.idade === "adulto") on.zangou = p.id; return; } if (!this.deVisita(p)) return; for (const q of this.grupo(p)) q.s.pl.ate = Math.min(q.s.pl.ate, this.v.e.min + 3); p.s.pl.zangou = 1; }
  // motivo pra ir embora, ou nada
  vaiEmbora(p){
    const v = this.v, H = v.hora(), pl = p.s.pl, N = v.nossos(); if (FE.convidado(v, p.id) && !pl.zangou || FE.naDeles(v)) return p.nec.banheiro < 5 && !p.tranca ? "banheiro" : p.nec.energia < 8 ? "sono" : ""; if (v.e.min > pl.ate) return pl.zangou ? "zangou" : "deu a hora"; if (H < 6.5 || H >= (this.grupo(p).every(q => q.idade !== "adulto") ? 20 : 22.5)) return "tarde"; if (N.every(q => q.dormindo)) return "dormiram"; if (p.nec.banheiro < 5 && !p.tranca) return "banheiro"; if (p.nec.energia < 12) return "sono"; return "";
  }
  // ---- convite e porta (comandos do jogador)
  podeConvidar(id){
    const v = this.v, f = v.ficha(id), M = this.melhor(id), a = this.onde(id); if (v.e.onde) return "Vocês não estão em casa"; if (a === "aqui") return f.nome + " já está aqui"; if (a === "dorme") return f.nome + " está dormindo"; if (a === "saiu") return f.nome + " não está em casa agora"; if (!M.con) return "Vocês ainda não se conhecem";
    if (M.am < -15) return f.nome + " não quer papo com vocês"; if (this.r.fez && this.r.fez[id] > v.e.min) return f.nome + " acabou de sair daí"; const H = v.hora(); if (H < 8 || H > 21) return "Muito tarde pra convidar alguém"; if (this.livres() < 1) return "A casa já está cheia de gente"; if (!this.aberto()) return "Tem alguma coisa tapando o portão"; return "";
  }
  aplicar(c){
    const v = this.v; if (c.t === "porta"){ const p = v.de.get(c.quem); if (!p || !p.s.pl || !["toca", "vem"].includes(p.s.pl.k)) return false; if (c.abre) this.entra(p); else { const M = this.melhor(p.id); if (M.com) v.mexe(p, M.com, -2, 0); this.despede(p, false); } return true; }
    if (c.t === "convidar"){ if (this.podeConvidar(c.quem)) return false; const ids = [c.quem]; if (v.ficha(c.quem).idade === "adulto") for (const q of this.r.mora[this.casaDe(c.quem)] || []) if (q !== c.quem && v.ficha(q).idade === "crianca" && this.livres() > 1 && this.onde(q) === "casa") { ids.push(q); break; } this.vem(ids, "convite", { conv: 1 }); v.avisa("porta", v.nome(c.quem) + " está vindo", null); return true; }
    if (c.t === "visitar"){ const L = LU.eh(c.casa), T = L && c.turno, vai = T ? null : quemVai(this, c.quem); if (T && LU.lugarDoTrabalho(v, T) !== c.casa) return false; if (L ? LU.podeIr(this, c.casa, c.quem, vai, T) : podeVisitar(this, c.casa, c.quem)) return false; v.pede = { casa: c.casa, quem: T ? [T] : vai.ids, turno: T || undefined }; return true; }
    if (c.t === "viajar"){ const vai = quemVai(this, c.quem); return FR.parte(v, c.casa, vai, c.dias); }
    if (c.t === "voltar"){ if (!v.e.onde) return false; v.pede = { casa: null }; return true; }
    return false;
  }

  // ---- morar junto
  dependentes(id){ const v = this.v, c = this.casaDe(id), L = this.r.mora[c] || []; if (L.some(q => q !== id && v.ficha(q).idade === "adulto")) return []; return L.filter(q => menor(v.ficha(q)) || estuda(v.ficha(q))); } // criança não fica sozinha: vem junto
  travaMorar(p, q){ const v = this.v, com = v.parDe(q.id), R = v.rel(p, q); if (com && !v.e.fam.includes(com)) return q.nome + " mora com " + v.nome(com); if (v.e.fam.length + 1 + this.dependentes(q.id).length > CABEM) return "Não cabe mais gente nessa casa"; if (!R.casal && R.am < 60) return "Ainda não têm intimidade pra isso"; return ""; }
  topaMorar(a, b){ const R = this.v.rel(a, b); return R.casal ? R.ro > 40 : R.am + quimica(a.f, b.f) * 15 > 62; }
  travaCasar(p, q){ return ""; }
  casou(a, b){
    const v = this.v, nosso = a.nosso ? a : b.nosso ? b : null, vem = nosso === a ? b : a; for (const p of v.nossos()) if (p !== a && p !== b) v.sente(p, "Festa de casamento", 8, 720);
    if (!nosso || vem.nosso) return; if (v.e.fam.length + 1 + this.dependentes(vem.id).length > CABEM) return v.avisa("casinha", "Não cabe mais gente nessa casa: cada um segue na sua", nosso); this.muda(vem, nosso);
  }
  muda(b, a){ // passa a ser da família: retrato, cama, comandos. No meio de uma visita, vem embora junto quando vocês voltarem
    const v = this.v, e = v.e, on = e.onde, ids = [b.id, ...this.dependentes(b.id)], c = this.casaDe(b.id); if (c) this.r.mora[c] = this.r.mora[c].filter(id => !ids.includes(id));
    for (const id of ids){ let p = v.de.get(id); if (!p){ const k = !on && this.entrada(1) || [6.5, 10.9, Math.PI]; e.p[id] = this.corpo(id, k[0], k[1], k[2]); e.fam.push(id); if (!on) p = v.poeGente(id); } else { e.fam.push(id); if (p.s.pl) delete p.s.pl; if (on) on.quem.push(id); } if (p){ p.nosso = true; p.mora = !on; } delete this.r.saiu[id]; TR.traz(v, id); for (const f of e.fam) if (f !== id){ const R = v.rel(id, f); R.con = 1; if (R.am < 20 && R.am > -20 && !R.casal) R.am = 20; } }
    v.versao++; v.arrumaCamas(); const n = junta(ids.map(id => v.nome(id))); v.avisa("casinha", n + (ids.length > 1 ? " agora moram com vocês!" : " agora mora com vocês!"), b); this.noticia("casinha", n + (ids.length > 1 ? " se mudaram pra casa de vocês" : " se mudou pra casa de vocês"), ids); if (!on && ids.some(id => !v.de.get(id).cama)) v.avisa("cama", "Falta cama pra " + junta(ids.filter(id => !v.de.get(id).cama).map(id => v.nome(id))), b);
  }

  // ---- adotar: a criança chega andando pela calçada, no mesmo dia
  travaAdotar(p, q){
    const v = this.v, e = v.e, camas = v.todosDe(["camacasal", "camasolteiro"]).reduce((s, m) => s + CAT[m.t].vagas.length, 0); if (e.onde) return "Só na casa de vocês"; if (e.fam.length >= CABEM) return "Não cabe mais gente nessa casa"; if (p.f.fase === "idoso" || q.f.fase === "idoso") return "Agora a vez é dos mais novos"; if (camas <= e.fam.length) return "Falta uma cama pra ela"; if (e.fogo) return "Agora não: tem fogo em casa";
    if (this.r.adotou != null && e.min - this.r.adotou < 3 * DIA) return "Deem uns dias pra quem acabou de chegar"; return this.aberto() ? "" : "Tem alguma coisa tapando o portão";
  }
  vemMorar(f, por){
    const v = this.v, e = v.e, id = f.id, c = this.ponta(1), d = this.entrada(0) || [6.5, 10.9, Math.PI]; if (!c) return null; if (e.ida && f.fase !== "idoso") e.ida.f[id] = por || 0; e.p[id] = this.corpo(id, c[0], c[1], -Math.PI / 2); e.p[id].pl = { k: "vem", x: d[0], z: d[1], ry: d[2], por: "casa" }; e.fam.push(id); const p = v.poeGente(id); p.esc = 0; v.versao++; return p;
  }
  adota(a, b){
    const v = this.v, e = v.e; if (this.travaAdotar(a, b)) return; const f = nova(this, { idade: "crianca", pais: [a.f, b.f] }), id = f.id, p = this.vemMorar(f); if (!p) return; this.r.adotou = Math.round(e.min); for (const q of e.fam) if (q !== id) Object.assign(v.rel(id, q), { con: 1, am: q === a.id || q === b.id ? 66 : 45 });
    for (const q of [a, b]) MM.marca(v, q.id, "adotou", id); MM.marca(v, id, "chegou"); v.avisa("casinha", f.nome + " está chegando pra morar com vocês!", p); this.noticia("casinha", a.nome + " e " + b.nome + " adotaram " + f.nome, [id, a.id, b.id]);
  }

  // ---- o relógio da rua
  tique(h){
    const v = this.v, e = v.e, r = this.r; for (const p of [...v.gente]) if (!p.nosso || p.some || p.esc < 1){ if (p.some){ p.esc = Math.max(0, p.esc - h * 2.4); if (p.esc <= 0){ if (p.nosso){ TR.partiu(this, p.id); continue; } if (p.s.pl.k === "sai") (r.fez || (r.fez = {}))[p.id] = e.min + 90; v.tiraGente(p.id); } } else if (p.esc < 1) p.esc = Math.min(1, p.esc + h * 2); }
    if ((this.t += h) < 1) return; this.t = 0; TR.tique(this); PD.tique(v); if (e.din) ES.tique(this); const H = v.hora(), dorme = v.nossos().every(p => p.dormindo);
    for (const p of this.fora()){ const pl = p.s.pl; if (!pl){ p.some = 1; p.s.pl = { k: "sai" }; continue; } if (pl.k === "visita" && !(p.par && p.par.fase === "faz")){ const m = this.vaiEmbora(p); if (m){ const n = junta(this.grupo(p).map(q => q.nome)), um = this.grupo(p).length < 2; this.despede(p, m !== "zangou" && m !== "banheiro"); if (m === "zangou") v.avisa("raio", p.nome + " foi embora sem se despedir", p); else v.avisa("aceno", n + (um ? " foi pra casa" : " foram pra casa"), p); } }
      else if (pl.k === "toca" && !pl.n) this.esperaPorta(p, H, dorme); }
    if (e.onde) emVisita(this);
    if (e.min >= r.prox){ r.prox = Math.round(e.min + 20 + v.sorte() * 34); if (H > 6.4 && H < 22.3 && !dorme && !FE.rolando(v) && !FE.naDeles(v) && !naViagem(v) && this.livres() > 0 && this.fora().length < 3) this.passa(); }
    if (e.min >= r.sino){ if (e.onde || e.fogo || e.roubo || FE.quase(v) || H < 9.2 || H > 20.2 || dorme || this.livres() < 1 || this.naPorta().length || this.fora().some(p => p.s.pl && p.s.pl.k === "vem")) r.sino = Math.round(e.min + 25); else if (!this.aberto()){ r.sino = Math.round(e.min + 720); v.avisa("porta", "Tem alguma coisa tapando o portão: as visitas não conseguem entrar", null); } else r.sino = Math.round(e.min + (this.visita() ? 300 + v.sorte() * 620 : 60)); }
    const d = Math.floor((e.min - 300) / DIA); if (d > r.dia && !e.onde){ r.dia = d; amanhece(this, d); }
  }
  // ninguém mandou abrir: no automático alguém da casa vai atender; se não der, a visita cansa
  esperaPorta(p, H, dorme){
    const v = this.v, pl = p.s.pl, M = this.melhor(p.id); if (pl.t > 48 || dorme || H > 22.5){ v.avisa("porta", p.nome + (pl.bolo ? " cansou de esperar e levou o bolo de volta" : " cansou de esperar na porta e foi embora"), p); if (M.com) v.mexe(p, M.com, -3, 0); this.r.boas = pl.bolo && !M.con ? 0 : this.r.boas; return this.despede(p, false); }
    if (v.gente.some(q => q.acao && q.acao.a === "festejar")) return; if (!v.e.auto || pl.t < 9 || pl.t < (pl.aten || 0) || M.am < -40) return; pl.aten = pl.t + 14; const bom = v.bom(), q = v.nossos().filter(q => q.idade === "adulto" && !q.dormindo && !q.par && !q.tranca && !q.desliza && (!q.acao || q.acao.auto) && !q.s.fila.some(a => !a.auto) && v.e.min - q.s.cmd > 6 && v.regiaoDe(q) === bom).sort((x, y) => dist(x, p) + (x.tracos.includes("timido") ? 5 : 0) - dist(y, p) - (y.tracos.includes("timido") ? 5 : 0))[0]; if (!q) return;
    v.largaTudo(q); v.poe(q, { a: "convidarentrar", com: p.id, auto: 1 }); q.folga = 0;
  }
}
