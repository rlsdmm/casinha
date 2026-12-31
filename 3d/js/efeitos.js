// Casinha 3D · o que aparece e some: quem está escolhido, coberta de quem dorme, comida servida, vapor, notas, corações e água.
// Nada aqui sabe como é a casa: olha quem está fazendo o quê e em que móvel. Quando a casa muda, refaz() troca as cobertas de lugar.
import { pequeno } from "./fases.js?v=30";
import { Group, Mesh, MeshBasicMaterial, RingGeometry, Sprite, SpriteMaterial, CanvasTexture, SRGBColorSpace, Vector3 } from "./tres.js?v=30";
import { Molde, claro, mesclar } from "./formas.js?v=30";
import { material } from "./materiais.js?v=30";
import { PAD } from "./padroes.js?v=30";
import { CAT, medida, usoDe } from "./catalogo.js?v=30";
import { P, nivel, lugar, ondeSeVe } from "./planta.js?v=30";
import { tapa } from "./asos.js?v=30";
import { BRIGA } from "./acoes.js?v=30";
import { Desastres } from "./desastres.js?v=30";
import { Arrumacao } from "./arrumacao.js?v=30";
import { paleta } from "./tintas.js?v=30";
import { TAU, paraMundo, perseguir, suave, clamp, mist } from "./base.js?v=30";

function figura(fn){ const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"); fn(g); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t; }
const FIG_CORA = (g, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(32, 56); g.bezierCurveTo(-4, 32, 8, 4, 32, 20); g.bezierCurveTo(56, 4, 68, 32, 32, 56); g.fill(); };
// + e -, com beirada branca pra ler em cima de qualquer cor
const FIG_SINAL = (g, c, mais) => { g.lineCap = "round"; for (const [cor, w] of [["#ffffff", 25], [c, 14]]){ g.strokeStyle = cor; g.lineWidth = w; g.beginPath(); g.moveTo(16, 32); g.lineTo(48, 32); if (mais){ g.moveTo(32, 16); g.lineTo(32, 48); } g.stroke(); } };
const FIG_PAPEL = (g, c) => { g.fillStyle = c; g.save(); g.translate(32, 32); g.rotate(.5); g.fillRect(-20, -12, 40, 24); g.restore(); };
const FIG = {
  mais: g => FIG_SINAL(g, "#1f9d68", 1), menos: g => FIG_SINAL(g, "#d8402f", 0),
  partido: g => { FIG_CORA(g, "#8c7aa6"); g.strokeStyle = "#ffffff"; g.lineWidth = 5; g.lineJoin = "round"; g.beginPath(); g.moveTo(33, 14); g.lineTo(25, 27); g.lineTo(38, 36); g.lineTo(31, 58); g.stroke(); },
  estrela: g => { g.fillStyle = "#ffc93c"; g.strokeStyle = "#ffffff"; g.lineWidth = 5; g.lineJoin = "round"; g.beginPath(); for (let i = 0; i < 10; i++){ const a = i * Math.PI / 5, r = i % 2 ? 11 : 25; g.lineTo(32 + Math.sin(a) * r, 34 - Math.cos(a) * r); } g.closePath(); g.stroke(); g.fill(); },
  petala: g => { g.fillStyle = "#ff9dbb"; g.beginPath(); g.ellipse(32, 32, 22, 12, .6, 0, 7); g.fill(); },
  folhaseca: g => { g.translate(32, 32); g.rotate(.7); g.fillStyle = "#e8843a"; g.beginPath(); g.moveTo(-26, 0); g.quadraticCurveTo(0, -24, 26, 0); g.quadraticCurveTo(0, 24, -26, 0); g.fill(); g.strokeStyle = "#b9552a"; g.lineWidth = 4; g.lineCap = "round"; g.beginPath(); g.moveTo(-28, 0); g.lineTo(18, 0); g.stroke(); },
  ronco: g => { g.strokeStyle = "#fffaf2"; g.lineWidth = 9; g.lineJoin = g.lineCap = "round"; g.beginPath(); g.moveTo(17, 17); g.lineTo(46, 17); g.lineTo(18, 47); g.lineTo(47, 47); g.stroke(); },
  espiral: g => { g.lineCap = "round"; for (const [c, w] of [["#ffffff", 15], ["#6b4fa0", 7]]){ g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 44; i++) g.lineTo(32 + Math.cos(i * .32) * (1 + i * .5), 32 + Math.sin(i * .32) * (1 + i * .5)); g.stroke(); } },
  raio: g => { g.fillStyle = "#ff5a3c"; g.strokeStyle = "#ffffff"; g.lineWidth = 6; g.lineJoin = "round"; g.beginPath(); for (const [x, y] of [[36, 5], [14, 36], [29, 36], [24, 59], [50, 25], [35, 25]]) g.lineTo(x, y); g.closePath(); g.stroke(); g.fill(); },
  fumaca: g => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 30); r.addColorStop(0, "rgba(74,62,78,.9)"); r.addColorStop(.6, "rgba(92,78,94,.5)"); r.addColorStop(1, "rgba(92,78,94,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); },
  brasa: g => { g.fillStyle = "#ffb03c"; g.beginPath(); g.arc(32, 32, 24, 0, 7); g.fill(); }, espuma: g => { const r = g.createRadialGradient(32, 32, 8, 32, 32, 30); r.addColorStop(0, "#ffffff"); r.addColorStop(.7, "rgba(240,246,252,.85)"); r.addColorStop(1, "rgba(240,246,252,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); },
  faisca: g => { g.fillStyle = "#ffd84a"; g.strokeStyle = "#fff8dc"; g.lineWidth = 4; g.lineJoin = "round"; g.beginPath(); for (let i = 0; i < 8; i++){ const a = i * Math.PI / 4, r = i % 2 ? 8 : 27; g.lineTo(32 + Math.sin(a) * r, 32 - Math.cos(a) * r); } g.closePath(); g.stroke(); g.fill(); },
  // plaquinha de papel com uma chave: tem coisa pra consertar aqui
  placa: g => { g.fillStyle = "#fffaf2"; g.strokeStyle = "#ef7f6d"; g.lineWidth = 5; g.beginPath(); g.arc(32, 32, 27, 0, 7); g.fill(); g.stroke(); g.save(); g.translate(32, 32); g.rotate(.78); g.fillStyle = g.strokeStyle = "#3d2a5c"; g.fillRect(-4, -8, 8, 27); g.beginPath(); g.arc(0, -12, 11, 0, 7); g.fill(); g.beginPath(); g.arc(0, 18, 4, 0, 7); g.fill(); g.fillStyle = "#fffaf2"; g.fillRect(-4, -25, 8, 13); g.restore(); },
  poeira: g => { g.fillStyle = "#efe2d0"; g.beginPath(); g.arc(32, 32, 26, 0, 7); g.fill(); },
  vapor: g => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 30); r.addColorStop(0, "rgba(255,255,255,.75)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); },
  coracao: g => FIG_CORA(g, "#f0447c"), papel0: g => FIG_PAPEL(g, "#ef5f6a"), papel1: g => FIG_PAPEL(g, "#ffc233"), papel2: g => FIG_PAPEL(g, "#5fc4b5"), papel3: g => FIG_PAPEL(g, "#8d74c4"),
  nota: g => { g.fillStyle = g.strokeStyle = "#7a5cc0"; g.lineWidth = 6; g.lineJoin = "round"; g.beginPath(); g.moveTo(24, 48); g.lineTo(24, 14); g.lineTo(50, 8); g.lineTo(50, 42); g.stroke(); g.beginPath(); g.moveTo(24, 14); g.lineTo(50, 8); g.lineTo(50, 18); g.lineTo(24, 24); g.fill(); for (const [x, y] of [[16, 49], [42, 43]]){ g.beginPath(); g.ellipse(x, y, 10, 8, -.3, 0, 7); g.fill(); } },
  gota: g => { g.fillStyle = "#8fd0f5"; g.beginPath(); g.moveTo(32, 6); g.bezierCurveTo(52, 32, 52, 56, 32, 58); g.bezierCurveTo(12, 56, 12, 32, 32, 6); g.fill(); }
};
const LOUCA = "#fffaf2", prato = m => m.torno([[0, 0, 0, -1], [.055, 0, 0, -1], [.115, .02, .5, .8], [.11, .022, 0, 1], [.06, .008, 0, 1], [0, .008, 0, 1]], 0, 0, 0, LOUCA, { n: 18 });
// bolo com n pedaços sobrando (de 8): cada fatia que sai deixa o recheio aparecendo
const bolo = n => m => {
  m.torno([[0, 0, 0, -1], [.09, 0, 0, -1], [.17, .02, .5, .8], [.165, .024, 0, 1], [.08, .008, 0, 1], [0, .008, 0, 1]], 0, 0, 0, LOUCA, { n: 24 }); const A = TAU * n / 8, y = .012, R = .128;
  for (const [a, b, c, r] of [[0, .038, "#dfa463", R], [.038, .049, "#fff3e0", R], [.049, .087, "#dfa463", R], [.087, .103, "#f59bb0", R + .004]]){
    m.superficie((u, v) => [Math.sin(u * A) * r, y + mist(a, b, v), Math.cos(u * A) * r], Math.max(4, n * 4), 1, c, { meio: [0, y + (a + b) / 2, 0], ao: 0 });
    if (n < 8) for (const [w, s] of [[0, -1], [A, 1]]){ const x = Math.sin(w) * r, z = Math.cos(w) * r, N = [Math.cos(w) * s, 0, -Math.sin(w) * s]; m.poe([0, y + a, 0, x, y + a, z, x, y + b, z, 0, y + b, 0], [...N, ...N, ...N, ...N], [0, 1, 2, 0, 2, 3], c, { ao: 0 }); }
  }
  m.superficie((u, v) => [Math.sin(u * A) * (R + .004) * v, y + .103, Math.cos(u * A) * (R + .004) * v], Math.max(4, n * 4), 1, "#f8abbd", { meio: [0, -2, 0], ao: 0 });
  for (let i = 0; i < n; i++){ const a = (i + .5) / 8 * TAU; m.bola(.018, .019, .018, Math.sin(a) * .09, y + .117, Math.cos(a) * .09, "#d9402f", { nu: 8, nv: 6 }); }
};
// as velas de aniversário, no meio do bolo
const velas = n => m => { bolo(n)(m); for (let i = 0; i < 5; i++){ const a = i / 5 * TAU, x = Math.sin(a) * .045, z = Math.cos(a) * .045; m.cilindro(.006, .006, .06, x, .113, z, ["#5fc4b5", "#ffc233", "#8d74c4", "#ef7f6d", "#8fd0f0"][i], { n: 7, r: .001 }); m.bola(.009, .016, .009, x, .19, z, "#ffb03c", { nu: 7, nv: 5, ao: 0 }); } };
const COMIDA = {
  folha: m => { m.caixa(.21, .003, .15, 0, .002, 0, "#fffdf8", { r: 0, ao: 0 }); m.bola(.02, .002, .02, .055, .005, -.035, "#f2b441", { nu: 9, nv: 3, ao: 0 }); m.caixa(.055, .002, .04, -.03, .005, .015, "#ef7f6d", { r: 0, ao: 0 }); m.caixa(.07, .002, .012, -.03, .005, -.014, "#8d74c4", { r: 0, ao: 0 }); m.caixa(.15, .002, .008, 0, .005, .05, "#6fae5c", { r: 0, ao: 0 }); }, // o desenho ou a lição na frente da criança
  fatia: m => { prato(m); m.em(.0, .012, -.045, k => { const A = TAU / 8; for (const [a, b, c] of [[0, .034, "#dfa463"], [.034, .043, "#fff3e0"], [.043, .076, "#dfa463"], [.076, .09, "#f59bb0"]]){ k.superficie((u, v) => [Math.sin((u - .5) * A) * .125, mist(a, b, v), Math.cos((u - .5) * A) * .125], 4, 1, c, { meio: [0, (a + b) / 2, 0], ao: 0 }); for (const s of [-1, 1]){ const w = s * A / 2, x = Math.sin(w) * .125, z = Math.cos(w) * .125, N = [Math.cos(w) * s, 0, -Math.sin(w) * s]; k.poe([0, a, 0, x, a, z, x, b, z, 0, b, 0], [...N, ...N, ...N, ...N], [0, 1, 2, 0, 2, 3], c, { ao: 0 }); } } k.superficie((u, v) => [Math.sin((u - .5) * A) * .125 * v, .09, Math.cos((u - .5) * A) * .125 * v], 4, 1, "#f8abbd", { meio: [0, -2, 0], ao: 0 }); k.bola(.015, .016, .015, 0, .103, .088, "#d9402f", { nu: 7, nv: 5 }); }, .5); },
  prato: m => { prato(m); m.bola(.034, .024, .034, -.03, .022, 0, "#f2b441", { nu: 8, nv: 5 }); m.bola(.03, .026, .028, .03, .02, .02, "#8fc45a", { nu: 8, nv: 5 }); m.bola(.028, .02, .032, .012, .022, -.038, "#c9694f", { nu: 8, nv: 5 }); },
  sanduba: m => { prato(m); for (const [y, h, cor, w] of [[.012, .02, "#e0b070", .1], [.032, .008, "#8fc45a", .11], [.04, .008, "#e4513f", .1], [.048, .024, "#e0b070", .1]]) m.caixa(w, h, w * .85, 0, y, 0, cor, { r: h * .4 }); },
  jantar: m => { m.caixa(.42, .07, .26, -.16, 0, 0, "#ef7f6d", { r: .025 }); m.caixa(.37, .02, .21, -.16, .06, 0, "#f6c65a", { r: .008 }); for (let i = 0; i < 9; i++) m.bola(.02, .01, .02, -.31 + (i % 5) * .075, .082, -.05 + (i % 3) * .05, i % 2 ? "#d9583f" : "#7fb65a", { nu: 6, nv: 4 }); salada(m); },
  churras: m => { m.caixa(.42, .025, .27, -.16, 0, 0, "#c98f5c", { r: .012, camada: PAD.madeira }); for (const [x, z, k, r] of [[-.28, -.05, "#a9573f", .2], [-.15, .05, "#b9674a", -.3], [-.04, -.05, "#a9573f", .5]]) m.fofo(.12, .04, .085, x, .022, z, k, { e: .6, ry: r, nu: 12, nv: 4 }); for (let i = 0; i < 3; i++) m.capsula([-.33 + i * .03, .04, .085], [-.23 + i * .03, .04, .1], .016, .016, "#d5764f", { nu: 6 }); salada(m); }
};
function salada(m){ m.torno([[0, 0, 0, -1], [.07, 0, .3, -1], [.14, .08, 1, .2], [.13, .085, 0, 1], [.06, .02, 0, 1], [0, .02, 0, 1]], .24, 0, 0, LOUCA, { n: 16 }); for (let i = 0; i < 12; i++){ const a = i * 2.4, r = .025 + (i % 4) * .025; m.bola(.035, .025, .035, .24 + Math.sin(a) * r, .075 + (i % 3) * .012, Math.cos(a) * r, i % 4 === 3 ? "#e4513f" : i % 2 ? "#8fc45a" : "#6fa84a", { nu: 6, nv: 4 }); } }

// o carrinho de algodão doce: listrado, com toldo, roda e os algodões espetados em cima
function carrinho(m){
  m.caixa(.62, .5, .78, 0, .3, 0, "#fff6ea", { r: .04 }); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) m.caixa(.008, .44, .075, s * .312, .33, -.3 + i * .15, "#ff9ec4", { r: 0, ao: 0 }); m.caixa(.7, .05, .86, 0, .8, 0, "#f0648c", { r: .02 });
  for (const s of [-1, 1]){ m.cilindro(.2, .2, .04, s * .35, .2, -.12, "#8d5a3c", { n: 22, rz: Math.PI / 2, r: .008 }); m.cilindro(.05, .05, .06, s * .36, .2, -.12, "#ffd34a", { n: 12, rz: Math.PI / 2, r: .006 }); m.capsula([s * .24, .62, -.38], [s * .24, .82, -.66], .016, .016, "#8d5a3c", { nu: 7 }); } m.capsula([-.24, .82, -.66], [.24, .82, -.66], .02, .02, "#8d5a3c", { nu: 7 }); m.capsula([0, .3, .32], [0, .02, .36], .022, .022, "#8d5a3c", { nu: 7 });
  for (const x of [-.3, .3]) for (const z of [-.36, .36]) m.cilindro(.014, .014, .82, x, .84, z, "#fffaf2", { n: 8, r: 0 }); for (let i = 0; i < 6; i++) m.caixa(.13, .03, .92, -.325 + i * .13, 1.66 + (i === 0 || i === 5 ? -.045 : i === 1 || i === 4 ? -.012 : 0), 0, i % 2 ? "#fff6ea" : "#ff9ec4", { r: .012, camada: PAD.tecido, rz: (2.5 - i) * .11 });
  m.torno([[.1, .85, 0, -1], [.24, .93, 1, -.2], [.23, .94, 0, 1], [.1, .87, 0, 1], [0, .87, 0, 1]], 0, 0, -.12, "#dfe6ee", { n: 24 }); for (let i = 0; i < 5; i++){ const x = -.24 + i * .12, c = i % 2 ? ["#bfe3ff", "#d5eeff"] : ["#ffb3d4", "#ffc8e0"]; m.cilindro(.007, .007, .22, x, .85, .27, "#fff6ea", { n: 6, r: 0 }); for (let k = 0; k < 7; k++){ const y = 1 - k / 3, a = k * 2.4, r = Math.sqrt(Math.max(0, 1 - y * y)); m.bola(.05, .046, .05, x + Math.sin(a) * r * .045, 1.14 + y * .055, .27 + Math.cos(a) * r * .045, c[k % 2], { nu: 8, nv: 6, ao: 0 }); } }
}

export class Efeitos {
  constructor(cena){
    this.grupo = new Group(); cena.add(this.grupo); this.mat = material(); this.tex = {}; for (const k in FIG) this.tex[k] = figura(FIG[k]);
    this.anel = new Mesh(new RingGeometry(.275, .325, 44), new MeshBasicMaterial({ color: "#f0447c", transparent: true, opacity: .85, depthWrite: false })); this.anel.rotation.x = -Math.PI / 2; this.anel.renderOrder = 2; this.grupo.add(this.anel); this.anel2 = new Mesh(new RingGeometry(.355, .4, 44), new MeshBasicMaterial({ color: "#3f7fd8", transparent: true, opacity: .85, depthWrite: false })); this.anel2.rotation.x = -Math.PI / 2; this.anel2.renderOrder = 2; this.anel2.visible = false; this.outro = null; this.grupo.add(this.anel2);
    const k = new Molde(); k.coracao(.085, 0, 0, 0, "#f0447c", { nv: 6 }); this.cora = new Mesh(k.geo(), material({ gente: true })); this.cora.material.emissive.set("#a81648"); this.grupo.add(this.cora);
    this.nuvens = []; this.cobertas = []; this.jantar = { jantar: this.solto("jantar"), churras: this.solto("churras") }; this.gente = new Map(); this.versao = -1; // gente = o que é de cada pessoa: espuma do banho e pratos na mesa
    this.parts = Array.from({ length: 72 }, () => { const s = new Sprite(new SpriteMaterial({ map: this.tex.vapor, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; this.grupo.add(s); return { s, t: 9, dur: 0 }; }); this.rel = {}; this.v = new Vector3(); this.des = new Desastres(this); this.arr = new Arrumacao(this, this.des.gPoca);
  }
  malha(fn){ const m = new Molde(); m.marca = -1; fn(m); const me = new Mesh(m.geo(), this.mat); me.castShadow = me.receiveShadow = true; me.visible = false; this.grupo.add(me); return me; }
  solto(tipo){ return this.malha(COMIDA[tipo]); }
  // espuma do banho: cobre cabelo e ombros de quem está atrás da cortina
  espuma(){
    const nuvem = (n, fn) => this.malha(e => { for (let i = 0; i < n; i++){ const [x, y, z, r] = fn(i, i * 2.4); e.bola(r, r * .92, r, x, y, z, i % 5 === 2 ? "#e3f1fb" : i % 7 === 3 ? "#fbe6f0" : "#ffffff", { nu: 9, nv: 6 }); } });
    return [nuvem(30, (i, a) => [Math.sin(a) * (.16 + (i % 3) * .06), .05 - (i % 4) * .045, Math.cos(a) * (.1 + (i % 3) * .05), .058 + (i * 7 % 5) * .008]), nuvem(13, (i, a) => [Math.sin(a) * (i % 4) * .038, -.035 + (i % 3) * .02 - (i % 4) * .012, Math.cos(a) * (i % 4) * .038 - .01, .05 + (i * 3 % 4) * .007])];
  }
  deles(p){ let g = this.gente.get(p.id); if (!g) this.gente.set(p.id, g = { espK: 0, esp: null, mesa: {} }); return g; }
  // quem foi embora leva as coisas dele
  confere(vida){ this.versao = vida.versao; for (const [id, D] of this.gente) if (!vida.de.has(id)){ for (const m of [...Object.values(D.mesa), ...(D.esp || []), D.banco]) if (m){ m.removeFromParent(); m.geometry.dispose(); } this.gente.delete(id); } }
  // a nuvem da briga em duas metades, que incham uma de cada vez: baixa, larga e da cor de poeira
  poeira(){
    const L = [], anel = (n, d, y, r, a) => { for (let i = 0; i < n; i++) L.push([a + i * TAU / n, d + (i % 3 - 1) * .03, y + (i * 7 % 4 - 1.5) * .03, r + (i * 5 % 4) * .016]); }; anel(9, .43, .19, .2, 0); anel(8, .37, .45, .2, .4); anel(5, .21, .7, .19, .2); anel(2, .07, .8, .17, 1); anel(7, .62, .12, .085, .25);
    const puf = (m, r, x, y, z) => m.bola(r, r * .94, r, x, y, z, "#ffffff", { nu: 12, nv: 8, ao: 0, pinta: (X, Y) => mesclar("#a48d79", "#fff8ec", clamp((Y - y + r) / (2 * r) * .6 + Y * .5, 0, 1)) });
    return [0, 1].map(w => this.malha(m => { if (!w) puf(m, .46, 0, .42, 0); L.forEach(([a, d, y, r], i) => { if (i % 2 === w) puf(m, r, Math.sin(a) * d, y, Math.cos(a) * d); }); }));
  }
  // o que mudou entre os dois sobe em cima deles: + e - na amizade, coração no amor
  sinais(vida, bonecos){
    for (const s of vida.sinais.splice(0)){
      let x = 0, y = 0, z = 0, n = 0; for (const id of [s.a, s.b]){ const b = bonecos.get(id); if (!b) continue; b.topo(this.v); x += this.v.x; z += this.v.z; y = Math.max(y, this.v.y); n++; } if (!n) continue; x /= n; z /= n; let e = 0;
      const sobe = (fig, v) => { const k = Math.abs(v), q = k < 5 ? 1 : k < 13 ? 2 : 3; for (let i = 0; i < q; i++) this.solta(fig, x + (e % 2 ? .11 : -.11) * Math.min(1, e), y + .08, z, { esp: e++ * .2, vy: .34, s0: .15, s1: .2, op: 1, dur: 1.9 }); }; if (Math.abs(s.am) > .4) sobe(s.am > 0 ? "mais" : "menos", s.am); if (Math.abs(s.ro) > .4) sobe(s.ro > 0 ? "coracao" : "partido", s.ro);
    }
  }
  // criança não alcança os botões do fliperama: aparece um banquinho
  banquinho(){ return this.malha(m => { m.caixa(.42, .045, .3, 0, .255, 0, "#d9a066", { r: .015, camada: PAD.madeira }); m.caixa(.34, .012, .22, 0, .3, 0, "#e4695a", { r: .005 }); for (const x of [-.17, .17]) m.caixa(.035, .255, .24, x, 0, 0, "#c98f5c", { r: .01, camada: PAD.madeira }); m.caixa(.32, .04, .03, 0, .1, 0, "#c98f5c", { r: .008 }); }); }
  // uma coberta por lugar de cama, da cor da colcha, guardada baixinha até alguém dormir
  refaz(){
    const antes = new Map(this.cobertas.map(c => [c.chave, c.k])); for (const c of this.cobertas){ c.me.removeFromParent(); c.me.geometry.dispose(); } this.cobertas = [];
    for (const mv of P.moveis){ const C = CAT[mv.t]; if (!C.coberta) continue; C.vagas.forEach((g, v) => { if (g.deita) this.coberta(mv, C, g, v, antes.get(mv.id + ":" + v) || 0); }); }
    this.pronto = false;
  }
  coberta(mv, C, g, v, k0){
    const casal = C.vagas.length > 1, W = casal ? .87 : 1.0, pal = paleta(mv), cor = pal[C.coberta[0]], cx = casal ? g.x * 1.03 : 0, z0 = -.36, z1 = casal ? .98 : .93, fim = casal ? 16 : 26;
    const alt = (x, w, z) => (.272 - .055 * w) * (1 - Math.pow(Math.abs(x), 4.4)) * suave(-.03, .06, w) * (1 - Math.pow(w, fim)) + Math.sin(z * 9 + x * 2) * .007 * (1 - x * x);
    const me = this.malha(m => { m.marca = mv.n; m.camada = PAD.tecido; const pano = (za, zb, dy, c, nv) => m.superficie((u, v) => { const x = (u - .5) * 2, z = mist(za, zb, v), w = clamp((z - z0) / (z1 - z0), 0, 1); return [cx + x * W * .5 * (1 + dy * .5), .02 + Math.max(0, alt(x, w, z)) + dy * (1 - Math.pow(Math.abs(x), 6)), z]; }, 18, nv, c, { meio: [cx, -.6, .2], topo: claro(c, .1), ao: 0 });
      pano(z0, z1, 0, cor, 20); pano(z0 - .03, z0 + .17, .016, pal[C.coberta[1]], 5); if (mv.t === "camasolteiro") for (const [x, z, s] of [[-.5, .02, .055], [.42, .2, .07], [-.24, .42, .065], [.5, .6, .05], [-.55, .7, .045]]){ const w = (z - z0) / (z1 - z0); m.cilindro(s, s, .008, x * W / 2, .022 + alt(x, w, z), z, "#ffe08a", { n: 5, r: .002, ry: x * 9, rz: -Math.pow(Math.abs(x), 3.4) * Math.sign(x) * .9, ao: 0 }); } });
    me.position.set(mv.x, mv.y + g.h - .015, mv.z); me.rotation.y = mv.ry; this.cobertas.push({ me, x0: mv.x, z0: mv.z, k: k0, so: !casal, alta: 1, chave: mv.id + ":" + v });
  }
  solta(tipo, x, y, z, o = {}){ const p = this.parts.find(q => q.t >= q.dur); if (!p) return; Object.assign(p, { t: 0, dur: 1.6, x, y, z, vx: 0, vy: .4, vz: 0, s0: .16, s1: .34, op: .55, g: 0, esp: 0 }, o); p.s.material.map = this.tex[tipo]; p.s.visible = !p.esp; }
  // chuva de papel picado em volta de quem acabou de mudar de idade
  papel(x, y, z, o){ this.solta("papel" + Math.floor(Math.random() * 4), x, y, z, Object.assign({ g: 2.6, s0: .075, s1: .06, op: 1, dur: 1.7 }, o)); }
  festa(p){ const r = Math.random; for (let i = 0; i < 26; i++){ const a = r() * TAU, k = .5 + r() * 1.1; this.papel(p.x + Math.sin(a) * .15, (p.y || 0) + .7 + r() * .7, p.z + Math.cos(a) * .15, { vx: Math.sin(a) * k, vz: Math.cos(a) * k, vy: 1 + r() * 1.5 }); } }
  aCada(k, cada, dt, fn){ this.rel[k] = (this.rel[k] || 0) + dt; if (this.rel[k] > cada){ this.rel[k] = 0; fn(); } }
  // manta na grama, velas no jantar a dois, pétalas no chão do banho pronto e o carrinho de quem vende algodão doce
  mimos(vida, t){
    const Q = this.mim || (this.mim = { manta: this.malha(m => { m.superficie((u, v) => [(u - .5) * 1.62, .014 + Math.sin(u * 9 + v * 5) * .004, (v - .5) * 2.05], 14, 16, "#ef7f6d", { camada: PAD.tecido, topo: "#f59b8c", ao: 0 }); for (const s of [-1, 1]) for (const k of [.55, .72]) m.caixa(.07, .004, 2.04, s * k, .017, 0, k > .6 ? "#fff6ea" : "#f2b441", { r: 0, ao: 0 }); for (const s of [-1, 1]) m.fofo(.5, .1, .28, s * .36, .02, -.84, s < 0 ? "#8fd0f0" : "#f59bb0", { e: .5, f: .5, camada: PAD.tecido }); }),
      velas: this.malha(m => { for (const [x, z, h] of [[-.05, 0, .17], [.05, .03, .12], [.02, -.06, .09]]){ m.cilindro(.03, .034, .01, x, 0, z, "#f2b441", { n: 12, r: .002 }); m.cilindro(.013, .014, h, x, .01, z, "#fff6ea", { n: 9, r: .003 }); } for (let i = 0; i < 7; i++) m.bola(.016, .004, .011, Math.sin(i * 2.4) * .12, .003, Math.cos(i * 2.4) * .1, "#ef5f7f", { nu: 6, nv: 3, ry: i }); }), carro: this.malha(carrinho) });
    let ma = null, ve = null; for (const g of vida.gente){ const f = g.faz || {}; if (g.desliza || g.vel > .02) continue; if (f.canga) ma = f.canga; if (f.vela && vida.mv.has(f.vela)) ve = vida.mv.get(f.vela); }
    Q.manta.visible = !!ma; if (ma) Q.manta.position.set(ma[0], nivel(ma[0], ma[1]), ma[1] + .02);
    if (!Q.luz){ Q.luz = [0, 1, 2].map(() => { const s = new Sprite(new SpriteMaterial({ map: this.tex.brasa, transparent: true, depthWrite: false })); s.visible = false; this.grupo.add(s); return s; }); } Q.velas.visible = !!ve; Q.luz.forEach((s, i) => { s.visible = !!ve; if (!ve) return; const [x, z, h] = [[-.05, 0, .17], [.05, .03, .12], [.02, -.06, .09]][i], y = nivel(ve.x, ve.z) + (CAT[ve.t].topo ? CAT[ve.t].topo[0] : medida(ve)[2]) + .008; if (!i){ Q.velas.position.set(ve.x, y, ve.z); } s.position.set(ve.x + x, y + h + .035, ve.z + z); s.scale.setScalar(.075 + Math.sin(t * 11 + i * 2) * .008); });
    const d = vida.gente.find(g => g.id === "doceira"); Q.carro.visible = !!d && d.esc > .4; if (d){ const s = Math.sin(d.ry), c = Math.cos(d.ry), pl = d.s.pl, para = pl && pl.k === "doceira" && pl.x == null, x = para ? d.x + .85 : d.x + s * .8, z = para ? d.z - .1 : d.z + c * .8, k = this.carK = perseguir(this.carK == null ? 0 : this.carK, para ? 1 : 0, 4, .05); const p = Q.carro.position; if (!Q.carroV){ p.set(x, 0, z); Q.carroV = 1; } p.x += (x - p.x) * .2; p.z += (z - p.z) * .2; p.y = nivel(p.x, p.z); Q.carro.rotation.y = para ? 0 : d.ry; } else Q.carroV = 0;
  }
  // a travessa: no meio do tampo, desviando do que já está em cima
  mesaPosta(vida){
    const c = vida.e.comida, M = c && c.n > 0 && vida.comidaEm(), J = this.jantar, qual = M && (c.bolo ? (c.velas ? "velas" : "bolo") + clamp(c.n, 1, 8) : c.churras ? "churras" : "jantar"); for (const k in J) J[k].visible = false; if (M && !J[qual]) J[qual] = this.malha((c.velas ? velas : bolo)(clamp(c.n, 1, 8))); const me = M && J[qual]; this.quente = null; if (!M) return; const T = CAT[M.t].topo, [, , h] = medida(M), y = nivel(M.x, M.z) + (T ? T[0] : h); this.quente = [M.x, y + .14, M.z]; if (!T) return; // ficou na panela
    const cima = P.moveis.filter(m => m.sobre === M.id); const k = clamp(Math.min(T[1] / .85, T[2] / .5), .55, 1), px = c.bolo ? .08 + .17 * k : T[1] * .22, pz = c.bolo ? px : T[2] * .2, cantos = [[px, 0], [-px, 0], [0, pz], [0, -pz]]; if (!c.bolo || !CAT[M.t].meio) cantos.unshift([0, 0]); // o bolo não atravessa o vasinho nem o pé do guarda-sol
    let b = [0, 0], mb = -1; for (const q of cantos){ const [x, z] = paraMundo(M, q[0], q[1]), d = Math.min(.5, ...cima.map(m => Math.hypot(m.x - x, m.z - z))) - Math.hypot(...q) * .1; if (d > mb){ mb = d; b = [x, z]; } }
    me.position.set(b[0], y + .008, b[1]); me.rotation.y = M.ry; me.scale.setScalar(k); me.visible = true; if (!c.bolo) this.quente = [b[0], y + .16, b[1]]; else this.quente = null;
  }
  atualiza(dt, t, vida, sel, bonecos, fator, real = dt){
    if (this.versao !== vida.versao) this.confere(vida); const pr = this.pronto ? real : 9; this.pronto = true; // na primeira vez tudo já nasce no lugar
    const lutas = vida.pares.filter(o => o.tipo === "brigar" && o.fase === "faz" && o.c && o.t < BRIGA.nuvem), p = vida.de.get(sel), b = bonecos.get(sel); { const o = this.outro && !this.quieto ? vida.de.get(this.outro) : null, k = o && pequeno(o) ? .8 : 1; this.anel2.visible = !!o && !o.desliza && (!o.vaga || o.vaga.pose === "pe") && !(o.par && lutas.includes(o.par)); const d2 = o && ondeSeVe(o); if (!d2) this.anel2.visible = false; if (this.anel2.visible){ this.anel2.position.set(o.x, o.y + .021 + d2[1], o.z + d2[0]); this.anel2.scale.set(k, k, 1); } } const mostra = !!p && !this.quieto && !(p.faz && p.faz.oculto); this.anel.visible = this.cora.visible = mostra; if (mostra){ const pe = !p.vaga || p.vaga.pose === "pe"; const luta = !!p.par && lutas.includes(p.par); this.anel.visible = pe && !p.desliza && !luta; const d = ondeSeVe(p) || [0, 0]; this.anel.position.set(p.x, p.y + .022 + d[1], p.z + d[0]); if (!b.grupo.visible) this.anel.visible = false; const s = 1 + Math.sin(t * 3) * .04; this.anel.scale.set(s * (pequeno(p) ? .8 : 1), s * (pequeno(p) ? .8 : 1), 1); b.topo(this.v); this.cora.position.set(this.v.x, this.v.y + .1 + Math.sin(t * 2.6) * .025, this.v.z); this.cora.rotation.y = t * 1.4; this.cora.visible = !p.balao && !luta && b.grupo.visible; }
    for (const c of this.cobertas){ const q = vida.gente.find(q => q.vaga && q.vaga.k === c.chave && q.v && q.v.coberto); const cc = q && q.v.concha; if (q) c.alta = cc ? cc.maior ? 1.72 : 1.66 : c.so && q.idade === "adulto" ? 1.2 : 1; if (!c.so){ const w = cc ? q.v.x - q.x : 0, u = cc ? q.v.z - q.z : 0; c.me.position.x = c.x0 + w; c.me.position.z = c.z0 + u; } c.k = perseguir(c.k, q ? 1 : 0, 5, pr); c.me.visible = c.k > .03; if (c.me.visible) c.me.scale.y = Math.max(.02, c.k * c.alta * (1 + Math.sin(t * 1.05) * .018)); }
    this.mimos(vida, t); this.mesaPosta(vida); const r = Math.random, vivo = fator > 0 && dt > 0;
    for (const g of vida.gente){
      const D = this.deles(g), bo = bonecos.get(g.id), no = g.gesto === "banho" && !g.desliza; D.espK = perseguir(D.espK, no ? 1 : 0, 3, pr); if (no && !D.esp) D.esp = this.espuma(); if (D.esp) D.esp.forEach((m, i) => { m.visible = D.espK > .05; if (!m.visible) return; if (no){ const E = bo.E; bo.topo(m.position); m.position.y -= i ? .06 : E.cab - E.pesc + E.cr[1] + .06; m.rotation.y = g.ry; m.scale.setScalar(D.espK * (E.ombro / 1.205 * .5 + .5) * (1 + Math.sin(t * 5 + i) * .014)); } else m.scale.setScalar(D.espK * .9); });
      if (g.sobe > .03){ if (!D.banco) D.banco = this.banquinho(); const k = g.sobe / .3, q = Math.sin(g.ry) * .16, w = Math.cos(g.ry) * .16; D.banco.position.set(g.x + q, nivel(g.x, g.z), g.z + w); D.banco.rotation.y = g.ry; D.banco.scale.setScalar(clamp(k, .05, 1)); } if (D.banco) D.banco.visible = g.sobe > .03;
      // sentado na mesa: o prato fica na mesa, e na mão só o garfo
      const o = g.vaga && !g.desliza ? g.vaga : null, M = o && o.mesa && vida.mv.get(o.mesa), it = g.item || "", qn = !M ? null : it.startsWith("prato") ? "prato" : it === "sanduba" || it === "fatia" ? it : it === "lapis" ? "folha" : null; for (const k in D.mesa) D.mesa[k].visible = k === qn; if (qn){ const [x, z] = paraMundo(o, 0, .42), qual = D.mesa[qn] || (D.mesa[qn] = this.solto(qn)); qual.visible = true; qual.position.set(x, nivel(M.x, M.z) + (CAT[M.t].topo ? CAT[M.t].topo[0] : medida(M)[2]) + .008, z); qual.rotation.y = o.ry; }
      if (!vivo || g.desliza) continue; const f = g.faz || {}, mv = vida.emUso(g), k = g.id; // no máximo uma nuvenzinha por vez de cada coisa
      if (f.fumaca && mv) this.aCada("f" + k, .32, dt, () => this.solta("vapor", mv.x + (r() - .5) * .2, mv.y + 1.12, mv.z, { vy: .42, vx: (r() - .5) * .1 }));
      if (f.banho && mv) this.aCada("b" + k, .26, dt, () => this.solta("vapor", mv.x + (r() - .5) * .6, mv.y + 1.45, mv.z + (r() - .5) * .5, { s0: .25, s1: .6, dur: 2, vy: .3 }));
      if (f.vapor && mv) this.aCada("v" + k, .5, dt, () => { const [x, z] = paraMundo(mv, (r() - .5) * 1.1, (r() - .5) * .4); this.solta("vapor", x, mv.y + .72, z, { s0: .16, s1: .42, dur: 2.2, vy: .22, op: .4 }); });
      if (f.petala && mv) this.aCada("pe" + k, .42, dt, () => { const [x, z] = paraMundo(mv, (r() - .5) * 1, (r() - .5) * .4); this.solta("petala", x, mv.y + 1.3, z, { vy: -.34, vx: (r() - .5) * .12, vz: (r() - .5) * .12, s0: .07, s1: .075, op: 1, dur: 2 }); });
      if (f.oculto){ if (f.lado < 0) this.aSos(k, f, dt); continue; }
      if (f.pinga) this.aCada("pg" + k, .16, dt, () => this.solta("gota", g.x + (r() - .5) * .3, g.y + (g.idade === "crianca" ? .8 : 1.2), g.z + (r() - .5) * .3, { s0: .04, s1: .035, op: .95, vy: .1, g: 5, dur: .6 }));
      if (f.ceu) this.aCada("ce" + k, 1.5, dt, () => this.solta("estrela", g.x + (r() - .5) * 1.6, g.y + 1.2 + r() * .8, g.z + (r() - .5) * 1.4, { vy: .1, s0: .03, s1: .1, op: .95, dur: 1.8 }));
      if (g.gesto === "enrola" && mv) this.aCada("al" + k, .3, dt, () => this.solta("vapor", mv.x + (r() - .5) * .25, mv.y + .3, mv.z + (r() - .5) * .25, { s0: .08, s1: .2, vy: .16, op: .6, dur: 1 }));
      if (f.festa && !D.fes && g.acao && ["realizou", "formou"].includes(g.acao.a)) this.festa(g); D.fes = !!f.festa;
      if (f.festa) this.aCada("pp" + k, .07, dt, () => this.papel(g.x + (r() - .5) * 1.7, g.y + 2.4 + r() * .3, g.z + (r() - .5) * 1.7, { vx: (r() - .5) * .3, vz: (r() - .5) * .3, vy: -.3, g: .5, dur: 2.2 }));
      if (f.musica) this.aCada("n" + k, .62, dt, () => { const m = f.musica === "eu" ? null : vida.mv.get(f.musica); this.nota(m ? m.x : g.x, m ? m.y + (usoDe(m) === "piano" ? 1.3 : 1.12) : g.y + 1.15, m ? m.z : g.z); });
      if (f.respinga) this.aCada("r" + k, f.nada ? .2 : .11, dt, () => { const a = r() * TAU, G = f.nada && g.v || g; this.solta("gota", G.x + Math.sin(a) * .34, g.y + (g.vaga && g.vaga.t === "piscinao" ? .42 : .34), G.z + Math.cos(a) * .34, { s0: .05, s1: .04, op: .95, vy: 1.3 + r() * .7, g: 6, dur: .55, vx: Math.sin(a) * .7, vz: Math.cos(a) * .7 }); });
      if (f.linha && mv) this.aCada("li" + k, f.fisga ? .07 : 1.7, dt, () => { const d = g.idade === "crianca" ? .86 : 1.38, X = g.x + Math.sin(g.ry) * d, Z = g.z + Math.cos(g.ry) * d; if (f.fisga) this.solta("gota", X, mv.y + .14, Z, { s0: .05, s1: .04, op: .95, vy: 1.1 + r() * .7, g: 6, dur: .5, vx: (r() - .5) * .9, vz: (r() - .5) * .9 }); else this.solta("gota", X, mv.y + .13, Z, { s0: .03, s1: .02, op: .8, vy: .5, g: 4, dur: .3 }); }); if (g.gesto === "rega" && g.item === "regador") this.aCada("a" + k, .07, dt, () => { const a = g.ry + Math.sin(t * .9) * .14, d = g.idade === "crianca" ? .42 : .52; this.solta("gota", g.x + Math.sin(a) * d + (r() - .5) * .08, g.y + (g.idade === "crianca" ? .4 : .66), g.z + Math.cos(a) * d + (r() - .5) * .08, { s0: .055, s1: .045, op: .95, vy: .2, g: 5, dur: .42, vx: Math.sin(a) * .5, vz: Math.cos(a) * .5 }); });
    }
    for (let i = 0; i < Math.max(lutas.length, this.nuvens.length); i++){ const o = lutas[i]; if (!this.nuvens[i]) this.nuvens[i] = this.poeira(); this.nuvens[i].forEach((m, w) => { m.visible = !!o; if (!o) return; const k = suave(0, .45, o.t) * (1 - .45 * suave(BRIGA.rola + .2, BRIGA.nuvem, o.t)), q = Math.floor(t * 8 + w * .5) + w * 7; m.position.set(o.c[0], nivel(o.c[0], o.c[1]), o.c[1]); m.rotation.y = q * 2.1; m.scale.set(k * (1 + .09 * Math.sin(q * 1.7)), k * (1 + .08 * Math.cos(q * 2.3)), k * (1 + .09 * Math.cos(q * 1.3))); }); }
    this.sinais(vida, bonecos); this.des.atualiza(dt, t, vida, vivo, pr); this.arr.atualiza(dt, t, vida, vivo);
    if (vivo){
      for (const o of lutas){ const [x, z] = o.c, h = nivel(x, z), de = (n, cada, raio, fn) => this.aCada(n + o.a.id, cada, dt, () => { const a = r() * TAU; fn(Math.sin(a), Math.cos(a), x + Math.sin(a) * raio, z + Math.cos(a) * raio); });
        de("lu", .16, .55, (s, c, X, Z) => this.solta("poeira", X, h + .1 + r() * .5, Z, { vx: s * .7, vz: c * .7, vy: .2, s0: .24, s1: .08, op: .9, dur: .7 })); de("le", .3, .5, (s, c, X, Z) => this.solta("estrela", X, h + .6 + r() * .4, Z, { vx: s * 1.1, vz: c * 1.1, vy: 1.6, g: 3.6, s0: .19, s1: .14, op: 1, dur: .95 }));
        de("lx", .5, .35, (s, c, X, Z) => this.solta(r() < .5 ? "raio" : "espiral", X, h + 1 + r() * .15, Z, { vx: s * .25, vz: c * .25, vy: .45, s0: .15, s1: .27, op: 1, dur: 1 })); }
      for (const o of vida.pares) if (o.tipo === "brigar" && o.fase === "faz" && o.t > BRIGA.nuvem - .12 && o.ganha){
        if (!o.pufe){ o.pufe = 1; const [x, z] = o.c, h = nivel(x, z); for (let i = 0; i < 12; i++){ const a = i * TAU / 12 + r() * .4, s = Math.sin(a), c = Math.cos(a), d = .16 + (i % 3) * .1; this.solta("poeira", x + s * d, h + .12 + (i % 4) * .13, z + c * d, { vx: s * (.5 + r() * .5), vz: c * (.5 + r() * .5), vy: .15 + r() * .3, s0: .34, s1: .06, op: .95, dur: .55 + r() * .4 }); } } // a nuvem se desmancha em pó
        if (o.t < BRIGA.nuvem + .1) continue; const p = o.ganha === o.a ? o.b : o.a, q = bonecos.get(p.id); if (q) this.aCada("lt" + p.id, .2, dt, () => { q.topo(this.v); const a = t * 6; this.solta("estrela", this.v.x + Math.sin(a) * .2, this.v.y + .03, this.v.z + Math.cos(a) * .2, { vx: Math.cos(a) * .5, vz: -Math.sin(a) * .5, vy: 0, s0: .11, s1: .09, op: 1, dur: .7 }); }); } // quem levou a pior vê estrelinha
      if (this.quente && vida.e.comida && vida.e.comida.ate - vida.e.min > 270) this.aCada("c", .5, dt, () => this.solta(vida.e.comida.torrada ? "fumaca" : "vapor", this.quente[0] + (r() - .5) * .2, this.quente[1], this.quente[2], { s0: .1, s1: .24, op: .4 }));
      for (const o of vida.pares) if (o.fase === "faz"){ const x = (o.a.x + o.b.x) / 2, z = (o.a.z + o.b.z) / 2; if (o.tipo === "casar") this.aCada("pt", .09, dt, () => this.solta("petala", x + (r() - .5) * 1.7, o.a.y + 2.3 + r() * .3, z + (r() - .5) * 1.7, { vy: -.62, vx: (r() - .5) * .3, vz: (r() - .5) * .3, s0: .07, s1: .075, op: 1, dur: 2.9 })); if (["beijar", "abracar", "dancarjunto", "cafune", "namorar", "pedircasamento", "casar"].includes(o.tipo) || (["paquerar", "cantada"].includes(o.tipo) && o.t > 3)) this.aCada("h", .7, dt, () => this.solta("coracao", x + (r() - .5) * .3, o.a.y + 1.62, z + (r() - .5) * .3, { vy: .38, s0: .08, s1: .17, op: .95, dur: 1.7 })); if (o.tipo === "dancarjunto"){ const l = lugar(x, z), s = (vida.porUso.get("som") || []).find(m => lugar(m.x, m.z) === l); if (s) this.aCada("nd", .62, dt, () => this.nota(s.x, s.y + 1.12, s.z)); } }
    }
    for (const q of this.parts){ if (q.t >= q.dur){ if (q.s.visible) q.s.visible = false; continue; } if (q.esp > 0){ q.esp -= dt; q.s.visible = q.esp <= 0; continue; } q.t += dt; const k = clamp(q.t / q.dur, 0, 1); q.vy -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.s.position.set(q.x, q.y, q.z); q.s.scale.setScalar(q.s0 + (q.s1 - q.s0) * k); q.s.material.opacity = q.op * Math.min(1, k * 6) * (1 - suave(.55, 1, k)); }
  }
  // um casal a sós: ninguém aparece. Só corações subindo, e vapor onde tem água quente ou vidro embaçado
  aSos(k, f, dt){
    if (!tapa(f)) return;
    const r = Math.random, [x, z] = f.onde, y = nivel(x, z), agua = ["chuveiro", "banheira", "ofuro", "piscina"].includes(f.oculto), h = { chuveiro: 2.25, provador: 2.3, carro: 1.45, quarto: 2.4 }[f.oculto] || 2, larg = f.oculto === "quarto" ? 1.4 : .8;
    this.aCada("as" + k, .55, dt, () => this.solta("coracao", x + (r() - .5) * larg, y + h, z + (r() - .5) * larg, { vy: .42, vx: (r() - .5) * .1, s0: .1, s1: .24, op: .95, dur: 2.1 }));
    if (agua || f.oculto === "carro") this.aCada("av" + k, agua ? .3 : .3, dt, () => this.solta("vapor", x + (r() - .5) * 1.3, y + (agua ? h : .95), z + (r() - .5) * .9, { s0: .3, s1: .8, vy: .22, op: agua ? .75 : .45, dur: 2.2 }));
  }
  nota(x, y, z){ const a = Math.random() * TAU; this.solta("nota", x + Math.sin(a) * .22, y, z + Math.cos(a) * .22, { vx: Math.sin(a) * .22, vz: Math.cos(a) * .22, vy: .5, s0: .14, s1: .2, op: .95, dur: 1.9 }); }
}
