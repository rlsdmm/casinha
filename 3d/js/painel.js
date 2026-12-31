// Casinha 3D · a janela do painel. Só abre no aparelho que sabe o PIN; nos outros não aparece nem o botão.
import { base, novo, botao } from "./carteira.js?v=30";
import { guardado } from "./base.js?v=30";
import { NEC } from "./acoes.js?v=30";
import { SABERES, nivel } from "./saberes.js?v=30";
import { TEMPOS, diaDe } from "./clima.js?v=30";
import { reais } from "./precos.js?v=30";
import * as AD from "./adm.js?v=30";

export const liberado = v => !!v.e.adm && guardado.le("adm") === v.e.adm;
let o = null, S = { aba: "tempo", p: null, b: null }, vivos = [], relogio = 0;
const mexe = (f, x) => { const k = o.manda(Object.assign({ t: "adm", k: guardado.le("adm"), f }, x)); setTimeout(atualiza, 40); return k; };
const atualiza = () => { for (const f of vivos) f(); };

export function abrePainel(opcoes){ o = opcoes; const v = o.vida; if (!liberado(v)) return entrada(); if (!S.p || !v.e.fam.includes(S.p)) S.p = o.sel && v.e.fam.includes(o.sel()) ? o.sel() : v.e.fam[0]; pinta(); }
function pedePin(titulo, texto, diz, pronto){
  const d = base(titulo), s = novo("section"), f = novo("form", "pinadm"), i = novo("input"), er = novo("p", "erro"), b = botao("cheio", diz, () => {}); b.type = "submit"; i.type = "password"; i.inputMode = "numeric"; i.maxLength = 8; i.autocomplete = "off"; i.setAttribute("aria-label", "PIN"); er.setAttribute("role", "alert");
  f.append(novo("p", "", texto), i, er, b); f.addEventListener("submit", e => { e.preventDefault(); const m = AD.pinVale(i.value) ? pronto(i.value) : "O PIN tem de 4 a 8 números."; if (m){ er.textContent = m; i.select(); } }); s.append(f); d.append(s); i.focus();
}
function entrada(){
  const v = o.vida; if (v.e.adm) return pedePin("Painel", "Digite o PIN.", "Entrar", p => { if (AD.chaveDe(p) !== v.e.adm) return "Não é esse."; guardado.grava("adm", AD.chaveDe(p)); abrePainel(o); });
  pedePin("Criar o PIN do painel", "Só quem souber esse PIN abre o painel. Não use uma senha de verdade.", "Criar", p => { const k = AD.chaveDe(p); if (o.manda({ t: "adm", f: "criar", k }) === false) return "Não deu agora. Tente de novo."; guardado.grava("adm", k); let n = 0; const vai = () => liberado(v) ? abrePainel(o) : n++ < 40 ? setTimeout(vai, 150) : 0; vai(); });
}
const grupo = (pai, titulo, L, liga) => { const u = novo("div", "atvs"), bs = L.map(([t, fn, k]) => { const b = botao("", t, fn); b._k = k; u.append(b); return b; }); if (titulo) pai.append(novo("h3", "", titulo)); pai.append(u); if (liga) vivos.push(() => { for (const b of bs) b.setAttribute("aria-pressed", liga(b._k)); }); return u; };
// barra: le() diz o valor de agora; enquanto o dedo está nela, e logo depois, ninguém mexe na barra
function barra(pai, nome, a, b, le, muda, diz = x => Math.round(x)){
  const l = novo("label"), i = novo("input"), n = novo("b"); let solta = 0, preso = false; i.type = "range"; i.min = a; i.max = b; i.step = 1; i.addEventListener("pointerdown", () => { preso = true; }); for (const t of ["pointerup", "pointercancel", "blur"]) i.addEventListener(t, () => { preso = false; });
  i.addEventListener("input", () => { n.textContent = diz(+i.value); solta = performance.now() + 1600; }); i.addEventListener("change", () => { solta = performance.now() + 1600; muda(+i.value); }); l.append(novo("span", "", nome), i, n); pai.append(l); vivos.push(() => { if (preso || performance.now() < solta) return; const x = Math.round(le()); if (+i.value !== x) i.value = x; n.textContent = diz(x); });
}
const ABAS = {
  tempo(s, v){
    const r = novo("p", "agoraadm"); vivos.push(() => { const m = Math.floor(v.e.min) % 1440, t = v.e.pula ? "Adiantando… " : "Agora são "; r.textContent = t + Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0"); }); s.append(r);
    grupo(s, "Adiantar o relógio até", [["Mais 1 hora", "hora"], ["7 da manhã", 7], ["Meio-dia", 12], ["8 da noite", 20], ["Meia-noite", 0]].map(([t, q]) => [t, () => mexe("pula", { v: q })])); const p = botao("leve", "Parar aqui", () => mexe("pula", { v: null })); s.append(p); vivos.push(() => { p.hidden = !v.e.pula; });
    s.append(novo("p", "nota2", "As horas passam de verdade, só que depressa. Isso é a única coisa que não dá pra desfazer.")); const k = () => v.e.ceu && v.e.ceu.d === diaDe(v.e.min) ? v.e.ceu.k : ""; grupo(s, "Tempo lá fora", [...Object.entries(TEMPOS).map(([id, T]) => [T.nome, () => mexe("ceu", { v: id }), id]), ["O do jogo", () => mexe("ceu", { v: null }), ""]], x => x === k());
  },
  gente(s, v){
    grupo(s, "", v.e.fam.map(id => [v.nome(id), () => { S.p = id; pinta(); }, id]), x => x === S.p); const id = S.p, e = v.e.p[id], bb = v.ficha(id).idade === "bebe", N = novo("div", "volumes adm"); s.append(novo("h3", "", "Necessidades")); for (const n of NEC) if (e.nec[n.id] != null) barra(N, n.nome, 1, 100, () => v.e.p[id].nec[n.id], x => mexe("nec", { p: id, n: n.id, v: x })); s.append(N);
    grupo(s, "", [["Encher tudo", () => mexe("nec", { p: id, n: "*", v: 100 })], ["Encher de todo mundo", () => mexe("nec", { p: "*", n: "*", v: 100 })], ["Tirar as tristezas", () => mexe("alegra", { p: id })], ...(v.e.p[id].gr ? [["Curar a gripe", () => mexe("cura", { p: id })]] : [])]);
    if (!bb){ const H = novo("div", "volumes adm"); s.append(novo("h3", "", "Habilidades")); for (const q of SABERES) barra(H, q.nome, 0, 10, () => nivel(v, id, q.id), x => mexe("sab", { p: id, s: q.id, v: x })); s.append(H); }
  },
  lacos(s, v){
    const L = AD.pessoas(v); if (L.length < 2) return s.append(novo("p", "", "Ainda não tem duas pessoas pra ligar.")); if (!L.includes(S.a)) S.a = L[0]; if (!L.includes(S.b) || S.a === S.b) S.b = L.find(x => x !== S.a);
    const esc = (t, k, fora) => { const l = novo("label", "escadm"), q = novo("select"); for (const id of L) if (id !== fora){ const op = novo("option", "", v.nome(id)); op.value = id; q.append(op); } q.value = S[k]; q.addEventListener("change", () => { S[k] = q.value; pinta(); }); l.append(novo("span", "", t), q); s.append(l); }; esc("Quem", "a"); esc("Com quem", "b", S.a);
    const [a, b] = [S.a, S.b], R = () => AD.laco(v, a, b) || { am: 0, ro: 0 }, N = novo("div", "volumes adm"); barra(N, "Amizade", -100, 100, () => R().am, x => mexe("laco", { a, b, am: x })); if (AD.podeRomance(v, a, b)) barra(N, "Romance", 0, 100, () => R().ro, x => mexe("laco", { a, b, ro: x })); s.append(N); grupo(s, "", [["Fazer as pazes", () => mexe("laco", { a, b, paz: 1 })]]);
    if (!AD.podeRomance(v, a, b)) s.append(novo("p", "nota2", "Romance só aparece entre adultos sem parentesco."));
  },
  casa(s, v){
    const r = novo("p", "agoraadm"); s.append(r); vivos.push(() => { r.textContent = v.e.din ? "Vocês têm " + reais(v.saldo) : "O jogo está sem dinheiro. Dá pra ligar nos ajustes."; }); if (v.e.din) grupo(s, "Dinheiro", [500, 5000, 50000, -500].map(x => [(x > 0 ? "Mais " : "Menos ") + reais(Math.abs(x)), () => mexe("din", { v: x })]));
    const u = grupo(s, "A casa", [["Limpar e consertar tudo", () => mexe("casa")]]), n = novo("p", "nota2"); s.append(n); vivos.push(() => { const m = v.e.onde ? "Só dá quando vocês estão em casa." : v.e.fogo || v.e.roubo ? "Espere o imprevisto acabar." : ""; u.firstChild.disabled = !!m; n.textContent = m || "Louça, lixo, sujeira, poças e o que está quebrado."; });
  }
};
function pinta(){
  const v = o.vida, d = base("Painel"); vivos = []; clearInterval(relogio); relogio = setInterval(() => { if (!d.open || !d.contains(cab)) return clearInterval(relogio); atualiza(); }, 400);
  const cab = novo("section", "paineladm abasadm"), s = novo("section", "paineladm"), pe = novo("section", "paineladm"); grupo(cab, "", [["Tempo", "tempo"], ["Pessoas", "gente"], ["Laços", "lacos"], ["Casa", "casa"]].map(([t, k]) => [t, () => { S.aba = k; pinta(); }, k]), k => k === S.aba); ABAS[S.aba](s, v);
  const u = botao("leve", "", () => mexe("desfaz")); vivos.push(() => { u.hidden = !v.e.admd; u.textContent = v.e.admd ? "Desfazer: " + v.e.admd : ""; });
  const q = botao("chave", "", () => mexe("quieto", { v: !v.e.admq })), t = novo("span", "", "Avisar quando eu mexer"); t.append(novo("small", "", "Aparece um avisinho na tela dos dois.")); q.append(t, novo("i")); q.setAttribute("role", "switch"); vivos.push(() => q.setAttribute("aria-checked", !v.e.admq));
  pe.append(u, q, botao("leve", "Esconder o painel neste aparelho", () => { guardado.grava("adm", null); d.close(); })); d.append(cab, s, pe); atualiza();
}
