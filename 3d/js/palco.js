// Casinha 3D · o palquinho do criador: um desenho só dele, com um disco de madeira, a luz da manhã e as pessoas em cima.
//  · mostra(lista, qual) = quem está em cena · veste(id, ap) = trocou alguma coisa · amostra(cv, ap, foco) = fila de fotinhas pros botões, uma por quadro
import { WebGLRenderer, Scene, PerspectiveCamera, DirectionalLight, HemisphereLight, Mesh } from "./tres.js?v=14";
import { Molde } from "./formas.js?v=14";
import { material, U } from "./materiais.js?v=14";
import { Pessoa } from "./gente.js?v=14";
import { perseguir, TAU } from "./base.js?v=14";

const Y = 5, FOTO = 168; // longe do chão de verdade: nenhuma lâmpada da casa chega aqui
const FOCO = { corpo: [.8, 2.22, 1.05], rosto: [1.44, .74, .62], cara: [1.46, .58, .56], cima: [1.08, .98, .8], pernas: [.52, 1.2, .8], pes: [.2, .66, .6] }; // altura que olha, quanto cabe de alto e de largo (adulto)
export class Palco {
  constructor(cv, leve){
    this.cv = cv; const r = this.r = new WebGLRenderer({ canvas: cv, antialias: true, alpha: true, stencil: false }); r.setClearColor(0, 0); r.autoClear = false; r.setPixelRatio(Math.min(devicePixelRatio || 1, leve ? 1.25 : 2)); this.cena = new Scene(); const sol = new DirectionalLight("#fff2dc", 2.2); sol.position.set(2.2, 9.4, 4.2); sol.target.position.set(0, Y + .8, 0); this.cena.add(sol, sol.target, new HemisphereLight("#e8f2f8", "#cbb9ad", 2));
    const m = new Molde(); m.torno([[0, -.1, 0, -1], [.6, -.1, 0, -1], [.63, -.07, 1, 0], [.63, -.02, 1, 0], [.6, 0, .3, .9], [0, 0, 0, 1]], 0, 0, 0, "#e3bd8d", { n: 44, ao: .1 }); m.torno([[.632, -.062, 1, 0], [.636, -.03, 1, 0]], 0, 0, 0, "#c98f5c", { n: 44, ao: 0 }); m.torno([[.5, .0015, 0, 1], [.515, .002, 0, 1]], 0, 0, 0, "#c99a68", { n: 44, ao: 0 }); this.disco = new Mesh(m.geo(), material()); this.disco.position.y = Y; this.cena.add(this.disco);
    this.cam = new PerspectiveCamera(20, 1, .5, 40); this.corpos = new Map(); this.L = []; this.fila = []; this.giro = this.gira = .3; this.foco = "corpo"; this.v = null; this.x = 0; this.vivo = true; this.gesto = null; this.gt = 0; this.ant = 0;
    let de = null; const p = e => [e.clientX]; cv.addEventListener("pointerdown", e => { de = p(e); try { cv.setPointerCapture(e.pointerId); } catch (x){} }); cv.addEventListener("pointermove", e => { if (!de) return; const q = p(e); this.gira += (q[0] - de[0]) * .012; de = q; }); for (const t of ["pointerup", "pointercancel"]) cv.addEventListener(t, () => { de = null; });
    const f = t => { if (!this.vivo) return; requestAnimationFrame(f); if (document.hidden) return; const ms = t - this.ant; if (ms < 15) return; this.ant = t; this.quadro(Math.min(ms / 1000, .1)); }; requestAnimationFrame(f);
  }
  mostra(L, id, todos){ // L = [[id, ap]]
    const fica = new Set(L.map(x => x[0])); for (const [k, b] of this.corpos) if (!fica.has(k)){ this.cena.remove(b.grupo); this.corpos.delete(k); } this.L = L.map(x => x[0]); this.id = id; this.todos = todos; for (const [k, ap] of L) if (k === id || todos) this.veste(k, ap);
  }
  veste(id, ap){ const t = JSON.stringify(ap); let b = this.corpos.get(id); if (!b){ b = new Pessoa({ id, ap }); b.sombra.visible = true; b.sombra.scale.set(.62, .5, 1); this.corpos.set(id, b); this.cena.add(b.grupo); b.feito = t; b.novo = 1; } else if (b.feito !== t){ b.monta(ap); b.feito = t; } b.ap = ap; }
  faz(g, seg = 1.5){ this.gesto = g; this.gt = seg; }
  olha(f){ this.foco = f; if (f !== "corpo") this.gira = Math.round(this.gira / TAU) * TAU + .3; }
  amostra(cv, ap, foco){ this.fila = this.fila.filter(q => q[0] !== cv); this.fila.push([cv, ap, foco]); }
  mira(cam, ap, foco, asp, x = 0, larg = 0){
    const be = ap.idade === "bebe", cr = be || ap.idade === "crianca", k = be ? .44 : cr ? .68 : ap.alt || 1, [y0, alto0, largo0] = FOCO[foco], cab = foco === "rosto" || foco === "cara", y = (cab ? be ? .5 : cr ? .94 : 1.46 * k : y0 * k) + (foco === "corpo" ? .04 : 0), alto = (cab ? alto0 : alto0 * k) , largo = Math.max(largo0 * (cab ? 1 : k), larg), d = Math.max(alto, largo / asp) / 2 / Math.tan(cam.fov * Math.PI / 360) + .3; return [x, y, d];
  }
  aponta(cam, [x, y, d], asp){ cam.aspect = asp; cam.updateProjectionMatrix(); cam.position.set(x, Y + y + d * .1, d); cam.lookAt(x, Y + y, 0); cam.updateMatrixWorld(); }
  desenha(){ const l = U.uLamp.value, s = U.uSelF.value; U.uLamp.value = 0; U.uSelF.value = 0; this.r.render(this.cena, this.cam); U.uLamp.value = l; U.uSelF.value = s; }
  quadro(dt){
    const cv = this.cv, w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; const r = this.r; if (w !== this.w || h !== this.h){ this.w = w; this.h = h; r.setSize(w, h, false); } const t0 = performance.now(); let n = 0; while (this.fila.length && n < 3 && performance.now() - t0 < 9){ const q = this.fila.shift(); if (!q[0].isConnected) continue; this.tira(q); n++; }
    this.giro = perseguir(this.giro, this.gira, 12, dt); if (this.gt > 0 && (this.gt -= dt) <= 0) this.gesto = null; const N = this.L.length, passo = .78; this.L.forEach((id, i) => { const b = this.corpos.get(id); if (!b) return; const eu = id === this.id, vis = this.todos || eu; b.grupo.visible = vis; if (!vis) return; const x = this.todos ? (i - (N - 1) / 2) * passo : 0; b.atualiza(b.novo ? 1 : dt, { pose: "pe", x, y: Y, z: 0, chaoY: Y, ry: this.todos ? .1 - x * .12 + this.giro - .3 : this.giro, vel: 0, humor: .8, curva: b.ap.idoso ? .6 : 0, gesto: eu ? this.gesto : null, fala: 0, sem: 1, E: b.E }); b.novo = 0; });
    const ap = this.corpos.has(this.id) ? this.corpos.get(this.id).ap : { idade: "adulto" }, asp = w / h, alvo = this.todos ? this.mira(this.cam, { idade: "adulto" }, "corpo", asp, 0, N * passo + .35) : this.mira(this.cam, ap, this.foco, asp); this.v = this.v ? this.v.map((a, i) => perseguir(a, alvo[i], 8, dt)) : alvo; this.disco.scale.set(this.todos ? Math.max(1, N * .68) : 1, 1, 1); this.aponta(this.cam, this.v, asp); r.setScissorTest(false); r.setViewport(0, 0, w, h); r.clear(); this.desenha();
  }
  tira([cv, ap, foco]){ // a fotinha usa um canto da própria tela, antes do quadro aparecer
    const px = this.r.getPixelRatio(), k = Math.min(FOTO, Math.floor(this.w * px), Math.floor(this.h * px)), b = this.modelo || (this.modelo = new Pessoa({ id: "amostra", ap })); b.monta(ap); b.sombra.visible = false; const vis = this.cena.children.map(c => [c, c.visible]); for (const c of this.cena.children) c.visible = !!c.isLight; this.cena.add(b.grupo); b.grupo.visible = true; b.pose({ pose: "pe", x: 0, y: Y, z: 0, ry: .34, vel: 0, humor: .8 }); b.grupo.updateMatrixWorld(true);
    this.aponta(this.cam, this.mira(this.cam, ap, foco, 1), 1); const r = this.r; r.setViewport(0, 0, k / px, k / px); r.setScissor(0, 0, k / px, k / px); r.setScissorTest(true); r.clear(); this.desenha(); if (cv.width !== k){ cv.width = cv.height = k; } const c = cv.getContext("2d"); c.clearRect(0, 0, k, k); try { c.drawImage(r.domElement, 0, r.domElement.height - k, k, k, 0, 0, k, k); } catch (e){} this.cena.remove(b.grupo); for (const [c, v] of vis) c.visible = v;
  }
  fecha(){ this.vivo = false; for (const b of [...this.corpos.values(), this.modelo]) if (b){ b.malha.geometry.dispose(); b.malha.skeleton.dispose(); } this.r.dispose(); this.r.forceContextLoss(); }
}
