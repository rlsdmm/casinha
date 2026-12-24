// Casinha 3D · a vida da família. Aqui não tem desenho: é a regra do jogo, e só ela. Roda igual no navegador e num teste sem tela.
//  · um tempo só pra todo mundo: 1 segundo de verdade = 1 minuto do jogo (na velocidade normal)
//  · tudo que o jogador manda entra por aplicar(comando), em texto simples. Quando forem dois aparelhos, é só mandar o mesmo comando
//  · o que precisa ser guardado mora em this.e (dá pra virar JSON); o resto se refaz sozinho
//  · nenhuma regra sabe como é a casa: ela pergunta onde tem fogão, qual cadeira olha pra tevê, qual porta é a do banheiro. Mudou a casa, casaMudou()
import { ACOES, JUNTOS, NEC, TRACOS } from "./acoes.js?v=2";
import { CAT, usoDe, medida } from "./catalogo.js?v=2";
import { P, Q, OX, OZ, NI, lugar, zonaEm, nivel } from "./planta.js?v=2";
import { TAU, clamp, suave, difAng, girarPara, paraMundo, paraLocal, perseguir } from "./base.js?v=2";

export const VELS = [0, 1, 3, 8]; // pausa, normal, rápido, voando
const NOITE = 36, PASSO = .1, ANDAR = 1.22, FILA = 8, NECS = Object.fromEntries(NEC.map(n => [n.id, n]));
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), par = (a, b) => a < b ? a + "|" + b : b + "|" + a;
// enquanto alguém está usando (ou a caminho), ninguém mais pega
const SO_UM = { fogao: 1, churrasqueira: 1, cavalete: 1, violao: 1, fliperama: 1 }, PRIV = { privada: 1, chuveiro: 1, banheira: 1 }, CAMAS = ["camacasal", "camasolteiro"], SENTAR = ["cadeira", "poltrona", "sofa", "banco", "pufe"];
const ASSUNTOS = ["sol", "prato", "tv", "livro", "nota", "flor", "estrela", "nuvem", "laranja", "blocos", "balanco", "carta"];
const CARTAS = ["Uma carta da vó, com cheirinho de café", "Um cartão-postal da praia", "Só propaganda de pizza", "Um convite pra festa junina da rua", "Uma receita de bolo recortada do jornal", "Nada hoje. A caixa está vazia"];
export const diaDaSemana = min => ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"][Math.floor(min / 1440) % 7];

export class Vida {
  static nova(familia, casais = []){
    const e = { v: 1, min: 8 * 60 + 5, vel: 1, auto: true, comida: null, n: 1, p: {}, rel: {} };
    for (const f of familia){ const c = f.comeca || {}; e.p[f.id] = { x: c.x, z: c.z, ry: c.ry || 0, nec: Object.assign({ fome: 60, energia: 88, banheiro: 62, higiene: 60, diversao: 55, social: 58 }, c.nec), fila: [], sent: [], cmd: -999, ult: {}, roupa: 0 }; }
    familia.forEach((a, i) => familia.slice(i + 1).forEach(b => { const casal = casais.some(c => c.includes(a.id) && c.includes(b.id)); e.rel[par(a.id, b.id)] = { am: casal ? 74 : 70, ro: casal ? 78 : 0, casal, mag: 0 }; }));
    return e;
  }
  constructor(familia, mapa, estado, sorte = Math.random){
    this.mapa = mapa; this.sorte = sorte; this.postos = new Map(); this.avisos = []; this.pares = []; this.balancos = new Map(); this.acesos = new Set(); this.indexa();
    this.e = estado; this.gente = familia.map((f, i) => this.cria(f, i)); this.de = new Map(this.gente.map(p => [p.id, p])); this.acomoda();
  }
  cria(f, i){
    const s = this.e.p[f.id], p = { i, f, id: f.id, nome: f.nome, idade: f.idade, tracos: f.tracos, cama: null, s, nec: s.nec, x: s.x, z: s.z, ry: s.ry, y: 0, vel: 0, cam: null, acao: null, passos: null, k: 0, vaga: null, saida: null, usa: null, res: [], desliza: null, par: null, folga: 1 + i * 1.3, pausa: 0, parado: 0, falhou: {}, tranca: 0, pose: "pe", gesto: null, item: null, olha: null, balao: null, fala: 0, faz: {} };
    if (s.vaga){ const o = this.posto(s.vaga[0], s.vaga[1]); if (o){ p.vaga = o; p.x = o.x; p.z = o.z; p.ry = o.ry; p.pose = o.pose; } } p.y = p.vaga ? p.vaga.y : nivel(p.x, p.z); return p;
  }
  salva(){ for (const p of this.gente){ const s = p.s; s.x = +p.x.toFixed(2); s.z = +p.z.toFixed(2); s.ry = +p.ry.toFixed(2); s.vaga = p.vaga ? [p.vaga.m, p.vaga.v] : null; } return JSON.stringify(this.e); }

  // ---- a casa de agora
  indexa(){
    this.moveis = P.moveis; this.mv = new Map(P.moveis.map(m => [m.id, m])); this.postos.clear(); this._as = null; this._bom = null; this.porUso = new Map();
    for (const m of P.moveis){ const u = usoDe(m), l = this.porUso.get(u); l ? l.push(m) : this.porUso.set(u, [m]); }
  }
  tem(uso){ return this.porUso.has(uso); }
  moveisDe(tipos){ const r = []; for (const t of tipos) for (const m of this.porUso.get(t) || []) r.push(m); return r; }
  serveDe(id, tipos){ const m = this.mv.get(id); return !!m && tipos.includes(usoDe(m)); }
  noMovel(uso, x, z){ for (const m of this.porUso.get(uso) || []){ const [a, b] = paraLocal(m, x, z), [w, d] = medida(m); if (CAT[m.t].redonda ? Math.hypot(a, b) < w / 2 : Math.abs(a) < w / 2 && Math.abs(b) < d / 2) return m.id; } return null; }
  // chamar depois de P e do mapa refeitos: cada um continua o que fazia se deu; se o móvel saiu do lugar, levanta e pensa em outra coisa
  casaMudou(){
    const antes = this.gente.map(p => [p.vaga, p.usa ? this.postos.get(p.usa) : null]); this.indexa(); for (const o of [...this.pares]) this.fimPar(o, "saiu");
    const igual = (a, b) => !!a && !!b && a.pose === b.pose && Math.hypot(a.x - b.x, a.z - b.z) < .02 && Math.abs(difAng(a.ry, b.ry)) < .03;
    this.gente.forEach((p, i) => {
      const [v, u] = antes[i]; p.naFila = null; p.s.fila = p.s.fila.filter(a => a === p.acao || !a.m || this.mv.has(a.m)); if (v){ const n = this.posto(v.m, v.v); if (igual(v, n)) p.vaga = n; else { this.larga(p); this.emPe(p); } }
      if (p.acao && p.passos){ const s = p.passos[p.k]; if (p.passos.some((q, j) => j >= p.k && q.m && !this.posto(q.m, q.v)) || (u && s && s.k === "faz" && !igual(u, this.posto(u.m, u.v)))) this.larga(p); else if (s && (s.k === "ir" || s.k === "irx")){ s.ini = 0; p.cam = null; } } else p.cam = null;
    }); this.acomoda();
  }
  // o pedaço do terreno em que dá pra viver: dos que se liga a pé, o que tem mais do que a família precisa (empate: o maior)
  pedacoBom(){
    const n = new Map(); for (const [us, k] of [[["geladeira"], 3], [["privada"], 3], [CAMAS, 3], [["chuveiro", "banheira"], 2], [["fogao"], 2], [["sofa", "poltrona"], 1], [["piabanheiro"], 1]]){ const rs = new Set(); for (const m of this.moveisDe(us)) CAT[m.t].vagas.forEach((_, v) => { const o = this.posto(m.id, v); if (o) for (const r of o.regs) rs.add(r); }); for (const r of rs) n.set(r, (n.get(r) || 0) + k); }
    let b = 0, m = -1; this.mapa.tam.forEach((t, r) => { const s = r ? (n.get(r) || 0) * 1e5 + t : -1; if (s > m){ m = s; b = r; } }); return b;
  }
  // ninguém dentro de parede nem de móvel, nem preso num canto sem saída; cama pra quem tem, comida num lugar que existe
  acomoda(){
    const bom = this.bom(); for (const p of this.gente){ if (p.desliza && !p.vaga && !this.mapa.livre(p.desliza.x1, p.desliza.z1)) p.desliza = null; const fora = bom && this.regiaoDe(p) !== bom; if (fora && (p.vaga || p.desliza)){ this.larga(p); this.emPe(p); } if (!p.vaga && !p.desliza && (fora || !this.mapa.livre(p.x, p.z))){ const k = this.mapa.perto(p.x, p.z, 110, bom); if (k >= 0){ p.x = this.mapa.cx(k % this.mapa.w); p.z = this.mapa.cz(k / this.mapa.w | 0); p.mudou = 1; p.cam = null; } } p.y = p.vaga ? p.vaga.y : nivel(p.x, p.z); }
    this.arrumaCamas(); const c = this.e.comida; if (c && !this.mv.has(c.m)){ c.m = this.ondeServe(null); if (!c.m) this.e.comida = null; }
  }
  emPe(p){ p.vaga = null; p.desliza = null; p.pose = "pe"; p.gesto = null; p.dormindo = false; p.mudou = 1; }
  // o móvel foi pra mão de quem está construindo: quem usava sai na hora
  solta(ids){
    const m = k => k && ids.includes(k.slice(0, k.lastIndexOf(":"))); for (const p of this.gente){ const nele = p.vaga && ids.includes(p.vaga.m); if (!nele && !m(p.usa) && !(p.passos && p.passos.some((s, j) => j >= p.k && s.m && ids.includes(s.m)))) continue; this.larga(p); if (nele) this.emPe(p); }
  }
  // a cama de cada um: a que o jogador escolheu, senão a de sempre, senão a que combina (casal junto, criança na de solteiro)
  arrumaCamas(){
    const tomadas = new Set(), vale = c => { const o = c && this.posto(c[0], c[1]); return o && CAMAS.includes(o.t) && !tomadas.has(o.k) ? o : null; }, toma = (p, o) => { p.cama = [o.m, o.v]; tomadas.add(o.k); };
    for (const p of this.gente) p.cama = null; for (const q of [p => p.s.cama, p => p.f.cama]) for (const p of this.gente) if (!p.cama){ const o = vale(q(p)); if (o) toma(p, o); }
    for (const p of this.gente) if (!p.cama){ let r = null, md = 1e9; for (const mv of this.moveisDe(CAMAS)) CAT[mv.t].vagas.forEach((_, v) => { const o = vale([mv.id, v]); if (!o) return; const casal = o.t === "camacasal", outro = this.gente.find(q => q !== p && q.cama && q.cama[0] === mv.id), par = outro && this.rel(p, outro).casal, s = (p.idade === "crianca" ? casal ? 6 : 0 : casal ? 0 : 3) + (outro ? par ? -8 : 9 : 0) + v * .1; if (s < md){ md = s; r = o; } }); if (r) toma(p, r); }
  }

  // ---- relógio
  hora(){ return this.e.min / 60 % 24; }
  dia(){ const h = this.hora(); return h >= 6 && h < 18.4; }
  escuro(){ const h = this.hora(); return h < 6.1 || h >= 17.6; }
  todosDormem(){ return this.gente.every(p => p.dormindo); }
  fator(){ const f = VELS[this.e.vel] || 0; return f && this.todosDormem() ? Math.max(f, NOITE) : f; }
  passo(dt){ let r = dt * this.fator(); const tudo = r; while (r > 1e-6){ const h = Math.min(r, PASSO); this.tique(h); r -= h; } return tudo; }
  tique(h){
    this.e.min += h; if (this.e.comida && (this.e.comida.n <= 0 || this.e.min > this.e.comida.ate)) this.e.comida = null;
    for (const p of this.gente){ this.gasta(p, h); this.vive(p, h); p.y = perseguir(p.y, p.vaga ? p.vaga.y : nivel(p.x, p.z), 9, h); p.sobe = perseguir(p.sobe || 0, p.gesto === "fliper" && p.idade === "crianca" && !p.desliza ? .3 : 0, 9, h); if (p.fala > 0) p.fala -= h; if (p.balao && (p.balao.ate -= h) < 0) p.balao = null; }
    for (const o of [...this.pares]) this.parAnda(o, h); this.conversinha(h); for (const k in this.e.rel){ const R = this.e.rel[k]; if (R.am > 35) R.am -= h * (R.am > 80 ? .013 : .006); if (R.casal && R.ro > 25) R.ro -= h * (R.ro > 80 ? .013 : .006); }
    for (const m of this.porUso.get("balanco") || []){ let b = this.balancos.get(m.id); if (!b) this.balancos.set(m.id, b = { a: 0, t: 0 }); const on = this.gente.some(p => p.vaga && p.vaga.m === m.id && !p.desliza); b.t += h; b.a = perseguir(b.a, on ? .46 : 0, on ? .5 : 1.1, h); }
  }
  angulo(id){ const b = this.balancos.get(id); return b ? b.a * Math.sin(b.t * 2.45) : 0; }

  // ---- lugares
  posto(m, v = 0){
    const k = m + ":" + v; let r = this.postos.get(k); if (r !== undefined) return r; const mv = this.mv.get(m), c = mv && CAT[mv.t], g = c && c.vagas[v]; if (!g) return null;
    const t = usoDe(mv); let x, z, ry = mv.ry + (g.ry || 0); if (g.naFrente){ const b = this.beirada(mv); if (!b){ this.postos.set(k, null); return null; } [x, z, ry] = b; } else [x, z] = paraMundo(mv, g.x, g.z);
    const ondes = l => l.map(([a, b]) => paraMundo(mv, a, b)), quais = l => new Set(l.filter(d => this.mapa.livre(d[0], d[1])).map(d => this.mapa.regiao(d[0], d[1]))); let de = ondes(g.de || []), regs = quais(g.de ? de : [[x, z]]);
    if (g.deita && !regs.size && c.vagas.length > 1){ de = ondes(c.vagas.flatMap(q => q.de || [])); regs = quais(de); } // cama de casal no canto: quem dorme do lado da parede entra pelo outro
    r = { k, m, v, mv, t, g, x, z, ry, y: nivel(mv.x, mv.z), h: g.h || 0, fofo: !!g.fofo, de, regs, dentro: !!g.de, assento: !!g.senta && !["privada", "balanco", "piano"].includes(t), pose: g.banheira ? "banheira" : g.pula ? "pula" : t === "balanco" ? "balanco" : g.senta ? "senta" : g.deita ? "deita" : g.chao ? "chao" : "pe", lugar: lugar(mv.x, mv.z), mesa: null, pc: null };
    if (r.assento) for (const d of [.42, .52, .34]){ const [a, b] = paraMundo(r, 0, d); r.mesa = r.mesa || this.noMovel("mesa", a, b); r.pc = r.pc || this.noMovel("mesapc", a, b); }
    this.postos.set(k, r); return r;
  }
  // onde parar pra mexer no que está em cima de um balcão ou de uma mesa
  beirada(mv){
    const b = (mv.sobre && this.mv.get(mv.sobre)) || mv, [w, d] = medida(b), [lx, lz] = paraLocal(b, mv.x, mv.z), L = lugar(b.x, b.z), f = .3; let r = null, md = 1e9;
    const tenta = ([x, z], peso) => { if (!this.mapa.livre(x, z) || lugar(x, z) !== L) return; const s = Math.hypot(x - mv.x, z - mv.z) * peso; if (s < md){ md = s; r = [x, z, Math.atan2(mv.x - x, mv.z - z)]; } };
    for (const q of [0, .2, -.2, .4, -.4]){ const k = 1 + Math.abs(q) * .5; tenta(paraMundo(b, lx + q, d / 2 + f), k * .85); tenta(paraMundo(b, lx + q, -d / 2 - f), k); tenta(paraMundo(b, w / 2 + f, lz + q), k); tenta(paraMundo(b, -w / 2 - f, lz + q), k); }
    if (!r) for (let i = 0; i < 48; i++){ const a = i * Math.PI / 8, q = .55 + (i >> 4) * .3; tenta([mv.x + Math.sin(a) * q, mv.z + Math.cos(a) * q], 1); } return r;
  }
  // uma piscina encostada em outra coisa pode ter um lado que dá pra casa e outro que dá pra um canto sem saída: quem está dentro conta como do lado da casa
  regiaoDe(p){ const o = p.vaga; if (o && o.dentro && o.regs.size) return o.regs.has(this.bom()) ? this.bom() : o.regs.values().next().value; return this.mapa.regiao(p.x, p.z); }
  bom(){ return this._bom == null ? (this._bom = this.pedacoBom()) : this._bom; }
  alcanca(p, mv){ const R = this.regiaoDe(p), n = CAT[mv.t].vagas.length; for (let v = 0; v < n; v++){ const o = this.posto(mv.id, v); if (o && o.regs.has(R)) return true; } return !n; }
  ocupada(o, p){ return this.gente.some(q => q !== p && (q.res.includes(o.k) || q.usa === o.k || (q.vaga && q.vaga.k === o.k) || (CAT[o.mv.t].umaVaga && q.usa && q.usa.startsWith(o.m + ":")))); }
  vagaServe(p, m, v){ const o = this.posto(m, v); return !!o && !this.ocupada(o, p); }
  // a vaga livre mais perto entre esses tipos de móvel, só onde dá pra chegar a pé.
  // so = este móvel · perto = perto deste móvel (e não da pessoa) · raio = até onde · serve(posto) = confere · espera = se tudo estiver ocupado, devolve assim mesmo (vai pra fila)
  vagaLivre(p, tipos, o = {}){
    let r = null, md = 1e9, fila = null, mf = 1e9; const R = p ? this.regiaoDe(p) : 0, a = o.perto || p, la = a ? lugar(a.x, a.z) : 0, so = o.so && this.mv.get(o.so); if (o.so && !so) return null;
    for (const mv of so ? [so] : this.moveisDe(tipos)){ const gosto = so ? 0 : tipos.indexOf(usoDe(mv)) * .7, n = CAT[mv.t].vagas.length;
      for (let v = 0; v < n; v++){ const q = this.posto(mv.id, v); if (!q || !q.regs.size || (p && !q.regs.has(R)) || (o.serve && !o.serve(q))) continue; const l = a ? Math.hypot(q.x - a.x, q.z - a.z) : 0; if (o.raio && l > o.raio) continue; const d = a ? l + (la === q.lugar ? 0 : 3) + gosto + (o.perto && p ? Math.hypot(q.x - p.x, q.z - p.z) * .15 : 0) : v;
        if (this.ocupada(q, p)){ if (o.espera && d < mf){ mf = d; fila = { m: mv.id, v, d: d + 6 }; } continue; } if (d < md){ md = d; r = { m: mv.id, v, d }; } } } return r || fila;
  }
  // ---- banheiro: um por vez quando a porta fecha; quem espera fica do lado de fora
  ehBanheiro(l){ return l >= 0 && !!P.comodos[l] && P.comodos[l].tipo === "banheiro"; }
  trancado(p, o){ if (!this.ehBanheiro(o.lugar)) return false; return this.gente.some(q => q !== p && (q.tranca === o.lugar + 2 || (PRIV[o.t] && lugar(q.x, q.z) === o.lugar))); }
  portaDe(l, p){ let r = null, md = 1e9; for (const d of P.portas){ if (d.a === d.b || (d.a !== l && d.b !== l)) continue; const s = d.a === l ? 1 : -1, k = Math.hypot(d.x - p.x, d.z - p.z); if (k < md){ md = k; r = { x: d.x, z: d.z, nx: d.nx * s, nz: d.nz * s, fora: s > 0 ? d.b : d.a }; } } return r; }
  lugarNaFila(p, o){
    if (!this.ehBanheiro(o.lugar)){ if (lugar(p.x, p.z) === o.lugar && Math.hypot(p.x - o.x, p.z - o.z) < 3) return null; const c = this.roda(o.x, o.z, 1.3, p); return c && [...c, Math.atan2(o.x - c[0], o.z - c[1])]; }
    const d = this.portaDe(o.lugar, p); if (!d) return null; for (const s of [1, -1]){ const k = .57 + .42 * p.i, x = d.x + d.nx * .62 + d.nz * s * k, z = d.z + d.nz * .62 + d.nx * s * k; if (this.mapa.livre(x, z) && lugar(x, z) === d.fora) return [x, z, Math.atan2(d.x - x, d.z - z)]; }
    const c = this.clareira(d.x + d.nx * 1.1, d.z + d.nz * 1.1, .2, d.fora); return c && [...c, Math.atan2(d.x - c[0], d.z - c[1])];
  }
  saida(p){ const d = this.portaDe(lugar(p.x, p.z), p); if (!d) return null; const s = (p.i - 1) * .5, c = this.clareira(d.x + d.nx * 1.9 + d.nz * s, d.z + d.nz * 1.9 + d.nx * s, .2, d.fora); return c && this.rota(p, ...c); }
  trancados(){ const r = new Set(); for (const p of this.gente){ const l = p.tranca - 2; if (l >= 0 && lugar(p.x, p.z) === l && P.portas.every(d => (d.a !== l && d.b !== l) || Math.abs((p.x - d.x) * d.nx + (p.z - d.z) * d.nz) > .3 || Math.hypot(p.x - d.x, p.z - d.z) > 1)) r.add(l); } return r; }
  limpo(x, z, r){ if (!this.mapa.livre(x, z)) return false; for (let i = 0; i < 8; i++) if (!this.mapa.livre(x + Math.sin(i * .785) * r, z + Math.cos(i * .785) * r)) return false; return true; }
  clareira(x, z, r, onde){ let m = null, md = 1e9; for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++){ const a = x + i * .2, b = z + j * .2, d = Math.hypot(i, j); if (d < md && (onde == null || lugar(a, b) === onde) && this.limpo(a, b, r)){ md = d; m = [a, b]; } } return m; }
  roda(x, z, r, p, frente){ // ponto livre em volta de alguém, de preferência na frente dele e perto de quem chega
    let m = null, md = 1e9; const l = lugar(x, z); for (let i = 0; i < 20; i++){ const a = i * Math.PI / 10, X = x + Math.sin(a) * r, Z = z + Math.cos(a) * r; if (!this.mapa.livre(X, Z) || lugar(X, Z) !== l) continue; const d = Math.hypot(X - p.x, Z - p.z) + (frente == null ? 0 : Math.abs(difAng(frente, a)) * 1.6); if (d < md){ md = d; m = [X, Z]; } } return m;
  }
  // ---- quem olha pra onde
  assentos(){ if (!this._as){ this._as = []; for (const mv of this.moveis) CAT[mv.t].vagas.forEach((g, v) => { if (!g.senta) return; const o = this.posto(mv.id, v); if (o && o.assento) this._as.push(o); }); } return this._as; }
  tvDe(o){ // a tevê que dá pra ver desse assento
    if (o.tv !== undefined) return o.tv; let r = null, md = 1e9; for (const t of this.porUso.get("tv") || []){ if (lugar(t.x, t.z) !== o.lugar) continue; const dx = t.x - o.x, dz = t.z - o.z, d = Math.hypot(dx, dz); if (d < .9 || d > 6.8 || Math.abs(difAng(o.ry, Math.atan2(dx, dz))) > 1.15 || Math.abs(difAng(t.ry, Math.atan2(-dx, -dz))) > 1.25) continue; if (d < md){ md = d; r = t.id; } } return o.tv = r;
  }
  temTv(mv){ return CAT[mv.t].vagas.some((_, v) => { const o = this.posto(mv.id, v); return !!o && o.assento && !!this.tvDe(o); }); }
  lugarDeTv(p, movel){
    const mv = movel && this.mv.get(movel), T = mv && usoDe(mv) === "tv" ? mv : null, S = ["sofa", "poltrona", "pufe", "cadeira", "banco", "cadeirapc"], serve = o => { const t = this.tvDe(o); return !!t && (!T || t === T.id); };
    const l = (mv && !T && this.vagaLivre(p, S, { so: mv.id, serve })) || this.vagaLivre(p, S, { serve }); if (l) return { m: l.m, v: l.v, d: l.d, tv: this.tvDe(this.posto(l.m, l.v)) };
    const R = this.regiaoDe(p); for (const t of T ? [T] : this.porUso.get("tv") || []) for (const [a, b] of [[0, 1.9], [.7, 1.9], [-.7, 1.9], [0, 1.4], [0, 2.6]]){ const [x, z] = paraMundo(t, a, b); if (this.mapa.livre(x, z) && lugar(x, z) === lugar(t.x, t.z) && this.mapa.regiao(x, z) === R && !this.gente.some(q => q !== p && Math.hypot(q.x - x, q.z - z) < .6)) return { x, z, olha: [t.x, t.z], tv: t.id, d: Math.hypot(x - p.x, z - p.z) + 4 }; } return null;
  }
  lugarDePc(p, movel){ const mv = movel && this.mv.get(movel), pc = mv && usoDe(mv) === "mesapc" ? mv.id : null; return this.vagaLivre(p, ["cadeirapc", "cadeira", "poltrona", "pufe"], { so: mv && !pc ? mv.id : null, serve: o => !!o.pc && (!pc || o.pc === pc) }); }
  falhaPc(m){ if (m && usoDe(m) !== "mesapc") return "Falta um computador na frente"; return this.assentos().some(o => o.pc && (!m || o.pc === m.id)) ? "O computador está ocupado" : "Falta uma cadeira na frente"; }
  // ---- comida
  comidaEm(){ return this.e.comida && this.mv.get(this.e.comida.m); }
  // onde a comida vai parar: a mesa com cadeira mais perto de quem cozinhou; sem mesa, um balcão; sem balcão, fica no fogão mesmo
  ondeServe(id, p){
    const R = p ? this.regiaoDe(p) : this.bom(), chega = m => this.assentos().some(o => o.mesa === m.id && o.regs.has(R)) || this.pertinho(m, R);
    const f = id && this.mv.get(id), cad = {}; for (const o of this.assentos()) if (o.mesa) cad[o.mesa] = (cad[o.mesa] || 0) + 1; let r = null, md = 1e9; const nota = (m, s) => { if (s < md){ md = s; r = m.id; } }, longe = m => f ? dist(f, m) + (lugar(f.x, f.z) === lugar(m.x, m.z) ? 0 : 2) : 0;
    for (const m of this.porUso.get("mesa") || []) if (chega(m)) nota(m, longe(m) + (cad[m.id] ? -Math.min(cad[m.id], 4) * .8 : 14)); if (r) return r; for (const m of this.porUso.get("balcao") || []) if ((!f || dist(f, m) < 6) && chega(m)) nota(m, longe(m)); if (r) return r; if (f) return f.id; const o = this.moveisDe(["fogao", "churrasqueira"])[0]; return o ? o.id : null;
  }
  pertinho(M, R){ const [w, d] = medida(M), l = lugar(M.x, M.z); return [[0, 1], [0, -1], [1, 0], [-1, 0], [.8, .8], [-.8, .8], [.8, -.8], [-.8, -.8]].some(([a, b]) => { const [x, z] = paraMundo(M, a * (w / 2 + .32), b * (d / 2 + .32)); return this.mapa.livre(x, z) && lugar(x, z) === l && this.mapa.regiao(x, z) === R; }); }
  beira(p, M){ // chegar junto de um móvel que não tem vaga (uma mesa)
    if (CAT[M.t].vagas.length){ const l = this.vagaLivre(p, [], { so: M.id }); if (l) return { k: "ir", m: l.m, v: l.v }; } const R = this.regiaoDe(p), [w, d] = medida(M), L = lugar(M.x, M.z); let r = null, md = 1e9;
    for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0], [.8, .8], [-.8, .8], [.8, -.8], [-.8, -.8]]) for (const f of [.32, .5]){ const [x, z] = paraMundo(M, a * (w / 2 + f), b * (d / 2 + f)); if (!this.mapa.livre(x, z) || lugar(x, z) !== L || this.mapa.regiao(x, z) !== R || this.gente.some(q => q !== p && Math.hypot(q.x - x, q.z - z) < .45)) continue; const l = Math.hypot(x - p.x, z - p.z) + f; if (l < md){ md = l; r = { k: "irx", x, z, olha: [M.x, M.z] }; } } return r;
  }
  sombra(p, mv){ // sentar no chão, de costas pro tronco
    const R = this.regiaoDe(p); let r = null, md = 1e9; for (const M of mv ? [mv] : this.moveisDe(["arvore"])) for (let k = 0; k < 8; k++){ const a = k * Math.PI / 4, s = Math.sin(a), c = Math.cos(a), x = M.x + s * .64, z = M.z + c * .64; if (!this.mapa.livre(x, z) || this.mapa.regiao(x, z) !== R || lugar(x, z) >= 0 || this.gente.some(q => q !== p && Math.hypot(q.x - x, q.z - z) < .6)) continue; const l = Math.hypot(x - p.x, z - p.z); if (l < md){ md = l; r = { k: "irx", x, z, olha: [x + s, z + c] }; } } return r;
  }
  lugarDeComer(p, movel){
    const M = this.comidaEm(), mv = movel && this.mv.get(movel); if (!M) return null; const l = mv && CAT[mv.t].vagas.some(g => g.senta) ? this.vagaLivre(p, SENTAR, { so: mv.id }) : null, mesa = mv && usoDe(mv) === "mesa" ? mv.id : M.id;
    return l || this.vagaLivre(p, SENTAR, { serve: o => o.mesa === mesa }) || this.vagaLivre(p, SENTAR, { perto: M, raio: 9, serve: o => !!o.mesa }) || this.vagaLivre(p, SENTAR, { perto: M, raio: 9 }) || (this.beira(p, M) ? { d: dist(p, M), pe: 1 } : null);
  }
  refeicao(p, movel, faz){
    const M = this.comidaEm(), l = this.lugarDeComer(p, movel); if (!l) return null; const o = l.pe ? null : this.posto(l.m, l.v), come = faz(o ? "" : "pe", "come", 20, { fome: 66, diversao: 6 }, { item: o && o.mesa ? "prato+garfo" : "prato", soc: 1 }), serve = { k: "ev", ev: "serve" };
    if (o && o.mesa === M.id) return [{ k: "ir", m: l.m, v: l.v }, serve, come]; const g = this.beira(p, M); return g && [g, faz("pe", "pega", 2), serve, ...(o ? [{ k: "ir", m: l.m, v: l.v, item: "prato" }] : []), come];
  }
  // ---- cama, pista e caminho
  camaPara(p, movel){
    const R = this.regiaoDe(p), da = c => { const o = this.posto(c[0], c[1]); return o && o.pose === "deita" && o.regs.has(R) && !this.ocupada(o, p) ? c : null; }, dono = c => this.gente.find(q => q !== p && q.cama && q.cama[0] === c[0] && q.cama[1] === c[1]);
    if (movel && this.serveDe(movel, CAMAS)){ const lados = CAT[this.mv.get(movel).t].vagas.map((_, v) => [movel, v]), l = (p.cama && p.cama[0] === movel && da(p.cama)) || lados.find(c => da(c) && !dono(c)) || lados.find(da); if (l){ if (!p.cama || p.cama[0] !== l[0] || p.cama[1] !== l[1]){ for (const q of this.gente) if (q !== p && q.s.cama && q.s.cama[0] === l[0] && q.s.cama[1] === l[1]) q.s.cama = null; p.s.cama = l; this.arrumaCamas(); } return l; } }
    if (p.cama && da(p.cama)) return p.cama; const c = this.vagaLivre(p, p.idade === "crianca" ? ["camasolteiro", "camacasal"] : CAMAS); return c && [c.m, c.v];
  }
  pista(p, mv){ // um pedaço de chão livre na frente da vitrola
    const l = lugar(mv.x, mv.z), R = this.regiaoDe(p); let r = null; for (const b of [1.8, 1.4, 2.4, 3]) for (const a of [0, .8, -.8, 1.5, -1.5]){ const [x, z] = paraMundo(mv, a, b); if (lugar(x, z) !== l || !this.limpo(x, z, .3) || this.mapa.regiao(x, z) !== R) continue; const q = { x, z, olha: [mv.x, mv.z] }; if (this.gente.every(g => g === p || Math.hypot(g.x - x, g.z - z) > .8)) return q; r = r || q; } return r;
  }
  rota(p, x, z){ return this.mapa.caminho(p.x, p.z, x, z, this.gente.filter(q => q !== p && !(q.cam && q.cam.length)).map(q => [q.x, q.z])); }
  chegada(p, o){ // melhor lado pra entrar num móvel
    if (!o.dentro){ const cam = this.rota(p, o.x, o.z); return cam && { cam }; } let r = null, md = 1e9;
    for (const d of o.de){ if (!this.mapa.livre(d[0], d[1])) continue; const cam = this.rota(p, d[0], d[1]); if (!cam) continue; let l = 0, a = [p.x, p.z]; for (const c of cam){ l += Math.hypot(c[0] - a[0], c[1] - a[1]); a = c; } if (l < md){ md = l; r = { cam, de: d }; } } return r;
  }


  // ---- corpo e cabeça
  gasta(p, h){
    const n = p.nec, d = p.dormindo; for (const N of NEC){ let q = N.hora / 60 * h; for (const t of p.tracos){ const k = TRACOS[t].queda; if (k && k[N.id]) q *= k[N.id]; } if (d) q *= { fome: .45, banheiro: .34, higiene: .5 }[N.id] || 0; n[N.id] = clamp(n[N.id] + q, 0, 100); }
    const s = p.s.sent; for (let i = s.length; i--;) if (s[i].ate < this.e.min) s.splice(i, 1);
    if (n.energia <= .4 && !d && !p.par && !p.desliza && (!p.acao || p.acao.a !== "apagar" && p.acao.a !== "dormir")){ this.largaTudo(p); this.poe(p, { a: "apagar", auto: 1 }); this.avisa("zzz", p.nome + " não aguentou de sono e dormiu no chão", p); }
    if (n.banheiro <= .4 && !d && !p.tranca && (!p.acao || p.acao.a !== "vergonha")){ n.banheiro = 100; n.higiene = Math.max(0, n.higiene - 45); this.largaTudo(p); this.poe(p, { a: "vergonha", auto: 1 }); this.avisa("papel", p.nome + " não chegou a tempo no banheiro", p); }
  }
  sente(p, texto, v, dura){ const s = p.s.sent, i = s.findIndex(x => x.t === texto); if (i >= 0) s.splice(i, 1); s.push({ t: texto, v, ate: this.e.min + dura }); if (s.length > 6) s.shift(); }
  humor(p){ let s = 0, w = 0; for (const N of NEC){ const v = p.nec[N.id]; s += (v < 30 ? v * .45 : v) * N.peso; w += N.peso; } let m = 0; for (const x of p.s.sent) m += x.v; return clamp(s / w * .84 + clamp(m, -34, 17), 0, 100); }
  estado(p){ // uma palavra e o motivo
    const h = this.humor(p); let pior = null; for (const N of NEC) if (p.nec[N.id] < 28 && (!pior || p.nec[N.id] < p.nec[pior])) pior = N.id;
    const por = pior && { fome: "Com fome", energia: "Com sono", banheiro: "Quer ir ao banheiro", higiene: "Precisa de um banho", diversao: "No tédio", social: "Quer companhia" }[pior]; return { h, nome: h >= 80 ? "Radiante" : h >= 62 ? "Feliz" : h >= 45 ? "Bem" : h >= 28 ? "Pra baixo" : "Péssimo dia", por };
  }
  rel(p, q){ return this.e.rel[par(p.id || p, q.id || q)]; }
  magoa(p, q){ return this.rel(p, q).mag > this.e.min; }
  avisa(ic, texto, p){ this.avisos.push({ ic, texto, p: p ? p.id : null }); if (this.avisos.length > 20) this.avisos.shift(); }
  pensa(p, ic, dura = 2.6){ p.balao = { ic, ate: dura }; }

  // ---- fila
  poe(p, a, frente){ a.n = this.e.n++; frente ? p.s.fila.splice(p.acao ? 1 : 0, 0, a) : p.s.fila.push(a); return a; }
  limpa(p){ p.acao = null; p.passos = null; p.k = 0; p.res = []; p.usa = null; p.cam = null; p.gesto = null; p.item = null; p.tranca = 0; p.naFila = null; p.dormindo = false; p.olha = null; p.faz = {}; }
  larga(p){ if (p.par) this.fimPar(p.par, "saiu", p); if (p.acao){ const i = p.s.fila.indexOf(p.acao); if (i >= 0) p.s.fila.splice(i, 1); } this.limpa(p); p.folga = .6; }
  largaTudo(p){ this.larga(p); p.s.fila.length = 0; }
  aplicar(c){
    if (c.t === "vel"){ this.e.vel = clamp(c.v | 0, 0, 3); return true; } if (c.t === "auto"){ this.e.auto = !!c.v; return true; }
    const p = this.de.get(c.p); if (!p) return false;
    if (c.t === "cancelar"){ if (p.acao && p.acao.n === c.n) this.larga(p); else p.s.fila = p.s.fila.filter(a => a.n !== c.n); p.s.cmd = this.e.min; return true; }
    if (c.t !== "fazer" && c.t !== "ir") return false; p.s.cmd = this.e.min;
    if (p.acao && p.acao.auto) this.larga(p); p.s.fila = p.s.fila.filter(a => !a.auto || a === p.acao); if (p.s.fila.length >= FILA){ this.avisa("relogio", "A fila de " + p.nome + " já está cheia", p); return false; }
    // mandar andar pra outro canto troca o "ir" que ainda estava valendo
    if (c.t === "ir"){ if (p.acao && p.acao.a === "ir") this.larga(p); p.s.fila = p.s.fila.filter(a => a.a !== "ir"); this.poe(p, { a: "ir", x: +c.x.toFixed(2), z: +c.z.toFixed(2) }); } else this.poe(p, { a: c.a, m: c.m, com: c.com });
    p.folga = 0; return true;
  }
  nomeDe(a){ const A = ACOES[a.a] || JUNTOS[a.a], q = a.com && this.de.get(a.com); return a.a === "ir" ? { nome: "Ir até ali", ic: "pes" } : { nome: A.nome + (q ? { abracar: " ", beijar: " ", elogiar: " ", conversar: " com ", dancarjunto: " com ", brincarjunto: " com ", piada: " pra ", desculpa: " pra ", cafune: " em ", reclamar: " com " }[a.a] + q.nome : ""), ic: A.ic, ger: A.ger }; }
  opcoes(id, alvo){
    const p = this.de.get(id), r = []; if (!p) return r;
    if (alvo.pessoa && alvo.pessoa !== id){ const q = this.de.get(alvo.pessoa), R = this.rel(p, q), longe = this.regiaoDe(p) !== this.regiaoDe(q); for (const a in JUNTOS){ const T = JUNTOS[a]; if (!this.cabe(T, p, q) || (T.some && T.some(this, p, q))) continue; let mot = q.dormindo ? q.nome + " está dormindo" : T.minAm && R.am < T.minAm ? "Ainda não têm intimidade pra isso" : longe ? "Não dá pra chegar lá" : ""; r.push({ a, nome: T.nome, ic: T.ic, com: q.id, pode: !mot, motivo: mot }); } return r; }
    const mv = alvo.movel && this.mv.get(alvo.movel); for (const a in ACOES){ const A = ACOES[a]; if (mv ? !A.em.includes(usoDe(mv)) || (A.serve && !A.serve(this, mv)) : !A.em.includes("eu")) continue; if ((A.quem && A.quem !== p.idade) || (A.some && A.some(this, p))) continue;
      let k = A.pode ? A.pode(this, p, mv) : true; if (k === true && mv && !(A.onde ? A.onde(this, p, mv) : this.alcanca(p, mv))) k = "Não dá pra chegar lá"; r.push({ a, nome: A.nome, ic: A.ic, m: mv ? mv.id : undefined, pode: k === true, motivo: k === true ? "" : k }); } return r;
  }
  cabe(T, p, q){ const R = this.rel(p, q); return !(T.casal && !R.casal) && !(T.de && T.de !== p.idade) && !(T.para && T.para !== q.idade) && !(T.crianca && p.idade !== "crianca" && q.idade !== "crianca") && !(T.usa && !this.tem(T.usa)); }

  // ---- um passo na vida de cada um
  vive(p, h){
    p.vel = 0; if (p.desliza) return this.escorrega(p, h); if (p.pausa > 0){ p.pausa -= h; return; } if (p.par) return;
    if (!p.acao){ const a = p.s.fila[0]; if (!a) return this.ocioso(p, h); return this.comeca(p, a); }
    const s = p.passos[p.k]; if (!s) return this.termina(p);
    if (s.k === "ir") this.passoIr(p, s, h); else if (s.k === "irx") this.passoIrx(p, s, h); else if (s.k === "faz") this.passoFaz(p, s, h); else if (s.k === "ev"){ this.evento(p, s); if (p.acao) p.k++; } else if (s.k === "par"){ const q = this.de.get(s.com), o = { tipo: s.tipo, a: p, b: q, fase: "chega", t: 0, espera: 0, rep: 0 }; p.par = o; p.item = null; this.pares.push(o); }
  }
  receita(p, a){
    if (a.a === "ir") return [{ k: "irx", x: a.x, z: a.z }]; const T = JUNTOS[a.a];
    if (a.a === "brincarjunto"){ const c = this.vagaLivre(p, ["brinquedos"]), q = this.de.get(a.com); if (!c || q.dormindo) return null; return [...(a.conv ? [] : [{ k: "ev", ev: "chama", com: a.com }]), { k: "ir", m: c.m, v: c.v }, { k: "faz", pose: "", gesto: "brinca", min: 32, nec: { diversao: 30, social: 24 }, soc: 1, junto: a.com }]; }
    if (T) return [{ k: "par", tipo: a.a, com: a.com }]; const A = ACOES[a.a]; if (!A || (A.quem && A.quem !== p.idade)) return null; const k = A.pode ? A.pode(this, p, a.m && this.mv.get(a.m)) : true; if (k !== true) return k; return A.passos(this, p, { movel: a.m });
  }
  comeca(p, a){
    const l = this.receita(p, a); if (!l || typeof l === "string"){ p.acao = a; return this.falha(p, l || "ocupado"); }
    p.acao = a; p.passos = l; p.k = 0; p.espera = 0; p.res = []; for (const s of l) if (s.k === "ir"){ const o = this.posto(s.m, s.v); if (o && (o.dentro || o.pose === "chao" || SO_UM[o.t]) && !PRIV[o.t]) p.res.push(o.k); }
    if (a.auto){ const A = this.nomeDe(a); this.pensa(p, A.ic); }
  }
  termina(p){
    const a = p.acao, A = ACOES[a.a]; const i = p.s.fila.indexOf(a); if (i >= 0) p.s.fila.splice(i, 1); p.s.ult[a.a] = Math.round(this.e.min); if (A && A.sente) this.sente(p, ...A.sente); this.limpa(p); p.folga = 1.2 + this.sorte() * 4;
    if (A && A.depois){ this.poe(p, { a: A.depois, auto: a.auto }, true); p.folga = 0; }
  }
  falha(p, mot){
    const a = p.acao, nome = a && this.nomeDe(a); if (a){ const i = p.s.fila.indexOf(a); if (i >= 0) p.s.fila.splice(i, 1); p.falhou[a.a] = this.e.min; }
    if (a && !a.auto && mot !== "saiu") this.avisa(nome.ic, { ocupado: p.nome + " esperou, mas o lugar estava ocupado", caminho: p.nome + " não achou como chegar lá", dormindo: "Melhor não acordar ninguém agora", nao: "Não rolou agora" }[mot] || mot, p);
    if (a && a.auto) this.falhas = (this.falhas || 0) + 1; this.limpa(p); p.folga = 2; if (mot !== "saiu") this.pensa(p, "duvida", 2);
  }
  anda(p, h){
    const c = p.cam; if (!c || !c.length) return true; let d = ANDAR * h * (p.idade === "crianca" ? 1.12 : 1); const alvo = Math.atan2(c[0][0] - p.x, c[0][1] - p.z), dif = Math.abs(difAng(p.ry, alvo)); p.ry = girarPara(p.ry, alvo, 8.5, h); d *= dif > 1.2 ? .25 : dif > .6 ? .7 : 1;
    // dá passagem: se alguém vem de frente, o de trás na lista espera um tiquinho
    if (p.cede > 0){ p.cede -= h; } else for (const q of this.gente) if (q !== p && q.i < p.i && q.cam && q.cam.length && dist(p, q) < .62){ const a = Math.atan2(q.x - p.x, q.z - p.z); if (Math.abs(difAng(p.ry, a)) < .9){ p.cedeu = (p.cedeu || 0) + h; if (p.cedeu < 1.1) return false; p.cedeu = 0; p.cede = 2; } }
    p.vel = d / h; while (d > 0 && c.length){ const [x, z] = c[0], l = Math.hypot(x - p.x, z - p.z); if (l <= d){ p.x = x; p.z = z; c.shift(); d -= l; } else { p.x += (x - p.x) / l * d; p.z += (z - p.z) / l * d; d = 0; } } p.pose = "pe"; p.gesto = null; return !c.length;
  }
  vira(p, ry, h){ p.ry = girarPara(p.ry, ry, 9, h); if (Math.abs(difAng(p.ry, ry)) < .06){ p.ry = ry; return true; } return false; }
  escorrega(p, h){
    const d = p.desliza; d.t += h; const k = suave(0, 1, d.t / d.dur); p.x = d.x0 + (d.x1 - d.x0) * k; p.z = d.z0 + (d.z1 - d.z0) * k; p.ry = d.ry0 + difAng(d.ry0, d.ry1) * suave(0, 1, d.t / (d.dur * .8)); if (d.t >= d.dur){ p.ry = d.ry1; p.desliza = null; }
  }
  entra(p, o, de){ p.vaga = o; p.desliza = { x0: p.x, z0: p.z, ry0: p.ry, x1: o.x, z1: o.z, ry1: o.ry, t: 0, dur: o.pose === "deita" ? 1 : .55 }; p.pose = o.pose; p.gesto = null; p.cam = null; }
  levanta(p, x, z){
    const o = p.vaga; if (!o) return; p.gesto = null; p.dormindo = false; if (!o.dentro){ p.vaga = null; p.pose = "pe"; p.pausa = .45; return; }
    const R = this.regiaoDe(p); let m = null, md = 1e9; for (const d of o.de){ if (!this.mapa.livre(d[0], d[1])) continue; const n = (this.gente.some(q => q !== p && Math.hypot(q.x - d[0], q.z - d[1]) < .35) ? 3 : 0) + (this.mapa.regiao(d[0], d[1]) === R ? 0 : 60), l = Math.hypot(d[0] - x, d[1] - z) + n; if (l < md){ md = l; m = d; } }
    if (!m){ const k = this.mapa.perto(o.x, o.z), w = this.mapa.w; m = [this.mapa.cx(k % w), this.mapa.cz(k / w | 0)]; }
    p.vaga = null; p.pose = "pe"; p.desliza = { x0: p.x, z0: p.z, ry0: p.ry, x1: m[0], z1: m[1], ry1: o.pose === "deita" ? Math.atan2(m[0] - p.x, m[1] - p.z) : p.ry, t: 0, dur: o.pose === "deita" ? 1 : .55 };
  }
  espera(p, o, h){ // esperar a vez perto do lugar, sem atrapalhar
    p.espera += h; if (p.espera > (this.ehBanheiro(o.lugar) || (p.acao && !p.acao.auto) ? 45 : 22)) return this.falha(p, "ocupado"); if (p.vaga && !p.vaga.assento) return this.levanta(p, o.x, o.z);
    if (!p.vaga){ if (p.cam && p.cam.length) return this.anda(p, h); if (!p.naFila || p.naFila.k !== o.k){ const l = this.lugarNaFila(p, o); p.naFila = { k: o.k, l }; if (l && Math.hypot(p.x - l[0], p.z - l[1]) > .3){ p.cam = this.rota(p, l[0], l[1]); return; } } const l = p.naFila.l; this.vira(p, l ? l[2] : Math.atan2(o.x - p.x, o.z - p.z), h); p.gesto = p.nec.banheiro < 25 ? "aperta" : null; }
  }
  passoIr(p, s, h){
    const o = this.posto(s.m, s.v); if (!o) return this.falha(p, "caminho"); if (!s.ini){
      if (p.vaga && p.vaga.k === o.k){ p.k++; return; } if (this.ocupada(o, p) || this.trancado(p, o)) return this.espera(p, o, h);
      if (p.vaga) return this.levanta(p, o.x, o.z); p.usa = o.k; if (PRIV[o.t]) p.tranca = this.ehBanheiro(o.lugar) ? o.lugar + 2 : 1; const r = this.chegada(p, o); if (!r) return this.falha(p, "caminho"); s.ini = 1; s.de = r.de; p.cam = r.cam; p.gesto = null; p.item = s.item || null; p.espera = 0; p.naFila = null;
    }
    if (!this.anda(p, h)) return; if (o.dentro){ this.entra(p, o, s.de); p.k++; return; }
    p.x = perseguir(p.x, o.x, 8, h); p.z = perseguir(p.z, o.z, 8, h); if (this.vira(p, o.ry, h)){ if (o.pose === "chao"){ p.vaga = o; p.pose = "chao"; p.pausa = .5; } p.k++; }
  }
  passoIrx(p, s, h){
    if (!s.ini){ if (p.vaga) return this.levanta(p, s.x, s.z); s.ini = 1; p.cam = this.rota(p, s.x, s.z); if (!p.cam) return this.falha(p, "caminho"); }
    if (!this.anda(p, h)) return; if (s.olha && !this.vira(p, Math.atan2(s.olha[0] - p.x, s.olha[1] - p.z), h)) return; p.k++;
  }
  passoFaz(p, s, h, mudo){
    if (s.t == null){ s.t = 0; } s.t += h; const f = Math.min(h, Math.max(0, s.min - s.t + h)) / s.min; if (s.nec) for (const n in s.nec) p.nec[n] = clamp(p.nec[n] + s.nec[n] * f, 0, 100);
    p.dormindo = !!s.sono; p.faz = s; if (!mudo){ p.pose = s.pose || (p.vaga ? p.vaga.pose : "pe"); p.gesto = s.gesto || null; p.item = s.item || null; }
    if (s.priv && s.fecha && !p.tranca) p.tranca = 1; let fim = s.t >= s.min;
    if (s.ate === "descansado"){ const H = this.hora(), cr = p.idade === "crianca", n = cr ? H >= 20.2 || H < 6.4 : H >= 22 || H < 6.1; fim = (p.nec.energia >= 99 && !n) || (p.nec.energia > 82 && H > 6.4 && H < 11) || p.nec.banheiro < 5 || p.nec.fome < 4 || s.t > 900; }
    if (fim && !mudo){ p.dormindo = false; p.faz = {}; if (s.junto){ const q = this.de.get(s.junto); if (dist(p, q) < 2) this.mexe(p, q, 3, 0); } if (s.priv && s.fecha) p.tranca = 0; p.k++; }
  }
  evento(p, s){
    const e = this.e; if (s.ev === "comida"){ const m = this.ondeServe(s.m, p); e.comida = { n: this.gente.length + 1, ate: e.min + 300, m, churras: s.churras }; this.avisa("prato", s.churras ? "O churrasco está pronto!" : this.serveDe(m, ["mesa"]) ? "A comida está na mesa!" : "A comida está pronta!", p); this.sente(p, "Mandei bem na cozinha", 5, 240); for (const q of this.gente) if (q !== p && !q.dormindo && !(q.faz && q.faz.priv) && q.nec.fome < 84 && (!q.acao || q.acao.auto) && !q.s.fila.some(a => !a.auto)){ this.largaTudo(q); this.poe(q, { a: "comer", auto: 1 }); q.folga = 0; this.pensa(q, "prato"); } }
    else if (s.ev === "serve"){ if (e.comida) e.comida.n--; this.sente(p, "Comidinha caseira", 6, 240); } else if (s.ev === "roupa") p.s.roupa = ((p.s.roupa || 0) + 1) % 3; else if (s.ev === "carta") this.avisa("carta", CARTAS[Math.floor(this.sorte() * CARTAS.length)], p);
    else if (s.ev === "chama"){ const q = this.de.get(s.com); if (!q.dormindo && !(q.faz && q.faz.priv) && (!q.acao || q.acao.auto) && !q.par){ this.largaTudo(q); this.poe(q, { a: "brincarjunto", com: p.id, conv: 1, auto: 1 }); q.folga = 0; } }
  }

  // ---- sem nada na fila
  ocioso(p, h){
    p.item = null; p.dormindo = false; p.tranca = 0; p.faz = {}; const v = p.vaga; if (v && !v.assento) return this.levanta(p, v.x, v.z + 1); if (v){ p.pose = v.pose; p.gesto = null; }
    if (p.cam && p.cam.length){ this.anda(p, h); return; } if (!v){ p.pose = "pe"; p.gesto = null; if (this.e.min - (p.tentou || -99) > 5 && this.ehBanheiro(lugar(p.x, p.z))){ p.tentou = this.e.min; p.cam = this.saida(p); if (p.cam) return; } this.licenca(p); }
    p.folga -= h; if (p.folga > 0) return; const urg = NEC.some(n => n.id !== "social" && p.nec[n.id] < 13); if (!this.e.auto && !urg) return; if (this.e.min - p.s.cmd < 12 && !urg) return; this.decide(p);
  }
  licenca(p){ // parado bem no caminho de alguém ou na frente de um móvel que outro vai usar: sai de lado
    for (const q of this.gente) if (q !== p && q.usa && !q.vaga){ const o = this.posto(...q.usa.split(":").map((x, i) => i ? +x : x)); if (o && !o.dentro && Math.hypot(o.x - p.x, o.z - p.z) < .5){ const r = this.roda(o.x, o.z, 1.1, p); if (r) p.cam = this.rota(p, ...r); return; } }
  }
  decide(p){
    const e = this.e, H = this.hora(), C = [], urg = v => Math.pow((100 - v) / 100, 1.5) + (v < 26 ? (26 - v) / 26 * 1.8 : 0), rende = nec => { let u = 0; for (const n in nec) if (nec[n] > 0) u += Math.min(nec[n], 100 - p.nec[n]) / 60 * NECS[n].peso * urg(p.nec[n]); return u; };
    const gosta = a => { let k = 1; for (const t of p.tracos){ const f = TRACOS[t].pref; if (f && f[a]) k *= f[a]; } return k; }, cansou = a => { const u = p.s.ult[a]; if (u == null) return 1; const d = e.min - u; return d < 50 ? .16 : d < 260 ? .16 + .84 * (d - 50) / 210 : 1; };
    const aqui = this.regiaoDe(p); for (const a in ACOES){ const A = ACOES[a]; if (A.fora || (A.quem && A.quem !== p.idade) || (A.some && A.some(this, p)) || e.min - (p.falhou[a] == null ? -999 : p.falhou[a]) < 40) continue; if (A.pode && A.pode(this, p) !== true) continue;
      let u = (rende(A.nec) * (A.pref || 1) + (A.base || 0)) * gosta(a) * cansou(a); if (A.hora) u *= A.hora(H, this, p); if (u < .015) continue; let d = 0; if (!A.em.includes("eu")){ if (!A.em.some(t => this.tem(t))) continue; const l = A.onde ? A.onde(this, p) : this.vagaLivre(p, A.em, { serve: A.serve && (o => A.serve(this, o.mv)) }); if (!l) continue; d = l.d; } u /= 1 + d / 16; C.push([u * (.78 + .44 * this.sorte()), { a, auto: 1 }]); }
    for (const q of this.gente){ if (q === p || q.dormindo || q.par || q.tranca || this.regiaoDe(q) !== aqui || (q.acao && !q.acao.auto && !(q.faz && q.faz.soc))) continue; const R = this.rel(p, q), mg = this.magoa(p, q), hp = this.humor(p), ds = 1 + dist(p, q) / 12;
      for (const a in JUNTOS){ const T = JUNTOS[a]; if (!this.cabe(T, p, q) || (T.some && T.some(this, p, q)) || (T.minAm && R.am < T.minAm) || e.min - (p.falhou[a] == null ? -999 : p.falhou[a]) < 60) continue; let k = T.pref == null ? 1 : T.pref; if (a === "reclamar") k = hp < 30 ? (30 - hp) / 18 : 0; else if (a === "desculpa") k = 2.2; else if (mg) k *= .15; if (k <= 0) continue;
        C.push([(rende(T.nec) * k + (T.base || 0) * Math.min(k, 1)) * gosta(a) * cansou(a) / ds * (.78 + .44 * this.sorte()), { a, com: q.id, auto: 1 }]); } }
    C.sort((a, b) => b[0] - a[0]); if (C.length && C[0][0] > .035){ this.poe(p, C[0][1]); return; }
    if (this.sorte() < .3 && !p.vaga){ const a = this.passeio(p); if (a) p.cam = this.rota(p, a[0], a[1]); } p.folga = 3 + this.sorte() * 4;
  }

  passeio(p){ // um canto qualquer da casa; sem casa, dá uma volta no quintal
    const R = this.regiaoDe(p), bons = P.comodos.filter(c => c.tipo !== "banheiro"); for (let n = 0; n < 5; n++){ let x, z; if (bons.length && this.sorte() < .88){ const c = bons[Math.floor(this.sorte() * bons.length)], k = c.cel[Math.floor(this.sorte() * c.cel.length)]; x = OX + (k % NI + .5) * Q; z = OZ + ((k / NI | 0) + .5) * Q; } else { const a = this.sorte() * TAU, r = 1.5 + this.sorte() * 3; x = p.x + Math.sin(a) * r; z = p.z + Math.cos(a) * r; } if (this.limpo(x, z, .25) && this.mapa.regiao(x, z) === R) return [x, z]; } return null;
  }

  // ---- a dois
  mexe(p, q, am, ro){ const R = this.rel(p, q), k = am > 0 ? .3 + .7 * clamp((100 - R.am) / 60, 0, 1) : 1; R.am = clamp(R.am + am * k, -100, 100); if (R.casal) R.ro = clamp(R.ro + ro * (ro > 0 ? .3 + .7 * clamp((100 - R.ro) / 60, 0, 1) : 1), 0, 100); }
  aceita(o){ const T = JUNTOS[o.tipo], R = this.rel(o.a, o.b); if (["reclamar", "desculpa", "conversar"].includes(o.tipo)) return true; if ((T.minAm || o.tipo === "cafune") && this.magoa(o.a, o.b)) return false; if (T.minAm && R.am < T.minAm) return false; return this.humor(o.b) > 16 || this.sorte() < .45; }
  prende(o){ // dá pra falar com ele agora? 1 = sim, 0 = espera, -1 = não
    const b = o.b, s = b.acao && b.passos && b.passos[b.k]; if (b.par && b.par !== o) return 0; if (b.desliza) return 0; if (b.dormindo) return -1; if (s && s.k === "faz" && s.priv || b.tranca) return 0; b.par = o; o.preso = true; b.cam = null; if (s && (s.k === "ir" || s.k === "irx")) s.ini = 0; return 1;
  }
  arranja(o){
    const { a, b } = o, T = JUNTOS[o.tipo], sb = b.acao && b.passos[b.k]; o.t = 0; o.segue = sb && sb.k === "faz" && sb.soc && T.sentado ? sb : null; o.volta = b.vaga || (b.usa && sb && sb.k === "faz" ? this.posto(...b.usa.split(":").map((x, i) => i ? +x : x)) : null);
    if (T.sentado && b.vaga && (b.vaga.assento || b.vaga.pose === "chao")){
      let lado = null; if (b.vaga.assento) for (const mv of this.moveis){ if (!["sofa", "cadeira", "banco", "poltrona"].includes(usoDe(mv))) continue; CAT[mv.t].vagas.forEach((_, v) => { const q = this.posto(mv.id, v); if (!q.regs.has(this.regiaoDe(a))) return; const d = Math.hypot(q.x - b.x, q.z - b.z); if (d < 1.45 && d > .3 && !this.ocupada(q, a) && (!lado || d < lado.d)) lado = { o: q, d }; }); }
      if (lado && a.vaga !== lado.o){ const r = !a.vaga && this.chegada(a, lado.o); if (r){ o.senta = lado.o; a.usa = lado.o.k; a.cam = r.cam; o.fase = "senta"; return; } }
      const l = this.roda(b.x, b.z, .95, a, b.ry) || this.roda(b.x, b.z, 1.15, a, b.ry); if (!l) return this.fimPar(o, "caminho"); a.cam = this.rota(a, ...l) || []; o.fase = "junta"; o.fica = true; return;
    }
    const g = T.perto / 2, r = Math.max(.2, g + .12), c = this.clareira(b.vaga ? b.vaga.de[0] ? b.vaga.de[0][0] : b.x : b.x, b.vaga ? b.vaga.de[0] ? b.vaga.de[0][1] : b.z : b.z, r, lugar(b.x, b.z)) || [b.x, b.z]; let dx = a.x - c[0], dz = a.z - c[1], l = Math.hypot(dx, dz); if (l < .05){ dx = 0; dz = 1; l = 1; } dx /= l; dz /= l;
    o.c = c; o.d = [dx, dz]; o.g = g; o.fase = "junta"; if (b.vaga) this.levanta(b, c[0], c[1]); o.rotas = 0;
  }
  parAnda(o, h){
    const { a, b } = o, T = JUNTOS[o.tipo]; if (a.desliza || a.pausa > 0 || (o.preso && (b.desliza || b.pausa > 0))) return; o.t += h; a.vel = 0; if (o.preso) b.vel = 0;
    const olhar = (p, q) => { p.olha = q.id; };
    if (o.fase === "chega"){
      const d = dist(a, b), junto = lugar(a.x, a.z) === lugar(b.x, b.z); olhar(a, b);
      if (junto && (d < 1.6 || (T.sentado && a.vaga && b.vaga && d < 2.4))){
        const r = this.prende(o); if (r < 0) return this.fimPar(o, "dormindo"); if (!r){ o.espera += h; a.cam = null; if (!a.vaga) this.vira(a, Math.atan2(b.x - a.x, b.z - a.z), h); if (o.espera > 14) this.fimPar(o, "ocupado"); return; }
        if (!this.aceita(o)){ o.fase = "recusa"; o.t = 0; return; } if (T.sentado && a.vaga && a.vaga.assento && b.vaga){ o.fase = "faz"; o.t = 0; const s = b.acao && b.passos[b.k]; o.segue = s && s.k === "faz" && s.soc ? s : null; o.fica = true; return; } if (a.vaga){ this.levanta(a, b.x, b.z); } return this.arranja(o);
      }
      if (a.vaga) return this.levanta(a, b.x, b.z); if (b.dormindo) return this.fimPar(o, "dormindo"); if (b.tranca && d < 3.4){ o.espera += h; a.cam = null; if (o.espera > 25) this.fimPar(o, "ocupado"); return; }
      o.rep -= h; if (!a.cam || !a.cam.length || o.rep <= 0){ o.rep = 1.4; const r = b.vaga ? this.chegada(a, b.vaga) : { cam: this.rota(a, b.x, b.z) }; if (!r || !r.cam) return this.fimPar(o, "caminho"); a.cam = r.cam; } if (o.t > 70) return this.fimPar(o, "caminho"); this.anda(a, h); return;
    }
    if (o.segue) this.passoFaz(b, o.segue, o.segue.t < o.segue.min - .2 ? h : 0, true); const cara = (p, q) => this.vira(p, Math.atan2(q.x - p.x, q.z - p.z), h);
    if (o.fase === "recusa"){ if (!a.vaga) cara(a, b); if (!b.vaga) cara(b, a); olhar(a, b); b.gesto = "emburra"; a.gesto = o.t > .8 ? "triste" : null; if (o.t > 4){ this.mexe(a, b, -3, -2); this.sente(a, "Levei um não", -5, 90); if (!a.acao.auto) this.avisa("duvida", b.nome + (this.magoa(a, b) ? " ainda está sentindo a briga" : " não quis agora"), b); this.fimPar(o); } return; }
    if (o.fase === "senta"){ if (this.anda(a, h)){ this.entra(a, o.senta); o.fase = "faz"; o.t = 0; o.fica = true; } olhar(b, a); return; }
    if (o.fase === "junta"){
      olhar(a, b); olhar(b, a); if (o.fica){ if (this.anda(a, h) && cara(a, b)){ o.fase = "faz"; o.t = 0; } else if (o.t > 14){ o.fase = "faz"; o.t = 0; } return; }
      if (!o.rotas){ o.rotas = 1; const e = o.g + .2, A = [o.c[0] + o.d[0] * e, o.c[1] + o.d[1] * e], B = [o.c[0] - o.d[0] * e, o.c[1] - o.d[1] * e]; a.cam = Math.hypot(a.x - A[0], a.z - A[1]) > .3 ? this.mapa.caminho(a.x, a.z, ...A) || [] : []; b.cam = Math.hypot(b.x - B[0], b.z - B[1]) > .3 ? this.mapa.caminho(b.x, b.z, ...B) || [] : []; }
      const x = this.anda(a, h), y = this.anda(b, h); if (x) cara(a, b); if (y) cara(b, a); if ((x && y) || o.t > 14){ o.fase = "vira"; o.t = 0; o.p0 = [a.x, a.z, b.x, b.z]; } return;
    }
    if (o.fase === "vira"){ const k = suave(.25, 1, o.t / .9), A = [o.c[0] + o.d[0] * o.g, o.c[1] + o.d[1] * o.g], B = [o.c[0] - o.d[0] * o.g, o.c[1] - o.d[1] * o.g], q = o.p0; a.x = q[0] + (A[0] - q[0]) * k; a.z = q[1] + (A[1] - q[1]) * k; b.x = q[2] + (B[0] - q[2]) * k; b.z = q[3] + (B[1] - q[3]) * k; cara(a, b); cara(b, a); if (o.t >= .9){ o.fase = "faz"; o.t = 0; } return; }
    if (o.fase === "faz"){
      this.cena(o, h); const f = h / T.min; for (const n in T.nec){ a.nec[n] = clamp(a.nec[n] + T.nec[n] * f, 0, 100); b.nec[n] = clamp(b.nec[n] + T.nec[n] * f * .85, 0, 100); } if (o.t < T.min) return; this.efeito(o); if (o.fica || !o.c) return this.fimPar(o); o.fase = "solta"; o.t = 0; return;
    }
    if (o.fase === "solta"){ const k = suave(0, 1, o.t / .5), e = o.g + .16 * k; a.gesto = b.gesto = null; a.x = o.c[0] + o.d[0] * e; a.z = o.c[1] + o.d[1] * e; b.x = o.c[0] - o.d[0] * e; b.z = o.c[1] - o.d[1] * e; if (o.t > .5) this.fimPar(o); }
  }
  cena(o, h){
    const { a, b, t, tipo } = o, T = JUNTOS[tipo], v = Math.floor(t / 2.4), ria = v % 5 === 3 && t % 2.4 > 1; let A = "ouve", B = "ouve", quem = null; a.olha = b.id; b.olha = a.id;
    if (tipo === "conversar"){ if (ria) A = B = "ri"; else if (v % 2) (B = "fala", quem = b); else (A = "fala", quem = a); } else if (tipo === "piada"){ if (t < T.min * .56) (A = "fala", quem = a); else A = B = "ri"; } else if (tipo === "elogiar"){ if (t < T.min * .66) (A = "fala", quem = a); else (B = "ri", A = "ouve"); }
    else if (tipo === "abracar") A = B = "abraco"; else if (tipo === "beijar") A = B = "beijo"; else if (tipo === "cafune") A = "cafune"; else if (tipo === "desculpa"){ if (t < T.min * .6) (A = t < 1.4 ? "triste" : "fala", quem = a); else B = "fala"; }
    else if (tipo === "reclamar"){ if (v % 2) (A = "emburra", B = "bravo", quem = b); else (A = "bravo", B = "emburra", quem = a); }
    else if (tipo === "dancarjunto"){ A = B = "coladinho"; const g = t * .42, c = Math.cos(g), s = Math.sin(g), [x, z] = [o.d[0] * c + o.d[1] * s, -o.d[0] * s + o.d[1] * c]; a.x = o.c[0] + x * o.g; a.z = o.c[1] + z * o.g; b.x = o.c[0] - x * o.g; b.z = o.c[1] - z * o.g; a.ry = Math.atan2(-x, -z); b.ry = Math.atan2(x, z); if (t > T.min - h * 1.5) o.d = [x, z]; }
    a.gesto = A; b.gesto = B; a.item = b.item = null; if (!a.vaga) a.pose = "pe"; if (!b.vaga) b.pose = "pe";
    if (o.v !== v){ o.v = v; const fixo = { abracar: "coracao", beijar: "beijo", dancarjunto: "nota", reclamar: "raio", desculpa: "coracao", elogiar: "estrela", cafune: "coracao" }[tipo]; if (fixo){ if (!v || quem) this.pensa(quem || a, fixo, 2.2); } else if (quem) this.pensa(quem, tipo === "piada" ? "riso" : ASSUNTOS[Math.floor(this.sorte() * ASSUNTOS.length)], 2.2); }
  }
  efeito(o){
    const { a, b, tipo } = o, T = JUNTOS[tipo], R = this.rel(a, b); this.mexe(a, b, T.am || 0, T.ro || 0); const s = { piada: ["Dei risada", 4, 70], abracar: ["Abraço gostoso", 5, 150], beijar: ["Beijo bom", 6, 150], dancarjunto: ["Dançamos juntinhos", 8, 240], cafune: ["Carinho", 5, 150], elogiar: ["Ganhei elogio", 5, 120], conversar: ["Boa conversa", 3, 90], desculpa: ["Fizemos as pazes", 6, 180] }[tipo];
    if (s){ this.sente(b, ...s); if (tipo !== "elogiar") this.sente(a, ...s); } if (tipo === "reclamar"){ R.mag = this.e.min + 600; this.sente(b, "Levei bronca", -8, 260); this.sente(a, "Briga chata", -4, 180); this.avisa("raio", a.nome + " e " + b.nome + " se desentenderam", a); } if (tipo === "desculpa"){ R.mag = 0; this.avisa("coracao", a.nome + " e " + b.nome + " fizeram as pazes", a); }
  }
  fimPar(o, mot, quem){
    const i = this.pares.indexOf(o); if (i >= 0) this.pares.splice(i, 1); const { a, b } = o; a.par = null; a.gesto = null; a.olha = null; a.cam = null;
    if (o.preso){ b.par = null; b.gesto = null; b.olha = null; b.cam = null; if (b.acao && b !== quem && o.volta && b.vaga !== o.volta && !b.desliza || (b.acao && b !== quem && o.volta && b.desliza)){ b.passos.splice(b.k, 0, { k: "ir", m: o.volta.m, v: o.volta.v }); } if (!b.acao) b.folga = 1.5; }
    if (a === quem) return; if (mot) this.falha(a, mot === "saiu" ? "saiu" : mot); else a.k++;
  }
  // quem está perto fazendo coisa de sala (comer, ver tevê, ler) vai trocando uma palavrinha
  conversinha(h){
    const G = this.gente, bom = p => !p.par && !p.desliza && !p.dormindo && p.faz && p.faz.soc; for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++){ const a = G[i], b = G[j]; if (!bom(a) || !bom(b) || dist(a, b) > 2.5 || lugar(a.x, a.z) !== lugar(b.x, b.z)) continue; const k = 13 / 60 * h; a.nec.social = clamp(a.nec.social + k, 0, 100); b.nec.social = clamp(b.nec.social + k, 0, 100); this.mexe(a, b, 2 / 60 * h, 0);
      if (a.fala <= 0 && b.fala <= 0 && this.sorte() < h * .11){ const [p, q] = this.sorte() < .5 ? [a, b] : [b, a]; p.fala = 2.6; q.fala = 0; p.com = q.id; q.com = p.id; q.ouve = this.e.min + 2.6; p.ouve = 0; this.pensa(p, ASSUNTOS[Math.floor(this.sorte() * ASSUNTOS.length)], 2.4); } }
  }

  // quanto da ação de agora já foi (0 a 1)
  andamento(p){
    if (!p.acao || !p.passos) return 0; if (p.par && p.par.a === p){ const o = p.par; return o.fase === "faz" ? clamp(o.t / JUNTOS[o.tipo].min, 0, 1) : 0; } if (p.dormindo) return clamp(p.nec.energia / 100, 0, 1);
    let tudo = 0, foi = 0; p.passos.forEach((s, i) => { const m = s.k === "faz" ? s.min : s.k === "par" ? JUNTOS[s.tipo].min : 0; tudo += m; if (i < p.k) foi += m; else if (i === p.k && s.k === "faz") foi += Math.min(s.t || 0, m); }); return tudo ? foi / tudo : 0;
  }

  // ---- o que a casa precisa saber pra se desenhar
  emUso(p){ const k = p.vaga ? p.vaga.m : p.usa ? p.usa.slice(0, p.usa.lastIndexOf(":")) : null; return k ? this.mv.get(k) || null : null; }
  uso(id){ return this.acesos.has("m" + id) || this.gente.some(p => !p.desliza && ((p.faz && p.faz.liga === id) || (p.passos && p.passos[p.k] && p.passos[p.k].liga === id))) ? 1 : 0; }
  luzes(){
    const r = this.acesos = new Set(), H = this.hora(), esc = this.escuro(), zonas = new Set(), com = new Set(), dorme = new Set(); for (const p of this.gente){ if (p.faz && p.faz.tv && !p.desliza) r.add("m" + p.faz.tv); if (p.faz && p.faz.liga && !p.desliza) r.add("m" + p.faz.liga); const l = lugar(p.x, p.z); if (p.dormindo) dorme.add(l); else { com.add(l); zonas.add(zonaEm(p.x, p.z)); } }
    for (const l of P.lampadas){ if (l.tv || !esc) continue; if (l.fogo ? com.has(l.comodo) && (H >= 17.6 || H < 1) : l.fora || l.sempre || (l.movel ? com.has(l.comodo) : zonas.has(l.zona) && !dorme.has(l.comodo))) r.add(l.id); } return r;
  }
  // tudo que o boneco precisa pra se mexer, num objeto só
  visual(p){
    const v = p.v || (p.v = {}), s = p.faz || {}, o = p.vaga, mov = p.vel > .02; v.x = p.x; v.z = p.z; v.y = p.y; if (p.sobe > .004){ v.y += p.sobe; v.x += Math.sin(p.ry) * p.sobe * .47; v.z += Math.cos(p.ry) * p.sobe * .47; } v.ry = p.ry; v.vel = p.vel; v.pose = mov ? "anda" : p.pose; v.gesto = mov ? null : p.gesto; v.item = p.item; v.h = o ? o.h : s.h || 0; v.fofo = o && o.fofo; v.trav = o && o.g.trav || 0; v.ang = o && o.pose === "balanco" ? this.angulo(o.m) : 0; v.sem = p.i; v.fala = p.fala > 0; v.humor = p.gesto ? null : this.humor(p) / 100; v.coberto = !!(o && o.pose === "deita" && CAT[o.mv.t].coberta && p.dormindo && !p.desliza); v.olhaK = null; v.chaoY = nivel(p.x, p.z);
    let q = p.olha && this.de.get(p.olha); if (!q && (p.fala > 0 || p.ouve > this.e.min) && p.com){ q = this.de.get(p.com); v.olhaK = .8; } if (!q && !p.acao && !mov){ let md = 3.2; for (const g of this.gente) if (g !== p && dist(g, p) < md && lugar(g.x, g.z) === lugar(p.x, p.z)){ md = dist(g, p); q = g; } v.olhaK = .5; }
    if (q){ const oq = q.vaga; v.olha = v._o || (v._o = [0, 0, 0]); v.olha[0] = q.x; v.olha[2] = q.z; v.olha[1] = q.y + (q.idade === "crianca" ? .95 : 1.48) - (oq ? oq.pose === "senta" ? .36 : oq.pose === "chao" ? .62 : 0 : 0); } else if (s.tv && this.mv.has(s.tv)){ const T = this.mv.get(s.tv); v.olha = v._o || (v._o = [0, 0, 0]); v.olha[0] = T.x; v.olha[1] = .95; v.olha[2] = T.z; v.olhaK = .75; } else v.olha = null; return v;
  }
}
