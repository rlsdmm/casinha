// Casinha 3D · a mobília inteira numa malha só. Cada móvel é modelado uma vez (forma) e colado no lugar dele, então pôr, girar ou mudar de cor
// custa quase nada. O que mexe (cortina do chuveiro, balanço, tela da tevê, fogo, peixes) fica em peças soltas; a peça que está na mão também.
import { passando } from "./cinema.js?v=29";
import { Mesh, Group, MeshBasicMaterial, ShaderMaterial, PlaneGeometry, BufferGeometry, BufferAttribute, CanvasTexture, SpriteMaterial, Sprite, AdditiveBlending, Color } from "./tres.js?v=29";
import { Molde, claro } from "./formas.js?v=29";
import { material } from "./materiais.js?v=29";
import { PAD } from "./padroes.js?v=29";
import { CAT, medida } from "./catalogo.js?v=29";
import { comPaleta, paleta, BASE } from "./tintas.js?v=29";
import { D } from "./pecas.js?v=29";
import "./pecas2.js?v=29";
import "./pecas3.js?v=29";
import { RODA } from "./pecas4.js?v=29";
import { P, nivel, paredeDe, NIVEL, andarDe, poeAndar } from "./planta.js?v=29";
import { CHUTOU } from "./poses.js?v=29";
import { TAU, clamp, mist, suave, perseguir, paraMundo } from "./base.js?v=29";

// o telão do cinema: um filme por gênero, desenhado por conta (0 romance, 1 comédia, 2 susto, 3 aventura)
const FILME = { vs: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
  fs: `varying vec2 v; uniform float t; uniform float lig; uniform float g;
  float bo(vec2 p, vec2 c, float r){ return smoothstep(r, r - .008, length((p - c) * vec2(2.1, 1.))); } float cx(vec2 p, vec2 c, vec2 r){ vec2 d = abs(p - c) - r; return step(max(d.x, d.y), 0.); }
  float co(vec2 p, vec2 c, float r){ vec2 q = (p - c) * vec2(2.1, 1.) / r; q.y -= abs(q.x) * .7 - .12; return smoothstep(1., .94, length(q)); }
  void main(){ vec3 c; vec2 p = v; float x = p.x * 2.1;
    if (g < .5){ c = mix(vec3(1., .66, .42), vec3(.56, .36, .62), smoothstep(.3, 1., p.y)); c = mix(c, vec3(1., .92, .66), bo(p, vec2(.5, .42), .17)); float m = step(p.y, .34 + .008 * sin(x * 20. + t)); c = mix(c, vec3(.36, .3, .56) + .2 * step(.55, sin(p.y * 90. + sin(x * 6. + t) * 2.)) * step(abs(p.x - .5), .1 + (.34 - p.y) * .4), m);
      float a = .5 + .5 * sin(t * .22), k = mix(.34, .47, a), l = 1. - k; vec3 s = vec3(.16, .1, .24); c = mix(c, s, step(p.y, .16)); c = mix(c, s, max(bo(p, vec2(k, .4), .05), cx(p, vec2(k, .25), vec2(.018, .11)))); c = mix(c, s, max(bo(p, vec2(l, .37), .05), max(cx(p, vec2(l, .24), vec2(.016, .09)), step(abs(p.x - l), .035 * (.3 - p.y) / .14) * step(.14, p.y) * step(p.y, .28)))); for (int i = 0; i < 4; i++){ float f = float(i), h = fract(t * .07 + f * .25); c = mix(c, vec3(.96, .36, .46), co(p, vec2(.5 + .16 * sin(f * 2.3 + t * .4), .45 + h * .5), .045) * a * (1. - h)); } }
    else if (g < 1.5){ c = mix(vec3(.99, .84, .46), vec3(.55, .82, .9), smoothstep(.2, .6, p.y)); c = mix(c, vec3(.45, .7, .4), step(p.y, .26)); c = mix(c, vec3(.86, .5, .4), cx(p, vec2(.8, .42), vec2(.13, .2))); c = mix(c, vec3(.98, .94, .84), cx(p, vec2(.8, .34), vec2(.035, .11))); float u = fract(t * .09), X = -.1 + 1.2 * u, Y = .33 + .09 * abs(sin(t * 5.)); c = mix(c, vec3(1., .82, .24), max(bo(p, vec2(X, Y), .11), bo(p, vec2(X + .05, Y + .13), .075))); c = mix(c, vec3(.94, .46, .2), cx(p, vec2(X + .1, Y + .12), vec2(.025, .016))); c = mix(c, vec3(.15, .1, .2), bo(p, vec2(X + .062, Y + .15), .014)); float Z = X - .2, W = .33 + .07 * abs(sin(t * 5. + 1.)); c = mix(c, vec3(.36, .3, .6), max(cx(p, vec2(Z, W), vec2(.03, .12)), 0.)); c = mix(c, vec3(.92, .68, .5), bo(p, vec2(Z, W + .18), .07)); c = mix(c, vec3(.2, .14, .26), cx(p, vec2(Z, W + .255), vec2(.04, .02))); }
    else if (g < 2.5){ float r = step(.985, sin(t * .9)) * step(0., sin(t * 40.)); c = mix(vec3(.1, .12, .26), vec3(.24, .2, .42), p.y) + r * .45; c = mix(c, vec3(.95, .93, .8), bo(p, vec2(.78, .76), .13)); vec3 s = vec3(.05, .04, .1); c = mix(c, s, step(p.y, .2 + .03 * sin(x * 3.))); c = mix(c, s, cx(p, vec2(.36, .4), vec2(.12, .22))); c = mix(c, s, step(abs(p.x - .36), .16 * (.82 - p.y) / .2) * step(.61, p.y) * step(p.y, .82)); c = mix(c, s, cx(p, vec2(.45, .5), vec2(.04, .3))); float l = .6 + .4 * step(.2, sin(t * 3.) * sin(t * 1.7)); c = mix(c, vec3(1., .78, .3) * l, cx(p, vec2(.31, .48), vec2(.02, .045)) + cx(p, vec2(.45, .62), vec2(.014, .035))); vec2 q = vec2(.62 + .16 * sin(t * .35), .36 + .04 * sin(t * 1.3)); float f = max(bo(p, q, .09), cx(p, q - vec2(0., .06 + .012 * sin(x * 40. + t * 4.)), vec2(.042, .07))); c = mix(c, vec3(.86, .9, .98), f * .85); c = mix(c, s, bo(p, q + vec2(-.015, .02), .016) + bo(p, q + vec2(.015, .02), .016)); }
    else { c = mix(vec3(.72, .9, .96), vec3(.3, .6, .86), p.y); for (int i = 0; i < 3; i++){ float f = float(i); c = mix(c, vec3(1.), .8 * bo(p, vec2(fract(f * .37 + t * .02 * (1. + f)) * 1.3 - .15, .62 + f * .12), .06 + f * .015)); } c = mix(c, vec3(.5, .62, .78), step(p.y, .3 + .1 * abs(sin(x * 1.6 + t * .1)))); c = mix(c, vec3(.36, .62, .44), step(p.y, .2 + .05 * sin(x * 2.4 + t * .3))); vec2 q = vec2(.5 + .14 * sin(t * .25), .58 + .05 * sin(t * .7)); float b = bo(p, q, .2); c = mix(c, mix(vec3(.9, .34, .3), vec3(1., .82, .36), step(0., sin((p.x - q.x) * 95.))), b); c = mix(c, vec3(.4, .26, .2), max(cx(p, q - vec2(0., .29), vec2(.028, .04)), cx(p, q - vec2(.024, .22), vec2(.0015, .05)) + cx(p, q - vec2(-.024, .22), vec2(.0015, .05)))); c = mix(c, vec3(.94, .72, .54), bo(p, q - vec2(0., .225), .026)); }
    c = mix(vec3(.02), c, step(abs(p.y - .5), .455)); gl_FragColor = vec4(mix(vec3(.8, .78, .86), c * c, lig), 1.);
#include <colorspace_fragment>
  }` };
const TELA = { vs: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
  fs: `varying vec2 v; uniform float t; uniform float lig;
  float cx(vec2 p, vec2 c, vec2 r){ vec2 d = abs(p - c) - r; return step(max(d.x, d.y), 0.); } float bo(vec2 p, vec2 c, float r){ return step(length((p - c) * vec2(1.7, 1.)), r); }
  void main(){ vec3 c; float q = floor(t / 7.), k = mod(q, 3.); vec2 p = v; float f = t * 1.3;
    if (k < 1.){ c = mix(vec3(.98, .72, .52), vec3(.42, .7, .9), v.y); c = mix(c, vec3(1., .9, .55), bo(p, vec2(.72, .68), .13)); c = mix(c, vec3(.35, .62, .42), step(p.y, .3 + .06 * sin(p.x * 9. + f * .3))); c = mix(c, vec3(.95, .4, .4), cx(p, vec2(fract(f * .08), .3), vec2(.07, .06))); }
    else if (k < 2.){ c = vec3(.4, .28, .62); c = mix(c, vec3(.98, .82, .4), cx(p, vec2(.5, .16), vec2(.5, .16))); for (int i = 0; i < 3; i++){ float a = float(i); c = mix(c, i == 1 ? vec3(.95, .5, .45) : vec3(.35, .75, .7), bo(p, vec2(.25 + a * .25, .42 + .05 * abs(sin(f * 2. + a * 1.7))), .12)); } }
    else { c = mix(vec3(.12, .16, .4), vec3(.3, .25, .55), v.y); c = mix(c, vec3(1.), bo(p, vec2(.5 + .3 * sin(f), .5 + .25 * cos(f * 1.4)), .05)); c = mix(c, vec3(.95, .5, .6), cx(p, vec2(.06, .5 + .25 * cos(f * 1.4 - .3)), vec2(.015, .13))); c = mix(c, vec3(.5, .9, .8), cx(p, vec2(.94, .5 + .25 * cos(f * 1.4 + .3)), vec2(.015, .13))); }
    c *= .92 + .08 * sin(v.y * 160.); vec3 off = vec3(.07, .06, .11) + .06 * smoothstep(.3, 1., v.x * .6 + v.y * .5); gl_FragColor = vec4(mix(off, c * c, lig), 1.);
#include <colorspace_fragment>
  }` };

function halo(){
  const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, "rgba(255,255,255,.95)"); r.addColorStop(.25, "rgba(255,255,255,.42)"); r.addColorStop(.6, "rgba(255,255,255,.1)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new CanvasTexture(c);
}

// ---- o molde de cada móvel, guardado por tipo + opções
const formas = new Map(); export const MAO = 5000;
export function forma(mv){
  const chave = mv.t + JSON.stringify(mv.o || 0); let g = formas.get(chave); if (!g){ const m = new Molde(); comPaleta(paleta(mv), () => D[mv.t](m, mv.o || {})); g = m.solta(); if (formas.size > 260) formas.delete(formas.keys().next().value); formas.set(chave, g); } return g;
}
// o que pegou fogo fica tostado até alguém recuperar: a mesma forma, com a cor quase carvão. TORRADOS = os móveis assim agora (quem preenche é o jogo.js)
export const TORRADOS = new Set(), carvao = new Map(), SUMIDOS = new Set(); // SUMIDOS = fora do lugar agora: no saco do ladrão, ou o carro que saiu
function formaDe(mv){
  const f = forma(mv); if (!TORRADOS.has(mv.id)) return f; let g = carvao.get(f); if (g) return g; const c = new Float32Array(f.c.length); for (let i = 0; i < c.length; i += 3){ const x = f.p[i], y = f.p[i + 1], z = f.p[i + 2], q = Math.sin(x * 6.1 + y * 4.3 + 1) * Math.cos(z * 7 - y * 5.2 + x), k = clamp(.8 + .45 * q + (y - .5) * .2, .3, .97), cinza = q > .55 ? .1 : 0, l = cinza + (f.c[i] * .3 + f.c[i + 1] * .59 + f.c[i + 2] * .11) * .1; c[i] = mist(f.c[i], .026 + l, k); c[i + 1] = mist(f.c[i + 1], .021 + l, k); c[i + 2] = mist(f.c[i + 2], .026 + l, k); }
  g = Object.assign({}, f, { c }); if (carvao.size > 20) carvao.clear(); carvao.set(f, g); return g;
}
// altura, tamanho e número de cada peça. Quem está em cima de outra acompanha a de baixo
export function situa(lista){
  const por = new Map(lista.map(m => [m.id, m])); lista.forEach((mv, i) => { mv.n = i; [mv.w, mv.d, mv.h] = medida(mv); });
  for (const mv of lista){ const c = CAT[mv.t], b = mv.sobre && por.get(mv.sobre); mv.y = c.parede ? mv.alt || 0 : b ? nivel(b.x, b.z) + (mv.alt || 0) : nivel(mv.x, mv.z); }
}
// junta várias formas numa geometria só. itens = [[móvel, forma, marca], ...]
export function junta(itens){
  let nv = 0, ni = 0; for (const [, f] of itens){ nv += f.p.length / 3; ni += f.i.length; } const p = new Float32Array(nv * 3), n = new Float32Array(nv * 3), c = new Float32Array(nv * 3), a = new Float32Array(nv * 2), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v0 = 0, i0 = 0;
  for (const [mv, f, marca] of itens){
    const { p: P0, n: N0, i: I0, e } = f, co = Math.cos(mv.ry), se = Math.sin(mv.ry), n0 = P0.length / 3; for (let k = 0, q = v0 * 3; k < P0.length; k += 3, q += 3){ const x = P0[k], z = P0[k + 2], nx = N0[k], nz = N0[k + 2]; p[q] = mv.x + x * co + z * se; p[q + 1] = mv.y + P0[k + 1]; p[q + 2] = mv.z - x * se + z * co; n[q] = nx * co + nz * se; n[q + 1] = N0[k + 1]; n[q + 2] = -nx * se + nz * co; }
    c.set(f.c, v0 * 3); for (let k = 0; k < n0; k++){ a[(v0 + k) * 2] = marca; a[(v0 + k) * 2 + 1] = e[k]; } for (let k = 0; k < I0.length; k++) idx[i0 + k] = v0 + I0[k]; v0 += n0; i0 += I0.length;
  }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(p, 3)); g.setAttribute("normal", new BufferAttribute(n, 3)); g.setAttribute("color", new BufferAttribute(c, 3)); g.setAttribute("aInfo", new BufferAttribute(a, 2)); g.setIndex(new BufferAttribute(idx, 1)); return g;
}

// ---- o que mexe em cada tipo. Cada um devolve { obj, anda(dt, t, uso, k) }: uso = 0..1 (alguém usando ou ligado), k = quanto já foi
const TAMPO = new PlaneGeometry(3.72, 2.02);
const FOGO = new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .92 }), AGUA = new MeshBasicMaterial({ color: "#9adcf0", transparent: true, opacity: .55, depthWrite: false });
const SOLTAS = {
  chuveiro(mv, q){ // duas folhas que correm no varão
    const g = new Group(), cort = [0, 1].map(() => { const c = q.menta, me = q.malha(k => k.superficie((u, v) => [u, .16 + v * 1.64, Math.sin(u * TAU * 5.5) * .022], 40, 1, c, { meio: [.5, .8, -9], camada: PAD.tecido, ao: 0, topo: claro(c, .3) }), q.pano); g.add(me); return me; });
    cort[0].position.set(.47, 0, .47); cort[1].position.set(-.47, 0, -.47); cort[1].rotation.y = -Math.PI / 2; return { obj: g, vel: 5, anda(dt, t, uso, k){ cort[0].scale.x = -mist(.16, .94, k); cort[1].scale.x = mist(.16, .94, k); } };
  },
  provador(mv, q){ // uma folha só, que corre no varão da frente
    const g = new Group(), c = q.vio, me = q.malha(k => k.superficie((u, v) => [u, .14 + v * 1.8, Math.sin(u * TAU * 6.5) * .024], 44, 1, c, { meio: [.5, .8, -9], camada: PAD.tecido, ao: 0, topo: claro(c, .3) }), q.pano); g.add(me); me.position.set(-.51, 0, .53); return { obj: g, vel: 5, anda(dt, t, uso, k){ me.scale.x = mist(.2, 1.02, k); } };
  },
  violao(mv, q){ const g = new Group(), me = q.malha(k => comPaleta(paleta(mv), () => D._violao(k))); me.position.set(0, .15, .03); me.rotation.x = -.13; g.add(me); return { obj: g, anda(dt, t, uso){ me.visible = !uso; } }; },
  balanco(mv, q){ const g = new Group(), me = q.malha(k => { for (const s of [-1, 1]) k.capsula([s * .24, -1.62, 0], [s * .28, 0, 0], .011, .011, "#e6cfa8", { nu: 5, nv: 1 }); k.caixa(.6, .04, .26, 0, -1.66, 0, q.coral, { r: .014 }); }); me.position.y = 2.1; g.add(me); return { obj: g, anda(dt, t, uso, k, ang){ me.rotation.x = ang || 0; } }; },
  gol(mv, q){ // a bola: parada perto da rede ou indo e voltando no ritmo de quem chuta
    const g = new Group(), b = q.malha(k => { k.bola(.11, .11, .11, 0, 0, 0, "#fdfaf4", { nu: 12, nv: 9 }); for (const [u, w] of [[0, 1], [1.3, .2], [2.6, -.1], [3.9, .3], [5.2, 0]]) k.bola(.032, .032, .032, Math.sin(u) * .088 * Math.cos(w), Math.sin(w) * .095, Math.cos(u) * .088 * Math.cos(w), "#3d3a48", { nu: 6, nv: 5 }); }); g.add(b);
    return { obj: g, anda(dt, t, uso){ const k = CHUTOU.k, v = clamp((k - .62) / .34, 0, 1), c = clamp((k - .96) / .3, 0, 1), r = suave(1.3, 2.25, k); if (!uso){ b.position.set(.5, .11, .3); return; } const x0 = (CHUTOU.x - mv.x) * Math.cos(mv.ry) - (CHUTOU.z - mv.z) * Math.sin(mv.ry) + .09, z0 = (CHUTOU.x - mv.x) * Math.sin(mv.ry) + (CHUTOU.z - mv.z) * Math.cos(mv.ry) - .36; b.position.set(x0 * (1 - .8 * v * (1 - r)), .11 + .6 * v * (1 - c * c), z0 - (z0 - .04) * v * (1 - r)); b.rotation.x = -9 * v + 9 * r; } }; },
  gangorra(mv, q){ const g = new Group(), me = q.malha(k => { k.caixa(2.4, .05, .2, 0, 0, 0, q.coral, { r: .02 }); for (const s of [-1, 1]){ k.caixa(.34, .035, .26, s * .98, .04, 0, claro(q.coral, .3), { r: .014 }); for (const l of [-1, 1]) k.capsula([s * .7, .04, l * .08], [s * .7, .26, l * .08], .013, .013, q.most, { nu: 6 }); k.capsula([s * .7, .26, -.1], [s * .7, .26, .1], .015, .015, q.most, { nu: 6 }); } }); me.position.y = .47; g.add(me); return { obj: g, anda(dt, t, uso, k, ang){ me.rotation.z = ang || .12; } }; },
  telao(mv){ const [x, y, z, w, h] = CAT.telao.tela, me = new Mesh(new PlaneGeometry(w, h), new ShaderMaterial({ uniforms: { t: { value: 4 }, lig: { value: 0 }, g: { value: 3 } }, vertexShader: FILME.vs, fragmentShader: FILME.fs })), g = new Group(); me.position.set(x, y, z); g.add(me); return { obj: g, vel: 2.5, anda(dt, t, uso, k){ const u = me.material.uniforms, f = this.vida && passando(this.vida); u.lig.value = k; if (f) u.g.value = f.k; if (uso) u.t.value += dt; } }; },
  _tela(mv, q){ const [x, y, z, w, h] = CAT[mv.t].tela, me = new Mesh(new PlaneGeometry(w, h), new ShaderMaterial({ uniforms: { t: { value: mv.n * 3 }, lig: { value: 0 } }, vertexShader: TELA.vs, fragmentShader: TELA.fs })), g = new Group(); me.position.set(x, y, z); g.add(me); return { obj: g, vel: 9, anda(dt, t, uso, k){ const u = me.material.uniforms; u.lig.value = k; if (uso) u.t.value += dt; } }; },
  lareira(mv, q){ const g = new Group(), fs = [[-.14, .3, "#ff8a3c"], [.02, .42, "#ffab3f"], [.16, .28, "#ff8a3c"], [-.05, .26, "#ffe07a"], [.08, .22, "#ffe07a"]].map(([x, h, c], i) => { const me = q.malha(k => k.torno([[0, 0, 0, -1], [.075, .1, 1, 0], [.05, .5, .8, .4], [0, 1, .3, .9]], 0, 0, 0, c, { n: 9, ao: 0 }), FOGO); me.castShadow = me.receiveShadow = false; me.position.set(x, .16, i > 2 ? .06 : .0); me.userData.h = h; g.add(me); return me; }); return { obj: g, vel: 3, anda(dt, t, uso, k){ g.visible = k > .03; fs.forEach((f, i) => f.scale.set(k * (.9 + .12 * Math.sin(t * 9 + i * 2)), k * f.userData.h * (1 + .16 * Math.sin(t * 11 + i * 1.7) + .1 * Math.sin(t * 17 + i)), k)); } }; },
  aquario(mv, q){ const g = new Group(), ps = [["#f08a3c", .95, 0, .3], ["#ffcf5c", .85, 2, .24], ["#ef7fa0", 1.03, 4, .27]].map(([c, y, f, r]) => { const me = q.malha(k => { k.bola(.05, .032, .02, 0, 0, 0, c, { nu: 8, nv: 5, ao: 0 }); k.poe([-.04, 0, 0, -.085, .03, 0, -.085, -.03, 0], [0, 0, 1, 0, 0, 1, 0, 0, 1], [0, 1, 2], c, { ao: 0 }); k.poe([-.04, 0, 0, -.085, .03, 0, -.085, -.03, 0], [0, 0, -1, 0, 0, -1, 0, 0, -1], [0, 1, 2], c, { ao: 0 }); }); me.castShadow = false; g.add(me); return { me, y, f, r }; }), ag = new Mesh(new PlaneGeometry(.9, .46), AGUA); ag.position.set(0, .93, .182); ag.renderOrder = 3; g.add(ag); return { obj: g, sempre: 1, anda(dt, t){ for (const { me, y, f, r } of ps){ const a = t * .5 + f; me.position.set(Math.sin(a) * r, y + Math.sin(t * .9 + f) * .03, Math.cos(a) * .07); me.rotation.y = Math.cos(a) > 0 ? 0 : Math.PI; } } }; },
  banheira(mv, q){ const g = new Group(), ag = new Mesh(q.disco, AGUA), es = q.malha(k => { for (let i = 0; i < 15; i++){ const a = i * 2.4, r = .1 + (i % 5) * .13; k.bola(.12, .06 + (i % 3) * .02, .1, Math.sin(a) * r * 1.0, 0, Math.cos(a) * r * .46, "#ffffff", { nu: 9, nv: 5, ao: 0 }); } }); ag.scale.set(.72, .345, 1); ag.rotation.x = -Math.PI / 2; es.castShadow = false; g.add(ag, es); return { obj: g, vel: 1.4, anda(dt, t, uso, k){ g.visible = k > .02; ag.position.y = .2 + .32 * k; es.position.y = .2 + .33 * k; es.scale.setScalar(clamp(k * 1.3, .01, 1)); } }; },
  piscinao(mv, q){ const g = new Group(), ag = new Mesh(TAMPO, AGUA); ag.rotation.x = -Math.PI / 2; ag.position.y = .38; ag.renderOrder = 3; g.add(ag); return { obj: g, sempre: 1, anda(dt, t){ ag.position.y = .38 + Math.sin(t * 1.3) * .006; } }; },
  lago(mv, q){ const g = new Group(), ag = new Mesh(q.disco, AGUA), ps = [["#f08a3c", .5, 0], ["#f4f0ea", .72, 2.4], ["#e0603c", .34, 4.3]].map(([c, r, f]) => { const me = q.malha(k => { k.bola(.085, .02, .032, 0, 0, 0, c, { nu: 8, nv: 5, ao: 0 }); k.bola(.035, .008, .035, -.1, 0, 0, c, { nu: 6, nv: 4, ao: 0 }); }); me.castShadow = false; g.add(me); return { me, r, f }; }); ag.scale.set(1.14, 1.14, 1); ag.rotation.x = -Math.PI / 2; ag.position.y = .1; ag.renderOrder = 3; g.add(ag); return { obj: g, sempre: 1, anda(dt, t){ for (const { me, r, f } of ps){ const a = t * .32 * (f > 2 && f < 3 ? -1 : 1) + f; me.position.set(Math.sin(a) * r, .088, Math.cos(a) * r); me.rotation.y = a + (f > 2 && f < 3 ? Math.PI : 0); } } }; },
  piscininha(mv, q){ const g = new Group(), ag = new Mesh(q.disco, AGUA); ag.scale.set(.82, .82, 1); ag.rotation.x = -Math.PI / 2; ag.position.y = .2; g.add(ag); return { obj: g, anda(){} }; },
  fonte(mv, q){ const g = new Group(), gs = Array.from({ length: 14 }, (_, i) => { const me = new Mesh(q.gota, AGUA); g.add(me); return { me, a: i * 2.4, f: i / 14 }; }); return { obj: g, sempre: 1, anda(dt, t){ for (const { me, a, f } of gs){ const k = (t * .75 + f) % 1, r = k * .36; me.position.set(Math.sin(a) * r, 1.2 + k * .5 - k * k * 1.25, Math.cos(a) * r); } } }; }
};
SOLTAS.tv = SOLTAS.tv2 = SOLTAS._tela;

// ---- férias
SOLTAS.castelo = (mv, q) => { const g = new Group(), me = q.malha(k => comPaleta(paleta(mv), () => D._castelo(k))); g.add(me); return { obj: g, vel: .16, anda(dt, t, uso, k){ me.visible = k > .03; me.scale.set(1, Math.max(.02, k), 1); me.position.y = .05; } }; };
SOLTAS.ondas = (mv, q) => { // cristas que vêm do fundo, crescem e quebram na areia
  const g = new Group(), L = Array.from({ length: 4 }, (_, i) => { const me = q.malha(k => { k.superficie((u, v) => { const s = Math.min(1, Math.min(u, 1 - u) * 8), a = v * Math.PI; return [(u - .5) * 18.2, Math.sin(a) * .1 * s, -Math.cos(a) * .24 + .1 * Math.sin(u * 13 + i * 2)]; }, 40, 5, "#a5e4e8", { meio: [0, -3, 0], ao: 0 }); k.superficie((u, v) => { const s = Math.min(1, Math.min(u, 1 - u) * 8), a = .35 + v * .9; return [(u - .5) * 18, Math.sin(a) * .115 * s + .004, -Math.cos(a) * .25 + .1 * Math.sin(u * 13 + i * 2)]; }, 40, 2, "#fdfefb", { meio: [0, -3, 0], ao: 0 }); }); me.castShadow = false; me.position.x = 6.4 - mv.x; g.add(me); return me; });
  return { obj: g, sempre: 1, anda(dt, t){ L.forEach((me, i) => { const k = (t * .085 + i / 4) % 1; me.position.z = 1.45 - k * 2.75; me.position.y = .008; me.scale.y = Math.max(.02, Math.sin(Math.min(1, k * 1.08) * Math.PI) * (.5 + k)); }); } };
};
SOLTAS.boia = (mv, q) => { const g = new Group(); return { obj: g, sempre: 1, anda(){} }; };
SOLTAS.fogueira = (mv, q) => { const s = SOLTAS.lareira(mv, q), g = new Group(); s.obj.scale.set(1.55, 1.75, 1.55); s.obj.position.y = -.12; g.add(s.obj); return { obj: g, vel: 3, anda: s.anda }; };
SOLTAS.ofuro = (mv, q) => { const g = new Group(), ag = new Mesh(q.disco, AGUA); ag.scale.set(.89, .89, 1); ag.rotation.x = -Math.PI / 2; ag.position.y = .56; g.add(ag); return { obj: g, anda(){} }; };
SOLTAS.rodagigante = (mv, q) => { // o aro gira inteiro; as gôndolas só andam em volta, sempre de pé. A volta vem do relógio do jogo (ferias.js)
  const g = new Group(), pal = paleta(mv), aro = q.malha(k => comPaleta(pal, () => D._aro(k))), cs = ["#ef7f6d", "#f2b441", "#5fc4b5", "#ef7f9d", "#5a8fd6", "#f2b441", "#7fb65a", "#ef7f6d"].map(c => { const me = q.malha(k => comPaleta(pal, () => D._gondola(k, c))); g.add(me); return me; }); aro.position.y = RODA.y; g.add(aro);
  return { obj: g, sempre: 1, anda(dt, t, uso, k, ang){ aro.rotation.z = -ang; cs.forEach((me, i) => { const a = i / RODA.n * TAU + Math.PI + ang; me.position.set(Math.sin(a) * RODA.r, RODA.y + Math.cos(a) * RODA.r, 0); }); } };
};

// o que vai pendurado: entra na malha das paredes, pra abaixar junto com elas. Chamar situa() antes
export function decoraParedes(m, na, andar = 0){
  for (const mv of P.moveis){ if (!CAT[mv.t].parede || andarDe(mv.z) !== andar || (na && na.has(mv.id))) continue; const par = paredeDe(mv.x, mv.z, mv.ry); if (!par) continue; m.marca = par.t.g + Math.round((mv.alt || 0) * 100) / 1000; m.sel = (mv.n + 1) / 4096; m.cola(forma(mv), mv.x, mv.alt || 0, mv.z, mv.ry); } m.sel = 0; m.marca = 0;
}

const vazia = () => { const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(9), 3)); return g; };
export class Moveis {
  constructor(){
    this.grupo = new Group(); this.lista = []; this.mat = material(); this.matPano = material({ dupla: true }); this.andares = NIVEL.map(() => new Group()); this.grupo.add(...this.andares); this.malhas = this.andares.map(g => { const k = new Mesh(vazia(), this.mat); k.castShadow = k.receiveShadow = true; k.frustumCulled = false; g.add(k); return k; }); this.vista(0);
    this.soltas = []; this.halos = []; this.guarda = new Map(); this.tex = halo(); this.mao = null; const m = new Molde(); m.bola(.022, .03, .022, 0, 0, 0, "#fff", { nu: 6, nv: 4 }); this.gota = m.geo(); const d = new Molde(); d.torno([[0, 0, 0, 1], [1, 0, 0, 1]], 0, 0, 0, "#fff", { n: 32, rx: Math.PI / 2 }); this.disco = d.geo();
  }
  vista(a){ poeAndar(this.andares, a); }
  de(z){ return this.andares[andarDe(z)]; }
  // lista = P.moveis. Quem está na mão fica de fora da malha grande
  refaz(lista, lampadas){
    this.lista = lista; situa(lista); const na = this.mao || SUMIDOS.size ? new Set([...(this.mao ? this.mao.ids : []), ...SUMIDOS]) : null, itens = lista.filter(mv => !CAT[mv.t].parede && !(na && na.has(mv.id))).map(mv => [mv, formaDe(mv), mv.n]);
    this.malhas.forEach((k, a) => { const L = itens.filter(q => andarDe(q[0].z) === a); k.geometry.dispose(); k.visible = L.length > 0; k.geometry = L.length ? junta(L) : vazia(); }); this.triangulos = itens.reduce((s, [, f]) => s + f.i.length / 3, 0);
    for (const s of this.soltas) this.larga(s); this.soltas = []; for (const mv of lista) if (!(na && na.has(mv.id))){ const s = this.solta(mv, mv.n); if (s){ s.obj.position.set(mv.x, mv.y, mv.z); s.obj.rotation.y = mv.ry; this.de(mv.z).add(s.obj); this.soltas.push(s); } }
    if (lampadas) this.claroes(lampadas);
  }
  // a parte que mexe de um móvel, pronta pra pendurar num grupo
  solta(mv, marca){
    const f = SOLTAS[mv.t]; if (!f) return null; const criadas = [], pal = paleta(mv), q = { menta: pal.menta, coral: pal.coral, vio: pal.vio, pano: this.matPano, disco: this.disco, gota: this.gota, malha: (fn, mat) => { const k = new Molde(); k.marca = marca; fn(k); const me = new Mesh(k.geo(), mat || this.mat); me.castShadow = me.receiveShadow = true; me.frustumCulled = false; criadas.push(me.geometry); return me; } };
    const s = f(mv, q); s.mv = mv; s.geos = criadas; s.k = this.guarda.get(mv.id) || 0; s.anda(0, 0, 0, s.k, 0); return s;
  }
  larga(s){ this.guarda.set(s.mv.id, s.k); s.obj.removeFromParent(); for (const g of s.geos) g.dispose(); }
  claroes(lampadas){ // clarão em volta das lâmpadas acesas
    for (const h of this.halos){ h.s.removeFromParent(); h.s.material.dispose(); } this.halos = []; const por = new Map(this.lista.map(m => [m.id, m]));
    for (const l of lampadas){ const mv = l.movel && por.get(l.movel); if (!l.halo || !mv) continue; const par = l.parede ? paredeDe(mv.x, mv.z, mv.ry) : null; for (const [x, y, z] of Array.isArray(l.halo[0]) ? l.halo : [l.halo]){ const s = new Sprite(new SpriteMaterial({ map: this.tex, color: new Color(l.cor), blending: AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 })), [wx, wz] = paraMundo(mv, x, z); s.position.set(wx, mv.y + y, wz); s.scale.setScalar(l.fora ? 1.5 : l.raio < 2 ? .8 : 1.15); s.visible = false; this.de(mv.z).add(s); this.halos.push({ s, l, g: par ? par.t.g : -1, tam: s.scale.x }); } }
  }
  // ---- a peça na mão (e o que estiver em cima dela)
  pega(ids){ this.poeNaMao(ids.map(id => this.lista.find(m => m.id === id)).filter(Boolean)); }
  poeNaMao(ms){
    this.vazia(); if (!ms.length) return; const b = ms[0], c = Math.cos(b.ry), s = Math.sin(b.ry), g = new Group(), rel = ms.map(m => { const dx = m.x - b.x, dz = m.z - b.z; return { t: m.t, o: m.o, x: dx * c - dz * s, y: m === b ? 0 : (m.alt || 0), z: dx * s + dz * c, ry: m.ry - b.ry }; });
    const me = new Mesh(junta(rel.map(r => [r, formaDe(r), MAO])), this.mat); me.castShadow = me.receiveShadow = true; me.frustumCulled = false; g.add(me); const soltas = []; ms.forEach((m, i) => { const q = this.solta(m, MAO); if (q){ q.obj.position.set(rel[i].x, rel[i].y, rel[i].z); q.obj.rotation.y = rel[i].ry; g.add(q.obj); soltas.push(q); } });
    this.mao = { ids: ms.map(m => m.id), g, me, soltas }; this.grupo.add(g); this.move(b);
  }
  move(b, ergue = 0){ if (!this.mao) return; const { g } = this.mao; g.position.set(b.x, b.y + ergue, b.z); g.rotation.y = b.ry; }
  vazia(){ if (!this.mao) return; this.mao.g.removeFromParent(); this.mao.me.geometry.dispose(); for (const s of this.mao.soltas) this.larga(s); this.mao = null; }
  // vida = quem usa o quê: vida.uso(id) devolve 0..1 e vida.angulo(id) o balanço
  atualiza(dt, t, luz, vida, cortes){
    for (const { s, l, g, tam } of this.halos){ const a = luz.lamps.find(a => a.id === l.id), k = a ? a.k : 0, f = g < 0 || !cortes ? 1 : suave(1.3, 2, cortes[g]), pisca = l.fogo ? .85 + .15 * Math.sin(t * 9) * Math.sin(t * 5.3) : 1; s.material.opacity = f * k * pisca * (.12 + .5 * luz.lamp); s.visible = k * f > .02; if (l.fogo) s.scale.setScalar(tam * (1.1 + .1 * Math.sin(t * 7))); }
    for (const s of this.soltas){ s.vida = vida; const uso = s.sempre ? 1 : vida ? vida.uso(s.mv.id) : 0; s.k = perseguir(s.k, uso, s.vel || 5, dt); s.anda(dt, t, uso, s.k, vida ? vida.angulo(s.mv.id) : 0); }
    if (this.mao) for (const s of this.mao.soltas) if (s.sempre) s.anda(dt, t, 1, 1, 0);
  }
}
