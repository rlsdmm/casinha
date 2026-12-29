// uso: node t3.js roteiro.js [largura] [altura] ["query"]   roteiro = corpo async com page, log, foto(nome), ev(fn,arg), espera(ms)
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path"), http = require("http");
const ROOT = process.env.ROOT || path.join(__dirname, ".."), OUT = path.join(__dirname, "fotos"); fs.mkdirSync(OUT, { recursive: true });
const rot = process.argv[2], larg = +(process.argv[3] || 1366), alt = +(process.argv[4] || 768), extra = process.argv[5] || "";
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".png": "image/png", ".txt": "text/plain", ".woff2": "font/woff2", ".json": "application/json" };
const srv = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]); if (p.endsWith("/")) p += "index.html";
  const f = p.startsWith("/_t3/") ? path.join(__dirname, p.slice(5)) : path.join(ROOT, p);
  if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" }); fs.createReadStream(f).pipe(res);
}).listen(0, async () => {
  const port = srv.address().port, browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const cel = process.env.CEL, ctx = await browser.newContext({ viewport: { width: larg, height: alt }, deviceScaleFactor: +(process.env.DSF || 1), serviceWorkers: "block", hasTouch: !!cel, isMobile: !!cel });
  if (!/comeco|_din1|noar/.test(rot)) await ctx.addInitScript(() => { try { if (!localStorage.getItem("casinha3d-comeco")) localStorage.setItem("casinha3d-comeco", "livre"); } catch (e){} }); const page = await ctx.newPage(); page.setDefaultTimeout(8000);
  const errs = []; page.on("pageerror", e => errs.push(String(e.stack || e).slice(0, 700))); page.on("console", m => { if (m.type() === "error" || m.type() === "warning") errs.push(m.type() + ": " + m.text().slice(0, 900)); else if (process.env.VERB) console.log("console:", m.text()); });
  const log = (...a) => console.log(...a);
  const fim = async cod => { const u = [...new Set(errs)].filter(e => !/GPU stall|swiftshader|software WebGL/i.test(e)); console.log("erros:", u.length, u.slice(0, 5).join("\n | ")); await browser.close().catch(() => {}); srv.close(); process.exit(cod || (u.length ? 1 : 0)); };
  const TO = setTimeout(async () => { log("TEMPO ESGOTADO"); await page.screenshot({ path: path.join(OUT, "_travou.png") }).catch(() => {}); fim(1); }, +(process.env.LIM || 75000));
  try {
    const ev = (f, a) => page.evaluate(f, a), espera = ms => page.waitForTimeout(ms), url = `http://localhost:${port}`;
    const foto = async (n, o) => page.screenshot(Object.assign({ path: path.join(OUT, (process.env.PRE || "") + n + ".png") }, o || {}));
    const abre = async (p = "/3d/") => { await page.goto(url + p + extra); };
    const F = Object.getPrototypeOf(async function(){}).constructor;
    await new F("page", "log", "foto", "ev", "espera", "abre", "url", "ctx", "browser", fs.readFileSync(rot, "utf8"))(page, log, foto, ev, espera, abre, url, ctx, browser);
    clearTimeout(TO); fim(0);
  } catch (e) { clearTimeout(TO); log("FALHOU:", String(e.stack || e).slice(0, 900)); await page.screenshot({ path: path.join(OUT, "_falhou.png") }).catch(() => {}); fim(1); }
});
