// Casinha 3D · os instrumentos: todo som do jogo é feito na hora, por conta, sem nenhum arquivo. Aqui só se fabrica; quem decide o que toca é som.js.
//  · o = Oficina(contexto) · cada receita é (o, s, t, x): s = saída, t = quando, x = ajustes ({ tom, h, ... })
import { clamp } from "./base.js?v=29";

const R = Math.random, var1 = (k = .06) => 1 + (R() - .5) * 2 * k;
export const hz = n => 440 * Math.pow(2, (n - 69) / 12); // nota (60 = dó do meio) em hertz
export class Oficina {
  constructor(ctx){
    this.c = ctx; const n = Math.floor(ctx.sampleRate * 2), b = this.branco = ctx.createBuffer(1, n, ctx.sampleRate), m = this.marrom = ctx.createBuffer(1, n, ctx.sampleRate), B = b.getChannelData(0), M = m.getChannelData(0); let u = 0;
    for (let i = 0; i < n; i++){ B[i] = R() * 2 - 1; u = (u + .02 * B[i]) / 1.02; M[i] = u * 3.2; } for (let i = 0; i < 2000; i++){ const k = i / 2000; M[n - 2000 + i] = M[n - 2000 + i] * (1 - k) + M[i] * k; } // a emenda do chiado não estala
    this.voz = ctx.createPeriodicWave(new Float32Array(24), Float32Array.from({ length: 24 }, (_, i) => i ? 1 / Math.pow(i, 1.15) : 0));
  }
  // subida e descida do volume
  env(s, t, a, d, v){ const g = this.c.createGain(), p = g.gain; p.setValueAtTime(.0001, t); p.exponentialRampToValueAtTime(Math.max(v, .0002), t + a); p.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(s); return g; }
  // sopro de voz: sobe, segura e solta
  fole(s, t, d, v){ const g = this.c.createGain(), p = g.gain; p.setValueAtTime(0, t); p.linearRampToValueAtTime(v, t + .022); p.linearRampToValueAtTime(v * .75, t + d * .7); p.linearRampToValueAtTime(0, t + d + .03); g.connect(s); return g; }
  // uma nota: f = altura, f2 = pra onde escorrega, corte = abafa acima disso
  nota(s, t, { f, f2, d = .2, a = .004, v = .3, tipo = "sine", corte, vib = 0 }){
    const o = this.c.createOscillator(), g = this.env(s, t, a, d, v); if (tipo === "voz") o.setPeriodicWave(this.voz); else o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + d * .8);
    if (corte){ const c = this.c.createBiquadFilter(); c.type = "lowpass"; c.frequency.value = corte; o.connect(c); c.connect(g); } else o.connect(g); if (vib){ const l = this.c.createOscillator(), q = this.c.createGain(); l.frequency.value = 5.2; q.gain.value = f * vib; l.connect(q); q.connect(o.frequency); l.start(t); l.stop(t + a + d); } o.start(t); o.stop(t + a + d + .02);
  }
  // um sopro, uma batida seca, um arranhão: chiado passando por um filtro
  chiado(s, t, { f = 1000, f2, q = 1, d = .1, a = .002, v = .3, tipo = "bandpass", marrom }){
    const b = this.c.createBufferSource(), c = this.c.createBiquadFilter(); b.buffer = marrom ? this.marrom : this.branco; b.loop = true; c.type = tipo; c.Q.value = q; c.frequency.setValueAtTime(f, t); if (f2) c.frequency.exponentialRampToValueAtTime(f2, t + a + d); b.connect(c); c.connect(this.env(s, t, a, d, tipo === "bandpass" && !marrom ? v * 2.2 : v)); b.start(t, R() * 1.8); b.stop(t + a + d + .02);
  }
  // corda dedilhada: um chiadinho curto dando voltas e perdendo o brilho. Feita uma vez, serve pra qualquer altura
  corda(s, t, { f, v = .4, d = 1.6 }){
    if (!this.fio){ const sr = this.c.sampleRate, N = Math.round(sr / 196), n = Math.floor(sr * 2), b = this.fio = this.c.createBuffer(1, n, sr), D = b.getChannelData(0); let y = 0; for (let i = 0; i < N; i++){ y = y * .45 + (R() * 2 - 1) * .55; D[i] = y; } for (let i = N; i < n; i++) D[i] = (D[i - N] * .5 + D[i - N + 1] * .5) * .9965; let m = 0; for (let i = 0; i < n; i++){ m += (D[i] - m) * .002; D[i] -= m; } this.fioHz = sr / (N - .5); }
    const b = this.c.createBufferSource(), g = this.c.createGain(); b.buffer = this.fio; b.playbackRate.value = f / this.fioHz; g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(.0001, t + d * .3, d * .3); b.connect(g); g.connect(s); b.start(t); b.stop(t + d);
  }
  tecla(s, t, { f, v = .3, d = 1.3 }){ this.nota(s, t, { f, d, v, a: .003 }); this.nota(s, t, { f: f * 2.001, d: d * .55, v: v * .34, a: .002 }); this.nota(s, t, { f: f * 3.004, d: d * .3, v: v * .14, a: .002 }); this.chiado(s, t, { f: 1800, d: .02, v: v * .12 }); }
  sininho(s, t, { f, v = .2, d = 1 }){ this.nota(s, t, { f, d, v }); this.nota(s, t, { f: f * 2.76, d: d * .4, v: v * .3 }); }
  // ---- gente: uma sílaba inventada. Duas ressonâncias fazem a vogal; o tamanho da boca vem em x.boca (criança tem a boca menor)
  silaba(s, t, { f, f2, v = .3, d = .13, vogal, cons, boca = 1 }){
    const V = VOGAIS[vogal || LETRAS[Math.floor(R() * 5)]], c = this.c, o = c.createOscillator(), g = this.fole(s, t, d, boca > 1.22 ? v * .5 : v); o.setPeriodicWave(this.voz); o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f2 || f * .94, t + d);
    for (const [i, F] of V.entries()){ const b = c.createBiquadFilter(), k = c.createGain(); b.type = "bandpass"; b.frequency.setValueAtTime(F * boca * (cons === "m" ? .7 : 1), t); b.frequency.linearRampToValueAtTime(F * boca, t + .045); b.Q.value = 5 + i * 2; k.gain.value = [2.6, 1.7, .6][i]; o.connect(b); b.connect(k); k.connect(g); } o.start(t); o.stop(t + d + .06);
    if (cons === "p") this.chiado(s, t - .012 > 0 ? t - .012 : t, { f: 900, d: .018, v: v * .5 }); else if (cons === "t") this.chiado(s, t, { f: 3600, d: .02, v: v * .4 }); else if (cons === "s") this.chiado(s, t, { f: 5200, d: .06, v: v * .22, q: 2 });
  }
}
const VOGAIS = { a: [780, 1250, 2600], e: [480, 1850, 2550], i: [310, 2250, 2950], o: [460, 850, 2500], u: [330, 720, 2300] }, LETRAS = ["a", "e", "i", "o", "u"], CONS = ["p", "t", "s", "m", "", "m"], qual = a => a[Math.floor(R() * a.length)];

// ---- a língua inventada da casinha. x = { tom, boca, jeito }: calma, alegre, brava, triste, segredo, pergunta. Devolve quanto dura
export function frase(o, s, t, x = {}){
  const J = { calma: [1, .145, .07, 1], alegre: [1.16, .125, .15, 1.1], brava: [1.02, .105, .12, 1.15], triste: [.88, .22, .04, .7], segredo: [1.05, .11, .05, .5], doce: [1.06, .17, .1, .8] }[x.jeito || "calma"], n = x.n || 3 + Math.floor(R() * 5), fim = R() < .3 ? 1.22 : .86; let u = 0;
  for (let i = 0; i < n; i++){ const k = n > 1 ? i / (n - 1) : 0, f = x.tom * J[0] * (1 + Math.sin(k * 5 + x.tom) * J[2]) * (k > .75 ? fim : 1) * var1(.05), d = J[1] * var1(.25) * (i === n - 1 ? 1.5 : 1); o.silaba(s, t + u, { f, f2: x.jeito === "brava" ? f * .82 : f * (k > .75 && fim > 1 ? 1.1 : .95), v: (x.v || .3) * J[3], d, cons: qual(CONS), boca: x.boca }); u += d * (x.jeito === "brava" ? .9 : .95) + (R() < .16 ? .09 : .012); }
  return u;
}
const ai = (o, s, t, x, L) => { let u = 0; for (const [vogal, k, k2, d, v = 1, cons = "", pausa = 0] of L){ o.silaba(s, t + u, { f: x.tom * k, f2: x.tom * k2, vogal, d, cons, v: (x.v || .3) * v, boca: x.boca }); u += d + pausa; } return u; };
export const VOZES = {
  fala: frase,
  ri(o, s, t, x){ const n = 3 + Math.floor(R() * 4), v = qual(["a", "e", "i"]); for (let i = 0; i < n; i++){ const k = 1.35 - i * .07; o.chiado(s, t + i * .15, { f: 1700 * (x.boca || 1), d: .04, v: .05 }); o.silaba(s, t + i * .15 + .025, { f: x.tom * k, f2: x.tom * k * .85, vogal: v, d: .085, v: (x.v || .3) * (1 - i * .09), boca: x.boca }); } return n * .15; },
  viva: (o, s, t, x) => ai(o, s, t, x, [["u", 1.1, 1.25, .13, .8], ["u", 1.4, 1.9, .42, 1.1]]),
  oi: (o, s, t, x) => ai(o, s, t, x, [["o", 1.1, 1.35, .13], ["i", 1.35, 1.05, .22]]),
  oh: (o, s, t, x) => ai(o, s, t, x, [["o", 1.2, 1.65, .3]]),
  susto: (o, s, t, x) => ai(o, s, t, x, [["a", 1.7, 1.95, .14, 1.1, "", .04], ["a", 1.8, 1.3, .34, 1]]),
  bocejo: (o, s, t, x) => ai(o, s, t, x, [["a", .95, 1.2, .5, .5], ["o", 1.15, .72, .75, .45]]),
  suspiro(o, s, t, x){ o.chiado(s, t, { f: 1300, f2: 600, d: .7, a: .12, v: .05 }); return ai(o, s, t + .05, x, [["a", 1, .72, .55, .4]]); },
  choro: (o, s, t, x) => ai(o, s, t, x, [["u", 1.2, 1.05, .22, .5, "", .06], ["u", 1.25, 1.02, .2, .5, "", .07], ["u", 1.15, .8, .4, .5]]),
  hmm: (o, s, t, x) => ai(o, s, t, x, [["u", .95, 1.08, .16, .5, "m"], ["u", 1.08, .85, .3, .5, "m"]]),
  bravo: (o, s, t, x) => ai(o, s, t, x, [["u", .85, .7, .35, .7, "m"]]),
  beijo(o, s, t){ o.chiado(s, t, { f: 1500, f2: 3800, q: 5, d: .06, a: .02, v: .28 }); o.nota(s, t + .07, { f: 700, f2: 1500, d: .035, v: .1 }); return .15; },
  lalala(o, s, t, x){ return ai(o, s, t, x, [[1, 1], [1.122, 1.122], [1.26, 1.26], [1, 1], [1.335, 1.335], [1.26, 1.2]].map(([a, b], i) => ["a", a, b, i > 3 ? .3 : .17, .7, "t", .02])); }
};

// ---- coisas da casa: uma batida, um gole, uma folha virando
export const COISAS = {
  passo(o, s, t, x){ const v = .16 * var1(.25); if (x.fora) o.chiado(s, t, { f: 1500 * var1(.2), q: .7, d: .075, a: .012, v: v * .55 }); else { o.nota(s, t, { f: 130 * var1(.12), f2: 70, d: .05, v: v * 1.3 }); o.chiado(s, t, { f: 900 * var1(.2), d: .025, v: v * .6 }); } },
  porta(o, s, t){ o.chiado(s, t, { f: 480, d: .05, v: .22 }); for (let i = 0; i < 5; i++) o.nota(s, t + .06 + i * .045 * var1(.2), { f: 260 + i * 34, f2: 280 + i * 40, tipo: "sawtooth", d: .035, v: .022, corte: 1300 }); },
  fecha(o, s, t){ o.nota(s, t, { f: 105, f2: 58, d: .11, v: .4 }); o.chiado(s, t, { f: 520, d: .05, v: .26 }); o.chiado(s, t + .05, { f: 2300, d: .015, v: .1 }); },
  campainha(o, s, t){ o.sininho(s, t, { f: 659.3, v: .3, d: 1.1 }); o.sininho(s, t + .42, { f: 523.3, v: .3, d: 1.5 }); },
  descarga(o, s, t){ o.chiado(s, t, { f: 900, f2: 420, q: .6, d: 1.7, a: .15, v: .3 }); o.chiado(s, t + .3, { f: 320, f2: 160, q: 2, d: 1.4, a: .2, v: .3, marrom: 1 }); for (let i = 0; i < 6; i++) o.nota(s, t + 1.2 + i * .11 * var1(.3), { f: 240 * var1(.3), f2: 420, d: .06, v: .05 }); },
  corta(o, s, t){ o.nota(s, t, { f: 330 * var1(.1), f2: 170, d: .04, v: .24 }); o.chiado(s, t, { f: 2200, d: .022, v: .2 }); },
  mexe(o, s, t){ o.chiado(s, t, { f: 2600, f2: 1900, q: 3, d: .16, a: .04, v: .07 }); if (R() < .3) o.sininho(s, t + .1, { f: 1900 * var1(.08), v: .025, d: .2 }); },
  pega(o, s, t){ o.chiado(s, t, { f: 700, d: .05, v: .14 }); o.nota(s, t + .01, { f: 210, f2: 150, d: .05, v: .12 }); },
  pratos(o, s, t){ for (let i = 0; i < 4; i++) o.sininho(s, t + i * .13 * var1(.3), { f: 1650 * var1(.16), v: .07, d: .28 }); },
  mastiga(o, s, t){ for (let i = 0; i < 2; i++) o.chiado(s, t + i * .17, { f: 1150 * var1(.25), q: 1.3, d: .055, a: .012, v: .09 }); if (R() < .3) o.sininho(s, t + .4, { f: 2100 * var1(.1), v: .03, d: .15 }); },
  crocante(o, s, t){ for (let i = 0; i < 4; i++) o.chiado(s, t + i * .045 * var1(.3), { f: 3000 * var1(.3), q: 2, d: .02, v: .1 }); },
  gole(o, s, t){ for (let i = 0; i < 2; i++) o.nota(s, t + i * .3, { f: 190, f2: 340, d: .07, a: .02, v: .15 }); },
  escova(o, s, t){ o.chiado(s, t, { f: 4300, q: 1.4, d: .07, a: .03, v: .07 }); o.chiado(s, t + .12, { f: 3600, q: 1.4, d: .07, a: .03, v: .06 }); },
  digita(o, s, t){ o.chiado(s, t, { f: 2700 * var1(.25), q: 2, d: .014, v: .13 }); o.nota(s, t, { f: 240 * var1(.1), d: .015, v: .05 }); },
  pagina(o, s, t){ o.chiado(s, t, { f: 2400, f2: 4800, q: .8, d: .2, a: .09, v: .1 }); },
  pincel(o, s, t){ o.chiado(s, t, { f: 1700, f2: 2500, q: 1.2, d: .22, a: .08, v: .075 }); },
  esfrega(o, s, t){ o.chiado(s, t, { f: 1100, f2: 1900, q: 1.5, d: .22, a: .07, v: .12 }); },
  ferramenta(o, s, t){ if (R() < .5){ o.sininho(s, t, { f: 1250 * var1(.12), v: .13, d: .14 }); o.chiado(s, t, { f: 3000, d: .02, v: .14 }); } else for (let i = 0; i < 5; i++) o.chiado(s, t + i * .045, { f: 2500, q: 4, d: .014, v: .12 }); },
  pano(o, s, t){ o.chiado(s, t, { f: 1300, f2: 2100, q: .7, d: .16, a: .06, v: .075 }); },
  palma(o, s, t){ o.chiado(s, t, { f: 1500 * var1(.15), q: 1.1, d: .045, v: .32 }); },
  bloco(o, s, t){ o.nota(s, t, { f: 720 * var1(.25), f2: 540, d: .045, v: .13 }); o.chiado(s, t, { f: 1900, d: .015, v: .09 }); },
  mola(o, s, t){ o.nota(s, t, { f: 170, f2: 420, d: .16, a: .01, v: .13, tipo: "triangle" }); o.chiado(s, t, { f: 500, d: .07, v: .12 }); },
  range(o, s, t, x){ const f = x.volta ? 520 : 610; o.nota(s, t, { f, f2: f * 1.12, d: .26, a: .07, v: .035, tipo: "sawtooth", corte: 1800 }); },
  espirra(o, s, t){ o.chiado(s, t, { f: 1500 * var1(.2), f2: 700, q: .6, d: .32, a: .012, v: .22 }); for (let i = 0; i < 4; i++) o.nota(s, t + .12 + R() * .3, { f: 700 * var1(.4), f2: 1300, d: .035, v: .035 }); },
  trovao(o, s, t){ o.chiado(s, t, { f: 900, f2: 160, q: .5, d: .5, a: .02, v: .2 }); o.chiado(s, t + .08, { f: 190, f2: 60, q: .6, d: 2.6, a: .12, v: .6, marrom: 1 }); o.chiado(s, t + .9, { f: 120, f2: 50, q: .7, d: 2.4, a: .4, v: .42, marrom: 1 }); },
  gota(o, s, t){ o.nota(s, t, { f: 620 * var1(.15), f2: 1250, d: .06, v: .14 }); },
  soco(o, s, t){ o.nota(s, t, { f: 170 * var1(.2), f2: 52, d: .12, v: .42 }); o.chiado(s, t, { f: 900 * var1(.3), d: .05, v: .22 }); if (R() < .3) o.sininho(s, t + .06, { f: 880 * var1(.2), v: .08, d: .4 }); },
  choque(o, s, t){ for (let i = 0; i < 12; i++) o.nota(s, t + i * .05, { f: 95 * var1(.3), tipo: "sawtooth", d: .035, v: .15, corte: 3500 }); o.chiado(s, t, { f: 4200, d: .55, v: .1 }); },
  sopro(o, s, t){ o.chiado(s, t, { f: 1100, f2: 700, q: .7, d: .9, a: .15, v: .17 }); },
  cheira(o, s, t){ for (let i = 0; i < 2; i++) o.chiado(s, t + i * .32, { f: 1500, f2: 2300, q: 2, d: .15, a: .07, v: .07 }); },
  respira(o, s, t){ o.chiado(s, t, { f: 480, f2: 620, q: 1.6, d: .8, a: .5, v: .06 }); o.chiado(s, t + 1.7, { f: 560, f2: 330, q: 1.6, d: 1, a: .3, v: .05 }); },
  bip(o, s, t){ o.nota(s, t, { f: 1050 * var1(.12), d: .035, v: .06, tipo: "triangle" }); },
  liga(o, s, t){ for (let i = 0; i < 3; i++) o.nota(s, t + i * .16, { f: 660 + (i % 2) * 130, d: .08, v: .08, tipo: "triangle" }); },
  jogo(o, s, t){ const b = qual([60, 62, 64, 67, 69]); for (let i = 0; i < 3; i++) o.nota(s, t + i * .07, { f: hz(b + 12 + qual([0, 3, 5, 7, 12])), d: .05, v: .045, tipo: "square", corte: 3200 }); },
  ponto(o, s, t){ [72, 76, 79, 84].forEach((n, i) => o.nota(s, t + i * .06, { f: hz(n), d: .07, v: .05, tipo: "square", corte: 3600 })); },
  estalo(o, s, t){ o.chiado(s, t, { f: 1300 * var1(.6), q: 3, d: .02, v: .16 * R() + .05 }); },
  late(o, s, t, a = {}){ const g = a.g || 1; for (let i = 0; i < 2; i++){ const u = t + i * .24; o.nota(s, u, { f: 520 * g, f2: 250 * g, d: .09, a: .008, v: .16, tipo: "sawtooth", corte: 1500 }); o.chiado(s, u, { f: 900 * g, q: 1.2, d: .07, v: .1 }); } },
  mia(o, s, t, a = {}){ const g = (a.g || 1) * var1(.08); o.nota(s, t, { f: 620 * g, f2: 880 * g, d: .16, a: .05, v: .07, tipo: "sawtooth", corte: 2100 }); o.nota(s, t + .17, { f: 880 * g, f2: 520 * g, d: .3, a: .03, v: .075, tipo: "sawtooth", corte: 1700 }); },
  ronrona(o, s, t){ for (let i = 0; i < 9; i++) o.chiado(s, t + i * .055, { f: 190, q: 1.4, d: .035, a: .008, v: .13 }); },
  croc(o, s, t){ for (let i = 0; i < 3; i++) o.chiado(s, t + i * .11, { f: 2100 * var1(.3), q: 2.2, d: .025, v: .1 }); },
  motor(o, s, t){ o.nota(s, t, { f: 68, f2: 92, d: .34, a: .05, v: .13, tipo: "sawtooth", corte: 380 }); o.chiado(s, t, { f: 240, q: .8, d: .3, a: .05, v: .07 }); },
  buzina(o, s, t){ for (const u of [0, .2]){ o.nota(s, t + u, { f: 415, d: .12, a: .01, v: .06, tipo: "triangle" }); o.nota(s, t + u, { f: 523, d: .12, a: .01, v: .06, tipo: "triangle" }); } },
  alarme(o, s, t){ for (let i = 0; i < 3; i++) o.nota(s, t + i * .22, { f: 2350, d: .1, v: .07, tipo: "triangle" }); },
  sirene(o, s, t){ for (let i = 0; i < 4; i++){ o.nota(s, t + i * .9, { f: 620, f2: 900, d: .5, a: .06, v: .11, tipo: "triangle" }); o.nota(s, t + .45 + i * .9, { f: 900, f2: 620, d: .5, a: .06, v: .11, tipo: "triangle" }); } },
  passaro(o, s, t){ const b = 2300 + R() * 1500, n = 2 + Math.floor(R() * 4), up = R() < .5; for (let i = 0; i < n; i++) o.nota(s, t + i * (.11 + R() * .05), { f: b * var1(.07), f2: b * (up ? 1.28 : .8), d: .06, a: .012, v: .045 }); },
  grilo(o, s, t){ for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) o.nota(s, t + j * .3 + i * .042, { f: 4250, d: .022, a: .006, v: .02 }); },
  confete(o, s, t){ o.chiado(s, t, { f: 700, d: .06, v: .4 }); o.nota(s, t, { f: 260, f2: 90, d: .1, v: .3 }); for (let i = 0; i < 10; i++) o.sininho(s, t + .08 + R() * .8, { f: 2200 + R() * 2200, v: .02, d: .2 }); }
};
// ---- a tela e os recados
export const TOQUES = {
  clique(o, s, t){ o.nota(s, t, { f: 520, f2: 680, d: .035, v: .1 }); }, abre(o, s, t){ o.nota(s, t, { f: 420, f2: 640, d: .07, v: .1 }); },
  reacao(o, s, t){ o.sininho(s, t, { f: hz(79), v: .06, d: .25 }); o.sininho(s, t + .07, { f: hz(84), v: .06, d: .35 }); },
  recado(o, s, t){ o.sininho(s, t, { f: hz(76), v: .09, d: .4 }); o.sininho(s, t + .09, { f: hz(81), v: .09, d: .6 }); },
  nao(o, s, t){ o.nota(s, t, { f: 300, d: .08, v: .13, tipo: "triangle" }); o.nota(s, t + .12, { f: 235, d: .13, v: .13, tipo: "triangle" }); },
  moeda(o, s, t){ o.sininho(s, t, { f: 1318, v: .12, d: .18 }); o.sininho(s, t + .08, { f: 1760, v: .14, d: .55 }); },
  coracao(o, s, t){ [72, 76, 79, 83].forEach((n, i) => o.tecla(s, t + i * .11, { f: hz(n), v: .11, d: 1 })); },
  triste(o, s, t){ [67, 63, 60].forEach((n, i) => o.tecla(s, t + i * .2, { f: hz(n), v: .12, d: .9 })); },
  festa(o, s, t){ [[67, 0], [72, .13], [76, .26], [79, .39], [76, .56], [84, .69]].forEach(([n, u], i) => { o.tecla(s, t + u, { f: hz(n), v: .17, d: i > 4 ? 1.7 : .6 }); if (i > 4) for (const k of [72, 76, 79]) o.tecla(s, t + u, { f: hz(k), v: .09, d: 1.7 }); }); },
  perigo(o, s, t){ for (let i = 0; i < 2; i++){ o.nota(s, t + i * .3, { f: 440, d: .11, v: .15, tipo: "triangle" }); o.nota(s, t + .14 + i * .3, { f: 554, d: .11, v: .15, tipo: "triangle" }); } },
  poe(o, s, t){ o.nota(s, t, { f: 190, f2: 95, d: .09, v: .36 }); o.chiado(s, t, { f: 1000, d: .035, v: .17 }); }, pinta(o, s, t){ o.chiado(s, t, { f: 900, f2: 2300, q: .9, d: .22, a: .06, v: .17 }); },
  derruba(o, s, t){ o.nota(s, t, { f: 120, f2: 45, d: .2, v: .45 }); for (let i = 0; i < 7; i++) o.chiado(s, t + i * .045 * var1(.4), { f: 1100 * var1(.5), d: .05, v: .17 }); }, desfaz(o, s, t){ o.nota(s, t, { f: 560, f2: 330, d: .1, v: .12 }); }
};

// ---- o que não para: água, fritura, fogo. Devolve { g, para }
const FIO = { torneira: [["branco", "highpass", 1500, .7, .05], ["branco", "bandpass", 520, 1.5, .07]], chuveiro: [["branco", "bandpass", 3300, .5, .1], ["marrom", "lowpass", 700, .5, .09]], regador: [["branco", "bandpass", 4200, .8, .07]], fritura: [["branco", "highpass", 4600, .5, .035], ["marrom", "bandpass", 420, 1, .05]], fogo: [["marrom", "lowpass", 380, .6, .3], ["branco", "bandpass", 1500, .5, .012]], extintor: [["branco", "bandpass", 2300, .4, .2]], ar: [["marrom", "lowpass", 420, .3, .05]], chuva: [["branco", "bandpass", 5200, .35, .055], ["branco", "bandpass", 1300, .6, .03], ["marrom", "lowpass", 520, .4, .12]], vento: [["marrom", "bandpass", 300, 1.2, .16]] };
export function continuo(o, s, nome){
  const g = o.c.createGain(), L = []; g.gain.value = 0; g.connect(s); for (const [b, tipo, f, q, v] of FIO[nome]){ const n = o.c.createBufferSource(), c = o.c.createBiquadFilter(), k = o.c.createGain(); n.buffer = o[b]; n.loop = true; n.playbackRate.value = var1(.05); c.type = tipo; c.frequency.value = f; c.Q.value = q; k.gain.value = v; n.connect(c); c.connect(k); k.connect(g); n.start(0, R() * 1.5); L.push(n); }
  return { g, para: t => { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .12); for (const n of L) n.stop(t + .7); } };
}

// ---- música: inventada na hora, nunca igual. Cada tema tem o jeito de tocar e as sequências de acordes; a melodia passeia pela escala e volta a frases que já apareceram
const ACORDES = { C7: [48, 64, 67, 71, 74], Am7: [45, 60, 64, 67, 71], Dm7: [50, 60, 65, 69, 72], G7: [43, 59, 65, 69, 71], F7: [41, 57, 64, 67, 72], Em7: [40, 59, 62, 67, 71], C: [48, 60, 64, 67, 72], F: [41, 60, 65, 69, 72], G: [43, 59, 62, 67, 71], Am: [45, 60, 64, 69, 72] };
export const TEMAS = {
  obra: { bpm: 84, seq: [["F7", "Em7", "Dm7", "G7"], ["C7", "Am7", "Dm7", "G7"], ["Dm7", "G7", "C7", "Am7"], ["F7", "G7", "Em7", "Am7"]], solta: .42, v: .8 },
  radio: { bpm: 112, seq: [["C", "Am", "F", "G"], ["F", "G", "C", "Am"], ["C", "F", "Am", "G"]], solta: .62, v: 1 },
  lenta: { bpm: 66, seq: [["C7", "Am7", "F7", "G7"], ["F7", "Em7", "Dm7", "G7"]], solta: .4, v: .9 },
  caixinha: { bpm: 104, seq: [["C", "G", "C", "F"], ["F", "C", "G", "C"], ["C", "Am", "F", "G"]], solta: .85, v: 1 },
  piano: { bpm: 92, seq: [["C", "G", "Am", "F"], ["C7", "Am7", "Dm7", "G7"], ["Am", "F", "C", "G"]], solta: .7, v: 1 },
  violao: { bpm: 88, seq: [["Am", "F", "C", "G"], ["C", "G", "Am", "F"], ["Dm7", "G", "C", "Am"]], solta: .5, v: 1 }
};
const ESCALA = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81];
export class Musica {
  constructor(o, s, tema){ this.o = o; this.nome = tema; this.T = TEMAS[tema]; this.g = o.c.createGain(); this.g.gain.value = 0; this.g.connect(s); this.t = o.c.currentTime + .08; this.n = 0; this.pos = 4; this.motivos = []; this.compasso(); }
  // a melodia de um compasso: oito tempos, cada um com uma nota ou silêncio
  frase(){ if (this.motivos.length > 2 && R() < .45) return qual(this.motivos); const m = []; for (let i = 0; i < 8; i++){ if (R() < this.T.solta * (i % 2 ? .75 : 1.15)){ this.pos = clamp(this.pos + qual([-2, -1, -1, 1, 1, 2, 0]), 0, ESCALA.length - 1); m.push(this.pos); } else m.push(null); } this.motivos.push(m); if (this.motivos.length > 4) this.motivos.shift(); return m; }
  compasso(){ const c = Math.floor(this.n / 8); if (c % 4 === 0) this.seq = qual(this.T.seq); this.ac = ACORDES[this.seq[c % 4]]; this.mel = c % 8 === 7 ? [this.pos, null, null, null, null, null, null, null] : this.frase(); }
  // escreve as notas dos próximos instantes: o jogo pode engasgar que a música não falha
  passo(antes = .7){ const c = this.o.c, meio = 30 / this.T.bpm; if (this.t < c.currentTime - .1) this.t = c.currentTime + .05; while (this.t < c.currentTime + antes){ const i = this.n % 8; if (!i) this.compasso(); this.toca(i, this.t + (i % 2 ? meio * .08 : 0), meio); this.t += meio; this.n++; } }
  toca(i, t, m){
    const o = this.o, s = this.g, A = this.ac, n = this.mel[i], f = n == null ? 0 : hz(ESCALA[n]), v = this.T.v;
    if (this.nome === "obra" || this.nome === "lenta"){ const len = this.nome === "lenta"; if (i === 0 || (i === 3 && !len)) for (const k of A.slice(1)) o.tecla(s, t + R() * .012, { f: hz(k), v: .045 * v, d: i ? 1 : 2.2 }); if (i === 0 || i === 4 || i === 7 && !len) o.nota(s, t, { f: hz(i === 4 ? A[0] + 7 : A[0]), d: m * 2.2, a: .012, v: .17 * v, tipo: "triangle", corte: 420 }); if (!len) o.chiado(s, t, { f: 7000, q: .8, d: .035, a: .01, v: i % 2 ? .012 : .02 }); if (f) o.tecla(s, t, { f: f * (len ? 1 : 2), v: .07 * v, d: 1.1 }); }
    else if (this.nome === "radio"){ if (i % 4 === 0) o.nota(s, t, { f: 130, f2: 46, d: .13, v: .48 }); if (i % 4 === 2){ o.chiado(s, t, { f: 1700, d: .08, v: .192 }); } o.chiado(s, t, { f: 8500, q: 1, d: .025, v: i % 2 ? .056 : .032 }); if (i % 2 === 0 || i === 7) o.nota(s, t, { f: hz(A[0] + (i === 6 ? 7 : 0)), d: m * .9, a: .008, v: .272, tipo: "sawtooth", corte: 480 }); if (i % 4 === 1 || i === 6) for (const k of A.slice(1, 4)) o.nota(s, t, { f: hz(k), d: .16, v: .056, tipo: "square", corte: 1700 }); if (f) o.nota(s, t, { f, d: m * 1.1, a: .01, v: .136, tipo: "triangle", vib: .006 }); }
    else if (this.nome === "caixinha"){ if (f) o.tecla(s, t, { f: f * 2, v: .12, d: .9 }); if (i % 4 === 0) o.tecla(s, t, { f: hz(A[1] + 12), v: .07, d: .8 }); else if (i % 2 === 0) for (const k of A.slice(2, 4)) o.tecla(s, t, { f: hz(k + 12), v: .035, d: .5 }); }
    else if (this.nome === "piano"){ if (i % 2 === 0) o.tecla(s, t, { f: hz(i === 0 ? A[0] : A[1 + (i / 2) % 3]), v: i ? .1 : .16, d: 1.3 }); if (f) o.tecla(s, t, { f, v: .2, d: 1.5 }); if (f && i === 0 && R() < .5) o.tecla(s, t, { f: f * 2, v: .08, d: 1 }); }
    else { const k = [0, 2, 3, 4, 1, 4, 3, 2][i]; o.corda(s, t, { f: hz(A[k]), v: i ? .22 : .34, d: 1.7 }); if (f && i % 2 === 0) o.corda(s, t, { f, v: .28, d: 1.6 }); }
  }
}
