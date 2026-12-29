eval_dois;
// o servidor não deixa mexer no álbum: a pessoa fica sabendo, a foto fica no aparelho e aparece no álbum dele. Muda as regras do emulador: rode sozinho
const regras = r => fetch("http://127.0.0.1:9123/.settings/rules.json?ns=sintonia-a-dois-default-rtdb", { method: "PUT", headers: { Authorization: "Bearer owner" }, body: JSON.stringify({ rules: r }) }).then(r => r.status);
const [A] = await osDois(); try {
  log("regras", await regras({ salas: { $s: { ".read": true, $x: { ".write": "$x !== 'album'" } } } }));
  await A.click("#lateral [title='Tirar uma foto']"); await A.waitForSelector(".fnova img"); await A.fill(".fnova input", "Guardada aqui"); await A.evaluate(() => { console.warn = () => {}; }); await A.locator("#trabalho button", { hasText: "Guardar" }).click(); await A.waitForFunction(() => !document.getElementById("trabalho").open, null, { timeout: 40000 }); confere("avisa que ficou só aqui", /só neste aparelho/.test(await A.innerText("#avisos")), await A.innerText("#avisos")); await fotoDe(A, "alb-nega");
  confere("não some", (await A.evaluate(async () => (await (await import("/3d/js/album.js?v=19")).lista(casinha)).map(f => f.t + f.falta))).join() === "Guardada aqui1");
} finally { log("regras de volta", await regras({ ".read": true, ".write": true })); }
confere("sobe quando deixam", (await A.evaluate(async () => (await import("/3d/js/album.js?v=19")).sobe(casinha))) === 1); erros.splice(0, erros.length, ...erros.filter(e => !/permission/i.test(e))); fimDois();
