import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { T, ALLOYS, PROBES, CURRENCIES } from "./data.js";

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
const LOCALES = { ru: "ru-RU", en: "en-CA", tr: "tr-TR" };
const S = {
  lang: Object.hasOwn(LOCALES, store.get("lang") ?? "") ? store.get("lang") : "ru", // Russian until the visitor picks another language
  design: location.hash.slice(1) === "stars" ? "stars" : "hearts",
  size: 30, alloy: "585", qty: 1, cur: store.get("cur") || "CAD",
};
let models, prices;
const t = (k) => T[S.lang][k] ?? T.en[k] ?? k;
const num = (v, d) => v.toLocaleString(LOCALES[S.lang], { minimumFractionDigits: d, maximumFractionDigits: d });
const money = (v, c = S.cur, d) => v.toLocaleString(LOCALES[S.lang], { style: "currency", currency: c, currencyDisplay: "code", maximumFractionDigits: d ?? (v >= 1000 ? 0 : 2), minimumFractionDigits: d ?? (v >= 1000 ? 0 : 2) });
const pct = (v, d) => S.lang === "tr" ? `%${num(v, d)}` : `${num(v, d)}%`; // Turkish puts the sign first
const OZ = 31.1034768;

/* ---------- 3D view ---------- */
const canvas = $("#view"), box = $("#stage");
let renderer, scene, camera, controls, loader, group, loadId = 0, dirty = true;
function softbox() {
  // A studio of bright panels on a dark room: flat polished faces mirror them as clear, even sweeps.
  const s = new THREE.Scene(); s.background = new THREE.Color(0x15130f);
  const add = (w, h, x, y, z, i, c = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  for (const side of [1, -1]) {
    for (let i = -4; i <= 4; i++) add(1.15, 11, i * 1.45 * side, 1, 7.5 * side, i % 2 ? .55 : 2.6, 0xfff6e6);
    add(3, 9, 8 * side, 1, 0, 1.7, 0xeaf2ff);
  }
  add(10, 10, 0, 8, 0, 2.2); add(12, 12, 0, -8, 0, .35);
  return s;
}
function init3d() {
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch { box.classList.add("no3d"); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  scene = new THREE.Scene(); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(softbox(), 0.012).texture;
  camera = new THREE.PerspectiveCamera(24, 1, 1, 2000);
  controls = new OrbitControls(camera, canvas); controls.enableDamping = true; controls.enablePan = false; controls.minDistance = 70; controls.maxDistance = 330; canvas.style.touchAction = ""; // style.css decides: the page scrolls past the small view, not the full one
  controls.addEventListener("change", () => { dirty = true; });
  loader = new GLTFLoader(); face("front", true);
  new ResizeObserver(() => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; }).observe(box);
  renderer.setAnimationLoop(() => { step(); controls.update(); if (dirty) { renderer.render(scene, camera); dirty = false; } });
}
// Fills the window with CSS, because iPhone browsers don't reliably offer the Fullscreen API for page elements.
let pageY = 0;
function full(on) {
  if (on === box.classList.contains("full")) return;
  if (on) pageY = scrollY;
  box.classList.toggle("full", on);
  for (let e = box; e !== document.body; e = e.parentElement) for (const s of e.parentElement.children) if (s !== e) s.inert = on;
  const b = $("#full"); b.dataset.label = on ? "collapse" : "expand"; b.setAttribute("aria-label", t(b.dataset.label));
  if (!on) scrollTo(0, pageY);
}
let anim = null;
function face(which, now) {
  const a = { front: .24, back: Math.PI + .24, side: Math.PI / 2 }[which], d = 205, y = 8, to = new THREE.Vector3(Math.sin(a) * d, y, Math.cos(a) * d);
  if (now || matchMedia("(prefers-reduced-motion: reduce)").matches) { camera.position.copy(to); controls.target.set(0, 0, 0); dirty = true; return; }
  const p = camera.position, a0 = Math.atan2(p.x, p.z), r0 = Math.hypot(p.x, p.z), y0 = p.y; let da = ((a - a0 + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
  anim = { t0: performance.now(), a0, da, r0, y0, d, y };
}
function step() { if (!anim) return; const k = Math.min(1, (performance.now() - anim.t0) / 700), e = 1 - (1 - k) ** 3, a = anim.a0 + anim.da * e, r = anim.r0 + (anim.d - anim.r0) * e; camera.position.set(Math.sin(a) * r, anim.y0 + (anim.y - anim.y0) * e, Math.cos(a) * r); dirty = true; if (k === 1) anim = null; }
const gold = new THREE.MeshStandardMaterial({ metalness: 1, roughness: .07 });
function loadModel() {
  gold.color.set(ALLOYS[S.alloy].color); dirty = true; if (!renderer) return;
  const id = ++loadId; box.classList.add("busy");
  loader.load(file("glb"), (g) => {
    if (id !== loadId) return; if (group) { scene.remove(group); group.traverse((o) => o.geometry?.dispose()); }
    group = g.scene; group.scale.setScalar(1000); group.traverse((o) => { if (o.isMesh) o.material = gold; });
    const b = new THREE.Box3().setFromObject(group), c = b.getCenter(new THREE.Vector3()); group.position.y -= c.y; scene.add(group); box.classList.remove("busy", "failed"); dirty = true;
  }, undefined, () => { if (id === loadId) { box.classList.remove("busy"); box.classList.add("failed"); } });
}

/* ---------- files, weight, value ---------- */
const base = () => `models/${S.design}/${S.size}/maple-${S.design}-${S.size}mm`;
const file = (k) => ({ glb: ".glb", obj: ".obj", mtl: ".mtl", fbx: ".fbx", stl: ".stl", step: ".step", png: "-flat.png", svg: "-outline.svg", solid: "-solid.svg", dxf: "-outline.dxf", pdf: "-drawing.pdf", sheet: "-drawing.png" }[k]).replace(/^/, base());
const grams = () => models.designs[S.design][S.size].volume_mm3 * models.density[S.alloy] / 1000 * S.qty;
const perGram = (c, probe, metal = "gold") => prices && prices.rates[c] ? prices[metal] / OZ * prices.rates[c] * probe / 1000 : null;

/* ---------- drawing the page ---------- */
function opts(el, list, cur, label, fn) {
  el.innerHTML = ""; for (const v of list) { const b = document.createElement("button"); b.type = "button"; b.textContent = label(v); b.setAttribute("aria-pressed", String(v) === String(cur)); b.onclick = () => fn(v); el.append(b); }
}
function draw() {
  document.documentElement.lang = S.lang; document.title = `${t(S.design)} · ${t("title")}`;
  $$("[data-t]").forEach((e) => { e.textContent = t(e.dataset.t); }); $$("[data-label]").forEach((e) => e.setAttribute("aria-label", t(e.dataset.label)));
  $$("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === S.lang));
  $$("[role=tab]").forEach((b) => { const on = b.dataset.design === S.design; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; }); $("#panel").setAttribute("aria-labelledby", "tab-" + S.design);
  if (!models) return;
  opts($("#sizes"), models.sizes, S.size, (v) => String(v), (v) => { S.size = v; draw(); loadModel(); });
  opts($("#qty"), [1, 2], S.qty, (v) => t(v === 1 ? "one" : "pair"), (v) => { S.qty = v; draw(); });
  const al = $("#alloy"); al.innerHTML = Object.keys(ALLOYS).map((k) => `<option value="${k}">${t("a" + k)}</option>`).join(""); al.value = S.alloy;
  $$("[data-cur]").forEach((c) => { c.innerHTML = CURRENCIES.map((k) => `<option value="${k}">${k} · ${new Intl.DisplayNames([S.lang], { type: "currency" }).of(k)}</option>`).join(""); c.value = S.cur; });
  const m = models.designs[S.design][S.size], g = grams(), metal = S.alloy === "925" ? "silver" : "gold", v = perGram(S.cur, +S.alloy, metal);
  $("#weight").textContent = `${num(g, 1)} ${t("g")}`; $("#value").textContent = v ? money(v * g) : "—"; $("#height").textContent = `${num(m.height_mm, 1)} ${t("mm")}`; $("#open").textContent = pct(m.open_pct, 0);
  $("#sizeNote").textContent = t(S.size === 28 ? "coin" : "coin2");
  $("#files3d").innerHTML = [["step", "STEP"], ["stl", "STL"], ["obj", "OBJ"], ["fbx", "FBX"], ["glb", "GLB"]].map(row).join("");
  $("#files2d").innerHTML = [["pdf", "PDF"], ["dxf", "DXF"], ["svg", "SVG"], ["solid", "SVG"], ["png", "PNG"]].map(row).join("");
  for (const s of ["front", "back"]) { const i = $("#ph-" + s); i.src = `renders/${S.design}-${s}.jpg`; i.alt = `${t(S.design)}, ${t(s)}`; }
  $("#sheet").src = file("sheet"); $("#sheet").alt = t("drawing"); $("#sheetLink").href = file("pdf");
  drawPrices();
}
function row([k, ext]) { const extra = k === "obj" ? ` <a class="mtl" href="${file("mtl")}" download>MTL</a>` : ""; return `<li><a href="${file(k)}" download><b>${ext}</b><span>${t("f_" + k)}</span></a>${extra}</li>`; }
function drawPrices() {
  $("#probes tbody").innerHTML = PROBES.map(([p, k, note]) => { const x = perGram(S.cur, p); return `<tr class="${String(p) === S.alloy ? "on" : ""}"><th scope="row">${p}${note ? `<small>${t(note)}</small>` : ""}</th><td>${k}</td><td>${pct(p / 10, 1)}</td><td>${x ? money(x, S.cur, 2) : "—"}</td></tr>`; }).join("");
  $("#fx tbody").innerHTML = CURRENCIES.map((c) => { const f = (p) => { const x = perGram(c, p); return x ? num(x, x >= 1000 ? 0 : 2) : "—"; }; const oz = prices?.rates[c] ? num(prices.gold * prices.rates[c], 0) : "—"; return `<tr class="${c === S.cur ? "on" : ""}"><th scope="row">${c}</th><td>${f(585)}</td><td>${f(750)}</td><td>${f(999)}</td><td>${oz}</td></tr>`; }).join("");
  const st = $("#stamp"); if (!prices) { st.textContent = t("noPrice"); return; }
  const when = new Date(prices.at).toLocaleString(LOCALES[S.lang], { dateStyle: "medium", timeStyle: "short" }); st.textContent = `${t(prices.live ? "live" : "saved")} ${when}`; st.classList.toggle("old", !prices.live);
}
async function json(u) { const c = new AbortController(), h = setTimeout(() => c.abort(), 9000); try { const r = await fetch(u, { signal: c.signal, cache: "no-store" }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(h); } }
async function loadPrices() {
  const btn = $("#refresh"); btn.disabled = true;
  if (!prices) { try { prices = { ...(await json("prices.json")), live: false }; drawAll(); } catch { /* the live request below may still work */ } }
  try {
    const [au, ag, fx] = await Promise.all([json("https://api.gold-api.com/price/XAU"), json("https://api.gold-api.com/price/XAG"), json("https://open.er-api.com/v6/latest/USD")]);
    if (!(au.price > 0 && ag.price > 0 && fx.rates?.EUR > 0)) throw new Error("bad data");
    prices = { gold: au.price, silver: ag.price, rates: { ...fx.rates, USD: 1 }, at: au.updatedAt, live: true };
  } catch { /* keep the saved prices, which say so */ }
  btn.disabled = false; drawAll();
}
const drawAll = () => { if (models) draw(); else drawPrices(); };

function pick(d, focus) { if (d === S.design) return; S.design = d; history.replaceState(null, "", "#" + d); draw(); loadModel(); face("front", true); if (focus) $("#tab-" + d).focus(); }
$$("[role=tab]").forEach((b) => { b.onclick = () => pick(b.dataset.design); b.onkeydown = (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); pick(S.design === "hearts" ? "stars" : "hearts", true); } }; });
addEventListener("hashchange", () => pick(location.hash.slice(1) === "stars" ? "stars" : "hearts"));
$$("[data-lang]").forEach((b) => { b.onclick = () => { S.lang = b.dataset.lang; store.set("lang", S.lang); draw(); }; });
$("#full").onclick = () => full(!box.classList.contains("full"));
addEventListener("keydown", (e) => { if (e.key === "Escape") full(false); });
$$("[data-face]").forEach((b) => { b.onclick = () => renderer && face(b.dataset.face); });
$$("[data-cur]").forEach((c) => { c.onchange = () => { S.cur = c.value; store.set("cur", S.cur); draw(); }; });
$("#alloy").onchange = (e) => { S.alloy = e.target.value; gold.color.set(ALLOYS[S.alloy].color); dirty = true; draw(); };
$("#refresh").onclick = loadPrices;
draw(); init3d();
json("models/models.json").then((m) => { models = m; draw(); loadModel(); }).catch(() => { box.classList.add("failed"); });
loadPrices();
