// casas de teste montadas com as mesmas regras do modo Construir
const J = typeof window === "object" ? "/3d/js/" : new URL("../3d/js/", import.meta.url).href; export const M = Object.assign({}, ...await Promise.all(["vida", "familia", "planta", "mapa", "base", "acoes", "catalogo", "projeto"].map(n => import(J + n + ".js?v=31"))));
export const { P, CAT, VAOS, NEC, ACOES, JUNTOS, FAMILIA, CASAIS, Vida, Mapa, CERCAS, sorteio } = M; const T = M, R = M;
export const poe = (t, x, z, o, ry) => { const mv = { id: T.idNovo(), t, x, z, ry: ry || 0 }; if (o) mv.o = o; if (ry == null) R.ima(mv, { x, z }); P.moveis.push(mv); if (R.cabe(mv) && !R.empurra(mv, 3)) { P.moveis.pop(); console.log("não coube", t, x, z); return null; } return mv; };
export const emCima = (t, id, x = 0, z = 0) => { const b = P.moveis.find(m => m.id === id), [a, c] = T.paraMundo(b, x, z), mv = { id: T.idNovo(), t, x: a, z: c, ry: 0 }; R.ima(mv, { x: a, z: c, cima: { m: b, x: a, z: c } }); P.moveis.push(mv); const q = R.cabe(mv); if (q) console.log("em cima não coube", t, q); return mv; };
export const porta = (t, x, z) => { const f = R.facePerto(x, z, .4, { osDois: 1 }); if (!f) return console.log("porta sem parede", x, z); if (!R.poeVao(R.imaVao({ t }, f))) console.log("porta não coube", t, x, z); };
export const sala = (x0, z0, x1, z1) => R.levanta(R.retangulo(...R.noDaGrade(x0, z0), ...R.noDaGrade(x1, z1)));
export const CASAS = {
  comeco(){ T.casaDoComeco(); },
  terreno(){ T.terrenoVazio(); },
  pequena(){ T.CASAS.find(c => c.id === 'pequena').faz(); },
  semmoveis(){ T.CASAS.find(c => c.id === 'semmoveis').faz(); },
  // tudo num cômodo só, com vaso e chuveiro no meio da sala
  umcomodo(){ T.terrenoVazio(); sala(2, 2, 8, 7); porta("portafrente", 5, 7); poe("camacasal", 3, 2.6); poe("camasolteiro2", 7.4, 5.4); poe("geladeira", 5, 2.4); poe("fogao", 5.9, 2.4); poe("mesapequena", 5.2, 4.6); poe("cadeira", 4.6, 4.6); poe("cadeira", 5.9, 4.6); poe("privada", 7.4, 2.5); poe("chuveiro", 7.4, 3.7); poe("piabanheiro", 2.4, 5); poe("sofa2", 2.5, 6.2); poe("tv2", 7.5, 6.6); },
  // casa do começo com mais um banheiro, sala de música e quintal cheio
  completa(){ T.casaDoComeco(); for (const v of [...P.vaos]) if (!v.d && (v.f === 13 && v.em < 4 || v.f === 0 && v.em > 5)) R.tiraVao(v); R.tira(["quadro1", "balanco", "arvore1", "arvore2"]); sala(13, 1, 15, 4.5); porta("porta", 13, 2.8); poe("privada", 13.6, 1.5); poe("banheira", 14.6, 4); poe("piabanheiro", 14.7, 2); sala(-2.5, 5, 0, 9); porta("passagem", 0, 8); poe("piano", -1.6, 5.6); poe("violao", -.4, 5.5); poe("lareira", -2.2, 7.4); poe("fliperama", -1.2, 8.6); poe("balanco", 5, -1.3); poe("churrasqueira", 1.5, 10.6); poe("trampolim", 14.9, 7.4); poe("piscininha", 11.2, 10.7); poe("espreguicadeira", 3.6, 9.7, null, Math.PI / 2); poe("mesajardim", 10, -1.3); poe("cadeirajardim", 9, -1.3); poe("cadeirajardim", 11, -1.3); poe("arvore", 15.4, 10.6); poe("aquario", 5.1, 8.7); poe("ursao", 9.3, 5.2); emCima("bolo", "mesa", .45, 0); emCima("fruteira", "mesa", -.45, 0); emCima("cafeteira", "balcao2"); emCima("microondas", "balcao1"); },
  // quarto e banheiro sem porta nenhuma: ninguém chega
  semporta(){ T.casaDoComeco(); for (const v of [...P.vaos]) if (v.t === "porta") R.tiraVao(v); },
  // a casa fechada: todo mundo dentro, sem saída pro quintal, e o banheiro do lado de fora
  presos(){ T.casaDoComeco(); for (const v of [...P.vaos]) if (v.t === "portafrente") R.tiraVao(v); },
  // um de cada móvel, numa casa enorme de cômodo único, e o que é de quintal no quintal
  tudo(){ T.terrenoVazio(); P.moveis = P.moveis.filter(m => m.id === "correio"); T.deduz(); sala(-2, -1, 13, 7.5); porta("portafrente", 5.5, 7.5); const nao = []; const por = (t, x, z, r) => { const c = CAT[t], mv = { id: "t_" + t, t, x, z, ry: 0 }; if (t === "tapete") return; P.moveis.push(mv); if (c.em) return; if (!R.empurra(mv, r)){ P.moveis.pop(); nao.push(t); } };
    const L = Object.keys(CAT).filter(t => !CAT[t].parede && t !== "correio" && t !== "tapete" && t !== "capacho" && t !== "pisantes" && !CAT[t].em), so = L.filter(t => CAT[t].fora || ["churrasqueira", "balanco", "trampolim"].includes(t)); for (const t of so) por(t, 4, 9.5, 12); const dentro = L.filter(t => !so.includes(t)).sort((a, b) => CAT[b].tam[0] * CAT[b].tam[1] - CAT[a].tam[0] * CAT[a].tam[1]);
    let x = -1.2, z = -.4, alto = 0; for (const t of dentro){ const [w, d] = CAT[t].tam; const ww = Math.max(w, d) + 1.0; if (x + ww > 12.6){ x = -1.2; z += alto; alto = 0; } alto = Math.max(alto, d + 1.0); por(t, x + ww / 2, Math.min(z + d / 2 + .2, 7), 7); x += ww; }
    const topos = P.moveis.filter(m => CAT[m.t].topo && !CAT[m.t].enc); let k = 0; for (const t of ["microondas", "cafeteira", "fruteira", "bolo", "vasoflor"]) emCima(t, topos[k++ % topos.length].id); if (nao.length) console.log("não couberam:", nao.join()); T.deduz(); }
};
const { DA_RUA } = await import(J + "casas.js?v=31"); export { DA_RUA };
export const abre = n => { (CASAS[n] || (T.CASAS.find(c => c.id === n) || DA_RUA.find(c => c.id === n)).faz)(); return new Mapa(P.moveis, CERCAS); };
