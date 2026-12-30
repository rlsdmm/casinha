// Casinha 3D · as janelas de jogar a dois: chamar alguém, entrar pelo convite, ver quem está aqui e voltar pra casa de antes.
import { I } from "./icones.js?v=29";

const novo = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const botao = (cls, txt, fn) => { const b = novo("button", cls, txt); b.type = "button"; b.addEventListener("click", fn); return b; };
const D = () => document.getElementById("junto");
function janela(titulo, fecha){
  const d = D(); d.textContent = ""; const h = novo("header"), t = novo("h2", "", titulo); t.id = "tjunto"; h.append(t); if (fecha){ const x = botao("fecha", "", () => d.close()); x.innerHTML = I("fecha"); x.setAttribute("aria-label", "Fechar"); x.title = "Fechar"; h.append(x); } d.append(h); const c = novo("section"); d.append(c);
  d.oncancel = e => { if (!fecha) e.preventDefault(); }; d.onclick = e => { if (fecha && e.target === d) d.close(); }; d.onclose = null; if (!d.open){ try { d.showModal(); } catch (e){ d.setAttribute("open", ""); } } return c;
}
function campo(nome){ const l = novo("label", "campo"), i = novo("input"); l.append(novo("span", "", "Seu nome"), i); i.type = "text"; i.maxLength = 18; i.value = nome || ""; i.autocomplete = "off"; i.setAttribute("autocapitalize", "words"); return [l, i]; }
// pede o nome, faz (fn devolve promessa) e, se falhar, diz o que houve sem perder o que foi digitado
function pede(c, nome, rotulo, fazendo, fn, resto = []){
  const f = novo("form"), [l, i] = campo(nome), e = novo("p", "erro"), b = novo("button", "cheio", rotulo), L = novo("div", "linha"); b.type = "submit"; e.setAttribute("role", "alert"); e.hidden = true; L.append(b, ...resto); f.append(l, e, L); c.append(f); const diz = t => { e.textContent = t; e.hidden = !t; };
  f.addEventListener("submit", async ev => { ev.preventDefault(); const n = i.value.trim(); if (!n){ diz("Escreva seu nome, pra outra pessoa saber quem é"); i.focus(); return; } diz(""); b.disabled = true; b.textContent = fazendo; try { await fn(n); } catch (x){ console.warn(x); b.disabled = false; b.textContent = rotulo; diz(/permission/i.test(x && (x.code || x.message) || "") ? "O servidor não deixou criar a casa a dois." : "Não deu pra ligar com a internet. Confira a conexão e tente de novo."); } });
}

export function janelaConvite({ nome, tem, cria, volta }){
  const c = janela("Jogar a dois", true); c.append(novo("p", "", "Vocês cuidam da mesma família, cada um no seu aparelho e ao mesmo tempo."), novo("p", "", "Vai ser esta casa e esta família. A casa de quem você chamar continua guardada no aparelho dessa pessoa."));
  pede(c, nome, "Criar convite", "Criando o convite…", cria); if (tem){ const s = novo("section"); s.append(novo("h3", "", "Vocês já têm uma casa a dois"), botao("leve", "Voltar pra casa de vocês dois", volta)); D().append(s); }
}
export function janelaEntrada({ nome, quem }){
  return new Promise(ok => { const c = janela("Convite pra jogar a dois"), p = novo("p", "", "Vocês vão cuidar da mesma família, cada um no seu aparelho e ao mesmo tempo."); c.append(p, novo("p", "", "Se você já tem uma casa neste aparelho, ela continua guardada e dá pra voltar quando quiser.")); const fim = r => { D().close(); ok(r); }; pede(c, nome, "Entrar", "Entrando…", async n => { await quem(); fim({ nome: n }); }, [botao("leve", "Agora não", () => fim(null))]); quem().then(n => { if (n) p.textContent = n + " chamou você pra cuidar da mesma família, cada um no seu aparelho e ao mesmo tempo."; }, () => {}); });
}
export function janelaSemSala(erro){
  return new Promise(ok => { const c = janela(erro === "vazia" ? "Este convite não vale mais" : "A casa de vocês dois não abriu"); c.append(novo("p", "", erro === "vazia" ? "Não existe nenhuma casa neste link. Confira se ele foi copiado inteiro." : erro === "fechada" ? "O servidor não deixou abrir esta casa." : "Parece que este aparelho está sem internet. Nada se perdeu: a casa abre quando a conexão voltar.")); const L = novo("div", "linha"), fim = r => { D().close(); ok(r); }; L.append(botao("cheio", "Tentar de novo", () => fim("denovo")), botao("leve", "Jogar na minha casa", () => fim("sozinho"))); c.append(L); });
}
export function janelaSala({ dois, link, sai }){
  const c = janela("Jogar a dois", true), L = dois.outros(), st = novo("p", "", L.length ? L.map(o => o.nome).join(" e ") + (L.length > 1 ? " estão" : " está") + " na casa com você." : "Só você está aqui agora. Se a outra pessoa sair, o jogo continua com quem ficou."); c.append(st);
  const s = novo("section"); s.append(novo("h3", "", "Link da casa"), novo("p", "", "Mande pra quem vai jogar com você. O mesmo link serve sempre, então vale guardar.")); const i = novo("input", "link"); i.readOnly = true; i.value = link; i.setAttribute("aria-label", "Link da casa"); i.addEventListener("focus", () => i.select()); const l = novo("div", "linha"), b = botao("cheio", "Copiar link", async () => { let ok = false; try { await navigator.clipboard.writeText(link); ok = true; } catch (e){ i.select(); try { ok = document.execCommand("copy"); } catch (x){} } b.textContent = ok ? "Copiado" : "Segure no link pra copiar"; setTimeout(() => { b.textContent = "Copiar link"; }, 2200); }); l.append(b); if (navigator.share) l.append(botao("leve", "Enviar", () => { navigator.share({ title: "Casinha 3D", text: "Vem cuidar da casinha comigo", url: link }).catch(() => {}); })); s.append(i, l); D().append(s);
  const V = dois.G.vida, F = V.e.fam.map(id => V.ficha(id)).filter(q => q && q.idade === "adulto"); if (F.length > 1){
    const m = novo("section"), g = novo("div", "atvs"), dz = novo("p"), pinta = () => { const eu = dois.meu, q = L.find(o => o.meu && F.some(f => f.id === o.meu)); for (const b of g.children) b.setAttribute("aria-pressed", (b.dataset.p || null) === eu); dz.textContent = (eu ? "Neste aparelho, você comanda só " + V.nome(eu) + " e as crianças. " : "Você comanda a família inteira. ") + (q ? q.nome + " cuida de " + V.nome(q.meu) + ". " : "") + "Quando um chamar o personagem do outro pra dançar, namorar ou fazer algo junto, aparece um convite na tela de quem cuida dele."; }; g.setAttribute("role", "group"); g.setAttribute("aria-label", "Seu personagem");
    for (const [id, n] of [[null, "Todo mundo"], ...F.map(f => [f.id, f.nome])]){ const b = botao("", n, () => { dois.escolheMeu(id); pinta(); }); if (id) b.dataset.p = id; g.append(b); } pinta(); m.append(novo("h3", "", "Seu personagem"), g, dz); D().append(m);
  }
  if (dois.jogo) D().append(dois.VL.secaoJogo(dois.G));
  if (dois.V) D().append(dois.V.secaoRecado(dois.G));
  const f = novo("section"), re = () => { f.textContent = ""; f.append(botao("leve", "Voltar pra casa de antes", () => { f.textContent = ""; const n = novo("div", "linha"); n.append(botao("cheio", "Voltar pra casa de antes", sai), botao("leve", "Ficar aqui", re)); f.append(novo("p", "", "Você volta pra casa que tinha neste aparelho. A casa de vocês dois continua guardada, e o link abre ela de novo."), n); })); }; re(); D().append(f);
}
