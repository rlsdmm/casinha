// Casinha 3D · a cortina de quem está a sós: o pano que fecha em volta da cama, o biombo da banheira, do ofurô e da piscina, e a tampa do chuveiro e do provador.
// Só desenho. Quem diz quando fecha é asos.js (FECHA, ABRE). O casal só deixa de ser desenhado quando já está tudo tapado: tapado(p)
import { Group, Mesh, MeshBasicMaterial } from "./tres.js?v=32";
import { Molde, claro } from "./formas.js?v=32";
import { material } from "./materiais.js?v=32";
import { PAD } from "./padroes.js?v=32";
import { medida } from "./catalogo.js?v=32";
import { nivel, ondeSeVe, lugar } from "./planta.js?v=32";
import { clamp, suave, mist, paraLocal, paraMundo, TAU } from "./base.js?v=32";
import { aSos, tapa, ponto } from "./asos.js?v=32";

const ROSA = "#f6c3d0", TETO = "#dd6f94", MAD = "#c98f5c", PAPEL = "#fff3dc", LUZ = "#ffd98a", NUVEM = "#ffffff", TEC = { camada: PAD.tecido, ao: 0 };
const TIPO = { quarto: "pano", banheira: "biombo", ofuro: "biombo", piscina: "biombo", chuveiro: "box", provador: "tampa" }, ALT = { pano: 2.1, biombo: 1.85, box: 1.98, tampa: 2.05 };
// meia folha de pano ou de biombo, de x = 0 (presa na quina) até 1; quem estica é a escala
function folha(m, tipo, L, H, cor){
  if (tipo !== "biombo"){ const n = Math.max(2, Math.round(L * 3)); m.superficie((u, y) => [u, .03 + y * (H - .05), Math.sin(u * TAU * n) * .032], n * 8, 1, cor, { meio: [.5, 1, -9], topo: claro(cor, .3), ...TEC }); return; }
  const n = Math.max(1, Math.round(L / .5)), z = i => i % 2 ? .07 : -.03; for (let i = 0; i < n; i++){ const a = i / n, b = (i + 1) / n, z0 = z(i), z1 = z(i + 1); m.superficie((u, y) => [mist(a, b, u), .1 + y * (H - .16), mist(z0, z1, u)], 1, 1, PAPEL, { meio: [.5, 1, -9], ...TEC });
    for (const y of [.09, H * .36, H - .05]) m.capsula([a, y, z0], [b, y, z1], .022, .022, MAD, { nu: 6, nv: 1, camada: PAD.madeira }); m.capsula([b, .02, z1], [b, H, z1], .024, .024, MAD, { nu: 6, nv: 1, camada: PAD.madeira }); }
}
export class Cortinas {
  constructor(cena){ this.cena = cena; this.L = new Map(); this.t = 0; }
  tapado(p){ const o = this.L.get(p.faz.lado > 0 ? p.id : p.faz.com); return p.faz.oculto === "carro" ? !!this.carro : !!o && o.k > .985; }
  faz(v, p){
    const f = p.faz, tipo = TIPO[f.oculto], M = v.mv.get(f.mv); if (!tipo || !M) return null; const [w, d] = medida(M), P = ponto(v, p), H = ALT[tipo], fo = tipo === "box" || tipo === "tampa" ? -.02 : .08; let x0 = -w / 2 - fo, x1 = -x0, z0 = -d / 2 - fo, z1 = -z0;
    if (P && fo > 0) for (const s of [-1, 1]){ const [x, z] = paraLocal(M, P.x + P.ux * s * .19, P.z + P.uz * s * .19); x0 = Math.min(x0, x - .36); x1 = Math.max(x1, x + .36); z0 = Math.min(z0, z - .36); z1 = Math.max(z1, z + .36); } // o pano dá a volta no móvel e nos dois
    // sem atravessar parede: cada lado recua até ficar do mesmo lado da parede que o móvel
    if (fo > 0){ const L = lugar(M.x, M.z), fora = (x, z) => { const [a, b] = paraMundo(M, x, z); return lugar(a, b) !== L; }, F = [.08, .3, .5, .7, .92], ladoX = x => F.some(k => fora(x, mist(z0, z1, k))), ladoZ = z => F.some(k => fora(mist(x0, x1, k), z)); while (x0 < -w / 2 - .02 && ladoX(x0 - .1)) x0 += .04; while (x1 > w / 2 + .02 && ladoX(x1 + .1)) x1 -= .04; while (z0 < -d / 2 - .02 && ladoZ(z0 - .1)) z0 += .04; while (z1 > d / 2 + .02 && ladoZ(z1 + .1)) z1 -= .04; }
    const W = x1 - x0, D = z1 - z0, g = new Group(), pano = this.pano || (this.pano = this.aceso(material({ dupla: true }))), fofa = this.fofa || (this.fofa = material()), luz = this.luz || (this.luz = new MeshBasicMaterial({ vertexColors: true })), mk = (fn, mat) => { const m = new Molde(); m.marca = -1; fn(m); const me = new Mesh(m.geo(), mat || pano); me.castShadow = me.receiveShadow = !mat; g.add(me); return me; };
    const [cx, cz] = paraMundo(M, (x0 + x1) / 2, (z0 + z1) / 2), o = { g, k: 0, alvo: 1, folhas: [], x: cx, z: cz, y: nivel(M.x, M.z) }; g.rotation.y = M.ry;
    // cada lado: duas meias folhas que saem das quinas e se encontram no meio
    const lado = (L, x, z, ry) => { const c = new Group(); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c); for (const s of [-1, 1]){ const me = mk(m => folha(m, tipo, L / 2, H, tipo === "box" ? "#a9dfd2" : ROSA)); me.position.x = s * L / 2; me.userData.s = -s * L / 2; c.add(me); o.folhas.push(me); } };
    if (tipo === "box"){ lado(W, 0, -D / 2, Math.PI); lado(D, W / 2, 0, Math.PI / 2); } else if (tipo !== "tampa"){ lado(W, 0, D / 2, 0); lado(W, 0, -D / 2, Math.PI); lado(D, W / 2, 0, Math.PI / 2); lado(D, -W / 2, 0, -Math.PI / 2); }
    if (tipo === "pano"){ o.postes = mk(m => { for (const a of [-1, 1]) for (const b of [-1, 1]){ m.capsula([a * W / 2, -H, b * D / 2], [a * W / 2, .06, b * D / 2], .026, .026, MAD, { nu: 8, nv: 1, camada: PAD.madeira }); m.bola(.05, .05, .05, a * W / 2, .08, b * D / 2, "#ffc233", { nu: 10, nv: 7 }); } }); o.postes.position.y = H; }
    if (tipo === "pano" || tipo === "tampa"){ // o teto de pano, com a barra em ondas
      const a = tipo === "pano" ? .07 : .03, A = W / 2 + a, B = D / 2 + a, h = tipo === "pano" ? .3 : .16; o.teto = mk(m => { m.superficie((u, y) => { const x = u * 2 - 1, z = y * 2 - 1; return [x * A, .02 + h * (1 - Math.pow(Math.max(Math.abs(x), Math.abs(z)), 1.4)), z * B]; }, 14, 14, TETO, { meio: [0, -9, 0], ...TEC });
        for (const [L, x, z, ry] of [[A, 0, B, 0], [A, 0, -B, Math.PI], [B, A, 0, Math.PI / 2], [B, -A, 0, -Math.PI / 2]]) m.em(x, 0, z, () => { const n = Math.max(3, Math.round(L * 5)); m.superficie((u, y) => [(u * 2 - 1) * L, .03 - (1 - y) * (.09 + .07 * Math.abs(Math.sin(u * Math.PI * n))), .004], n * 8, 1, claro(TETO, .18), { meio: [0, 0, -9], ...TEC }); }, ry); }); o.teto.position.y = H; }
    else { o.nuvem = mk(m => { m.fofo(W + .1, .24, D + .1, 0, -.12, 0, NUVEM, { e: .12, f: .5, nu: 32, nv: 6, ao: 0 }); const nx = Math.max(2, Math.ceil(W / .62)), nz = Math.max(2, Math.ceil(D / .62)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++){ const q = Math.abs(Math.sin(i * 12.9 + j * 78.2) * 43.7) % 1, w = Math.abs(Math.sin(i * 39.3 + j * 11.1) * 24.6) % 1, x = (i + .5) / nx - .5, z = (j + .5) / nz - .5, r = .98 + q * .24, a = Math.min(W / nx * r, W / 2), b = Math.min(D / nz * r, D / 2), px = clamp((x + (w - .5) * .07) * W * .95, a - W / 2 - .06, W / 2 + .06 - a), pz = clamp((z + (q - .5) * .07) * D * .95, b - D / 2 - .06, D / 2 + .06 - b); m.bola(a, .17 + q * .16, b, px, .17 * (1 - 2.4 * (x * x + z * z)) + (w - .5) * .08, pz, NUVEM, { nu: 14, nv: 9, ao: 0 }); } }, fofa); o.nuvem.castShadow = o.nuvem.receiveShadow = false; fofa.emissive.set("#4b4660"); } // onde tem água, uma nuvem de vapor faz a tampa
    o.luzes = mk(m => { const nx = Math.max(2, Math.round(W / .3)), nz = Math.max(2, Math.round(D / .3)), cai = (i, n) => -.03 - .06 * Math.abs(Math.sin(i / n * Math.PI * Math.max(1, Math.round(n / 4)))); for (const s of [-1, 1]){ for (let i = 0; i <= nx; i++) m.bola(.032, .038, .032, (i / nx - .5) * W, cai(i, nx), s * (D / 2 + .11), LUZ, { nu: 8, nv: 6, ao: 0 }); for (let i = 0; i <= nz; i++) m.bola(.032, .038, .032, s * (W / 2 + .11), cai(i, nz), (i / nz - .5) * D, LUZ, { nu: 8, nv: 6, ao: 0 }); } }, luz); o.luzes.position.y = H - (tipo === "pano" ? .12 : .04);
    this.cena.add(g); return o;
  }
  // dt = tempo do jogo andando. Devolve true enquanto mexe, pra sombra ser refeita
  atualiza(dt, v){
    this.carro = v.gente.some(p => aSos(p) && p.faz.lado > 0 && p.faz.oculto === "carro" && tapa(p.faz)); if (!this.L.size && !v.gente.some(aSos)) return false; this.t += dt; let mudou = false; for (const o of this.L.values()) o.alvo = 0;
    for (const p of v.gente) if (aSos(p) && p.faz.lado > 0 && TIPO[p.faz.oculto]){ let o = this.L.get(p.id); if (!o){ if (!tapa(p.faz)) continue; o = this.faz(v, p); if (!o) continue; this.L.set(p.id, o); mudou = true; } o.alvo = tapa(p.faz) ? 1 : 0; }
    for (const [id, o] of this.L){
      const k0 = o.k; o.k = o.alvo ? Math.min(1, o.k + dt / 1.1) : Math.max(0, o.k - dt / .9); if (o.k !== k0) mudou = true; if (!o.k && !o.alvo){ this.solta(o); this.L.delete(id); mudou = true; continue; }
      const a = suave(0, .38, o.k), b = suave(.25, 1, o.k), d = ondeSeVe(o); o.g.visible = !!d; if (d) o.g.position.set(o.x, o.y + d[1], o.z + d[0]);
      for (const me of o.folhas) me.scale.x = me.userData.s * mist(.05, 1.015, b); for (const me of o.folhas) me.visible = a > .5; if (o.postes) o.postes.scale.y = Math.max(.01, a); if (o.teto) o.teto.scale.set(Math.max(.01, a), 1, Math.max(.01, a)); if (o.nuvem){ const q = Math.max(.01, suave(.1, .9, o.k)); o.nuvem.scale.set(q, q, q); o.nuvem.position.y = ALT.biombo + (o.folhas.length > 4 ? -.02 : .1) + Math.sin(this.t * 1.6) * .02; } o.luzes.visible = a > .9;
    }
    return mudou;
  }
  aceso(m){ m.emissive.set("#4a2a36"); return m; } // a luzinha pega no pano, senão de noite ele vira um bloco escuro
  solta(o){ o.g.removeFromParent(); o.g.traverse(m => m.geometry && m.geometry.dispose()); }
}
