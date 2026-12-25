// Casinha 3D · as pessoas: um corpo de massinha com esqueleto, montado a partir de uma ficha (pele, cabelo, roupa, idade).
// Nenhuma animação gravada: cada pose é uma conta (poses.js) e o corpo persegue a pose, então toda troca sai macia.
import { SkinnedMesh, Skeleton, Bone, Group, Mesh, MeshBasicMaterial, PlaneGeometry, CanvasTexture, Vector3 } from "./tres.js?v=10";
import { Molde, cor, mesclar, escuro, claro, vivo } from "./formas.js?v=10";
import { material } from "./materiais.js?v=10";
import { TAU, clamp, mist, suave, perseguir, difAng, girarPara } from "./base.js?v=10";
import { C as K, N_CANAIS, posar } from "./poses.js?v=10";
import { D } from "./pecas.js?v=10";
import { BASE, comPaleta } from "./tintas.js?v=10";
import "./pecas2.js?v=10";

export const O = { quadril: 0, tronco: 1, cabeca: 2, bracoE: 3, anteE: 4, bracoD: 5, anteD: 6, coxaE: 7, canelaE: 8, coxaD: 9, canelaD: 10, peE: 11, peD: 12, olhos: 13, sorriso: 14, boca: 15, sobE: 16, sobD: 17, cabelo: 18, saiaF: 19, saiaT: 20 };
const PAI = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 0, 9, 8, 10, 2, 2, 2, 2, 2, 2, 0, 0];

// medidas do corpo em pé. crianca: pernas curtas e cabeça grande. alt = estatura (1 = normal; a cabeça não muda) · porte = "cheio", "magro" ou "forte"
const PORTE = { // do quadril pro ombro: quanto engorda de lado e de fundo · perna · braço · quanto o ombro sai pro lado
  cheio: { larg: [1.16, 1.2, 1.4, 1.3, 1.14, 1.06], prof: [1.16, 1.24, 1.56, 1.4, 1.16, 1.06], perna: 1.13, braco: 1.12, ombro: .018 }, magro: { larg: [.93, .93, .92, .93, .93, .94], prof: [.92, .92, .9, .9, .9, .94], perna: .9, braco: .88, ombro: -.008 }, forte: { larg: [1.02, 1.02, 1.03, 1.1, 1.13, 1.12], prof: [1, 1, 1.02, 1.12, 1.14, 1.08], perna: 1.08, braco: 1.24, ombro: .024 }
};
export function medidas(ap){
  const E = medidasDe(ap), s = ap.alt || 1, p = PORTE[ap.porte]; if (s !== 1) for (const k in E) if (k !== "cr" && k !== "mao") E[k] = Array.isArray(E[k]) ? E[k].map(v => v * (k === "larg" || k === "prof" || k === "perna" || k === "braco" ? .5 + s / 2 : s)) : E[k] * s;
  if (p){ for (const k of ["larg", "prof"]) E[k] = E[k].map((v, i) => v * p[k][i]); E.perna = E.perna.map((v, i) => v * mist(p.perna, 1, i * .3)); E.braco = E.braco.map((v, i) => v * mist(p.braco, 1, i * .2)); E.ox += p.ombro * (ap.idade === "crianca" ? .5 : 1); E.qx *= mist(1, p.perna, .7); } return E;
}
function medidasDe(ap){
  if (ap.idade === "crianca") return { torn: .055, joelho: .255, quadril: .465, cintura: .56, peito: .67, ombro: .728, pesc: .79, cab: .95, cr: [.16, .172, .158], qx: .056, ox: .106, larg: [.092, .1, .088, .097, .1, .09], prof: [.078, .086, .076, .078, .078, .068], perna: [.052, .044, .034], braco: [.034, .03, .025], pe: [.075, .06, .15], mao: .031, cotovelo: .6, pulso: .455 };
  const f = ap.corpo === "f"; return { torn: .075, joelho: .44, quadril: .825, cintura: .965, peito: 1.11, ombro: 1.205, pesc: 1.305, cab: 1.48, cr: [.168, .186, .166], qx: f ? .078 : .08, ox: f ? .152 : .182, larg: f ? [.132, .146, .108, .128, .142, .128] : [.134, .142, .13, .154, .172, .16], prof: f ? [.105, .116, .088, .11, .104, .082] : [.104, .11, .1, .112, .112, .088], perna: f ? [.076, .052, .035] : [.077, .058, .041], braco: f ? [.041, .035, .028] : [.05, .042, .033], pe: f ? [.085, .065, .205] : [.095, .07, .225], mao: f ? .038 : .043, cotovelo: 1.0, pulso: .775 };
}

const curva = (t, v) => { // valores igualmente espaçados, ligados numa curva macia
  const n = t.length - 1, x = clamp(v, 0, 1) * n, i = Math.min(Math.floor(x), n - 1), f = x - i, p = t[Math.max(i - 1, 0)], a = t[i], b = t[i + 1], q = t[Math.min(i + 2, n)];
  return a + .5 * f * (b - p + f * (2 * p - 5 * a + 4 * b - q + f * (3 * (a - b) + q - p)));
};
const pot = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);

export function corpo(ap){
  const E = medidas(ap), m = new Molde(), pele = ap.pele, crian = ap.idade === "crianca", q = E.cr[0] / .165; m.camada = 0;
  const so = i => () => [i, i, 0], junta = (i, j, y, d) => (_, yy) => [i, j, suave(y + d, y - d, yy)];
  const ys = [E.quadril - (crian ? .035 : .065), E.quadril + .02, E.cintura, (E.cintura + E.peito) / 2 + .01, E.peito + .03, E.ombro - .005], corTorso = (y, k) => curva(k, clamp(inv(ys, y), 0, 1));
  function inv(t, y){ for (let i = 0; i < t.length - 1; i++) if (y <= t[i + 1]) return (i + (y - t[i]) / (t[i + 1] - t[i])) / (t.length - 1); return 1; }
  const casca = (y0, y1, folga, c, nv, o = {}) => m.superficie((u, v) => { const y = mist(y0, y1, v), a = u * TAU, w = corTorso(y, E.larg) + folga + (o.abre || 0) * (1 - v), d = corTorso(y, E.prof) + folga + (o.abre || 0) * (1 - v) * .9; return [pot(Math.sin(a), .88) * w, y, pot(Math.cos(a), .88) * d]; }, 18, nv, c, Object.assign({ meio: [0, (y0 + y1) / 2, 0], ao: .06 }, o));
  const doTorso = junta(O.tronco, O.quadril, E.cintura - .01, crian ? .05 : .08);
  // ---- perna, meia, sapato
  const { cima = {}, baixo = {}, sapato = "#fff6ea" } = ap, vest = cima.t === "vestido", maca = cima.t === "macacao", cb = vest || maca ? cima.c : baixo.c, comp = vest ? "saia" : maca ? "calca" : baixo.t;
  for (const s of [1, -1]){
    const cx = s > 0 ? O.coxaE : O.coxaD, ca = s > 0 ? O.canelaE : O.canelaD, pe = s > 0 ? O.peE : O.peD, A = [s * E.qx, E.quadril - .01, 0], J = [s * E.qx * 1.02, E.joelho, .004], T = [s * E.qx * 1.02, E.torn + .02, -.008], [r0, r1, r2] = E.perna;
    const f = junta(cx, ca, E.joelho, .05), perna = (P, Q, a, b, c, nm = 3) => { m.osso = f; m.capsula(P, Q, a, b, c, { nu: 10, nm, nv: 2, ao: .05 }); };
    if (comp === "calca"){ perna(A, J, r0 + .006, r1 + .006, cb, 4); perna(J, [T[0], T[1] + .015, T[2]], r1 + .006, r2 + .013, cb, 3); m.osso = so(ca); m.cilindro(r2 + .017, r2 + .016, .03, T[0], T[1] + .0, T[2], escuro(cb, .14), { n: 10, r: .006 }); }
    else { perna(A, J, r0, r1, pele, 4); perna(J, T, r1, r2, pele, 3); if (comp === "short"){ m.osso = f; m.bola(r0 + .013, r0 + .013, r0 + .013, A[0], A[1], A[2], cb, { nu: 12, nv: 6, ao: 0 }); const y1 = mist(A[1], J[1], .62); m.superficie((u, v) => { const a = u * TAU, r = mist(r0 + .012, r0 + .022, 1 - v); return [A[0] + Math.sin(a) * r, mist(y1, A[1], v), Math.cos(a) * r]; }, 12, 4, cb, { meio: [A[0], (y1 + A[1]) / 2, 0], ao: .1 }); } }
    m.osso = so(pe); const [w, h, d] = E.pe; if (comp !== "calca" || ap.meia){ m.osso = so(ca); m.cilindro(r2 + .008, r2 + .008, .05, T[0], T[1] - .005, T[2], ap.meia || "#fff6ea", { n: 10, r: .01 }); m.osso = so(pe); }
    m.fofo(w, h, d, T[0], .012, d * .2, sapato, { e: .75, f: .6, nu: 14, nv: 6, ao: .1 }); m.fofo(w * 1.06, .024, d * 1.05, T[0], 0, d * .2, ap.sola || "#fff6ea", { e: .75, f: .4, nu: 14, nv: 3, ao: 0 }); m.bola(r2 + .012, .035, r2 + .016, T[0], h * .95, T[2], sapato, { nu: 9, nv: 5, ao: 0 });
  }
  // ---- quadril e tronco
  m.osso = doTorso; const cint = E.cintura + (crian ? .012 : .02);
  if (comp === "saia"){
    const y0 = mist(E.joelho, E.quadril, vest ? .12 : .3), ab = crian ? .06 : .088; m.osso = (x, y, z) => { const l = suave(E.quadril + (crian ? .03 : .045), E.quadril - (crian ? .075 : .13), y), f = suave(-.07 * q, .07 * q, z); return [O.quadril, O.saiaF, l * f, O.saiaT, l * (1 - f)]; }; // o pano tem osso próprio (frente e costas): sentado, cai em cima do colo
    const pano = (u, v, r = 0) => { const y = mist(y0, cint, v), a = u * TAU, k = 1 - v, pr = 1 + Math.sin(a * 12) * .045 * k * k, ab2 = ab * (Math.pow(k, 1.35) * .8 + Math.sin(k * Math.PI) * .3), w = (corTorso(Math.max(y, E.quadril), E.larg) + .012 + ab2) * pr, d = (corTorso(Math.max(y, E.quadril), E.prof) + .012 + ab2 * .95) * pr; return [Math.sin(a) * (w - r), y, Math.cos(a) * (d - r)]; };
    m.superficie((u, v) => pano(u, v), 48, 8, cb, { meio: [0, E.quadril, 0], ao: .16 }); m.superficie((u, v) => pano(u, v * .8, .004), 24, 4, escuro(cb, .4), { meio: [0, E.quadril, 0], ao: 0, dentro: 1 }); m.osso = doTorso; if (!vest) casca(E.cintura + .002, E.cintura + .034, .021, baixo.cinto || escuro(cb, .3), 2);
  }
  casca(ys[0] - .012, cint, .006, comp === "saia" ? escuro(cb, .1) : cb, 6); m.superficie((u, v) => { const a = u * TAU, r = v; return [Math.sin(a) * (E.larg[0] + .006) * r, ys[0] - .012 - Math.sqrt(Math.max(0, 1 - r * r)) * .035, Math.cos(a) * (E.prof[0] + .006) * r]; }, 14, 3, comp === "saia" ? escuro(cb, .1) : cb, { meio: [0, E.quadril + .1, 0], ao: 0 });
  const c1 = maca ? cima.c2 || "#fff6ea" : cima.c, lis = cima.listra && (maca ? null : cima.listra), listra = maca ? cima.listra : lis, pinta = listra ? (x, y) => Math.floor((y - E.cintura) / (crian ? .032 : .05) + 40) % 2 ? c1 : listra : null;
  const barra = cima.t === "moletom" ? E.quadril + .015 : cima.dentro ? E.cintura - .005 : E.quadril + (crian ? .028 : .045); 
  const np = crian ? .04 : .054, sub = E.pesc - .012 - E.ombro, L5 = E.larg[5] + .011, P5 = E.prof[5] + .011, F = [[-.45, 1], [-.12, .985], [.2, .9], [.5, .72], [.78, .5], [1, 0]];
  m.superficie((u, v) => { const a = u * TAU, sx = pot(Math.sin(a), .89), cz = pot(Math.cos(a), .89); let y, w, d; if (v <= .6){ y = mist(barra, E.ombro - .45 * sub, v / .6); w = corTorso(y, E.larg) + .011; d = corTorso(y, E.prof) + .011; const k = suave(.45, .6, v); w = mist(w, L5, k * .6); d = mist(d, P5, k * .6); } else { const k = (v - .6) / .4, r = curva(F.map(f => f[1]), k); y = E.ombro + sub * curva(F.map(f => f[0]), k); const w0 = mist(corTorso(E.ombro - .45 * sub, E.larg) + .011, L5, .6), d0 = mist(corTorso(E.ombro - .45 * sub, E.prof) + .011, P5, .6); w = mist(np, w0, r); d = mist(np * .95, d0, r); } return [sx * w, y, cz * d]; }, 20, pinta ? 40 : 20, c1, { meio: [0, E.cintura + .02, 0], ao: .06, pinta });
  if (cima.t === "moletom") casca(barra - .012, barra + .03, .016, escuro(c1, .14), 2); if (vest) casca(E.cintura - .018, E.cintura + .018, .026, cima.c2 || escuro(cima.c, .25), 2);
  if (maca){ const z = Math.max(E.prof[2], E.prof[3], E.prof[4]) + .013; casca(E.quadril, E.cintura + .02, .016, cima.c, 4); m.osso = doTorso; m.fofo(E.larg[3] * 1.5, E.peito - E.cintura + .02, .03, 0, E.cintura - .005, z - .012, cima.c, { e: .3, f: .4 }); m.osso = so(O.tronco); for (const s of [-1, 1]){ m.capsula([s * .06, E.peito + .005, z], [s * .072, E.ombro + .012, .01], .014, .014, cima.c, { nu: 6, nv: 1 }); m.capsula([s * .072, E.ombro + .012, .0], [s * .05, E.cintura, -E.prof[3] - .008], .014, .014, cima.c, { nu: 6, nv: 1, nm: 3 }); m.bola(.012, .012, .008, s * .058, E.peito + .0, z + .012, "#fff6ea", { nu: 7, nv: 4 }); } m.caixa(.07, .05, .01, 0, E.cintura + .03, z + .004, escuro(cima.c, .12), { r: .008 }); }
  if (cima.t === "moletom"){ m.osso = so(O.tronco); m.fofo(E.ox * 1.25, .11, .1, 0, E.ombro - .02, -E.prof[4] * .72, escuro(c1, .08), { e: .8, f: .8 }); m.osso = doTorso; m.fofo(E.larg[2] * 1.35, .085, .022, 0, E.cintura - .03, E.prof[2] + .012, escuro(c1, .1), { e: .5, f: .5 }); }
  if (cima.gola){ m.osso = so(O.tronco); for (const s of [-1, 1]) m.caixa(.062, .034, .016, s * .036, E.pesc - .032, E.prof[5] * .72, cima.gola, { r: .006, rz: -s * .5, rx: -.6 }); }
  if (cima.estampa){ m.osso = doTorso; m.coracao(crian ? .03 : .042, 0, (E.cintura + E.peito) / 2 + .06, corTorso((E.cintura + E.peito) / 2 + .06, E.prof) + .006, cima.estampa, { nv: 4 }); }
  // ---- braço e mão
  for (const s of [1, -1]){
    const b = s > 0 ? O.bracoE : O.bracoD, a = s > 0 ? O.anteE : O.anteD, A = [s * E.ox, E.ombro - (crian ? .03 : .046), 0], J = [s * (E.ox + .012), E.cotovelo, 0], P = [s * (E.ox + .016), E.pulso, .006], [r0, r1, r2] = E.braco, f = junta(b, a, E.cotovelo, .04), longa = cima.t === "moletom" || cima.manga === "longa";
    m.osso = f; if (longa){ m.capsula(A, J, r0 + .012, r1 + .011, c1, { nu: 10, nm: 3, ao: 0, pinta }); m.capsula(J, [P[0], P[1] + .02, P[2]], r1 + .011, r2 + .012, c1, { nu: 10, nm: 3, ao: 0, pinta }); m.osso = so(a); m.cilindro(r2 + .014, r2 + .013, .032, P[0], P[1] + .005, P[2], escuro(c1, .14), { n: 9, r: .006 }); }
    else { m.capsula(A, J, r0, r1, pele, { nu: 9, nm: 3, ao: 0 }); m.capsula(J, P, r1, r2, pele, { nu: 9, nm: 3, ao: 0 }); if (cima.t !== "regata"){ m.osso = so(b); const y1 = mist(A[1], J[1], .52); m.superficie((u, v) => { const g = u * TAU, t = v < .7 ? mist(y1, A[1], v / .7) : A[1] + Math.sin((v - .7) / .3 * Math.PI / 2) * (r0 + .016), r = v < .7 ? r0 + .015 + (1 - v) * .006 : Math.cos((v - .7) / .3 * Math.PI / 2) * (r0 + .016); return [A[0] + s * .002 + Math.sin(g) * r, t, Math.cos(g) * r]; }, 11, 9, c1, { meio: [A[0], (y1 + A[1]) / 2, 0], ao: 0, pinta }); } }
    m.osso = so(a); const M = E.mao; m.bola(M * .74, M * 1.25, M * .95, P[0], P[1] - M * .95, P[2] + .004, pele, { nu: 9, nv: 7, ao: 0 }); m.capsula([P[0] - s * M * .1, P[1] - M * .5, P[2] + M * .7], [P[0] - s * M * .3, P[1] - M * 1.35, P[2] + M * 1.15], M * .32, M * .27, pele, { nu: 6, nv: 1, ao: 0 });
    if (ap.relogio && s > 0) m.cilindro(r2 + .01, r2 + .01, .02, P[0], P[1] + .02, P[2], ap.relogio, { n: 9, r: .004 });
  }
  cabeca(m, ap, E, q, pele, so); return { m, E };
}

function cabeca(m, ap, E, q, pele, so){
  const [rx, ry, rz] = E.cr, cy = E.cab, H = so(O.cabeca); m.osso = H; m.capsula([0, E.pesc - .05, -.004], [0, E.cab - ry * .6, .0], .05 * q, .05 * q, escuro(pele, .1), { nu: 10, nv: 1, ao: 0 });
  // forma do rosto: queixo um pouco mais fino, bochecha cheia
  const forma = (a, b, k = 1) => { const c = Math.cos(b), s = Math.sin(b), fino = s < 0 ? 1 - .17 * s * s : 1 - .03 * s; return [Math.sin(a) * c * rx * fino * k, cy + s * ry * (s < 0 ? .98 : 1) * k, Math.cos(a) * c * rz * (s < 0 ? 1 - .06 * s * s : 1) * k + (s < 0 ? -s * .012 * q : 0)]; };
  const face = (x, y) => { const s = clamp(y / ry, -1, 1), b = Math.asin(s), c = Math.cos(b), fino = s < 0 ? 1 - .17 * s * s : 1 - .03 * s; return [x, cy + y, Math.cos(Math.asin(clamp(x / (rx * c * fino), -1, 1))) * c * rz + (s < 0 ? -s * .012 * q : 0)]; };
  m.superficie((u, v) => forma(u * TAU, (v - .5) * Math.PI), 20, 14, pele, { meio: [0, cy, 0], ao: .08 });
  if (!["longo", "ondulado", "chanel"].includes(ap.cabelo.t)) for (const s of [-1, 1]){ m.bola(.022 * q, .038 * q, .03 * q, s * rx * .99, cy - .012 * q, -.008, pele, { nu: 8, nv: 6, ao: 0 }); m.bola(.008 * q, .022 * q, .016 * q, s * (rx * .99 + .016 * q), cy - .012 * q, .004, escuro(pele, .22), { nu: 6, nv: 4, ao: 0 }); if (ap.brinco) m.bola(.011, .011, .011, s * (rx + .012 * q), cy - .06 * q, .0, ap.brinco, { nu: 6, nv: 4, ao: 0 }); }
  m.bola(.019 * q, .015 * q, .017 * q, 0, cy - .028 * q, face(0, -.028 * q)[2] + .004, mesclar(pele, "#e8685e", .06), { nu: 9, nv: 6, ao: 0 });
  // olhos: oval escuro com brilho; bochecha rosada
  const ex = .062 * q, ey = .006 * q, P = face(ex, ey), g = Math.atan2(ex / rx / rx, P[2] / rz / rz); for (const s of [-1, 1]){
    m.osso = so(O.olhos); m.bola(.027 * q, .0345 * q, .008 * q, s * ex, cy + ey, P[2] - .0025, "#fffaf4", { ry: s * g, nu: 14, nv: 8, ao: 0 }); m.bola(.0205 * q, .0275 * q, .008 * q, s * (ex - .002 * q), cy + ey - .001, P[2] + .0005, ap.olho || "#3a2230", { ry: s * g, nu: 12, nv: 8, ao: 0 }); m.bola(.0125 * q, .0175 * q, .007 * q, s * (ex - .002 * q), cy + ey - .001, P[2] + .0035, "#170d16", { ry: s * g, nu: 10, nv: 6, ao: 0 }); m.bola(.0072 * q, .0085 * q, .004 * q, s * ex + .006 * q, cy + ey + .012 * q, P[2] + .0095 * q, "#ffffff", { ry: s * g, nu: 7, nv: 5, ao: 0 }); m.bola(.0036 * q, .0042 * q, .003 * q, s * ex - .008 * q, cy + ey - .012 * q, P[2] + .0085 * q, "#cdbfe0", { nu: 5, nv: 4, ao: 0 });
    if (ap.cilios) m.capsula([s * (ex + .008 * q), cy + ey + .0355 * q, P[2] + .001], [s * (ex + .037 * q), cy + ey + .0285 * q, P[2] - .011 * q], .0052 * q, .003 * q, "#2a1a24", { nu: 5, nv: 1, ao: 0 });
    m.osso = H; const B = face(.098 * q, -.045 * q); m.bola(.024 * q, .017 * q, .006, s * B[0], B[1], B[2] - .002, mesclar(pele, "#ef6a6a", .34), { ry: s * .72, nu: 9, nv: 5, ao: 0 });
    m.osso = so(s > 0 ? O.sobE : O.sobD); const S0 = face(.036 * q, .069 * q), S1 = face(.064 * q, .0765 * q), S2 = face(.092 * q, .064 * q), cs = escuro(ap.cabelo.c, .1), rr = (ap.corpo === "m" ? .0078 : .0056) * q; m.capsula([s * S0[0], S0[1], S0[2] + .002], [s * S1[0], S1[1], S1[2] + .002], rr * .9, rr, cs, { nu: 5, nv: 1, ao: 0 }); m.capsula([s * S1[0], S1[1], S1[2] + .002], [s * S2[0], S2[1], S2[2] + .002], rr, rr * .6, cs, { nu: 5, nv: 1, ao: 0 });
  }
  // boca: sorriso (vira pra baixo quando triste) e boca aberta (cresce pra falar, comer, rir)
  m.osso = so(O.sorriso); let ant = null; const lab = mesclar(escuro(pele, .5), "#8c2038", .5); for (let i = 0; i <= 8; i++){ const u = i / 4 - 1, x = u * .05 * q, y = -.086 * q + u * u * .028 * q, F = face(x, y), p = [F[0], F[1], F[2] + .0025]; if (ant) m.capsula(ant, p, .0066 * q, .0066 * q, lab, { nu: 5, nv: 1, ao: 0 }); ant = p; }
  m.osso = so(O.boca); const Z = face(0, -.08 * q)[2]; m.bola(.0235 * q, .022 * q, .01 * q, 0, cy - .082 * q, Z - .001, "#5e1f33", { nu: 12, nv: 7, ao: 0 }); m.bola(.015 * q, .009 * q, .008 * q, 0, cy - .093 * q, Z + .003, "#e8707a", { nu: 8, nv: 5, ao: 0 });
  m.osso = H; cabelo(m, ap, { rx, ry, rz, cy, q, face, forma }, so);
  if (ap.oculos){ m.osso = H; for (const s of [-1, 1]) m.superficie((u, v) => { const a = u * TAU, b = v * TAU, R = .037 * q, r = .0044 * q; return [s * .062 * q + Math.sin(a) * (R + Math.cos(b) * r), cy + .004 + Math.cos(a) * (R * .92 + Math.cos(b) * r), rz * 1.0 + .012 * q + Math.sin(b) * r]; }, 18, 5, ap.oculos, { meio: u => [s * .062 * q + Math.sin(u * TAU) * .037 * q, cy + .004 + Math.cos(u * TAU) * .034 * q, rz + .012 * q], ao: 0 }); m.capsula([-.026 * q, cy + .008, rz + .014 * q], [.026 * q, cy + .008, rz + .014 * q], .004 * q, .004 * q, ap.oculos, { nu: 5, nv: 1, ao: 0 }); for (const s of [-1, 1]) m.capsula([s * .098 * q, cy + .008, rz + .006 * q], [s * rx * 1.03, cy + .006, .0], .004 * q, .004 * q, ap.oculos, { nu: 5, nv: 1, ao: 0 }); }
}

// touca de cabelo que termina exatamente na linha do cabelo (sem serrilhado) + as peças de cada penteado
function cabelo(m, ap, h, so){
  const { rx, ry, rz, cy, q, face } = h, c = ap.cabelo.c, cl = vivo(c, 1.75), t = ap.cabelo.t, solto = so(O.cabelo), H = so(O.cabeca), G = Math.PI / 180;
  // linha: altura (graus) na frente, na têmpora e atrás; lado = risca de lado
  const touca = (fr, tm, tr, vol, o = {}) => m.superficie((u, v) => {
    const a = u * TAU, d = Math.abs(((u + .5) % 1) - .5) * 360; let lim = d < 62 ? mist(fr, tm, suave(28, 62, d)) : d < 105 ? mist(tm, tm - 14, suave(62, 105, d)) : mist(tm - 14, tr, suave(105, 150, d)); if (o.lado) lim += Math.sin(a + .9) * o.lado * suave(75, 20, d); if (o.ondas) lim += Math.sin(a * o.ondas) * 3;
    const b = mist(90, lim, v) * G, k = 1 + vol * Math.sin(Math.min(1, v * 1.02) * Math.PI * .5 + .55) * (1 - Math.pow(v, 7) * .8) + (o.topete || 0) * suave(70, 0, d) * Math.sin(v * Math.PI) , cb = Math.cos(b); return [Math.sin(a) * cb * rx * k * (o.lx || 1), cy + Math.sin(b) * ry * k + .004, Math.cos(a) * cb * rz * k - .006 * q];
  }, 40, 10, c, { meio: [0, cy, 0], topo: cl, ao: .1 });
  const mecha = (pts, r0, r1, cc = c) => { for (let i = 0; i < pts.length - 1; i++) m.capsula(pts[i], pts[i + 1], mist(r0, r1, i / (pts.length - 1)), mist(r0, r1, (i + 1) / (pts.length - 1)), cc, { nu: 8, nv: 2, ao: 0 }); };
  // cabelo comprido: uma capa grossa em volta da cabeça, aberta no rosto (fora + avesso)
  const manto = (a0, y1, larg, o = {}) => { for (const av of [0, 1]) m.superficie((u, v) => {
    const g = mist(a0, 360 - a0, u) * G, pt = Math.sin(Math.min(u, 1 - u) * Math.PI), frente = 1 - suave(0, .16, Math.min(u, 1 - u)), y = mist(cy + (o.y0 || .115) * q, y1 + Math.sin(g * (o.pontas || 9)) * .018 * q + frente * (o.sobe || 0) * q, v), on = Math.sin(v * (o.onda || 0) * TAU + (u < .5 ? 0 : 1)) * .013 * q * Math.min(1, v * 3) + Math.sin(g * 11 + v * 5) * .0045 * q * v, esp = av ? -.034 * q * pot(Math.min(1, pt * 6), .5) : 0, e = (y - cy) / (ry * 1.1), R = (y > cy ? 1.108 * Math.sqrt(Math.max(.05, 1 - e * e)) : 1.108) * mist(.97, 1, suave(0, .09, v)) + larg * suave(.1, .62, v) * Math.sin(Math.min(1, v * 1.1) * Math.PI * .62) - (o.fecha || 0) * v * v;
    return [Math.sin(g) * (rx * R + on + esp), y, Math.cos(g) * (rz * (R + .02) + on + esp) - .006 * q - v * .028 * q + frente * v * .02 * q]; }, 34, 12, c, { meio: [0, cy - .1, .02], topo: cl, ao: .2, dentro: av });
  };
  if (t === "careca") return;
  if (t === "longo" || t === "ondulado"){
    const on = t === "ondulado"; touca(35, 12, -30, .1, { lado: 8 }); m.osso = solto; manto(58, cy - (on ? .33 : .4) * q, on ? .2 : .1, { onda: on ? 1.6 : 0, sobe: on ? .06 : .04, fecha: on ? 0 : .06 }); m.osso = H;
    mecha([[-.02 * q, cy + ry * .9, rz * .56], [-.075 * q, cy + .118 * q, rz * .84], [-.128 * q, cy + .062 * q, rz * .72], [-.158 * q, cy - .005 * q, rz * .46]], .034 * q, .018 * q, cl); mecha([[.03 * q, cy + ry * .9, rz * .54], [.095 * q, cy + .115 * q, rz * .78], [.142 * q, cy + .055 * q, rz * .62], [.162 * q, cy - .005 * q, rz * .42]], .032 * q, .018 * q, cl);
  } else if (t === "chanel"){
    touca(20, 0, -34, .11, {}); m.osso = solto; manto(50, cy - .17 * q, .11, { y0: .1, pontas: 0, fecha: .03 }); m.osso = H; for (let i = 0; i < 7; i++){ const x = (i - 3) * .034 * q, F = face(x, .075 * q); m.capsula([x * .9, cy + ry * .72, rz * .66], [F[0], F[1], F[2] + .008 * q], .024 * q, .018 * q, i % 2 ? cl : c, { nu: 7, nv: 2, ao: 0 }); }
  } else if (t === "rabo" || t === "coque"){
    touca(36, 10, -26, .075, { lado: 4 }); if (t === "coque"){ m.bola(.075 * q, .068 * q, .072 * q, 0, cy + ry * 1.12, -.035 * q, c, { nu: 12, nv: 8, topo: cl }); m.torno([[.045 * q, 0, .6, -.6], [.056 * q, .012, 1, 0], [.045 * q, .024, .6, .6]], 0, cy + ry * .96, -.03 * q, ap.cabelo.laco || "#ef7f6d", { n: 12 }); }
    else { m.bola(.03 * q, .03 * q, .03 * q, 0, cy + .1 * q, -rz * 1.12, ap.cabelo.laco || "#ef7f6d", { nu: 8, nv: 6 }); m.osso = solto; mecha([[0, cy + .1 * q, -rz * 1.18], [0, cy + .06 * q, -rz * 1.5], [0, cy - .1 * q, -rz * 1.58], [0, cy - .26 * q, -rz * 1.42]], .05 * q, .022 * q); m.osso = H; }
    for (const s of [-1, 1]) mecha([[s * rx * .84, cy + .09 * q, rz * .5], [s * rx * .99, cy - .01 * q, rz * .4], [s * rx * .98, cy - .07 * q, rz * .4]], .016 * q, .008 * q);
  } else if (t === "cacheado" || t === "black"){
    touca(30, 8, -28, t === "black" ? .16 : .07); const n = t === "black" ? 46 : 38, R = t === "black" ? 1.2 : 1.07, s0 = (t === "black" ? .052 : .04) * q; for (let i = 0; i < n; i++){ const y = 1 - (i + .5) / n * (t === "black" ? 1.25 : 1.22), a = i * 2.39996, r = Math.sqrt(Math.max(0, 1 - y * y)), X = Math.sin(a) * r, Z = Math.cos(a) * r; if (Z > .5 && y < .5) continue; if (y < -.02 && Z > -.15) continue; if (y < .22 && Z > .3) continue; const k = s0 * (.86 + (i * 7 % 5) * .07); m.bola(k, k * .92, k, X * rx * R, cy + y * ry * R + .006, Z * rz * R - .006 * q, i % 3 ? c : cl, { nu: 8, nv: 6, ao: 0 }); }
  } else if (t === "puffs"){
    touca(34, 9, -28, .055); const risca = []; for (let i = 0; i <= 8; i++){ const v = mist(.05, .97, i / 8), b = mist(90, 34, v) * G, k = 1 + .055 * Math.sin(Math.min(1, v * 1.02) * Math.PI * .5 + .55) * (1 - Math.pow(v, 7) * .8); risca.push([0, cy + Math.sin(b) * ry * k + .0025, Math.cos(b) * rz * k - .006 * q - .0015]); }
    mecha(risca, .0042 * q, .0042 * q, escuro(ap.pele, .1)); // risca no meio, acompanhando a curva da touca
    for (const s of [-1, 1]){ const X = s * rx * .92, Y = cy + ry * .86, Z = -.03 * q; for (let i = 0; i < 13; i++){ const y = 1 - (i + .5) / 13 * 2, a = i * 2.4, r = Math.sqrt(1 - y * y), k = .036 * q; m.bola(k, k, k, X + s * .03 * q + Math.sin(a) * r * .046 * q, Y + .03 * q + y * .046 * q, Z + Math.cos(a) * r * .046 * q, i % 3 ? c : cl, { nu: 7, nv: 5, ao: 0 }); } m.bola(.056 * q, .056 * q, .056 * q, X + s * .03 * q, Y + .03 * q, Z, c, { nu: 9, nv: 7 }); m.bola(.03 * q, .03 * q, .03 * q, X - s * .012 * q, Y - .018 * q, Z, ap.cabelo.laco || "#ef7f6d", { nu: 8, nv: 5 }); }
  } else if (t === "raspado") touca(33, 13, -25, .022);
  else if (t === "franja"){
    touca(24, 4, -28, .1); for (let i = 0; i < 8; i++){ const x = (i - 3.5) * .031 * q, F = face(x, (.07 + (i % 2) * .008) * q); m.capsula([x * .8, cy + ry * .8, rz * .6], [F[0], F[1], F[2] + .009 * q], .026 * q, .017 * q, i % 2 ? cl : c, { nu: 7, nv: 2, ao: 0 }); } for (const s of [-1, 1]) m.capsula([s * rx * .93, cy + .06 * q, rz * .34], [s * rx * .95, cy - .03 * q, rz * .26], .022 * q, .012 * q, c, { nu: 7, nv: 2, ao: 0 });
  } else { // curto
    touca(31, 12, -24, .095, { lado: 6, topete: ap.chapeu ? 0 : .06 }); if (!ap.chapeu){ const T = [[-.09, .13, .78], [-.045, .145, .9], [.005, .15, .95], [.055, .145, .9], [.1, .125, .76]]; T.forEach(([x, y, z], i) => m.capsula([x * q - .03 * q, cy + ry * .98, rz * .3], [x * q + .012 * q, cy + y * q, rz * z + .012 * q], .034 * q, .021 * q, i % 2 ? cl : c, { nu: 7, nv: 2, ao: 0 })); }
  }
  if (ap.chapeu){ // de pescador (aba em volta) ou de palha (aba larga)
    const { c: cc, fita } = ap.chapeu, pa = ap.chapeu.t === "palha", R = rx * (pa ? 1.72 : 1.42), y0 = cy + .084 * q, hc = (pa ? .15 : .145) * q; m.osso = H; m.torno([[R * .99, -.03 * q, 0, -1], [R, -.022 * q, 1, 0], [R * .985, -.014 * q, .4, .9], [rx * 1.12, .012 * q, .6, .8], [rx * 1.1, .03 * q, 1, .1], [rx * 1.02, hc * .82, 1, .25], [rx * .86, hc * 1.02, .4, .9], [0, hc * 1.06, 0, 1]], 0, y0, -.004 * q, cc, { n: 26, az: rz / rx, ao: .05 }); m.torno([[rx * .9, .005 * q, 0, -1], [R * .99, -.032 * q, 0, -1]], 0, y0, -.004 * q, escuro(cc, .22), { n: 26, az: rz / rx, ao: 0 });
    if (fita) m.torno([[rx * 1.118, .02 * q, 1, 0], [rx * 1.105, .05 * q, 1, 0]], 0, y0, -.004 * q, fita, { n: 26, az: rz / rx, ao: 0 });
  }
  if (ap.bigode){ m.osso = H; for (const s of [-1, 1]){ const A = face(.004 * q, -.053 * q), B = face(.03 * q, -.058 * q), F = face(.052 * q, -.05 * q); m.capsula([s * A[0], A[1], A[2] + .005], [s * B[0], B[1], B[2] + .006], .0095 * q, .0105 * q, ap.bigode, { nu: 7, nv: 2, ao: 0 }); m.capsula([s * B[0], B[1], B[2] + .006], [s * F[0], F[1], F[2] + .003], .0105 * q, .004 * q, ap.bigode, { nu: 7, nv: 2, ao: 0 }); } }
  if (ap.barba){ m.osso = H; m.superficie((u, v) => { const a = mist(-100, 100, u) * G, d = Math.abs(u - .5) * 2, top = mist(-38, 6, Math.pow(d, 3.4)), b = mist(mist(-68, -20, Math.pow(d, 2.2)), top, v) * G, k = 1 + .034 * Math.sin(Math.min(v * 1.25, 1) * Math.PI) + .006, F = h.forma(a, b, k); return F; }, 24, 8, ap.barba, { meio: [0, cy, 0], ao: 0 }); if (!ap.bigode) for (const s of [-1, 1]){ const A = face(.003 * q, -.054 * q), B = face(.026 * q, -.0575 * q), D = face(.047 * q, -.049 * q); m.capsula([s * A[0], A[1], A[2] + .003], [s * B[0], B[1], B[2] + .003], .006 * q, .0066 * q, ap.barba, { nu: 6, nv: 1, ao: 0 }); m.capsula([s * B[0], B[1], B[2] + .003], [s * D[0], D[1], D[2] + .002], .0066 * q, .0032 * q, ap.barba, { nu: 6, nv: 1, ao: 0 }); } }
}

// ---- coisas que vão na mão
const ITENS = {
  prato: m => { m.torno([[0, 0, 0, -1], [.05, 0, 0, -1], [.1, .018, .5, .8], [.098, .02, 0, 1], [.05, .008, 0, 1], [0, .008, 0, 1]], 0, 0, 0, "#fffaf2", { n: 14 }); m.bola(.03, .022, .03, -.025, .022, 0, "#f2b441", { nu: 8, nv: 5 }); m.bola(.028, .024, .026, .028, .02, .015, "#8fc45a", { nu: 8, nv: 5 }); m.bola(.024, .02, .03, .01, .022, -.032, "#c9694f", { nu: 8, nv: 5 }); },
  sanduba: m => { m.torno([[0, 0, 0, -1], [.05, 0, 0, -1], [.09, .015, .5, .8], [.05, .008, 0, 1], [0, .008, 0, 1]], 0, 0, 0, "#fffaf2", { n: 12 }); m.caixa(.1, .02, .08, 0, .012, 0, "#e0b070", { r: .012 }); m.caixa(.108, .008, .088, 0, .032, 0, "#8fc45a", { r: .003 }); m.caixa(.1, .008, .08, 0, .04, 0, "#e4513f", { r: .003 }); m.caixa(.1, .022, .08, 0, .048, 0, "#e0b070", { r: .012 }); },
  copo: m => m.cilindro(.024, .03, .08, 0, -.02, 0, "#bfe6f5", { n: 10 }),
  caneca: m => { m.cilindro(.032, .034, .075, 0, -.02, 0, "#ef7f6d", { n: 10 }); m.capsula([.034, .04, 0], [.05, .015, 0], .007, .007, "#ef7f6d", { nu: 5 }); },
  livro: m => { for (const s of [-1, 1]){ m.caixa(.13, .012, .18, s * .062, 0, 0, "#8d74c4", { r: .004, rz: s * .16 }); m.caixa(.12, .014, .168, s * .06, .01, 0, "#fffaf2", { r: .004, rz: s * .16 }); } },
  celular: m => { m.caixa(.05, .1, .009, 0, 0, 0, "#3b3450", { r: .006 }); m.caixa(.042, .088, .002, 0, .006, .0055, "#a5dfcf", { r: 0, ao: 0 }); },
  controle: m => m.caixa(.03, .02, .11, 0, 0, .02, "#3b3450", { r: .008 }),
  garfo: m => m.capsula([0, 0, 0], [0, .0, .1], .005, .008, "#cdd2dc", { nu: 5 }),
  colher: m => { m.capsula([0, 0, 0], [0, -.14, .05], .007, .007, "#c98f5c", { nu: 5 }); m.bola(.02, .026, .012, 0, -.155, .056, "#c98f5c", { nu: 7, nv: 5 }); },
  faca: m => { m.capsula([0, 0, 0], [0, 0, .05], .01, .01, "#3b3450", { nu: 5 }); m.caixa(.005, .03, .12, 0, -.02, .12, "#cdd2dc", { r: .002 }); },
  chave: m => { m.capsula([0, -.05, 0], [0, .0, .13], .012, .013, "#aeb6c6", { nu: 6 }); m.torno([[.02, 0, -1, -.3], [.036, 0, 1, -.3], [.036, .016, 1, .3], [.02, .016, -1, .3]], 0, .0, .155, "#aeb6c6", { n: 12, rx: .3 }); m.capsula([0, -.06, -.02], [0, -.02, .07], .017, .017, "#ef7f6d", { nu: 6 }); },
  extintor: m => { m.cilindro(.06, .064, .27, 0, -.33, .02, "#e4402f", { n: 14, r: .025 }); m.cilindro(.022, .026, .05, 0, -.075, .02, "#3b3450", { n: 10 }); m.caixa(.03, .016, .13, 0, -.03, .01, "#3b3450", { r: .006 }); m.capsula([0, -.05, .05], [0, -.03, .16], .012, .012, "#3b3450", { nu: 6 }); m.cilindro(.014, .036, .06, 0, -.06, .2, "#3b3450", { n: 10, rx: 1.5 }); m.caixa(.07, .08, .006, 0, -.25, .082, "#fff6ea", { r: .003 }); },
  rodo: m => { m.capsula([0, -.88, 0], [0, .42, 0], .013, .013, "#e6bd8c", { nu: 6 }); m.capsula([0, .3, 0], [0, .42, 0], .017, .017, "#2f8f8a", { nu: 6 }); m.caixa(.34, .035, .05, 0, -.92, 0, "#2f8f8a", { r: .012 }); m.caixa(.32, .03, .014, 0, -.95, 0, "#3b3450", { r: .004 }); },
  regador: m => { m.cilindro(.07, .075, .13, 0, -.16, .02, "#2f8f8a", { n: 12 }); m.capsula([0, -.12, .08], [0, -.03, .22], .014, .012, "#2f8f8a", { nu: 6 }); m.cilindro(.014, .034, .03, 0, -.03, .22, "#f2b441", { n: 10, rx: .9 }); m.capsula([0, -.03, .06], [0, .01, .0], .01, .01, "#256f6c", { nu: 5 }); m.capsula([0, .01, .0], [0, -.04, -.05], .01, .01, "#256f6c", { nu: 5 }); },
  pincel: m => { m.capsula([0, -.03, 0], [0, .05, .09], .006, .006, "#c98f5c", { nu: 5 }); m.bola(.011, .02, .011, 0, .06, .1, "#ef7f6d", { nu: 6, nv: 5 }); },
  escova: m => { m.caixa(.012, .012, .13, 0, 0, .04, "#5a8fd6", { r: .005 }); m.caixa(.013, .018, .03, 0, .01, .09, "#fffaf2", { r: .003 }); },
  pipoca: m => { m.cilindro(.045, .066, .11, 0, -.03, 0, "#fff6ea", { n: 14, r: .004 }); for (let i = 0; i < 7; i++){ const a = i / 7 * TAU; m.caixa(.024, .108, .006, Math.sin(a) * .056, -.028, Math.cos(a) * .056, "#e4513f", { r: 0, ry: a, rx: -.19, ao: 0 }); } for (let i = 0; i < 15; i++){ const a = i * 2.4, r = Math.sqrt(i / 15) * .056; m.bola(.02, .017, .02, Math.sin(a) * r, .086 + (1 - i / 15) * .022, Math.cos(a) * r, i % 3 ? "#fff3cf" : "#ffe08a", { nu: 6, nv: 4 }); } },
  fatia: m => { m.torno([[0, 0, 0, -1], [.05, 0, 0, -1], [.09, .015, .5, .8], [.05, .008, 0, 1], [0, .008, 0, 1]], 0, 0, 0, "#fffaf2", { n: 12 }); for (const [y, h, c] of [[.012, .02, "#c98f5c"], [.032, .008, "#fff3e0"], [.04, .02, "#c98f5c"], [.06, .012, "#f59bb0"]]) m.caixa(.05, h, .095, 0, y, 0, c, { r: .003 }); m.bola(.013, .013, .013, 0, .08, .02, "#d9402f", { nu: 7, nv: 5 }); },
  maca: m => { m.bola(.036, .034, .036, 0, -.012, .02, "#d9402f", { nu: 11, nv: 8 }); m.capsula([0, .018, .02], [.006, .036, .02], .003, .003, "#6e4a3a", { nu: 4 }); m.bola(.014, .004, .008, .014, .03, .02, "#6fae5c", { nu: 6, nv: 4 }); },
  laranja: m => { m.bola(.036, .035, .036, 0, -.012, .02, "#f59a2f", { nu: 11, nv: 8 }); m.bola(.005, .003, .005, 0, .022, .02, "#6fae5c", { nu: 5, nv: 3 }); },
  violao: (m, c) => comPaleta(Object.assign({}, BASE, { mad: c || BASE.mad }), () => D._violao(m)),
  bloco: m => m.caixa(.07, .07, .07, 0, -.05, .03, "#ef7f6d", { r: .008 }),
  flores: m => { m.cilindro(.012, .05, .15, 0, -.06, 0, "#fff6ea", { n: 9, r: .003 }); m.capsula([0, -.1, 0], [0, -.05, 0], .012, .012, "#6fae5c", { nu: 6 }); m.cilindro(.02, .02, .018, 0, -.045, 0, "#f0447c", { n: 9, r: .003 }); for (let i = 0; i < 9; i++){ const a = i * 2.4, r = Math.sqrt(i / 9) * .062, x = Math.sin(a) * r, z = Math.cos(a) * r, y = .125 - r * .5; m.bola(.026, .021, .026, x, y, z, ["#ef5f7f", "#ffc233", "#ffd6e4", "#ef7f6d"][i % 4], { nu: 8, nv: 5 }); m.bola(.01, .01, .01, x, y + .017, z, i % 4 === 1 ? "#d9733a" : "#fff3c0", { nu: 5, nv: 4 }); } for (let i = 0; i < 5; i++) m.bola(.018, .008, .03, Math.sin(i * 1.26 + .6) * .062, .082, Math.cos(i * 1.26 + .6) * .062, "#6fae5c", { nu: 6, nv: 4 }); },
  alianca: m => { m.caixa(.066, .034, .056, 0, -.012, .02, "#b5365c", { r: .008 }); m.caixa(.054, .008, .044, 0, .02, .02, "#fff6ea", { r: .003 }); m.caixa(.066, .05, .016, 0, .024, -.012, "#b5365c", { r: .006, rx: -.25 }); for (let i = 0; i < 9; i++){ const a = i / 9 * TAU; m.bola(.0052, .0052, .0052, Math.sin(a) * .015, .044 + Math.cos(a) * .015, .022, "#ffd34a", { nu: 5, nv: 4 }); } m.bola(.009, .009, .009, 0, .064, .022, "#dff6ff", { nu: 6, nv: 5 }); },
  bolo: m => { m.torno([[0, 0, 0, -1], [.08, 0, 0, -1], [.15, .018, .5, .8], [.146, .022, 0, 1], [.07, .008, 0, 1], [0, .008, 0, 1]], 0, -.02, 0, "#fffaf2", { n: 18 }); m.cilindro(.112, .112, .07, 0, -.01, 0, "#c98f5c", { n: 18, r: .008 }); m.cilindro(.115, .115, .024, 0, .042, 0, "#f59bb0", { n: 18, r: .008 }); for (let i = 0; i < 7; i++){ const a = i / 7 * TAU; m.bola(.014, .014, .014, Math.sin(a) * .08, .074, Math.cos(a) * .08, "#d9402f", { nu: 7, nv: 5 }); } },
  sacola: m => { m.caixa(.2, .26, .1, 0, -.3, 0, "#f2b441", { r: .02 }); m.capsula([-.05, -.05, 0], [0, 0, 0], .006, .006, "#8f5f41", { nu: 4 }); m.capsula([.05, -.05, 0], [0, 0, 0], .006, .006, "#8f5f41", { nu: 4 }); }
};
const NA_ESQ = { prato: 1, sanduba: 1, pipoca: 1, fatia: 1, livro: 2 }; // 1 = mão esquerda, 2 = no meio das duas
const geosItem = {}; let matItem = null, texSombra = null;
const pegaItem = n => geosItem[n] || (geosItem[n] = (() => { const m = new Molde(), i = n.indexOf("#"); ITENS[i > 0 ? n.slice(0, i) : n](m, i > 0 ? n.slice(i) : null); return m.geo(); })());

export class Pessoa {
  constructor(ficha){
    this.ficha = ficha; this.id = ficha.id; this.grupo = new Group(); this.mat = material({ gente: true }); matItem = matItem || material({ gente: true });
    this.T = new Float32Array(N_CANAIS); this.A = new Float32Array(N_CANAIS); this.t = Math.random() * 40; this.fase = 0; this.pisca = 1 + Math.random() * 3; this.olhoK = 1; this.velC = 0; this.dirAnt = 0; this.maos = {};
    this.monta(ficha.ap); posar(this.A, { pose: "pe", t: 0, E: this.E }); this.aplica(1);
    if (!texSombra){ const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 3, 32, 32, 31); r.addColorStop(0, "rgba(38,20,58,.55)"); r.addColorStop(.55, "rgba(38,20,58,.28)"); r.addColorStop(1, "rgba(38,20,58,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); texSombra = new CanvasTexture(c); }
    this.sombra = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: texSombra, transparent: true, depthWrite: false })); this.sombra.rotation.x = -Math.PI / 2; this.sombra.renderOrder = 1; this.sombra.visible = false; this.grupo.add(this.sombra);
  }
  monta(ap){
    if (this.malha){ this.grupo.remove(this.malha); this.malha.geometry.dispose(); this.malha.skeleton.dispose(); }
    const { m, E } = corpo(ap), crian = ap.idade === "crianca"; this.E = E; this.triangulos = m.triangulos; const P = [[0, E.quadril, 0], [0, E.cintura, 0], [0, E.pesc, 0], [E.ox, E.ombro - (crian ? .03 : .046), 0], [E.ox + .012, E.cotovelo, 0], [-E.ox, E.ombro - (crian ? .03 : .046), 0], [-E.ox - .012, E.cotovelo, 0], [E.qx, E.quadril - .01, 0], [E.qx * 1.02, E.joelho, 0], [-E.qx, E.quadril - .01, 0], [-E.qx * 1.02, E.joelho, 0], [E.qx * 1.02, E.torn, -.008], [-E.qx * 1.02, E.torn, -.008], [0, E.cab + .006, 0], [0, E.cab - .078 * E.cr[0] / .165, E.cr[2] * .8], [0, E.cab - .076 * E.cr[0] / .165, E.cr[2] * .8], [.064 * E.cr[0] / .165, E.cab + .06, E.cr[2] * .85], [-.064 * E.cr[0] / .165, E.cab + .06, E.cr[2] * .85], [0, E.cab + .05, -E.cr[2] * .5], [0, E.quadril - .01, 0], [0, E.quadril - .01, 0]];
    const B = this.ossos = P.map(() => new Bone()); P.forEach((p, i) => { const a = PAI[i] < 0 ? [0, 0, 0] : P[PAI[i]]; B[i].position.set(p[0] - a[0], p[1] - a[1], p[2] - a[2]); B[i].rotation.order = "YXZ"; if (PAI[i] >= 0) B[PAI[i]].add(B[i]); }); this.repouso = P;
    B[0].updateMatrixWorld(true); const s = new SkinnedMesh(m.geo(), this.mat); s.add(B[0]); s.bind(new Skeleton(B)); s.castShadow = true; s.receiveShadow = true; s.frustumCulled = false; this.malha = s; this.grupo.add(s);
    for (const l of ["E", "D"]){ const g = new Mesh(pegaItem("copo"), matItem); g.visible = false; g.castShadow = true; g.position.set((l === "E" ? 1 : -1) * .004, E.pulso - E.cotovelo - E.mao * 1.1, E.mao * .5); B[l === "E" ? O.anteE : O.anteD].add(g); this.maos[l] = g; } const colo = this.maos.C = new Mesh(pegaItem("copo"), matItem); colo.visible = false; colo.castShadow = true; colo.scale.setScalar(crian ? .7 : .92); colo.rotation.set(-.08, .1, -1.2); B[O.tronco].add(colo); // o violão vai no colo, não na mão
    this.item = null;
  }
  // violão vai no colo; bolo, na frente do corpo, com as duas mãos; o resto, na mão
  segura(item){
    if (item === this.item) return; this.item = item; const { E: e, D: d, C: c } = this.maos; e.visible = d.visible = c.visible = false; if (!item) return; if (item.startsWith("violao") || item === "bolo"){ const v = item !== "bolo"; c.geometry = pegaItem(item); c.visible = true; c.userData.bolo = !v; c.rotation.set(v ? -.08 : 0, v ? .1 : 0, v ? -1.2 : 0); c.scale.setScalar(v ? this.E.quadril < .6 ? .7 : .92 : 1); return; } const [a, b] = item.split("+");
    for (const n of [a, b]) if (n){ const g = NA_ESQ[n] ? e : d; g.geometry = pegaItem(n); g.visible = true; g.rotation.set(0, 0, 0); g.scale.setScalar(n === "rodo" && this.E.quadril < .6 ? .62 : 1); g.userData.nome = n; }
  }
  // e = { pose, gesto, x, y, z, ry, vel, h, olha: [x, y, z] | null, ... }
  atualiza(dt, e, acel = 1){
    this.t += dt * Math.min(acel, 3); const g = this.grupo; g.position.set(e.x, e.y || 0, e.z); g.rotation.y = e.ry;
    if (e.vel > .02) this.fase += e.vel * dt * (4.1 / (this.E.quadril * 1.16)); e.t = this.t; e.fase = this.fase; e.E = this.E; posar(this.T, e);
    // olhar: a cabeça vira pra quem interessa, até onde o pescoço deixa
    if (e.olha){ const dx = e.olha[0] - e.x, dz = e.olha[2] - e.z, a = clamp(difAng(e.ry + this.T[K.ry], Math.atan2(dx, dz)), -1.15, 1.15), alt = (e.olha[1] - (e.y || 0)) - (this.E.cab + this.T[K.y]), b = clamp(-Math.atan2(alt, Math.max(Math.hypot(dx, dz), .3)), -.6, .7), k = e.olhaK == null ? .85 : e.olhaK; this.T[K.cay] = mist(this.T[K.cay], a * .85, k); this.T[K.cax] = mist(this.T[K.cax], b * .8, k * .8); }
    const vel = e.pose === "anda" ? 20 : e.rapido || 9, A = this.A, T = this.T; for (let i = 0; i < N_CANAIS; i++) A[i] = perseguir(A[i], T[i], i >= K.boca && i <= K.sob ? 22 : vel, dt * Math.max(1, Math.min(acel, 2.5)));
    this.pisca -= dt; if (this.pisca < 0) this.pisca = 1.6 + Math.random() * 3.6; const fecha = this.pisca < .11 ? 0 : 1; this.olhoK = perseguir(this.olhoK, Math.min(fecha, T[K.olho]), 34, dt);
    this.velC = perseguir(this.velC, clamp(difAng(this.dirAnt, e.ry) / Math.max(dt, .008), -4, 4), 6, dt); this.dirAnt = e.ry; this.aplica(e.pose === "anda" ? 1 : .3); this.segura(e.item || null); const d = this.maos.D, es = this.maos.E, co = this.maos.C; if (co.visible && co.userData.bolo){ co.position.set(0, .07 * this.E.quadril / .825, this.E.prof[3] + .22); co.rotation.x = -A[K.trx] - A[K.rx]; } else if (co.visible){ const k = this.E.quadril / .825; co.position.set(-.235 * k, (e.pose === "senta" ? .035 : -.055) * k, this.E.prof[3] + .05); } // prato fica deitado, não importa o braço
    if (es.visible){ const n = es.userData.nome, q = A[K.bEx] + A[K.aEx] + A[K.trx] + A[K.rx]; es.rotation.set(-q + (n === "livro" ? .75 : 0), 0, 0); es.position.x = n === "livro" ? -.13 : .004; es.position.z = n === "livro" ? .1 : this.E.mao * .5; }
    if (d.visible){ const n = d.userData.nome, q = A[K.bDx] + A[K.aDx] + A[K.trx] + A[K.rx]; d.rotation.set(n === "flores" || n === "alianca" ? -q * .9 + (n === "flores" ? .22 : 0) : n === "rodo" ? -q - .42 : n === "extintor" ? -q * .9 : n === "copo" || n === "caneca" || n === "regador" ? -q * .85 + (e.verte || 0) : n === "celular" ? 1.3 : 0, 0, 0); }
    this.sombra.position.y = (e.chaoY || 0) - (e.y || 0) + .012;
  }
  pose(e){ e.t = 2; e.fase = 0; e.E = this.E; posar(this.T, e); this.T[K.cay] = this.T[K.cax] = 0; this.A.set(this.T); this.olhoK = 1; this.grupo.position.set(e.x, e.y, e.z); this.grupo.rotation.y = e.ry; this.segura(null); this.aplica(0); }
  aplica(k){
    const A = this.A, B = this.ossos, R = (i, a) => B[i].rotation.set(A[a], A[a + 1], A[a + 2]), P = this.repouso; B[0].position.set(A[K.x], P[0][1] + A[K.y], A[K.z]); R(0, K.rx); R(1, K.trx); R(2, K.cax); R(3, K.bEx); R(4, K.aEx); R(5, K.bDx); R(6, K.aDx); R(7, K.cEx); B[8].rotation.x = A[K.kE]; R(9, K.cDx); B[10].rotation.x = A[K.kD]; B[11].rotation.x = A[K.pE]; B[12].rotation.x = A[K.pD];
    { // saia: a frente vai com a perna que está mais na frente, as costas com a que está mais atrás; sentado, o pano encosta na coxa e alarga se a perna abre
      const a = A[K.cEx], b = A[K.cDx], s = clamp((-(a + b) / 2 - .55) / .8, 0, 1), q = this.E.quadril / .825, w = 1 + Math.max(0, (A[K.cEz] - A[K.cDz]) / 2 - .06) * 1.15; for (const [i, g, dy] of [[O.saiaF, Math.min(a, b), -.058], [O.saiaT, Math.max(a, b), .066]]){ B[i].rotation.x = mist(g, (a + b) / 2, s * .8); B[i].position.y = P[i][1] - P[0][1] + dy * s * q; B[i].scale.x = w; }
    }
    B[O.olhos].scale.y = Math.max(.08, this.olhoK * A[K.olhoG]); const b = clamp(A[K.boca], 0, 1.4); B[O.boca].scale.set(b > .06 ? .75 + b * .3 : .01, b > .06 ? b : .01, b > .06 ? 1 : .01); const s = A[K.sorriso]; B[O.sorriso].scale.set(b > .2 ? .01 : s < 0 ? .72 : mist(.72, 1.08, clamp(s, 0, 1)), b > .2 ? .01 : s < 0 ? clamp(s, -.6, -.15) : clamp(s, .15, 1), b > .2 ? .01 : 1); // triste: mais curta, senão o canto passa da beira do rosto
    for (const [i, l] of [[O.sobE, 1], [O.sobD, -1]]){ B[i].position.y = P[i][1] - P[2][1] + Math.max(A[K.sob], 0) * .012 - Math.max(-A[K.sob], 0) * .006; B[i].rotation.z = l * (A[K.sob] < 0 ? -A[K.sob] * .5 : 0) + l * -A[K.triste] * .4; }
    B[O.cabelo].rotation.set(clamp(-A[K.trx] * .4 - A[K.cax] * .55 + Math.sin(this.fase * 2) * .05 * k, -.5, .6), clamp(-A[K.cay] * .22, -.3, .3), clamp(-this.velC * .05 + Math.sin(this.fase) * .05 * k, -.3, .3));
  }
  // onde fica a cabeça agora (pro balão e pro coração)
  topo(v = new Vector3()){ this.ossos[2].updateWorldMatrix(true, false); return v.set(0, this.E.cab - this.E.pesc + this.E.cr[1] + .06, 0).applyMatrix4(this.ossos[2].matrixWorld); }
}
