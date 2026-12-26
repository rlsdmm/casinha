// Casinha 3D · a janela do dinheiro e do trabalho: quanto a família tem, o emprego de cada adulto e as vagas.
import { estuda } from "./fases.js?v=15";
import { I } from "./icones.js?v=15";
import { reais } from "./precos.js?v=15";
import { PROFISSOES, ajudaDe, profissao, cargo, salarioDe, horario, podeEmprego, falta, ondeEsta } from "./empregos.js?v=15";
import { clamp } from "./base.js?v=15";
import { pensao } from "./idades.js?v=15";
import * as CO from "./contas.js?v=15";
import { nota, mostra, como, temLicao, chama, matricula, ATIVIDADES, MENSAL, ATV } from "./escola.js?v=15";
import * as EC from "./economia.js?v=15";
import { lugarDoTrabalho, podeTurno } from "./lugares.js?v=15";

export const novo = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
export const botao = (cls, txt, fn) => { const b = novo("button", cls, txt); b.type = "button"; b.addEventListener("click", fn); return b; };
const D = () => document.getElementById("trabalho");
let o = null, tela = null, aoFechar = null; export const guarda = f => { aoFechar = f; }; // tela = [qual, pessoa]
export function base(titulo, volta){
  const d = D(); d.textContent = ""; const h = novo("header"), t = novo("h2", "", titulo), x = botao("fecha", "", () => volta ? volta() : d.close()); t.id = "ttrabalho"; x.innerHTML = I(volta ? "volta" : "fecha"); x.setAttribute("aria-label", volta ? "Voltar" : "Fechar"); if (volta) h.append(x, t); else h.append(t, x); h.classList.toggle("comvolta", !!volta); d.append(h);
  d.onclick = e => { if (e.target === d) d.close(); }; if (aoFechar){ aoFechar(); aoFechar = null; } tela = null; d.onclose = () => { tela = null; if (aoFechar){ aoFechar(); aoFechar = null; } }; if (!d.open){ try { d.showModal(); } catch (e){ d.setAttribute("open", ""); } } d.scrollTop = 0; return d;
}
// opcoes = { vida, manda, foto }. quem = abre direto nas vagas dessa pessoa
export function abreCarteira(opcoes, quem){ o = opcoes; const f = quem && o.vida.ficha(quem); if (f && f.idade === "adulto" && f.fase !== "idoso") vagas(quem); else geral(); }
// o jogo continua atrás da janela: se alguém voltou com salário, ela se atualiza
export function pintaCarteira(){ if (!tela || !D().open) return; const v = o.vida, k = chave(v); if (k !== tela[2]){ if (!v.e.din) return D().close(); if (tela[0] === "geral") geral(); else if (tela[0] === "vagas") vagas(tela[1], 1); } }
const chave = v => Math.round(v.saldo) + JSON.stringify([v.e.trab, v.e.eco && v.e.eco.d, v.e.neg && v.e.neg.dia.r, v.e.conta, v.e.ida && v.e.ida.pen, v.e.esc, v.e.fam.map(id => podeTurno(v, id))]) + v.e.fam.map(id => (v.e.p[id].fora ? 1 : 0) + "" + (v.e.p[id].licao || 0) + Math.round(v.e.p[id].nota || 0) + (falta(v, id) != null ? 1 : 0)).join();

// acompanhar por dentro: vai com a pessoa pro trabalho ou pra aula
function junto(l, id){ const v = o.vida; if (v.e.onde || podeTurno(v, id)) return; l.prepend(botao("cheio", v.ficha(id).idade === "adulto" ? lugarDoTrabalho(v, id) === "loja" ? "Ir junto pra loja" : "Ir junto pro trabalho" : "Ir junto pra aula", () => { if (o.manda({ t: "visitar", casa: lugarDoTrabalho(v, id), quem: [id], turno: id }) !== false) D().close(); })); }
function geral(){
  const v = o.vida, d = base("Dinheiro e trabalho"), T = v.e.trab || {}, s = novo("section", "saldo"), ad = v.e.fam.filter(id => v.ficha(id).idade === "adulto"), dia = ad.reduce((t, id) => t + (T[id] && profissao(T[id].c) ? salarioDe(v, T[id]) : pensao(v, id)), 0); tela = ["geral", null, chave(v)];
  s.append(novo("strong", "", reais(v.saldo)), novo("p", "", dia ? "Entram " + reais(dia) + " por dia, de segunda a sexta." : v.e.fam.some(id => T[id] && T[id].c === "loja") ? "O que entra vem da loja." : "Ninguém trabalha ainda. Com um emprego, entra dinheiro de segunda a sexta.")); d.append(s);
  { const L = CO.abertas(v), c = novo("section", "contas"), ok = CO.pode(v); c.append(novo("h3", "", "Contas da casa")); if (!L.length) c.append(novo("p", "leve2", "Tudo pago. As contas chegam na segunda e na quinta, cerca de " + reais(CO.deQuanto(v)) + " cada uma. Casa maior paga mais.")); else { if (CO.semLuz(v)) c.append(novo("p", "corte", "A luz foi cortada. Pagando, ela volta na hora.")); const u = novo("ul"); for (const x of L){ const li = novo("li"); li.append(novo("b", "", reais(CO.valor(v, x))), novo("span", CO.atrasada(v, x) ? "mau" : "", CO.prazo(v, x))); u.append(li); } const l = novo("div", "linha"), b = botao("cheio", "Pagar " + reais(CO.total(v)), () => { if (o.manda({ t: "pagar" }) !== false) setTimeout(geral, 60); }); if (ok !== true) b.disabled = true; l.append(b); c.append(u, l); if (ok !== true) c.append(novo("p", "leve2", ok + ".")); } d.append(c); }
  if (o.loja){ const c = novo("section", "contas"), N = v.e.neg, l = novo("div", "linha"); c.append(novo("h3", "", N ? "A loja de vocês" : "Loja própria"), novo("p", "leve2", N ? N.nome + ": " + reais(N.dia.r) + " em vendas hoje." : "Dá pra abrir uma loja na cidade, com estoque, funcionários e fregueses.")); l.append(botao("leve", N ? "Cuidar da loja" : "Ver o ponto vago", o.loja)); c.append(l); d.append(c); }
  { const c = novo("section", "contas"), L = EC.quadro(v).filter(x => Math.abs(x.q) > 3); c.append(novo("h3", "", "Preços na cidade"), novo("p", "leve2", L.length ? "Mudam com o movimento de cada lugar, e o salário de quem trabalha lá acompanha." : "Tudo no preço de costume. Mudam conforme o movimento de cada lugar.")); if (L.length){ const u = novo("ul"); for (const x of L){ const li = novo("li"); li.append(novo("b", x.q > 0 ? "sobe" : "desce", (x.q > 0 ? "+" : "−") + Math.abs(x.q) + "%"), novo("span", "", x.nome)); u.append(li); } c.append(u); } d.append(c); }
  for (const id of ad){
    const f = v.ficha(id), t = T[id] && profissao(T[id].c) ? T[id] : null, a = novo("section", "quemtrab"), ft = novo("span", "porta"), cv = novo("canvas"), x = novo("div"), on = ondeEsta(v, id), l = novo("div", "linha"); cv.width = 200; cv.height = 236; ft.append(cv); o.foto(id, cv); x.append(novo("h3", "", f.nome)); a.append(ft, x);
    if (f.fase === "idoso") x.append(novo("p", "", "Aposentadoria: " + reais(pensao(v, id)) + " por dia, de segunda a sexta.")); else if (!t) x.append(novo("p", "", "Sem emprego.")); else if (t.c === "loja") x.append(novo("p", "", cargo(f, t) + ", fica com o lucro"), novo("p", "leve2", on ? on.nome + ". " + on.volta : horario(profissao("loja")).replace(/^./, c => c.toUpperCase()) + ", de segunda a sexta")); else {
      const p = profissao(t.c), topo = t.n === p.n.length - 1, b = novo("i", "rumo"), q = Math.round(t.d); x.append(novo("p", "", cargo(f, t) + ", " + reais(salarioDe(v, t)) + " por dia"), novo("p", "leve2", on ? on.nome + ". " + on.volta : horario(p).replace(/^./, c => c.toUpperCase()) + ", de segunda a sexta")); b.style.setProperty("--v", clamp(q / 100, 0, 1)); b.setAttribute("role", "meter"); b.setAttribute("aria-valuemin", 0); b.setAttribute("aria-valuemax", 100); b.setAttribute("aria-valuenow", q); b.setAttribute("aria-label", "Desempenho no trabalho"); b.classList.toggle("ruim", q < 14); const aj = ajudaDe(t.c);
      x.append(b, novo("p", "leve2", (aj && q >= 14 && !topo ? "Saber mais de " + aj + " ajuda. " : "") + (q < 14 ? "Por um fio: quem sai de casa triste ou falta muito perde o emprego." : topo ? "Chegou ao topo da carreira." : "Cheio, vem a promoção: " + cargo(f, { c: t.c, n: t.n + 1 }) + ", " + reais(p.n[t.n + 1][2]) + " por dia.")));
    }
    if (f.fase !== "idoso"){ l.append(botao(t ? "leve" : "cheio", t && t.c !== "loja" ? "Trocar de emprego" : "Procurar emprego", () => vagas(id))); const m = t && falta(v, id); if (m != null && m !== false && m < 600) l.append(botao("leve", "Faltar hoje", () => { if (o.manda({ t: "faltar", p: id }) !== false) setTimeout(geral, 60); })); if (t && !on) l.append(botao("leve", t.c === "loja" ? "Parar de cuidar" : "Pedir demissão", () => t.c === "loja" ? (o.manda({ t: "emprego", p: id, c: null }), setTimeout(geral, 60)) : sai(id))); if (t) junto(l, id); x.append(l); } d.append(a);
  }
  for (const id of v.e.fam){ // a escola das crianças
    const f = v.ficha(id); if (!estuda(f) || !v.e.p[id]) continue; const a = novo("section", "quemtrab"), ft = novo("span", "porta"), cv = novo("canvas"), x = novo("div"), on = ondeEsta(v, id), n = nota(v, id), b = novo("i", "rumo"); cv.width = 200; cv.height = 236; ft.append(cv); o.foto(id, cv); a.append(ft, x);
    b.style.setProperty("--v", n / 100); b.setAttribute("role", "meter"); b.setAttribute("aria-valuemin", 0); b.setAttribute("aria-valuemax", 10); b.setAttribute("aria-valuenow", (n / 10).toFixed(1)); b.setAttribute("aria-label", "Nota na escola"); b.classList.toggle("ruim", n < 45);
    x.append(novo("h3", "", f.nome), novo("p", "", chama(f) + ", nota " + mostra(n) + ". " + como(n)), novo("p", "leve2", on ? on.nome + ". " + on.volta : temLicao(v, id) ? "Tem lição pra fazer. Precisa de uma mesa com cadeira." : "Sem lição pra fazer agora."), b, novo("p", "leve2", "O boletim chega na sexta. Fazer a lição sobe a nota, e a ajuda de um adulto sobe mais."));
    if (v.e.din){ const M = matricula(v, id), l = novo("div", "linha"), u = novo("div", "atvs"), diz = c => () => { if (o.manda({ t: "escola", p: id, v: c }) !== false) setTimeout(geral, 60); }; junto(l, id); if (M.ped == null) l.append(botao("leve", M.part ? "Voltar pra escola pública" : "Tentar a escola particular", diz(M.part ? "publica" : "particular")));
      x.append(novo("p", "leve2", M.part ? "Estuda na particular, " + reais(MENSAL) + " por dia de aula. A nota sobe mais rápido." : M.ped != null ? "A diretora vem conhecer a família antes de responder. Ela repara na casa, na nota e no clima." : "A particular custa " + reais(MENSAL) + " por dia de aula, e a diretora visita a casa antes de aceitar."), l, novo("p", "leve2 atvt", "Depois da aula, terça e quinta, " + reais(ATV) + " por dia"));
      for (const k of ATIVIDADES){ const b = botao("", k.nome, diz(M.atv === k.id ? "nada" : k.id)); b.setAttribute("aria-pressed", M.atv === k.id); u.append(b); } u.setAttribute("role", "group"); u.setAttribute("aria-label", "Atividade depois da aula"); x.append(u); } d.append(a);
  }
}
function sai(id){
  const v = o.vida, t = v.e.trab[id], d = base("Pedir demissão?", geral), s = novo("section"), l = novo("div", "linha"); tela = ["sai", id, ""]; s.append(novo("p", "", v.nome(id) + " deixa de ser " + cargo(v.ficha(id), t).toLowerCase() + ". Se voltar um dia, começa de novo do primeiro cargo.")); l.append(botao("cheio", "Pedir demissão", () => { o.manda({ t: "emprego", p: id, c: null }); setTimeout(geral, 60); }), botao("leve", "Continuar no emprego", geral)); s.append(l); d.append(s);
}
function vagas(id, fica){
  const v = o.vida, f = v.ficha(id), alto = D().scrollTop, d = base("Emprego pra " + f.nome, geral), u = novo("ul", "vagas"), T = v.e.trab[id]; tela = ["vagas", id, chave(v)]; if (T) d.append(novo("p", "nota", "Trocando de emprego, " + f.nome + " começa do primeiro cargo."));
  const L = PROFISSOES.map(p => ({ p, bom: f.tracos.filter(t => p.gosta.includes(t)).length, nao: podeEmprego(v, id, p.id) })).sort((a, b) => !!a.nao - !!b.nao || b.bom - a.bom);
  for (const { p, bom, nao } of L){ const li = novo("li"), b = botao("vaga", "", () => { if (nao) return; if (o.manda({ t: "emprego", p: id, c: p.id }) !== false) setTimeout(geral, 60); }), x = novo("span"); b.innerHTML = I(p.ic); x.append(novo("b", "", cargo(f, { c: p.id, n: 0 })), novo("em", "", reais(p.n[0][2]) + " por dia"), novo("small", "", p.nome + ", " + horario(p)), novo("small", nao ? "nao" : bom > 1 ? "bom" : "", nao || (bom > 1 ? "Combina muito com " + f.nome : bom ? "Combina um pouco. Pode chegar a " + reais(p.n[p.n.length - 1][2]) : "Pode chegar a " + reais(p.n[p.n.length - 1][2]) + " por dia"))); b.append(x); if (nao) b.setAttribute("aria-disabled", "true"); li.append(b); u.append(li); }
  d.append(u); if (fica) d.scrollTop = alto;
}
