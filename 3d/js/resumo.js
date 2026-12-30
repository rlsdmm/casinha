// Casinha 3D · "Enquanto você não estava", só a regra: o que vale contar pra quem não estava jogando. A janela mora em voltou.js.
//  · só existe jogando a dois: v.presentes() diz quem está com o jogo aberto agora. Sozinho, nada é anotado
//  · e.nov = { n: conta, l: [{ i, ic, t, w: peso, em: hora de verdade, q: [aparelhos], g: [nomes] }], v: { nome: até onde já viu } } · e.rec = [{ i, t, ap, de, em }] recadinhos que ninguém leu
//  · entra pela porta dos avisos (vida.avisa), e só o que está em VALE. Aviso do painel não está na lista, então não aparece

const junta = L => L.length > 1 ? L.slice(0, -1).join(", ") + " e " + L[L.length - 1] : L[0] || "";
export const TXT = 160, CABEM = 4; const GUARDA = 40, FORTE = 5;
// [ícone, o que o aviso diz, peso, 1 = só quando fala de alguém da família]
const VALE = [
  ["saudade", /se despediu/, 10, 1], ["bebe", /^Nasceu|^Nasceram|adotaram um bebê/, 10, 1], ["bebe", /está esperando um bebê/, 9, 1], ["bebe", /são gêmeos|esperando gêmeos/, 7], ["alianca", /./, 9, 1],
  ["casinha", /agora moram? com vocês|chegando pra morar com vocês/, 9], ["pata", /chegando pra morar com vocês/, 9], ["pata", /foi morar com uma família/, 8], ["coracao", /são namorad/, 8, 1], ["partido", /terminaram/, 8, 1], ["partido", /perdeu o emprego/, 7, 1],
  ["estrela", /foi promovid|realizou o sonho|se formou em/, 8, 1], ["estrela", /cresceu! Agora/, 8, 1], ["bolo", /entrou na melhor idade/, 7, 1], ["estrela", /conseguiu o emprego|vai cuidar da loja/, 6, 1], ["carro", /O carro novo/, 8], ["carro", /foi vendido/, 6],
  ["mascara", /fugiu e levou/, 7], ["distintivo", /pegou o ladrão/, 7], ["extintor", /Fogo apagado/, 7], ["raio", /Cortaram a luz/, 6], ["beijo", /primeiro beijo/, 6, 1], ["pes", /primeiros passos/, 7, 1], ["balao", /primeira palavra/, 7, 1], ["moeda", /foi vendida por/, 7],
  ["presente", /cápsula do tempo/, 9], ["coracao", /fizeram as pazes/, 5, 1], ["peixe", /bateu o recorde/, 4, 1], ["termometro", /pegou uma gripe/, 3, 1]
];
const chave = s => String(s || "").trim().toLowerCase(), curto = t => { const m = /^.{12,}?[.!?](?= [A-ZÀ-Ú])/.exec(t), s = (m ? m[0] : t).replace(/\.$/, ""); return s.length > 120 ? s.slice(0, 119) + "…" : s; };

export function nota(v, ic, texto, peso){
  if (v.longe || !v.presentes) return; let w = peso; if (!w){ const k = VALE.find(k => k[0] === ic && k[1].test(texto)); if (!k || k[3] && !v.e.fam.some(id => texto.includes(v.nome(id)))) return; w = k[2]; }
  const Q = v.presentes(), N = v.e.nov || { n: 0, l: [], v: {} }, t = curto(texto); if (!Q.length || N.l.some(x => x.t === t && Date.now() - x.em < 6e5)) return; let l = [...N.l, { i: N.n + 1, ic, t, w, em: Date.now(), q: Q.map(p => p.ap).filter(Boolean), g: [...new Set(Q.map(p => p.nome).filter(Boolean))] }];
  while (l.length > GUARDA){ const m = Math.min(...l.map(x => x.w)), k = l.findIndex(x => x.w === m); l.splice(k, 1); } v.e.nov = { n: N.n + 1, l, v: N.v };
}
// a obra: o que chegou de novo. antes e depois são { gasto, ids } e nomes(ids) diz o que é cada coisa
export function obra(v, antes, depois, nomeDe){
  const novos = depois.filter(m => !antes.ids.has(m.id)), g = v.e.din ? antes.agora - antes.gasto : novos.reduce((s, m) => s + m.preco, 0); if (g < 400 || !novos.length) return; const L = [...new Set(novos.sort((a, b) => b.preco - a.preco).map(nomeDe))], x = L.slice(0, 2).map(s => s.toLowerCase()), mais = novos.length - x.length;
  nota(v, "sofa", "A casa ganhou coisa nova: " + (mais > 0 ? x.join(", ") + " e mais " + mais : junta(x)), g >= 1500 ? 7 : 5);
}
// eu = { ap, nome, ate } · ate = até onde este aparelho já viu
export function resumo(v, eu){
  const N = v.e.nov || { n: 0, l: [], v: {} }, k = chave(eu.nome), ate = Math.max(eu.ate || 0, k && N.v[k] || 0), L = N.l.filter(x => x.i > ate && !x.q.includes(eu.ap) && !x.g.some(n => chave(n) === k)), bons = L.slice().sort((a, b) => b.w - a.w || b.i - a.i).slice(0, CABEM).sort((a, b) => a.i - b.i);
  const R = (v.e.rec || []).filter(r => !meuRec(r, eu) && !(eu.lidos || []).includes(r.i)); return { n: N.n, l: L.some(x => x.w >= FORTE) ? bons : [], quem: [...new Set(L.flatMap(x => x.g))], em: L.length ? L[L.length - 1].em : 0, de: L.length ? L[0].em : 0, rec: R };
}
const meuRec = (r, eu) => r.ap === eu.ap || !!chave(r.de) && chave(r.de) === chave(eu.nome);
export const meuRecado = (v, eu) => (v.e.rec || []).find(r => meuRec(r, eu)) || null;
export function aplicar(v, c){
  if (c.f === "viu"){ const N = v.e.nov, k = chave(c.nome), ids = Array.isArray(c.rec) ? c.rec : []; if (N && k && c.n > (N.v[k] || 0)) v.e.nov = Object.assign({}, N, { v: Object.assign({}, N.v, { [k]: Math.min(N.n, c.n) }) }); if (ids.length) v.e.rec = (v.e.rec || []).filter(r => !ids.includes(r.i)); return true; }
  if (c.f === "recado"){ const t = String(c.txt || "").replace(/\s+/g, " ").trim().slice(0, TXT), eu = { ap: String(c.ap || ""), nome: String(c.nome || "").slice(0, 18) }, L = (v.e.rec || []).filter(r => !meuRec(r, eu)); v.e.rec = t ? [...L, { i: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t, ap: eu.ap, de: eu.nome, em: Date.now() }].slice(-4) : L; return true; }
  return false;
}
