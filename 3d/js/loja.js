// Casinha 3D · a janela da loja da família: abrir uma, repor o estoque, escolher o preço, a equipe e ver como foram os dias.
import { I } from "./icones.js?v=15";
import { reais } from "./precos.js?v=15";
import { novo, botao, base, guarda } from "./carteira.js?v=15";
import * as NG from "./negocio.js?v=15";
import * as EC from "./economia.js?v=15";
import { podeEmprego, ondeEsta } from "./empregos.js?v=15";
import { clamp } from "./base.js?v=15";

const D = () => document.getElementById("trabalho"), { TIPOS } = NG, SEM = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];
let o = null, tela = null; // tela = [qual, chave, o que está escolhido]
const chave = v => JSON.stringify([Math.round(v.saldo), v.e.neg, v.e.eco && v.e.eco.d, v.e.trab, NG.aberta(v), v.e.onde && v.e.onde.casa, v.e.fam.map(id => !!v.e.p[id].fora)]);
export function abreLoja(opcoes){ o = opcoes; NG.veste(o.vida); tela = null; mostra(); }
const mostra = () => { const v = o.vida; if (!v.e.din) return; v.e.neg ? geral() : escolher(); };
// o jogo continua atrás da janela: as vendas aparecem na hora
export function pintaLoja(){ if (!tela || !D().open) return; const v = o.vida; if (!v.e.din) return D().close(); if (tela[1] === chave(v) || tela[0] === "abrir" || tela[0] === "nome") return; const f = document.activeElement, n = [...D().querySelectorAll("button")].indexOf(f), alto = D().scrollTop; if (tela[0] === "geral" && !v.e.neg || tela[0] === "escolher" && v.e.neg) mostra(); else tela[2](); D().scrollTop = alto; const b = D().querySelectorAll("button")[n]; if (n >= 0 && b) b.focus({ preventScroll: true }); }
const janela = (t, volta, k, f) => { const d = base(t, volta); guarda(() => { tela = null; }); tela = [k, chave(o.vida), f]; return d; };
const faz = c => () => { const ok = o.manda(Object.assign({ t: "neg" }, c)) !== false; if (ok) setTimeout(() => tela && pintaLoja(), 60); return ok; };
const medida = (q, nome, txt) => { const b = novo("i", "rumo"); b.style.setProperty("--v", clamp(q, 0, 1)); b.setAttribute("role", "meter"); b.setAttribute("aria-valuemin", 0); b.setAttribute("aria-valuemax", 100); b.setAttribute("aria-valuenow", Math.round(q * 100)); b.setAttribute("aria-label", nome); if (txt) b.setAttribute("aria-valuetext", txt); return b; };
const estrelas = n => { const s = novo("span", "fama"); s.setAttribute("role", "img"); s.setAttribute("aria-label", String(n).replace(".", ",") + " de 5 estrelas"); s.style.setProperty("--n", n / 5); s.innerHTML = `<i>${I("estrela").repeat(5)}</i><i>${I("estrela").repeat(5)}</i>`; return s; };

// ---- ainda não tem loja
function escolher(){
  const v = o.vida, d = janela("Abrir uma loja", null, "escolher", escolher), u = novo("ul", "vagas"), falta = NG.ABRIR - v.saldo; d.append(novo("p", "nota", "Tem um ponto vago na cidade. Custa " + reais(NG.ABRIR) + " e já vem com as prateleiras cheias. O lucro depende do estoque, do preço e de quem atende."));
  for (const t in TIPOS){ const T = TIPOS[t], q = EC.procura(v, t), li = novo("li"), b = botao("vaga", "", () => { if (falta <= 0) abrir(t); }), x = novo("span"); b.innerHTML = I(T.ic); x.append(novo("b", "", T.nome), novo("small", "", T.sobre), novo("small", q > 1.03 ? "bom" : "", EC.comoVai(q) + " na rua de vocês")); b.append(x); if (falta > 0) b.setAttribute("aria-disabled", "true"); li.append(b); u.append(li); }
  d.append(u); if (falta > 0) d.append(novo("p", "nota", "Faltam " + reais(falta) + " pra abrir."));
}
function campo(txt){ const l = novo("label", "nomeloja"), i = novo("input"); l.append(novo("span", "", "Nome na placa"), i); i.value = txt; i.maxLength = 14; i.autocomplete = "off"; i.spellcheck = false; i.addEventListener("keydown", e => e.stopPropagation()); return [l, i]; }
function abrir(t){
  const T = TIPOS[t], d = janela(T.nome, escolher, "abrir", () => abrir(t)), s = novo("section"), [l, i] = campo(T.sug), u = novo("ul", "prods"), L = novo("div", "linha"); for (const [nome, c, p] of T.prod){ const li = novo("li"); li.append(novo("b", "", nome), novo("span", "", "Compra por " + reais(c) + ", vende por " + reais(p))); u.append(li); }
  L.append(botao("cheio", "Abrir por " + reais(NG.ABRIR), () => { if (o.manda({ t: "neg", f: "abre", v: t, nome: i.value }) !== false) setTimeout(mostra, 60); })); s.append(l, novo("p", "leve2", "Só letras, até 14."), u, L); d.append(s);
}
function renomear(){ const v = o.vida, d = janela("Trocar o nome", geral, "nome", renomear), s = novo("section"), [l, i] = campo(v.e.neg.nome), L = novo("div", "linha"); L.append(botao("cheio", "Trocar a placa", () => { if (o.manda({ t: "neg", f: "nome", v: i.value }) !== false) setTimeout(geral, 60); })); s.append(l, novo("p", "leve2", NG.dentro(v) ? "Só dá pra trocar com todo mundo fora da loja." : "Só letras, até 14."), L); d.append(s); }

// ---- a loja
const ft = (id, x) => { const a = novo("li", "quemtrab"), p = novo("span", "porta"), c = novo("canvas"); c.width = 200; c.height = 236; p.append(c); o.foto(id, c); a.append(p, x); return a; };
function geral(){
  const v = o.vida, N = v.e.neg; if (!N) return; const T = TIPOS[N.t], d = janela(N.nome, null, "geral", geral), ab = NG.aberta(v), dia = N.dia, dom = Math.floor(v.e.min / 1440) % 7 === 6, S = novo("section", "saldo"), quem = [...(NG.dentro(v) ? [] : NG.cuidando(v)), ...(NG.dentro(v) ? N.func.map(x => x.id) : [])], donos = v.e.fam.filter(id => v.e.trab[id] && v.e.trab[id].c === "loja");
  S.append(novo("strong", "", reais(dia.r)), novo("p", "", "em vendas hoje" + (dia.v ? ", " + dia.v + (dia.v > 1 ? " peças" : " peça") : "") + ". " + (dom ? "Domingo não abre." : !ab ? v.hora() < 9 ? "Abre às 9h." : "Já fechou." : NG.dentro(v) ? "Vocês estão aí dentro." : quem.length ? "Aberta, com " + quem.map(id => v.nome(id)).join(" e ") + "." : "Era pra estar aberta, mas não tem ninguém cuidando.")));
  const F = novo("p", "leve2 comfama"); F.append(estrelas(NG.estrelas(v)), novo("span", "", NG.comoFama(N.f) + ". " + EC.comoVai(EC.procura(v, N.t)) + " na rua.")); S.append(F); d.append(S);
  { // quem cuida
    const s = novo("section"), u = novo("ul", "equipe"); s.append(novo("h3", "", "Quem cuida da loja")); if (!donos.length && !N.func.length) s.append(novo("p", "corte", "Ninguém ainda, então ela não abre. Alguém da casa pode cuidar, ou vocês contratam um vizinho."));
    for (const id of donos){ const x = novo("div"), on = ondeEsta(v, id); x.append(novo("h3", "", v.nome(id)), novo("p", "leve2", on ? "Na loja. " + on.volta : "Das 9h às 17h, de segunda a sexta. Fica com o lucro.")); const l = novo("div", "linha"); if (!v.e.p[id].fora) l.append(botao("leve", "Parar de cuidar", () => { o.manda({ t: "emprego", p: id, c: null }); setTimeout(pintaLoja, 60); })); x.append(l); u.append(ft(id, x)); }
    for (const q of N.func){ const f = v.ficha(q.id), x = novo("div"), l = novo("div", "linha"); x.append(novo("h3", "", f.nome), novo("p", "leve2", reais(NG.SALARIO) + " por dia aberto. " + (q.xp > 11 ? "Já conhece tudo de cor" : NG.jeitoDe(f) || "Aprende um pouco por dia") + ".")); l.append(botao("leve", "Dispensar", faz({ f: "demite", v: q.id }))); x.append(l); u.append(ft(q.id, x)); } if (u.children.length) s.append(u);
    const l = novo("div", "linha"); const livres = v.e.fam.filter(id => !donos.includes(id) && v.ficha(id).idade === "adulto" && v.ficha(id).fase !== "idoso"); if (livres.length) l.append(botao(donos.length ? "leve" : "cheio", "Pôr alguém da casa", daCasa)); if (N.func.length < N.nv) l.append(botao("leve", "Contratar vizinho", contratar)); if (l.children.length) s.append(l); d.append(s);
  }
  { // estoque
    const s = novo("section"), u = novo("ul", "estoque"), C = NG.CAPAZ[N.nv - 1], tot = C + NG.DEPOSITO[N.nv - 1]; s.append(novo("h3", "", "Estoque"));
    T.prod.forEach(([nome], i) => { const [a, b] = N.est[i], li = novo("li"), c = NG.custo(v, i), n = Math.min(5, NG.cabem(v, i)), B = botao("leve", n ? "+" + n + ", " + reais(c * n) : "Cheio", faz({ f: "compra", k: i, n })), m = medida((a + b) / tot, "Estoque de " + nome, a + " na prateleira e " + b + " no depósito"); m.classList.toggle("ruim", a + b < 3); if (!n || v.saldo < c * n) B.disabled = true; B.setAttribute("aria-label", n ? "Comprar " + n + " de " + nome + " por " + reais(c * n) : nome + ": estoque cheio"); const x = novo("div"); x.append(novo("b", "", nome), novo("small", "", "Vende por " + reais(NG.venda(v, i))), m, novo("small", a + b < 3 ? "mau" : "", a + " na prateleira, " + b + " no depósito")); li.append(x, B); u.append(li); }); s.append(u);
    const l = novo("div", "linha"), r = NG.repor(v), R = botao("cheio", r ? "Encher tudo, " + reais(r) : "Tudo cheio", faz({ f: "repor" })); if (!r || v.saldo < 45) R.disabled = true; else if (v.saldo < r) R.textContent = "Repor o que der"; const A = botao("leve liga", "Repor sozinha toda manhã", faz({ f: "auto", v: !N.auto })); A.setAttribute("aria-pressed", !!N.auto); l.append(R, A); s.append(l); d.append(s);
  }
  { // preço
    const s = novo("section"), g = novo("div", "atvs"); s.append(novo("h3", "", "Preço")); g.setAttribute("role", "group"); g.setAttribute("aria-label", "Preço"); NG.PRECOS.forEach(([n], k) => { const b = botao("", n, faz({ f: "preco", v: k })); b.setAttribute("aria-pressed", N.p === k); g.append(b); }); s.append(g, novo("p", "leve2 atvt", ["Vem mais gente e a fama sobe rápido, mas sobra menos em cada peça.", "Nem afasta, nem dá desconto.", "Sobra mais em cada peça, mas vem menos gente e a fama quase não anda."][N.p])); d.append(s);
  }
  if (N.hist.length){ // os últimos dias
    const s = novo("section"), u = novo("ol", "dias"), H = [...N.hist].reverse(), top = Math.max(60, ...H.map(h => Math.abs(h.l))); s.append(novo("h3", "", "Lucro dos últimos dias")); for (const h of H){ const li = novo("li", h.l < 0 ? "mau" : ""), b = novo("i"); b.style.setProperty("--h", Math.abs(h.l) / top); li.append(novo("b", "", String(h.l < 0 ? "−" + -h.l : h.l)), b, novo("small", "", SEM[h.d % 7].slice(0, 3))); li.setAttribute("aria-label", SEM[h.d % 7] + ": " + reais(h.l)); u.append(li); } s.append(u, novo("p", "leve2", "Já com a mercadoria vendida, a equipe e " + reais(NG.FIXO[N.nv - 1]) + " de aluguel e luz descontados.")); d.append(s);
  }
  { const s = novo("section"), l = novo("div", "linha"), pq = NG.podeAmpliar(v); s.append(novo("h3", "", NG.NIVEL[N.nv - 1])); if (N.nv < 3){ s.append(novo("p", "leve2", "Ampliando, o salão cresce, cabem " + (NG.CAPAZ[N.nv] + NG.DEPOSITO[N.nv]) + " de cada produto, " + (N.nv + 1) + " funcionários e vem mais gente." + (pq ? " " + pq + "." : ""))); const b = botao("cheio", "Ampliar por " + reais(NG.AMPLIA[N.nv]), faz({ f: "amplia" })); if (pq) b.disabled = true; l.append(b); } else s.append(novo("p", "leve2", "Do maior tamanho que dá.")); l.append(botao("leve", "Trocar o nome", renomear), botao("leve", "Vender a loja", vender)); s.append(l); d.append(s); }
}
function daCasa(){
  const v = o.vida, d = janela("Quem vai cuidar?", geral, "casa", daCasa), u = novo("ul", "equipe vagas"); d.append(novo("p", "nota", "Quem cuida da loja sai do emprego de agora. Não tem salário: o lucro é da família."));
  for (const id of v.e.fam){ const f = v.ficha(id), t = v.e.trab[id]; if (f.idade !== "adulto" || f.fase === "idoso" || t && t.c === "loja") continue; const nao = podeEmprego(v, id, "loja") || (v.e.p[id].fora ? "Não está em casa agora" : ""), x = novo("div"), l = novo("div", "linha"), b = botao("cheio", "Escolher " + f.nome, () => { if (o.manda({ t: "emprego", p: id, c: "loja" }) !== false) setTimeout(geral, 60); }); if (nao) b.disabled = true; l.append(b); x.append(novo("h3", "", f.nome), novo("p", "leve2", nao || (t ? "Vai deixar o emprego de agora." : "Está sem emprego.")), l); u.append(ft(id, x)); } d.append(u);
}
function contratar(){
  const v = o.vida, d = janela("Contratar vizinho", geral, "contratar", contratar), u = novo("ul", "equipe vagas"), L = v.rua.moradores().filter(id => v.ficha(id).idade === "adulto" && v.ficha(id).fase !== "idoso" && !NG.func(v, id)).map(id => ({ id, f: v.ficha(id), nao: NG.podeContratar(v, id), j: NG.jeitoDe(v.ficha(id)) })).sort((a, b) => !!a.nao - !!b.nao || (b.j[0] === "L") - (a.j[0] === "L"));
  d.append(novo("p", "nota", reais(NG.SALARIO) + " por dia aberto, de segunda a sábado, das 9h às 18h.")); for (const { id, f, nao, j } of L){ const x = novo("div"), l = novo("div", "linha"), b = botao("cheio", "Contratar " + f.nome, () => { if (o.manda({ t: "neg", f: "contrata", v: id }) !== false) setTimeout(geral, 60); }); x.append(novo("h3", "", f.nome), novo("p", "leve2", nao || j || "Aprende um pouco por dia")); if (!nao){ l.append(b); x.append(l); } u.append(ft(id, x)); } if (!L.length) d.append(novo("p", "nota", "Não tem nenhum adulto na rua pra contratar agora.")); d.append(u);
}
function vender(){ const v = o.vida, N = v.e.neg, d = janela("Vender a loja?", geral, "vender", vender), s = novo("section"), l = novo("div", "linha"), pq = NG.podeVender(v), b = botao("cheio", "Vender por " + reais(NG.quantoVale(v)), () => { if (o.manda({ t: "neg", f: "vende" }) !== false) setTimeout(() => D().close(), 60); }); if (pq) b.disabled = true; s.append(novo("p", "", "Vocês recebem " + reais(NG.quantoVale(v)) + ", menos do que gastaram. " + (N.func.length ? "A equipe volta pra vida de antes, e a" : "A") + " fama se perde. Dá pra abrir outra depois."), ...(pq ? [novo("p", "corte", pq + ".")] : [])); l.append(b, botao("leve", "Ficar com a loja", geral)); s.append(l); d.append(s); }
