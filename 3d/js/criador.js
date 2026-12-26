// Casinha 3D · o criador de personagens: tela cheia, com a pessoa num palquinho e as escolhas ao lado. Só tela: as regras moram em fichas.js.
//  · criaFamilia() = família nova, do zero (devolve { L, lacos } ou nada, se voltou) · editaFamilia(G, manda, id) = muda quem já mora na casa ou traz gente nova
import { pequeno } from "./fases.js?v=13";
import { I } from "./icones.js?v=13";
import { novo, botao } from "./carteira.js?v=13";
import { Palco } from "./palco.js?v=13";
import { jeito, CABEM } from "./rua.js?v=13";
import { SO_ADULTO } from "./vizinhos.js?v=13";
import { som } from "./som.js?v=13";
import { guardado } from "./base.js?v=13";
import * as F from "./fichas.js?v=13";

const ABAS = [["quem", "Quem é", "balao", "corpo"], ["corpo", "Corpo", "mao", "corpo"], ["rosto", "Rosto", "piscada", "rosto"], ["cabelo", "Cabelo", "espelho", "rosto"], ["roupa", "Roupas", "camiseta", "corpo"], ["familia", "Família", "dois", "corpo"]];
let S = null; const D = () => document.getElementById("criador"), liga = (e, k, v) => e.setAttribute(k, v), ao = (f, o, a) => f.g === "a" ? a : o;
const eu = () => S.L.find(f => f.id === S.sel), veste = (f, n) => Object.assign({}, f.ap, f.roupas[n] || {}), copia = x => JSON.parse(JSON.stringify(x));

export function criaFamilia(de){ return abre({ L: de ? copia(de.L) : [F.sorteia()], lacos: de ? copia(de.lacos) : [], nova: true }); }
export async function editaFamilia(G, manda, id){
  const v = G.vida, q = F.daVida(v), antes = new Map(q.L.map(f => [f.id, JSON.stringify(f)])); G.criando = true; let r; try { r = await abre({ L: q.L, lacos: q.lacos, sel: id, casa: new Set(antes.keys()) }); } finally { G.criando = false; G.ant = 0; G.suja = 60; } if (!r) return;
  for (const f of r.L) if (antes.has(f.id) && JSON.stringify(f) !== antes.get(f.id)) manda({ t: "ficha", p: f.id, f }); for (const f of r.L) if (!antes.has(f.id)) manda({ t: "chega", f, l: r.lacos.filter(l => l.includes(f.id)) });
}
function abre(o){
  return new Promise(ok => {
    const d = D(); d.textContent = ""; S = Object.assign({ aba: "quem", look: 0, casa: null, pinta: [] }, o); if (!S.L.some(f => f.id === S.sel)) S.sel = S.L[0].id; const ini = JSON.stringify([S.L, S.lacos]);
    const esq = novo("div", "cPalco"), cv = novo("canvas"), gente = novo("div", "cGente"), dir = novo("div", "cLado"), h = novo("header"), t = novo("h2", "", o.nova ? "Criar a família" : "Mudar a família"), abas = novo("nav", "cAbas"), P = novo("div", "cPainel"), pe = novo("footer"), av = novo("p", "cAviso"), x = botao("fecha", "", () => sai(null)); t.id = "tcriador"; x.innerHTML = I(o.nova ? "volta" : "fecha"); liga(x, "aria-label", o.nova ? "Voltar" : "Fechar sem guardar"); av.setAttribute("role", "status"); liga(cv, "aria-label", "A pessoa que está sendo criada. Arraste pra girar"); cv.setAttribute("role", "img");
    if (o.nova) h.append(x, t); else h.append(t, x); h.classList.toggle("comvolta", !!o.nova); const certo = botao("cheio", o.nova ? "Escolher a casa" : "Guardar", () => { const e = falta(); if (e){ av.textContent = e; som.toque("nao"); return; } sai({ L: S.L, lacos: F.arrumaLacos(S.L, S.lacos) }); }); pe.append(av, certo); dir.append(h, abas, P, pe); esq.append(cv, gente); d.append(esq, dir);
    S.ui = { gente, abas, P, av }; try { d.showModal(); } catch (e){ d.setAttribute("open", ""); } d.tabIndex = -1; d.focus(); S.palco = new Palco(cv, guardado.le("qualidade") === "leve" || guardado.le("nivel") === "leve"); S.palco.faz("aceno"); let pergunta = false;
    const sai = r => { if (!r && !pergunta && JSON.stringify([S.L, S.lacos]) !== ini && (S.casa || S.L.length > 1)){ pergunta = true; av.textContent = "As mudanças se perdem. Toque de novo pra sair."; setTimeout(() => { pergunta = false; }, 5000); return; } S.palco.fecha(); d.oncancel = null; d.close(); d.textContent = ""; S = null; ok(r); }; d.oncancel = e => { e.preventDefault(); sai(null); };
    for (const [id, nome, ic] of ABAS){ const b = botao("", "", () => vai(id)); b.innerHTML = I(ic); b.append(novo("span", "", nome)); b.dataset.a = id; abas.append(b); } vai("quem");
  });
}
function falta(){ if (!S.L.some(f => f.idade === "adulto")) return "Precisa de pelo menos um adulto na casa."; const ruim = S.L.find(f => !f.nome || f.nome === "Sem nome"); if (ruim){ escolhe(ruim.id); vai("quem"); return "Falta um nome."; } const n = S.L.map(f => f.nome.toLowerCase()), i = n.findIndex((x, i) => n.indexOf(x) !== i); return i > 0 ? "Tem duas pessoas com o nome " + S.L[i].nome + "." : ""; }

// ---- quem está na tela
function vai(aba){ S.aba = aba; for (const b of S.ui.abas.children){ liga(b, "aria-pressed", b.dataset.a === aba); if (b.dataset.a === aba && S.ui.abas.scrollWidth > S.ui.abas.clientWidth) S.ui.abas.scrollLeft = b.offsetLeft - 60; } if (aba !== "roupa") S.look = 0; cena(); painel(); S.ui.P.scrollTop = 0; }
function cena(){ const p = S.palco; p.olha(ABAS.find(a => a[0] === S.aba)[3]); p.mostra(S.L.map(f => [f.id, veste(f, f.id === S.sel ? S.look : 0)]), S.sel, S.aba === "familia" && S.L.length > 1); lista(); }
function escolhe(id){ S.sel = id; S.look = 0; S.ui.av.textContent = ""; cena(); painel(); }
function lista(){
  const g = S.ui.gente, rolou = g.scrollLeft; g.textContent = ""; for (const f of S.L){ const b = botao("cPessoa", "", () => escolhe(f.id)), cv = novo("canvas"), p = novo("span", "porta"); p.append(cv); b.append(p, novo("b", "", f.nome || "Sem nome")); liga(b, "aria-pressed", f.id === S.sel); g.append(b); S.palco.amostra(cv, veste(f, 0), "cara"); }
  if (S.L.length < CABEM){ const b = botao("cPessoa mais", "", () => { S.ui.av.textContent = ""; const so = !S.L.some(f => f.idade === "adulto") || S.L.length < 2; nasce(so ? "adulto" : "crianca"); }), p = novo("span", "porta"); p.innerHTML = I("mais"); b.append(p, novo("b", "", "Mais alguém")); g.append(b); }
  g.scrollLeft = rolou; const s = g.querySelector("[aria-pressed=true]"); if (s && (s.offsetLeft < g.scrollLeft || s.offsetLeft + s.offsetWidth > g.scrollLeft + g.clientWidth)) g.scrollLeft = s.offsetLeft - (g.clientWidth - s.offsetWidth) / 2;
}
function nasce(idade){
  const par = S.lacos.find(l => l[2] === "casados") || S.lacos.find(l => l[2] === "namoro"), ad = S.L.filter(f => f.idade === "adulto" && f.fase !== "idoso"), pais = idade === "crianca" ? par ? [par[0], par[1]] : ad.slice(0, 1).map(f => f.id) : [], f = F.sorteia({ idade, usados: S.L.map(f => f.nome), pais: pais.map(id => S.L.find(f => f.id === id)) }); delete f.pais; const irmaos = S.lacos.filter(l => l[2] === "filho" && pais.includes(l[1])).map(l => l[0]); S.L.push(f);
  for (const p of pais) S.lacos = F.poeLaco(S.L, S.lacos, f.id, p, "filho"); for (const q of S.L) if (q !== f && !F.lacoEntre(S.lacos, f.id, q.id)) S.lacos = F.poeLaco(S.L, S.lacos, f.id, q.id, irmaos.includes(q.id) ? "irmaos" : "amigos"); S.sel = f.id; S.palco.faz("aceno"); som.toque("poe"); if (S.aba !== "quem") vai("quem"); else { cena(); painel(); }
}
// mudou alguma coisa: o corpo troca na hora e os botões se atualizam juntos
let espera = 0; function muda(fn){ const f = eu(); fn(f); S.palco.veste(f.id, veste(f, S.look)); for (const p of S.pinta) p(); clearTimeout(espera); espera = setTimeout(() => { if (S){ for (const p of S.pinta) if (p.foto) p.foto(); lista(); } }, 260); }

// ---- os controles
const bloco = (t, ...f) => { const s = novo("section"); if (t) s.append(novo("h3", "", t)); s.append(...f); S.ui.P.append(s); return s; };
function segmento(rotulo, L, le, poe){ const g = novo("div", "grupo"); g.style.gridTemplateColumns = L.map(([, n]) => `minmax(0, ${L.length > 4 ? n.length + 4 : 1}fr)`).join(" "); g.setAttribute("role", "group"); liga(g, "aria-label", rotulo); for (const [v, nome] of L) g.append(botao("", nome, () => poe(v))); const p = () => [...g.children].forEach((b, i) => liga(b, "aria-pressed", L[i][0] === le())); p(); S.pinta.push(p); return g; }
function cores(rotulo, L, le, poe, nada){
  const g = novo("div", "cCores"); g.setAttribute("role", "group"); liga(g, "aria-label", rotulo); if (nada){ const b = botao("cor semcor", "", () => poe(null)); liga(b, "aria-label", nada); b.title = nada; g.append(b); } L.forEach((c, i) => { const b = botao("cor", "", () => poe(c)); b.style.setProperty("--c", c); b.dataset.c = c; liga(b, "aria-label", `${rotulo}, cor ${i + 1} de ${L.length}`); g.append(b); });
  const o = novo("label", "cor outra"), i = novo("input"); i.type = "color"; liga(i, "aria-label", rotulo + ", outra cor"); i.addEventListener("input", () => poe(i.value)); o.append(i); g.append(o); const p = () => { const v = le(); let on = !v && !!nada; for (const b of g.children){ if (b === o) continue; const x = b.dataset.c ? b.dataset.c === v : !v; liga(b, "aria-pressed", x); on = on || x; } o.classList.toggle("on", !on && !!v); if (v){ o.style.setProperty("--c", v); i.value = v; } }; p(); S.pinta.push(p); return g;
}
function grade(rotulo, L, le, poe, prova, foco){
  const g = novo("div", "cGrade"); g.setAttribute("role", "group"); liga(g, "aria-label", rotulo); const cvs = L.map(([v, nome]) => { const b = botao("cPeca", "", () => poe(v)), cv = novo("canvas"); cv.width = cv.height = 2; b.append(cv, novo("span", "", nome)); g.append(b); return cv; }), p = () => [...g.children].forEach((b, i) => liga(b, "aria-pressed", L[i][0] === le())); let ant = []; p.foto = () => L.forEach(([v], i) => { const ap = prova(v), t = JSON.stringify(ap); if (t !== ant[i]){ ant[i] = t; S.palco.amostra(cvs[i], ap, foco); } }); p(); p.foto(); S.pinta.push(p); return g;
}
function chave(nome, le, poe){ const b = botao("chave", "", () => poe(!le())); b.append(novo("span", "", nome), novo("i")); b.setAttribute("role", "switch"); const p = () => liga(b, "aria-checked", !!le()); p(); S.pinta.push(p); return b; }

function painel(){ S.ui.P.textContent = ""; S.pinta = []; PAINEL[S.aba](eu()); }
const PAINEL = {
  quem(f){
    const fixo = S.casa && S.casa.has(f.id), l = novo("label", "campo"), i = novo("input"); i.type = "text"; i.maxLength = F.NOME_MAX; i.value = f.nome; i.autocomplete = "off"; i.spellcheck = false; i.addEventListener("input", () => { eu().nome = F.limpaNome(i.value); S.ui.av.textContent = ""; clearTimeout(espera); espera = setTimeout(() => S && lista(), 300); }); l.append(novo("span", "", "Nome"), i);
    const dado = botao("leve comic", "", () => { const n = F.sorteia({ id: f.id, idade: f.fase === "idoso" ? "idoso" : f.idade, usados: S.L.map(q => q.nome) }); if (fixo) n.nome = eu().nome; S.L[S.L.findIndex(q => q.id === f.id)] = fixo ? Object.assign(n, { tracos: eu().tracos }) : n; delete n.pais; S.palco.faz("viva", 1); som.toque("pinta"); cena(); painel(); }); dado.innerHTML = I("blocos") + "<span>Sortear</span>"; const s = bloco("", l, dado); s.classList.add("cNome");
    if (fixo) bloco("Idade", novo("p", "miudo", "A idade de quem já mora aqui muda com o tempo do jogo.")); else bloco("Idade", segmento("Idade", [["bebe", "Bebê"], ["crianca", "Criança"], ["jovem", "Adolescente"], ["adulto", "Adult" + ao(f, "o", "a")], ["idoso", "Idos" + ao(f, "o", "a")]], () => eu().fase === "idoso" ? "idoso" : eu().idade, v => idade(v)));
    bloco("Corpo", segmento("Corpo", [["f", "Feminino"], ["m", "Masculino"]], () => eu().ap.corpo, v => { if (eu().ap.corpo === v) return; muda(f => { f.ap.corpo = v; f.g = v === "m" ? "o" : "a"; if (v === "m") delete f.ap.cilios; else { f.ap.cilios = 1; delete f.ap.barba; delete f.ap.bigode; } }); painel(); }));
    bloco("Tratar por", segmento("Tratar por", [["a", "Ela"], ["o", "Ele"]], () => eu().g, v => { eu().g = v; painel(); }));
    const T = F.jeitosDe(f.idade), g = novo("div", "cJeitos"), diz = novo("p", "miudo"), max = Math.max(F.MAX_JEITOS, fixo ? f.tracos.length : 0), conta = n => n >= max ? "Pra trocar, tire um dos escolhidos." : `Escolha até ${max}.`; diz.textContent = conta(f.tracos.length);
    for (const t of T){ const b = botao("", jeito(f, t), () => { const q = eu(), tem = q.tracos.includes(t); if (tem) q.tracos = q.tracos.filter(x => x !== t); else if (q.tracos.length >= max){ diz.textContent = "Já são " + max + ". Tire um pra pôr esse."; return som.toque("nao"); } else if (!F.combinam(q.tracos, t)){ diz.textContent = jeito(q, t) + " não combina com o que já foi escolhido."; return som.toque("nao"); } else q.tracos = [...q.tracos, t]; diz.textContent = tem ? conta(q.tracos.length) : jeito(q, t) + ". " + F.DIZ[t]; som.toque("clique"); p(); }); b.dataset.t = t; b.title = F.DIZ[t]; g.append(b); } const p = () => { for (const b of g.children) liga(b, "aria-pressed", eu().tracos.includes(b.dataset.t)); }; p(); diz.setAttribute("role", "status"); bloco("Jeito de ser", diz, g);
    const v = segmento("Voz", [[-1, "Grave"], [0, "Média"], [1, "Aguda"]], () => eu().voz, x => { eu().voz = x; for (const p of S.pinta) p(); som.dizOi(eu()); S.palco.faz("aceno"); }); bloco("Voz", v);
    if (S.L.length > 1 && !fixo) bloco("", botao("leve", "Tirar " + (f.nome || "essa pessoa") + " da família", () => { S.L = S.L.filter(q => q.id !== f.id); S.lacos = F.arrumaLacos(S.L, S.lacos); som.toque("derruba"); escolhe(S.L[0].id); }));
  },
  corpo(f){
    bloco("Tom de pele", cores("Tom de pele", F.PELE, () => eu().ap.pele, v => muda(f => { f.ap.pele = v; }))); if (pequeno(f)) return bloco("", novo("p", "miudo", f.idade === "bebe" ? "Precisa de um berço, e de um adulto sempre por perto." : "Altura e porte aparecem quando a criança crescer."));
    bloco("Porte", grade("Porte", F.PORTES, () => eu().ap.porte || "", v => muda(f => { if (v) f.ap.porte = v; else delete f.ap.porte; }), v => Object.assign(veste(eu(), 0), { porte: v || undefined }), "corpo"));
    const i = novo("input"), l = novo("label", "cRegua"); i.type = "range"; i.min = 90; i.max = 109; i.value = Math.round((f.ap.alt || 1) * 100); i.addEventListener("input", () => muda(f => { f.ap.alt = i.value / 100; })); liga(i, "aria-label", "Altura"); l.append(novo("span", "", "Baix" + ao(f, "o", "a")), i, novo("span", "", "Alt" + ao(f, "o", "a"))); bloco("Altura", l);
  },
  rosto(f){
    const ap = k => [() => eu().ap[k] || null, v => muda(f => { if (v) f.ap[k] = v; else delete f.ap[k]; })]; bloco("Cor dos olhos", cores("Cor dos olhos", F.OLHO, () => eu().ap.olho, v => muda(f => { f.ap.olho = v; }))); bloco("", chave("Cílios marcados", () => eu().ap.cilios, v => muda(f => { if (v) f.ap.cilios = 1; else delete f.ap.cilios; })));
    bloco("Óculos", cores("Óculos", ["#2b2440", "#8c4a6b", "#f2b441", "#d94f70", "#2f8f8a", "#c0c6d2"], ...ap("oculos"), "Sem óculos")); bloco("Brincos", cores("Brincos", ["#f2b441", "#c0c6d2", "#ef7f6d", "#5fc4b5", "#d94f70", "#fff6ea"], ...ap("brinco"), "Sem brincos"));
    if (f.idade === "adulto") bloco("Barba e bigode", grade("Barba e bigode", [["", "Sem barba"], ["bigode", "Bigode"], ["barba", "Barba"], ["os dois", "Os dois"]], () => { const a = eu().ap; return a.barba && a.bigode ? "os dois" : a.barba ? "barba" : a.bigode ? "bigode" : ""; }, v => muda(f => pelo(f.ap, v)), v => pelo(veste(eu(), 0), v), "cara"));
  },
  cabelo(){
    bloco("Corte", grade("Corte", F.CABELOS, () => eu().ap.cabelo.t, v => muda(f => { f.ap.cabelo.t = v; }), v => { const a = veste(eu(), 0); return Object.assign(a, { cabelo: Object.assign({}, a.cabelo, { t: v }), chapeu: null }); }, "cara")); bloco("Cor", cores("Cor do cabelo", F.CABELO, () => eu().ap.cabelo.c, v => muda(f => { f.ap.cabelo.c = v; for (const k of ["barba", "bigode"]) if (f.ap[k]) f.ap[k] = v; })));
    bloco("Elástico e enfeites", cores("Elástico e enfeites", F.PANO, () => eu().ap.cabelo.laco, v => muda(f => { f.ap.cabelo.laco = v; })), novo("p", "miudo", "Aparece no rabo, no coque, nos puffs, nas tranças e nos dreads."));
  },
  roupa(){
    const R = f => S.look ? f.roupas[S.look] : f.ap, r = () => R(eu()), t = () => r().cima.manga === "longa" ? "longa" : r().cima.t, poe = fn => muda(f => fn(R(f))); bloco("", segmento("Conjunto de roupa", [[0, "Roupa 1"], [1, "Roupa 2"], [2, "Roupa 3"]], () => S.look, v => { S.look = v; cena(); painel(); }), novo("p", "miudo", "No jogo, a troca é no guarda-roupa."));
    const peca = (R, v) => { const c = R.cima, n = { t: v === "longa" ? "camiseta" : v, c: c.c }; if (v === "longa") n.manga = "longa"; if (["vestido", "macacao", "jaqueta"].includes(v)) n.c2 = c.c2 || "#fff6ea"; for (const k of ["listra", "gola", "estampa"]) if (c[k]) n[k] = c[k]; R.cima = n; return R; };
    bloco("Parte de cima", grade("Parte de cima", F.CIMAS, t, v => { poe(R => peca(R, v)); painel(); }, v => peca(Object.assign({}, veste(eu(), S.look), { chapeu: null }), v), "cima")); bloco("Cor", cores("Cor da parte de cima", F.PANO, () => r().cima.c, v => poe(R => { R.cima = Object.assign({}, R.cima, { c: v }); })));
    if (["vestido", "macacao", "jaqueta"].includes(r().cima.t)) bloco({ vestido: "Faixa da cintura", macacao: "Blusa por baixo", jaqueta: "Camiseta por baixo" }[r().cima.t], cores("Segunda cor", F.PANO, () => r().cima.c2, v => poe(R => { R.cima = Object.assign({}, R.cima, { c2: v }); })));
    if (!["jaqueta"].includes(r().cima.t)){ const det = () => ["listra", "estampa", "gola"].find(k => r().cima[k]) || ""; const troca = (v, c) => poe(R => { const n = Object.assign({}, R.cima); for (const k of ["listra", "estampa", "gola"]) delete n[k]; if (v) n[v] = c || (n.c === "#fff6ea" ? "#ef7f6d" : "#fff6ea"); R.cima = n; }); bloco("Detalhe", segmento("Detalhe", [["", "Lisa"], ["listra", "Listra"], ["estampa", "Coração"], ["gola", "Gola"]], det, v => { troca(v, r().cima[det()]); painel(); })); if (det()) bloco("Cor do detalhe", cores("Cor do detalhe", F.PANO, () => r().cima[det()], v => troca(det(), v))); }
    if (!["vestido", "macacao"].includes(r().cima.t)){ bloco("Parte de baixo", grade("Parte de baixo", F.BAIXOS, () => r().baixo.t, v => poe(R => { R.baixo = Object.assign({}, R.baixo, { t: v }); }), v => { const a = veste(eu(), S.look); return Object.assign({}, a, { baixo: Object.assign({}, a.baixo, { t: v }) }); }, "pernas")); bloco("Cor", cores("Cor da parte de baixo", F.PANO, () => r().baixo.c, v => poe(R => { R.baixo = Object.assign({}, R.baixo, { c: v }); delete R.baixo.cinto; }))); }
    bloco("Sapato", cores("Sapato", F.PANO, () => r().sapato, v => poe(R => { R.sapato = v; }))); bloco("Meia", cores("Meia", F.PANO, () => r().meia, v => poe(R => { R.meia = v; }), "Sem cor: meia branca"));
    const ch = (R, v) => { R.chapeu = v ? { t: v, c: R.chapeu ? R.chapeu.c : v === "palha" ? "#e9d8bd" : "#ef7f6d", fita: R.chapeu ? R.chapeu.fita : "#fff6ea" } : null; return R; }; bloco("Chapéu", grade("Chapéu", F.CHAPEUS, () => r().chapeu ? r().chapeu.t : "", v => { poe(R => ch(R, v)); painel(); }, v => ch(Object.assign({}, veste(eu(), S.look)), v), "cara")); if (r().chapeu) bloco("Cor do chapéu", cores("Cor do chapéu", F.PANO, () => r().chapeu.c, v => poe(R => { R.chapeu = Object.assign({}, R.chapeu, { c: v }); })));
  },
  familia(f){
    if (S.L.length < 2) return bloco("", novo("p", "", "Ainda só tem uma pessoa. Com mais alguém, aqui vocês dizem o que cada um é do outro.")); bloco("", novo("p", "miudo", "O que cada pessoa é de " + f.nome + ".")).classList.add("cDica");
    for (const q of S.L) if (q !== f){
      const s = novo("label", "cLaco"), p = novo("span", "porta"), cv = novo("canvas"), x = novo("select"), preso = S.casa && S.casa.has(f.id) && S.casa.has(q.id), l = F.lacoEntre(S.lacos, f.id, q.id) || [f.id, q.id, "colegas"], agora = l[2] === "filho" ? l[0] === f.id ? "mae" : "filho" : l[2], O = [["casados", "Casad" + ao(q, "o", "a") + " com " + f.nome], ["namoro", "Namorad" + ao(q, "o", "a")], ["mae", ao(q, "Pai", "Mãe")], ["filho", "Filh" + ao(q, "o", "a")], ["irmaos", ao(q, "Irmão", "Irmã")], ["amigos", "Amig" + ao(q, "o", "a")], ["colegas", "Só divide a casa"]]; p.append(cv); S.palco.amostra(cv, veste(q, 0), "cara");
      const args = v => v === "mae" ? [f.id, q.id, "filho"] : v === "filho" ? [q.id, f.id, "filho"] : [f.id, q.id, v]; for (const [v, nome] of O){ const m = v === agora ? "" : F.trava(S.L, S.lacos, ...args(v)), op = novo("option", "", nome + (m ? " (" + m.toLowerCase() + ")" : "")); op.value = v; op.disabled = !!m; x.append(op); } x.value = agora; x.disabled = !!preso; x.addEventListener("change", () => { S.lacos = F.poeLaco(S.L, S.lacos, ...args(x.value)); som.toque("clique"); painel(); }); const n = novo("div"); n.append(novo("b", "", q.nome), x); if (preso) n.append(novo("small", "", "Isso muda vivendo, não aqui.")); s.append(p, n); S.ui.P.append(s);
    }
  }
};
function pelo(ap, v){ delete ap.barba; delete ap.bigode; const c = ap.cabelo.c; if (v === "barba" || v === "os dois") ap.barba = c; if (v === "bigode" || v === "os dois") ap.bigode = c; return ap; }
function idade(v){
  const f = eu(), era = f.fase === "idoso" ? "idoso" : f.idade; if (era === v) return; const i = S.L.indexOf(f); let n = copia(f); n.idade = v === "idoso" ? "adulto" : v; n.ap.idade = v === "bebe" || v === "crianca" ? v : "adulto"; delete n.ap.jovem; n.ap.alt = v === "jovem" ? .93 : era === "jovem" ? 1 : n.ap.alt; if (v !== "adulto" && v !== "idoso") for (const k of ["barba", "bigode"]) delete n.ap[k]; delete n.fase; delete n.ap.idoso; if (v !== "adulto" && v !== "idoso") n.tracos = n.tracos.filter(t => !SO_ADULTO.includes(t)); if (era === "idoso" && f.corAntes){ n.ap.cabelo.c = f.corAntes; } if (v === "idoso"){ const c = n.ap.cabelo.c; F.grisalha(n); n = F.limpa(n); n.corAntes = c; } else { n = F.limpa(n); } S.L[i] = n; S.lacos = F.arrumaLacos(S.L, S.lacos); for (const q of S.L) if (q !== n && !F.lacoEntre(S.lacos, n.id, q.id)) S.lacos = F.poeLaco(S.L, S.lacos, n.id, q.id, "amigos"); cena(); painel();
}
