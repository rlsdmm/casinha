// Casinha 3D · as fichas que o jogador cria: o que pode, como limpar o que chega de fora, e como uma ficha entra na vida. Só regra, sem desenho.
//  · ficha = { id, nome, idade, fase, tracos, ap, roupas, g: "a" ou "o" (como tratar), voz: -1, 0 ou 1, rv: quantas vezes já foi mudada }
//  · laços = [[a, b, tipo]] · casados, namoro, irmaos, amigos, colegas · filho = a é filho(a) de b
import { hash } from "./base.js?v=19";
import { par, parentesco, lacoDe, podeAmar } from "./lacos.js?v=19";
import { geraPessoa, mix, JEITOS, NAO_JUNTO, SO_ADULTO } from "./vizinhos.js?v=19";
import { troca } from "./idades.js?v=19";
import { CABEM } from "./rua.js?v=19";

export const CABELOS = [["curto", "Curto"], ["raspado", "Raspado"], ["franja", "Franja"], ["moicano", "Moicano"], ["cacheado", "Cacheado"], ["black", "Black"], ["chanel", "Chanel"], ["rabo", "Rabo"], ["coque", "Coque"], ["puffs", "Dois puffs"], ["trancas", "Tranças"], ["dreads", "Dreads"], ["longo", "Longo"], ["ondulado", "Ondulado"], ["cachos", "Cachos longos"], ["careca", "Careca"]];
export const CIMAS = [["camiseta", "Camiseta"], ["longa", "Manga longa"], ["regata", "Regata"], ["moletom", "Moletom"], ["jaqueta", "Jaqueta"], ["vestido", "Vestido"], ["macacao", "Macacão"]], BAIXOS = [["calca", "Calça"], ["short", "Short"], ["saia", "Saia"]], CHAPEUS = [["", "Nenhum"], ["bone", "Boné"], ["pescador", "Bucket"], ["palha", "Palha"]];
export const PORTES = [["magro", "Magro"], ["", "Médio"], ["forte", "Forte"], ["cheio", "Cheio"]], MAX_JEITOS = 3, NOME_MAX = 14;
export const PELE = ["#f8dcc4", "#f4cfb0", "#efc49c", "#e0a67c", "#c98f62", "#b67a4e", "#a66b44", "#8a5536", "#6e4631", "#54342a"], CABELO = ["#1f181d", "#33211c", "#5c3524", "#8a4e2e", "#b9592f", "#d3a765", "#e8cf9a", "#ded8dc", "#7a3f5c", "#4f6b9e", "#d94f70", "#5fc4b5"], OLHO = ["#3a2230", "#5c3a24", "#7a5a2e", "#3f6b45", "#3d6a94", "#5b6478"];
export const PANO = ["#fff6ea", "#33384f", "#ef7f6d", "#d94f70", "#ffc233", "#ef8a3a", "#5fae7c", "#5fc4b5", "#2f8f8a", "#8fd0f0", "#4f6fb0", "#8d74c4", "#ffd6e4", "#8f5f41", "#e9d8bd", "#5a5f7a"];
export const DIZ = { romantico: "Gosta de beijo, abraço e dança a dois.", preguicoso: "Prefere sofá e televisão. Cansa mais rápido.", cozinheiro: "Vive na cozinha e quase nunca queima nada.", organizado: "Limpa, seca e conserta sem ninguém pedir.", bagunceiro: "Suja mais e quebra mais.", brincalhao: "Vive de piada e videogame.", caseiro: "Feliz em casa, sem precisar de muito.", aventureiro: "Cansa de ficar parado e topa tudo.", artista: "Adora pintar e tocar.", nerd: "Lê, conserta coisas e olha estrelas.", dorminhoco: "Precisa dormir mais que os outros.", comilao: "Sente fome antes de todo mundo.", sociavel: "Precisa de gente por perto.", timido: "Fica bem sem companhia.", jardineiro: "Cuida das plantas por gosto.", fofoqueiro: "Sabe de tudo e conta pra todos.", rabugento: "Reclama, provoca e fala na lata.", paquerador: "Joga charme até quando não devia.", ciumento: "Sofre quando vê o par com outra pessoa." };

// doce preferido: quem ganha o seu fica bem mais feliz. A canela só entra pra quem gosta dela
export const DOCES = { algodao: "Algodão doce", arroz: "Arroz doce sem canela", canela: "Arroz doce com canela", brigadeiro: "Brigadeiro" };
const COR = /^#[0-9a-f]{6}$/i, cor = (c, p) => typeof c === "string" && COR.test(c) ? c.toLowerCase() : p, um = (x, L, p) => L.some(l => l[0] === x) ? x : p;
export const limpaNome = t => String(t == null ? "" : t).replace(/[<>&"|%$`\\\u0000-\u001f\u200b-\u200f\u2028-\u202e]/g, "").replace(/\s+/g, " ").trim().slice(0, NOME_MAX).trim();
export const combinam = (T, t) => !NAO_JUNTO.some(([a, b]) => (t === a && T.includes(b)) || (t === b && T.includes(a)));
export const jeitosDe = idade => idade !== "adulto" ? JEITOS.filter(t => !SO_ADULTO.includes(t)) : JEITOS;
export const limpaJeitos = (T, idade) => { const r = [], ok = jeitosDe(idade); for (const t of Array.isArray(T) ? T : []) if (ok.includes(t) && !r.includes(t) && combinam(r, t)) r.push(t); return r; };

function roupa(R){ // uma roupa completa, só com o que o desenho conhece
  const c0 = R.cima || {}, b0 = R.baixo || {}, t = um(c0.t, CIMAS, "camiseta"), cima = { t: t === "longa" ? "camiseta" : t, c: cor(c0.c, "#5fc4b5") }; if (t === "longa" || (c0.manga === "longa" && t === "camiseta")) cima.manga = "longa"; if (["vestido", "macacao", "jaqueta"].includes(t)) cima.c2 = cor(c0.c2, "#fff6ea"); for (const k of ["listra", "gola", "estampa"]) if (c0[k] && cor(c0[k])) cima[k] = cor(c0[k]); if (c0.dentro) cima.dentro = 1;
  const r = { cima, baixo: { t: um(b0.t, BAIXOS, "calca"), c: cor(b0.c, "#3b4a7a") }, sapato: cor(R.sapato, "#fff6ea"), sola: cor(R.sola, "#fff6ea"), meia: R.meia ? cor(R.meia, "#fff6ea") : null, chapeu: null }; if (R.chapeu && CHAPEUS.some(x => x[0] === (R.chapeu.t || "pescador"))) r.chapeu = { t: R.chapeu.t || "pescador", c: cor(R.chapeu.c, "#e9d8bd"), fita: R.chapeu.fita ? cor(R.chapeu.fita, "#ef7f6d") : null }; if (b0.cinto && cor(b0.cinto)) r.baixo.cinto = cor(b0.cinto); return r;
}
// tudo que chega (do criador, do outro aparelho) passa por aqui: nada que o desenho não conheça entra na família
export function limpa(f, era){
  const idade = ["bebe", "crianca", "jovem"].includes(f.idade) ? f.idade : "adulto", jv = idade === "jovem", idoso = idade === "adulto" && f.fase === "idoso", a = f.ap || {}, cr = idade === "crianca" || idade === "bebe", R = Array.isArray(f.roupas) ? f.roupas : [{}], cb = a.cabelo || {};
  const ap = { idade: jv ? "adulto" : idade, corpo: a.corpo === "m" ? "m" : "f", pele: cor(a.pele, PELE[4]), olho: cor(a.olho, OLHO[0]), cabelo: { t: um(cb.t, CABELOS, "curto"), c: cor(cb.c, CABELO[1]), laco: cor(cb.laco, "#ef7f6d") } }; if (a.cilios) ap.cilios = 1; for (const k of ["oculos", "brinco", "relogio"]) if (a[k] && cor(a[k])) ap[k] = cor(a[k]); if (!cr){ for (const k of ["barba", "bigode"]) if (a[k]) ap[k] = cor(a[k], ap.cabelo.c); ap.alt = Math.round((jv ? Math.min(.97, Math.max(.88, +a.alt || .93)) : Math.min(1.09, Math.max(.9, +a.alt || 1))) * 1000) / 1000; if (jv) ap.jovem = 1; if (["magro", "forte", "cheio"].includes(a.porte)) ap.porte = a.porte; } if (idoso) ap.idoso = 1;
  const roupas = [0, 1, 2].map(i => roupa(Object.assign({}, a, R[i] || {}))); Object.assign(ap, roupas[0]); roupas[0] = {};
  const n = Object.assign({}, era || {}, { id: String(f.id), nome: limpaNome(f.nome) || "Sem nome", idade, tracos: limpaJeitos(f.tracos, idade).slice(0, Math.max(MAX_JEITOS, era ? era.tracos.length : 0)), ap, roupas, g: f.g === "o" ? "o" : "a", voz: [-1, 0, 1].includes(f.voz) ? f.voz : 0 }); if (idoso) n.fase = "idoso"; else delete n.fase; delete n.comeca; const dc = (Array.isArray(f.doces) ? f.doces : []).filter((d, i, L) => DOCES[d] && L.indexOf(d) === i).slice(0, 2); if (dc.length) n.doces = dc; else delete n.doces; return n;
}
let conta = 0; const novoId = () => "e" + Date.now().toString(36) + (++conta).toString(36);
// alguém sorteado, pra servir de ponto de partida
export function sorteia(o = {}){
  const id = o.id || novoId(), idade = o.idade === "idoso" || !o.idade ? "adulto" : o.idade, peq = idade === "crianca" || idade === "bebe", f = geraPessoa(id, Math.floor(Math.random() * 2 ** 31), { idade: peq ? "crianca" : undefined, corpo: o.corpo, pais: o.pais && o.pais.length ? o.pais : undefined, usados: new Set(o.usados || []) }); f.g = f.ap.corpo === "m" ? "o" : "a"; f.ap.olho = OLHO[hash(id + "olho" + Math.random()) % OLHO.length]; if (o.idade === "idoso") grisalha(f); f.voz = 0; f.idade = idade; if (idade === "bebe") f.tracos = f.tracos.slice(0, 1); if (idade === "jovem"){ f.ap.alt = +(.91 + Math.random() * .04).toFixed(3); f.ap.porte = "magro"; for (const k of ["barba", "bigode"]) delete f.ap[k]; f.tracos = f.tracos.filter(t => !SO_ADULTO.includes(t)); } return limpa(f);
}
export function grisalha(f){ f.fase = "idoso"; f.ap.idoso = 1; const cz = c => mix(c, "#ded8dc", .72); f.ap.cabelo = Object.assign({}, f.ap.cabelo, { c: cz(f.ap.cabelo.c) }); for (const k of ["barba", "bigode"]) if (f.ap[k]) f.ap[k] = f.ap.cabelo.c; return f; }

// ---- laços. O parentesco mora em "pais"; irmão sem mãe nem pai no jogo ganha um antepassado que só existe no papel
export const LACOS = { casados: "Casados", namoro: "Namorados", filho: "Filho", irmaos: "Irmãos", amigos: "Amigos", colegas: "Só dividem a casa" };
const COMECO = { casados: { am: 74, ro: 78, casal: true, laco: "casados" }, namoro: { am: 62, ro: 60, casal: true, laco: "namoro" }, filho: { am: 70, ro: 0 }, irmaos: { am: 60, ro: 0 }, amigos: { am: 46, ro: 0 }, colegas: { am: 14, ro: 0 } };
export function comPais(L, lacos){ // devolve as fichas com "pais" refeito a partir dos laços
  const g = new Map(L.map(f => [f.id, f.id])), raiz = x => { while (g.get(x) !== x) x = g.get(x); return x; }; for (const [a, b, t] of lacos) if (t === "irmaos" && g.has(a) && g.has(b)) g.set(raiz(a), raiz(b)); const dentro = new Set(L.map(f => f.id)), n = new Map(); for (const f of L) n.set(raiz(f.id), (n.get(raiz(f.id)) || 0) + 1);
  return L.map(f => { const fora = (f.pais || []).filter(q => !dentro.has(q) && !q.startsWith("x")), meus = lacos.filter(l => l[2] === "filho" && l[0] === f.id).map(l => l[1]).slice(0, 2), p = [...new Set([...meus, ...fora])]; if (n.get(raiz(f.id)) > 1) p.push("x" + raiz(f.id)); const o = Object.assign({}, f); if (p.length) o.pais = p; else delete o.pais; return o; });
}
// o que não pode, em palavras. "" = pode
export function trava(L, lacos, a, b, t){
  const de = id => L.find(f => f.id === id), A = de(a), B = de(b), ad = f => f.idade === "adulto"; if (!A || !B) return "Falta alguém";
  if (t === "casados" || t === "namoro"){ if (!ad(A) || !ad(B)) return "Só entre adultos"; if (lacos.some(l => (l[2] === "casados" || l[2] === "namoro") && !(l.includes(a) && l.includes(b)) && (l.includes(a) || l.includes(b)))) return "Já tem par"; const F = comPais(L, lacos.filter(l => !(l.includes(a) && l.includes(b)))), f = id => F.find(q => q.id === id); return podeAmar(f, a, b) ? "" : "São da mesma família"; }
  if (t === "filho"){ if (!ad(B)) return "Só adulto pode ter filho"; if (B.fase !== "idoso" && ad(A) && A.fase === "idoso") return "Não combina com a idade"; if (lacos.filter(l => l[2] === "filho" && l[0] === a && l[1] !== b).length > 1) return "Já tem mãe e pai aqui"; const sobe = (x, n) => n < 8 && lacos.some(l => l[2] === "filho" && l[0] === x && (l[1] === a || sobe(l[1], n + 1))); if (sobe(b, 0)) return "Viraria a própria família ao contrário"; }
  if (t === "filho" || t === "irmaos"){ const F = comPais(L, [...lacos.filter(l => !(l.includes(a) && l.includes(b))), [a, b, t]]), f = id => F.find(q => q.id === id); if (lacos.some(l => (l[2] === "casados" || l[2] === "namoro") && !(l.includes(a) && l.includes(b)) && parentesco(f, l[0], l[1]))) return "Deixaria um casal na mesma família"; } return "";
}
export const lacoEntre = (lacos, a, b) => lacos.find(l => (l[0] === a && l[1] === b) || (l[0] === b && l[1] === a));
export function poeLaco(L, lacos, a, b, t){ return trava(L, lacos, a, b, t) ? lacos : [...lacos.filter(l => !(l.includes(a) && l.includes(b))), [a, b, t]]; }
// se alguém mudou de idade ou saiu, o que não vale mais cai
export function arrumaLacos(L, lacos){ let r = []; for (const l of lacos) if (L.some(f => f.id === l[0]) && L.some(f => f.id === l[1])) r = poeLaco(L, r, ...l); return r; }
// a família de agora, lida de volta no formato do criador
export function daVida(v){
  const L = v.e.fam.map(id => v.ficha(id)).filter(Boolean), r = [], f = id => v.ficha(id); L.forEach((A, i) => L.slice(i + 1).forEach(B => { const R = v.e.rel[par(A.id, B.id)], c = R && R.casal && lacoDe(R); if (c) return r.push([A.id, B.id, c === "namoro" ? "namoro" : "casados"]); if ((A.pais || []).includes(B.id)) return r.push([A.id, B.id, "filho"]); if ((B.pais || []).includes(A.id)) return r.push([B.id, A.id, "filho"]); if (/^irm/.test(parentesco(f, A.id, B.id))) return r.push([A.id, B.id, "irmaos"]); r.push([A.id, B.id, R && R.am >= 35 ? "amigos" : "colegas"]); })); return { L: L.map(x => limpa(x)), lacos: r };
}

// ---- a família nova entra no estado
const QUINTAL = [[6.5, 10.3, 0], [5.5, 10.6, .4], [7.5, 10.6, -.4], [4.6, 10.2, .7], [8.4, 10.2, -.7], [6.5, 9.5, 0]];
export function familiaNova(q){ const L = comPais(q.L.map(f => limpa(f)), arrumaLacos(q.L, q.lacos)); return L.map((f, i) => Object.assign(f, { comeca: { x: QUINTAL[i % 6][0], z: QUINTAL[i % 6][1], ry: QUINTAL[i % 6][2] } })); }
export function nasce(e, L, lacos){ // depois de Vida.nova(L): as fichas vão morar na família guardada
  for (const f of L){ const g = Object.assign({}, f); delete g.comeca; e.fic[f.id] = g; } for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++){ const l = lacoEntre(lacos, L[i].id, L[j].id); e.rel[par(L[i].id, L[j].id)] = Object.assign({ mag: 0, con: 1, casal: false }, COMECO[l ? l[2] : "colegas"]); } return e;
}
export function aplicar(v, c){
  if (c.t === "ficha"){ const era = v.ficha(c.p); if (!era || !v.e.fam.includes(c.p) || !c.f) return false; const n = limpa(Object.assign({}, c.f, { id: c.p, idade: era.idade, fase: era.fase }), era); if (era.ap.idoso) n.ap.idoso = 1; if (era.ap.barriga) n.ap.barriga = era.ap.barriga; n.rv = (era.rv || 0) + 1; v.e.fic[c.p] = n; troca(v, c.p); return true; }
  const e = v.e, R = v.rua, id = c.f && String(c.f.id); if (!R || !/^e[0-9a-z]{4,20}$/.test(id) || v.ficha(id) || e.p[id]) return false; if (e.onde || e.fam.length >= CABEM || e.fogo || !R.aberto()){ v.avisa("casinha", e.onde ? "Pra chegar gente nova, voltem pra casa primeiro" : e.fogo ? "Agora não: tem fogo em casa" : e.fam.length >= CABEM ? "Não cabe mais gente nessa casa" : "Tem alguma coisa tapando o portão", null); return false; }
  const f = limpa(c.f), L = [...e.fam.map(q => v.ficha(q)), f]; let l = daVida(v).lacos; for (const x of Array.isArray(c.l) ? c.l : []) if (Array.isArray(x) && COMECO[x[2]] && (x[0] === id || x[1] === id) && (x[0] === id ? e.fam.includes(x[1]) : e.fam.includes(x[0]))) l = poeLaco(L, l, x[0], x[1], x[2]);
  const P = comPais(L, l); for (const q of P){ const w = v.ficha(q.id); if (q.id === id || JSON.stringify(w.pais || []) !== JSON.stringify(q.pais || [])){ if (q.id === id) e.fic[id] = q; else { e.fic[q.id] = Object.assign({}, w, { pais: q.pais || [] }); troca(v, q.id); } } }
  const p = R.vemMorar(f); if (!p){ delete e.fic[id]; return false; } for (const q of e.fam) if (q !== id){ const x = lacoEntre(l, id, q); Object.assign(v.rel(id, q), { mag: 0, con: 1, casal: false }, COMECO[x ? x[2] : "colegas"]); } v.avisa("casinha", f.nome + " está chegando pra morar com vocês!", p); R.noticia("casinha", f.nome + " se mudou pra casa de vocês", [id]); return true;
}
