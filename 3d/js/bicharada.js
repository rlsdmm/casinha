// Casinha 3D · o desenho dos bichos: gato e cachorro de massinha, no mesmo jeito arredondado das pessoas. Só desenho: onde estão e o que fazem vem de bichos.js (e.bpos).
//  · cada um é um bonequinho de poucas peças que giram (corpo, cabeça, orelhas, rabo e quatro patas). Nada de osso: é leve
//  · as poses são poucos números que vão deslizando de uma pra outra, então ninguém dá pulo de pose
import { Group, Mesh, MeshBasicMaterial, PlaneGeometry, Vector3 } from "./tres.js?v=25";
import { Molde, claro, escuro } from "./formas.js?v=25";
import { material } from "./materiais.js?v=25";
import { sombraTex } from "./gente.js?v=25";
import { perseguir, difAng, clamp } from "./base.js?v=25";
import { chao, desloca, lugar } from "./planta.js?v=25";
import { ESPECIES, COLEIRAS } from "./bichos.js?v=25";

const { sin, cos, PI, abs, max } = Math, NEGRO = "#1c1218", R = { nu: 18, nv: 12 };
// medidas: q = quadril [altura, z] · p = perna · l = distância das patas da frente até as de trás · c = pescoço (onde a cabeça gira), a partir do quadril
const MED = { cachorro: { q: .205, z: -.13, p: .195, l: .25, x: .062, c: [.105, .3], t: [.05, -.075] }, gato: { q: .15, z: -.105, p: .142, l: .2, x: .045, c: [.08, .235], t: [.03, -.055] } };
const PECAS = ["corpo", "cab", "abre", "fecha", "oE", "oD", "rabo", "ponta", "fE", "fD", "tE", "tD"];

function molda(b){
  const K = ESPECIES[b.e].pelos[b.c][1], cao = b.e === "cachorro", M = MED[b.e], F = {}, faz = (n, fn) => { const m = new Molde(); m.marca = -1; fn(m); F[n] = m.geo(); }, bo = (m, rx, ry, rz, x, y, z, c, o) => m.bola(rx, ry, rz, x, y, z, c, Object.assign({}, R, { ao: .05 }, o));
  faz("corpo", m => {
    if (cao){ bo(m, .088, .088, .1, 0, .03, 0, K.c, { topo: K.j === "sobrancelha" ? K.c : claro(K.c, .06) }); bo(m, .09, .092, .15, 0, .03, .12, K.c); bo(m, .094, .1, .098, 0, .035, .235, K.c); bo(m, .07, .075, .06, 0, .012, .285, K.b); m.capsula([0, .06, .24], [0, .125, .3], .072, .066, K.c, { nu: 14, nv: 5 }); bo(m, .066, .06, .13, 0, -.012, .12, K.b); }
    else { bo(m, .07, .07, .078, 0, .024, 0, K.c); bo(m, .068, .068, .125, 0, .026, .1, K.c); bo(m, .067, .07, .07, 0, .026, .19, K.c); bo(m, .05, .054, .042, 0, .012, .228, K.j === "ponta" ? K.c : K.b); m.capsula([0, .045, .19], [0, .092, .232], .054, .05, K.c, { nu: 14, nv: 5 }); bo(m, .05, .045, .11, 0, -.008, .1, K.b); }
    if (K.j === "tigre") for (let i = 0; i < 4; i++) bo(m, .056 - i * .001, .052, .0105, 0, .049, -.01 + i * .055, K.m, { nu: 14, nv: 8 }); if (K.j === "mancha"){ const g = cao ? 1.3 : 1; bo(m, .042 * g, .04 * g, .055 * g, .034 * g, .052 * g, .02 * g, K.m); bo(m, .036 * g, .036 * g, .042 * g, -.04 * g, .045 * g, .125 * g, K.n || K.m); }
    const [cy, cz] = M.c, r = cao ? .076 : .058; m.em(0, cy - .012, cz - .02, k => { k.torno([[r - .004, -.012, .4, -.9], [r + .006, -.008, 1, 0], [r + .006, .008, 1, 0], [r - .004, .012, .4, .9]], 0, 0, 0, COLEIRAS[b.k || 0], { n: 22, ao: 0 }); k.bola(.013, .013, .008, 0, -.016, r + .008, "#ffcf4d", { nu: 10, nv: 8, ao: 0 }); }, 0, .72);
  });
  faz("cab", m => {
    if (cao){ bo(m, .108, .1, .1, 0, .075, .03, K.c, { nu: 24, nv: 16 }); bo(m, .06, .046, .062, 0, .044, .118, K.b); bo(m, .05, .03, .045, 0, .024, .1, K.b); bo(m, .021, .016, .014, 0, .068, .174, NEGRO, { ao: 0 }); bo(m, .006, .0045, .003, -.006, .076, .185, "#fff", { nu: 8, nv: 6, ao: 0 }); if (K.j === "sobrancelha") for (const s of [-1, 1]) bo(m, .016, .01, .008, s * .042, .132, .108, K.b, { nu: 10, nv: 8, ao: 0 }); if (K.j === "mancha") bo(m, .05, .052, .042, .05, .092, .072, K.m); bo(m, .016, .018, .008, 0, .012, .142, "#e8737f", { ao: 0, nu: 10, nv: 8 }); }
    else { bo(m, .092, .078, .078, 0, .058, .022, K.c, { nu: 24, nv: 16 }); if (K.j === "ponta") bo(m, .056, .05, .03, 0, .045, .078, K.m); for (const s of [-1, 1]) bo(m, .026, .02, .02, s * .017, .034, .086, K.j === "ponta" ? claro(K.m, .15) : K.b, { nu: 12, nv: 9 }); bo(m, .0085, .0065, .006, 0, .048, .104, "#e88a94", { nu: 10, nv: 8, ao: 0 }); if (K.j === "tigre") for (const x of [-.022, 0, .022]) bo(m, .005, .022, .006, x, .118 - abs(x) * .3, .068, K.m, { nu: 8, nv: 6, ao: 0 }); if (K.j === "mancha"){ bo(m, .044, .042, .036, .042, .078, .052, K.m); bo(m, .036, .034, .034, -.048, .088, .034, K.n); }
      for (const s of [-1, 1]) for (const y of [-.004, .006]) m.capsula([s * .036, .036 + y * .5, .088], [s * .092, .036 + y * 2.4, .078], .0012, .0007, escuro(K.b, .22), { nu: 4 }); }
  });
  const ox = cao ? .046 : .038, oy = cao ? .094 : .068, oz = cao ? .118 : .09, rr = cao ? .0165 : .0185, iris = cao ? "#5a3524" : K.c === "#3a3440" ? "#ffd35c" : K.j === "ponta" ? "#6db7e8" : "#8fc45a", vira = cao ? .32 : .36;
  faz("abre", m => { for (const s of [-1, 1]) m.em(s * ox, oy, oz, k => { k.bola(rr * 1.12, rr * 1.24, .0075, 0, 0, -.001, cao ? "#fffaf4" : iris, { nu: 14, nv: 10, ao: 0 }); k.bola(cao ? rr * .92 : rr * .62, rr * (cao ? 1.06 : 1.02), .0065, 0, 0, .0022, NEGRO, { nu: 14, nv: 10, ao: 0 }); k.bola(rr * .3, rr * .34, .004, -rr * .3, rr * .42, .0068, "#fff", { nu: 8, nv: 6, ao: 0 }); }, s * vira); });
  faz("fecha", m => { for (const s of [-1, 1]) m.em(s * ox, oy, oz + .003, k => { let a = null; for (let i = 0; i <= 5; i++){ const t = i / 5 * 2 - 1, p = [t * rr * 1.1, -(1 - t * t) * rr * .55, 0]; if (a) k.capsula(a, p, .0028, .0028, NEGRO, { nu: 5 }); a = p; } }, s * vira); });
  for (const [n, s] of [["oE", 1], ["oD", -1]]) faz(n, m => cao ? (bo(m, .022, .064, .04, s * .012, -.05, .004, K.o), bo(m, .03, .022, .034, 0, -.004, 0, K.o)) : m.em(0, 0, 0, k => { k.torno([[.033, 0, .8, -.4], [.031, .012, 1, .3], [.017, .044, .9, .4], [.006, .064, .7, .7], [0, .067, 0, 1]], 0, -.012, 0, K.o, { n: 14, ao: 0, az: .62 }); k.bola(.017, .025, .007, 0, .014, .0165, "#f2b3b3", { nu: 10, nv: 8, ao: 0 }); }, 0, 0, -s * .3));
  if (cao){ faz("rabo", m => { m.capsula([0, 0, 0], [0, .07, -.05], .028, .024, K.c, { nu: 12, nv: 3 }); }); faz("ponta", m => { m.capsula([0, 0, 0], [0, .065, .008], .024, .012, K.j === "mancha" ? K.m : K.b, { nu: 12, nv: 3 }); }); }
  else { const cor = K.j === "ponta" ? K.m : K.c; faz("rabo", m => { m.capsula([0, 0, 0], [0, .035, -.08], .019, .017, cor, { nu: 10, nv: 3 }); m.capsula([0, .035, -.08], [0, .1, -.115], .017, .016, cor, { nu: 10, nv: 3 }); }); faz("ponta", m => { m.capsula([0, 0, 0], [0, .07, .004], .016, .015, K.j === "tigre" ? K.m : cor, { nu: 10, nv: 3 }); m.capsula([0, .07, .004], [0, .115, .038], .015, .011, K.j === "peito" ? K.b : K.j === "tigre" ? K.m : cor, { nu: 10, nv: 3 }); }); }
  const luva = K.j === "peito" || K.j === "sobrancelha" || (cao && K.j === "") ? K.b : K.j === "ponta" ? K.m : K.c, g = cao ? 1 : .76; for (const n of ["fE", "fD", "tE", "tD"]) faz(n, m => { const t = n[0] === "t"; if (t) bo(m, .04 * g, .062 * g, .055 * g, 0, -.02 * g, .004, K.c); m.capsula([0, 0, 0], [0, -M.p + .035 * g, 0], .034 * g, .027 * g, K.c, { nu: 12, nv: 4 }); bo(m, .033 * g, .024 * g, .042 * g, 0, -M.p + .022 * g, .012 * g, luva); });
  return F;
}

// ---- as poses. hy = altura do quadril · co = inclina o corpo · ca, cy, cz = cabeça · f, t = patas · ra = rabo · la = deita de lado · pu = pulo · ol = olho aberto
const Z = { hy: 1, co: 0, ca: 0, cg: 0, cz: 0, fe: 0, fd: 0, te: 0, td: 0, ab: 0, ra: 0, rl: 0, la: 0, pu: 0, ol: 1, cd: 0 }, N = Object.keys(Z);
function pose(T, est, t, cao, fase, i){
  Object.assign(T, Z); const abana = (k, v) => { T.rl = k * sin(t * v); }, senta = () => { T.hy = cao ? .43 : .46; T.co = cao ? -.62 : -.66; T.ca = cao ? .55 : .6; T.fe = T.fd = cao ? .5 : .56; T.te = T.td = -.82; T.ab = .3; T.ra = cao ? -1.2 : -1.5; }, deita = () => { T.hy = .4; T.fe = T.fd = -1.42; T.te = T.td = -1.35; T.ab = .34; T.ra = -1.15; };
  if (est === "anda" || est === "corre"){ const g = est === "corre", A = g ? .85 : .55; if (g){ T.fe = A * sin(fase); T.fd = A * sin(fase + .5); T.te = -A * sin(fase + .3); T.td = -A * sin(fase - .2); T.co = .1 * sin(fase); T.pu = .035 * max(0, cos(fase)); } else { T.fe = A * sin(fase); T.fd = -T.fe; T.te = -A * sin(fase) * .9; T.td = -T.te; T.pu = .006 * abs(cos(fase)); } T.ca = -.05 + .05 * sin(fase * 2); if (cao) abana(.35, 9); else { T.ra = .25; abana(.18, 2.2); } }
  else if (est === "senta" || est === "alerta"){ senta(); cao ? abana(est === "alerta" ? .6 : .28, est === "alerta" ? 13 : 5) : abana(.3, 1.3); T.cg = .3 * sin(t * .5 + i * 2) * (est === "alerta" ? 0 : 1); if (est === "alerta") T.ca -= .22; }
  else if (est === "pede"){ senta(); T.cz = .26 * sin(t * 1.1); T.ca -= .3; if (cao){ abana(.6, 12); T.fe = -.5 - .35 * max(0, sin(t * 3)); } }
  else if (est === "deita"){ deita(); T.cg = .35 * sin(t * .37 + i); T.ca = -.05; cao ? abana(.16, 3) : abana(.35, .9); }
  else if (est === "dorme"){ deita(); T.ca = cao ? .3 : .42; T.cd = -.055; T.cz = .16; T.ol = 0; T.hy = .38 + .012 * sin(t * 1.5); T.rl = .7; }
  else if (est === "mimo"){ T.ol = 0; if (cao){ T.hy = .5; T.la = 2.35 + .12 * sin(t * 5); T.fe = -1.1 + .2 * sin(t * 4); T.fd = -.9 - .2 * sin(t * 4); T.te = .5 + .3 * sin(t * 11); T.td = .6; T.ca = -.2; abana(.6, 10); T.ol = 1; } else { senta(); T.cz = .34 * sin(t * 2.3); T.ca += .1 * sin(t * 2.3 + 1); abana(.4, 2.6); } }
  else if (est === "come"){ T.co = .2; T.ca = .85 + .1 * sin(t * 9); T.fe = T.fd = -.2; T.te = T.td = -.2; cao ? abana(.4, 7) : abana(.2, 1.4); }
  else if (est === "late"){ const k = max(0, sin(t * 8)) * (sin(t * 1.9) > -.3 ? 1 : 0); T.ca = -.25 - .28 * k; T.pu = .012 * k; T.co = -.06 * k; T.fe = T.fd = .06 * k; T.ra = .35; abana(.2, 16); }
  else if (est === "festa"){ const k = abs(sin(t * 6.2)); T.pu = (cao ? .07 : .02) * k; T.co = -.18 * k; T.ca = -.25; T.fe = -.5 * k; T.fd = -.4 * k; if (cao) abana(.8, 17); else { T.ra = .3; abana(.3, 3); T.cz = .25 * sin(t * 2.5); } }
  else if (est === "brinca" || est === "caca"){ const c = t * 1.15 % 2.2, bote = c > 1.4 && c < 1.9; if (bote){ const k = sin((c - 1.4) / .5 * PI); T.pu = .11 * k; T.fe = T.fd = -1.1 * k; T.te = T.td = .5 * k; T.ca = .1; } else { T.co = .3; T.hy = 1.02; T.fe = T.fd = -.95; T.ca = -.45; T.rl = .5 * sin(t * 9); T.ra = .3; } }
  else if (est === "lambe"){ senta(); T.fe = -1.25 + .14 * sin(t * 6); T.ca = .75 + .1 * sin(t * 6); T.cg = .25; T.ol = 0; }
  else if (est === "coca"){ senta(); T.td = -1.6 + .3 * sin(t * 26); T.cz = .35; T.cg = -.25; T.ol = 0; }
  else if (est === "banho"){ const s = sin(t * 2.1) > .72 ? 1 : 0; T.la = s * .2 * sin(t * 40); T.cz = s * .3 * sin(t * 40 + 1); T.ca = s ? .1 : -.1; T.ra = -.5; T.ol = s ? 0 : 1; }
  else if (est === "pula"){ T.co = -.45; T.fe = T.fd = -.9; T.te = T.td = .5; T.pu = .1; }
  return T;
}

class Bicho {
  constructor(b, mat){
    this.id = b.id; this.cao = b.e === "cachorro"; this.M = MED[b.e]; const M = this.M, g = this.grupo = new Group(), r = this.raiz = new Group(), q = this.quadril = new Group(), P = this.P = {}, F = molda(b); g.add(r); r.add(q); for (const n of PECAS){ P[n] = new Mesh(F[n], mat); P[n].receiveShadow = true; }
    q.add(P.corpo, P.cab, P.rabo); P.cab.position.set(0, M.c[0], M.c[1]); P.cab.add(P.abre, P.fecha, P.oE, P.oD); P.rabo.position.set(0, M.t[0], M.t[1]); P.rabo.add(P.ponta); if (this.cao){ P.ponta.position.set(0, .07, -.05); for (const [n, s] of [["oE", 1], ["oD", -1]]) P[n].position.set(s * .092, .132, .02); } else { P.ponta.position.set(0, .1, -.115); for (const [n, s] of [["oE", 1], ["oD", -1]]) P[n].position.set(s * .05, .118, .016); }
    q.add(P.fE, P.fD, P.tE, P.tD); P.fE.position.set(M.x, 0, M.l); P.fD.position.set(-M.x, 0, M.l); P.tE.position.set(M.x, 0, 0); P.tD.position.set(-M.x, 0, 0);
    const s = this.sombra = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: sombraTex(), transparent: true, depthWrite: false })); s.rotation.x = -PI / 2; s.renderOrder = 1; s.scale.set(this.cao ? .34 : .26, this.cao ? .58 : .44, 1); g.add(s); this.A = Object.assign({}, Z); this.T = {}; this.fase = 0; this.pisca = 2; this.i = b.id.charCodeAt(1) % 5; this.novo = 1; this.t = this.i * 3.1; g.scale.setScalar(1.12);
  }
  viva(on){ for (const n of PECAS) this.P[n].castShadow = on && !["abre", "fecha"].includes(n); this.sombra.visible = !on; }
  // p = [id, x, z, y, ry, est] ; foto = já parado na pose
  poe(p, dt){
    const g = this.grupo, k = this.novo ? 1 : 0, A = this.A, ox = g.position.x, oz = g.position.z; this.novo = 0; if (k || Math.hypot(p[1] - ox, p[2] - oz) > 2.5){ g.position.set(p[1], p[3], p[2]); g.rotation.y = p[4]; } else { g.position.x = perseguir(ox, p[1], 14, dt); g.position.z = perseguir(oz, p[2], 14, dt); g.position.y = perseguir(g.position.y, p[3], 11, dt); g.rotation.y += difAng(g.rotation.y, p[4]) * (1 - Math.exp(-11 * dt)); }
    const v = dt ? Math.hypot(g.position.x - ox, g.position.z - oz) / dt : 0; let e = p[5]; if (e !== this.est){ this.est = e; this.te = 0; } this.te += dt; this.t += dt; this.fase += Math.min(v, 6) * dt / this.M.p * (e === "corre" ? 1.15 : 1.9); if ((e === "anda" || e === "corre") && v < .05 && this.te > .4) e = "senta"; pose(this.T, e, this.t, this.cao, this.fase, this.i); if (k || !dt && !this.posou) Object.assign(A, this.T); else for (const n of N) A[n] = perseguir(A[n], this.T[n], n === "la" ? 9 : 15, dt); this.posou = 1; this.aplica(dt);
  }
  aplica(dt){
    const A = this.A, P = this.P, M = this.M, q = this.quadril; q.position.set(0, M.q * A.hy + A.pu, M.z); q.rotation.x = A.co; this.raiz.rotation.z = A.la; const L = abs(A.la) > .6 ? clamp((abs(A.la) - .6) / 1.6, 0, 1) : 0; this.raiz.position.y = L * (this.cao ? .24 : .18); P.cab.rotation.set(A.ca, A.cg, A.cz, "YXZ"); P.cab.position.y = M.c[0] + A.cd; P.fE.rotation.set(A.fe, 0, 0); P.fD.rotation.set(A.fd, 0, 0); P.tE.rotation.set(A.te, 0, A.ab, "ZXY"); P.tD.rotation.set(A.td, 0, -A.ab, "ZXY"); P.rabo.rotation.set(A.ra, A.rl * .6, A.rl, "YXZ"); P.ponta.rotation.set(A.ra * -.25, 0, A.rl * .7);
    if (this.cao){ const b = clamp(A.pu * 5, 0, .7) + .06 * sin(this.t * 2); P.oE.rotation.z = .16 + b; P.oD.rotation.z = -.16 - b; } this.pisca -= dt; if (this.pisca < 0) this.pisca = 1.8 + Math.random() * 3.5; const ab = A.ol > .5 && this.pisca > .12; P.abre.visible = ab; P.fecha.visible = !ab; this.sombra.position.y = .012;
  }
  // onde fica a coleira (pra guia) e a boca (pra bolinha)
  ponto(v, boca){ this.grupo.updateMatrixWorld(true); return boca ? this.P.cab.localToWorld(v.set(0, .03, this.cao ? .19 : .11)) : this.quadril.localToWorld(v.set(0, this.M.c[0] + .05, this.M.c[1] - .03)); }
  tira(){ this.grupo.removeFromParent(); for (const n of PECAS) this.P[n].geometry.dispose(); this.sombra.geometry.dispose(); this.sombra.material.dispose(); }
}

const cara = b => b.e + b.c + "." + (b.k || 0);
export class Bicharada {
  constructor(cena){
    this.cena = cena; this.mat = material(); this.L = new Map(); this.on = false; this.lista = []; const peca = fn => { const m = new Molde(); m.marca = -1; fn(m); const me = new Mesh(m.geo(), this.mat); me.visible = false; me.castShadow = true; cena.add(me); return me; }; this.bola = peca(m => { m.bola(.036, .036, .036, 0, 0, 0, "#e4574a", { nu: 14, nv: 10, ao: .1 }); m.torno([[.0364, -.006, 1, 0], [.0364, .006, 1, 0]], 0, 0, 0, "#fff3dc", { n: 18, ao: 0 }); }); this.guia = peca(m => m.cilindro(.006, .006, 1, 0, 0, 0, "#8d5a3a", { n: 6, r: .001 })); this.A = new Vector3(); this.B = new Vector3(); this.voa = null;
  }
  de(id){ return this.L.get(id); }
  // sincroniza com o que está guardado e desenha. dt = 0 parado
  atualiza(dt, v, nivelViva, efeitos, bonecos){
    const e = v.e, pos = e.onde ? [] : e.bpos || [], tem = new Map((e.bic || []).map(b => [b.id, b])); let mudou = false; for (const [id, b] of this.L) if (!tem.has(id) || b.cara !== cara(tem.get(id))){ b.tira(); this.L.delete(id); mudou = true; } this.lista.length = 0; let bola = null, guia = null;
    for (const p0 of pos){ const f = tem.get(p0[0]); if (!f) continue; const ds = desloca(p0[2], p0[3]); this.lista.push({ x: p0[1], z: p0[2] }); if (!ds || (ds[0] > 0 && p0[3] < .1 && lugar(p0[1], p0[2]) >= 0)){ const q = this.L.get(p0[0]); if (q) q.grupo.visible = false; continue; } const p = ds[0] ? [p0[0], p0[1], p0[2] + ds[0], p0[3] + ds[1], ...p0.slice(4)] : p0; let b = this.L.get(p[0]); if (!b){ b = new Bicho(f, this.mat); b.cara = cara(f); this.L.set(p[0], b); this.cena.add(b.grupo); b.viva(nivelViva); this.nv = nivelViva; mudou = true; } b.grupo.visible = true; b.poe(p, dt);
      const x = p[6], T = b.t; if (Array.isArray(x)) bola = [x[0], chao(x[0], x[1]) + .04 + ds[1], x[1] + ds[0]]; else if (x === 1){ const q = b.ponto(this.A, 1); bola = [q.x, q.y, q.z]; } else if (x) guia = [b, x]; else if (!b.cao && (p[5] === "caca" || p[5] === "brinca")){ const s = sin(T * 2.6), a = p[4]; bola = [p[1] + sin(a) * .33 + cos(a) * s * .14, p[3] + .04 + abs(cos(T * 2.6)) * (p[5] === "caca" ? .16 : .03), p[2] + cos(a) * .33 - sin(a) * s * .14]; }
      if (dt){ const q = b.grupo.position, topo = q.y + (b.cao ? .42 : .34); if (p[5] === "mimo") efeitos.aCada("bm" + p[0], .8, dt, () => efeitos.solta("coracao", q.x + (Math.random() - .5) * .2, topo, q.z, { s0: .07, s1: .13, vy: .3, op: .95, dur: 1.5 })); if (p[5] === "banho") efeitos.aCada("bb" + p[0], .12, dt, () => efeitos.solta(Math.random() < .3 ? "gota" : "vapor", q.x + (Math.random() - .5) * .34, q.y + .12 + Math.random() * .3, q.z + (Math.random() - .5) * .34, { s0: .05, s1: .09, vy: .12, op: .9, dur: .8 })); if (p[5] === "dorme") efeitos.aCada("bz" + p[0], 2.6, dt, () => efeitos.solta("ronco", q.x, topo - .08, q.z, { s0: .06, s1: .13, vy: .16, vx: .05, op: .8, dur: 2.2 })); }
    }
    for (const [id, b] of this.L) if (!pos.some(p => p[0] === id)) b.grupo.visible = false; if (this.nv !== nivelViva){ this.nv = nivelViva; for (const b of this.L.values()) b.viva(nivelViva); }
    const B = this.bola; B.visible = !!bola; if (bola){ const n = B.position, k = !B.foi; if (k) n.set(...bola); else { const d = Math.hypot(bola[0] - n.x, bola[2] - n.z); n.x = perseguir(n.x, bola[0], 7, dt); n.z = perseguir(n.z, bola[2], 7, dt); n.y = perseguir(n.y, bola[1] + Math.min(d * .5, .6), 12, dt); } B.rotation.x += dt * 5; } B.foi = !!bola;
    const g = this.guia, m = guia && bonecos.get(guia[1]); g.visible = !!m; if (m){ const a = guia[0].ponto(this.A), h = m.grupo.position, r = m.grupo.rotation.y, b = this.B.set(h.x - cos(r) * .2 + sin(r) * .1, h.y + .76, h.z + sin(r) * .2 + cos(r) * .1); g.position.copy(a); g.scale.set(1, a.distanceTo(b), 1); g.up.set(0, 1, 0); b.sub(a).normalize(); g.quaternion.setFromUnitVectors(g.up, b); } return mudou;
  }
  // quem o dedo tocou: devolve [id, distância]
  esconde(on){ for (const b of this.L.values()) b.grupo.visible = !on; if (on) this.bola.visible = this.guia.visible = false; }
  // um bicho só pra foto, sem entrar na casa
  modelo(f){ const b = new Bicho(f, this.mat); b.sombra.visible = false; b.t = .4; b.poe([f.id, 6, 6, 5, .5, "senta"], 0); b.A.cg = 0; b.aplica(0); b.P.abre.visible = true; b.P.fecha.visible = false; return b; }
}
