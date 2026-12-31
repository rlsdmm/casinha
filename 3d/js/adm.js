// Casinha 3D · o painel de quem cuida do jogo, só a regra. A janela mora em painel.js.
//  · tudo entra por uma ordem { t: "adm", k: chave, f: qual, ... }, como as outras: a dois, quem está com a vez aplica e o outro lado recebe pronto
//  · e.adm = a chave (o PIN embaralhado) · e.admd = o que dá pra desfazer · e.admq = 1 quando é pra não avisar · e.pula = até que minuto adiantar · e.ceu = o tempo escolhido pra um dia
//  · adiantar o relógio é viver aquelas horas depressa, nunca trocar a hora: salário, contas, sono e escola acontecem de verdade
import { clamp, hash } from "./base.js?v=31";
import { NEC } from "./acoes.js?v=31";
import { SABERES, nivel, precisa, inicia } from "./saberes.js?v=31";
import { diaDe, TEMPOS } from "./clima.js?v=31";
import { reais } from "./precos.js?v=31";
import { suja } from "./limpeza.js?v=31";
import { par } from "./lacos.js?v=31";

const TETO = 9999999, VOLTAS = 20, num = (x, a, b) => Number.isFinite(+x) ? clamp(+x, a, b) : null;
export const chaveDe = pin => hash("casinha-adm-" + pin).toString(36);
export const pinVale = pin => /^\d{4,8}$/.test(pin);
export const pessoas = v => [...new Set([...v.e.fam, ...(v.rua ? v.rua.moradores() : [])])].filter(id => v.ficha(id) && v.ficha(id).idade !== "bebe");
export const podeRomance = (v, a, b) => a !== b && v.podeAmar({ id: a, idade: v.ficha(a).idade }, { id: b, idade: v.ficha(b).idade });
export const laco = (v, a, b) => v.e.rel[par(a, b)] || null;
const doDono = v => v.e.fam.filter(id => v.de.has(id) || v.e.p[id]);

// cada mexida devolve [o que foi, como voltar] ou nada quando não vale
const FAZ = {
  nec(v, c){ const L = c.p === "*" ? doDono(v) : doDono(v).filter(id => id === c.p), ns = c.n === "*" ? NEC.map(n => n.id) : NEC.some(n => n.id === c.n) ? [c.n] : [], x = num(c.v, 1, 100); if (!L.length || !ns.length || x == null) return; const antes = L.map(id => [id, Object.assign({}, v.e.p[id].nec)]);
    for (const id of L) for (const n of ns) if (v.e.p[id].nec[n] != null) v.e.p[id].nec[n] = x; return ["Necessidades de " + (L.length > 1 ? "todo mundo" : v.nome(L[0])), () => { for (const [id, q] of antes) if (v.e.p[id]) for (const n of ns) if (q[n] != null) v.e.p[id].nec[n] = q[n]; }]; },
  cura(v, c){ const s = v.e.p[c.p], g = s && s.gr; if (!g) return; s.gr = null; s.sent = (s.sent || []).filter(x => x.t !== "Gripe"); return ["Gripe de " + v.nome(c.p), () => { v.e.p[c.p].gr = g; }]; },
  alegra(v, c){ const L = doDono(v).filter(id => c.p === "*" || id === c.p), antes = L.map(id => [id, v.e.p[id].sent]); if (!L.length) return; for (const id of L) v.e.p[id].sent = (v.e.p[id].sent || []).filter(s => s.v >= 0); return ["Tristezas de " + (L.length > 1 ? "todo mundo" : v.nome(L[0])), () => { for (const [id, s] of antes) if (v.e.p[id]) v.e.p[id].sent = s; }]; },
  sab(v, c){ const s = v.e.p[c.p], S = SABERES.find(x => x.id === c.s), n = num(c.v, 0, 10); if (!S || n == null || !v.e.fam.includes(c.p) || !s) return; inicia(v, c.p); const q = Math.round(n);
    if (S.id === "conserto"){ const a = s.mao; s.mao = q; return [S.nome + " de " + v.nome(c.p), () => { s.mao = a; }]; } const a = s.sab && s.sab[S.id]; s.sab = Object.assign({}, s.sab, { [S.id]: precisa(q) }); return [S.nome + " de " + v.nome(c.p), () => { s.sab = Object.assign({}, s.sab, { [S.id]: a || 0 }); }]; },
  laco(v, c){ const P = pessoas(v); if (c.a === c.b || !P.includes(c.a) || !P.includes(c.b)) return; if (c.ro != null && !podeRomance(v, c.a, c.b)) return; const R = v.rel(c.a, c.b), a = Object.assign({}, R), am = c.am == null ? null : num(c.am, -100, 100), ro = c.ro == null ? null : num(c.ro, 0, 100); if (am == null && ro == null && !c.paz) return;
    if (am != null) R.am = am; if (ro != null) R.ro = ro; if (c.paz){ R.mag = 0; if (R.am < 20) R.am = 20; } R.con = 1; return ["Laço de " + v.nome(c.a) + " e " + v.nome(c.b), () => { R.am = a.am; R.ro = a.ro; R.mag = a.mag; if (!a.con) delete R.con; }]; },
  din(v, c){ if (!v.e.din) return; const x = num(c.v, -TETO, TETO); if (x == null) return; const q = Math.round(clamp(v.saldo + x, 0, TETO) - v.saldo); if (!q) return; v.e.din = { g: v.e.din.g + q }; return ["Dinheiro: " + (q > 0 ? "mais " : "menos ") + reais(Math.abs(q)), () => { if (v.e.din) v.e.din = { g: v.e.din.g - Math.min(q, Math.max(0, v.saldo)) }; }]; },
  ceu(v, c){ const a = v.e.ceu || null, d = diaDe(v.e.min), t = Math.round(v.e.min - 300 - d * 1440); if (c.v && !TEMPOS[c.v]) return; if (!c.v && !a) return; const cai = c.v && c.v !== "sol" && c.v !== "nublado"; v.e.ceu = c.v ? { d, k: c.v, de: cai ? t - (c.v === "neve" ? 200 : 40) : 0, ate: cai ? Math.min(1439, t + 300) : 0 } : null; return ["Tempo: " + (c.v ? TEMPOS[c.v].nome.toLowerCase() : "o do jogo"), () => { v.e.ceu = a; }]; },
  casa(v){ const e = v.e, a = [e.ruim, e.pocas, e.suja]; if (e.onde || e.fogo || e.roubo) return; e.ruim = null; e.pocas = null; if (e.suja) e.suja = Object.assign({}, suja(v), { l: 0, x: 0, p: [] }); return ["Casa limpa e consertada", () => { [e.ruim, e.pocas, e.suja] = a; }]; }
};
const alvo = (v, q) => { if (q === "hora") return v.e.min + 60; const h = num(q, 0, 23); if (h == null) return null; let m = Math.floor(v.e.min / 1440) * 1440 + h * 60; if (m <= v.e.min + 1) m += 1440; return m; };
export function aplicar(v, c){
  const e = v.e; if (c.f === "criar"){ if (e.adm || !/^[a-z0-9]{1,8}$/.test(c.k || "")) return false; e.adm = c.k; return true; } if (!e.adm || c.k !== e.adm) return false;
  if (c.f === "pin"){ if (!/^[a-z0-9]{1,8}$/.test(c.v || "")) return false; e.adm = c.v; return true; } if (c.f === "quieto"){ e.admq = c.v ? 1 : null; return true; }
  if (c.f === "pula"){ const m = c.v == null ? null : alvo(v, c.v); e.pula = m; if (m) avisa(v, "O relógio está adiantando"); return true; }
  if (c.f === "desfaz"){ const u = (v._adm || []).pop(); e.admd = v._adm && v._adm.length ? v._adm[v._adm.length - 1][0] : null; if (!u) return false; u[1](); avisa(v, "Desfeito: " + u[0]); return true; }
  const r = Object.hasOwn(FAZ, c.f) && FAZ[c.f](v, c); if (!r) return false; const L = v._adm || (v._adm = []); L.push(r); if (L.length > VOLTAS) L.shift(); e.admd = r[0]; avisa(v, r[0]); return true;
}
const avisa = (v, t) => { if (!v.e.admq) v.avisa("ajustes", "Painel: " + t[0].toLowerCase() + t.slice(1)); };
// a cada quadro, só em quem simula: vive o que falta em pedacinhos, sem travar a tela. Para se acontecer algo que pede gente olhando
export function adianta(v, passo, ms = 11){
  const e = v.e, fim = performance.now() + ms; while (e.pula){ if (e.min >= e.pula || v.pede){ e.pula = null; break; } if (e.fogo || e.roubo){ e.pula = null; v.avisa("relogio", "O relógio parou de adiantar: tem um imprevisto na casa"); break; } v.tique(Math.min(passo, Math.max(.001, e.pula - e.min))); if (performance.now() > fim) break; }
}
