// Casinha 3D · a vida da família. Aqui não tem desenho: é a regra do jogo, e só ela. Roda igual no navegador e num teste sem tela.
//  · um tempo só pra todo mundo: 1 segundo de verdade = 1 minuto do jogo (na velocidade normal)
//  · tudo que o jogador manda entra por aplicar(comando), em texto simples. Quando forem dois aparelhos, é só mandar o mesmo comando
//  · o que precisa ser guardado mora em this.e (dá pra virar JSON); o resto se refaz sozinho
//  · nenhuma regra sabe como é a casa: ela pergunta onde tem fogão, qual cadeira olha pra tevê, qual porta é a do banheiro. Mudou a casa, casaMudou()
import * as PD from "./predio.js?v=28";
import * as AS from "./asos.js?v=28";
import * as PI from "./piscina.js?v=28";
import * as PE from "./pesca.js?v=28";
import * as CI from "./cinema.js?v=28";
import * as FA from "./faculdade.js?v=28";
import * as GR from "./gripe.js?v=28";
import * as AD from "./adm.js?v=28";
import { ehBebe, menor, pequeno, estuda, topo, serve } from "./fases.js?v=28";
import * as ES from "./escola.js?v=28";
import { ACOES, JUNTOS, NEC, TRACOS, DE_VISITA, BRIGA } from "./acoes.js?v=28";
import * as FI from "./fichas.js?v=28";
import { par, lacoDe, novoLaco, parentesco, viuCrescer, quimica, genero } from "./lacos.js?v=28";
import { VIZINHOS } from "./vizinhos.js?v=28";
import { Rua } from "./rua.js?v=28";
import { desfaz, parte, pousa, podeVisitar } from "./visita.js?v=28";
import * as FR from "./ferias.js?v=28";
import { naViagem } from "./destinos.js?v=28";
import { melhora } from "./precos.js?v=28";
import * as TR from "./empregos.js?v=28";
import * as AP from "./apuros.js?v=28";
import * as BB from "./bebes.js?v=28";
import * as JV from "./jovens.js?v=28";
import * as FM from "./geracoes.js?v=28";
import * as ID from "./idades.js?v=28";
import * as SN from "./sonhos.js?v=28";
import * as CO from "./contas.js?v=28";
import * as NG from "./negocio.js?v=28";
import * as EC from "./economia.js?v=28";
import * as SA from "./saberes.js?v=28";
import * as LI from "./limpeza.js?v=28";
import * as DS from "./desejos.js?v=28";
import * as MM from "./memorias.js?v=28";
import * as HI from "./historias.js?v=28";
import * as FE from "./festas.js?v=28";
import * as LU from "./lugares.js?v=28";
import * as TF from "./tarefas.js?v=28";
import * as CA from "./carinhos.js?v=28";
import * as CL from "./clima.js?v=28";
import * as RO from "./roubo.js?v=28";
import * as BI from "./bichos.js?v=28"; import * as CR from "./carro.js?v=28"; import { faz } from "./acoes.js?v=28"; import { quemSai } from "./empregos.js?v=28"; import { quemVai } from "./visita.js?v=28";
import * as CS from "./casal.js?v=28"; import * as RS from "./resumo.js?v=28";
import { CAT, usoDe, medida } from "./catalogo.js?v=28";
import { PORTAO, P, Q, OX, OZ, NI, lugar, zonaEm, nivel, chao, andarDe, longe, naEscada, ESC } from "./planta.js?v=28";
import { TAU, clamp, mist, suave, difAng, girarPara, paraMundo, paraLocal, perseguir } from "./base.js?v=28";

export const VELS = [0, 1, 3, 8]; // pausa, normal, rápido, voando
Object.assign(ACOES, BB.ACOES_BB, TF.ACOES_LU, CA.ACOES_CA, CL.ACOES_CL, BI.ACOES_BI, CR.ACOES_CR, AS.ACOES_AS, PI.ACOES_PI, PE.ACOES_PE, CI.ACOES_CI, FA.ACOES_FA, GR.ACOES_GR, FR.acoes(faz)); PD.liga({ podeVisitar, quemVai }); FR.liga({ marca: MM.marca, carroLivre: CR.carroLivre, MODELOS: CR.MODELOS }); Object.assign(JUNTOS, CA.JUNTOS_CA, CL.JUNTOS_CL, CR.JUNTO_CR, AS.JUNTOS_AS, GR.JUNTOS_GR); CR.liga({ faz, chove: CL.chove, quemSai, some: BB.some, quemVai, marca: MM.marca });
const NOITE = 36, PASSO = .1, ANDAR = 1.22, FILA = 8, NECS = Object.fromEntries(NEC.map(n => [n.id, n]));
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// enquanto alguém está usando (ou a caminho), ninguém mais pega
const FESTA = { festejar: 1, parabens: 1, brinde: 1, brindar: 1 }; // no meio da festa ninguém puxa conversa
const SEM_CORTE = { cumprimentar: 1, convidarentrar: 1, desculpa: 1, verdades: 1, brigar: 1, beijar: 1 }, SO_UM = { fogao: 1, churrasqueira: 1, cavalete: 1, violao: 1, fliperama: 1 }, PRIV = { privada: 1, chuveiro: 1, banheira: 1 }, CAMAS = ["camacasal", "camasolteiro"], SENTAR = ["cadeira", "poltrona", "sofa", "banco", "pufe"];
const MAO = new Set(["desenha", "piano", "le"]);
const TAREFA = new Set(["cozinha", "corta", "pinta", "conserta", "espia", "fliper", "aquece", "ouvemusica"]); // de pé, com a mão ocupada, dá pra conversar sem largar
const ASSUNTOS = ["sol", "prato", "tv", "livro", "nota", "flor", "estrela", "nuvem", "laranja", "blocos", "balanco", "carta"];
const CARTAS = ["Uma carta da vó, com cheirinho de café", "Um cartão-postal da praia", "Só propaganda de pizza", "Um convite pra festa junina da rua", "Uma receita de bolo recortada do jornal", "Nada hoje. A caixa está vazia"];
export const diaDaSemana = min => ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"][Math.floor(min / 1440) % 7];

export class Vida {
  static nova(familia, casais = []){
    const e = { v: 1, min: 8 * 60 + 5, vel: 1, auto: true, comida: null, n: 1, p: {}, rel: {}, fam: familia.map(f => f.id), fic: {} };
    for (const f of familia){ const c = f.comeca || {}; e.p[f.id] = { x: c.x, z: c.z, ry: c.ry || 0, nec: Object.assign({ fome: 60, energia: 88, banheiro: 62, higiene: 60, diversao: 55, social: 58 }, c.nec), fila: [], sent: [], cmd: -999, ult: {}, roupa: 0 }; }
    familia.forEach((a, i) => familia.slice(i + 1).forEach(b => { const casal = casais.some(c => c.includes(a.id) && c.includes(b.id)); e.rel[par(a.id, b.id)] = { am: casal ? 74 : 70, ro: casal ? 78 : 0, casal, mag: 0, con: 1 }; if (casal) e.rel[par(a.id, b.id)].laco = "casados"; }));
    return e;
  }
  // o.rua = liga a vizinhança (rua.js). Sem ela, é só a família e a casa
  constructor(familia, mapa, estado, sorte = Math.random, o = {}){
    this.mapa = mapa; this.sorte = sorte; this.e = estado; this.postos = new Map(); this.avisos = []; this.pares = []; this.balancos = new Map(); this.acesos = new Set(); this.indexa();
    this.base = new Map([...VIZINHOS, ...LU.PESSOAL, ...AP.SERVICO, ...familia].map(f => [f.id, f])); this.gente = []; this.de = new Map(); this.versao = 0; this.sinais = []; this.rua = null; this._par = new Map(); this.tr = 0;
    if (!estado.fam) estado.fam = familia.map(f => f.id); if (!estado.fic) estado.fic = {}; this.pede = null; desfaz(estado); this.gasto = P.gasto || 0; for (const id of estado.fam) if (estado.p[id] && this.ficha(id) && !estado.p[id].fora) this.poeGente(id); if (o.rua) this.rua = new Rua(this); this.acomoda();
  }
  // ---- quem está aqui: a família (nosso = dá pra comandar) e quem veio de fora. mora = é desta casa (tem cama, cozinha, toma banho)
  ficha(id){ return this.e.fic[id] || this.base.get(id) || null; }
  nome(id){ const f = this.ficha(id); return f ? f.nome : "Alguém"; }
  nossos(){ return this.gente.filter(p => p.nosso); }
  // quem está no trabalho ou na escola não tem corpo em cena, mas tem retrato, necessidades e hora de voltar
  quem(id){ const p = this.de.get(id), s = this.e.p[id]; if (p || !s || !this.e.fam.includes(id)) return p || null; const f = this.ficha(id); return { id, f, nome: f.nome, idade: f.idade, s, nec: s.nec, nosso: true, longe: true, acao: null, par: null, dormindo: false, x: s.x, z: s.z, y: 0 }; }
  daqui(){ return this.e.onde ? this.nossos() : this.e.fam.filter(id => { const p = this.de.get(id); return p ? p.nosso : this.e.p[id] && this.e.p[id].fora; }).map(id => this.quem(id)); }
  onde(id){ return TR.ondeEsta(this, id); }
  poeGente(id){ let i = 0; while (this.gente.some(g => g.i === i)) i++; const p = this.cria(this.ficha(id), i); this.gente.push(p); this.de.set(id, p); this.versao++; return p; }
  tiraGente(id, guarda){ // foi embora (guarda = só saiu de cena, mas continua na família): ninguém mais espera, olha ou segue quem não está
    const p = this.de.get(id); if (!p) return; this.largaTudo(p); for (const q of this.gente) if (q !== p){ if (q.acao && q.acao.com === id) this.larga(q); q.s.fila = q.s.fila.filter(a => a.com !== id); if (q.olha === id) q.olha = null; if (q.com === id){ q.com = null; q.fala = q.ouve = 0; } }
    this.gente.splice(this.gente.indexOf(p), 1); this.de.delete(id); if (!guarda) delete this.e.p[id]; this.versao++;
  }
  cria(f, i){
    const s = this.e.p[f.id], nosso = this.e.fam.includes(f.id), p = { i, f, id: f.id, nome: f.nome, idade: f.idade, tracos: f.tracos, nosso, mora: nosso && (!this.e.onde || !!naViagem(this)), esc: 1, some: 0, para: 0, cama: null, s, nec: s.nec, x: s.x, z: s.z, ry: s.ry, y: 0, vel: 0, cam: null, acao: null, passos: null, k: 0, vaga: null, saida: null, usa: null, res: [], desliza: null, par: null, folga: 1 + i * 1.3, pausa: 0, falhou: {}, tranca: 0, pose: "pe", gesto: null, item: null, olha: null, balao: null, fala: 0, faz: {}, colo: null };
    if (s.vaga){ const o = this.posto(s.vaga[0], s.vaga[1]); if (o){ p.vaga = o; p.x = o.x; p.z = o.z; p.ry = o.ry; p.pose = o.pose; } } p.y = p.vaga ? p.vaga.y : chao(p.x, p.z); return p;
  }
  salva(){ for (const p of this.gente){ const s = p.s; s.x = +p.x.toFixed(2); s.z = +p.z.toFixed(2); s.ry = +p.ry.toFixed(2); s.vaga = p.vaga ? [p.vaga.m, p.vaga.v] : null; } return JSON.stringify(this.e); }

  // ---- a casa de agora
  indexa(){
    this.moveis = P.moveis; this.mv = new Map(P.moveis.map(m => [m.id, m])); this.postos.clear(); this._as = null; this._bom = null; this._rm = null; this.porTipo = new Map();
    for (const m of P.moveis){ const u = usoDe(m), l = this.porTipo.get(u); l ? l.push(m) : this.porTipo.set(u, [m]); } this.reparte();
  }
  // porTipo = tudo que existe na casa; porUso = só o que dá pra usar agora. O que quebrou, queimou ou está pegando fogo vai pras listas "quebrado", "queimado" e "fogo"
  reparte(){
    this.porUso = new Map(); for (const m of this.moveis) for (const u of AP.usos(this, m)){ const l = this.porUso.get(u); l ? l.push(m) : this.porUso.set(u, [m]); } this._as = null; for (const o of this.postos.values()) if (o) o.tv = undefined;
    if (this.gente && !this.longe && this.gente.some(p => p.cama && AP.em(this, p.cama[0]))) this.arrumaCamas();
  }
  tem(uso){ return this.porUso.has(uso); }
  moveisDe(tipos){ const r = []; for (const t of tipos) for (const m of this.porUso.get(t) || []) r.push(m); return r; }
  serveDe(id, tipos){ const m = this.mv.get(id); return !!m && tipos.includes(AP.uso(this, m)); }
  todosDe(tipos){ const r = []; for (const t of tipos) for (const m of this.porTipo.get(t) || []) r.push(m); return r; }
  noMovel(uso, x, z){ for (const m of this.porTipo.get(uso) || []){ const [a, b] = paraLocal(m, x, z), [w, d] = medida(m); if (CAT[m.t].redonda ? Math.hypot(a, b) < w / 2 : Math.abs(a) < w / 2 && Math.abs(b) < d / 2) return m.id; } return null; }
  // chamar depois de P e do mapa refeitos: cada um continua o que fazia se deu; se o móvel saiu do lugar, levanta e pensa em outra coisa
  casaMudou(){ for (const p of this.gente) p.esc_ = null; this._foco = undefined; this._tampa = null;
    if (P.gasto != null && !this.e.onde) this.gasto = P.gasto; // casa de vizinho não tem conta
    const antes = this.gente.map(p => [p.vaga, p.usa ? this.postos.get(p.usa) : null]); this.indexa(); for (const o of [...this.pares]) this.fimPar(o, "saiu");
    const igual = (a, b) => !!a && !!b && a.pose === b.pose && Math.hypot(a.x - b.x, a.z - b.z) < .02 && Math.abs(difAng(a.ry, b.ry)) < .03;
    this.gente.forEach((p, i) => {
      const [v, u] = antes[i]; p.naFila = null; p.s.fila = p.s.fila.filter(a => a === p.acao || !a.m || this.mv.has(a.m)); if (v){ const n = this.posto(v.m, v.v); if (igual(v, n)) p.vaga = n; else { this.larga(p); this.emPe(p); } }
      if (p.acao && p.passos){ const s = p.passos[p.k]; if (p.passos.some((q, j) => j >= p.k && q.m && !this.posto(q.m, q.v)) || (u && s && s.k === "faz" && !igual(u, this.posto(u.m, u.v)))) this.larga(p); else if (s && (s.k === "ir" || s.k === "irx")){ s.ini = 0; p.cam = null; } } else p.cam = null;
    }); this.acomoda();
  }
  // o pedaço do terreno em que dá pra viver: dos que se liga a pé, o que tem mais do que a família precisa (empate: o maior)
  pedacoBom(){
    const n = new Map(); for (const [us, k] of [[["geladeira"], 3], [["privada"], 3], [CAMAS, 3], [["chuveiro", "banheira"], 2], [["fogao"], 2], [["sofa", "poltrona"], 1], [["piabanheiro"], 1]]){ const rs = new Set(); for (const m of this.todosDe(us)) CAT[m.t].vagas.forEach((_, v) => { const o = this.posto(m.id, v); if (o) for (const r of o.regs) rs.add(r); }); for (const r of rs) n.set(r, (n.get(r) || 0) + k); }
    let b = 0, m = -1; this.mapa.tam.forEach((t, r) => { const s = r ? (n.get(r) || 0) * 1e5 + t : -1; if (s > m){ m = s; b = r; } }); return b;
  }
  // ninguém dentro de parede nem de móvel, nem preso num canto sem saída; cama pra quem tem, comida num lugar que existe
  acomoda(){
    const bom = this.bom(); for (const p of this.gente){ if (p.desliza && !p.vaga && !this.mapa.livre(p.desliza.x1, p.desliza.z1)) p.desliza = null; const fora = bom && !(p.s.pl && p.s.pl.k !== "visita") && this.regiaoDe(p) !== bom; if (fora && (p.vaga || p.desliza)){ this.larga(p); this.emPe(p); } if (!p.vaga && !p.desliza && (fora || !this.mapa.livre(p.x, p.z))){ const k = this.mapa.perto(p.x, p.z, 110, bom); if (k >= 0){ p.x = this.mapa.cx(k % this.mapa.w); p.z = this.mapa.cz(k / this.mapa.w | 0); p.mudou = 1; p.cam = null; } } p.y = p.vaga ? p.vaga.y : chao(p.x, p.z); }
    this.arrumaCamas(); const c = this.e.comida; if (c && !this.mv.has(c.m)){ c.m = this.ondeServe(null); if (!c.m) this.e.comida = null; }
  }
  emPe(p){ p.vaga = null; p.desliza = null; p.pose = "pe"; p.gesto = null; p.dormindo = false; p.mudou = 1; }
  // ---- ir pra casa dos outros e voltar: quem pede é this.pede; entre uma coisa e outra, quem desenha troca a planta e chama casaMudou()
  parte(){ const q = this.pede; this.pede = null; parte(this.rua, q); }
  pousa(){ pousa(this.rua); }
  chaoDe(p){ return chao(p.x, p.z); }
  // o móvel foi pra mão de quem está construindo: quem usava sai na hora
  solta(ids){
    const m = k => k && ids.includes(k.slice(0, k.lastIndexOf(":"))); for (const p of this.gente){ const nele = p.vaga && ids.includes(p.vaga.m); if (!nele && !m(p.usa) && !(p.passos && p.passos.some((s, j) => j >= p.k && s.m && ids.includes(s.m)))) continue; this.larga(p); if (nele) this.emPe(p); }
  }
  // a cama de cada um: a que o jogador escolheu, senão a de sempre, senão a que combina (casal junto, criança na de solteiro)
  arrumaCamas(){
    const tomadas = new Set(), vale = c => { const o = c && this.posto(c[0], c[1]); return o && CAMAS.includes(o.t) && !tomadas.has(o.k) && !AP.em(this, o.m) ? o : null; }, toma = (p, o) => { p.cama = [o.m, o.v]; tomadas.add(o.k); };
    const G = this.gente.filter(p => p.mora && !ehBebe(p)); for (const p of this.gente) p.cama = null; for (const q of [p => p.s.cama, p => p.f.cama]) for (const p of G) if (!p.cama){ const o = vale(q(p)); if (o) toma(p, o); }
    for (const p of G) if (!p.cama){ let r = null, md = 1e9; for (const mv of this.moveisDe(CAMAS)) CAT[mv.t].vagas.forEach((_, v) => { const o = vale([mv.id, v]); if (!o) return; const casal = o.t === "camacasal", outro = this.gente.find(q => q !== p && q.cama && q.cama[0] === mv.id), par = outro && this.rel(p, outro).casal, s = (pequeno(p) ? casal ? 6 : 0 : casal ? 0 : 3) + (outro ? par ? -8 : 9 : 0) + v * .1; if (s < md){ md = s; r = o; } }); if (r) toma(p, r); }
  }

  // ---- relógio
  hora(){ return this.e.min / 60 % 24; }
  dia(){ const h = this.hora(); return h >= 6 && h < 18.4; }
  escuro(){ const h = this.hora(); return h < 6.1 || h >= 17.6; }
  get saldo(){ return TR.saldo(this); }
  // todo mundo no trabalho ou na escola: a casa fica vazia e o tempo voa até alguém chegar
  vazia(){ return !this.e.onde && !!this.e.din && !this.gente.some(p => p.nosso); }
  todosDormem(){ if (this.e.onde && !naViagem(this) || this.e.fogo || this.e.roubo) return false; let n = 0; for (const p of this.gente){ if (p.nosso && ehBebe(p)){ if (BB.chama(this, p)) return false; } else if (p.nosso){ if (!p.dormindo) return false; n++; } else if (p.s.pl && p.s.pl.k !== "passa" && !p.dormindo) return false; } return n > 0 || this.vazia(); }
  fator(){ const f = VELS[this.e.vel] || 0; return f && this.todosDormem() ? Math.max(f, NOITE) : f; }
  passo(dt){ if (this.longe){ AP.confere(this); return this.longe.anda(dt); } if (this.travado) return 0; if (this.e.pula) AD.adianta(this, PASSO); let r = dt * this.fator(); const tudo = r; while (r > 1e-6){ const h = Math.min(r, PASSO); this.tique(h); r -= h; } return tudo; }
  tique(h){
    this.e.min += h; if (this.e.comida && (this.e.comida.n <= 0 || this.e.min > this.e.comida.ate)) this.e.comida = null;
    if (this.rua) this.rua.tique(h); AP.tique(this, h); ID.tique(this, h); SN.tique(this, h); MM.tique(this); if ((this._casa = (this._casa || 0) + h) >= 1){ this._casa = 0; CO.tique(this); EC.tique(this, LU.passeios); NG.tique(this); CA.tique(this); CL.tique(this); GR.tique(this); RO.tique(this); BI.tique(this); CR.tique(this); PI.tique(this); LI.tique(this); DS.tique(this); BB.tique(this); JV.tique(this); FM.tique(this); HI.tique(this); FE.tique(this); CS.tique(this); if (!this.e.onde) FR.tique(this); }
    for (const p of this.gente){ this.gasta(p, h); if (p.esc_) this.sobeEscada(p, h); else this.vive(p, h); if (!p.colo && !p.esc_) p.y = perseguir(p.y, p.vaga ? p.vaga.y : chao(p.x, p.z), 9, h); p.sobe = perseguir(p.sobe || 0, p.gesto === "fliper" && p.idade === "crianca" && !p.desliza ? .3 : 0, 9, h); if (p.fala > 0) p.fala -= h; if (p.balao && (p.balao.ate -= h) < 0) p.balao = null; }
    for (const o of [...this.pares]) this.parAnda(o, h); this.conversinha(h); if ((this.tr += h) >= 1){ this.esfria(this.tr); this.tr = 0; }
    this.balanca(h); BI.passo(this, h);
  }
  balanca(h){
    for (const m of this.moveisDe(["balanco", "gangorra"])){ const G = usoDe(m) === "gangorra"; let b = this.balancos.get(m.id); if (!b) this.balancos.set(m.id, b = { a: 0, t: 0 }); const on = G ? this.gente.filter(p => p.vaga && p.vaga.m === m.id && !p.desliza).length > 1 : this.gente.some(p => p.vaga && p.vaga.m === m.id && !p.desliza); b.t += h; b.a = perseguir(b.a, on ? G ? .24 : .46 : 0, on ? .5 : 1.1, h); }
  }
  // laço que ninguém cuida vai esfriando: dentro de casa mais rápido (todo mundo se vê todo dia), com vizinho devagar. Entre vizinhos quem mexe é a rua
  esfria(m){
    const F = this.e.fam; for (const k in this.e.rel){ const i = k.indexOf("|"), a = F.includes(k.slice(0, i)), b = F.includes(k.slice(i + 1)); if (!a && !b) continue; const R = this.e.rel[k], c = a && b ? 1 : .28; if (R.am > 35) R.am -= m * c * (R.am > 80 ? .013 : .006); else if (R.am < -12) R.am += m * .003;
      if (R.casal ? R.ro > (a && b ? 25 : 6) : R.ro > 0) R.ro = Math.max(0, R.ro - m * (a && b ? R.ro > 80 ? .013 : .006 : R.casal ? .0055 : .0025)); }
  }
  angulo(id){ const m = this.mv.get(id); if (m && m.t === "rodagigante") return FR.fase(this); const b = this.balancos.get(id); return b ? b.a * Math.sin(b.t * 2.45) : 0; }

  // ---- lugares
  posto(m, v = 0){
    const k = m + ":" + v; let r = this.postos.get(k); if (r !== undefined) return r; const mv = this.mv.get(m), c = mv && CAT[mv.t], g = c && c.vagas[v]; if (!g) return null;
    const t = usoDe(mv); let x, z, ry = mv.ry + (g.ry || 0); if (g.naFrente){ const b = this.beirada(mv); if (!b){ this.postos.set(k, null); return null; } [x, z, ry] = b; } else [x, z] = paraMundo(mv, g.x, g.z);
    const L0 = lugar(mv.x, mv.z), ondes = l => { const D = l.map(([a, b]) => paraMundo(mv, a, b)); return c.fora ? D.filter(d => lugar(d[0], d[1]) === L0) : D; }, quais = l => new Set(l.filter(d => this.mapa.livre(d[0], d[1])).map(d => this.mapa.regiao(d[0], d[1]))); let de = ondes(g.de || []), regs = quais(g.de ? de : [[x, z]]);
    if (g.deita && !regs.size && c.vagas.length > 1){ de = ondes(c.vagas.flatMap(q => q.de || [])); regs = quais(de); } // cama de casal no canto: quem dorme do lado da parede entra pelo outro
    r = { k, m, v, mv, t, g, x, z, ry, y: nivel(mv.x, mv.z), h: g.h || 0, fofo: !!g.fofo, de, regs, dentro: !!g.de, assento: !!g.senta && !["privada", "balanco", "piano", "gangorra", "escorregador", "rodagigante"].includes(t), pose: g.banheira ? "banheira" : g.nada ? "nada" : g.pe ? "naagua" : g.pula ? "pula" : t === "balanco" ? "balanco" : g.senta ? "senta" : g.deita ? "deita" : g.chao ? "chao" : "pe", lugar: lugar(mv.x, mv.z), mesa: null, pc: null };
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
  creche(ate){ BB.creche(this, ate); }
  regiaoDe(p){ const o = p.vaga; if (o && o.dentro && o.regs.size) return o.regs.has(this.bom()) ? this.bom() : o.regs.values().next().value; return this.mapa.regiao(p.x, p.z); }
  bom(){ return this._bom == null ? (this._bom = this.pedacoBom()) : this._bom; }
  alcanca(p, mv){ const R = this.regiaoDe(p), n = CAT[mv.t].vagas.length; for (let v = 0; v < n; v++){ const o = this.posto(mv.id, v); if (o && o.regs.has(R)) return true; } return !n; }
  ocupada(o, p){ return this.gente.some(q => q !== p && (q.res.includes(o.k) || q.usa === o.k || (q.vaga && q.vaga.k === o.k) || (CAT[o.mv.t].umaVaga && q.usa && q.usa.startsWith(o.m + ":")))); }
  vagaServe(p, m, v){ const o = this.posto(m, v); return !!o && !this.ocupada(o, p); }
  // a vaga livre mais perto entre esses tipos de móvel, só onde dá pra chegar a pé.
  // so = este móvel · perto = perto deste móvel (e não da pessoa) · raio = até onde · serve(posto) = confere · espera = se tudo estiver ocupado, devolve assim mesmo (vai pra fila)
  vagaLivre(p, tipos, o = {}){
    let r = null, md = 1e9, fila = null, mf = 1e9; const R = p ? this.regiaoDe(p) : 0, a = o.perto || p, la = a ? lugar(a.x, a.z) : 0, so = o.so && this.mv.get(o.so); if (o.so && (!so || AP.em(this, o.so))) return null;
    for (const mv of so ? [so] : this.moveisDe(tipos)){ const gosto = so ? 0 : tipos.indexOf(usoDe(mv)) * .7, n = CAT[mv.t].vagas.length;
      for (let v = 0; v < n; v++){ const q = this.posto(mv.id, v); if (!q || !q.regs.size || (p && !q.regs.has(R)) || (o.serve && !o.serve(q))) continue; const l = a ? longe(a.x, a.z, q.x, q.z) : 0; if (o.raio && l > o.raio) continue; const d = a ? l + (la === q.lugar ? 0 : 3) + gosto + (o.perto && p ? longe(p.x, p.z, q.x, q.z) * .15 : 0) : v;
        if (this.ocupada(q, p)){ if (o.espera && d < mf){ mf = d; fila = { m: mv.id, v, d: d + 6 }; } continue; } if (d < md){ md = d; r = { m: mv.id, v, d }; } } } return r || fila;
  }
  // ---- banheiro: um por vez quando a porta fecha; quem espera fica do lado de fora
  ehBanheiro(l){ return l >= 0 && !!P.comodos[l] && P.comodos[l].tipo === "banheiro"; }
  trancado(p, o){ if (!this.ehBanheiro(o.lugar)) return this.gente.some(q => q !== p && AS.aSos(q) && q.tranca === o.lugar + 2); return this.gente.some(q => q !== p && (q.tranca === o.lugar + 2 || (PRIV[o.t] && lugar(q.x, q.z) === o.lugar))); }
  portaDe(l, p){ let r = null, md = 1e9; for (const d of P.portas){ if (d.a === d.b || (d.a !== l && d.b !== l)) continue; const s = d.a === l ? 1 : -1, k = Math.hypot(d.x - p.x, d.z - p.z); if (k < md){ md = k; r = { x: d.x, z: d.z, nx: d.nx * s, nz: d.nz * s, fora: s > 0 ? d.b : d.a }; } } return r; }
  lugarNaFila(p, o){
    if (!this.ehBanheiro(o.lugar)){ if (lugar(p.x, p.z) === o.lugar && Math.hypot(p.x - o.x, p.z - o.z) < 3) return null; const c = this.roda(o.x, o.z, 1.3, p); return c && [...c, Math.atan2(o.x - c[0], o.z - c[1])]; }
    const d = this.portaDe(o.lugar, p); if (!d) return null; for (const s of [1, -1]){ const k = .57 + .42 * (p.i % 4), x = d.x + d.nx * .62 + d.nz * s * k, z = d.z + d.nz * .62 + d.nx * s * k; if (this.mapa.livre(x, z) && lugar(x, z) === d.fora) return [x, z, Math.atan2(d.x - x, d.z - z)]; }
    const c = this.clareira(d.x + d.nx * 1.1, d.z + d.nz * 1.1, .2, d.fora); return c && [...c, Math.atan2(d.x - c[0], d.z - c[1])];
  }
  saida(p){ const d = this.portaDe(lugar(p.x, p.z), p); if (!d) return null; const s = (p.i % 4 - 1) * .5, c = this.clareira(d.x + d.nx * 1.9 + d.nz * s, d.z + d.nz * 1.9 + d.nx * s, .2, d.fora); return c && this.rota(p, ...c); }
  trancados(){ const r = new Set(); for (const p of this.gente){ const l = p.tranca - 2; if (l >= 0 && lugar(p.x, p.z) === l && P.portas.every(d => (d.a !== l && d.b !== l) || Math.abs((p.x - d.x) * d.nx + (p.z - d.z) * d.nz) > .3 || Math.hypot(p.x - d.x, p.z - d.z) > 1)) r.add(l); } return r; }
  limpo(x, z, r){ if (!this.mapa.livre(x, z)) return false; for (const q of r > .3 ? [r, r * .5] : [r]) for (let i = 0; i < 8; i++) if (!this.mapa.livre(x + Math.sin(i * .785) * q, z + Math.cos(i * .785) * q)) return false; return true; }
  clareira(x, z, r, onde, serve){ let m = null, md = 1e9; for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++){ const a = x + i * .2, b = z + j * .2, d = Math.hypot(i, j); if (d < md && (onde == null || lugar(a, b) === onde) && (!serve || serve(a, b)) && this.limpo(a, b, r)){ md = d; m = [a, b]; } } return m; }
  // alguém em pé e parado ali (fora p e q): ninguém para dentro de ninguém
  ocupado(x, z, r, p, q){ return this.gente.some(g => g !== p && g !== q && !g.vaga && !g.some && !g.esc_ && !g.colo && !(g.cam && g.cam.length) && Math.abs(g.x - x) < r && Math.hypot(g.x - x, g.z - z) < r) || this.pares.some(o => o.c && o.a !== p && o.a !== q && o.b !== p && o.b !== q && [o.g, -o.g].some(l => Math.hypot(o.c[0] + o.d[0] * l - x, o.c[1] + o.d[1] * l - z) < r)); }
  // quem dança, briga ou casa procura um canto com mais chão livre, longe de quem está sentado ou parado ali
  espaco(o, pe, r, onde){
    const folga = JUNTOS[o.tipo].folga; if (!folga) return null; const R = this.regiaoDe(o.a), fora = this.gente.filter(q => q !== o.a && q !== o.b && !(q.cam && q.cam.length));
    for (const k of [1, .5]){ const m = r + folga * k, c = this.clareira(...pe, m, onde, (x, z) => this.mapa.regiao(x, z) === R && fora.every(q => Math.hypot(q.x - x, q.z - z) > m + .24)); if (c) return c; } return null;
  }
  roda(x, z, r, p, frente){ // ponto livre em volta de alguém, de preferência na frente dele e perto de quem chega
    let m = null, md = 1e9; const l = lugar(x, z); for (let i = 0; i < 20; i++){ const a = i * Math.PI / 10, X = x + Math.sin(a) * r, Z = z + Math.cos(a) * r; if (!this.mapa.livre(X, Z) || lugar(X, Z) !== l) continue; const d = Math.hypot(X - p.x, Z - p.z) + (frente == null ? 0 : Math.abs(difAng(frente, a)) * 1.6) + (this.ocupado(X, Z, .5, p) ? 4 : 0); if (d < md){ md = d; m = [X, Z]; } } return m;
  }
  // ---- quem olha pra onde
  assentos(){ if (!this._as){ this._as = []; for (const mv of this.moveis) if (!AP.em(this, mv.id)) CAT[mv.t].vagas.forEach((g, v) => { if (!g.senta) return; const o = this.posto(mv.id, v); if (o && o.assento) this._as.push(o); }); } return this._as; }
  tvDe(o){ // a tevê que dá pra ver desse assento
    if (o.tv !== undefined) return o.tv; let r = null, md = 1e9; for (const t of this.porUso.get("tv") || []){ if (lugar(t.x, t.z) !== o.lugar) continue; const dx = t.x - o.x, dz = t.z - o.z, d = Math.hypot(dx, dz); if (d < .9 || d > 6.8 || Math.abs(difAng(o.ry, Math.atan2(dx, dz))) > 1.15 || Math.abs(difAng(t.ry, Math.atan2(-dx, -dz))) > 1.25) continue; if (d < md){ md = d; r = t.id; } } return o.tv = r;
  }
  temTv(mv){ return CAT[mv.t].vagas.some((_, v) => { const o = this.posto(mv.id, v); return !!o && o.assento && !!this.tvDe(o); }); }
  lugarDeTv(p, movel, fofo){
    const mv = movel && this.mv.get(movel), T = mv && usoDe(mv) === "tv" ? mv : null, S = ["sofa", "poltrona", "pufe", "cadeira", "banco", "cadeirapc"], serve = o => { const t = this.tvDe(o); return !!t && (!T || t === T.id); };
    const l = (mv && !T && this.vagaLivre(p, S, { so: mv.id, serve })) || (fofo && this.vagaLivre(p, ["sofa", "poltrona", "pufe"], { serve })) || this.vagaLivre(p, S, { serve }); if (l) return { m: l.m, v: l.v, d: l.d, tv: this.tvDe(this.posto(l.m, l.v)) };
    const R = this.regiaoDe(p); for (const t of T ? [T] : this.porUso.get("tv") || []) for (const [a, b] of [[0, 1.9], [.7, 1.9], [-.7, 1.9], [0, 1.4], [0, 2.6]]){ const [x, z] = paraMundo(t, a, b); if (this.mapa.livre(x, z) && lugar(x, z) === lugar(t.x, t.z) && this.mapa.regiao(x, z) === R && !this.gente.some(q => q !== p && Math.hypot(q.x - x, q.z - z) < .6)) return { x, z, olha: [t.x, t.z], tv: t.id, d: Math.hypot(x - p.x, z - p.z) + 4 }; } return null;
  }
  lugarDePc(p, movel){ const mv = movel && this.mv.get(movel), pc = mv && usoDe(mv) === "mesapc" ? mv.id : null; return this.vagaLivre(p, ["cadeirapc", "cadeira", "poltrona", "pufe"], { so: mv && !pc ? mv.id : null, serve: o => !!o.pc && !AP.em(this, o.pc) && (!pc || o.pc === pc) }); }
  falhaPc(m){ if (m && usoDe(m) !== "mesapc") return "Falta um computador na frente"; if (this.tem("quebrado") && !this.tem("mesapc")) return "O computador está quebrado"; return this.assentos().some(o => o.pc && (!m || o.pc === m.id)) ? "O computador está ocupado" : "Falta uma cadeira na frente"; }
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
    const M = this.comidaEm(), l = this.lugarDeComer(p, movel); if (!l) return null; const o = l.pe ? null : this.posto(l.m, l.v), doce = this.e.comida.bolo, come = doce ? faz(o ? "" : "pe", "come", 11, { fome: 32, diversao: 11 }, { item: "fatia", soc: 1 }) : faz(o ? "" : "pe", "come", 20, { fome: this.e.comida.torrada ? 46 : 66, diversao: this.e.comida.torrada ? -4 : 6 }, { item: o && o.mesa ? "prato+garfo" : "prato", soc: 1 }), serve = { k: "ev", ev: "serve" };
    if (o && o.mesa === M.id) return [{ k: "ir", m: l.m, v: l.v }, serve, come]; const g = this.beira(p, M); return g && [g, faz("pe", "pega", 2), serve, ...(o ? [{ k: "ir", m: l.m, v: l.v, item: doce ? "fatia" : "prato" }] : []), come];
  }
  // sentar à mesa (ou na escrivaninha) pra desenhar e fazer lição
  mesaPraUsar(p, mv){ const u = mv && usoDe(mv), so = u === "mesa" || u === "mesapc" ? mv.id : null, S = ["cadeira", "cadeirapc", "banco", "poltrona", "pufe"]; return this.vagaLivre(p, S, { serve: o => so ? o.mesa === so || o.pc === so : !!o.mesa }) || (so ? null : this.vagaLivre(p, S, { serve: o => !!o.pc })); }
  // pontos soltos do quintal, um longe do outro, pra correr
  voltas(p, n){
    const R = this.regiaoDe(p), r = []; let u = [p.x, p.z]; const t = lugar(p.x, p.z) < 0 ? u : this.rua && this.rua.entrada(0) || u; for (let i = 0; i < 90 && r.length < n; i++){ const a = this.sorte() * TAU, d = 1.8 + this.sorte() * 3.2, x = t[0] + Math.sin(a) * d, z = t[1] + Math.cos(a) * d; if (z > PORTAO.z - .45 || lugar(x, z) >= 0 || !this.limpo(x, z, .3) || this.mapa.regiao(x, z) !== R || Math.hypot(x - u[0], z - u[1]) < 1.8) continue; u = [+x.toFixed(2), +z.toFixed(2)]; r.push(u); } return r.length >= Math.min(n, 3) ? r : null;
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
  rota(p, x, z){ const E = p.esc_, [a, b] = E ? E.up ? E.s.topo : E.s.base : [p.x, p.z]; return this.mapa.caminho(a, b, x, z, this.gente.filter(q => q !== p && !(q.cam && q.cam.length)).map(q => [q.x, q.z])); }
  chegada(p, o){ // melhor lado pra entrar num móvel
    if (!o.dentro){ const cam = this.rota(p, o.x, o.z); return cam && { cam }; } let r = null, md = 1e9;
    for (const d of o.de){ if (!this.mapa.livre(d[0], d[1])) continue; const cam = this.rota(p, d[0], d[1]); if (!cam) continue; let l = 0, a = [p.x, p.z]; for (const c of cam){ l += Math.hypot(c[0] - a[0], c[1] - a[1]); a = c; } if (l < md){ md = l; r = { cam, de: d }; } } return r;
  }


  // ---- corpo e cabeça
  gasta(p, h){
    if (ehBebe(p)) return BB.gasta(this, p, h); const n = p.nec, d = p.dormindo; for (const N of NEC){ let q = N.hora / 60 * h; for (const t of p.tracos){ const k = TRACOS[t].queda; if (k && k[N.id]) q *= k[N.id]; } if (p.nosso){ q *= SN.segura(this, p.id, N.id); if (N.id === "energia") q *= SA.cansa(this, p); } if (d) q *= { fome: .45, banheiro: .34, higiene: .5 }[N.id] || 0; n[N.id] = clamp(n[N.id] + q, 0, 100); }
    const s = p.s.sent; for (let i = s.length; i--;) if (s[i].ate < this.e.min) s.splice(i, 1);
    if (n.energia <= .4 && !d && !p.par && !p.desliza && (!p.acao || p.acao.a !== "apagar" && p.acao.a !== "dormir")){ this.largaTudo(p); this.poe(p, { a: "apagar", auto: 1 }); this.avisa("zzz", p.nome + " não aguentou de sono e dormiu no chão", p); }
    if (n.banheiro <= .4 && !d && !p.tranca && (!p.acao || p.acao.a !== "vergonha")){ n.banheiro = 100; n.higiene = Math.max(0, n.higiene - 45); this.largaTudo(p); this.poe(p, { a: "vergonha", auto: 1 }); this.avisa("papel", p.nome + " não chegou a tempo no banheiro", p); }
  }
  sente(p, texto, v, dura){ const s = p.s.sent, i = s.findIndex(x => x.t === texto); if (i >= 0) s.splice(i, 1); s.push({ t: texto, v, ate: this.e.min + dura }); if (s.length > 6) s.shift(); }
  humor(p){ let s = 0, w = 0; for (const N of NEC){ const v = p.nec[N.id]; s += (v < 30 ? v * .45 : v) * N.peso; w += N.peso; } let m = 0; for (const x of p.s.sent) m += x.v; return clamp(s / w * .84 + clamp(m, -34, 17), 0, 100); }
  estado(p){ // uma palavra e o motivo
    const h = this.humor(p); let pior = null; for (const N of NEC) if (p.nec[N.id] < 28 && (!pior || p.nec[N.id] < p.nec[pior])) pior = N.id;
    if (ehBebe(p)) return { h, nome: BB.estado(this, p), por: BB.porque(this, p) }; const por = pior && { fome: "Com fome", energia: "Com sono", banheiro: "Quer ir ao banheiro", higiene: "Precisa de um banho", diversao: "No tédio", social: "Quer companhia" }[pior] || (GR.doente(this, p.id) ? "Com gripe" : pior); return { h, nome: h >= 80 ? "Radiante" : h >= 62 ? "Feliz" : h >= 45 ? "Bem" : h >= 28 ? "Pra baixo" : "Péssimo dia", por };
  }
  rel(p, q){ const k = par(p.id || p, q.id || q); return this.e.rel[k] || (this.e.rel[k] = novoLaco()); }
  laco(R){ return lacoDe(R); }
  conhece(p, q){ return p.nosso === q.nosso || !!this.rel(p, q).con; }
  parente(p, q){ const a = p.id || p, b = q.id || q, k = a + ">" + b; let r = this._par.get(k); if (r === undefined) this._par.set(k, r = parentesco(i => this.ficha(i), a, b)); return r; }
  podeAmar(p, q){ return p.idade === "adulto" && q.idade === "adulto" && !this.parente(p, q) && !viuCrescer(this.ficha(p.id), this.ficha(q.id)); }
  mesmaCasa(p, q){ return p.nosso && q.nosso || (!p.nosso && !q.nosso && !!this.rua && this.rua.casaDe(p.id) === this.rua.casaDe(q.id)); }
  parDe(id){ for (const k in this.e.rel){ if (!this.e.rel[k].casal) continue; const i = k.indexOf("|"), a = k.slice(0, i), b = k.slice(i + 1); if (a === id) return b; if (b === id) return a; } return null; }
  // quem tem outro par: devolve a frase, ou nada
  compromisso(p, q){ for (const x of [p, q]){ const id = this.parDe(x.id); if (id && id !== p.id && id !== q.id) return x.nome + { namoro: " namora ", noivos: ` está noiv${genero(x.f)} de `, casados: ` é casad${genero(x.f)} com ` }[lacoDe(this.rel(x.id, id))] + this.nome(id); } return ""; }
  // quanto p quer paquerar q por conta própria: quem tem compromisso, só o próprio par
  atracao(p, q, R){ if (R.casal) return .9; const n = this.parDe(q.id); if (this.parDe(p.id) || (n && !p.tracos.includes("paquerador")) || this.magoa(p, q) || R.am < -10) return 0; return clamp(.25 + quimica(p.f, q.f) * .9 + R.ro / 60, 0, 1.7) * (n ? .25 : 1) * (p.tracos.includes("timido") && R.ro < 15 ? .4 : 1); }
  // o quanto b está a fim de a agora: 0 = nada, 50 = bastante, 90 = de olho fechado
  clima(a, b){ const R = this.rel(a, b), o = this.parDe(b.id); let s = R.ro * .9 + R.am * .3 + quimica(a.f, b.f) * 26 + (this.humor(b) - 55) * .22 + (b.tracos.includes("paquerador") ? 12 : 0) + (b.tracos.includes("romantico") ? 5 : 0) - (this.magoa(a, b) ? 30 : 0); if (o && o !== a.id) s -= 30 + this.rel(b.id, o).ro * .6; return s; }
  podeBrigar(p, q, R){ return R.am <= -30 && !R.casal && p.f.fase !== "idoso" && q.f.fase !== "idoso" && !this.parente(p, q); }
  magoa(p, q){ return this.rel(p, q).mag > this.e.min; }
  avisa(ic, texto, p){ RS.nota(this, ic, texto); this.avisos.push({ ic, texto, p: p ? p.id : null }); if (this.avisos.length > 20) this.avisos.shift(); }
  pensa(p, ic, dura = 2.6){ p.balao = { ic, ate: dura }; }

  // ---- fila
  poe(p, a, frente){ a.n = this.e.n++; frente ? p.s.fila.splice(p.acao ? 1 : 0, 0, a) : p.s.fila.push(a); return a; }
  limpa(p){ p.acao = null; p.passos = null; p.k = 0; p.res = []; p.usa = null; p.cam = null; p.gesto = null; p.item = null; p.tranca = 0; p.naFila = null; p.dormindo = false; p.olha = null; p.faz = {}; p.corre = 0; }
  larga(p){ if (p.par) this.fimPar(p.par, "saiu", p); if (p.acao){ const i = p.s.fila.indexOf(p.acao); if (i >= 0) p.s.fila.splice(i, 1); } this.limpa(p); p.folga = .6; }
  largaTudo(p){ this.larga(p); p.s.fila.length = 0; }
  // longe = quem simula é o outro aparelho: aqui a ordem vai pra lá e o tempo só acompanha (espelho.js)
  assume(){ // o outro saiu: a partir de agora quem simula é este aparelho. Cada um recomeça a ação que estava fazendo
    if (!this.longe) return; this.longe = null; this.pares = []; for (const p of this.gente){ const s = p.s; if (!Array.isArray(s.fila)) s.fila = []; this.limpa(p); p.par = null; p.desliza = null; p.esc_ = null; p.res = []; p.falhou = {}; p.fala = p.ouve = 0; p.vel = 0; p.pausa = 0; p.balao = null; p.folga = .6 + p.i * .4; if (!p.vaga){ p.pose = "pe"; p.gesto = null; } } this.acomoda(); this.versao++;
  }
  aplicar(c){
    if (this.longe) return this.longe.manda(c); if (c.t === "adm") return AD.aplicar(this, c); if (CS.minhaOrdem(c.t)) return CS.aplicar(this, c); if (c.t === "nov") return RS.aplicar(this, c); if (FA.minha(c.t)) return FA.aplicar(this, c); if (CA.minha(c.t)) return CA.aplicar(this, c); if (c.t === "pagar") return CO.paga(this, this.de.get(c.p) || null);
    if (c.t === "vel"){ this.e.vel = clamp(c.v | 0, 0, 3); return true; } if (c.t === "bicho") return BI.aplicar(this, c); if (c.t === "carro") return CR.aplicar(this, c); if (c.t === "policia") return RO.aplicar(this, c); if (c.t === "clima") return CL.aplicar(this, c); if (c.t === "auto"){ this.e.auto = !!c.v; return true; } if (c.t === "apuros") return AP.calma(this, !c.v); if (c.t === "ritmo" || c.t === "jeito") return ID.aplicar(this, c); if (c.t === "morte" || c.t === "nomear" || c.t === "pedido") return c.t === "morte" ? FM.aplicar(this, c) : c.t === "nomear" ? BB.aplicar(this, c) : JV.aplicar(this, c); if (c.t === "sonho" || c.t === "presente") return SN.aplicar(this, c); if (c.t === "ficha" || c.t === "chega") return FI.aplicar(this, c);
    if (this.rua && ["porta", "convidar", "visitar", "voltar", "viajar"].includes(c.t)) return this.rua.aplicar(c); if (this.rua && ["emprego", "faltar", "dinheiro"].includes(c.t)) return TR.aplicar(this, c); if (c.t === "escola") return ES.aplicar(this, c); if (c.t === "neg") return NG.aplicar(this, c); if (c.t === "festa") return FE.aplicar(this, c); if (c.t === "historia") return HI.aplicar(this, c);
    const p = this.de.get(c.p); if (!p || !p.nosso) return false; if (ehBebe(p)){ if (c.t !== "cancelar") this.avisa("bebe", p.nome + " ainda é bebê: escolha alguém da casa e toque em " + (genero(p.f) === "a" ? "nela" : "nele"), p); return false; } if (p.s.pl && c.t !== "cancelar"){ if (p.s.pl.k === "trab"){ this.avisa("relogio", p.nome + (estuda(p) ? " está indo pra escola" : " está indo pro trabalho"), p); return false; } delete p.s.pl; p.esc = 1; p.cam = null; }
    if (c.t === "cancelar"){ if (p.acao && p.acao.n === c.n) this.larga(p); else p.s.fila = p.s.fila.filter(a => a.n !== c.n); p.s.cmd = this.e.min; return true; }
    if (c.t !== "fazer" && c.t !== "ir") return false; if (this.convida && CA.pergunta(this, c) && this.convida(c)) return true; p.s.cmd = this.e.min;
    if (p.acao && p.acao.auto) this.larga(p); p.s.fila = p.s.fila.filter(a => !a.auto || a === p.acao); if (p.s.fila.length >= FILA){ this.avisa("relogio", "A fila de " + p.nome + " já está cheia", p); return false; }
    // mandar andar pra outro canto troca o "ir" que ainda estava valendo
    if (c.t === "ir"){ if (p.acao && p.acao.a === "ir") this.larga(p); p.s.fila = p.s.fila.filter(a => a.a !== "ir"); this.poe(p, { a: "ir", x: +c.x.toFixed(2), z: +c.z.toFixed(2) }); } else {
      if (JV.nega(this, p, c)) return true; const q = c.a === "conversar" && this.de.get(c.com), s = p.acao && !p.acao.auto && p.passos && p.passos[p.k]; // mandaram conversar no meio de uma tarefa: quem está livre vem até aqui, e ninguém larga nada
      if (q && q.nosso && !q.dormindo && !q.par && (!q.acao || q.acao.auto) && !p.s.fila.some(a => a !== p.acao) && s && s.k === "faz" && !s.priv && (s.soc || TAREFA.has(s.gesto)) && s.min - (s.t || 0) > 5){ this.poe(q, { a: "conversar", com: p.id }); q.s.cmd = this.e.min; q.folga = 0; return true; }
      this.poe(p, Object.assign({ a: c.a, m: c.m, com: c.com }, c.ok ? { ok: 1 } : null, c.b ? { b: c.b } : null, AS.CANTOS[c.ond] ? { ond: c.ond, cam: c.cam ? 1 : 0 } : null));
    }
    p.folga = 0; return true;
  }
  // gente em volta de quem está casando, virada pra eles
  plateia(p, q, faz){
    const c = q && q.par && q.par.c || q && [q.x, q.z]; if (!c) return null; let r = null, md = 1e9; for (const R of [1.35, 1.7, 2.1]) for (let i = 0; i < 16; i++){ const a = i * Math.PI / 8, x = c[0] + Math.sin(a) * R, z = c[1] + Math.cos(a) * R; if (!this.mapa.livre(x, z) || this.gente.some(g => g !== p && (Math.hypot(g.x - x, g.z - z) < .55 || (g.passos && g.passos.some(s => s.k === "irx" && Math.hypot(s.x - x, s.z - z) < .55))))) continue; const d = Math.hypot(x - p.x, z - p.z) + R * 2; if (d < md){ md = d; r = [x, z]; } }
    return r && [{ k: "irx", x: r[0], z: r[1], olha: c }, faz("pe", "palmas", 16, { diversao: 12, social: 10 }, { olhaPar: q.id })];
  }
  nomeDe(a){ const A = ACOES[a.a] || JUNTOS[a.a]; return a.a === "ir" ? { nome: "Ir até ali", ic: "pes" } : { nome: a.b && A.frase ? A.frase.replace("%", (BI.ficha(this, a.b) || { nome: "bichinho" }).nome) : a.com && A.frase ? A.frase.replace("%", this.nome(a.com)) : A.rotulo && !JUNTOS[a.a] ? A.rotulo(this) : A.nome, ic: A.ic, ger: A.ger }; }
  opcoes(id, alvo){
    const p = this.de.get(id), r = []; if (!p) return r; if (alvo.bicho) return BI.opcoes(this, p, alvo.bicho); if (alvo.carro) return CR.opcoes(this, p);
    if (alvo.pessoa && alvo.pessoa !== id){
      const q = this.de.get(alvo.pessoa); if (!q || q.some || q.f.servico) return q && !q.some ? [...CA.opcoesCarro(this, p, q), ...RO.opcoes(this, p, q)] : r; if (ehBebe(q)) return BB.opcoes(this, p, q); const R = this.rel(p, q), longe = this.regiaoDe(p) !== this.regiaoDe(q);
      for (const a in JUNTOS){ const T = JUNTOS[a]; if (!this.cabe(a, p, q, R)) continue; const ro = !R.casal && T.minRo && R.ro < T.minRo; if (ro && R.ro < T.minRo - 25) continue; // o que ainda está muito longe de rolar nem aparece
        const mot = q.dormindo && !T.dorme ? q.nome + " está dormindo" : (T.trava && T.trava(this, p, q, R)) || (T.minAm && R.am < T.minAm ? "Ainda não têm intimidade pra isso" : ro ? "Ainda falta clima pra isso" : longe ? "Não dá pra chegar lá" : ""); r.push({ a, cat: T.aba || T.cat, nome: T.rotulo ? T.rotulo(this, p, q, R) : T.nome, ic: T.ic, com: q.id, pode: !mot, motivo: mot, certeza: T.certeza && T.certeza.replace("%", q.nome), sim: T.sim }); } return r;
    }
    const mv = alvo.movel && this.mv.get(alvo.movel); for (const a in ACOES){ const A = ACOES[a]; if (mv ? !AP.usos(this, mv).some(u => A.em.includes(u)) || (A.serve && !A.serve(this, mv)) : !A.em.includes("eu")) continue; if (TF.fora(this, a) || !serve(A, p) || (A.some && A.some(this, p))) continue;
      let k = !p.mora && !DE_VISITA.has(a) && !TF.livre(this) ? "Aqui " + p.nome + " é visita" : A.pode ? A.pode(this, p, mv) : true; if (k === true && mv && !(A.onde ? A.onde(this, p, mv) : this.alcanca(p, mv))) k = "Não dá pra chegar lá"; if (k === true) k = CL.impede(this, a, mv) || true; r.push({ a, nome: A.rotulo ? A.rotulo(this, mv) : A.nome, ic: A.ic, m: mv ? mv.id : undefined, pode: k === true, motivo: k === true ? "" : k }); } return r;
  }
  // essa ação existe entre esses dois?
  cabe(a, p, q, R = this.rel(p, q)){
    const T = JUNTOS[a]; if (ehBebe(p) || ehBebe(q) || !TF.comEquipe(a, p, q)) return false; if ((!T.novo && !this.conhece(p, q)) || (T.ad && (p.idade !== "adulto" || q.idade !== "adulto")) || (T.igual && p.idade !== q.idade) || (T.de && T.de !== p.idade) || (T.para && T.para !== q.idade && !(T.jovem && q.idade === "jovem")) || (T.crianca && p.idade !== "crianca" && q.idade !== "crianca") || (T.usa && !this.tem(T.usa))) return false;
    if (T.lar && (T.lar > 1 || menor(p) !== menor(q)) && !this.mesmaCasa(p, q) && !this.parente(p, q)) return false; if (T.amor && !this.podeAmar(p, q)) return false; return !(T.some && T.some(this, p, q, R)); // abraço e carinho em criança, só de quem é de casa
  }

  // ---- um passo na vida de cada um
  vive(p, h){
    p.vel = 0; if (p.some) return; if (ehBebe(p)) return BB.vive(this, p, h); if (p.desliza) return this.escorrega(p, h); if (p.pausa > 0){ p.pausa -= h; return; } if (p.par){ if (p.par.b === p && p.s.cmd > p.par.ini && p.s.fila.some(a => !a.auto && a !== p.acao)) this.corta(p.par); return; }
    if (!p.acao){ const a = p.s.fila[0]; if (!a) return this.ocioso(p, h); return this.comeca(p, a); }
    const s = p.passos[p.k]; if (!s) return this.termina(p);
    if (s.k === "ir") this.passoIr(p, s, h); else if (s.k === "irx") this.passoIrx(p, s, h); else if (s.k === "faz") this.passoFaz(p, s, h); else if (s.k === "ev"){ this.evento(p, s); if (p.acao) p.k++; } else if (s.k === "par"){ const q = this.de.get(s.com); if (!q || q.some) return this.falha(p, this.nome(s.com) + " já não está aqui"); const o = { tipo: s.tipo, a: p, b: q, fase: "chega", t: 0, espera: 0, rep: 0, ini: this.e.min }; p.par = o; p.item = s.item || null; this.pares.push(o); }
  }
  receita(p, a){
    if (a.a === "ir") return [{ k: "irx", x: a.x, z: a.z }]; const T = JUNTOS[a.a]; if (a.com && !this.de.has(a.com)) return this.nome(a.com) + " já não está aqui"; if (!T && TF.fora(this, a.a)) return "Isso é coisa pra fazer em casa"; if (!T && !p.mora && !DE_VISITA.has(a.a) && !TF.livre(this) && !(ACOES[a.a] || {}).fora) return "Aqui " + p.nome + " é visita";
    if (a.a === "brincarjunto"){ const c = this.vagaLivre(p, ["brinquedos"]), q = this.de.get(a.com); if (!c || q.dormindo) return null; return [...(a.conv ? [] : [{ k: "ev", ev: "chama", com: a.com }]), { k: "ir", m: c.m, v: c.v }, { k: "faz", pose: "", gesto: "brinca", min: 32, nec: { diversao: 30, social: 24 }, soc: 1, junto: a.com }]; }
    if (a.a === "pegapega"){ // quem chama foge, quem foi chamado vem atrás
      const q = this.de.get(a.com); if (q.dormindo) return null; const pts = a.conv ? a.pts : this.voltas(p, 6); if (!pts) return "Falta espaço no quintal pra correr"; return [...(a.conv ? [] : [{ k: "ev", ev: "chama", com: a.com, a: "pegapega", pts }]), ...pts.map(([x, z], i) => { const u = a.conv && i && i === pts.length - 1 && this.roda(x, z, .8, { x: pts[i - 1][0], z: pts[i - 1][1] }); return { k: "irx", x: u ? u[0] : x, z: u ? u[1] : z, corre: 1 }; }), { k: "faz", pose: "pe", gesto: a.conv ? "ri" : "viva", min: 6, nec: { diversao: 32, social: 24, energia: -7, higiene: -5 }, junto: a.com, olhaPar: a.com }];
    }
    if (T && T.passos) return T.passos(this, p, this.de.get(a.com), a); if (T) return [{ k: "par", tipo: a.a, com: a.com }]; const A = ACOES[a.a]; if (!A || !serve(A, p)) return null; const k = A.pode ? A.pode(this, p, a.com && A.em[0] === "bebe" ? this.de.get(a.com) : a.m && this.mv.get(a.m)) : true; if (k !== true) return k; return A.passos(this, p, { movel: a.m, acao: a }, a.com && this.de.get(a.com));
  }
  comeca(p, a){
    const l = this.receita(p, a); if (!l || typeof l === "string"){ p.acao = a; return this.falha(p, l || "ocupado"); }
    p.acao = a; p.passos = l; p.k = 0; p.espera = 0; p.res = []; for (const s of l) if (s.k === "ir"){ const o = this.posto(s.m, s.v); if (o && (o.dentro || o.pose === "chao" || SO_UM[o.t]) && !PRIV[o.t]) p.res.push(o.k); }
    if (a.auto){ const A = this.nomeDe(a); this.pensa(p, A.ic); }
  }
  termina(p){
    const a = p.acao, A = ACOES[a.a]; const i = p.s.fila.indexOf(a); if (i >= 0) p.s.fila.splice(i, 1); p.s.ult[a.a] = Math.round(this.e.min); if (A && A.sente) this.sente(p, ...A.sente); SN.fez(this, p.id, a.a); if (A && p.nosso){ SA.fez(this, p, a.a); DS.fez(this, p.id, a.a); } FE.fez(this, p, a.a, a.com); this.limpa(p); p.folga = 1.2 + this.sorte() * 4;
    if (A && A.depois){ this.poe(p, { a: A.depois, auto: a.auto }, true); p.folga = 0; }
  }
  falha(p, mot){
    const a = p.acao, nome = a && this.nomeDe(a); if (a){ const i = p.s.fila.indexOf(a); if (i >= 0) p.s.fila.splice(i, 1); p.falhou[a.a] = this.e.min; }
    if (a && !a.auto && mot !== "saiu") this.avisa(nome.ic, { ocupado: p.nome + " esperou, mas o lugar estava ocupado", caminho: p.nome + " não achou como chegar lá", dormindo: "Melhor não acordar ninguém agora", nao: "Não rolou agora" }[mot] || mot, p);
    if (a && a.auto) this.falhas = (this.falhas || 0) + 1; this.limpa(p); p.folga = 2; if (mot !== "saiu") this.pensa(p, "duvida", 2);
  }
  anda(p, h){
    const c = p.cam; if (p.esc_) return false; if (!c || !c.length) return true; if (c[0].length > 2) return this.entraEscada(p, h); let d = ANDAR * h * (p.corre || 1) * (p.idade === "crianca" ? 1.12 : ehBebe(p) ? BB.passo(p) : p.f.fase === "idoso" ? .8 : p.f.ap.barriga > .6 ? .82 : 1); const alvo = Math.atan2(c[0][0] - p.x, c[0][1] - p.z), dif = Math.abs(difAng(p.ry, alvo)); p.ry = girarPara(p.ry, alvo, 8.5, h); d *= dif > 1.2 ? .25 : dif > .6 ? .7 : 1;
    // dá passagem: se alguém vem de frente, o de trás na lista espera um tiquinho
    if (p.cede > 0){ p.cede -= h; } else for (const q of this.gente) if (q !== p && q.i < p.i && q.cam && q.cam.length && dist(p, q) < .62){ const a = Math.atan2(q.x - p.x, q.z - p.z); if (Math.abs(difAng(p.ry, a)) < .9){ p.cedeu = (p.cedeu || 0) + h; if (p.cedeu < 1.1) return false; p.cedeu = 0; p.cede = 2; } }
    if (!p.corre && this.gente.some(q => q !== p && q.i < p.i && q.vel > .02 && !q.vaga && !q.esc_ && dist(p, q) < .45 && Math.abs(difAng(p.ry, q.ry)) < .9)) d *= .55; // quem sai junto não anda grudado
    p.vel = d / h; while (d > 0 && c.length && c[0].length < 3){ const [x, z] = c[0], l = Math.hypot(x - p.x, z - p.z); if (l <= d){ p.x = x; p.z = z; c.shift(); d -= l; } else { p.x += (x - p.x) / l * d; p.z += (z - p.z) / l * d; d = 0; } } p.pose = "pe"; p.gesto = null; return !c.length;
  }
  // a escada: um atrás do outro no mesmo sentido; quem vem no sentido contrário espera embaixo (ou em cima)
  entraEscada(p, h){
    const w = p.cam[0], s = P.escadas.find(e => e.id === w[2]); if (!s){ p.cam = null; return true; } const up = andarDe(w[1]) === s.b; p.vel = 0; p.pose = "pe"; p.gesto = null;
    if (this.gente.some(q => q !== p && q.esc_ && q.esc_.s.id === s.id && (q.esc_.up !== up || q.esc_.t < .28)) || !this.vira(p, up ? Math.atan2(-s.dx, -s.dz) : Math.atan2(s.dx, s.dz), h)) return false;
    p.cam.shift(); p.esc_ = { s, up, t: 0 }; return false;
  }
  sobeEscada(p, h){ const E = p.esc_, v = ANDAR * .7 * (p.f.fase === "idoso" ? .75 : p.idade === "crianca" ? 1.1 : 1); E.t = Math.min(1, E.t + v * h / (ESC.pisa * 2)); [p.x, p.z, p.y] = naEscada(E.s, E.up, E.t); p.ry = E.up ? Math.atan2(-E.s.dx, -E.s.dz) : Math.atan2(E.s.dx, E.s.dz); p.vel = v; p.pose = "pe"; p.gesto = null; if (E.t >= 1) p.esc_ = null; }
  vira(p, ry, h){ p.ry = girarPara(p.ry, ry, 9, h); if (Math.abs(difAng(p.ry, ry)) < .06){ p.ry = ry; return true; } return false; }
  escorrega(p, h){
    const d = p.desliza; d.t += h; const k = suave(0, 1, d.t / d.dur); p.x = d.x0 + (d.x1 - d.x0) * k; p.z = d.z0 + (d.z1 - d.z0) * k; p.ry = d.ry0 + difAng(d.ry0, d.ry1) * suave(0, 1, d.t / (d.dur * .8)); if (d.t >= d.dur){ p.ry = d.ry1; p.desliza = null; if (d.h) p.pose = "pe"; }
  }
  entra(p, o, de){ p.vaga = o; p.desliza = { x0: p.x, z0: p.z, ry0: p.ry, x1: o.x, z1: o.z, ry1: o.ry, t: 0, dur: o.pose === "deita" ? 1 : .55 }; p.pose = o.pose; p.gesto = null; p.cam = null; }
  levanta(p, x, z){
    const o = p.vaga; if (!o) return; p.gesto = null; p.dormindo = false; if (!o.dentro){ p.vaga = null; p.pose = "pe"; p.pausa = .45; return; }
    const R = this.regiaoDe(p), sai = o.g.sai && o.g.sai.map(([a, b]) => paraMundo(o.mv, a, b)).filter(d => this.mapa.livre(d[0], d[1])); let m = null, md = 1e9; for (const d of sai && sai.length ? sai : o.de){ if (!this.mapa.livre(d[0], d[1])) continue; const n = (this.gente.some(q => q !== p && Math.hypot(q.x - d[0], q.z - d[1]) < .35) ? 3 : 0) + (this.mapa.regiao(d[0], d[1]) === R ? 0 : 60), l = Math.hypot(d[0] - x, d[1] - z) + n; if (l < md){ md = l; m = d; } }
    if (!m){ const k = this.mapa.perto(o.x, o.z), w = this.mapa.w; m = [this.mapa.cx(k % w), this.mapa.cz(k / w | 0)]; }
    if (sai && sai.length){ p.vaga = null; p.desliza = { x0: p.x, z0: p.z, ry0: o.ry, x1: m[0], z1: m[1], ry1: o.ry, t: 0, dur: 1.1, h: o.h }; p.pose = "senta"; return; } p.vaga = null; p.pose = "pe"; p.desliza = { x0: p.x, z0: p.z, ry0: p.ry, x1: m[0], z1: m[1], ry1: o.pose === "deita" ? Math.atan2(m[0] - p.x, m[1] - p.z) : p.ry, t: 0, dur: o.pose === "deita" ? 1 : .55 };
  }
  espera(p, o, h){ // esperar a vez perto do lugar, sem atrapalhar
    p.espera += h; if (p.espera > (this.ehBanheiro(o.lugar) || (p.acao && !p.acao.auto) ? 45 : 22)) return this.falha(p, "ocupado"); if (p.vaga && !p.vaga.assento) return this.levanta(p, o.x, o.z);
    if (!p.vaga){ if (p.cam && p.cam.length) return this.anda(p, h); if (!p.naFila || p.naFila.k !== o.k){ const l = this.lugarNaFila(p, o); p.naFila = { k: o.k, l }; if (l && Math.hypot(p.x - l[0], p.z - l[1]) > .3){ p.cam = this.rota(p, l[0], l[1]); return; } } const l = p.naFila.l; this.vira(p, l ? l[2] : Math.atan2(o.x - p.x, o.z - p.z), h); p.gesto = p.nec.banheiro < 25 ? "aperta" : null; }
  }
  passoIr(p, s, h){
    const o = this.posto(s.m, s.v); if (!o) return this.falha(p, "caminho"); if (!s.ini){
      if (AP.em(this, s.m)) return this.falha(p, "Não dá pra usar isso agora"); if (p.vaga && p.vaga.k === o.k){ p.k++; return; } if (this.ocupada(o, p) || this.trancado(p, o)) return this.espera(p, o, h);
      if (p.vaga) return this.levanta(p, o.x, o.z); p.usa = o.k; if (PRIV[o.t]) p.tranca = this.ehBanheiro(o.lugar) ? o.lugar + 2 : 1; const r = this.chegada(p, o); if (!r) return this.falha(p, "caminho"); s.ini = 1; s.de = r.de; p.cam = r.cam; p.gesto = null; p.item = s.item || null; p.espera = 0; p.naFila = null;
    }
    if (!this.anda(p, h)) return; if (o.dentro){ this.entra(p, o, s.de); p.k++; return; }
    p.x = perseguir(p.x, o.x, 8, h); p.z = perseguir(p.z, o.z, 8, h); if (this.vira(p, o.ry, h)){ if (o.pose === "chao"){ p.vaga = o; p.pose = "chao"; p.pausa = .5; } p.k++; }
  }
  passoIrx(p, s, h){
    if (!s.ini){ if (p.vaga) return this.levanta(p, s.x, s.z); s.ini = 1; if (s.item) p.item = s.item; p.corre = s.corre ? 1.6 : 0; p.cam = this.rota(p, s.x, s.z); if (!p.cam) return this.falha(p, "caminho"); }
    if (!this.anda(p, h)) return; p.corre = 0; if (s.olha && !this.vira(p, Math.atan2(s.olha[0] - p.x, s.olha[1] - p.z), h)) return; p.k++;
  }
  passoFaz(p, s, h, mudo){
    if (s.t == null){ s.t = 0; } if (s.apaga){ const fim = AP.apaga(this, p, s.apaga, h); if (!p.passos) return; if (fim) s.t = s.min; } s.t += h; const f = Math.min(h, Math.max(0, s.min - s.t + h)) / s.min, B = this.e.din && this.boas(p, s); if (s.nec) for (const n in s.nec) p.nec[n] = clamp(p.nec[n] + s.nec[n] * f * (B && s.nec[n] > 0 && B[n] || 1), 0, 100);
    p.dormindo = !!s.sono; p.faz = s; if (!mudo){ p.pose = s.pose || (p.vaga ? p.vaga.pose : "pe"); p.gesto = s.gesto || null; p.item = s.item || null; }
    if (s.priv && s.fecha && !p.tranca) p.tranca = 1; let fim = s.t >= s.min;
    if (s.ate === "descansado"){ const H = this.hora(), cr = p.idade === "crianca", n = cr ? H >= 20.2 || H < 6.4 : H >= 22 || H < 6.1; fim = !CA.vemCafe(this, p) && ((p.nec.energia >= 99 && !n) || (p.nec.energia > 82 && H > 6.4 && H < 11) || p.nec.banheiro < 5 || p.nec.fome < 4 || s.t > 900); } else if (s.ate === "gente") fim = ID.esperou(this, p, s); else if (s.ate === "prato") fim = LU.chegouPrato(this, p, s); else if (s.ate === "caixa") fim = NG.atendido(this, p, s); else if (s.ate === "par") fim = CA.chegou(this, p, s);
    if (fim && !mudo){ p.dormindo = false; p.faz = {}; if (s.junto){ const q = this.de.get(s.junto); if (q && dist(p, q) < 2) this.sinal(p, q, this.mexe(p, q, 3, 0)); } if (s.priv && s.fecha) p.tranca = 0; AP.usou(this, p, s); CA.usou(this, p); p.k++; }
  }
  // o que a peça boa rende a mais: o assento ou a cama de agora, e a tevê ou o aparelho ligado
  boas(p, s){
    const L = [this.emUso(p), s.tv && this.mv.get(s.tv), s.liga && s.liga !== s.tv && this.mv.get(s.liga)]; if (p.vaga && p.vaga.pc) L.push(this.mv.get(p.vaga.pc)); let r = null; for (const m of L){ const b = m && melhora(m); if (b) for (const n in b) (r || (r = {}))[n] = Math.min(2, (r[n] || 1) * b[n]); } return r;
  }
  evento(p, s){
    const e = this.e; if (s.ev === "licao") return ES.fez(this, p); if (TF.meu(s.ev)) return TF.evento(this, p, s); if (PD.meu(s.ev)) return PD.evento(this, p, s); if (AP.meu(s.ev)) return AP.evento(this, p, s); if (CA.meu(s.ev)) return CA.evento(this, p, s); if (BI.meu(s.ev)) return BI.evento(this, p, s); if (CR.meu(s.ev)) return CR.evento(this, p, s); if (AS.meu(s.ev)) return AS.evento(this, p, s); if (PE.meu(s.ev)) return PE.evento(this, p, s); if (CI.meu(s.ev)) return CI.evento(this, p, s); if (FA.meu(s.ev)) return FA.evento(this, p, s); if (GR.meu(s.ev)) return GR.evento(this, p, s); if (FR.meu(s.ev)) return FR.evento(this, p, s); if (RO.meu(s.ev)) return RO.evento(this, p, s); if (CL.meu(s.ev)) return CL.evento(this, p, s); if (LI.meu(s.ev)) return LI.evento(this, p, s); if (s.ev === "pagou") return CO.paga(this, p); if (ID.meu(s.ev)) return ID.evento(this, p, s); if (FE.meu(s.ev)) return FE.evento(this, p, s); if (BB.meu(s.ev)) return BB.evento(this, p, s); if (FM.meu(s.ev)) return FM.evento(this, p, s); if (s.ev === "bolo") return this.rua && this.rua.poeBolo(p, s); if (s.ev === "comida"){ const mau = AP.cozinhou(this, p, this.mv.get(s.m)); if (mau === "fogo") return; const m = this.ondeServe(s.m, p); e.comida = { n: this.gente.filter(q => q.nosso || q.mora || (q.s.pl && q.s.pl.k === "visita")).length + 1, ate: e.min + 300, m, churras: s.churras }; if (mau) e.comida.torrada = 1; else if (e.desp > 0){ e.comida.f = 1; e.desp = Math.max(0, e.desp - this.nossos().length); if (!e.desp) this.avisa("laranja", "A comida fresca acabou. Tem mais no mercadinho", p); } e.comida.b = SA.mao(this, p.id); if (!s.churras) LI.largaPrato(this); LI.maisLixo(this, 1.6); this.avisa(mau ? "panela" : "prato", mau ? p.nome + " deixou a comida queimar um pouco" : s.churras ? "O churrasco está pronto!" : this.serveDe(m, ["mesa"]) ? "A comida está na mesa!" : "A comida está pronta!", p); mau || SN.fez(this, p.id, "cozinhar", 1); mau ? this.sente(p, "Queimei a comida", -5, 240) : this.sente(p, "Mandei bem na cozinha", 5, 240); for (const q of this.gente) if (q !== p && !q.dormindo && !(q.s.pl && q.s.pl.k !== "visita") && !(q.faz && q.faz.priv) && q.nec.fome < 84 && !ehBebe(q) && (!q.acao || q.acao.auto) && !q.s.fila.some(a => !a.auto)){ this.largaTudo(q); this.poe(q, { a: "comer", auto: 1 }); q.folga = 0; this.pensa(q, "prato"); } }
    else if (s.ev === "serve"){ const doce = e.comida && e.comida.bolo, mau = e.comida && e.comida.torrada; if (e.comida) e.comida.n--; const bom = e.comida && e.comida.b || 0; if (bom && !mau) p.nec.fome = Math.min(100, p.nec.fome + bom * 1.6); if (e.comida && e.comida.f && !mau) p.nec.fome = Math.min(100, p.nec.fome + 14); mau ? this.sente(p, "Comida queimada", -4, 180) : e.comida && e.comida.f && bom < 5 ? this.sente(p, "Comida fresquinha", 8, 300) : bom >= 5 ? this.sente(p, "Que comida boa", 9, 300) : this.sente(p, doce > 1 ? "Bolo de aniversário" : doce ? "Bolo de vizinha" : "Comidinha caseira", 6, 240); } else if (s.ev === "roupa") p.s.roupa = ((p.s.roupa || 0) + 1) % 3; else if (s.ev === "carta") this.avisa("carta", CARTAS[Math.floor(this.sorte() * CARTAS.length)], p);
    else if (s.ev === "chama"){ const q = this.de.get(s.com); if (q && !q.dormindo && !(q.faz && q.faz.priv) && (!q.acao || q.acao.auto) && !q.par){ this.largaTudo(q); this.poe(q, Object.assign({ a: s.a || "brincarjunto", com: p.id, conv: 1, auto: 1 }, s.pts ? { pts: s.pts } : null)); q.folga = 0; } }
  }

  // ---- sem nada na fila
  ocioso(p, h){
    p.item = null; p.dormindo = false; p.tranca = 0; p.faz = {}; const v = p.vaga; if (this.rua && this.rua.naRua(p)) return this.rua.vive(p, h); if (this.e.fogo && AP.alarme(this, p)) return; if (this.e.roubo && RO.alarme(this, p)) return; if (v && !v.assento) return this.levanta(p, v.x, v.z + 1); if (v){ p.pose = v.pose; p.gesto = null; }
    if (p.cam && p.cam.length){ this.anda(p, h); return; } if (!v){ p.pose = "pe"; p.gesto = null; if (this.mapa.livre(p.x, p.z)) p.aperto = 0; else if ((p.aperto = (p.aperto || 0) + h) > 1.5){ const k = this.mapa.perto(p.x, p.z), w = this.mapa.w; p.aperto = 0; if (k >= 0){ p.cam = [[this.mapa.cx(k % w), this.mapa.cz(k / w | 0)]]; return; } } if (this.e.min - (p.tentou || -99) > 5 && this.ehBanheiro(lugar(p.x, p.z))){ p.tentou = this.e.min; p.cam = this.saida(p); if (p.cam) return; } this.licenca(p); }
    p.folga -= h; if (p.folga > 0) return; const urg = NEC.some(n => n.id !== "social" && p.nec[n.id] < 13); if (!this.e.auto && !urg && p.nosso) return; if (this.e.min - p.s.cmd < 12 && !urg) return; this.decide(p);
  }
  licenca(p){ // parado bem no caminho de alguém ou na frente de um móvel que outro vai usar: sai de lado
    for (const q of this.gente) if (q !== p && q.usa && !q.vaga){ const o = this.posto(...q.usa.split(":").map((x, i) => i ? +x : x)); if (o && !o.dentro && Math.hypot(o.x - p.x, o.z - p.z) < .5){ const r = this.roda(o.x, o.z, 1.1, p); if (r) p.cam = this.rota(p, ...r); return; } }
    for (const q of this.gente) if (q !== p && !q.vaga && !q.some && !q.esc_ && !q.colo && !(q.cam && q.cam.length) && Math.hypot(q.x - p.x, q.z - p.z) < .42 && (q.acao || q.par || q.i < p.i)){ const r = this.roda(q.x, q.z, .75, p); if (r) p.cam = this.rota(p, ...r); return; }
  }
  decide(p){
    const e = this.e, H = this.hora(), C = [], urg = v => Math.pow((100 - v) / 100, 1.5) + (v < 26 ? (26 - v) / 26 * 1.8 : 0), rende = nec => { let u = 0; for (const n in nec) if (nec[n] > 0) u += Math.min(nec[n], 100 - p.nec[n]) / 60 * NECS[n].peso * urg(p.nec[n]); return u; };
    const gosta = a => { let k = 1; for (const t of p.tracos){ const f = TRACOS[t].pref; if (f && f[a]) k *= f[a]; } k *= FE.puxa(this, p, a); return p.nosso ? k * SN.puxa(this, p.id, a) : k; }, cansou = a => { const u = p.s.ult[a]; if (u == null) return 1; const d = (e.min - u) * (FE.animado(this) ? 4 : 1); return d < 50 ? .16 : d < 260 ? .16 + .84 * (d - 50) / 210 : 1; };
    const aqui = this.regiaoDe(p); for (const a in ACOES){ const A = ACOES[a]; if (A.fora || TF.fora(this, a) || (!p.mora && !DE_VISITA.has(a) && !TF.livre(this)) || !serve(A, p) || (A.some && A.some(this, p)) || e.min - (p.falhou[a] == null ? -999 : p.falhou[a]) < 40) continue; if (A.pode && A.pode(this, p) !== true) continue;
      let u = (rende(A.nec) * (A.pref || 1) + (A.base || 0)) * gosta(a) * cansou(a); if (A.hora) u *= A.hora(H, this, p); if (u < .015) continue; let d = 0; if (!A.em.includes("eu")){ if (!A.em.some(t => this.tem(t))) continue; const l = A.onde ? A.onde(this, p) : this.vagaLivre(p, A.em, { serve: A.serve && (o => A.serve(this, o.mv)) }); if (!l) continue; d = l.d; u *= CL.puxa(this, a, l.m && this.mv.get(l.m)); } else u *= CL.puxa(this, a); if (u < .015) continue; u /= 1 + d / 16; C.push([u * (.78 + .44 * this.sorte()), { a, auto: 1 }]); }
    for (const q of this.gente){
      if (q === p || q.dormindo || q.par || q.tranca || q.some || (q.acao && FESTA[q.acao.a]) || this.regiaoDe(q) !== aqui || (q.acao && !q.acao.auto && !(q.faz && q.faz.soc)) || (q.s.pl && q.s.pl.k !== "visita" && (dist(p, q) > 7 || lugar(p.x, p.z) >= 0 || q.s.pl.k !== "passa"))) continue; // quem passa na calçada só chama a atenção de quem está no jardim
      const R = this.rel(p, q), mg = this.magoa(p, q), hp = this.humor(p), ds = (1 + dist(p, q) / 12) * (p.nosso === q.nosso ? 1 : p.nosso ? .75 : .55); // visita veio pra conversar, e quem recebe também
      for (const a in JUNTOS){ const T = JUNTOS[a]; let k = T.quer ? T.quer(this, p, q, R) : T.pref == null ? 1 : T.pref; if (a === "reclamar") k = hp < 30 ? (30 - hp) / 18 : 0; else if (a === "desculpa") k = 2.2; else if (T.cat === "mal") k *= hp < 50 ? 1.5 : .7; else if (a === "pegapega" && CL.agora(this).f > .2) k = 0; else if (mg || R.am < -40) k *= .15;
        if (k <= 0 || !this.cabe(a, p, q, R) || (T.minAm && R.am < T.minAm) || (T.minRo && !R.casal && R.ro < T.minRo) || e.min - (p.falhou[a] == null ? -999 : p.falhou[a]) < 60) continue;
        C.push([(rende(T.nec) * k + (T.base || 0) * Math.min(k, 1)) * gosta(a) * cansou(a) / ds * (.78 + .44 * this.sorte()), { a, com: q.id, auto: 1 }]); }
    }
    if (this.e.bic) C.push(...BI.vontades(this, p, rende, gosta, cansou)); if (this.e.carro) C.push(...CR.vontades(this, p)); C.sort((a, b) => b[0] - a[0]); if (C.length && C[0][0] > .035){ this.poe(p, C[0][1]); return; }
    if (this.sorte() < .3 && !p.vaga){ const a = this.passeio(p); if (a) p.cam = this.rota(p, a[0], a[1]); } p.folga = 3 + this.sorte() * 4;
  }

  passeio(p){ // um canto qualquer da casa; sem casa, dá uma volta no quintal
    const R = this.regiaoDe(p), bons = P.comodos.filter(c => c.tipo !== "banheiro"); for (let n = 0; n < 5; n++){ let x, z; if (bons.length && this.sorte() < .88){ const c = bons[Math.floor(this.sorte() * bons.length)], k = c.cel[Math.floor(this.sorte() * c.cel.length)]; x = OX + (k % NI + .5) * Q; z = OZ + ((k / NI | 0) + .5) * Q; } else { const a = this.sorte() * TAU, r = 1.5 + this.sorte() * 3; x = p.x + Math.sin(a) * r; z = p.z + Math.cos(a) * r; } if (this.limpo(x, z, .25) && this.mapa.regiao(x, z) === R && CL.praSeco(this, x, z)) return [x, z]; } return null;
  }

  // ---- a dois
  mexe(p, q, am, ro){ const R = this.rel(p, q), a = R.am, r = R.ro; if (am > 0 || ro > 0){ const f = MM.freio(this, p.id, q.id); if (am > 0) am *= f * (p.nosso ? SA.simpatia(this, p) : 1); if (ro > 0) ro *= f; } R.am = clamp(a + am * (am > 0 ? .3 + .7 * clamp((100 - a) / 60, 0, 1) : 1), -100, 100); if (ro) R.ro = clamp(r + ro * (ro > 0 ? .3 + .7 * clamp((100 - r) / 60, 0, 1) : 1), 0, 100); return [R.am - a, R.ro - r]; }
  sinal(p, q, [am, ro]){ if (Math.abs(am) + Math.abs(ro) > .4){ this.sinais.push({ a: p.id, b: q.id, am, ro }); if (this.sinais.length > 12) this.sinais.shift(); } } // sobe um + ou um - em cima dos dois
  // "" = topa; senão, o porquê do não
  aceita(o){
    const { a, b, tipo } = o, T = JUNTOS[tipo], R = this.rel(a, b), r = this.sorte, bom = this.humor(b) > 16 || r() < .45; if (T.cat === "mal" || tipo === "terminar" || tipo === "casar" || T.novo || T.mimo || (a.acao && a.acao.ok)) return ""; if (T.trava && T.trava(this, a, b, R)) return "comp";
    if (tipo === "desculpa") return R.am < -45 && r() < .4 ? "raiva" : ""; if (T.minAm && R.am < T.minAm) return "clima"; if (tipo === "adotar" || tipo === "adotarbebe") return ""; if (tipo === "morar") return this.rua.topaMorar(a, b) ? "" : "clima"; if (T.cat === "bem"){ if (R.am < -45 && r() < .7) return "raiva"; if (["conversar", "consolar", "cuidargripe"].includes(tipo)) return ""; return (T.minAm || tipo === "cafune") && this.magoa(a, b) ? "magoa" : bom ? "" : "humor"; }
    if (this.magoa(a, b)) return "magoa"; if (R.casal && !["namorar", "pedircasamento"].includes(tipo)) return bom ? "" : "humor"; const c = this.clima(a, b), n = { paquerar: -2 + r() * 16, cantada: 9 + r() * 22, dancarjunto: 16 + r() * 8, beijar: 36 + r() * 16, namorar: 44 + r() * 12, pedircasamento: 62 + r() * 14 }[tipo]; return c > n ? "" : this.parDe(b.id) && !R.casal ? "comp" : "clima";
  }
  diz(o, nao){ // a frase do não
    const { b, tipo } = o; return b.nome + ({ magoa: " ainda está sentindo a briga", raiva: " virou a cara", humor: " não quis agora", comp: " tem compromisso e cortou o papo" }[nao] || { beijar: " desviou do beijo", namorar: " disse que ainda é cedo", pedircasamento: " disse que precisa pensar", morar: " prefere ficar na própria casa", dancarjunto: " não quis dançar", cantada: " achou a cantada péssima", paquerar: " não entrou no clima" }[tipo] || " não quis agora");
  }
  // ordem de quem joga passa na frente de papo automático: a conversa acaba ali, sem ninguém ficar sentido
  corta(o){
    const a = o.a.acao, T = JUNTOS[o.tipo]; if (!a || !a.auto || SEM_CORTE[o.tipo]) return; if (["chega", "senta", "junta", "vira"].includes(o.fase)) return this.fimPar(o, "saiu"); if (o.fase !== "faz" || o.t < 1.6 || T.min - o.t < 2.2) return; if (o.fica || !o.c) this.fimPar(o); else { o.fase = "solta"; o.t = 0; }
  }
  cansou(o){ const { a, b } = o, s = b.acao && b.passos && b.passos[b.k]; return a.nome + " cansou de esperar " + b.nome + (AS.aSos(b) ? "" : b.tranca || (s && s.priv) ? " sair do banheiro" : ""); }
  prende(o){ // dá pra falar com ele agora? 1 = sim, 0 = espera, -1 = não
    const b = o.b, s = b.acao && b.passos && b.passos[b.k]; if (b.par && b.par !== o){ if (o.a.acao && !o.a.acao.auto) this.corta(b.par); return 0; } if (b.desliza) return 0; if (b.dormindo) return -1; if (s && s.k === "faz" && s.priv || b.tranca) return 0; b.par = o; o.preso = true; b.cam = null; if (s && (s.k === "ir" || s.k === "irx")) s.ini = 0; return 1;
  }
  arranja(o){
    const { a, b } = o, T = JUNTOS[o.tipo], sb = b.acao && b.passos[b.k]; o.t = 0; o.segue = sb && sb.k === "faz" && sb.soc && T.sentado ? sb : null; o.volta = b.vaga || (b.usa && sb && sb.k === "faz" ? this.posto(...b.usa.split(":").map((x, i) => i ? +x : x)) : null);
    if (T.sentado && b.vaga && (b.vaga.assento || b.vaga.pose === "chao")){
      let lado = null; if (b.vaga.assento) for (const mv of this.moveis){ if (!["sofa", "cadeira", "banco", "poltrona"].includes(usoDe(mv))) continue; CAT[mv.t].vagas.forEach((_, v) => { const q = this.posto(mv.id, v); if (!q.regs.has(this.regiaoDe(a))) return; const d = Math.hypot(q.x - b.x, q.z - b.z); if (d < 1.45 && d > .3 && !this.ocupada(q, a) && (!lado || d < lado.d)) lado = { o: q, d }; }); }
      if (lado && a.vaga !== lado.o){ const r = !a.vaga && this.chegada(a, lado.o); if (r){ o.senta = lado.o; a.usa = lado.o.k; a.cam = r.cam; o.fase = "senta"; return; } }
      const l = this.roda(b.x, b.z, .95, a, b.ry) || this.roda(b.x, b.z, 1.15, a, b.ry); if (!l) return this.fimPar(o, "caminho"); a.cam = this.rota(a, ...l) || []; o.fase = "junta"; o.fica = true; return;
    }
    if (T.sentado && !b.vaga && sb && sb.k === "faz" && TAREFA.has(sb.gesto) && !sb.apaga){ // quem está cozinhando continua cozinhando, e o outro chega do lado
      const l = this.roda(b.x, b.z, .85, a, b.ry + Math.PI / 2) || this.roda(b.x, b.z, 1.15, a, b.ry - Math.PI / 2); if (l){ a.cam = this.rota(a, ...l) || []; o.segue = sb; o.volta = null; o.fase = "junta"; o.fica = true; return; }
    }
    const g = T.perto / 2, pe = b.vaga && b.vaga.de[0] || [b.x, b.z], L = lugar(b.x, b.z), so = (x, z) => !this.ocupado(x, z, g + .42, a, b), R = this.regiaoDe(b), sozinho = r => this.clareira(...pe, r, L, (x, z) => so(x, z) && this.mapa.regiao(x, z) === R), c1 = sozinho(g + .24) || this.clareira(...pe, g + .24, L), c2 = sozinho(Math.max(.2, g + .12)) || this.clareira(...pe, Math.max(.2, g + .12), L), longe = q => Math.hypot(q[0] - pe[0], q[1] - pe[1]), c0 = this.espaco(o, pe, g + .24, L) || (c1 && (!c2 || longe(c1) < longe(c2) + .7) ? c1 : c2 || [b.x, b.z]);
    // cada um pisa num lugar que existe: se o melhor lado cai em cima de alguma coisa, a dupla gira um pouco; se nem assim, quem foi chamado fica onde está e o outro chega por onde dá
    const rumo = q => Math.hypot(a.x - q[0], a.z - q[1]) < .05 ? 0 : Math.atan2(a.x - q[0], a.z - q[1]), pisa = (q, x, z) => this.mapa.livre(q[0] + x * g, q[1] + z * g) && this.mapa.livre(q[0] - x * g, q[1] - z * g); let c = c0, d = null;
    for (const q of [c0, c1, c2]) if (q && !d) for (const k of [0, 1, -1, 2, -2, 3, -3, 4]){ const w = rumo(q) + k * Math.PI / 8, x = Math.sin(w), z = Math.cos(w); if (pisa(q, x, z)){ c = q; d = [x, z]; break; } }
    if (!d) for (const k of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8]){ const w = rumo(pe) + k * Math.PI / 8, x = Math.sin(w), z = Math.cos(w), q = [pe[0] + x * g, pe[1] + z * g]; if (pisa(q, x, z) && lugar(q[0] + x * g, q[1] + z * g) === L){ c = q; d = [x, z]; break; } }
    if (!d) d = [Math.sin(rumo(c)), Math.cos(rumo(c))]; o.c = c; o.d = d; o.g = g; o.fase = "junta"; if (b.vaga) this.levanta(b, c[0], c[1]); o.rotas = 0;
  }
  parAnda(o, h){
    if (o.a.par !== o) return; const { a, b } = o, T = JUNTOS[o.tipo], quer = a.acao && !a.acao.auto; if (a.desliza || a.pausa > 0 || (o.preso && (b.desliza || b.pausa > 0))) return; o.t += h; a.vel = 0; if (o.preso) b.vel = 0;
    const olhar = (p, q) => { p.olha = q.id; };
    if (o.fase === "chega"){
      const d = dist(a, b), junto = lugar(a.x, a.z) === lugar(b.x, b.z); olhar(a, b);
      if (junto && (d < 1.6 || (T.sentado && !T.lado && a.vaga && b.vaga && d < 2.4))){
        const r = this.prende(o); if (r < 0) return this.fimPar(o, "dormindo"); if (!r){ o.espera += h; if (a.vaga || o.lado && !(a.cam && a.cam.length)) o.lado = 0; if (!a.vaga && !o.lado && this.ocupado(a.x, a.z, .42, a, b)){ const l = this.roda(b.x, b.z, 1.15, a) || this.roda(b.x, b.z, 1.5, a); a.cam = l && this.rota(a, ...l); o.lado = 1; } if (o.lado && a.cam && a.cam.length){ this.anda(a, h); if (o.espera > (quer ? 45 : 14)) this.fimPar(o, this.cansou(o)); return; } a.cam = null; if (!a.vaga) this.vira(a, Math.atan2(b.x - a.x, b.z - a.z), h); if (o.espera > (quer ? 45 : 14)) this.fimPar(o, this.cansou(o)); return; }
        if ((o.nao = this.aceita(o))){ o.fase = "recusa"; o.t = 0; return; } if (T.sentado && a.vaga && a.vaga.assento && b.vaga && (!T.lado || d < 1.3)){ o.fase = "faz"; o.t = 0; const s = b.acao && b.passos[b.k]; o.segue = s && s.k === "faz" && s.soc ? s : null; o.fica = true; return; } if (a.vaga){ this.levanta(a, b.x, b.z); } return this.arranja(o);
      }
      if (a.vaga) return this.levanta(a, b.x, b.z); if (b.dormindo) return this.fimPar(o, "dormindo"); if (b.tranca && d < 3.4){ o.espera += h; a.cam = null; if (o.espera > (quer ? 45 : 25)) this.fimPar(o, this.cansou(o)); return; }
      o.rep -= h; if (!a.cam || !a.cam.length || o.rep <= 0){ o.rep = 1.4; const r = b.vaga ? this.chegada(a, b.vaga) : { cam: this.rota(a, b.x, b.z) }; if (!r || !r.cam) return this.fimPar(o, "caminho"); a.cam = r.cam; } if (o.t > 70) return this.fimPar(o, "caminho"); this.anda(a, h); return;
    }
    if (o.segue){ const s = o.segue; this.passoFaz(b, s, s.t < s.min - .2 ? h : 0, true); if (a.par !== o) return; b.gesto = s.gesto || null; b.item = s.item || null; } const cara = (p, q) => this.vira(p, Math.atan2(q.x - p.x, q.z - p.z), h);
    if (o.fase === "recusa"){ // o não: quem ouviu fecha a cara ou fica sem graça, quem pediu murcha
      if (!a.vaga) cara(a, b); if (!b.vaga) cara(b, a); olhar(a, b); const am = T.cat === "amor", duro = o.nao === "comp" || o.nao === "raiva" || o.nao === "magoa"; b.gesto = o.t < 1 ? "ouve" : am && !duro ? "constrangido" : "emburra"; a.gesto = o.t < 1.2 ? "fala" : "triste"; if (o.t < 1.2) a.fala = .2;
      if (o.t > 4.6){ const R = this.rel(a, b); this.sinal(a, b, this.mexe(a, b, am && duro ? -6 : -3, am || R.casal ? -4 : 0)); this.sente(a, am ? "Levei um fora" : "Levei um não", am ? -7 : -5, am ? 200 : 90); if (am && !a.acao.auto) MM.marca(this, a.id, "fora", b.id); if (a.nosso && (!a.acao.auto || am)) this.avisa("duvida", this.diz(o, o.nao), b); this.fimPar(o); } return;
    }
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
    if (o.fase === "solta"){ // um passinho pra trás, se atrás tiver chão
      const k = suave(0, 1, o.t / .5), da = (p, l) => { const f = o.g + .16; return this.mapa.livre(o.c[0] + o.d[0] * f * l, o.c[1] + o.d[1] * f * l) ? o.g + .16 * k : o.g; }, ea = da(a, 1), eb = da(b, -1); a.gesto = b.gesto = null; a.x = o.c[0] + o.d[0] * ea; a.z = o.c[1] + o.d[1] * ea; b.x = o.c[0] - o.d[0] * eb; b.z = o.c[1] - o.d[1] * eb; if (o.t > .5) this.fimPar(o);
    }
  }
  cena(o, h){
    const { a, b, t, tipo } = o, T = JUNTOS[tipo], v = Math.floor(t / 2.4), k = t / T.min, ria = v % 5 === 3 && t % 2.4 > 1; let A = "ouve", B = "ouve", quem = null, ia = null, ib = null; a.olha = b.id; b.olha = a.id; if (!v && o.v == null) this.abre(o);
    const F = g => { A = g || "fala"; quem = a; }, H = g => { B = g || "fala"; quem = b; };
    if (tipo === "conversar"){ if (ria) A = B = "ri"; else if (v % 2) H(); else F(); } else if (tipo === "piada"){ if (k < .56) F(); else A = B = "ri"; } else if (tipo === "elogiar"){ if (k < .66) F(); else B = "ri"; }
    else if (tipo === "cumprimentar"){ if (k < .3) A = B = "aceno"; else if (k < .55) F(); else if (k < .75) H(); else A = B = a.vaga || b.vaga ? "ri" : "aperto"; } else if (tipo === "fofocar"){ if (k < .55){ F("fofoca"); B = k > .3 ? "espanto" : "ouve"; } else if (k < .78) H(); else A = B = "ri"; }
    else if (tipo === "historia"){ A = "le"; ia = "livro"; quem = a; a.fala = .2; B = k > .9 ? "viva" : v % 4 === 2 ? "surpresa" : v % 4 === 3 ? "ri" : "ouve"; } else if (tipo === "ajudarlicao"){ if (v % 3 === 2) H(); else F(); }
    else if (tipo === "cuidargripe"){ if (k < .5){ A = "cafune"; B = "cochila"; } else { A = "da"; B = "bebe"; } } else if (tipo === "consolar"){ if (k < .4){ B = "triste"; A = "cafune"; } else if (k < .72){ F(); B = "triste"; } else { A = "ouve"; H(); } } else if (tipo === "convidarentrar"){ if (k < .35) A = "aceno"; else F(); B = k < .7 ? "ouve" : "ri"; } else if (tipo === "pedirembora"){ F(); B = k > .6 ? "aceno" : "ouve"; }
    else if (tipo === "morar" || tipo === "adotar" || tipo === "adotarbebe"){ if (k < .5) F(); else { B = k < .75 ? "surpresa" : "viva"; A = "ri"; } } else if (tipo === "abracar") A = B = "abraco"; else if (tipo === "beijar") A = B = "beijo"; else if (tipo === "cafune") A = "cafune"; else if (tipo === "desculpa"){ if (k < .6) F(t < 1.4 ? "triste" : "fala"); else H(); }
    else if (tipo === "paquerar"){ if (k < .3) F("paquera"); else if (k < .55){ H(); A = "paquera"; } else if (k < .8){ F(); B = "derrete"; } else { A = "ri"; B = "derrete"; } } else if (tipo === "cantada"){ if (k < .6){ F(k < .25 ? "paquera" : "fala"); B = "ouve"; } else { B = k < .85 ? "ri" : "derrete"; A = "paquera"; } }
    else if (tipo === "namorar"){ ia = k < .55 ? "flores" : null; ib = k >= .55 && k < .76 ? "flores" : null; if (k < .5) F(); else if (k < .76) B = "surpresa"; else A = B = "abraco"; } else if (tipo === "pedircasamento"){ if (k < .62){ F("joelho"); ia = "alianca"; B = k > .28 ? "surpresa" : "ouve"; } else if (k < .74) B = A = "viva"; else A = B = "abraco"; }
    else if (tipo === "casar"){ if (k < .62){ A = B = "maosdadas"; quem = v % 4 === 1 ? a : v % 4 === 3 ? b : null; if (quem) quem.fala = .2; } else if (k < .8) A = B = "beijo"; else A = B = "viva"; } else if (tipo === "terminar"){ if (k < .45) F(); else { B = "chora"; A = "triste"; } }
    else if (tipo === "provocar"){ if (k < .62) F("provoca"); B = k < .3 ? "ouve" : "emburra"; if (k > .8) A = "ri"; } else if (tipo === "reclamar" || tipo === "verdades"){ if (v % 2 && !(tipo === "verdades" && k < .4)){ A = "emburra"; H("bravo"); } else { F("bravo"); B = tipo === "verdades" && k < .4 ? "espanto" : "emburra"; } }
    else if (tipo === "brigar"){ if (k < .8) A = B = "briga"; else { A = o.ganha === a ? "viva" : "triste"; B = o.ganha === b ? "viva" : "triste"; } if (t > BRIGA.rola && o.c){ const [x, z] = o.c, [u, w] = o.d, g = o.g = mist(o.g0, o.g1, suave(BRIGA.rola, BRIGA.nuvem, t)); a.x = x + u * g; a.z = z + w * g; b.x = x - u * g; b.z = z - w * g; } }
    else if (tipo === "dancarjunto"){ A = B = "coladinho"; const g = t * .42, c = Math.cos(g), s = Math.sin(g), [x, z] = [o.d[0] * c + o.d[1] * s, -o.d[0] * s + o.d[1] * c]; a.x = o.c[0] + x * o.g; a.z = o.c[1] + z * o.g; b.x = o.c[0] - x * o.g; b.z = o.c[1] - z * o.g; a.ry = Math.atan2(-x, -z); b.ry = Math.atan2(x, z); if (t > T.min - h * 1.5) o.d = [x, z]; }
    const X = JV.cena(tipo, k, v, F, H) || FM.cena(tipo, k, v, F, H) || CA.cena(tipo, k, v, F, H, o); if (X){ if (X[0]) A = X[0]; if (X[1]) B = X[1]; ia = X[2] || ia; ib = X[3] || ib; } a.gesto = A; b.gesto = B; a.item = ia; b.item = ib;
    if (o.segue && T.cat === "bem" && !T.mimo){ const s = o.segue; b.item = s.item || null; if (!b.vaga || B === "ouve" || MAO.has(s.gesto)){ b.gesto = s.gesto || null; if (quem === b) b.fala = .2; } } /* duas coisas juntas: conversa sem largar o que está fazendo */ if (!a.vaga) a.pose = "pe"; if (!b.vaga) b.pose = "pe";
    if (o.v !== v){ o.v = v; const fixo = { abracar: "coracao", beijar: "beijo", dancarjunto: "nota", reclamar: "raio", desculpa: "coracao", elogiar: "estrela", cafune: "coracao", cumprimentar: "aceno", fofocar: "fofoca", consolar: "consolo", cuidargripe: "coracao", convidarentrar: "porta", pedirembora: "saida", morar: "casinha", adotar: "blocos", paquerar: "coracao", cantada: "cantada", namorar: "flores", pedircasamento: "alianca", casar: "alianca", terminar: "partido", provocar: "lingua", verdades: "raio", historia: "livro", ajudarlicao: "lapis", adotarbebe: "bebe", tentarbebe: "bebe", regra: "raio", bilhete: "carta", sorvete: "sorvete", contos: "arvoregen", palpite: "fofoca", passarobjeto: "presente" }[tipo] || (T.aba === "mimo" && T.ic); if (fixo){ if (!v || quem) this.pensa(quem || a, fixo, 2.2); } else if (quem) this.pensa(quem, tipo === "piada" ? "riso" : ASSUNTOS[Math.floor(this.sorte() * ASSUNTOS.length)], 2.2); }
  }
  abre(o){ // na hora em que começa: quem vai assistir, quem vai ganhar
    const { a, b, tipo } = o; if (tipo === "brigar"){ const f = p => (p.f.ap.porte === "forte" ? .4 : 0) + (p.tracos.includes("aventureiro") ? .2 : 0) + this.nec01(p) * .3 + this.sorte(); o.ganha = f(a) > f(b) ? a : b; o.saidas = []; if (o.c){ o.g0 = o.g; o.g1 = [1, -1].every(l => [.38, .5].every(d => this.mapa.livre(o.c[0] + o.d[0] * d * l, o.c[1] + o.d[1] * d * l))) ? .5 : o.g; for (let i = 0; i < 12; i++){ const w = i * Math.PI / 6; if ([.4, .6, .78].every(d => this.mapa.livre(o.c[0] + Math.sin(w) * d, o.c[1] + Math.cos(w) * d))) o.saidas.push(w); } } for (const q of this.gente) if (q !== a && q !== b && !q.dormindo && dist(q, a) < 6) this.pensa(q, "susto", 3); }
    if (tipo === "casar") for (const q of this.gente) if (q !== a && q !== b && !q.dormindo && !q.par && !(q.faz && q.faz.priv) && !this.fora(q) && this.regiaoDe(q) === this.regiaoDe(a)){ this.largaTudo(q); this.poe(q, { a: "assistir", com: a.id, auto: 1 }); q.folga = 0; }
  }
  fora(p){ return !!(p.s.pl && p.s.pl.k !== "visita"); }
  nec01(p){ return p.nec.energia / 100; }
  efeito(o){
    const { a, b, tipo } = o, T = JUNTOS[tipo], R = this.rel(a, b), e = this.e, rep = R.u === tipo && e.min - (R.um || 0) < 100 ? (R.un || 0) + 1 : 0, k = T.am > 0 ? [1, .7, .4, .2][Math.min(rep, 3)] : 1; R.u = tipo; R.un = rep; R.um = Math.round(e.min); R.con = 1; SN.fez(this, a.id, tipo); if (a.nosso){ SA.fez(this, a, tipo, k); DS.fez(this, a.id, tipo, b.id); } if (b.nosso){ SA.fez(this, b, tipo, k * .5); DS.fez(this, b.id, tipo, a.id); } // repetir a mesma coisa toda hora rende menos
    this.sinal(a, b, this.mexe(a, b, (T.am || 0) * k, T.ro && (T.cat === "amor" || R.casal || R.ro > 15) && this.podeAmar(a, b) ? T.ro * k : 0)); const sa = T.senteA || T.sente, sb = T.senteB || T.sente; if (tipo === "conversar" && this.sorte() < .4){ const s = MM.assunto(this, a, b); if (s.am){ this.sinal(a, b, this.mexe(a, b, s.am, 0)); this.pensa(b, s.ic, 2.6); if (!s.igual && (a.nosso || b.nosso) && !a.acao.auto) this.avisa("balao", a.nome + " e " + b.nome + " não concordam sobre " + s.nome, a); } } if (sa) this.sente(a, ...sa); if (sb) this.sente(b, ...sb); const n = a.nome + " e " + b.nome, par2 = a.nosso || b.nosso;
    if (tipo === "reclamar" || tipo === "verdades" || tipo === "brigar") R.mag = e.min + (tipo === "brigar" ? 1440 : 600); if (tipo === "reclamar") this.avisa("raio", n + " se desentenderam", a); if (tipo === "verdades") this.avisa("raio", a.nome + " falou umas verdades pra " + b.nome, a); if (tipo === "desculpa"){ R.mag = 0; this.avisa("coracao", n + " fizeram as pazes", a); }
    if (tipo === "brigar"){ const g = o.ganha, p = g === a ? b : a; this.sente(g, "Ganhei a briga", 6, 240); this.sente(p, "Levei a pior na briga", -13, 480); for (const q of [a, b]){ q.nec.higiene = Math.max(0, q.nec.higiene - 22); q.nec.energia = Math.max(1, q.nec.energia - 12); } this.avisa("briga", g.nome + " levou a melhor na briga com " + p.nome, g); if (this.rua) this.rua.noticia("briga", n + " se pegaram na frente de todo mundo", [a.id, b.id]); }
    if (tipo === "beijar" && !R.bj){ R.bj = 1; if (!R.casal){ MM.marca(this, a.id, "beijo", b.id); MM.marca(this, b.id, "beijo", a.id); } if (!R.casal && par2) this.avisa("beijo", "O primeiro beijo de " + n + "!", a); } if (tipo === "cumprimentar" && par2 && a.nosso !== b.nosso) this.avisa("aceno", n + " agora se conhecem", a);
    if (tipo === "namorar") this.vira2(a, b, "namoro", n + (genero(a.f) + genero(b.f) === "aa" ? " são namoradas!" : " são namorados!")); if (tipo === "pedircasamento") this.vira2(a, b, "noivos", b.nome + " disse sim! " + n + " vão casar"); if (tipo === "casar"){ this.vira2(a, b, "casados", n + " casaram!"); if (this.rua) this.rua.casou(a, b); }
    if (tipo === "ajudarlicao") ES.ajudou(this, a, b); if (tipo === "terminar") this.separa(a, b); if (tipo === "fofocar" && this.rua) this.rua.fofoca(a, b); if (tipo === "convidarentrar") this.rua.entra(b, a); if (tipo === "pedirembora") this.rua.despede(b); if (tipo === "morar") this.rua.muda(b, a); if (tipo === "adotar") this.rua.adota(a, b); BB.depois(this, o); JV.depois(this, o); FM.depois(this, o); CA.depois(this, o); GR.depois(this, o);
    if (T.cat !== "mal"){ FE.fez(this, a, tipo, b.id); if (tipo !== "pedirembora"){ HI.fez(this, a.id, tipo, b.id); HI.fez(this, b.id, tipo, a.id); } } MM.depois(this, Object.assign({}, o, { cat: T.cat })); if (T.cat === "amor" && tipo !== "terminar") this.flagra(o); if (this.rua){ if (T.cat !== "mal") this.rua.papo(a, b); else if (R.am < -20) for (const p of [a, b]) if (!p.nosso) this.rua.zanga(p, p === a ? b : a); }
  }
  vira2(a, b, laco, texto){ const R = this.rel(a, b); R.casal = true; R.laco = laco; R.desde = Math.round(this.e.min); this.avisa(laco === "namoro" ? "coracao" : "alianca", texto, a); if (this.rua) this.rua.noticia(laco === "namoro" ? "coracao" : "alianca", texto.replace("!", ""), [a.id, b.id]); }
  separa(a, b, porque){ const R = this.rel(a, b), n = a.nome + " e " + b.nome; R.casal = false; R.laco = "ex"; R.desde = Math.round(this.e.min); R.ro = Math.min(R.ro, 12); R.mag = this.e.min + 1440; this.avisa("partido", n + " terminaram" + (porque || ""), a); if (this.rua) this.rua.noticia("partido", n + " não estão mais juntos", [a.id, b.id]); }
  // paquerou fora do compromisso e o par estava vendo
  flagra(o){
    for (const [x, y] of [[o.a, o.b], [o.b, o.a]]){
      const id = this.parDe(x.id), w = id && id !== y.id && this.de.get(id); if (!w || w.dormindo || w.some || w.par || dist(w, x) > 9 || (lugar(w.x, w.z) !== lugar(x.x, x.z) && dist(w, x) > 3)) continue;
      const k = w.tracos.includes("ciumento") ? 1.5 : 1, R = this.rel(w, x); this.sinal(w, x, this.mexe(w, x, -16 * k, -22 * k)); R.mag = this.e.min + 900; MM.descobriu(this, w.id, x.id, y.id); this.sinal(w, y, this.mexe(w, y, -18 * k, 0)); this.sente(w, "Vi " + x.nome + " com " + y.nome, -14, 720); this.pensa(w, "partido", 4); this.avisa("partido", w.nome + " viu " + x.nome + " e " + y.nome + " no maior clima", w);
      if (R.ro < 14){ this.separa(w, x, ": foi a gota d'água"); continue; } if (!w.acao || w.acao.auto){ this.largaTudo(w); this.poe(w, { a: "verdades", com: x.id, auto: 1 }); w.folga = 0; }
    }
  }
  fimPar(o, mot, quem){
    const i = this.pares.indexOf(o); if (i >= 0) this.pares.splice(i, 1); const { a, b } = o; a.par = null; a.gesto = null; a.olha = null; a.cam = null;
    a.item = null; if (o.preso){ b.item = null; b.par = null; b.gesto = null; b.olha = null; b.cam = null; if (b.acao && b !== quem && o.volta && b.vaga !== o.volta && !b.desliza || (b.acao && b !== quem && o.volta && b.desliza)){ b.passos.splice(b.k, 0, { k: "ir", m: o.volta.m, v: o.volta.v }); } if (!b.acao) b.folga = 1.5; }
    if (a === quem) return; if (mot) this.falha(a, mot === "saiu" ? "saiu" : mot); else a.k++;
  }
  // quem está perto fazendo coisa de sala (comer, ver tevê, ler) vai trocando uma palavrinha
  conversinha(h){
    const G = this.gente, bom = p => !p.par && !p.desliza && !p.dormindo && p.faz && p.faz.soc; for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++){ const a = G[i], b = G[j]; if (!bom(a) || !bom(b) || dist(a, b) > 2.5 || lugar(a.x, a.z) !== lugar(b.x, b.z)) continue; const k = 13 / 60 * h; a.nec.social = clamp(a.nec.social + k, 0, 100); b.nec.social = clamp(b.nec.social + k, 0, 100); this.mexe(a, b, 2 / 60 * h, 0);
      if (a.fala <= 0 && b.fala <= 0 && this.sorte() < h * .11){ const [p, q] = this.sorte() < .5 ? [a, b] : [b, a]; p.fala = 2.6; q.fala = 0; p.com = q.id; q.com = p.id; q.ouve = this.e.min + 2.6; p.ouve = 0; this.pensa(p, ASSUNTOS[Math.floor(this.sorte() * ASSUNTOS.length)], 2.4); } }
  }

  // quanto da ação de agora já foi (0 a 1)
  andamento(p){
    if (!p.acao || !p.passos) return 0; if (this.longe) return p.foi || 0; if (p.par && p.par.a === p){ const o = p.par; return o.fase === "faz" ? clamp(o.t / JUNTOS[o.tipo].min, 0, 1) : 0; } if (p.dormindo) return clamp(p.nec.energia / 100, 0, 1);
    let tudo = 0, foi = 0; p.passos.forEach((s, i) => { const m = s.k === "faz" ? s.min : s.k === "par" ? JUNTOS[s.tipo].min : 0; tudo += m; if (i < p.k) foi += m; else if (i === p.k && s.k === "faz") foi += Math.min(s.t || 0, m); }); return tudo ? foi / tudo : 0;
  }

  // ---- o que a casa precisa saber pra se desenhar
  emUso(p){ const k = p.vaga ? p.vaga.m : p.usa ? p.usa.slice(0, p.usa.lastIndexOf(":")) : null; return k ? this.mv.get(k) || null : null; }
  uso(id){ return this.acesos.has("m" + id) || this.gente.some(p => !p.desliza && ((p.faz && p.faz.liga === id) || (p.passos && p.passos[p.k] && p.passos[p.k].liga === id))) ? 1 : 0; }
  luzes(){
    const r = this.acesos = new Set(), H = this.hora(), esc = this.escuro() && !(CO.semLuz(this) && !this.e.onde), zonas = new Set(), com = new Set(), dorme = new Set(); for (const p of this.gente){ if (p.faz && p.faz.tv && !p.desliza) r.add("m" + p.faz.tv); if (p.faz && p.faz.liga && !p.desliza) r.add("m" + p.faz.liga); const l = lugar(p.x, p.z); if (p.dormindo || AS.aSos(p) && p.tranca > 1) dorme.add(l); else { com.add(l); zonas.add(zonaEm(p.x, p.z)); } }
    for (const l of P.lampadas){ if (l.tv || !esc) continue; if (l.fogo ? com.has(l.comodo) && (H >= 17.6 || H < 1) : l.fora || l.sempre || (l.movel ? com.has(l.comodo) : zonas.has(l.zona) && !dorme.has(l.comodo))) r.add(l.id); } return r;
  }
  // tudo que o boneco precisa pra se mexer, num objeto só
  visual(p){
    const v = p.v || (p.v = {}), s = p.faz || {}, o = p.vaga, mov = p.vel > .02; v.x = p.x; v.z = p.z; v.y = p.y; if (p.sobe > .004){ v.y += p.sobe; v.x += Math.sin(p.ry) * p.sobe * .47; v.z += Math.cos(p.ry) * p.sobe * .47; } v.ry = p.ry; v.vel = p.vel; v.pose = mov ? "anda" : p.pose; v.gesto = mov ? null : p.gesto; v.item = p.item; v.h = o ? o.h : p.desliza && p.desliza.h ? p.desliza.h * (1 - Math.min(1, p.desliza.t / p.desliza.dur * .92)) : s.h || 0; if (o && o.t === "gangorra") v.y += Math.sin(this.angulo(o.m) || .12) * o.g.x; if (o && o.t === "rodagigante"){ const r = FR.roda(this, p, o); v.x += (r.x - o.g.x) * Math.cos(o.mv.ry); v.z -= (r.x - o.g.x) * Math.sin(o.mv.ry); v.y += r.y; } if (PI.nadando(p)){ const [d, g] = PI.raia(PI.relogio(p)); v.x += Math.sin(o.ry) * d; v.z += Math.cos(o.ry) * d; v.ry = o.ry + g; } v.fofo = o && o.fofo; v.trav = o ? o.g.trav || 0 : s.trav || 0; v.empurra = p.id === CA.DOCEIRA; const cc = p.dormindo ? CA.concha(this, p) : null; p.cola = cc ? (p.cola || 0) + (1 - (p.cola || 0)) * .05 : 0; v.concha = cc && p.cola > .02 ? cc : null; if (v.concha){ const w = -Math.sign(o.g.x) * (Math.abs(o.g.x) - (cc.maior ? .2 : .12)) * p.cola; v.x += Math.cos(p.ry) * w; v.z -= Math.sin(p.ry) * w; } v.ang = o && o.pose === "balanco" ? this.angulo(o.m) : 0; v.sem = p.i; v.curva = p.f.fase === "idoso" ? 1 : 0; v.fala = p.fala > 0; v.humor = p.gesto ? null : this.humor(p) / 100; v.coberto = !!(o && o.pose === "deita" && CAT[o.mv.t].coberta && p.dormindo && !p.desliza); v.olhaK = null; v.chaoY = chao(p.x, p.z); v.leva = !ehBebe(p) && this.gente.some(q => q.colo === p.id); if (ehBebe(p)) BB.visual(this, p, v); const O = p.par, luta = !!O && p.gesto === "briga" && !!O.saidas && O.t < BRIGA.rola; v.luta = luta ? O.t : null; v.rapido = luta ? 15 : 0; if (luta){ v.lado = p === O.a ? 0 : 1; v.meio = O.g; v.saidas = O.saidas; }
    let q = (p.olha && this.de.get(p.olha)) || (s.olhaPar && this.de.get(s.olhaPar)); if (!q && (p.fala > 0 || p.ouve > this.e.min) && p.com){ q = this.de.get(p.com); v.olhaK = .8; } if (!q && !p.acao && !mov){ let md = 3.2; for (const g of this.gente) if (g !== p && dist(g, p) < md && lugar(g.x, g.z) === lugar(p.x, p.z)){ md = dist(g, p); q = g; } v.olhaK = .5; }
    if (q){ const oq = q.vaga; v.olha = v._o || (v._o = [0, 0, 0]); v.olha[0] = q.x; v.olha[2] = q.z; v.olha[1] = q.y + topo(q) - (oq ? oq.pose === "senta" ? .36 : oq.pose === "chao" ? .62 : 0 : 0); } else if (s.tv && this.mv.has(s.tv)){ const T = this.mv.get(s.tv); v.olha = v._o || (v._o = [0, 0, 0]); v.olha[0] = T.x; v.olha[1] = .95; v.olha[2] = T.z; v.olhaK = .75; } else v.olha = null; if (luta) v.olha = null; if (v.concha){ v.pose = "concha"; v.olha = null; } return v;
  }
}
