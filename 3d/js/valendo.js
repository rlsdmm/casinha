// Casinha 3D · joguinho valendo a louça: os dois montam o mesmo jogo da memória ao mesmo tempo, cada um no seu aparelho, e quem demora mais lava.
//  · o tempo é contado em cada aparelho, desde que as cartas aparecem: internet lenta não atrapalha ninguém
//  · tudo passa por gente/<aparelho>/jg = { c: partida, est, para, seed, par, ms }. est: chama → topa → joga → fim, ou nao, ou largou. Some quando o aparelho sai
import { I } from "./icones.js?v=30";
import { base, novo, botao } from "./carteira.js?v=30";
import { sorteio } from "./base.js?v=30";

const FIG = ["gato", "cachorro", "bolo", "sol", "carro", "violao", "peixe", "flores", "estrela", "balao", "sorvete", "lua"], NOME = { gato: "gato", cachorro: "cachorro", bolo: "bolo", sol: "sol", carro: "carro", violao: "violão", peixe: "peixe", flores: "flores", estrela: "estrela", balao: "balão", sorvete: "sorvete", lua: "lua" }, PARES = 8, ESPERA = 40000, SUMIU = 7000, agora = () => performance.now();
export const cartas = seed => { const r = sorteio(seed), mist = L => { for (let i = L.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; }, F = mist(FIG.slice()).slice(0, PARES); return mist([...F, ...F]); };
const seg = ms => (ms / 1000).toFixed(1).replace(".", ",") + " s";

export class Valendo {
  constructor(G, D){ this.G = G; this.D = D; this.S = null; this.nao = new Set(); this.r = setInterval(() => this.olha(), 500); }
  poe(x){ this.S = x && Object.assign(this.S && this.S.c === x.c ? this.S : {}, x); const s = this.S; this.D.poeJogo(s ? { c: s.c, est: s.est, para: s.para || null, seed: s.seed, par: s.par || 0, ms: s.ms || null } : null); }
  get ela(){ const s = this.S; return s && this.D.outros().find(o => o.id === s.com); }
  chama(){ const o = this.D.outros()[0]; if (!o || this.S) return false; this.poe({ c: this.D.eu + Date.now().toString(36), est: "chama", para: o.id, com: o.id, nome: o.nome, seed: 1 + Math.floor(Math.random() * 1e9) }); this.t0 = agora(); this.espera(); return true; }
  espera(){ const d = this.janela("Jogo da memória", () => this.larga()), s = novo("section"); s.append(novo("p", "", "Esperando " + this.S.nome + " topar…")); const l = novo("div", "linha"); l.append(botao("leve", "Desistir", () => this.larga())); s.append(l); d.append(s); }
  // a janela não fecha com um toque fora: no meio do jogo, isso seria perder sem querer
  janela(titulo, sair){ const d = base(titulo); d.classList.add("valendo"); d.onclick = null; d.oncancel = e => { e.preventDefault(); sair(); }; const x = d.querySelector(".fecha"), n = x.cloneNode(true); x.replaceWith(n); n.addEventListener("click", sair); const f = d.onclose; d.onclose = () => { d.classList.remove("valendo"); d.oncancel = null; f(); }; this.d = d; return d; }
  fecha(){ if (this.d && this.d.classList.contains("valendo") && this.d.open) this.d.close(); this.d = null; }
  larga(){ this.poe(null); this.fecha(); }
  avisa(t){ this.G.tela.aviso("blocos", t); }

  // ---- a cada mudança em gente/, e de meio em meio segundo
  olha(){
    const D = this.D, L = D.outros(), s = this.S; let q = L.find(o => o.jg && o.jg.est === "chama" && o.jg.para === D.eu && !this.nao.has(o.jg.c));
    if (q && s && s.est === "chama" && s.com === q.id){ if (D.eu < q.id) q = null; else { this.larga(); this.topa(q); return; } } // os dois chamaram na mesma hora
    if (!s) return this.cartao(q); this.cartao(null); const o = this.ela, j = o && o.jg && o.jg.c === s.c ? o.jg : null;
    if (s.est === "chama"){ if (j && j.est === "topa") return this.comeca(); if (j && j.est === "nao"){ this.larga(); return this.avisa(s.nome + " não quer jogar agora"); } if (!o || agora() - this.t0 > ESPERA){ this.larga(); this.avisa(o ? s.nome + " não respondeu" : s.nome + " saiu"); } return; }
    if (s.est === "nao"){ if (!j || agora() - this.t0 > 4000) this.poe(null); return; }
    if (s.est === "topa"){ if (j && ["joga", "fim"].includes(j.est)) return this.comeca(); if (agora() - this.t0 > 9000 || !j){ this.larga(); this.avisa("O jogo não começou"); } return; }
    if (this.acabou) return; if (j && j.est === "largou") return this.fim("largou"); if (!j){ this.semEla = this.semEla || agora(); if (agora() - this.semEla > SUMIU) this.fim("saiu"); return; } this.semEla = 0;
    if (this.bDela){ this.bDela.style.width = (j.par || 0) / PARES * 100 + "%"; } if (j.est === "fim" && s.est === "fim") this.fim(j.ms === s.ms ? "empate" : j.ms < s.ms ? "perdi" : "ganhei", j.ms);
  }
  cartao(q){
    if (this.cQ === (q ? q.jg.c : "")) return; this.cQ = q ? q.jg.c : ""; if (this.card){ this.card.remove(); this.card = null; } if (!q) return; const c = this.card = novo("section", "ficha desafio"), i = novo("i"), l = novo("div", "linha"); c.setAttribute("role", "alertdialog"); c.setAttribute("aria-label", "Convite pra jogar"); i.innerHTML = I("blocos"); c.append(i, novo("p", "", q.nome + " chamou você pro jogo da memória. Quem perder lava a louça."));
    l.append(botao("cheio", "Topar", () => this.topa(q)), botao("leve", "Agora não", () => { this.nao.add(q.jg.c); this.t0 = agora(); this.poe({ c: q.jg.c, est: "nao", com: q.id, nome: q.nome, seed: 0 }); this.cartao(null); })); c.append(l); document.body.append(c); this.D.o.som();
  }
  topa(q){ for (const d of document.querySelectorAll("dialog[open]")) d.close(); this.cartao(null); this.t0 = agora(); this.poe({ c: q.jg.c, est: "topa", com: q.id, nome: q.nome, seed: q.jg.seed }); }

  comeca(){
    const s = this.S; this.poe({ c: s.c, est: "joga", par: 0 }); this.acabou = false; this.semEla = 0; const d = this.janela("Valendo a louça", () => this.pergunta()), p = novo("section", "placar"), barra = (n, eu) => { const l = novo("div"), b = novo("b"), t = novo("span"); t.append(b); if (eu) b.className = "eu"; l.append(novo("small", "", n), t); p.append(l); return b; }; this.bEu = barra("Você", 1); this.bDela = barra(s.nome); d.append(p);
    const g = novo("div", "memoria"), conta = novo("strong", "conta", "3"); d.append(g, this.sai = novo("section", "sair")); g.append(conta); let n = 3; const r = setInterval(() => { if (!g.isConnected) return clearInterval(r); if (--n) conta.textContent = n; else { clearInterval(r); conta.remove(); this.mesa(g); } }, 700);
  }
  mesa(g){
    const s = this.S, L = cartas(s.seed); let a = null, trava = 0, par = 0; const t0 = agora(); L.forEach((f, i) => { const b = novo("button", "carta"), v = novo("i"); b.type = "button"; b.setAttribute("aria-label", "Carta " + (i + 1)); v.innerHTML = I(f); b.append(v); const vira = (x, on) => { x.b.classList.toggle("aberta", on); x.b.setAttribute("aria-label", "Carta " + (x.i + 1) + (on ? ": " + NOME[x.f] : "")); }, eu = { b, f, i };
      b.addEventListener("click", () => { if (trava || b.classList.contains("aberta") || this.acabou || !this.S || this.S.est !== "joga") return; vira(eu, true); if (!a){ a = eu; return; } const q = a; a = null; if (q.f === f){ q.b.classList.add("feita"); b.classList.add("feita"); par++; this.bEu.style.width = par / PARES * 100 + "%"; if (par === PARES){ this.poe({ c: s.c, est: "fim", par, ms: Math.max(1, Math.round(agora() - t0)) }); this.sai.textContent = ""; this.sai.append(novo("p", "", "Você fez em " + seg(this.S.ms) + ". Esperando " + s.nome + " terminar…")); this.olha(); } else this.poe({ c: s.c, est: "joga", par }); } else { trava = 1; setTimeout(() => { vira(q, false); vira(eu, false); trava = 0; }, 650); } }); g.append(b); });
  }
  pergunta(){ const s = this.S; if (!s || this.acabou || s.est === "fim") return s && s.est === "fim" && !this.acabou ? null : this.larga(); if (this.sai.firstChild){ this.sai.textContent = ""; return; } const l = novo("div", "linha"); l.append(botao("cheio", "Continuar", () => { this.sai.textContent = ""; }), botao("leve", "Desistir", () => { this.poe({ c: s.c, est: "largou" }); this.fim("desisti"); })); this.sai.append(novo("p", "", "Quem desiste lava a louça."), l); }
  quem(){ const v = this.G.vida, ad = id => id && v.e.fam.includes(id) && v.ficha(id).idade === "adulto"; return ad(this.D.meu) ? this.D.meu : ad(this.G.sel) ? this.G.sel : v.e.fam.find(ad); }
  fim(r, ms){
    if (this.acabou) return; this.acabou = true; const s = this.S, perdi = r === "perdi" || r === "desisti", p = perdi && this.quem(), v = this.G.vida, d = this.janela({ perdi: "Você perdeu", desisti: "Você desistiu", ganhei: "Você ganhou!", largou: "Você ganhou!", empate: "Empate!", saiu: "O jogo parou" }[r], () => this.larga()), c = novo("section", "fimjogo"), i = novo("i"); i.innerHTML = I(perdi ? "esponja" : r === "saiu" ? "saida" : "estrela"); c.append(i);
    if (ms) c.append(novo("p", "tempos", "Você: " + seg(s.ms) + ". " + s.nome + ": " + seg(ms) + ".")); c.append(novo("p", "", perdi ? p ? v.nome(p) + " vai lavar a louça." : "A louça ficou por sua conta." : r === "saiu" ? s.nome + " saiu, então ninguém lava nada por isso." : r === "empate" ? "Ninguém lava nada por isso." : (r === "largou" ? s.nome + " desistiu. " : "") + "A louça ficou pra " + s.nome + ".")); const l = novo("div", "linha"); l.append(botao("cheio", "Fechar", () => this.larga())); if (r !== "saiu" && r !== "desisti") l.append(botao("leve", "Revanche", () => { this.larga(); setTimeout(() => { if (!this.S && !this.cQ) this.chama(); }, 300); })); c.append(l); d.append(c); if (p) this.paga(p);
  }
  paga(p, n = 0){ if (this.G.tela.o.manda({ t: "deve", p, nome: this.D.nome }) === false && n < 8) setTimeout(() => this.paga(p, n + 1), 2500); }
}
export function secaoJogo(G){ const J = G.dois.jogo, s = novo("section"); s.append(novo("h3", "", "Valendo a louça"), novo("p", "", "Um jogo da memória pros dois ao mesmo tempo, cada um no seu aparelho. Quem demorar mais lava a louça.")); const l = novo("div", "linha"), b = botao("cheio", "Chamar pro jogo", () => { document.getElementById("junto").close(); J.chama(); }); b.disabled = !G.dois.outros().length; l.append(b); s.append(l); if (b.disabled) s.append(novo("p", "nota2", "Precisa dos dois com o jogo aberto.")); return s; }
