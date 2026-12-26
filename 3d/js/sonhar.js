// Casinha 3D · a janela do sonho de vida: o sonho de agora, quanto falta, a escolha e o que a pessoa já realizou.
import { I } from "./icones.js?v=15";
import { base, novo, botao } from "./carteira.js?v=15";
import * as SN from "./sonhos.js?v=15";

let o = null, tela = null; const D = () => document.getElementById("trabalho");
const janela = (t, volta) => { const d = base(t, volta); d.onclose = () => { tela = null; }; return d; };
export function abreSonho(opcoes, id){ o = opcoes; SN.inicia(o.vida); SN.atual(o.vida, id) ? agora(id) : escolher(id); }
const chave = id => { const v = o.vida, a = SN.atual(v, id), c = a && SN.conta(v, id, a.s, a.alvo); return JSON.stringify([a && a.s, c && c.txt, c && Math.round(c.q * 100), c && c.falta, v.e.son.bom[id], v.e.son.ok[id]]); };
// o jogo continua atrás da janela
export function pintaSonho(){ if (!tela || !D().open) return; const [q, id, k] = tela; if (!SN.pode(o.vida, id)) return D().close(); if (q === "agora" && chave(id) !== k) SN.atual(o.vida, id) ? agora(id, 1) : escolher(id); }

function agora(id, fica){
  const v = o.vida, f = v.ficha(id), a = SN.atual(v, id), c = SN.conta(v, id, a.s, a.alvo), alto = D().scrollTop, d = janela("O sonho de " + f.nome), s = novo("section", "quemtrab"), ft = novo("span", "porta"), cv = novo("canvas"), x = novo("div"), b = novo("i", "rumo"), l = novo("div", "linha"); tela = ["agora", id, chave(id)];
  cv.width = 200; cv.height = 236; ft.append(cv); o.foto(id, cv); b.style.setProperty("--v", c.q); for (const [k, t] of [["role", "meter"], ["aria-label", "Quanto do sonho já andou"], ["aria-valuemin", 0], ["aria-valuemax", 100], ["aria-valuenow", Math.round(c.q * 100)]]) b.setAttribute(k, t);
  x.append(novo("h3", "", c.nome), novo("p", "", c.diz), b, novo("p", "leve2", c.txt)); if (c.falta) x.append(novo("p", "dicasonho", c.falta)); l.append(botao("leve", "Trocar de sonho", () => escolher(id, 1))); x.append(l); s.append(ft, x); d.append(s); jaFez(d, id); if (fica) d.scrollTop = alto;
}
function jaFez(d, id){
  const v = o.vida, ok = v.e.son.ok[id] || [], bom = v.e.son.bom[id] || []; if (!ok.length) return; const s = novo("section"); s.append(novo("h3", "", "O que já realizou")); const u = novo("ul", "feitos"); for (const k of ok) u.append(novo("li", "", SN.nomeDoSonho(v, id, k))); s.append(u); if (bom.length) s.append(novo("p", "leve2", "Ganhou pra sempre: " + bom.map(k => SN.PRESENTES[k][0].toLowerCase()).join(", ") + ".")); d.append(s);
}
function escolher(id, volta){
  const v = o.vida, f = v.ficha(id), d = janela(volta ? "Trocar de sonho" : "Um sonho pra " + f.nome, volta ? () => agora(id) : null), T = SN.lista(v, id), bons = T.filter(c => c.combina).slice(0, 4), resto = T.filter(c => !bons.includes(c)); tela = ["escolher", id, ""];
  d.append(novo("p", "nota", volta ? "O que " + f.nome + " já fez fica guardado, caso queira voltar." : "Um objetivo grande pra vida. Quem realiza ganha um presente que fica pra sempre."));
  const grupo = (t, G) => { if (!G.length) return; d.append(novo("h3", "titulo", t)); const u = novo("ul", "vagas sonhos"); for (const c of G){ const li = novo("li"), b = botao("vaga", "", () => { if (o.manda({ t: "sonho", p: id, s: c.id }) === false) return; espera(id, c.id); }), x = novo("span"); b.innerHTML = I(c.ic); x.append(novo("b", "", c.nome), novo("small", "", c.diz)); if (c.comecou) x.append(novo("small", "bom", "Já andou: " + c.txt.replace(/^[A-Z](?=[a-zé])/, y => y.toLowerCase()))); b.append(x); li.append(b); u.append(li); } d.append(u); };
  grupo("Combinam com " + f.nome, bons); grupo(bons.length ? "Outros sonhos" : "Todos os sonhos", resto); if (!volta) jaFez(d, id);
}
// jogando a dois, a escolha vai até o outro aparelho e volta
function espera(id, s, n = 0){ const a = SN.atual(o.vida, id); if (a && a.s === s){ if (tela) agora(id); } else if (n < 40) setTimeout(() => espera(id, s, n + 1), 80); }
