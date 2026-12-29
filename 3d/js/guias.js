// Casinha 3D · as guias do modo Construir: o papel quadriculado no chão, a moldura da peça escolhida, a parede de mentirinha enquanto a pessoa
// arrasta e o vermelho do que vai cair. Tudo leve, sem luz nem sombra, e só existe enquanto a obra está aberta.
import { Group, Mesh, MeshBasicMaterial, ShaderMaterial, PlaneGeometry, BufferGeometry, BufferAttribute, DoubleSide } from "./tres.js?v=19";
import { Q, OX, OZ, NI, NJ1, UP, ESPESSURA, CHAO_FORA } from "./planta.js?v=19";
import { TAU } from "./base.js?v=19";

const E = ESPESSURA / 2 + .012, vazia = () => { const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(9), 3)); return g; };
export const BOM = "#ff3d84", RUIM = "#e8322a", OBRA = "#8d74c4";
export class Guias {
  constructor(cena){
    this.grupo = new Group(); this.grupo.visible = false; cena.add(this.grupo); const mat = (cor, o) => new MeshBasicMaterial(Object.assign({ color: cor, transparent: true, depthWrite: false, side: DoubleSide }, o)), malha = (m, ordem) => { const k = new Mesh(vazia(), m); k.frustumCulled = false; k.visible = false; k.renderOrder = ordem; this.grupo.add(k); return k; };
    // linha fina a cada meio metro, mais forte a cada metro
    this.grade = new Mesh(new PlaneGeometry(NI * Q, NJ1 * Q), new ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: "varying vec2 v; void main(){ v = uv * vec2(" + (NI * Q).toFixed(1) + ", " + (NJ1 * Q).toFixed(1) + "); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: "varying vec2 v; float li(vec2 p){ vec2 g = abs(fract(p - .5) - .5) / fwidth(p); return 1. - min(min(g.x, g.y), 1.); } void main(){ float a = max(li(v * 2.) * .2, li(v) * .3); if (a < .01) discard; gl_FragColor = vec4(.16, .08, .3, a); }" })); this.grade.rotation.x = -Math.PI / 2; this.grade.position.set(OX + NI * Q / 2, .006, OZ + NJ1 * Q / 2); this.grade.visible = false; this.grade.renderOrder = 1; this.grupo.add(this.grade);
    this.anel = malha(mat(BOM, { opacity: .95 }), 4); this.muro = malha(mat("#ffffff", { opacity: .62, vertexColors: true, depthWrite: true }), 3); this.chao = malha(mat(BOM, { opacity: .3 }), 2);
  }
  vista(a){ this.grade.position.z = OZ + NJ1 * Q / 2 + (a ? UP : 0); }
  some(){ this.anel.visible = this.muro.visible = this.chao.visible = false; }
  troca(k, pos, idx, cor){ k.geometry.dispose(); const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); if (cor) g.setAttribute("color", new BufferAttribute(new Float32Array(cor), 3)); g.setIndex(idx); k.geometry = g; k.visible = true; }
  // moldura em volta de uma peça: w × d, no chão ou (em pé = true) na parede. Fica pronta em (0, 0); quem chama põe no lugar
  moldura(w, d, redonda, emPe){
    const N = redonda ? 48 : 28, f = .035, r = .07, pos = [], idx = [], pt = (k, g) => { if (redonda){ const a = k / N * TAU, R = w / 2 + .05 + g; return [Math.cos(a) * R, Math.sin(a) * R]; } const q = Math.floor(k / 7), a = (q + k % 7 / 6) * Math.PI / 2, cx = (q === 0 || q === 3 ? 1 : -1) * (w / 2 + .05 - r), cy = (q < 2 ? 1 : -1) * (d / 2 + .05 - r); return [cx + Math.cos(a) * (r + g), cy + Math.sin(a) * (r + g)]; };
    for (let k = 0; k < N; k++) for (const g of [0, f]){ const [x, y] = pt(k, g); emPe ? pos.push(x, y, 0) : pos.push(x, 0, y); } for (let k = 0; k < N; k++){ const a = k * 2, b = (k + 1) % N * 2; idx.push(a, a + 1, b + 1, a, b + 1, b); } this.troca(this.anel, pos, idx); return this.anel;
  }
  // paredes de mentirinha numa lista de pedacinhos [deitada, i, j], com a altura h
  muros(lista, cor, h = 1.05){
    if (!lista || !lista.length){ this.muro.visible = false; return; } const L = lista.map(([d, i, j]) => d ? [1, j, i] : [0, i, j]).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]), R = []; for (const [d, l, k] of L){ const u = R[R.length - 1]; if (u && u[0] === d && u[1] === l && u[3] >= k) u[3] = Math.max(u[3], k + 1); else R.push([d, l, k, k + 1]); }
    const pos = [], idx = [], c = []; for (const [d, l, a, b] of R){ const [x0, z0, x1, z1] = d ? [OX + a * Q - E, OZ + l * Q - E, OX + b * Q + E, OZ + l * Q + E] : [OX + l * Q - E, OZ + a * Q - E, OX + l * Q + E, OZ + b * Q + E]; caixa(pos, idx, c, x0, CHAO_FORA, z0, x1, h, z1); } this.troca(this.muro, pos, idx, c); this.muro.material.color.set(cor);
  }
  caixas(lista, cor){ const pos = [], idx = [], c = []; for (const q of lista) caixa(pos, idx, c, ...q); if (!pos.length){ this.muro.visible = false; return; } this.troca(this.muro, pos, idx, c); this.muro.material.color.set(cor); }
  // retângulo de quadradinhos no chão
  area(i0, j0, i1, j1, cor, y = .014){ const x0 = OX + i0 * Q, z0 = OZ + j0 * Q, x1 = OX + i1 * Q, z1 = OZ + j1 * Q; this.troca(this.chao, [x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z1], [0, 2, 1, 0, 3, 2]); this.chao.material.color.set(cor); }
}
function caixa(pos, idx, c, x0, y0, z0, x1, y1, z1){
  for (const [q, t] of [[[x0, y1, z0, x0, y1, z1, x1, y1, z1, x1, y1, z0], 1], [[x0, y0, z1, x1, y0, z1, x1, y1, z1, x0, y1, z1], .86], [[x1, y0, z0, x0, y0, z0, x0, y1, z0, x1, y1, z0], .86], [[x1, y0, z1, x1, y0, z0, x1, y1, z0, x1, y1, z1], .72], [[x0, y0, z0, x0, y0, z1, x0, y1, z1, x0, y1, z0], .72]]){ const b = pos.length / 3; pos.push(...q); for (let k = 0; k < 4; k++) c.push(t, t, t); idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
}
