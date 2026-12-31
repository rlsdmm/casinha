// Casinha 3D · o diretor do som: olha a cena e decide o que toca, de onde vem e com que força. Vale igual pra quem simula e pra quem só assiste (jogando a dois), porque só olha o que está acontecendo.
//  · nada toca antes do primeiro toque na tela (o navegador não deixa) · tempo parado cala a casa · na velocidade máxima ninguém fala
import { pequeno } from "./fases.js?v=32";
import { guardado, hash, clamp } from "./base.js?v=32";
import { genero } from "./lacos.js?v=32";
import { lugarDoCarro, VAGA } from "./carro.js?v=32";
import { lugar } from "./planta.js?v=32";
import { Oficina, VOZES, COISAS, TOQUES, continuo, Musica } from "./sons.js?v=32";

const PADRAO = { on: 1, casa: .8, vozes: .7, musica: .6 }, NADA = {}, NADA_L = [], MAX = 9;
// recados: o desenho do recado já diz o clima dele
const DO_AVISO = { moeda: "moeda", estrela: "festa", trofeu: "festa", alianca: "coracao", coracao: "coracao", beijo: "coracao", flores: "coracao", fogo: "perigo", mascara: "perigo", distintivo: "recado", pata: "recado", extintor: "recado", nuvem: "triste", coracaopartido: "triste", duvida: "nao", relogio: "nao", raio: "nao" };
// gestos que se repetem: [som, de quanto em quanto tempo]
const GESTO = { corta: ["corta", .3], cozinha: ["mexe", .75], come: ["mastiga", 1.1], bebe: ["gole", 1.7], escova: ["escova", .27], digita: ["digita", .17], fliper: ["jogo", .5], le: ["pagina", 7], pinta: ["pincel", .75], esfrega: ["esfrega", .5], varre: ["esfrega", .62], conserta: ["ferramenta", .55], arruma: ["pano", .9], palmas: ["palma", .33], brinca: ["bloco", .8], espirra: ["espirra", 1.5], briga: ["soco", .28], celular: ["bip", .7], dorme: ["respira", 4.4], pega: ["pega", 99], enrola: ["mexe", .9], lambe: null, bbrinca: ["bloco", 1.1], sopra: ["sopro", 99], cheira: ["cheira", 1.6], choque: ["choque", 99], abraca: ["pano", 99], espreguica: null };
const VOZ = { ri: ["ri", 2.4], viva: ["viva", 2.2], surpresa: ["oh", 99], espanto: ["susto", 2.6], triste: ["suspiro", 4], chora: ["choro", 2.2], bchora: ["choro", 1.5], bmexe: ["oi", 9], bbrinca: ["ri", 6], levanta: ["ri", 3], nina: ["lalala", 3.2], regra: ["bravo", 4], espreguica: ["bocejo", 99], aceno: ["oi", 5], abraco: ["hmm", 99], cafune: ["hmm", 4], beijo: ["beijo", 1.3], emburra: ["bravo", 5], derrete: ["suspiro", 5] };
const FALANDO = new Set(["fala", "fofoca", "paquera", "verdades", "provoca", "bravo", "joelho", "alianca", "flores"]); // em cena, é o gesto que diz quem está com a palavra
const JEITO = { verdades: "brava", reclamar: "brava", provocar: "brava", fofocar: "segredo", paquerar: "doce", cantada: "doce", beijar: "doce", namorar: "doce", pedircasamento: "doce", casar: "doce", consolar: "doce", cuidargripe: "doce", cafune: "doce", desculpa: "triste", terminar: "triste", piada: "alegre", cumprimentar: "alegre", brincarjunto: "alegre", elogiar: "alegre" };

class Som {
  constructor(){ this.P = Object.assign({}, PADRAO); try { Object.assign(this.P, JSON.parse(guardado.le("som") || "{}")); } catch (e){} this.c = null; this.vivos = new Map(); this.gente = new Map(); this.portas = new Map(); this.falta = {}; this.ultimo = {}; }
  // o navegador só libera o som depois que a pessoa mexe em alguma coisa
  acorda(){
    if (!this.P.on || document.hidden) return; if (this.c){ if (this.c.state !== "running") this.c.resume().catch(() => {}); return; } const X = window.AudioContext || window.webkitAudioContext; if (!X) return;
    try { const c = this.c = new X({ latencyHint: "interactive" }); this.mestre = c.createGain(); this.mestre.gain.value = 0; const k = c.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 6; this.mestre.connect(k); k.connect(c.destination); this.bus = {}; for (const b of ["casa", "vozes", "musica"]){ this.bus[b] = c.createGain(); this.bus[b].connect(this.mestre); } this.o = new Oficina(c); this.volumes(); if (c.state !== "running") c.resume().catch(() => {}); } catch (e){ this.c = null; this.P.on = 0; console.warn("sem som", e); }
  }
  liga(G){
    this.G = G; for (const t of ["pointerup", "keydown", "touchend"]) addEventListener(t, () => this.acorda(), { capture: true, passive: true });
    document.addEventListener("visibilitychange", () => { if (!this.c) return; if (document.hidden) this.c.suspend().catch(() => {}); else this.acorda(); });
    document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("button"); if (b && !b.disabled) this.toque(b.getAttribute("aria-disabled") === "true" ? "nao" : b.getAttribute("aria-haspopup") ? "abre" : "clique"); }, true);
  }
  volumes(){ if (!this.c) return; const t = this.c.currentTime; for (const b in this.bus) this.bus[b].gain.setTargetAtTime(Math.pow(this.P[b], 1.6) * 3.4, t, .04); this.mestre.gain.setTargetAtTime(this.P.on ? .9 : 0, t, .05); }
  ajusta(k, v){ this.P[k] = v; guardado.grava("som", JSON.stringify(this.P)); if (k === "on" && v) this.acorda(); this.volumes(); if (k === "on" && !v && this.c) setTimeout(() => { if (!this.P.on) this.c.suspend().catch(() => {}); }, 400); }
  prova(k){ if (!this.pronto) return; const t = this.c.currentTime + .02; if (k === "vozes") VOZES.fala(this.o, this.bus.vozes, t, { tom: 205, boca: 1.15, jeito: "alegre" }); else if (k === "musica") [60, 64, 67, 72].forEach((n, i) => this.o.tecla(this.bus.musica, t + i * .13, { f: 440 * Math.pow(2, (n - 69) / 12), v: .2 })); else COISAS.porta(this.o, this.bus.casa, t); }
  get pronto(){ return !!this.c && !!this.P.on && this.c.state === "running"; }
  // ---- sons da tela: sem lugar, sempre no mesmo volume. O mesmo som não encavala
  toque(n){ if (!this.pronto || !TOQUES[n]) return; const t = this.c.currentTime; if (t - (this.ultimo[n] || -1) < (n === "clique" ? .04 : .35)) return; this.ultimo[n] = t; TOQUES[n](this.o, this.bus.casa, t + .005, NADA); }
  aviso(ic, texto){ this.toque(/realizou o sonho|se formou em|promovid|virou adult/i.test(texto) ? "festa" : ic === "estrela" ? "recado" : DO_AVISO[ic] || "recado"); }
  // ---- sons de um lugar da casa: mais forte de perto, e do lado certo da tela
  onde(x, z){ const c = this.G.cam, dx = x - c.x, dz = z - c.z, r = Math.hypot(dx, dz) / (c.d * .35 + 2.2); return [Math.pow(clamp(13 / c.d, .28, 1), .75) / (1 + r * r), clamp((dx * Math.cos(c.az) - dz * Math.sin(c.az)) / (c.d * .42), -.75, .75)]; }
  saida(x, z, bus, v = 1){ const [k, lado] = this.onde(x, z); if (k * v < .035) return null; const c = this.c, g = c.createGain(); g.gain.value = k * v; if (c.createStereoPanner){ const p = c.createStereoPanner(); p.pan.value = lado; g.connect(p); p.connect(this.bus[bus]); } else g.connect(this.bus[bus]); return g; }
  temAlarme(v){ return v.moveis.some(m => m.t === "alarme"); }
  coisa(n, x, z, a = NADA, v = 1){ const s = this.saida(x, z, "casa", v); if (s) COISAS[n](this.o, s, this.c.currentTime + .01, a); }
  voz(n, p, a, v = 1){ const s = this.saida(p.x, p.z, "vozes", v); return s ? VOZES[n](this.o, s, this.c.currentTime + .01, Object.assign({}, this.garganta(p), a)) || .3 : .5; }
  // cada pessoa tem a própria voz, sempre a mesma
  dizOi(f){ this.acorda(); if (!this.pronto) return; VOZES.oi(this.o, this.bus.vozes, this.c.currentTime + .03, Object.assign({ jeito: "alegre" }, this.garganta({ id: f.id, f }))); }
  garganta(p){ const f = p.f, h = hash(p.id) % 100 / 100, cr = pequeno(f), ela = genero(f) === "a", k = (f.fase === "idoso" ? .9 : 1) * [.84, 1, 1.2][(f.voz || 0) + 1]; if (f.idade === "bebe") return { tom: 420 + h * 60, boca: 1.45 }; return { tom: (cr ? 285 + h * 60 : ela ? 188 + h * 52 : 104 + h * 38) * k, boca: cr ? 1.28 : ela ? 1.12 + h * .06 : .94 + h * .08 }; }
  cada(k, seg, dt){ const t = this.falta[k] = (this.falta[k] === undefined ? 0 : this.falta[k]) - dt; if (t > 0) return false; this.falta[k] = seg * (.88 + Math.random() * .24); return true; }

  // ---- cada quadro
  passo(dt, modo){
    if (!this.pronto) return; const G = this.G, v = G.vida; this.t = (this.t || 0) + dt; this.quer = new Map();
    if (modo === "vida"){ const fator = v.travado ? 0 : v.fator(); if (fator > 0 && !document.querySelector("dialog[open]#comeco")) this.casa(dt, v, fator); this.ambiente(dt, v); }
    else this.pede("musica", "obra", null, "musica", 1.1);
    this.mistura();
  }
  // um som que não para: enquanto alguém pedir ele fica, depois some devagar
  pede(k, nome, em, bus, v = 1){ const [q, lado] = em ? this.onde(em.x, em.z) : [1, 0], a = this.quer.get(k); if (q * v < .02) return; if (!a || a.v < q * v) this.quer.set(k, { nome, bus, v: q * v, lado }); }
  mistura(){
    const c = this.c, t = c.currentTime, Q = [...this.quer].sort((a, b) => b[1].v - a[1].v).slice(0, MAX), S = new Map(Q);
    for (const [k, m] of this.vivos) if (!S.has(k) || S.get(k).nome !== m.nome){ m.som.para ? m.som.para(t) : m.som.g.gain.setTargetAtTime(0, t, m.som.T ? .35 : .12); const p = m.pan; setTimeout(() => { try { m.som.g.disconnect(); if (p) p.disconnect(); } catch (e){} }, 2600); this.vivos.delete(k); }
    for (const [k, q] of S){ let m = this.vivos.get(k); if (!m){ const pan = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); pan.connect(this.bus[q.bus]); m = { nome: q.nome, pan, som: q.bus === "musica" ? new Musica(this.o, pan, q.nome) : continuo(this.o, pan, q.nome) }; this.vivos.set(k, m); } m.som.g.gain.setTargetAtTime(q.v, t, .15); if (m.pan.pan) m.pan.pan.setTargetAtTime(q.lado, t, .1); if (m.som.passo) m.som.passo(); }
  }
  ambiente(dt, v){
    const h = v.hora(), dia = h > 6 && h < 18.3, on = v.fator() > 0 && !v.travado; this.pede("ar", "ar", null, "casa", dia ? .5 : .4); const C = this.G.ceu, k = C && C.agora; if (k && k.f > .03) this.pede("ceu", k.k === "neve" ? "vento" : "chuva", null, "casa", k.k === "neve" ? .5 * k.f : (k.k === "temporal" ? 1.25 : .85) * k.f); if (!on) return; if (C && C.troa > 0 && (C.troa -= dt) <= 0) this.coisa("trovao", this.G.cam.x, this.G.cam.z, NADA, 1.1); if (k && (k.f > .2 || k.neve > .5)) return; if (dia ? this.cada("passaro", h < 10 ? 3.6 : 7, dt) : (h > 19 || h < 5) && this.cada("grilo", 1.5, dt)) this.coisa(dia ? "passaro" : "grilo", this.G.cam.x + (Math.random() - .5) * 14, this.G.cam.z + (Math.random() - .5) * 8, NADA, .8);
  }
  casa(dt, v, fator){
    const G = this.G, e = v.e, calmo = fator > 1.5 ? .6 : 1, vozes = fator < 5, vistos = new Set();
    for (const p of v.gente){
      vistos.add(p.id); let M = this.gente.get(p.id); const f = p.faz || NADA, b = G.bonecos.get(p.id), a = p.acao && p.acao.a, anda = p.vel > .02, novo = !M; if (novo) this.gente.set(p.id, M = { g: p.gesto, pe: 0, a, priv: 0 });
      // passos: junto com o pé do boneco
      if (anda && b){ const n = Math.floor(b.fase / Math.PI); if (n !== M.pe){ M.pe = n; if (this.cada("pe" + p.id, .16, dt)) this.coisa("passo", p.x, p.z, { fora: lugar(p.x, p.z) < 0 }, (p.idade === "bebe" ? .3 : p.idade === "crianca" ? .6 : .8) * calmo); } } if (this.falta["pe" + p.id] > 0) this.falta["pe" + p.id] -= dt;
      const g = anda || p.desliza ? null : p.gesto, k = p.id + g, trocou = !novo && g !== M.g; if (trocou) delete this.falta["g" + k];
      const S = g && GESTO[g]; if (S && this.cada("g" + k, S[1] * (g === "digita" ? .4 + Math.random() * 1.3 : 1), dt)) this.coisa(g === "come" && f.item === "pipoca" || f.item === "maca" ? "crocante" : g === "digita" && a === "jogar" && Math.random() < .06 ? "ponto" : S[0], p.x, p.z, NADA, calmo);
      const W = g && VOZ[g]; if (vozes && W && this.cada("v" + k, W[1], dt)) this.voz(W[0], p, NADA, W[1] > 90 || trocou ? .9 : .7); if (a === "parabens" && vozes && g === "palmas" && this.cada("canta" + p.id, 2.1, dt)) this.voz("lalala", p, NADA, .7);
      // conversa: uma frase de cada vez, no jeito do assunto
      const O = p.par, fala = !W && g !== "beijo" && (p.fala > 0 || !!O && O.fase !== "chega" && FALANDO.has(g)); if (fala && vozes && (M.cala || 0) <= this.t){ const j = g === "bravo" || g === "verdades" || g === "provoca" ? "brava" : O && JEITO[O.tipo] || "calma"; M.cala = this.t + this.voz("fala", p, { jeito: j }, .9) + .25 + Math.random() * .5; }
      if (g === "sino" && trocou) this.coisa("campainha", p.x, p.z, NADA, 1.6); if (a === "bombeiros" || a === "tecnico") if (g === "celular" && trocou) this.coisa("liga", p.x, p.z);
      // o que não para enquanto a pessoa está ali
      if (p.id === "doceira" && !p.some) this.pede("carrinho", "caixinha", p, "musica", 1.2 * calmo);
      if (f.som === "agua" || g === "lava") this.pede("ag" + p.id, "torneira", p, "casa", calmo); if (g === "banho" || f.vapor && f.t < 6) this.pede("ag" + p.id, "chuveiro", p, "casa", calmo); if (g === "rega") this.pede("ag" + p.id, "regador", p, "casa", calmo); if (g === "cozinha") this.pede("fr" + p.id, "fritura", p, "casa", calmo); if (g === "apaga") this.pede("ex", "extintor", p, "casa"); if (g === "aquece") this.pede("la", "fogo", p, "casa", .5);
      if (f.tv || g === "tv"){ const T = f.tv && v.mv.get(f.tv) || p; if (this.cada("tv" + (f.tv || p.id), 1.7, dt)) this.tv(T, calmo); }
      if (f.musica && !anda){ const m = f.musica === "eu" ? p : v.mv.get(f.musica) || p; this.pede("mu" + (f.musica === "eu" ? p.id : f.musica), g === "piano" ? "piano" : g === "violao" ? "violao" : f.tom || "radio", m, "musica", 1.1 * calmo); } if (O && O.fase === "faz" && p === O.a && (O.tipo === "dancarjunto" || O.tipo === "casar")) this.pede("mupar", "lenta", p, "musica", 1);
      const pose = p.vaga && p.vaga.pose; if (!anda && !p.desliza && pose === "balanco" && this.cada("ba" + p.id, 1.15, dt)) this.coisa("range", p.x, p.z, { volta: (M.volta = !M.volta) }); if (!anda && !p.desliza && a === "pulacama" && p.vaga && this.cada("mo" + p.id, .62, dt)) this.coisa("mola", p.x, p.z);
      if (M.priv && a === "xixi" && !f.priv) this.coisa("descarga", p.x, p.z); if (f.festa && !M.festa) this.coisa("confete", p.x, p.z, NADA, 1.3); M.festa = f.festa; M.priv = f.priv; M.g = g; M.a = a;
    }
    for (const id of this.gente.keys()) if (!vistos.has(id)){ this.gente.delete(id); for (const k in this.falta) if (k.includes(id)) delete this.falta[k]; }
    for (const p of G.casa.portas){ const k = p.k > .5, a = this.portas.get(p.chave); if (a !== undefined && a !== k) this.coisa(k ? "porta" : "fecha", p.x, p.z, NADA, .8); this.portas.set(p.chave, k); }
    if (e.comida && !this.mesa && this.mesa !== undefined && G.efeitos.quente) this.coisa("pratos", G.efeitos.quente[0], G.efeitos.quente[2]); this.mesa = !!e.comida;
    if (!e.onde) for (const m in e.pocas || NADA){ const q = e.pocas[m]; if (this.cada("po" + m, 1.3, dt)) this.coisa("gota", q.x, q.z); }
    if (e.saiu){ const L = lugarDoCarro(e); if (L && L.v > .05 && this.cada("motor", .3, dt)) this.coisa("motor", L.x, VAGA.z, null, 1); if (e.saiu.fase !== this.fc && e.saiu.fase === "fora" && this.fc) this.coisa("buzina", VAGA.x, VAGA.z, null, 1); } this.fc = e.saiu ? e.saiu.fase : "";
    if (!e.onde && e.bic) for (const q of e.bpos || NADA_L){ const b = e.bic.find(x => x.id === q[0]); if (!b) continue; const cao = b.e === "cachorro", g = { g: 1 + ((b.c * 7 + b.id.charCodeAt(1)) % 5 - 2) * .06 }, k = q[0]; if (q[5] === "late"){ if (this.cada("bl" + k, .85, dt)) this.coisa("late", q[1], q[2], g, .9); } else if (q[5] === "pede" || q[5] === "festa"){ if (this.cada("bl" + k, cao ? 2.6 : 3.4, dt)) this.coisa(cao ? "late" : "mia", q[1], q[2], cao ? { g: g.g * 1.25 } : g, cao ? .5 : .8); } else if (q[5] === "mimo" && !cao){ if (this.cada("bl" + k, .56, dt)) this.coisa("ronrona", q[1], q[2], g, .8); } else if (q[5] === "come"){ if (this.cada("bl" + k, .5, dt)) this.coisa("croc", q[1], q[2], g, .7); } }
    const RB = !e.onde && e.roubo; if (RB && RB.sab && this.temAlarme(v) && this.cada("alarme", 2.2, dt)) this.coisa("alarme", 6, 6, NADA, .9); if (RB && RB.pol && this.pol !== RB.pol) this.coisa("sirene", G.cam.x + 5, G.cam.z + 8, NADA, .9); this.pol = RB ? RB.pol : null;
    const F = !e.onde && e.fogo; if (F){ let forte = 0; for (const f of F.f){ const m = v.mv.get(f.m); if (!m) continue; forte = Math.max(forte, f.k); this.pede("fo" + f.m, "fogo", m, "casa", .6 + f.k); if (this.cada("es" + f.m, .16, dt)) this.coisa("estalo", m.x, m.z); } const m = v.mv.get(F.f[0] && F.f[0].m); if (m && this.cada("alarme", 3.4, dt)) this.coisa("alarme", m.x, m.z, NADA, .9); if (F.bomb && this.bomb !== F.bomb) this.coisa("sirene", G.cam.x + 5, G.cam.z + 8, NADA, .9); this.bomb = F.bomb; }
  }
  // a televisão: gente falando abafado, lá de dentro da caixa
  tv(m, k){ const s = this.saida(m.x, m.z, "casa", .5 * k); if (!s) return; const c = this.c, b = c.createBiquadFilter(), t = c.currentTime + .01; b.type = "bandpass"; b.frequency.value = 950; b.Q.value = .8; b.connect(s); const r = Math.random(); if (r < .16) [67, 72, 76].forEach((n, i) => this.o.tecla(b, t + i * .14, { f: 440 * Math.pow(2, (n - 69) / 12), v: .3, d: .5 })); else if (r < .26) this.o.chiado(b, t, { f: 1500, q: .5, d: 1.1, a: .25, v: .35 }); else VOZES.fala(this.o, b, t, { tom: r < .6 ? 125 : 205, boca: r < .6 ? 1 : 1.15, v: .5, jeito: r > .85 ? "alegre" : "calma" }); }
}
export const som = new Som();
