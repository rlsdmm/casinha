// Casinha 3D · as poses. Cada uma escreve em T os ângulos (radianos) que o corpo deve perseguir; nada aqui é gravado, tudo é conta.
// base (pé, andando, sentado, chão, deitado, balanço) cuida das pernas e do tronco; o gesto cuida dos braços, da cabeça e da cara.
// Sinais: perna e braço pra frente = x negativo; joelho dobra com x positivo; abrir o braço esquerdo (lado +x) = z positivo, o direito = z negativo.
import { clamp, mist, suave } from "./base.js?v=1";

const NOMES = "x y z rx ry rz trx try trz cax cay caz bEx bEy bEz aEx aEy aEz bDx bDy bDz aDx aDy aDz cEx cEy cEz kE cDx cDy cDz kD pE pD boca sorriso olho sob triste olhoG".split(" ");
export const C = Object.fromEntries(NOMES.map((n, i) => [n, i])); export const N_CANAIS = NOMES.length;
const { sin, cos, abs, max, min, PI } = Math, TAU = PI * 2;
const { x: X, y: Y, z: Z, rx: RX, ry: RY, rz: RZ, trx: TX, try: TY, trz: TZ, cax: HX, cay: HY, caz: HZ, bEx, bEy, bEz, aEx, aEy, aEz, bDx, bDy, bDz, aDx, aDy, aDz, cEx, cEz, kE, cDx, cDz, kD, pE, pD, boca, sorriso, olho, sob, triste, olhoG } = C;
const lombo = (t, f) => max(0, sin(t * f)); // de vez em quando
const fala = t => (sin(t * 12.4) * .5 + .5) * (sin(t * 1.9) + sin(t * 2.7) > -.7 ? .85 : 0);

const BASES = {
  pe(T, t){ const s = sin(t * .43); T[RZ] = s * .018; T[X] = s * .012; T[cEz] = .03 - s * .018; T[cDz] = -.03 - s * .018; T[HY] = sin(t * .31) * .22 * (sin(t * .17) > 0 ? 1 : .2); T[bEx] = .03 + sin(t * .9) * .02; T[bDx] = .03 - sin(t * .9) * .02; },
  anda(T, t, e){
    const f = e.fase, s = sin(f), c = cos(f), k = clamp(e.vel / 1.25, .35, 1.25), A = .5 * k + .06; T[cEx] = -A * s - .03; T[cDx] = A * s - .03; T[kE] = .1 + .95 * k * Math.pow(max(0, cos(f - .25)), 1.4); T[kD] = .1 + .95 * k * Math.pow(max(0, -cos(f - .25)), 1.4); T[pE] = -.15 * s - .1 * max(0, c); T[pD] = .15 * s - .1 * max(0, -c);
    T[Y] = (-.022 + .02 * cos(f * 2)) * k * (e.E.quadril / .82); T[RY] = -.07 * s * k; T[TY] = .15 * s * k; T[TX] = .07 * k; T[RZ] = .03 * c * k; T[TZ] = -.045 * c * k; T[HY] = -.06 * s; T[HX] = -.03 + .02 * cos(f * 2); T[bEx] = .52 * s * k; T[bDx] = -.52 * s * k; T[aEx] = -.4 - .25 * max(0, -s); T[aDx] = -.4 - .25 * max(0, s); T[bEz] = .1; T[bDz] = -.1;
  },
  senta(T, t, e){
    const E = e.E, r = E.perna[0], cri = E.quadril < .6, alto = (e.h || .45) + r > E.joelho + .06, f = e.fofo ? 1 : 0; T[Y] = (e.h || .45) + r - .012 - E.quadril; T[Z] = -.05 * f - (cri ? .0 : 0); T[RX] = -.12 * f; T[TX] += -.08 * f; T[cEx] = -1.5 + .1 * f; T[cDx] = -1.5 + .1 * f; T[cEz] = .1; T[cDz] = -.1;
    T[kE] = alto ? 1.25 + sin(t * 2.3) * .22 : 1.46; T[kD] = alto ? 1.25 - sin(t * 2.3) * .22 : 1.46; T[pE] = -(T[cEx] + T[kE] + T[RX]) + (alto ? .25 : 0); T[pD] = -(T[cDx] + T[kD] + T[RX]) + (alto ? .25 : 0); T[bEx] = -.3; T[bDx] = -.3; T[aEx] = -.92; T[aDx] = -.92; T[bEz] = .1; T[bDz] = -.1; T[HX] = .04 + .12 * f; T[HY] = sin(t * .37) * .14;
  },
  chao(T, t, e){
    const E = e.E, cri = E.quadril < .6; if (cri){ T[Y] = .06 - E.quadril; T[cEx] = -1.5; T[cDx] = -1.5; T[cEz] = .34; T[cDz] = -.34; T[kE] = .16; T[kD] = .16; T[TX] = .1; } else { T[Y] = .185 - E.quadril; T[cEx] = -1.36; T[cDx] = -1.36; T[cEz] = .12; T[cDz] = -.12; T[kE] = 2.72; T[kD] = 2.72; T[pE] = .95; T[pD] = .95; T[TX] = .1; } T[bEx] = -.45; T[bDx] = -.45; T[aEx] = -.7; T[aDx] = -.7;
  },
  deita(T, t, e){
    const E = e.E, r = sin(t * 1.05); T[RX] = -PI / 2; T[Y] = (e.h || .5) + E.prof[1] * .92 - E.quadril - (e.coberto ? .055 : 0); T[Z] = (e.trav || 0) + (E.cab - E.quadril); T[TX] = .03 + r * .018; T[HX] = .16; T[bEx] = -.12; T[bEz] = .16; T[aEx] = -.35; T[bDx] = -.42; T[aDx] = -1.62; T[aDz] = .42; T[bDz] = -.12; T[cEz] = .07; T[cDz] = -.05; T[kE] = .1; T[pE] = T[pD] = e.coberto ? .75 : .35;
  },
  balanco(T, t, e){ // e.ang = ângulo da corda
    const E = e.E, a = e.ang || 0, R = 1.62, alt = 2.1; BASES.senta(T, t, { E, h: .46 }); T[Y] = alt - R * cos(a) + E.perna[0] - E.quadril; T[Z] = -R * sin(a); T[RX] = a * .9; T[TX] = -.08 - a * .35; T[kE] = T[kD] = clamp(.95 + a * 1.3, .15, 1.7); T[pE] = T[pD] = .3; T[bEx] = T[bDx] = -.95; T[bEz] = .32; T[bDz] = -.32; T[aEx] = T[aDx] = -1.25; T[HX] = -a * .5; T[sorriso] = 1; T[boca] = max(0, sin(t * .9)) * .6;
  }
};

const G = {
  fala(T, t){ const a = sin(t * 2.1), b = sin(t * 3.3 + 1), d = sin(t * .71) > -.1; T[bDx] = -.5 + .2 * a; T[aDx] = -1.4 + .32 * b; T[bDz] = -.22 - .1 * b; T[aDz] = .1 + .2 * a; if (d){ T[bEx] = -.45 - .2 * b; T[aEx] = -1.35 + .3 * a; T[bEz] = .2 + .08 * a; T[aEz] = -.1 - .2 * b; } T[HX] += .05 * sin(t * 4.1); T[HY] += .1 * sin(t * 1.3); T[HZ] += .05 * b; T[TX] += .03; T[boca] = fala(t); T[sob] = .6 * max(0, a); T[sorriso] = .7; },
  ouve(T, t){ T[HX] += .11 * lombo(t, 2.6) * (sin(t * .5) > -.2 ? 1 : 0); T[HZ] += .08 * sin(t * .6); T[sorriso] = .8; T[bEx] = -.35; T[aEx] = -1.5; T[aEz] = -.75; T[bDx] = -.3; T[aDx] = -1.35; T[aDz] = .8; T[sob] = .25 * lombo(t, .8); },
  ri(T, t){ const j = sin(t * 15); T[TX] += -.1 + .035 * j; T[HX] += -.2 + .04 * j; T[boca] = 1 + .15 * j; T[olho] = .14; T[sob] = .7; T[bEx] = -.45; T[aEx] = -1.75; T[aEz] = -.8; T[bDx] = -.2; T[bDz] = -.3; T[aDx] = -.9; T[sorriso] = 1; },
  bravo(T, t){ T[bDx] = -1.05 + .14 * sin(t * 7); T[aDx] = -.42 + .2 * sin(t * 7 + 1); T[bDz] = -.1; T[bEz] = .7; T[bEx] = .15; T[aEx] = -.5; T[aEz] = -1.5; T[TX] += .1; T[HX] += .1; T[HY] += .12 * sin(t * 5.4); T[sob] = -1; T[sorriso] = -.7; T[boca] = fala(t * 1.15) * 1.1; },
  emburra(T, t){ T[bEx] = -.55; T[aEx] = -1.55; T[aEz] = -1.05; T[bDx] = -.5; T[aDx] = -1.5; T[aDz] = 1.05; T[HY] += .45; T[HX] += -.06; T[sob] = -1; T[sorriso] = -.8; T[olho] = .7; },
  triste(T, t){ T[HX] += .42; T[TX] += .15; T[bEx] = -.04; T[bDx] = -.04; T[aEx] = T[aDx] = -.12; T[bEz] = .05; T[bDz] = -.05; T[sorriso] = -.85; T[triste] = 1; T[olho] = .6; T[HY] = .08 * sin(t * .7); },
  come(T, t){ const c = (t * .5) % 1, k = suave(.1, .3, c) * (1 - suave(.45, .62, c)); T[bDx] = -.5 - .3 * k; T[aDx] = -1.28 - .92 * k; T[bDz] = -.16; T[aDz] = .2 + .22 * k; T[bEx] = -.42; T[aEx] = -1.18; T[aEz] = -.35; T[HX] += .26 - .16 * k; T[TX] += .05; T[boca] = k > .75 ? .85 : .16 * max(0, sin(t * 9)); T[sorriso] = .7; },
  bebe(T, t){ const c = (t * .22) % 1, k = suave(.1, .25, c) * (1 - suave(.5, .62, c)); T[bDx] = -.45 - .45 * k; T[aDx] = -1.3 - .85 * k; T[bDz] = -.12; T[aDz] = .2 + .2 * k; T[HX] += -.12 * k; T[sorriso] = .7; T[olho] = 1 - .5 * k; },
  cozinha(T, t){ const a = t * 3.4; T[bDx] = -.62 + .07 * cos(a); T[aDx] = -1.05 + .08 * sin(a); T[bDz] = -.05 + .1 * sin(a); T[bEx] = -.45; T[aEx] = -1.15; T[aEz] = -.1; T[HX] += .42; T[TX] += .06; T[HZ] = .05 * sin(t * .7); },
  corta(T, t){ T[bDx] = -.52; T[aDx] = -1.14 + .17 * abs(sin(t * 7)); T[bDz] = .02; T[bEx] = -.55; T[aEx] = -1.0; T[bEz] = 0; T[aEz] = -.3; T[HX] += .46; T[TX] += .07; },
  lava(T, t){ const s = sin(t * 8); T[bDx] = -.58; T[aDx] = -.98 + .12 * s; T[bDz] = .02; T[aDz] = .25; T[bEx] = -.58; T[aEx] = -.98 - .12 * s; T[bEz] = -.02; T[aEz] = -.25; T[HX] += .42; T[TX] += .07; },
  pega(T, t){ T[bDx] = -1.22; T[aDx] = -.3 + .12 * sin(t * 4); T[bDz] = -.05; T[bEx] = -.25; T[aEx] = -.7; T[TX] += .13; T[HX] += .16; },
  baixo(T, t, e){ T[Y] += -.2 * (e.E.quadril / .82); T[cEx] = T[cDx] = -1.0; T[kE] = T[kD] = 1.75; T[pE] = T[pD] = -.6; T[TX] += .55; T[bDx] = -1.0; T[aDx] = -.35 + .15 * sin(t * 6); T[bEx] = -.85; T[aEx] = -.6; T[HX] += .1; },
  digita(T, t){ T[bEx] = -.5; T[bDx] = -.5; T[aEx] = -1.08 + .06 * sin(t * 15); T[aDx] = -1.08 + .06 * sin(t * 13 + 1); T[bEz] = .06; T[bDz] = -.06; T[aEz] = -.16 + .05 * sin(t * 5); T[aDz] = .16 + .05 * sin(t * 4.3); T[HX] += .05; T[HY] = .05 * sin(t * .8); T[sorriso] = .4; },
  le(T, t){ T[bEx] = -.42; T[bDx] = -.42; T[aEx] = -1.42; T[aDx] = -1.42 + .1 * lombo(t, .6); T[bEz] = .04; T[bDz] = -.04; T[aEz] = -.32; T[aDz] = .32; T[HX] += .4; T[HY] = .1 * sin(t * 1.4); T[sorriso] = .55; },
  pinta(T, t){ const a = t * 1.9; T[bDx] = -1.12 + .17 * sin(a); T[aDx] = -.62 + .26 * cos(a * 1.3); T[bDz] = -.05 + .16 * sin(t * 1.1); T[bEx] = -.3; T[bEz] = .16; T[aEx] = -1.25; T[HX] += .1; T[HZ] = .1 * sin(t * .55); T[HY] = .08 * sin(a); T[TX] += .03; },
  rega(T, t){ T[bDx] = -.85 + .06 * sin(t * 1.6); T[aDx] = -.45; T[bDz] = -.05 + .14 * sin(t * .9); T[bEx] = -.15; T[aEx] = -.6; T[TX] += .14; T[HX] += .32; T[RY] = .14 * sin(t * .9); },
  danca(T, t, e){
    const b = t * TAU * 1.02, s = sin(b), d = abs(sin(b)), n = Math.floor(t / 4 + (e.sem || 0)) % 4, q = e.E.quadril / .82; T[Y] += (-.055 + .05 * d) * q; T[kE] = T[kD] = .38 - .3 * d; T[cEx] = T[cDx] = -.2 + .16 * d; T[pE] = T[pD] = -.16 + .14 * d; T[RZ] = .07 * s; T[TZ] = -.12 * s; T[HZ] = .1 * s; T[RY] = .3 * sin(b / 2); T[TY] = -.2 * sin(b / 2); T[sorriso] = 1; T[boca] = max(0, sin(b / 4)) * .5; T[cEz] = .1 + .06 * s; T[cDz] = -.1 + .06 * s;
    if (n === 0){ T[bEx] = -.5 - .4 * s; T[bDx] = -.5 + .4 * s; T[aEx] = T[aDx] = -1.6; } else if (n === 1){ T[bEz] = 2.35 + .25 * s; T[bDz] = -2.35 + .25 * s; T[aEz] = .5 * s; T[aDz] = .5 * s; T[aEx] = T[aDx] = -.3; } else if (n === 2){ T[bEx] = -1.35; T[bDx] = -1.35; T[aEx] = -.9 + .5 * s; T[aDx] = -.9 - .5 * s; T[bEz] = .2; T[bDz] = -.2; } else { T[bDz] = -2.5; T[aDx] = -.2; T[aDz] = .4 * s; T[bEz] = .75; T[aEz] = -1.5; T[aEx] = -.4; T[RY] = b * .25 % TAU > PI ? .5 * s : -.5 * s; }
  },
  coladinho(T, t){ const s = sin(t * 1.5); T[bEx] = -.95; T[bDx] = -.95; T[bEz] = .1; T[bDz] = -.1; T[aEx] = -.75; T[aDx] = -.75; T[aEz] = -.5; T[aDz] = .5; T[RZ] = .05 * s; T[X] = .03 * s; T[HZ] = .16; T[TX] += .05; T[olho] = .25; T[sorriso] = 1; T[cEx] = -.12 * max(0, s); T[kE] = .22 * max(0, s); T[cDx] = -.12 * max(0, -s); T[kD] = .22 * max(0, -s); },
  banho(T, t){ const s = sin(t * 5.5); T[bEx] = -.62 + .12 * s; T[bDx] = -.62 - .12 * s; T[aEx] = -2.15 - .15 * s; T[aDx] = -2.15 + .15 * s; T[bEz] = -.05; T[bDz] = .05; T[aEz] = -.35 + .12 * s; T[aDz] = .35 + .12 * s; T[HX] += -.12 + .05 * sin(t * 1.7); T[HZ] = .1 * sin(t * 1.3); T[olho] = .12; T[boca] = max(0, sin(t * 2.2)) * .8; T[sorriso] = 1; T[RY] = .3 * sin(t * .8); },
  abraco(T, t){ T[bEx] = -1.22; T[bDx] = -1.32; T[bEz] = .1; T[bDz] = -.1; T[aEx] = -.5; T[aDx] = -.4; T[aEz] = -.95; T[aDz] = .95; T[HZ] = .24; T[HX] += .06; T[TX] += .09; T[RZ] = .025 * sin(t * 1.3); T[olho] = .08; T[sorriso] = 1; },
  beijo(T, t){ const k = .5 + .5 * sin(t * 1.1); T[bEx] = -.95; T[bDx] = -.85; T[aEx] = -.65; T[aDx] = -.75; T[aEz] = -.55; T[aDz] = .55; T[HZ] = .2; T[HX] += -.02; T[TX] += .12 + .05 * k; T[olho] = .06; T[sorriso] = .9; T[boca] = .0; },
  selinho(T, t, e){ G.beijo(T, t, e); T[TX] += .06; },
  cafune(T, t){ T[bDx] = -.95; T[aDx] = -.45 + .14 * sin(t * 6); T[bDz] = -.02; T[aDz] = .16 * sin(t * 6); T[TX] += .22; T[HX] += .28; T[sorriso] = 1; T[boca] = fala(t) * .4; },
  aceno(T, t){ T[bDz] = -2.45; T[bDx] = -.1; T[aDz] = .42 * sin(t * 9); T[aDx] = -.2; T[boca] = .55; T[sorriso] = 1; T[sob] = .8; T[HZ] = -.06; },
  brinca(T, t){ const viva = sin(t * .55) > .9; if (viva){ T[bEz] = 2.6; T[bDz] = -2.6; T[bEx] = T[bDx] = -.2; T[aEx] = T[aDx] = -.25 + .3 * sin(t * 13); T[boca] = 1; T[HX] = -.1; T[olho] = .3; T[sorriso] = 1; return; } const a = t * 1.7; T[bDx] = -.82 + .24 * sin(a); T[aDx] = -.72 - .3 * max(0, sin(a)); T[bDz] = -.08; T[bEx] = -.82 - .24 * sin(a); T[aEx] = -.72 - .3 * max(0, -sin(a)); T[bEz] = .08; T[HX] += .4; T[TX] += .1; T[HY] = .16 * sin(a * .7); T[sorriso] = .9; T[boca] = lombo(t, .8) * fala(t) * .7; },
  espreguica(T, t){ T[bEx] = -2.85; T[bDx] = -2.75; T[bEz] = .25; T[bDz] = -.25; T[aEx] = -.35; T[aDx] = -.45; T[TX] += -.13; T[HX] += -.12; T[boca] = 1.15; T[olho] = .06; T[sob] = .8; },
  escova(T, t){ T[bDx] = -.78; T[aDx] = -2.1 + .07 * sin(t * 17); T[bDz] = -.42; T[aDz] = .42; T[boca] = .4; T[sorriso] = 1; T[HX] += .02; T[HY] = .06 * sin(t * 2); T[bEx] = -.4; T[aEx] = -1.0; },
  arruma(T, t){ const s = sin(t * 2.2); T[bDx] = -1.95 + .16 * s; T[aDx] = -1.75; T[bDz] = -.45; T[aDz] = .35; T[bEz] = .5; T[aEz] = -1.4; T[aEx] = -.4; T[HZ] = .1 * sin(t * 1.1); T[HY] = .22 * sin(t * .9); T[sorriso] = .9; },
  celular(T, t){ T[bDx] = -.38; T[aDx] = -1.72; T[bDz] = -.02; T[aDz] = .25; T[HX] += .38; T[bEx] = -.2; T[aEx] = -.8; T[sorriso] = .6 + .3 * lombo(t, .7); },
  tv(T, t){ const r = sin(t * .37) > .88; if (r){ G.ri(T, t); return; } T[bDx] = -.32; T[aDx] = -1.02; T[HX] += .02; T[HY] = .04 * sin(t * .5); T[sob] = .3 * lombo(t, .5); T[sorriso] = .6; },
  cheira(T, t){ T[TX] += .62; T[HX] += -.12; T[bEx] = .35; T[bDx] = .35; T[aEx] = T[aDx] = -.55; T[aEz] = -.5; T[aDz] = .5; T[olho] = .15; T[sorriso] = 1; T[kE] = T[kD] = .2; T[cEx] = T[cDx] = -.12; },
  viva(T, t, e){ const p = abs(sin(t * 6)); T[Y] += .16 * p * (e.E.quadril / .82); T[bEz] = 2.6; T[bDz] = -2.6; T[aEx] = T[aDx] = -.2; T[kE] = T[kD] = .35 * (1 - p); T[cEx] = T[cDx] = -.18 * (1 - p); T[boca] = 1; T[sorriso] = 1; T[sob] = .8; },
  aperta(T, t){ T[cEz] = -.05; T[cDz] = .05; T[kE] = .28 + .12 * sin(t * 9); T[kD] = .28 - .12 * sin(t * 9); T[cEx] = -.16; T[cDx] = -.16; T[bEx] = -.42; T[bDx] = -.42; T[aEx] = -.62; T[aDx] = -.62; T[aEz] = -.45; T[aDz] = .45; T[TX] += .12; T[sob] = .5; T[triste] = .6; T[sorriso] = -.4; T[boca] = .3; },
  pensa(T, t){ T[bDx] = -.62; T[aDx] = -2.05; T[aDz] = .3; T[bDz] = -.08; T[bEx] = -.35; T[aEx] = -1.3; T[aEz] = -.9; T[HX] += -.1; T[HY] += .25 * sin(t * .4); T[sob] = .5; T[sorriso] = .2; },
  dorme(T, t){ T[olho] = .04; T[boca] = max(0, sin(t * 1.05)) * .16; T[sorriso] = .5; T[sob] = .1; },
  cochila(T, t){ T[olho] = .04; T[HX] = .34 + .05 * sin(t * 1.05); T[HZ] = .22; T[TX] += .06; T[boca] = max(0, sin(t * 1.05)) * .22; T[bEx] = T[bDx] = -.25; T[aEx] = T[aDx] = -.95; },
  ouvemusica(T, t){ const b = t * TAU * 1.0; T[HX] += .1 * abs(sin(b)); T[HZ] = .07 * sin(b); T[RZ] += .02 * sin(b); T[sorriso] = 1; }
};

export function posar(T, e){
  T.fill(0); const t = e.t; T[olho] = 1; T[olhoG] = 1; T[sorriso] = .5; T[TX] = .015 + sin(t * 1.7) * .012; T[bEz] = .11; T[bDz] = -.11; T[aEx] = T[aDx] = -.2;
  const b = BASES[e.pose] || BASES.pe; b(T, t, e); const g = e.gesto && G[e.gesto]; if (g) g(T, t, e);
  if (e.fala){ T[boca] = Math.max(T[boca] * .3, fala(t)); T[HZ] += .05 * sin(t * 3.1); T[sob] = .4 * max(0, sin(t * 2)); }
  if (e.humor != null && !g){ T[sorriso] = clamp((e.humor - .34) / .32, -.8, 1); if (e.humor < .3){ T[triste] = .7; T[HX] += .12; } }
  if (e.item && !g){ const q = e.item; if (/prato|sanduba/.test(q)){ T[bEx] = -.35; T[aEx] = -1.25; T[aEz] = -.2; } if (/regador|caneca|copo/.test(q)){ T[bDx] = -.2; T[aDx] = q.includes("regador") ? -.5 : -1.2; } if (/livro/.test(q)){ T[bEx] = -.2; T[aEx] = -1.0; } }
}
export const GESTOS = Object.keys(G);
