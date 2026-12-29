// Casinha 3D · a câmera: gira em volta da casa, aproxima e passeia. Mouse, toque, trackpad e teclado caem todos nos mesmos quatro números.
//  · um dedo ou botão esquerdo arrasta a casa; dois dedos aproximam, giram e inclinam; botão direito (ou Shift) gira
//  · rodinha aproxima; no trackpad, dois dedos pro lado giram
//  · no modo Construir o gesto pode ser da ferramenta: o.agarra devolve true e recebe leva/solta (o.cheia: tem móvel na mão, aí Shift é "pôr mais um" e não girar); se vier um segundo dedo, volta a ser câmera
import { PerspectiveCamera, Vector3 } from "./tres.js?v=26";
import { clamp, perseguir, difAng, TAU } from "./base.js?v=26";
import { lote, desloca } from "./planta.js?v=26";

const EL_MIN = .38, EL_MAX = 1.38, FOV = 26;
export class Camera {
  constructor(tela, o = {}){
    this.cam = new PerspectiveCamera(FOV, 1, 1, 160); this.tela = tela; this.o = o; this.x = this.gx = 6.4; this.z = this.gz = 5; this.y = .6; this.az = this.gaz = .62; this.el = this.gel = .74; this.d = this.gd = 34; this.seguir = null; this.margem = { l: 0, r: 0, t: 0, b: 0 }; this.mg = [0, 0]; this.w = this.h = 1; this.parada = 0;
    this.dedos = new Map(); this.arr = null; this.mexeu = 0; this.passeio = false; this.liga(); // passeio = dois dedos (ou o botão do meio) também levam a casa
  }
  tamanho(w, h){ this.w = w; this.h = h; this.cam.aspect = w / h; this._margens(); }
  // a parte livre da tela (sem painel em cima) é que manda no meio da imagem
  margens(m, ja){ this.margem = m; if (ja) this.mg = this._meio(); this._margens(); }
  _meio(){ const m = this.margem; return [(m.r - m.l) / 2, (m.b - m.t) / 2]; }
  _margens(){ this.cam.setViewOffset(this.w, this.h, this.mg[0], this.mg[1], this.w, this.h); this.cam.updateProjectionMatrix(); }
  // distância pra caber uma área do chão na parte livre
  distPara(x0, z0, x1, z1, az = this.gaz, el = this.gel){
    const W = Math.max(this.w - this.margem.l - this.margem.r, 80), H = Math.max(this.h - this.margem.t - this.margem.b, 80), c = Math.cos(az), s = Math.sin(az), t = Math.tan(FOV * Math.PI / 360); let hw = 0, hh = 0; const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    for (const [a, b] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]){ const dx = a - cx, dz = b - cz; hw = Math.max(hw, Math.abs(dx * c - dz * s)); hh = Math.max(hh, Math.abs(dx * s + dz * c) * Math.sin(el) + 1.0); }
    return Math.max(hw / (t * W / this.h), hh / (t * H / this.h)) * 1.06;
  }
  enquadra(r, ja){ this.gx = (r[0] + r[2]) / 2; this.gz = (r[1] + r[3]) / 2; this.gd = clamp(this.distPara(...r), 7, 72); this.seguir = null; if (ja) this.jaVai(); }
  jaVai(){ this.x = this.gx; this.z = this.gz; this.az = this.gaz; this.el = this.gel; this.d = this.gd; }
  gira(a){ this.gaz += a; this.mexeu++; }
  inclina(a){ this.gel = clamp(this.gel + a, EL_MIN, EL_MAX); this.mexeu++; }
  zoom(f){ this.gd = clamp(this.gd * f, 6, 72); this.mexeu++; }
  arrasta(px, py){
    const e = 2 * this.d * Math.tan(FOV * Math.PI / 360) / this.h, dx = -px * e, dz = -py * e / Math.max(Math.sin(this.el), .35), c = Math.cos(this.az), s = Math.sin(this.az);
    const L = lote(); this.gx = clamp(this.gx + dx * c + dz * s, L.x0, L.x1); this.gz = clamp(this.gz - dx * s + dz * c, L.z0, L.z1); this.seguir = null; this.mexeu++;
  }
  // raio que sai do ponto da tela (px do CSS)
  raio(px, py, o = new Vector3(), d = new Vector3()){ o.setFromMatrixPosition(this.cam.matrixWorld); d.set(px / this.w * 2 - 1, 1 - py / this.h * 2, .5).unproject(this.cam).sub(o).normalize(); return { o, d }; }
  naTela(v){ const p = this._p || (this._p = new Vector3()); p.copy(v).project(this.cam); return [(p.x + 1) / 2 * this.w, (1 - p.y) / 2 * this.h, p.z]; }
  liga(){
    const el = this.tela, D = this.dedos, xy = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    el.addEventListener("contextmenu", e => e.preventDefault()); el.addEventListener("touchend", e => { if (e.cancelable) e.preventDefault(); }, { passive: false }); // sem o "clique fantasma" no menu que acabou de abrir embaixo do dedo
    el.addEventListener("pointerdown", e => {
      try { el.setPointerCapture(e.pointerId); } catch (x){} const [x, y] = xy(e); D.set(e.pointerId, { x, y, x0: x, y0: y, t: performance.now(), andou: 0, girar: e.pointerType === "mouse" && (e.button === 2 || e.button === 1 || (e.shiftKey && !(this.o.cheia && this.o.cheia()))), botao: e.button }); if (e.button === 1) e.preventDefault(); const d = D.get(e.pointerId); if (D.size > 1) for (const q of D.values()){ q.andou = 99; if (q.meu){ q.meu = 0; this.o.solta(q.x, q.y, { cancela: 1, tipo: e.pointerType }); } } this.dois = null; if (this.o.pega) this.o.pega(); if (D.size === 1 && !d.girar && this.o.agarra && this.o.agarra(x, y, { tipo: e.pointerType, botao: e.button })) d.meu = 1;
    });
    el.addEventListener("pointermove", e => {
      const [x, y] = xy(e), d = D.get(e.pointerId); if (!d){ if (e.pointerType === "mouse" && this.o.paira) this.o.paira(x, y); return; } const dx = x - d.x, dy = y - d.y; d.x = x; d.y = y; if (d.meu){ this.o.leva(x, y, { tipo: e.pointerType, shift: e.shiftKey }); return; }
      if (this.o.presa && this.o.presa()) return; if (D.size === 1){
        d.andou = Math.max(d.andou, Math.hypot(x - d.x0, y - d.y0)); if (d.andou < (e.pointerType === "mouse" ? 4 : 9)) return;
        if (d.girar && !(this.passeio && d.botao === 1)){ this.gira(-dx * .006); this.inclina(dy * .005); } else this.arrasta(dx, dy);
      } else if (D.size === 2){
        const [a, b] = [...D.values()], vx = b.x - a.x, vy = b.y - a.y, dist = Math.hypot(vx, vy), ang = Math.atan2(vy, vx), my = (a.y + b.y) / 2, mx = (a.x + b.x) / 2, u = this.dois; this.dois = { dist, ang, my, mx };
        if (u && dist > 20){ this.zoom(u.dist / dist); this.gira(difAng(u.ang, ang)); if (this.passeio) this.arrasta(mx - u.mx, my - u.my); else this.inclina((my - u.my) * .004); }
      }
    });
    const solta = e => { const d = D.get(e.pointerId); if (!d) return; D.delete(e.pointerId); this.dois = null; if (d.meu){ this.o.solta(d.x, d.y, { cancela: e.type !== "pointerup", tipo: e.pointerType, shift: e.shiftKey }); return; } if (e.type === "pointerup" && d.andou < (e.pointerType === "mouse" ? 4 : 9) && performance.now() - d.t < 600 && this.o.toque) this.o.toque(d.x, d.y, { tipo: e.pointerType, botao: d.botao }); };
    el.addEventListener("pointerup", solta); el.addEventListener("pointercancel", solta); el.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && this.o.paira) this.o.paira(-1, -1); });
    el.addEventListener("wheel", e => {
      e.preventDefault(); const u = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 200 : 1, dx = e.deltaX * u, dy = e.deltaY * u; if (this.o.roda && this.o.roda(dx, dy)) return;
      if (Math.abs(dx) > Math.abs(dy) * 1.2 && !e.ctrlKey){ this.gira(dx * .0032); return; } this.zoom(Math.exp(clamp(dy, -240, 240) * (e.ctrlKey ? .009 : .0014)));
    }, { passive: false });
  }
  // o dedo ficou parado em cima de um móvel: o gesto passa pra ferramenta, se ele ainda não começou a passear
  tomaGesto(){ const d = this.dedos.size === 1 && this.dedos.values().next().value; if (!d || d.andou >= 9 || d.girar) return false; d.meu = 1; return true; }
  // devolve true se ainda está se mexendo
  atualiza(dt){
    if (this.seguir){ const p = this.seguir(); const d = p && desloca(p.z, p.y || 0); if (d){ this.gx = p.x; this.gz = p.z + d[0]; } }
    const M = this._meio(), G = this.mg; let andou = Math.abs(M[0] - G[0]) + Math.abs(M[1] - G[1]) > .3; if (andou){ G[0] = perseguir(G[0], M[0], 11, dt); G[1] = perseguir(G[1], M[1], 11, dt); this._margens(); }
    const v = 10, a = [this.x, this.z, this.az, this.el, this.d]; this.x = perseguir(this.x, this.gx, this.seguir ? 4 : v, dt); this.z = perseguir(this.z, this.gz, this.seguir ? 4 : v, dt); this.az = perseguir(this.az, this.gaz, 8, dt); this.el = perseguir(this.el, this.gel, 9, dt); this.d = perseguir(this.d, this.gd, 8, dt);
    if (Math.abs(this.az) > TAU * 2){ const k = Math.trunc(this.az / TAU) * TAU; this.az -= k; this.gaz -= k; }
    const c = this.cam, ce = Math.cos(this.el); c.position.set(this.x + Math.sin(this.az) * ce * this.d, this.y + Math.sin(this.el) * this.d, this.z + Math.cos(this.az) * ce * this.d); c.lookAt(this.x, this.y, this.z);
    const n = Math.max(this.d * .25, 1), f = this.d + 60; if (Math.abs(c.near - n) > n * .1){ c.near = n; c.far = f; c.updateProjectionMatrix(); } c.updateMatrixWorld();
    return andou || Math.abs(a[0] - this.x) + Math.abs(a[1] - this.z) + Math.abs(a[2] - this.az) * 5 + Math.abs(a[3] - this.el) * 5 + Math.abs(a[4] - this.d) > .002;
  }
}
