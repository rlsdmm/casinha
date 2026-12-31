// Casinha 3D · jogar a dois, a parte sem internet: o retrato vivo da casa, que vai de quem está simulando pra quem está olhando.
//  · Retrato (lado de quem simula) junta só o que mudou desde o último; tudo = o retrato inteiro, pra quem acabou de chegar
//  · aplica (lado de quem olha) põe o que chegou na Vida de lá. Entre um retrato e outro, anda() leva cada um devagar até o lugar
//  · o que é ligação vira nome: pessoa {$p}, lugar de um móvel {$o}, par {$r}. Função não viaja. Contador (t, ini) vai junto quando algo muda, mas sozinho não conta como mudança
import { troca } from "./idades.js?v=32";
import { difAng, clamp } from "./base.js?v=32";
import { chao } from "./planta.js?v=32";

const LISO = ["x", "z", "ry", "y"], CAMPOS = ["vel", "k", "tranca", "pose", "gesto", "item", "olha", "com", "dormindo", "sobe", "some", "esc", "mora", "usa", "para", "vaga", "desliza", "balao", "faz", "acao", "passos", "par", "i", "colo", "bbAnda"];
const CONTA = new Set(["t", "ini", "ate"]), num = v => Math.round(v * 100) / 100;
const semDeFora = new Set(["lida"]); // novidade lida é de cada aparelho

export class Retrato {
  constructor(vida){ this.v = vida; this.zera(); }
  zera(){ this.foi = new Map(); this.ids = ""; }
  // texto de um valor: com = inteiro; sem = sem os contadores, só pra saber se mudou
  texto(o, sem){
    const v = this.v, postos = v.postos; return JSON.stringify(o, function (k, x){
      if (typeof x === "function" || x === undefined) return undefined; if (typeof x === "number") return sem && CONTA.has(k) ? 0 : num(x); if (x === null || typeof x !== "object") return x;
      if (k !== "" || this[""] !== x){ if (x.s && x.nec && x.id) return { $p: x.id }; if (x.k && x.mv && postos.get(x.k) === x) return { $o: x.k }; if (x.tipo && x.fase && v.pares.includes(x)) return { $r: v.pares.indexOf(x) }; }
      if (x instanceof Set) return { $s: [...x] }; if (x instanceof Map) return undefined; if (k === "regs" || k === "cam" || k === "res") return undefined; return x;
    });
  }
  // muda = guarda o que foi e devolve só o que está diferente
  difere(ch, o){ const s = this.texto({ o }, true); if (this.foi.get(ch) === s) return false; this.foi.set(ch, s); return true; }
  tira(tudo, lento = true){
    const v = this.v, e = v.e, q = {}; if (tudo){ this.zera(); q.tudo = 1; } const ids = v.gente.map(p => p.id).join(); if (ids !== this.ids){ this.ids = ids; q.ids = v.gente.map(p => p.id); }
    const g = {}; for (const p of v.gente){
      const r = {}, l = LISO.map(c => num(p[c])).join(); if (this.foi.get("l" + p.id) !== l){ this.foi.set("l" + p.id, l); r.l = LISO.map(c => num(p[c])); }
      for (const c of CAMPOS){ const x = c === "sobe" ? num(p.sobe || 0) : p[c]; if (this.difere(p.id + "." + c, x)) (r.c || (r.c = {}))[c] = x === undefined ? null : x; }
      const f = p.fala > 0 ? 1 : 0, o = p.ouve > e.min ? 1 : 0; const a = Math.round(v.andamento(p) * 50) / 50; if (this.difere("f" + p.id, [f, o, a])) r.f = [f, o, a]; if (r.l || r.c || r.f) g[p.id] = r;
    } if (Object.keys(g).length) q.g = g;
    if (this.difere("pares", v.pares.map(o => Object.assign({}, o)))) q.pares = v.pares.map(o => Object.assign({}, o));
    q.min = num(e.min); const E = {}; for (const c in e) if (!["min", "p", "rel", "rua", "fic"].includes(c) && this.difere("e." + c, e[c])) E[c] = e[c]; for (const c of ["comida", "onde"]) if (this.difere("e." + c, e[c])) E[c] = e[c]; if (Object.keys(E).length) q.e = E;
    // a fila é o que a pessoa mandou: vai na hora. O resto do que é guardado pode ir mais devagar
    const P = {}; for (const id in e.p){ const s = e.p[id]; for (const c in s) if (!["x", "z", "ry", "vaga"].includes(c) && (lento || c === "fila" || c === "fora" || c === "pl" || c === "roupa") && this.difere("s." + id + "." + c, c === "nec" ? this.arred(s.nec) : s[c])) (P[id] || (P[id] = {}))[c] = s[c]; } if (Object.keys(P).length) q.p = P;
    if (lento){ const R = {}; for (const k in e.rel){ const a = e.rel[k]; if (this.difere("r." + k, Object.assign({}, a, { am: Math.round(a.am), ro: Math.round(a.ro) }))) R[k] = a; } if (Object.keys(R).length) q.rel = R;
      const U = {}; for (const c in e.rua || {}) if (!semDeFora.has(c) && this.difere("u." + c, e.rua[c])) U[c] = e.rua[c]; if (Object.keys(U).length) q.rua = U; const F = {}; for (const id in e.fic) if (this.difere("c." + id, e.fic[id])) F[id] = e.fic[id]; if (Object.keys(F).length) q.fic = F;
      if (this.difere("tem", [Object.keys(e.p), Object.keys(e.rel).length])) q.tem = Object.keys(e.p); }
    return q;
  }
  arred(n){ const r = {}; for (const k in n) r[k] = Math.round(n[k] * 2) / 2; return r; }
  // o que viaja de verdade
  escreve(q){ return this.texto(q); }
}

// ---- do lado de quem olha
export class Espelho {
  constructor(vida){ this.v = vida; this.alvo = new Map(); this.ritmo = .2; }
  liga(o){ // os nomes voltam a ser as coisas de verdade
    const v = this.v; if (Array.isArray(o)){ for (let i = 0; i < o.length; i++) o[i] = this.liga(o[i]); return o; } if (!o || typeof o !== "object") return o;
    if (o.$p !== undefined) return v.de.get(o.$p) || null; if (o.$o !== undefined){ const i = o.$o.lastIndexOf(":"); return v.posto(o.$o.slice(0, i), +o.$o.slice(i + 1)); } if (o.$r !== undefined) return v.pares[o.$r] || null; if (o.$s) return new Set(o.$s); for (const k in o) o[k] = this.liga(o[k]); return o;
  }
  aplica(q, seg = .2){
    const v = this.v, e = v.e; if (seg > .05) this.ritmo += (clamp(seg, .1, .8) - this.ritmo) * .2;
    if (q.e) for (const c in q.e) e[c] = q.e[c]; if (q.fic){ Object.assign(e.fic, q.fic); for (const id in q.fic) if (v.de.has(id) || e.fam.includes(id)) troca(v, id); } if (q.rel) Object.assign(e.rel, q.rel); if (q.rua) for (const c in q.rua) e.rua[c] = q.rua[c]; if (v.rua) v.rua.r = e.rua;
    if (q.p) for (const id in q.p){ const s = e.p[id] || (e.p[id] = { x: 0, z: 0, ry: 0, nec: {}, fila: [], sent: [], ult: {} }), n = q.p[id]; for (const c in n) if (c === "nec") Object.assign(s.nec, n.nec); else { s[c] = n[c]; if (c === "fora") v.versao++; } }
    if (q.ids){ const quer = new Set(q.ids); for (const p of [...v.gente]) if (!quer.has(p.id)){ v.gente.splice(v.gente.indexOf(p), 1); v.de.delete(p.id); this.alvo.delete(p.id); v.versao++; } for (const id of q.ids) if (!v.de.has(id) && e.p[id] && v.ficha(id)) v.poeGente(id).mudou = 1; v.gente.sort((a, b) => q.ids.indexOf(a.id) - q.ids.indexOf(b.id)); for (const p of v.gente){ const nosso = e.fam.includes(p.id); if (nosso !== p.nosso){ p.nosso = nosso; v.versao++; } } }
    if (q.tem) for (const id in e.p) if (!q.tem.includes(id) && !v.de.has(id)) delete e.p[id]; if (q.tudo) this.alvo.clear();
    const g = q.g || {}; if (q.pares) v.pares = q.pares.map(o => this.liga(o)).filter(o => o.a && o.b);
    for (const id in g){
      const p = v.de.get(id), r = g[id]; if (!p) continue; if (r.f){ p.fala = r.f[0] ? 1e9 : 0; p.ouve = r.f[1] ? 1e12 : 0; p.foi = r.f[2]; }
      if (r.c) for (const c in r.c){ if (c === "par") p.nPar = r.c.par ? r.c.par.$r : -1; const x = this.liga(r.c[c]); if (c === "vaga" && !!x !== !!p.vaga) p.mudouLugar = 1; p[c] = c === "faz" ? x || {} : x; }
      if (r.l){ const a = this.alvo.get(id), n = { x: r.l[0], z: r.l[1], ry: r.l[2], y: r.l[3] }; if (!a || q.tudo || Math.hypot(n.x - p.x, n.z - p.z) > 3){ Object.assign(p, n); p.mudou = 1; } this.alvo.set(id, Object.assign(n, { t: 0, de: [p.x, p.z, p.ry, p.y] })); }
    }
    for (const p of v.gente){ p.s = e.p[p.id] || p.s; p.nec = p.s.nec; if (p.acao){ const a = p.s.fila.find(a => a.n === p.acao.n); if (a) p.acao = a; } }
    if (q.pares) for (const p of v.gente) p.par = p.nPar >= 0 && v.pares[p.nPar] || null; // a lista é refeita inteira: quem estava num par passa a apontar pro novo
    const falta = q.min - e.min; if (q.tudo || Math.abs(falta) > 6 * Math.max(1, v.fator())) e.min = q.min; else this.falta = falta;
  }
  // entre um retrato e outro. real = segundos de verdade, r = minutos do jogo
  anda(real, r){
    const v = this.v, e = v.e; if (r > 0){ const c = clamp(this.falta || 0, -r * .5, r); e.min += r + c; this.falta = (this.falta || 0) - c; }
    for (const p of v.gente){
      const a = this.alvo.get(p.id); if (a && a.t < 1){ a.t = Math.min(1, a.t + real / this.ritmo); const k = a.t; p.x = a.de[0] + (a.x - a.de[0]) * k; p.z = a.de[1] + (a.z - a.de[1]) * k; p.ry = a.de[2] + difAng(a.de[2], a.ry) * k; p.y = a.de[3] + (a.y - a.de[3]) * k; }
      const s = p.passos && p.passos[p.k]; if (s && s.k === "faz" && !p.desliza){ s.t = (s.t || 0) + r; if (p.faz && p.faz !== s && (p.faz.oculto || p.faz.banho)) p.faz.t = s.t; } // aqui faz é uma cópia do passo: a cortina e a espuma olham o relógio dela
    }
    for (const o of v.pares) if (o.fase === "faz") o.t = (o.t || 0) + r; v.balanca(r);
  }
}
