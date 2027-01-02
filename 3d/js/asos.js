// Casinha 3D · namorar a sós: um chama, a outra pessoa topa (ou não), os dois vão pra um canto reservado e a porta fecha. Só regra, sem desenho.
//  · nada é mostrado: os dois se beijam, uma cortina fecha em volta (cortina.js) e, com tudo tapado, eles nem são desenhados. Saem só coraçõezinhos por cima
//  · só entre dois adultos que já são um casal, com o sim da outra pessoa e sem mais ninguém por perto. O jogo nunca começa isso sozinho
//  · cam = 1 com camisinha, 0 sem. A chance de bebê sai daqui e a resposta chega por bebes.js (e.tent, com k)
import { usoDe } from "./catalogo.js?v=33";
import { suave, mist, difAng } from "./base.js?v=33";
import { LOTE, lugar } from "./planta.js?v=33";
import { faz, nele } from "./acoes.js?v=33";
import { naViagem } from "./destinos.js?v=33";
import * as AP from "./apuros.js?v=33";
import * as CR from "./carro.js?v=33";
import * as BB from "./bebes.js?v=33";
import * as PD from "./predio.js?v=33";

export const CHANCE = { com: .02, sem: .3 }, PAUSA = 120, TEMPO = 20;
const noite = v => v.hora() >= 19 || v.hora() < 5, emCasa = v => !v.e.onde || !!naViagem(v), naLoja = v => !!v.e.onde && v.e.onde.casa === "loja";
export const CANTOS = {
  quarto: { nome: "No quarto", em: "no quarto", ic: "cama", usos: ["camacasal"], porta: 1, luz: 1 },
  chuveiro: { nome: "No chuveiro", em: "no chuveiro", ic: "chuveiro", usos: ["chuveiro"], porta: 1, agua: 1 },
  banheira: { nome: "Na banheira", em: "na banheira", ic: "banheira", usos: ["banheira"], porta: 1, agua: 1 },
  ofuro: { nome: "No ofurô", em: "no ofurô", ic: "banheira", usos: ["ofuro"], fora: 1, noite: 1, agua: 1 },
  piscina: { nome: "Na piscina", em: "na piscina", ic: "piscina", usos: ["piscinao"], fora: 1, noite: 1, agua: 1 },
  carro: { nome: "No carro", em: "no carro", ic: "carro", fora: 1 },
  provador: { nome: "No provador", em: "no provador", ic: "camiseta", usos: ["provador"], loja: 1 }
};
const cabeAqui = (v, C) => C.loja ? naLoja(v) : C === CANTOS.carro ? !v.e.onde : emCasa(v);
// quem mais está perto demais. Dentro de casa é o cômodo; lá fora, o quintal todo ou em volta do carro
function perto(v, C, M, a, b){
  const l = lugar(M.x, M.z); return v.gente.find(q => q !== a && q !== b && !q.some && (C.fora ? lugar(q.x, q.z) < 0 && (C === CANTOS.carro ? Math.hypot(q.x - M.x, q.z - M.z) < 5 : q.z < LOTE.z1 - 2.6) : lugar(q.x, q.z) === l)) || null;
}
const emCima = (v, M, a, b) => v.gente.some(q => q !== a && q !== b && ((q.vaga && q.vaga.m === M.id) || (q.usa && q.usa.startsWith(M.id + ":"))));
// um pé de cada lado: o segundo já conta com o primeiro no lugar
function dois(v, a, b, M, l){
  const p = AP.perto(v, a, M); if (!p || lugar(p.x, p.z) !== l) return null; const w = Object.create(v, { gente: { value: [...v.gente.filter(q => q !== a), { x: p.x, z: p.z }] } }), q = AP.perto(w, b, M, [.3, .5, .75, 1]); if (q && lugar(q.x, q.z) === l && Math.hypot(q.x - p.x, q.z - p.z) < 1.1) return [[p.x, p.z], [q.x, q.z]];
  for (let i = 0; i < 8; i++){ const x = p.x + Math.sin(i * Math.PI / 4) * .5, z = p.z + Math.cos(i * Math.PI / 4) * .5; if (lugar(x, z) === l && v.mapa.livre(x, z) && v.mapa.regiao(x, z) === v.mapa.regiao(p.x, p.z)) return [[p.x, p.z], [x, z]]; } return [[p.x, p.z], [p.x, p.z]]; // sempre do mesmo lado do móvel, pra dar pra se beijar
}
// onde os dois ficam, ou por que não dá
export function canto(v, a, b, ond){
  const C = CANTOS[ond]; if (!C || !cabeAqui(v, C)) return "Aqui não dá"; if (C.noite && !noite(v)) return "Só depois que escurecer";
  if (C === CANTOS.carro){
    if (!v.e.carro) return "Falta um carro"; if (!CR.carroLivre(v)) return CR.naRuaDoCarro(v) || "O carro não está aí"; const M = { x: CR.VAGA.x, z: CR.VAGA.z }, q = perto(v, C, M, a, b); if (q) return q.nome + " está bem ali perto";
    const P = [-.45, .45].map(d => { const k = v.mapa.perto(M.x + d, M.z - 1.06, 3); return k < 0 ? null : [v.mapa.cx(k % v.mapa.w), v.mapa.cz(k / v.mapa.w | 0)]; }); return P[0] && P[1] ? { m: "carro", x: M.x, z: M.z, a: P[0], b: P[1], l: -1 } : "Não dá pra chegar no carro";
  }
  const L = v.moveis.filter(m => C.usos.includes(usoDe(m))); if (!L.length) return { quarto: "Falta uma cama de casal", chuveiro: "Falta um chuveiro", banheira: "Falta uma banheira", ofuro: "Falta um ofurô", piscina: "Falta uma piscina", provador: "Falta um provador" }[ond]; let mot = "";
  for (const M of L.sort((x, y) => (a.cama && a.cama[0] === y.id) - (a.cama && a.cama[0] === x.id))){
    const l = lugar(M.x, M.z); if (AP.em(v, M.id)){ mot = mot || "Precisa de conserto"; continue; } if (C.fora ? l >= 0 : l < 0){ mot = mot || (C.fora ? "Tem que ser do lado de fora" : "Falta um lugar com porta"); continue; }
    const q = perto(v, C, M, a, b); if (q){ mot = q.nome + (C.fora ? " está lá fora" : C.loja ? " está na loja" : q.dormindo ? " está dormindo lá" : " está lá"); continue; } if (emCima(v, M, a, b)){ mot = "Está ocupado"; continue; } const P = dois(v, a, b, M, l); if (!P){ mot = mot || "Não dá pra chegar lá"; continue; } return { m: M.id, x: M.x, z: M.z, a: P[0], b: P[1], l };
  } return mot;
}
// os lugares pra janela de escolher: { id, nome, ic, mot }
export function lugares(v, a, b){ return Object.keys(CANTOS).filter(k => { const C = CANTOS[k]; return cabeAqui(v, C) && (C === CANTOS.carro ? !!v.e.carro : k === "quarto" || v.moveis.some(m => C.usos.includes(usoDe(m)))); }).map(k => { const r = canto(v, a, b, k); return { id: k, nome: CANTOS[k].nome, ic: CANTOS[k].ic, mot: typeof r === "string" ? r : "" }; }); }
export const podeVir = (a, b) => !!BB.quemGera(a.f, b.f);
const descansa = (v, p) => p.s.asos != null && v.e.min - p.s.asos < PAUSA;

export const JUNTOS_AS = {
  asos: { cat: "amor", amor: 1, ad: 1, aba: "mimo", base: 0, duo: "ficarasos", janela: "asos", nome: "Namorar a sós", rotulo: () => "Namorar a sós…", frase: "Namorar com %", ic: "coracao", nec: { social: 6 }, am: 1, ro: 2, min: 3, perto: .7, quer: () => 0,
    some: (v, p, q, R) => !R.casal || !(emCasa(v) || naLoja(v)) || !(p.nosso || p.mora) || !(q.nosso || q.mora) || !!v.e.fogo || !!v.e.roubo,
    trava: (v, p, q) => [p, q].some(x => descansa(v, x)) ? "Deem um tempinho" : [p, q].some(x => x.nec.energia < 12) ? "Falta energia" : v.magoa(p, q) || v.magoa(q, p) ? "Vocês ainda estão brigados" : "" }
};
// a cena: chegam perto, se beijam, o pano fecha em volta (cortina.js) e só abre no fim, com os dois abraçados. Enquanto está tapado, nada mais acontece na tela
export const FECHA = 3.6, ABRE = TEMPO - 3, tapa = f => !!f && !!f.oculto && (f.t || 0) >= FECHA && f.t < ABRE, ligado = f => f.oculto ? tapa(f) && f.mv : f.liga;
const ENTRA = { chuveiro: .17, provador: .2, carro: .25 }; // nesses os dois passam pra dentro; nos outros o pano dá a volta neles
export function ponto(v, p){ const f = p.faz, q = f && v.de.get(f.com); if (!q) return null; const a = f.lado > 0 ? p : q, b = a === p ? q : p; let x = b.x - a.x, z = b.z - a.z, l = Math.hypot(x, z); if (l < .05){ x = f.onde[1] - a.z; z = a.x - f.onde[0]; l = Math.hypot(x, z) || 1; } return { a, b, x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, ux: x / l, uz: z / l }; }
export function posa(v, p, e){
  const P = ponto(v, p); if (!P) return; const f = P.a.faz && P.a.faz.oculto ? P.a.faz : p.faz, t = f.t || 0, s = p === P.a ? -1 : 1, d = ENTRA[p.faz.oculto], w = suave(0, 1, t) * (1 - suave(TEMPO - .7, TEMPO, t)), i = d ? suave(FECHA - 1, FECHA - .1, t) * (1 - suave(ABRE + .3, ABRE + 1.2, t)) : 0;
  const M = p.faz.onde, x = mist(p.x, P.x + P.ux * s * .19, w), z = mist(p.z, P.z + P.uz * s * .19, w); e.x = mist(x, M[0] + P.ux * s * (d || 0), i); e.z = mist(z, M[1] + P.uz * s * (d || 0), i); e.ry = p.ry + difAng(p.ry, Math.atan2(-s * P.ux, -s * P.uz)) * w; e.item = null; e.olha = null; e.sc = p.faz.oculto === "carro" ? 1 - i : 1; if (p.faz.oculto === "chuveiro") e.y += .1 * i;
  const anda = (w > .03 && w < .9) || (i > .03 && i < .97); e.vel = anda ? .7 : 0; e.pose = anda ? "anda" : "pe"; e.gesto = anda ? null : t < ABRE ? "beijo" : "abraco";
}
export const aSos = p => !!(p.faz && p.faz.oculto); // está a sós agora: não aparece e ninguém incomoda
export const ACOES_AS = {
  ficarasos: { em: [], fora: 1, nec: {}, nome: "Namorar a sós", ger: "Namorando a sós", ic: "coracao", passos(v, p, a, q){
    const A = a.acao, C = CANTOS[A.ond]; if (!C || !A.ok || !q) return null; const M = A.m === "carro" ? null : A.m, nec = { diversao: 38, social: 34, energia: -8, higiene: C.agua ? 70 : -8 };
    return [{ k: "irx", x: A.pos[0], z: A.pos[1], olha: A.olha }, faz("pe", "ouve", 1, null, { ate: "par", com: q.id, lim: 45, soc: 1 }), { k: "ev", ev: "asfecha" }, faz("pe", null, TEMPO, nec, Object.assign({ priv: 1, fecha: 1, oculto: A.ond, onde: A.olha, com: q.id, lado: A.lado }, M ? { mv: M } : null)), { k: "ev", ev: "asabre" }, faz("pe", C.agua ? "espreguica" : "arruma", 3, null, C.agua ? { pinga: 1 } : null)];
  }, sente: null },
  provar: { nome: "Provar uma roupa", ger: "Provando roupa", ic: "camiseta", em: ["provador"], base: .05, nec: { diversao: 14 }, passos(v, p, a){ const c = nele(v, p, a, ["provador"], { espera: 1 }); return c && [c, faz("pe", "arruma", 7, { diversao: 14 }, { fecha: 1, priv: 1, liga: c.m }), { k: "ev", ev: "provou" }]; } }
};
export const meu = ev => ev === "asfecha" || ev === "asabre" || ev === "provou";
const outro = (v, p) => { const q = v.de.get(p.acao.com); return q && q.acao && q.acao.a === "ficarasos" && q.acao.com === p.id ? q : null; };
export function evento(v, p, s){
  if (s.ev === "provou"){ p.s.roupa = ((p.s.roupa || 0) + 1) % 3; v.sente(p, "Essa caiu bem", 5, 200); return; }
  const A = p.acao, C = CANTOS[A.ond], q = outro(v, p);
  if (s.ev === "asfecha"){
    if (!q) return v.falha(p, v.nome(A.com) + " não veio"); const c = canto(v, p, q, A.ond); if (typeof c === "string" && !aSos(q)){ v.larga(q); return v.falha(p, c + ". Fica pra depois"); } // alguém chegou bem na hora
    p.tranca = C.porta ? A.l + 2 : 1; v.pensa(p, "coracao", 1.2); return;
  }
  p.tranca = 0; p.s.asos = Math.round(v.e.min); v.sente(p, "Nas nuvens", 14, 720); if (A.ond === "provador") p.s.roupa = p.s.roupa ? 0 : 1; if (A.lado > 0 || !v.de.get(A.com)) return;
  const b = v.de.get(A.com); v.sinal(p, b, v.mexe(p, b, 6, 9)); if (podeVir(p, b)) BB.semquerer(v, p, b, A.cam ? CHANCE.com : CHANCE.sem, !A.cam); if (naLoja(v)) v.avisa("camiseta", p.nome + " e " + b.nome + " saíram do provador com outra roupa", p);
  else if (!v.e.onde && PD.tem() && ["ap1", "ap2"].some(x => PD.mora(v, x).length) && C.porta && v.sorte() < .25) v.avisa("nota", "Alguém do prédio bateu na parede: “Olha o barulho!”", p);
}
export const diz = (v, C) => v.nome(C.c.p) + " quer namorar com " + v.nome(C.c.com) + " " + (CANTOS[C.c.ond] || CANTOS.quarto).em + (podeVir({ f: v.ficha(C.c.p) }, { f: v.ficha(C.c.com) }) ? C.c.cam ? ", com camisinha" : ", sem camisinha" : "");
