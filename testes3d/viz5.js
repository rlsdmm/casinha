// família de seis em vários tamanhos de tela; bolo na mesa com vasinho e na mesa com guarda-sol
await abreJogo(); await ev(() => { const v = casinha.vida; for (const id of ["rafa", "livia", "caio"]){ v.rua.vem([id], "oi"); v.rua.muda(v.de.get(id), v.nossos()[0]); } v.e.vel = 0; }); await espera(900);
for (const [w, h] of (process.env.TAM || "390x844,360x740,320x568").split(",").map(x => x.split("x").map(Number))){
  await page.setViewportSize({ width: w, height: h }); await espera(900); const r = await ev(() => { const P = document.querySelector(".painel").getBoundingClientRect(), dentro = e => { const b = e.getBoundingClientRect(); return b.left >= P.left - 1 && b.right <= P.right + 1 && b.top >= P.top - 14 && b.bottom <= P.bottom + 1; }; return { painel: [P.left, P.right, P.top, P.bottom].map(Math.round), fora: [...document.querySelectorAll(".painel .retrato, .painel .nec div, .painel .quem h1, .painel .quem p")].filter(e => !dentro(e)).map(e => e.className + e.textContent), larg: document.documentElement.scrollWidth }; });
  ok(`cabe em ${w}x${h}`, !r.fora.length && r.painel[1] <= w && r.larg <= w, r); await foto("v5-" + w + "x" + h); }
log("falhas", falhas);
