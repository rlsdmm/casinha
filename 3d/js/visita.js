// Casinha 3D · visitar a casa dos outros: quem pode ir, quem abre a porta, quanto dura e como se volta. Só regra, sem desenho.
//  · e.onde = a visita de agora: em que casa, quem foi, onde cada um estava antes de sair e a comida que ficou na mesa de casa
//  · quem fica em casa sai de cena e se vira sozinho; quem mora na casa visitada entra em cena e segue a própria vida (cozinha, dorme, sai pro trabalho)
//  · a troca de casa é em duas partes, com o desenho no meio: parte (antes de trocar a planta) e pousa (depois). Quem pede é v.pede = { casa, quem, por }
import * as PD from "./predio.js?v=32";
import { quemSai } from "./empregos.js?v=32";
import * as LU from "./lugares.js?v=32";
import * as FE from "./festas.js?v=32";
import * as FR from "./ferias.js?v=32";
import { naViagem } from "./destinos.js?v=32";
import { chegaram } from "./tarefas.js?v=32";
import { P, OX, OZ, NI, Q, lugar } from "./planta.js?v=32";

const DIA = 1440, junta = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l[l.length - 1], valido = (c, min) => c && c.ate > min && c.n > 0 ? c : null;

// o jogo fechou no meio da visita: ao abrir de novo, todo mundo já está em casa, cada um onde estava
export function desfaz(e){
  const on = e.onde; if (!on) return; for (const id of on.quem || []){ const s = e.p[id], q = on.em && on.em[id]; if (!s) continue; [s.x, s.z, s.ry] = q || [6.5, 10.9, Math.PI]; s.vaga = null; s.fila = []; } for (const id in e.p) if (!e.fam.includes(id)) delete e.p[id]; e.comida = valido(on.comida, e.min); cuida(e, on); LU.larga(e, on); e.onde = null; // quem estava na outra casa fica por lá
}
// quem ficou em casa comeu, tomou banho e descansou por conta própria
function cuida(e, on){
  const k = 1 - Math.exp(-Math.max(0, e.min - on.desde) / 200), H = e.min / 60 % 24, alvo = { fome: 66, energia: H >= 22 || H < 7 ? 36 : 62, banheiro: 72, higiene: 68, diversao: 64, social: 56 };
  for (const id of e.fam){ const n = !on.quem.includes(id) && e.p[id] && !e.p[id].fora && e.p[id].nec; if (n) for (const a in alvo) n[a] = +(n[a] + (alvo[a] - n[a]) * k).toFixed(2); }
}

// ---- antes de ir
// criança não fica sozinha em casa: se nenhum adulto fica, ela vai junto. De uma casa pra outra vai todo mundo que estava na visita
export function quemVai(R, ids){
  const v = R.v, on = v.e.onde, cr = id => v.ficha(id).idade !== "adulto"; if (on) return { ids: [...on.quem], junto: [] };
  const F = v.e.fam.filter(id => !(v.e.p[id] && v.e.p[id].fora)), L = F.filter(id => (ids || []).includes(id)), fica = F.filter(id => !L.includes(id)); return !L.length || !fica.length || !fica.every(cr) ? { ids: L, junto: [] } : { ids: [...L, ...fica], junto: fica };
}
// "" = pode; senão, o porquê
export function podeVisitar(R, casa, quem){
  const v = R.v, H = v.hora(), mora = R.r.mora[casa] || [], N = id => v.nome(id), adulto = id => v.ficha(id).idade === "adulto", ad = mora.filter(adulto), em = k => ad.filter(id => R.onde(id) === k);
  if (v.e.onde && v.e.onde.casa === casa) return "Vocês já estão aí"; if (PD.eh(casa) && !PD.portaDe(casa)) return v.e.onde ? "Voltem pra casa antes" : "Só quem mora no prédio visita os vizinhos de porta"; if (v.e.fer) return "Vocês estão viajando"; if (v.e.onde && v.e.onde.turno) return "Voltem pra casa antes"; if (v.e.fogo) return "Agora não: tem fogo em casa"; if (v.e.roubo) return "Agora não: tem ladrão em casa"; if (!mora.length) return "Ninguém mora aí por enquanto"; const ta = em("casa");
  if (!ta.length){ const a = em("aqui").filter(id => { const p = v.de.get(id); return p.mora || (p.s.pl && !["passa", "sai"].includes(p.s.pl.k)); }), d = em("dorme"), um = l => junta(l.map(N)) + (l.length > 1 ? " estão " : " está "); return a.length ? um(a) + "na casa de vocês" : d.length ? um(d) + "dormindo" : mora.some(id => R.onde(id) === "casa") ? "Só tem criança em casa agora" : "Não tem ninguém em casa agora"; }
  if (H < 8) return "É cedo demais pra bater na porta dos outros"; if (H >= 21.5) return "É tarde demais pra bater na porta dos outros";
  const { ids, junto } = quemVai(R, quem); if (!ids.length) return "Escolha quem vai"; const tr = quemSai(v, 70); if (tr) return "Daqui a pouco " + N(tr) + (adulto(tr) ? " sai pro trabalho" : " vai pra escola"); const zz = ids.find(id => v.de.has(id) && v.de.get(id).dormindo && v.de.get(id).idade !== "bebe"); if (zz) return N(zz) + " está dormindo" + (junto.includes(zz) ? " e não pode ficar sem um adulto" : "");
  const bravo = id => { const L = ids.map(q => v.rel(id, q)).filter(x => x.con); return L.length && Math.max(...L.map(x => x.am)) < -40; }, b = ta.filter(bravo); return b.length === ta.length ? junta(b.map(N)) + (b.length > 1 ? " não querem" : " não quer") + " ver vocês nem de longe" : "";
}

// ---- a troca de casa
export function parte(R, { casa, quem, turno }){
  const v = R.v, e = v.e, de = e.onde; if (de && naViagem(v)) FR.fim(v); v.salva(); for (const o of [...v.pares]) v.fimPar(o, "saiu"); for (const p of [...v.gente]) if (!p.nosso) v.tiraGente(p.id); // quem é de fora volta pra casa dele
  if (casa){
    const on = { casa, quem: [...quem], desde: de ? de.desde : Math.round(e.min), em: de ? de.em : {}, comida: de ? de.comida : e.comida }; for (const id of quem) if (!on.em[id]){ const s = e.p[id]; on.em[id] = [s.x, s.z, s.ry]; } if (turno) LU.bate(v, on, turno);
    for (const p of [...v.gente]) if (!quem.includes(p.id)){ v.largaTudo(p); v.tiraGente(p.id, true); } e.comida = null; e.onde = on;
  } else if (de){ e.comida = valido(de.comida, e.min); cuida(e, de); LU.larga(e, de); for (const id in de.turno || {}) v.tiraGente(id, true); e.onde = null; }
  for (const p of v.gente){ v.largaTudo(p); v.emPe(p); delete p.s.pl; p.some = 0; p.esc = 1; p.mora = !e.onde || !!naViagem(v); p.pausa = p.sobe = p.vel = 0; p.cama = null; }
}
// a planta nova já está de pé: cada um no seu lugar
export function pousa(R){
  const v = R.v, e = v.e, on = e.onde; if (on) for (const id of on.quem) if (!v.de.has(id) && e.p[id] && !e.p[id].fora) v.poeGente(id); const L = naPorta(R, v.gente.length); v.gente.forEach((p, n) => { const c = L[n]; if (c){ [p.x, p.z, p.ry] = c; } p.mudou = 1; p.folga = .8 + n * .4; });
  if (!on){ for (const id of e.fam) if (!v.de.has(id) && e.p[id] && !e.p[id].fora) v.poeGente(id); v.acomoda(); chegaram(v); FR.emCasa(v); return; } if (LU.aqui(v)){ LU.pousa(R); v.acomoda(); return; }
  const donos = []; for (const id of R.r.mora[on.casa] || []){ const a = R.agenda(id); if (a === "saiu") continue; e.p[id] = R.corpo(id, 6.5, 6, 0); const p = v.poeGente(id); p.mora = true; p.sono0 = a === "dorme"; donos.push(p); R.r.nao[id] = Math.round(e.min + 900); } v.arrumaCamas(); // quem acabou de receber visita não vai logo em seguida bater na porta de vocês
  for (const p of donos){ const o = p.sono0 && p.cama && v.posto(p.cama[0], p.cama[1]); if (o){ p.vaga = o; p.x = o.x; p.z = o.z; p.ry = o.ry; p.pose = o.pose; p.y = o.y; p.nec.energia = 34; v.poe(p, { a: "dormir", m: o.m, auto: 1 }); p.folga = 0; } else { const c = canto(R); if (c){ p.x = c[0]; p.z = c[1]; } p.ry = v.sorte() * 6.28; p.folga = v.sorte(); } }
  for (const id of FE.turma(v)){ e.p[id] = R.corpo(id, 6.5, 6, 0); e.p[id].pl = { k: "visita", g: ++R.r.veio, n: 0, por: "festa", ate: e.con.fim + 5 }; const p = v.poeGente(id), c = canto(R); if (c){ p.x = c[0]; p.z = c[1]; } p.ry = v.sorte() * 6.28; p.folga = v.sorte(); donos.push(p); }
  v.acomoda(); const nossos = v.nossos(); // a casa já estava viva antes de vocês chegarem: uns minutinhos só deles, fora do relógio
  for (const q of nossos) q.some = 1; for (let i = 0; i < 160; i++){ for (const p of donos){ v.vive(p, .1); p.y = p.vaga ? p.vaga.y : v.chaoDe(p); } for (const o of [...v.pares]) v.parAnda(o, .1); } for (const q of nossos) q.some = 0; for (const p of donos) p.mudou = 1;
  const a = nossos[0], livre = p => !p.dormindo && !p.tranca && !p.par, h = donos.filter(p => p.mora && p.idade === "adulto" && livre(p)).sort((x, y) => Math.hypot(x.x - a.x, x.z - a.z) - Math.hypot(y.x - a.x, y.z - a.z))[0]; if (h){ v.largaTudo(h); v.poe(h, { a: v.conhece(h, a) ? "conversar" : "cumprimentar", com: a.id, auto: 1 }); h.folga = 0; v.avisa("porta", h.nome + " veio receber vocês", h); }
  const k = nossos.find(p => p.idade === "crianca"), c = k && donos.find(p => p.idade === "crianca" && livre(p)); if (c){ v.largaTudo(c); v.poe(c, { a: !v.conhece(c, k) ? "cumprimentar" : v.tem("brinquedos") ? "brincarjunto" : "conversar", com: k.id, auto: 1 }); c.folga = 0; } for (const q of nossos) v.sente(q, "Passeio na casa dos vizinhos", 5, 240);
}
// n lugares do lado de fora da porta da rua, sem ninguém em cima de ninguém
function naPorta(R, n){
  const v = R.v, M = v.mapa, bom = v.bom(), c = R.entrada(0); if (!c) return []; const L = [c], px = c[0] + Math.sin(c[2]) * .8, pz = c[1] + Math.cos(c[2]) * .8, C = []; for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) C.push([Math.hypot(i, j), c[0] + i * .25, c[1] + j * .25]);
  for (const [, x, z] of C.sort((a, b) => a[0] - b[0])) if (L.length < n && M.livre(x, z) && M.regiao(x, z) === bom && lugar(x, z) < 0 && L.every(q => Math.hypot(q[0] - x, q[1] - z) > .6)) L.push([x, z, Math.atan2(px - x, pz - z)]); return L;
}
// um canto livre de um cômodo qualquer da casa
function canto(R){
  const v = R.v, bom = v.bom(), C = P.comodos.filter(c => c.tipo !== "banheiro"); for (let n = 0; C.length && n < 60; n++){ const c = C[Math.floor(v.sorte() * C.length)], k = c.cel[Math.floor(v.sorte() * c.cel.length)], x = OX + (k % NI + .5) * Q, z = OZ + ((k / NI | 0) + .5) * Q; if (v.limpo(x, z, .25) && v.mapa.regiao(x, z) === bom && v.gente.every(q => Math.hypot(q.x - x, q.z - z) > .6)) return [x, z]; } return null;
}

// ---- durante a visita (uma vez por minuto do jogo)
export function emVisita(R){
  const v = R.v, e = v.e, r = R.r, on = e.onde, H = v.hora(); if (LU.aqui(v)) return LU.tique(R); if (v.pede) return;
  for (const id of [...(r.mora[on.casa] || [])]){ // quem mora aqui sai pro trabalho e volta da escola como em qualquer dia
    const p = v.de.get(id), a = R.agenda(id); if (!p){ if (a !== "saiu"){ delete r.saiu[id]; R.chega([id], R.lado(id), () => { const c = R.entrada(0) || [6.5, 10.9, Math.PI]; return { k: "vem", x: c[0], z: c[1], ry: c[2], por: "casa" }; }); } continue; }
    if (!p.mora || a !== "saiu" || p.par || p.tranca || p.desliza) continue; const t = R.turno(p.f), indo = t && H >= t[0] && H < t[1]; v.avisa("aceno", p.nome + (indo ? p.idade !== "adulto" ? " foi pra escola" : " saiu pro trabalho" : " precisou dar uma saída"), p); p.mora = false; p.s.pl = { k: "visita", g: ++r.veio, n: 0 }; R.despede(p);
  }
  if (on.ate != null){ if (e.min >= on.ate) v.pede = { casa: null, por: on.por }; return; }
  const ad = v.gente.filter(p => p.mora && !p.nosso && p.idade === "adulto"), ac = ad.filter(p => !p.dormindo), resta = !(r.mora[on.casa] || []).length ? "vazia" : on.zangou ? "zangou" : quemSai(v, 45) ? "trabalho" : !ad.length ? "sairam" : !ac.length ? "dormiram" : H >= 22.4 || H < 7 ? "tarde" : ""; if (!resta) return;
  on.por = resta; on.ate = Math.round(e.min + (resta === "zangou" ? 4 : resta === "vazia" ? 10 : 18)); const d = ac[0] || ad[0];
  v.avisa({ zangou: "raio", vazia: "casinha", sairam: "porta", trabalho: "relogio" }[resta] || "lua", { zangou: v.nome(on.zangou) + " mandou vocês embora", trabalho: resta === "trabalho" && "Está quase na hora de " + v.nome(quemSai(v, 45)) + (v.ficha(quemSai(v, 45)).idade !== "adulto" ? " ir pra escola" : " ir trabalhar") + ": daqui a pouco vocês voltam", vazia: "A casa ficou vazia: daqui a pouco vocês voltam", sairam: "Não ficou nenhum adulto em casa: daqui a pouco vocês voltam", dormiram: d && d.nome + " pegou no sono: daqui a pouco vocês voltam", tarde: d && "Já é tarde e " + d.nome + " precisa dormir: daqui a pouco vocês voltam" }[resta], d || null);
}
