// Casinha 3D · as poses. Cada uma escreve em T os ângulos (radianos) que o corpo deve perseguir; nada aqui é gravado, tudo é conta.
// base (pé, andando, sentado, chão, deitado, balanço) cuida das pernas e do tronco; o gesto cuida dos braços, da cabeça e da cara.
// Sinais: perna e braço pra frente = x negativo; joelho dobra com x positivo; abrir o braço esquerdo (lado +x) = z positivo, o direito = z negativo.
import { clamp, mist, suave, difAng } from "./base.js?v=29";

const NOMES = "x y z rx ry rz trx try trz cax cay caz bEx bEy bEz aEx aEy aEz bDx bDy bDz aDx aDy aDz cEx cEy cEz kE cDx cDy cDz kD pE pD boca sorriso olho sob triste olhoG".split(" ");
export const C = Object.fromEntries(NOMES.map((n, i) => [n, i])); export const N_CANAIS = NOMES.length;
const { sin, cos, abs, max, min, PI } = Math, TAU = PI * 2;
const { x: X, y: Y, z: Z, rx: RX, ry: RY, rz: RZ, trx: TX, try: TY, trz: TZ, cax: HX, cay: HY, caz: HZ, bEx, bEy, bEz, aEx, aEy, aEz, bDx, bDy, bDz, aDx, aDy, aDz, cEx, cEz, kE, cDx, cDz, kD, pE, pD, boca, sorriso, olho, sob, triste, olhoG } = C;
export const CHUTE = 2.4, CHUTOU = { k: 0, x: 0, z: 0 }; // em que ponto está o chute de agora: a bola do gol acompanha
const lombo = (t, f) => max(0, sin(t * f)); // de vez em quando
const fala = t => (sin(t * 12.4) * .5 + .5) * (sin(t * 1.9) + sin(t * 2.7) > -.7 ? .85 : 0);

// o corpo inteiro girado: cabeça apontando pro rumo f, inclinado em d (0 = de pé, PI/2 = deitado) e rolado em r em volta de si mesmo
const rola = (T, f, d, r) => { const sf = sin(f), cf = cos(f), sd = sin(d), cd = cos(d), sr = sin(r), cr = cos(r); T[RX] = Math.asin(clamp(sd * cr, -1, 1)); T[RY] = Math.atan2(cf * sr + sf * cd * cr, cf * cd * cr - sf * sr); T[RZ] = Math.atan2(sd * sr, cd); };
const VEZ = ["cpccpcpcpcc", "pccpcpcccpc"]; // quem mostra a cabeça (c) e quem mostra os pés (p) em cada volta da briga

const BASES = {
  pe(T, t){ const s = sin(t * .43); T[RZ] = s * .018; T[X] = s * .012; T[cEz] = .03 - s * .018; T[cDz] = -.03 - s * .018; T[HY] = sin(t * .31) * .22 * (sin(t * .17) > 0 ? 1 : .2); T[bEx] = .03 + sin(t * .9) * .02; T[bDx] = .03 - sin(t * .9) * .02; },
  anda(T, t, e){
    const f = e.fase, s = sin(f), c = cos(f), k = clamp(e.vel / 1.25, .35, 1.25), A = .5 * k + .06; T[cEx] = -A * s - .03; T[cDx] = A * s - .03; T[kE] = .1 + .95 * k * Math.pow(max(0, cos(f - .25)), 1.4); T[kD] = .1 + .95 * k * Math.pow(max(0, -cos(f - .25)), 1.4); T[pE] = -.15 * s - .1 * max(0, c); T[pD] = .15 * s - .1 * max(0, -c);
    T[Y] = (-.022 + .02 * cos(f * 2)) * k * (e.E.quadril / .82); T[RY] = -.07 * s * k; T[TY] = .15 * s * k; T[TX] = .07 * k; T[RZ] = .03 * c * k; T[TZ] = -.045 * c * k; T[HY] = -.06 * s; T[HX] = -.03 + .02 * cos(f * 2); T[bEx] = .52 * s * k; T[bDx] = -.52 * s * k; T[aEx] = -.4 - .25 * max(0, -s); T[aDx] = -.4 - .25 * max(0, s); T[bEz] = .1; T[bDz] = -.1;
  },
  senta(T, t, e){
    const E = e.E, r = E.perna[0], cri = E.quadril < .6, alto = (e.h || .45) + r > E.joelho + .06, f = e.fofo ? 1 : 0; T[Y] = (e.h || .45) + r - .012 - E.quadril; T[Z] = -.05 * f - (cri ? .0 : 0); T[RX] = -.12 * f; T[TX] += -.08 * f; T[cEx] = -1.5 + .1 * f; T[cDx] = -1.5 + .1 * f; T[cEz] = .1; T[cDz] = -.1;
    T[kE] = alto ? 1.25 + sin(t * 2.3) * .22 : 1.46; T[kD] = alto ? 1.25 - sin(t * 2.3) * .22 : 1.46; T[pE] = -(T[cEx] + T[kE] + T[RX]) + (alto ? .25 : 0); T[pD] = -(T[cDx] + T[kD] + T[RX]) + (alto ? .25 : 0); T[bEx] = -.3; T[bDx] = -.3; T[aEx] = -.92; T[aDx] = -.92; T[bEz] = .1; T[bDz] = -.1; T[HX] = .04 + .12 * f; T[HY] = sin(t * .37) * .14;
    if (cri && f){ T[cEx] = T[cDx] = -1.46; T[kE] = .2 + max(0, sin(t * 2.3)) * .2; T[kD] = .2 + max(0, -sin(t * 2.3)) * .2; T[pE] = T[pD] = -.05; T[cEz] = .14; T[cDz] = -.14; } // no sofá a perna de criança não chega na beirada: fica esticada
  },
  chao(T, t, e){
    const E = e.E, cri = E.quadril < .6; if (cri){ T[Y] = .06 - E.quadril; T[cEx] = -1.5; T[cDx] = -1.5; T[cEz] = .34; T[cDz] = -.34; T[kE] = .16; T[kD] = .16; T[TX] = .1; } else { T[Y] = .185 - E.quadril; T[cEx] = -1.36; T[cDx] = -1.36; T[cEz] = .12; T[cDz] = -.12; T[kE] = 2.72; T[kD] = 2.72; T[pE] = .95; T[pD] = .95; T[TX] = .1; } T[Y] += e.h || 0; T[bEx] = -.45; T[bDx] = -.45; T[aEx] = -.7; T[aDx] = -.7;
  },
  sombra(T, t, e){ // no chão, encostado no tronco: uma perna esticada, um joelho dobrado e as mãos atrás da cabeça
    const E = e.E, b = sin(t * .7) * .02; T[Y] = E.perna[0] + .012 - E.quadril; T[Z] = -.14; T[RX] = -.3 + b; T[TX] = -.03; T[HX] = .2 - b; T[HY] = sin(t * .27) * .16; T[cEx] = -1.24; T[kE] = .06; T[pE] = .16; T[cEz] = .09; T[cDx] = -1.98; T[kD] = 1.4; T[pD] = .05 + max(0, sin(t * 1.6)) * .18; T[cDz] = -.05; T[sorriso] = .8; T[olho] = .72;
    T[bEx] = T[bDx] = .12; T[bEz] = 1.95; T[bDz] = -1.95; T[aEx] = T[aDx] = -.35; T[aEz] = 1.9; T[aDz] = -1.9;
  },
  banheira(T, t, e){ // recostado na espuma, braços na borda
    const E = e.E, cri = E.quadril < .6; T[Y] = (e.h || .16) + .11 - E.quadril; T[RX] = -.36; T[TX] = -.04; T[HX] = .22; T[cEx] = -1.22; T[cDx] = -1.3; T[cEz] = .06; T[cDz] = -.06; T[kE] = .34 + .1 * sin(t * .5); T[kD] = .5; T[pE] = T[pD] = .3; T[bEz] = cri ? 1.7 : 1.42; T[bDz] = -T[bEz]; T[aEx] = T[aDx] = -1.2;
  },
  nada(T, t, e){ // nado de peito: o corpo deitado na flor da água, braços abrem e puxam, pernas de sapo
    const E = e.E, c = (t * .55) % 1, br = suave(0, .45, c) * (1 - suave(.6, .95, c)), pn = suave(.3, .6, c) * (1 - suave(.62, .8, c)); T[RX] = 1.42 - .16 * br; T[Y] = (e.h || .4) - .1 + .04 * br - E.quadril; T[Z] = -(E.cab - E.quadril) * .5; T[HX] = -.75 - .25 * br; T[TX] = -.06; T[bEx] = T[bDx] = -2.95 + 1.1 * br; T[bEz] = .12 + 1.05 * br; T[bDz] = -T[bEz]; T[aEx] = T[aDx] = -.12 - .9 * br; T[cEx] = T[cDx] = -.05 - .7 * pn; T[cEz] = .08 + .5 * pn; T[cDz] = -T[cEz]; T[kE] = T[kD] = .1 + 1.3 * pn; T[pE] = T[pD] = .9; T[boca] = .5 * br; T[sorriso] = .6;
  },
  naagua(T, t, e){ // de pé dentro d'água, só o peito pra fora, balançando de leve
    const E = e.E, s = sin(t * 1.6); T[Y] = (e.h || .4) + .2 + .018 * s - E.ombro; T[RZ] = .03 * s; T[bEz] = 1.05 + .1 * s; T[bDz] = -1.05 + .1 * s; T[aEx] = T[aDx] = -.5; T[cEx] = .12 * s; T[cDx] = -.12 * s; T[kE] = T[kD] = .2; T[sorriso] = .8;
  },
  pula(T, t, e){ // cama elástica: sobe com os braços pra cima, desce dobrando o joelho
    const q = e.E.quadril / .82, p = abs(sin(t * 3)), d = (1 - p) * (1 - p); T[Y] = (e.h || .6) + (.7 * p - .13 * d) * q; T[kE] = T[kD] = .95 * d + .28 * p; T[cEx] = -.46 * d - .1 * p; T[cDx] = -.46 * d - .24 * p; T[pE] = T[pD] = -.42 * d + .4 * p; T[bEz] = .5 + 1.75 * p; T[bDz] = -T[bEz]; T[bEx] = T[bDx] = -.3; T[aEx] = T[aDx] = -.35; T[TX] = .14 * d; T[HX] = -.12 * p; T[RY] = sin(t * .37) * 1.1; T[boca] = .35 + .8 * p; T[sorriso] = 1; T[olho] = 1 - .45 * p; T[sob] = .6;
  },
  deita(T, t, e){
    const E = e.E, r = sin(t * 1.05); T[RX] = -PI / 2; T[Y] = (e.h || .5) + E.prof[1] * .92 - E.quadril - (e.coberto ? .055 : 0); T[Z] = (e.trav || 0) + (E.cab - E.quadril); T[TX] = .03 + r * .018; T[HX] = .16; T[bEx] = -.12; T[bEz] = .16; T[aEx] = -.35; T[bDx] = -.42; T[aDx] = -1.62; T[aDz] = .42; T[bDz] = -.12; T[cEz] = .07; T[cDz] = -.05; T[kE] = .1; T[pE] = T[pD] = e.coberto ? .75 : .35;
  },
  // sentado na cama, encostado na cabeceira, pernas esticadas debaixo da bandeja
  nacama(T, t, e){ const E = e.E; T[Y] = (e.h || .5) + E.prof[0] * .8 + .035 - E.quadril; T[Z] = (e.trav || 0) + .34; T[TX] = -.16; T[HX] = .16; T[cEx] = T[cDx] = -1.6; T[cEz] = .1; T[cDz] = -.1; T[kE] = T[kD] = .03; T[pE] = T[pD] = .1; T[bEx] = T[bDx] = -.5; T[aEx] = T[aDx] = -.9; },
  // de conchinha: os dois de lado, virados pro mesmo rumo; o de trás passa o braço por cima
  concha(T, t, e){
    const E = e.E, C = e.concha, d = C.rumo, r = sin(t * 1.05), m = C.maior; T[RX] = 0; T[RY] = d * PI / 2; T[RZ] = -d * PI / 2; T[Y] = (e.h || .5) + E.larg[4] * .98 - E.quadril; T[Z] = (e.trav || 0) + (E.cab - E.quadril) + (m ? 0 : .06); T[TX] = .1 + r * .016; T[HX] = m ? .1 : .24;
    const [cx, cz, ax, az] = d > 0 ? [bDx, bDz, aDx, aDz] : [bEx, bEz, aEx, aEz], [ux, uz, vx] = d > 0 ? [bEx, bEz, aEx] : [bDx, bDz, aDx], s = d > 0 ? -1 : 1; // c = o braço de cima, u = o de baixo
    T[cx] = m ? -1.28 : -.75; T[cz] = s * (m ? .2 : .02); T[ax] = m ? -.42 + r * .02 : -1.5; T[az] = -s * (m ? .25 : .3); T[ux] = m ? -1.5 : -1; T[uz] = 0; T[vx] = m ? -1.9 : -1.9; T[cEx] = d > 0 ? -.3 : -.42; T[cDx] = d > 0 ? -.42 : -.3; T[kE] = T[kD] = .6; T[pE] = T[pD] = .75; T[sorriso] = 1;
  },
  // ---- bebê
  engatinha(T, t, e){ const f = e.fase * 1.5, s = sin(f), E = e.E; T[RX] = 1.32; T[Y] = .125 - E.quadril; T[Z] = -.09; T[cEx] = -1.35 + .42 * s; T[cDx] = -1.35 - .42 * s; T[kE] = 1.5; T[kD] = 1.5; T[cEz] = .12; T[cDz] = -.12; T[pE] = T[pD] = .7; T[bEx] = -1.35 - .42 * s; T[bDx] = -1.35 + .42 * s; T[aEx] = T[aDx] = -.08; T[bEz] = .12; T[bDz] = -.12; T[HX] = -1; T[RZ] = .07 * s; T[sorriso] = .9; },
  bebedeita(T, t, e){ const E = e.E, r = sin(t * 1.5); T[RX] = -PI / 2; T[Y] = (e.h || 0) + E.prof[1] * 1.05 - E.quadril; T[Z] = (e.trav || 0) + (E.cab - E.quadril); T[TX] = .03 + r * .02; T[HX] = .1; T[HY] = .12 * sin(t * .3); T[bEz] = 1.75; T[bDz] = -1.75; T[aEz] = .9; T[aDz] = -.9; T[aEx] = T[aDx] = -.3; T[cEx] = T[cDx] = -.7; T[cEz] = .55; T[cDz] = -.55; T[kE] = T[kD] = 1.15; T[pE] = T[pD] = .3; },
  bercado(T, t, e){ T[RX] = -1.22; T[Y] = -e.E.quadril; T[Z] = .1; T[HX] = .3; T[bEx] = -.7; T[bDx] = -.7; T[aEx] = T[aDx] = -1.5; T[aEz] = -.4; T[aDz] = .4; T[cEx] = -.9; T[cDx] = -.8; T[kE] = 1.1; T[kD] = 1; T[cEz] = .18; T[cDz] = -.18; T[TX] = .12 + sin(t * 1.5) * .02; },
  colo(T, t){ T[cEx] = T[cDx] = -1; T[cEz] = .42; T[cDz] = -.42; T[kE] = T[kD] = 1.05; T[bEx] = T[bDx] = -1.2; T[aEx] = T[aDx] = -.55; T[bEz] = .3; T[bDz] = -.3; T[TX] = .08; T[HY] = .3 * sin(t * .5); T[HX] = -.04; },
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
  desenha(T, t){ const a = t * 2.3, pensa = lombo(t, .37) > .93; T[bDx] = -.62 + .05 * sin(a * 1.7); T[aDx] = -1.12 + .1 * cos(a * 2.6); T[aDz] = .3 + .12 * sin(a); T[bDz] = -.02; T[bEx] = -.55; T[aEx] = -1.15; T[aEz] = -.42; T[bEz] = .08; T[HX] += pensa ? -.12 : .36; T[HY] = pensa ? .3 : -.06 + .05 * sin(a); T[HZ] = -.06; T[TX] += .07; T[sorriso] = .5; T[sob] = pensa ? .6 : 0; },
  le(T, t){ T[bEx] = -.42; T[bDx] = -.42; T[aEx] = -1.42; T[aDx] = -1.42 + .1 * lombo(t, .6); T[bEz] = .04; T[bDz] = -.04; T[aEz] = -.32; T[aDz] = .32; T[HX] += .4; T[HY] = .1 * sin(t * 1.4); T[sorriso] = .55; },
  pinta(T, t){ const a = t * 1.9; T[bDx] = -1.12 + .17 * sin(a); T[aDx] = -.62 + .26 * cos(a * 1.3); T[bDz] = -.05 + .16 * sin(t * 1.1); T[bEx] = -.3; T[bEz] = .16; T[aEx] = -1.25; T[HX] += .1; T[HZ] = .1 * sin(t * .55); T[HY] = .08 * sin(a); T[TX] += .03; },
  rega(T, t){ T[bDx] = -.85 + .06 * sin(t * 1.6); T[aDx] = -.45; T[bDz] = -.05 + .14 * sin(t * .9); T[bEx] = -.15; T[aEx] = -.6; T[TX] += .14; T[HX] += .32; T[RY] = .14 * sin(t * .9); },
  danca(T, t, e){
    const b = t * TAU * 1.02, s = sin(b), d = abs(sin(b)), n = Math.floor(t / 4 + (e.sem || 0)) % 4, q = e.E.quadril / .82; T[Y] += (-.055 + .05 * d) * q; T[kE] = T[kD] = .38 - .3 * d; T[cEx] = T[cDx] = -.2 + .16 * d; T[pE] = T[pD] = -.16 + .14 * d; T[RZ] = .07 * s; T[TZ] = -.12 * s; T[HZ] = .1 * s; T[RY] = .3 * sin(b / 2); T[TY] = -.2 * sin(b / 2); T[sorriso] = 1; T[boca] = max(0, sin(b / 4)) * .5; T[cEz] = .1 + .06 * s; T[cDz] = -.1 + .06 * s;
    if (n === 0){ T[bEx] = -.5 - .4 * s; T[bDx] = -.5 + .4 * s; T[aEx] = T[aDx] = -1.6; } else if (n === 1){ T[bEz] = 2.35 + .25 * s; T[bDz] = -2.35 + .25 * s; T[aEz] = .5 * s; T[aDz] = .5 * s; T[aEx] = T[aDx] = -.3; } else if (n === 2){ T[bEx] = -1.35; T[bDx] = -1.35; T[aEx] = -.9 + .5 * s; T[aDx] = -.9 - .5 * s; T[bEz] = .2; T[bDz] = -.2; } else { T[bDz] = -2.5; T[aDx] = -.2; T[aDz] = .4 * s; T[bEz] = .75; T[aEz] = -1.5; T[aEx] = -.4; T[RY] = b * .25 % TAU > PI ? .5 * s : -.5 * s; }
  },
  // guerra de bola de neve: recua o braço e arremessa
  arremessa(T, t){ const k = (t * .57) % 1, r = suave(0, .35, k) * (1 - suave(.42, .55, k)), j = suave(.42, .55, k) * (1 - suave(.7, 1, k)); T[bDx] = -.4 - 2.1 * r - 1.1 * j; T[aDx] = -.5 - 1.2 * r + .3 * j; T[bDz] = -.2 - .3 * r; T[TY] = -.35 * r + .3 * j; T[TX] += -.08 * r + .2 * j; T[bEx] = -.7 * r - .1; T[aEx] = -.6; T[cEx] = -.22 * r; T[kE] = .3 * r; T[boca] = .7; T[sorriso] = 1; T[sob] = .5; },
  // ajeitando com as duas mãos uma coisa que está na frente
  arruma2(T, t){ const s = sin(t * 3); T[bEx] = -.9 + .14 * s; T[bDx] = -.9 - .14 * s; T[aEx] = T[aDx] = -.55; T[bEz] = .16; T[bDz] = -.16; T[aEz] = -.3; T[aDz] = .3; T[TX] += .22; T[HX] += .24; T[HZ] = .08 * sin(t * 1.4); T[sorriso] = 1; },
  da(T, t){ T[bEx] = T[bDx] = -.95; T[aEx] = T[aDx] = -.7 + .05 * sin(t * 3); T[aEz] = -.2; T[aDz] = .2; T[TX] += .18; T[HX] += .22; T[sorriso] = 1; },
  // ---- com o bebê
  nina(T, t){ const s = sin(t * 1.7); G.leva(T, t); T[RZ] += .05 * s; T[RY] = .1 * s; T[X] = .03 * s; T[HX] += .3; T[HZ] = .1; T[olho] = .55; T[sorriso] = 1; T[boca] = .3 * max(0, sin(t * 2.2)); },
  mamadeira(T, t){ const s = sin(t * 1.1); G.leva(T, t); T[bDx] = -.95; T[aDx] = -1.2 + .03 * s; T[bDz] = .2; T[aDz] = .5; T[HX] += .34; T[HZ] = .08; T[olho] = .7; T[sorriso] = 1; },
  ncolo(T, t){ G.leva(T, t); const s = sin(t * 2.4); T[RZ] += .035 * s; T[Y] += .008 * s; T[sorriso] = 1; T[boca] = fala(t) * .6 * (sin(t * .6) > 0 ? 1 : 0); },
  leva(T){ T[bEx] = -.62; T[bDx] = -.62; T[bEz] = .06; T[bDz] = -.06; T[aEx] = -1.2; T[aDx] = -1.2; T[aEz] = -.75; T[aDz] = .75; T[TX] += -.04; T[HX] += .06; },
  levanta(T, t){ const s = sin(t * 3); T[bEx] = T[bDx] = -1.95 + .1 * s; T[aEx] = T[aDx] = -.3; T[bEz] = .02; T[bDz] = -.02; T[aEz] = -.1; T[aDz] = .1; T[HX] += -.3; T[TX] += -.05; T[boca] = .5 + .5 * max(0, s); T[sorriso] = 1; T[sob] = .7; },
  troca(T, t){ const s = sin(t * 4.4); T[bEx] = T[bDx] = -.95; T[aEx] = -.6 + .14 * s; T[aDx] = -.6 - .14 * s; T[aEz] = -.25; T[aDz] = .25; T[TX] += .22; T[HX] += .4; T[sorriso] = .7; T[boca] = fala(t) * .4; },
  troca2(T, t, e){ G.baixo(T, t, e); const s = sin(t * 4.4); T[aEx] = -.45 + .16 * s; T[aDx] = -.45 - .16 * s; T[HX] += .15; },
  bmexe(T, t){ const a = sin(t * 3.1), b = sin(t * 2.3 + 1); T[cEx] += .28 * a; T[cDx] += .28 * b; T[kE] += .3 * b; T[kD] += .3 * a; T[bEx] += -.3 * b; T[bDx] += -.3 * a; T[aEz] += .3 * a; T[aDz] += .3 * b; T[sorriso] = .9; T[boca] = .5 * max(0, sin(t * .9)); },
  bchora(T, t){ const a = sin(t * 9); T[cEx] += .22 * a; T[cDx] -= .22 * a; T[aEz] += .22 * a; T[aDz] += .22 * a; T[bEx] += .12 * a; T[bDx] -= .12 * a; T[boca] = .85 + .25 * sin(t * 5); T[olho] = .06; T[triste] = 1; T[sob] = .3; T[sorriso] = -1; T[HX] += -.06; },
  bbrinca(T, t){ const s = sin(t * 5); T[bEx] = -1.1 - .45 * s; T[bDx] = -1.1 + .45 * s; T[aEx] = T[aDx] = -.4; T[bEz] = .3; T[bDz] = -.3; T[boca] = .6 + .4 * max(0, sin(t * 2)); T[sorriso] = 1; T[sob] = .6; T[HZ] = .1 * sin(t * 2.2); },
  // sorvete e bilhete
  chuta(T, t, e){ // recua a perna, chuta e volta; os braços equilibram. Uma volta a cada CHUTE segundos, a mesma conta da bola do gol
    CHUTOU.x = e.x; CHUTOU.z = e.z; const k = CHUTOU.k = t % CHUTE, r = suave(0, .45, k) * (1 - suave(.5, .66, k)), c = suave(.5, .66, k) * (1 - suave(.72, 1.22, k)), g = k > 1.3 ? lombo(k - 1.3, 2.85) : 0; T[cDx] = .62 * r - 1.05 * c; T[kD] = .12 + 1.05 * r + .1 * c; T[pD] = .3 * c; T[cEx] = -.06; T[kE] = .16 + .1 * r; T[TX] += .14 * r - .16 * c; T[bEx] = -.7 * r + .5 * c - 1.5 * g; T[bDx] = .5 * r - .5 * c - 1.5 * g; T[bEz] = .42 + .5 * g; T[bDz] = -.42 - .5 * g; T[aEx] = -.5; T[aDx] = -.5; T[HX] += .16 * r; T[sorriso] = 1; T[boca] = .5 * g; },
  lambe(T, t){ const k = lombo(t, 1.5); T[bDx] = -.62 - .15 * k; T[aDx] = -1.75 - .35 * k; T[bDz] = -.14; T[aDz] = .34; T[HX] += .08 - .06 * k; T[boca] = k > .7 ? .5 : 0; T[sorriso] = 1; T[olho] = 1 - .4 * k; T[HY] += .1 * sin(t * .7); },
  le2(T, t){ T[bDx] = -.45; T[aDx] = -1.5; T[aDz] = .4; T[bEx] = -.4; T[aEx] = -1.4; T[aEz] = -.45; T[HX] += .36; T[sorriso] = 1; T[sob] = .6; T[RZ] = .03 * sin(t * 2.2); },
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
  sopra(T, t){ const k = lombo(t % 2.6, 2.6); T[TX] += .1 + .26 * k; T[HX] = .1 + .1 * k; T[bEx] = T[bDx] = -.35; T[aEx] = T[aDx] = -1.1; T[aEz] = -.3; T[aDz] = .3; T[boca] = .35 + .25 * k; T[sorriso] = .1; T[sob] = .7; },
  viva(T, t, e){ const p = abs(sin(t * 6)); T[Y] += .16 * p * (e.E.quadril / .82); T[bEz] = 2.6; T[bDz] = -2.6; T[aEx] = T[aDx] = -.2; T[kE] = T[kD] = .35 * (1 - p); T[cEx] = T[cDx] = -.18 * (1 - p); T[boca] = 1; T[sorriso] = 1; T[sob] = .8; },
  aperta(T, t){ T[cEz] = -.05; T[cDz] = .05; T[kE] = .28 + .12 * sin(t * 9); T[kD] = .28 - .12 * sin(t * 9); T[cEx] = -.16; T[cDx] = -.16; T[bEx] = -.42; T[bDx] = -.42; T[aEx] = -.62; T[aDx] = -.62; T[aEz] = -.45; T[aDz] = .45; T[TX] += .12; T[sob] = .5; T[triste] = .6; T[sorriso] = -.4; T[boca] = .3; },
  pensa(T, t){ T[bDx] = -.62; T[aDx] = -2.05; T[aDz] = .3; T[bDz] = -.08; T[bEx] = -.35; T[aEx] = -1.3; T[aEz] = -.9; T[HX] += -.1; T[HY] += .25 * sin(t * .4); T[sob] = .5; T[sorriso] = .2; },
  dorme(T, t){ T[olho] = .04; T[boca] = max(0, sin(t * 1.05)) * .16; T[sorriso] = .5; T[sob] = .1; },
  cochila(T, t){ T[olho] = .04; T[HX] = .34 + .05 * sin(t * 1.05); T[HZ] = .22; T[TX] += .06; T[boca] = max(0, sin(t * 1.05)) * .22; T[bEx] = T[bDx] = -.25; T[aEx] = T[aDx] = -.95; },
  relaxa(T, t){ T[olho] = sin(t * .31) > -.35 ? .07 : .9; T[HX] += -.05 + .02 * sin(t * .9); T[HZ] = .09 * sin(t * .4); T[sorriso] = 1; T[boca] = max(0, sin(t * .45) - .8) * 2; },
  piano(T, t){ const a = sin(t * 9.5), b = sin(t * 7.3 + 1), s = sin(t * 1.4); T[bEx] = -.64; T[bDx] = -.64; T[bEz] = .1 + .12 * sin(t * .9); T[bDz] = -.1 - .12 * sin(t * 1.17); T[aEx] = -1.03 + .06 * a; T[aDx] = -1.03 + .06 * b; T[RZ] = .035 * s; T[TX] += .05 + .03 * sin(t * 2.1); T[HX] += .16 + .08 * sin(t * 2.1); T[HZ] = .07 * s; T[olho] = sin(t * .37) > .35 ? .12 : 1; T[sorriso] = .9; },
  violao(T, t, e){ const c = e.E.quadril < .6 ? 1 : 0, r = sin(t * 8.4), s = sin(t * 1.9), k = sin(t * .83) > 0 ? .08 : -.05; T[bEx] = c ? .05 : -.52; T[bEz] = .15; T[aEx] = (c ? -1.95 : -1.56) + k; T[aEz] = c ? .5 : .68; T[bDx] = c ? .18 : -.04; T[bDz] = -.14; T[aDx] = -1.66 + .1 * r; T[aDz] = .38 + .06 * r; T[HX] += .1 + .05 * abs(s); T[HY] = .24 + .1 * sin(t * .5); T[HZ] = .06 * s; T[RZ] += .02 * s; T[sorriso] = 1; T[boca] = max(0, sin(t * .6)) * fala(t * .8); },
  fliper(T, t, e){ const a = sin(t * 5.1), b = sin(t * 13), v = sin(t * .5) > .86, cri = e.E.quadril < .6; T[TX] += .14; T[bEx] = (cri ? -1.66 : -1.12) + .06 * a; T[bEz] = .02 + .05 * sin(t * 3.7); T[aEx] = cri ? -.16 : -.22; T[aEz] = .1 * a; T[bDx] = cri ? -1.53 : -1.06; T[bDz] = .0; T[aDx] = (cri ? -.14 : -.26) + .1 * b; T[aDz] = .2; T[HX] += .02; T[HY] = .05 * a; T[RZ] = .03 * a; T[sob] = v ? .8 : -.35; T[sorriso] = v ? 1 : .35; T[boca] = v ? 1 : .1; T[kE] = .12; T[cEx] = -.08; },
  pesca(T, t){ const s = sin(t * .8); T[bDx] = -.62 + .03 * s; T[aDx] = -.95; T[bDz] = .02; T[aDz] = .1; T[bEx] = -.5; T[aEx] = -1.2 + .03 * s; T[aEz] = -.35; T[HX] += .2; T[HY] = .12 * sin(t * .37); T[TX] += .03; },
  fisga(T, t){ const s = abs(sin(t * 6)); T[bDx] = -1.05 - .2 * s; T[aDx] = -1.1; T[bEx] = -.95 - .2 * s; T[aEx] = -1.2; T[aEz] = -.4; T[TX] += -.16 - .06 * s; T[kE] = T[kD] = .25; T[cEx] = T[cDx] = -.16; T[HX] += .2; T[boca] = .6; T[sob] = .7; },
  mostra(T, t){ const s = sin(t * 3); T[bDx] = -1.25; T[aDx] = -.75; T[bDz] = -.12; T[bEx] = -.7; T[bEz] = .5 + .1 * s; T[aEx] = -1.2; T[TX] += -.05; T[HZ] = .06 * s; T[sorriso] = 1; T[boca] = .4; T[sob] = .6; },
  espirro(T, t){ const c = t % 1.9, a = suave(0, .8, c) * (1 - suave(.85, .95, c)), b = suave(.85, .95, c) * (1 - suave(1.2, 1.7, c)); T[HX] += -.32 * a + .5 * b; T[TX] += -.1 * a + .34 * b; const m = max(a, b); T[bDx] = -.3 - .65 * m; T[aDx] = -.8 - 1.4 * m; T[aDz] = .2 + .28 * m; T[bDz] = -.2 * m; T[olho] = a > .3 || b > .1 ? .06 : .7; T[boca] = a * .8 + b * .5; T[sob] = a; T[sorriso] = -.3; T[kE] = T[kD] = .14 * b; },
  espirra(T, t){ const a = max(0, sin(t * 5.2)), b = max(0, -sin(t * 5.2)), r = sin(t * .6) > .2; T[bEx] = -.5 - 1.15 * a; T[bDx] = -.5 - 1.15 * b; T[bEz] = .34; T[bDz] = -.34; T[aEx] = -.5 + .2 * a; T[aDx] = -.5 + .2 * b; T[TX] += .06 * sin(t * 2.6); T[HY] = .3 * sin(t * .8); T[boca] = r ? 1 : .3; T[olho] = r ? .3 : 1; T[sorriso] = 1; T[sob] = .6; },
  toma(T, t){ T[bEx] = .12; T[bDx] = .12; T[bEz] = 1.95; T[bDz] = -1.95; T[aEx] = T[aDx] = -.35; T[aEz] = 1.9; T[aDz] = -1.9; T[cDx] = -.62; T[kD] = 1.15; T[pD] = -.45; T[cEx] = -.05; T[kE] = .12; T[olho] = sin(t * .27) > .55 ? 1 : .07; T[HX] = .2 + .02 * sin(t * 1.1); T[HZ] = .1 * sin(t * .3); T[sorriso] = 1; },
  aquece(T, t){ const e = sin(t * .33) > .35, s = sin(t * 9) * .06; T[bEx] = T[bDx] = -.92; T[bEz] = .02; T[bDz] = -.02; T[aEx] = -.5 + (e ? s : 0); T[aDx] = -.5 - (e ? s : 0); T[aEz] = e ? -.42 : -.12; T[aDz] = e ? .42 : .12; T[TX] += .1; T[HX] += .1; T[olho] = sin(t * .5) > .6 ? .15 : 1; T[sorriso] = 1; },
  espia(T, t){ T[TX] += .34; T[HX] += -.02; T[HY] = .32 * sin(t * .9); T[kE] = T[kD] = .24; T[cEx] = T[cDx] = -.2; T[pE] = T[pD] = -.04; T[bEx] = T[bDx] = -.62; T[aEx] = T[aDx] = -.5; T[bEz] = .1; T[bDz] = -.1; T[sob] = .6; T[sorriso] = 1; T[boca] = .3 * lombo(t, .9); },
  ouvemusica(T, t){ const b = t * TAU * 1.0; T[HX] += .1 * abs(sin(b)); T[HZ] = .07 * sin(b); T[RZ] += .02 * sin(b); T[sorriso] = 1; },
  // ---- com quem não é de casa
  sino(T, t){ const k = max(0, sin(t * 7)); T[bDx] = -1.42; T[aDx] = -.22 - .14 * (1 - k); T[bDz] = .02; T[TX] += .05; T[HX] += .02; T[sorriso] = .9; T[sob] = .4; }, // apertando a campainha
  aperto(T, t){ const s = sin(t * 9) * .09; T[bDx] = -.92 + s; T[aDx] = -.62 + s; T[bDz] = .08; T[aDz] = .12; T[bEx] = .02; T[TX] += .1; T[HX] += -.02; T[boca] = .35 * max(0, sin(t * 3.1)); T[sorriso] = 1; T[sob] = .5; },
  fofoca(T, t){ T[bDx] = -.98; T[aDx] = -2.2; T[bDz] = -.42; T[aDz] = .62; T[bEx] = -.4; T[aEx] = -1.35; T[aEz] = -.55; T[TX] += .2; T[HX] += -.05; T[HY] += .16 * sin(t * .9); T[HZ] = .1; T[boca] = fala(t * .9) * .8; T[olho] = .72; T[sob] = .5 + .4 * sin(t * 1.3); T[sorriso] = .9; },
  espanto(T, t){ const s = sin(t * 6) * .03; T[bEx] = T[bDx] = -.86; T[aEx] = T[aDx] = -2.18 + s; T[bEz] = .34; T[bDz] = -.34; T[aEz] = -.42; T[aDz] = .42; T[TX] += -.06; T[HX] += -.05; T[boca] = .95; T[sob] = 1; T[sorriso] = .2; T[olhoG] = 1.12; },
  surpresa(T, t){ const j = abs(sin(t * 5.2)); T[bEx] = T[bDx] = -.6; T[aEx] = T[aDx] = -2.0; T[bEz] = .02; T[bDz] = -.02; T[aEz] = -.62; T[aDz] = .62; T[Y] += .035 * j; T[kE] = T[kD] = .16 * (1 - j); T[TX] += -.05; T[HX] += -.06; T[HZ] = .06 * sin(t * 2.3); T[boca] = .85; T[sob] = 1; T[sorriso] = 1; T[olhoG] = 1.1; },
  paquera(T, t){ const s = sin(t * 1.7), v = sin(t * .8) > .1; T[bEz] = .72; T[bEx] = .16; T[aEx] = -.5; T[aEz] = -1.5; T[RZ] = -.05; T[X] = -.03; T[cEz] = .1; T[HZ] = .16 + .04 * s; T[HX] += -.03; T[HY] += .1 * s; T[TX] += .03; if (v){ T[bDx] = -1.25; T[bDz] = -.72; T[aDx] = -2.05; T[aDz] = .42 + .12 * sin(t * 3); } else { T[bDx] = -.5; T[aDx] = -1.45; T[aDz] = .25; } T[olho] = .52 + .3 * max(0, sin(t * 2.3)); T[sob] = .7 * max(0, sin(t * 2.3)); T[sorriso] = 1; T[boca] = lombo(t, .8) * fala(t) * .6; },
  derrete(T, t){ const s = sin(t * 2.1); T[bEx] = T[bDx] = -.62; T[aEx] = T[aDx] = -1.92; T[bEz] = -.02; T[bDz] = .02; T[aEz] = -.6; T[aDz] = .6; T[RZ] = .05 * s; T[X] = .02 * s; T[RY] = .16 * s; T[HZ] = .2 + .05 * s; T[HX] += .12; T[kD] = .34 + .1 * s; T[cDx] = -.16; T[cDz] = .03; T[olho] = .2; T[sob] = .7; T[sorriso] = 1; },
  constrangido(T, t){ T[bDx] = -1.5; T[bDz] = -.85; T[aDx] = -2.2; T[aDz] = .5 + .12 * sin(t * 5); T[bEx] = -.05; T[aEx] = -.3; T[HY] += .42 + .06 * sin(t * 1.3); T[HX] += .16; T[HZ] = -.06; T[TX] += .03; T[sob] = .3; T[triste] = .55; T[sorriso] = -.25; T[olho] = .66; T[boca] = lombo(t, 1.1) * .25; },
  joelho(T, t, e){ // pedindo em casamento: um joelho no chão, a caixinha na mão da frente
    const E = e.E, q = E.quadril; T[Y] = E.perna[0] + .02 + (E.joelho - E.torn) - q; T[cEx] = -1.52; T[kE] = 1.5; T[pE] = .02; T[cDx] = .06; T[kD] = 1.62; T[pD] = .95; T[cEz] = .05; T[TX] += -.02; T[bDx] = -1.18; T[aDx] = -.5 + .03 * sin(t * 2); T[bDz] = .06; T[aDz] = .22; T[bEx] = -.62; T[aEx] = -1.5; T[aEz] = -.7; T[HX] = -.42; T[boca] = fala(t) * .7; T[sob] = .7; T[sorriso] = 1;
  },
  maosdadas(T, t){ const s = sin(t * 1.2); T[bEx] = T[bDx] = -.72; T[aEx] = T[aDx] = -.72; T[bEz] = .1; T[bDz] = -.1; T[aEz] = -.16; T[aDz] = .16; T[RZ] = .012 * s; T[HZ] = .07 * s; T[HX] += .02; T[sorriso] = 1; T[sob] = .35; T[olho] = .85; },
  chora(T, t){ const s = sin(t * 11) * .035; T[bEx] = T[bDx] = -.98; T[aEx] = T[aDx] = -2.22 + s; T[bEz] = .12; T[bDz] = -.12; T[aEz] = -.34; T[aDz] = .34; T[TX] += .16 + s; T[HX] += .3 + s; T[olho] = .06; T[triste] = 1; T[sorriso] = -1; T[boca] = .25 * max(0, sin(t * 2.4)); },
  provoca(T, t){ const s = sin(t * 9), l = sin(t * 2.6); T[bEx] = T[bDx] = -.32; T[bEz] = 1.72; T[bDz] = -1.72; T[aEx] = T[aDx] = -.4; T[aEz] = 1.72 + .1 * s; T[aDz] = -1.72 + .1 * s; T[HZ] = .16 * l; T[TX] += .16; T[HX] += -.1; T[X] = .025 * l; T[kE] = .16 + .1 * l; T[kD] = .16 - .1 * l; T[olho] = .3; T[boca] = .62; T[sob] = .8; T[sorriso] = 1; },
  // briga de desenho animado: os dois rolam dentro da nuvem de poeira e, a cada instante, escapa uma cabeça de um lado e um par de pernas do outro
  briga(T, t, e){
    const a = sin(t * 19 + e.sem * 2), b = sin(t * 14 + e.sem); T[sob] = -1; T[sorriso] = -1; T[boca] = .5 + .3 * a;
    if (e.luta == null){ T[bEx] = -1.35 - .25 * a; T[bDx] = -1.35 + .25 * a; T[aEx] = -1.2 + .4 * a; T[aDx] = -1.2 - .4 * a; T[bEz] = .2; T[bDz] = -.2; T[TX] += .16; T[HX] += .1; T[kE] = T[kD] = .3; T[cEx] = -.24; T[cDx] = .06; T[olho] = .5; return; }
    const q = Math.floor(e.luta / .56), L = e.lado, S = e.saidas, n = S.length, w0 = n ? S[(q * 5 + 1) % n] : 0; let w = w0; if (L) for (const x of S) if (abs(difAng(w0, x)) > abs(difAng(w0, w))) w = x;
    const cab = VEZ[L][q % 11] === "c", cima = !n || (L === 1 && abs(difAng(w0, w)) < 1), sobe = cima ? 1.2 : .3 + .11 * ((q * 3 + L * 2) % 4), f = (cima ? q * 2.4 + L * PI : w - e.ry) + (cab ? 0 : PI), d = PI / 2 + (cab ? -sobe : sobe), k = cab ? .2 : -.04;
    rola(T, f, d, [PI, PI - .8, .5, PI + .8, -.6][(q * 3 + L) % 5]); T[X] = sin(f) * sin(d) * k; T[Y] = .5 + cos(d) * k - e.E.quadril; T[Z] = e.meio + cos(f) * sin(d) * k; T[TX] = 0;
    if (cab){ T[bEx] = -2.3 + .5 * a; T[bDx] = -1.7 - .6 * a; T[aEx] = -.9 - .7 * b; T[aDx] = -1.1 + .6 * b; T[bEz] = .35; T[bDz] = -.35; T[cEx] = -1.4; T[cDx] = -1.1; T[kE] = 1.9; T[kD] = 1.7; T[HZ] = .22 * b; T[HX] = .1; T[olho] = q % 3 ? .55 : .08; }
    else { T[cEx] = -.55 * a - .1; T[cDx] = .55 * a - .1; T[kE] = .4 + .4 * b; T[kD] = .4 - .4 * b; T[cEz] = .26; T[cDz] = -.26; T[pE] = T[pD] = .35; T[bEx] = T[bDx] = -1.2; T[aEx] = T[aDx] = -2; }
  },
  // consertando agachado: uma mão segura, a outra gira a chave
  conserta(T, t, e){ const s = sin(t * 6.5), q = e.E.quadril / .82; T[Y] += -.2 * q; T[cEx] = T[cDx] = -1.0; T[kE] = T[kD] = 1.75; T[pE] = T[pD] = -.6; T[TX] += .4; T[bDx] = -1.0 + .1 * s; T[aDx] = -.55 + .26 * s; T[aDz] = .3 * s; T[bEx] = -.95; T[aEx] = -.6; T[aEz] = -.2; T[HX] += .16; T[HZ] = .1 * sin(t * .9); T[sob] = -.35; T[sorriso] = .1; },
  // girando o palito dentro da máquina de algodão doce
  enrola(T, t){ const s = sin(t * 3.4), c = cos(t * 3.4); T[bDx] = -1.05 + .12 * s; T[aDx] = -.62 + .1 * c; T[bDz] = -.02 + .12 * c; T[aDz] = .14; T[bEx] = -.5; T[aEx] = -1.1; T[aEz] = -.3; T[TX] += .14; T[HX] += .2; T[HZ] = .06 * s; T[sorriso] = 1; T[sob] = .5; },
  // extintor nas duas mãos, varrendo de um lado pro outro
  apaga(T, t){ const s = sin(t * 2); T[TY] = .24 * s; T[TX] += .1; T[bDx] = -.62; T[aDx] = -.78; T[bDz] = .04; T[aDz] = .2; T[bEx] = -.95; T[aEx] = -.62; T[bEz] = -.02; T[aEz] = -.62; T[cEx] = -.3; T[kE] = .3; T[cDx] = .16; T[kD] = .2; T[HX] += .04; T[sob] = -.8; T[sorriso] = -.3; T[boca] = .25 * lombo(t, 3); },
  varre(T, t){ G.esfrega(T, t * .8); }, ginastica(T, t){ const m = Math.pow(sin(t * 2.5), 2); T[bEz] = .15 + 2.5 * m; T[bDz] = -.15 - 2.5 * m; T[aEx] = T[aDx] = -.15; T[Y] += .05 * abs(sin(t * 5)); T[kE] = T[kD] = .22 * (1 - abs(sin(t * 5))); T[cEx] = T[cDx] = -.11 * (1 - abs(sin(t * 5))); T[sorriso] = .5; },
  esfrega(T, t){ const s = sin(t * 3.6); T[bDx] = -.66 - .2 * s; T[aDx] = -.72 + .24 * s; T[aDz] = .16; T[bEx] = -1.0 - .2 * s; T[aEx] = -.62 + .22 * s; T[aEz] = -.5; T[TX] += .14 + .05 * s; T[HX] += .32; T[cEx] = -.12; T[kE] = .16; T[sorriso] = .4; },
  choque(T, t, e){ const s = sin(t * 46), c = cos(t * 39); T[bEz] = 1.5 + .16 * s; T[bDz] = -1.5 + .16 * c; T[bEx] = .1 * c; T[bDx] = -.1 * s; T[aEz] = .5 * c; T[aDz] = -.5 * s; T[aEx] = T[aDx] = -.3; T[cEz] = .2 + .06 * s; T[cDz] = -.2 + .06 * c; T[Y] += .03 * abs(s) * e.E.quadril; T[RZ] = .05 * s; T[HZ] = .12 * c; T[boca] = 1; T[sob] = 1; T[sorriso] = -.6; },
  palmas(T, t){ const a = abs(sin(t * 6.4)); T[bEx] = T[bDx] = -.78; T[aEx] = T[aDx] = -1.28; T[bEz] = .1 + .1 * a; T[bDz] = -.1 - .1 * a; T[aEz] = -.52 + .42 * a; T[aDz] = .52 - .42 * a; T[HZ] = .05 * sin(t * 2.1); T[sorriso] = 1; T[boca] = .4 * max(0, sin(t * 1.7)); T[sob] = .6; T[Y] += .012 * a; }
};

export function posar(T, e){
  T.fill(0); const t = e.t; T[olho] = 1; T[olhoG] = 1; T[sorriso] = .5; T[TX] = .015 + sin(t * 1.7) * .012; T[bEz] = .11; T[bDz] = -.11; T[aEx] = T[aDx] = -.2;
  const b = BASES[e.pose] || BASES.pe; b(T, t, e); const g = e.gesto && G[e.gesto]; if (g) g(T, t, e);
  if (e.curva && (e.pose === "pe" || e.pose === "anda")){ T[TX] += .13 * e.curva; T[HX] -= .1 * e.curva; T[bEx] -= .07 * e.curva; T[bDx] -= .07 * e.curva; T[kE] += .1 * e.curva; T[kD] += .1 * e.curva; T[cEx] -= .06 * e.curva; T[cDx] -= .06 * e.curva; T[Y] -= .012 * e.curva; } // idoso: costas um pouco curvadas e joelho que não estica todo
  if (e.fala){ T[boca] = Math.max(T[boca] * .3, fala(t)); T[HZ] += .05 * sin(t * 3.1); T[sob] = .4 * max(0, sin(t * 2)); }
  if (e.humor != null && !g){ T[sorriso] = clamp((e.humor - .34) / .32, -.8, 1); if (e.humor < .3){ T[triste] = .7; T[HX] += .12; } }
  if (e.empurra && !g){ T[bEx] = T[bDx] = -.78; T[aEx] = T[aDx] = -.72; T[bEz] = .06; T[bDz] = -.06; T[TX] += .06; return; }
  if (e.leva && !g){ G.leva(T, t); return; }
  if (e.item && !g){ const q = e.item; if (q.startsWith("violao")){ G.violao(T, 0, e); T[boca] = 0; T[HY] = T[HZ] = 0; T[HX] = 0; return; } if (/prato|sanduba|fatia|pipoca/.test(q)){ T[bEx] = -.35; T[aEx] = -1.25; T[aEz] = -.2; } if (/regador|caneca|copo/.test(q)){ T[bDx] = -.2; T[aDx] = q.includes("regador") ? -.5 : -1.2; } if (/livro/.test(q)){ T[bEx] = -.2; T[aEx] = -1.0; } if (q.startsWith("guardachuva")){ T[bDx] = -.62; T[aDx] = -1.5; T[bDz] = -.04; T[aDz] = .12; } if (q === "flores"){ T[bDx] = -.45; T[aDx] = -1.35; T[aDz] = .2; } if (q === "bolo" || q === "bandeja"){ T[bEx] = T[bDx] = -.42; T[aEx] = T[aDx] = -1.12; T[aEz] = -.3; T[aDz] = .3; } }
}
export const GESTOS = Object.keys(G);
