// Casinha 3D · o céu desenhado: chuva, neve caindo, respingo no chão, relâmpago, folha e pétala no vento e o boneco de neve. As regras são de clima.js; a cor do dia, de luz.js.
// Chuva e neve são um desenho só cada: quem mexe cada gota é a placa de vídeo. Só cai onde não é dentro de casa, porque a casa aqui não tem telhado.
import { Mesh, InstancedBufferGeometry, InstancedBufferAttribute, BufferAttribute, ShaderMaterial, DataTexture, RedFormat, UnsignedByteType, LinearFilter, Color, Vector3 } from "./tres.js?v=26";
import { LOTE, P, lugar, chao, lote, VISTA, UP, ALTURA, PORAO } from "./planta.js?v=26";
import { U, material } from "./materiais.js?v=26";
import { Molde } from "./formas.js?v=26";
import { usoDe } from "./catalogo.js?v=26";
import { sorteio, perseguir, clamp } from "./base.js?v=26";
import { agora, estacao, diaDe } from "./clima.js?v=26";

const ALTO = 5.6, MAIS = 900, QUANTAS = { leve: 300, media: 560, alta: 900 }, DW = 80, DH = 64;
const placa = () => { const g = new InstancedBufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
const COMUM = "attribute vec4 gota; attribute float solo; uniform float uT, uFlo; uniform vec3 uDesl; varying vec2 vP; varying float vA;";
const CAI = `${COMUM} void main(){ float h = ${ALTO.toFixed(1)}, vel = mix(9.5, .62, uFlo) * (.8 + .4 * gota.w), y = h * fract(gota.z - uT * vel / h);
  vec3 p = vec3(gota.x, solo + y, gota.y) + uDesl; p.x += mix(.09 * y, sin(uT * .9 + gota.z * 40.) * .22 + .06 * y, uFlo); p.z += uFlo * cos(uT * .7 + gota.w * 40.) * .2;
  vec3 olho = cameraPosition - p; vec3 lado = normalize(vec3(olho.z, 0., -olho.x)); float t = .03 + .028 * gota.w;
  p += lado * position.x * mix(.013, t, uFlo) + mix(vec3(.09, 1., 0.) * .34, vec3(0., t, 0.), uFlo) * position.y; vP = vec2(position.x * 2., position.y * 2. - 1.); vA = mix(1., smoothstep(0., .12, y) * (1. - smoothstep(h - .8, h, y)), uFlo); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
const PINGO = `${COMUM} void main(){ float h = ${ALTO.toFixed(1)}, vel = 9.5 * (.8 + .4 * gota.w), k = (1. - fract(gota.z - uT * vel / h)) / .42; float r = .03 + .15 * k; vec3 p = vec3(gota.x + position.x * r * 2., solo + .012, gota.y + (position.y * 2. - 1.) * r) + uDesl; vP = vec2(position.x * 2., position.y * 2. - 1.); vA = k < 1. ? 1. - k : 0.; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
const FRAG = `uniform vec3 uCor; uniform float uOp, uFlo; varying vec2 vP; varying float vA; void main(){ float d = length(vP), a = uFlo > .5 ? 1. - smoothstep(.55, 1., d) : .35 + .65 * (.5 - .5 * vP.y); gl_FragColor = vec4(uCor, a * vA * uOp); if (gl_FragColor.a < .01) discard; }`;
const ANEL = `uniform vec3 uCor; uniform float uOp; varying vec2 vP; varying float vA; void main(){ float d = length(vP), a = smoothstep(.62, .8, d) * (1. - smoothstep(.86, 1., d)); gl_FragColor = vec4(uCor, a * vA * uOp); if (gl_FragColor.a < .01) discard; }`;
// o que cada estação faz com a grama e com a folha: [cor sobre a claridade, quanto]
const TINTA = { verao: [[1, 1, 1, 0], [1, 1, 1, 0]], outono: [[1.75, 1.3, .5, .36], [2.5, 1.15, .32, .8]], inverno: [[1.35, 1.25, .85, .42], [1.3, 1.15, .95, .42]], primavera: [[.85, 1.55, .5, .3], [1.05, 1.5, .7, .25]] };
const calmo = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

function boneco(m){
  const N = "#f4f8ff"; m.bola(.3, .27, .3, 0, .22, 0, N, { nu: 18, nv: 12 }); m.bola(.215, .2, .215, 0, .62, 0, N, { nu: 16, nv: 11 }); m.bola(.155, .15, .155, 0, .92, 0, N, { nu: 16, nv: 11 });
  for (const s of [-1, 1]){ m.bola(.017, .02, .012, s * .055, .955, .146, "#3b3450", { nu: 7, nv: 5 }); m.capsula([s * .19, .68, .02], [s * .44, .84, .06], .013, .009, "#7a5238", { nu: 5 }); m.capsula([s * .37, .79, .05], [s * .4, .9, .05], .008, .005, "#7a5238", { nu: 4 }); }
  m.capsula([0, .915, .14], [.012, .9, .27], .02, .005, "#f6923f", { nu: 7 }); for (let i = 0; i < 5; i++) m.bola(.009, .009, .007, (i - 2) * .027, .868 + Math.abs(i - 2) * .008, .147, "#3b3450", { nu: 5, nv: 4 }); for (const y of [.55, .64, .73]) m.bola(.019, .019, .012, 0, y, .2 + (y === .64 ? .012 : y > .7 ? -.022 : 0), "#3b3450", { nu: 7, nv: 5 });
  m.torno([[.1, -.028, .6, -.6], [.14, 0, 1, 0], [.1, .028, .6, .6]], 0, .795, 0, "#ef5f6a", { n: 18 }); m.caixa(.06, .2, .03, .09, .58, .15, "#ef5f6a", { r: .012, rz: -.16 }); m.cilindro(.13, .13, .018, 0, 1.03, -.01, "#3b4a7a", { n: 18, r: .006 }); m.cilindro(.088, .092, .12, 0, 1.045, -.01, "#3b4a7a", { n: 18, r: .01 }); m.cilindro(.094, .094, .026, 0, 1.05, -.01, "#f2b441", { n: 18, r: .004 });
}

export class Ceu {
  constructor(cena, chao){ // chao = onde fica o que está no quintal (desce junto quando se olha o andar de cima)
    this.cena = cena; this.quintal = chao || cena; this.desl = { value: new Vector3() }; this.t = 0; this.v = -1; this.raio = 0; this.prox = 5; this.troa = 0; this.k = { f: 0, n: 0, neve: 0, molhado: 0 }; this.gotas = new InstancedBufferAttribute(new Float32Array(MAIS * 4), 4); this.solo = new InstancedBufferAttribute(new Float32Array(MAIS), 1);
    const faz = (vert, frag, flo, op) => { const g = placa(); g.setAttribute("gota", this.gotas); g.setAttribute("solo", this.solo); const u = { uDesl: this.desl, uT: { value: 0 }, uFlo: { value: flo }, uCor: { value: new Color() }, uOp: { value: op } }, m = new Mesh(g, new ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: u, transparent: true, depthWrite: false, side: 2 })); m.frustumCulled = false; m.visible = false; m.renderOrder = 4; m.raycast = () => {}; cena.add(m); return m; };
    this.chuva = faz(CAI, FRAG, 0, .62); this.pingos = faz(PINGO, ANEL, 0, .55); this.neve = faz(CAI, FRAG, 1, .95); this.pingos.renderOrder = 1;
    this.dados = new Uint8Array(DW * DH); this.tex = new DataTexture(this.dados, DW, DH, RedFormat, UnsignedByteType); this.tex.magFilter = this.tex.minFilter = LinearFilter; this.tex.needsUpdate = true; U.uDentro.value = this.tex;
  }
  // a casa mudou: de novo, onde é fora e onde é dentro
  espalha(){
    this.v = P.versao; this.P = P.h; this.a = VISTA.a; this.desl.value.set(0, -ALTURA[VISTA.a], VISTA.a * UP); const W = LOTE.x1 - LOTE.x0, H = LOTE.z1 - LOTE.z0, r = sorteio(77), g = this.gotas.array; for (let j = 0, k = 0; j < DH; j++) for (let i = 0; i < DW; i++, k++) this.dados[k] = lugar(LOTE.x0 + (i + .5) / DW * W, lote().z0 + (j + .5) / DH * H) >= 0 || VISTA.a === PORAO ? 255 : 0; this.tex.needsUpdate = true;
    for (let i = 0, n = 0; i < MAIS && n < 30000; n++){ const x = LOTE.x0 + r() * W, z = LOTE.z0 + r() * H; if ([[0, 0], [.16, 0], [-.16, 0], [0, .16], [0, -.16]].some(([a, b]) => lugar(x + a, z + b) >= 0)) continue; g[i * 4] = x; g[i * 4 + 1] = z; g[i * 4 + 2] = r(); g[i * 4 + 3] = r(); this.solo.array[i] = chao(x, z); i++; } this.gotas.needsUpdate = this.solo.needsUpdate = true;
  }
  // devolve o que a luz precisa saber. limpo = no modo Construir o céu fica aberto, só a estação aparece
  atualiza(dt, v, luz, nivel, ef, limpo){
    if (this.v !== P.versao || this.P !== P.h || this.a !== VISTA.a) this.espalha(); const c = limpo ? { k: "sol", f: 0, n: 0, neve: 0, molhado: 0 } : agora(v), K = this.k, E = TINTA[estacao(diaDe(v.e.min))]; this.agora = c; for (const n in K) K[n] = !this.viu || limpo !== this.limpo ? c[n] : perseguir(K[n], c[n], 1.6, dt || 0); this.viu = 1; this.limpo = limpo; this.t += Math.min(dt, .06);
    const nv = c.k === "neve", q = Math.round(QUANTAS[nivel] * clamp(K.f * (c.k === "temporal" ? 1 : .72), 0, 1)), claro = clamp((luz.ceu.intensity * luz.ceu.color.g - .25) / 1.2, .32, 1);
    for (const [m, on, r, g, b] of [[this.chuva, !nv, .78, .88, 1], [this.pingos, !nv, .86, .94, 1], [this.neve, nv, 1, 1, 1]]){ m.visible = on && q > 0 && VISTA.a !== PORAO; if (!m.visible) continue; m.geometry.instanceCount = q; const u = m.material.uniforms; u.uT.value = this.t; u.uCor.value.setRGB(r * claro, g * claro, b * claro); }
    if (c.k === "temporal" && c.f > .5 && dt){ if ((this.prox -= dt) < 0){ this.prox = 7 + Math.random() * 11; this.raio = calmo ? 0 : 1; this.troa = .35 + Math.random() * 1.6; } } this.raio = this.raio > .01 ? this.raio * Math.exp(-5 * dt) : 0;
    luz.tempo = { n: K.n, raio: this.raio, neve: K.neve, molhado: K.molhado, g: E[0], f: E[1] };
    const b = v.e.bon, kb = b && !limpo && !v.e.onde ? b.x + "," + b.z : ""; let mudou = false; if (kb !== (this.kb || "")){ this.kb = kb; mudou = true; if (kb && !this.bon){ const m = new Molde(); m.marca = -1; boneco(m); this.bon = new Mesh(m.geo(), material()); this.bon.castShadow = this.bon.receiveShadow = true; this.quintal.add(this.bon); } if (this.bon){ this.bon.visible = !!kb; if (kb) this.bon.position.set(b.x, chao(b.x, b.z), b.z); } }
    if (this.bon && this.bon.visible){ const s = clamp(.35 + K.neve * .8, .35, 1); this.bon.scale.set(1.15 - s * .15, s, 1.15 - s * .15); }
    if (dt && ef && !limpo){ // folha caindo no outono, pétala na primavera, e bola de neve voando
      const e = estacao(diaDe(v.e.min)), r = Math.random; if ((e === "outono" || e === "primavera") && !c.f) ef.aCada("vento", e === "outono" ? .9 : 1.5, dt, () => { const A = v.moveis.filter(m => usoDe(m) === "arvore" && lugar(m.x, m.z) < 0); if (!A.length) return; const a = A[Math.floor(r() * A.length)]; ef.solta(e === "outono" ? "folhaseca" : "petala", a.x + (r() - .5) * 1.5, 1.7 + r() * .8, a.z + (r() - .5) * 1.5, { vx: .2 + r() * .25, vy: -.4, vz: (r() - .5) * .2, s0: .1, s1: .085, op: .95, dur: 4.2 }); });
      for (const p of v.gente) if (p.gesto === "arremessa" && p.faz && p.faz.neve){ const o = v.de.get(p.faz.neve); if (o) ef.aCada("bola" + p.id, 1.75, dt, () => { const T = .55, h = p.idade === "crianca" ? .8 : 1.35; ef.solta("espuma", p.x, h, p.z, { vx: (o.x - p.x) / T, vz: (o.z - p.z) / T, vy: 1.3, g: 5.2, s0: .15, s1: .13, op: 1, dur: T }); for (let i = 0; i < 5; i++) ef.solta("espuma", o.x + (r() - .5) * .2, .9 + r() * .3, o.z + (r() - .5) * .2, { vx: (r() - .5) * .8, vy: .5 + r() * .5, vz: (r() - .5) * .8, g: 3, s0: .001, s1: .12, op: .9, dur: .9 }); }); }
    }
    return mudou;
  }
}
