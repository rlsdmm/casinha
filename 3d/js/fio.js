// Casinha 3D · a ligação com a internet pra jogar a dois. Só é carregada quando alguém joga a dois: sozinho, o jogo não fala com ninguém.
// Cada par joga numa sala própria, separada das salas do jogo de vocês dois: quem tem o link entra, e o código é comprido demais pra adivinhar
const BANCO = "https://sintonia-a-dois-default-rtdb.firebaseio.com", SDK = "https://www.gstatic.com/firebasejs/10.12.2/firebase-", LETRAS = "abcdefghijkmnpqrstuvwxyz23456789";
export const ehCodigo = c => /^[a-z0-9]{20,32}$/.test(c || "");
export function codigoNovo(){ const a = new Uint8Array(24); crypto.getRandomValues(a); return [...a].map(n => LETRAS[n % LETRAS.length]).join(""); }
export const espera = (p, seg, erro = "demorou") => { let t; return Promise.race([p, new Promise((_, nao) => { t = setTimeout(() => nao(new Error(erro)), seg * 1000); })]).finally(() => clearTimeout(t)); };

const traz = src => new Promise((ok, nao) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); nao(new Error("sem internet")); }; document.head.append(s); });
let banco = null;
// devolve { sala: referência da sala, db }
export async function liga(cod){
  if (!banco){
    if (!window.firebase || !window.firebase.initializeApp) await espera(traz(SDK + "app-compat.js"), 15); if (!window.firebase.database) await espera(traz(SDK + "database-compat.js"), 15);
    const app = window.firebase.initializeApp({ databaseURL: BANCO }, "casinha3d"); banco = app.database(); let t = null; try { t = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && localStorage.getItem("casinha3d-banco"); } catch (e){} if (t) banco.useEmulator(t.split(":")[0], +t.split(":")[1]); // só nos testes feitos dentro da própria máquina
  }
  return { db: banco, sala: banco.ref("salas/3d-" + cod), agora: window.firebase.database.ServerValue.TIMESTAMP };
}
