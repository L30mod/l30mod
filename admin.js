/* Owner page: manage items, photos, sizes, barcodes, stock */
(function () {
  const { itemPagePath, itemPageHtml, CFG, L, CATS, setCustomCats, catOf, catLabel, sizesFor, sizesOf, qtyOf, esc, codeOf, thumbOf, normDigits, toast } = window.L30;
  const { GitHubStore, LocalStore } = window.L30Store;
  const Scanner = window.L30Scanner;
  const DEMO = !CFG.github.owner;
  const $ = id => document.getElementById(id);

  let store = null;
  let data = { products: [] };      // last copy saved on the server
  let pending = {}, inflight = {};  // stock changes not yet saved: "id|size" -> delta
  let flushTimer = null, cat = "all", query = "";

  /* ---------- startup / sign in ---------- */
  async function boot() {
    L.apply();
    $("shop").textContent = CFG.shopName; $("loginTitle").textContent = CFG.shopName;
    $("cur").textContent = CFG.currency[L.lang];
    if (DEMO) { store = new LocalStore(); return enter(); }
    // a personal sign-in link (admin.html#k=KEY) signs in and remembers the key
    const m = location.hash.match(/[#&]k=([^&]+)/);
    if (m) { saveToken(decodeURIComponent(m[1])); history.replaceState(null, "", location.pathname); }
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    const tok = loadToken();
    if (tok) {
      store = new GitHubStore(CFG.github, tok);
      try { await store.checkAccess(); return enter(); }
      catch (e) {
        // only forget the key if GitHub says it's wrong; slow or blocked connections keep it
        if (e.status === 401) clearToken(); else return enter();
      }
    }
    $("loginView").classList.remove("hidden");
  }

  function saveToken(t) {
    try { localStorage.setItem("l30_token", t); } catch (e) {}
    document.cookie = "l30_token=" + encodeURIComponent(t) + "; max-age=31536000; path=/; SameSite=Strict; Secure";
  }
  function loadToken() {
    let t = null;
    try { t = localStorage.getItem("l30_token"); } catch (e) {}
    if (!t) {
      const c = document.cookie.match(/(?:^|; )l30_token=([^;]+)/);
      if (c) { t = decodeURIComponent(c[1]); try { localStorage.setItem("l30_token", t); } catch (e) {} }
    }
    return t;
  }
  function clearToken() {
    try { localStorage.removeItem("l30_token"); } catch (e) {}
    document.cookie = "l30_token=; max-age=0; path=/; Secure";
  }

  $("loginBtn").onclick = async () => {
    const tok = $("tokenIn").value.trim();
    if (!tok) return;
    $("loginBtn").disabled = true; $("loginErr").textContent = "";
    store = new GitHubStore(CFG.github, tok);
    try {
      await store.checkAccess();
      saveToken(tok);
      $("loginView").classList.add("hidden");
      enter();
    } catch (e) { $("loginErr").textContent = L.t("badToken") + " (" + (e.status || e.message) + ")"; }
    $("loginBtn").disabled = false;
  };
  $("loginLang").onclick = () => { L.toggle(); $("loginLang").textContent = L.lang === "fa" ? "English" : "فارسی"; };
  $("logoutBtn").onclick = () => { if (confirm(L.t("logout") + "?")) { clearToken(); location.reload(); } };
  $("linkBtn").onclick = () => {
    const link = location.origin + location.pathname + "#k=" + encodeURIComponent(loadToken() || "");
    if (navigator.clipboard) navigator.clipboard.writeText(link).then(() => toast(L.t("linkCopied"), 5000));
  };

  async function enter() {
    $("appView").classList.remove("hidden");
    $("demoBanner").classList.toggle("hidden", !DEMO);
    $("linkBtn").classList.toggle("hidden", DEMO);
    setLangBtn();
    await refresh();
  }

  async function refresh() {
    setSync(L.t("loading"));
    try { data = (await store.load()).data; setSync(""); }
    catch (e) { setSync(L.t("loadError")); }
    render();
  }
  function setSync(msg) { $("syncState").textContent = msg; }

  /* ---------- stock with unsaved changes ---------- */
  const key = (id, s) => id + "|" + s;
  function qty(p, s) { const k = key(p.id, s); return Math.max(0, qtyOf(p, s) + (inflight[k] || 0) + (pending[k] || 0)); }
  function total(p) { return sizesOf(p).reduce((a, s) => a + qty(p, s), 0); }

  function changeQty(id, s, delta) {
    const p = data.products.find(x => x.id === id);
    if (!p) return false;
    if (delta < 0 && qty(p, s) <= 0) return false;
    const k = key(id, s);
    pending[k] = (pending[k] || 0) + delta;
    render();
    clearTimeout(flushTimer); flushTimer = setTimeout(flush, 1200);
    setSync(L.t("pending"));
    return true;
  }

  async function flush() {
    if (Object.keys(inflight).length) { flushTimer = setTimeout(flush, 800); return; }
    if (!Object.keys(pending).length) return;
    inflight = pending; pending = {};
    setSync(L.t("saving"));
    const batch = inflight;
    try {
      data = await store.update(d => {
        for (const k in batch) {
          const [id, s] = k.split("|");
          const p = d.products.find(x => x.id === id);
          if (!p) continue;
          p.sizes = p.sizes || {}; p.sizes[s] = p.sizes[s] || { qty: 0, barcode: "" };
          p.sizes[s].qty = Math.max(0, (p.sizes[s].qty || 0) + batch[k]);
          p.updatedAt = Date.now();
        }
      }, "Update stock");
      inflight = {};
      setSync(Object.keys(pending).length ? L.t("pending") : L.t("saved"));
    } catch (e) {
      // put the changes back and try again shortly
      for (const k in batch) pending[k] = (pending[k] || 0) + batch[k];
      inflight = {};
      setSync(L.t("saveError") + " — " + L.t("pending"));
      clearTimeout(flushTimer); flushTimer = setTimeout(flush, 6000);
    }
    render();
  }
  window.addEventListener("beforeunload", e => { if (Object.keys(pending).length || Object.keys(inflight).length) { e.preventDefault(); e.returnValue = ""; } });

  function imgTag(path, attrs) {
    const fb = store.fallbackUrl(path);
    return `<img alt="" ${attrs || ""} src="${esc(store.imageUrl(path))}"${fb ? ` data-fb="${esc(fb)}" onerror="if(this.dataset.fb){this.src=this.dataset.fb;this.dataset.fb=''}"` : ""}>`;
  }

  /* ---------- list ---------- */
  function render() {
    setCustomCats(data.categories);
    const used = CATS.filter(c => data.products.some(p => p.category === c.id));
    $("cats").innerHTML = `<button class="chip ${cat === "all" ? "on" : ""}" data-c="all">${esc(L.t("all"))}</button>` +
      used.map(c => `<button class="chip ${cat === c.id ? "on" : ""}" data-c="${esc(c.id)}">${esc(catLabel(c.id))}</button>`).join("");
    const q = normDigits(query).toLowerCase();
    const list = data.products.filter(p => (cat === "all" || p.category === cat) && (!q ||
      (p.name || "").toLowerCase().includes(q) || codeOf(p).toLowerCase().includes(q) ||
      Object.values(p.sizes || {}).some(v => v && v.barcode && String(v.barcode).toLowerCase() === q)))
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    const units = data.products.reduce((a, p) => a + total(p), 0);
    $("summary").textContent = L.num(data.products.length) + " · " + L.t("total") + ": " + L.num(units);
    $("list").innerHTML = list.map(p => {
      const ph = p.photos && p.photos[0];
      const chips = sizesOf(p).map(s => {
        const n = qty(p, s);
        return `<span class="qc ${n === 0 ? "zero" : n <= 1 ? "low" : ""}"><button data-d="-1" data-id="${esc(p.id)}" data-s="${esc(s)}">−</button><span>${esc(s)}: <b>${n}</b></span><button data-d="1" data-id="${esc(p.id)}" data-s="${esc(s)}">+</button></span>`;
      }).join("");
      return `<div class="item">
        ${ph ? imgTag(thumbOf(ph), 'loading="lazy"') : `<div class="noimg"></div>`}
        <div class="body">
          <div class="t"><b>${esc(p.name)}</b></div>
          <div class="status">${esc(codeOf(p))} · ${esc(catLabel(p.category))} · ${esc(L.t("total"))}: ${L.num(total(p))}${p.price ? " · " + esc(L.price(p.price)) : ""}${p.hidden ? " · 🚫" : ""}</div>
          <div class="qrow">${chips}</div>
          <div class="acts"><button class="btn sell" data-sell="${esc(p.id)}" ${total(p) ? "" : "disabled"}>🛍 ${esc(L.t("sell"))}</button><button class="btn" data-edit="${esc(p.id)}">✎ ${esc(L.t("edit"))}</button></div>
        </div></div>`;
    }).join("");
    $("empty").textContent = L.t("noItems");
    $("empty").classList.toggle("hidden", list.length > 0);
  }

  $("cats").onclick = e => { const b = e.target.closest("[data-c]"); if (b) { cat = b.dataset.c; render(); } };
  $("q").oninput = e => { query = e.target.value; render(); };
  $("q").onkeydown = e => { // a USB/Bluetooth scanner types the code and presses Enter
    if (e.key !== "Enter") return;
    const code = normDigits(e.target.value);
    if (code && findByBarcode(code).length) { e.target.value = ""; query = ""; render(); openScan(code); }
  };
  $("list").onclick = e => {
    const b = e.target.closest("[data-d]");
    if (b) return changeQty(b.dataset.id, b.dataset.s, Number(b.dataset.d));
    const ed = e.target.closest("[data-edit]");
    if (ed) openEdit(ed.dataset.edit);
    const sl = e.target.closest("[data-sell]");
    if (sl) openSell(sl.dataset.sell);
  };
  $("addBtn").onclick = () => openEdit(null);
  $("scanBtn").onclick = () => openScan();
  function setLangBtn() { $("langBtn").textContent = L.lang === "fa" ? "EN" : "فا"; }
  $("langBtn").onclick = () => { L.toggle(); setLangBtn(); $("cur").textContent = CFG.currency[L.lang]; render(); };
  document.querySelectorAll("[data-close]").forEach(b => b.onclick = () => closeModal(b.dataset.close));
  function openModal(id) { $(id).classList.remove("hidden"); document.body.style.overflow = "hidden"; }
  function closeModal(id) {
    $(id).classList.add("hidden"); document.body.style.overflow = "";
    if (id === "scanM") Scanner.stop();
  }

  /* ---------- add / edit ---------- */
  let ed = null; // { id, photos:[{path, src, full, thumb}], removed:[], sizes:{} }

  function openEdit(id) {
    const p = id ? data.products.find(x => x.id === id) : null;
    ed = {
      id: p ? p.id : null,
      photos: (p && p.photos || []).map(path => ({ path, src: store.imageUrl(thumbOf(path)) })),
      removed: [],
      sizes: JSON.parse(JSON.stringify((p && p.sizes) || {}))
    };
    if (p) sizesOf(p).forEach(s => { ed.sizes[s] = ed.sizes[s] || { qty: 0, barcode: "" }; ed.sizes[s].qty = qty(p, s); });
    $("eTitle").textContent = p ? L.t("edit") + " · " + codeOf(p) : L.t("add");
    $("eName").value = p ? p.name : "";
    fillCats();
    $("eCat").value = p ? p.category : (cat !== "all" ? cat : CATS[0].id);
    lastCat = $("eCat").value;
    $("eSzType").value = (p && p.sizeType) || catOf($("eCat").value).sizes;
    $("newCat").classList.add("hidden");
    $("ePrice").value = p && p.price ? Number(p.price).toLocaleString("en-US") : "";
    priceHint();
    $("eDesc").value = p ? p.description || "" : "";
    $("eHidden").checked = !!(p && p.hidden);
    $("eDel").classList.toggle("hidden", !p);
    $("eStatus").textContent = "";
    $("eSave").disabled = false;
    renderThumbs(); renderSizeRows();
    openModal("editM");
  }

  function renderThumbs() {
    $("eThumbs").innerHTML = ed.photos.map((ph, i) => `<div class="th">${ph.path ? imgTag(thumbOf(ph.path)) : `<img alt="" src="${esc(ph.src)}">`}
        <button type="button" class="rm" data-rm="${i}" aria-label="remove">✕</button>
        ${i === 0 ? `<span class="cover">${esc(L.t("cover"))}</span>` : `<button type="button" class="star" data-cover="${i}" aria-label="cover">★</button>`}</div>`).join("");
    $("phCount").textContent = L.num(ed.photos.length);
    $("eThumbs").classList.toggle("hidden", !ed.photos.length);
  }
  $("eThumbs").onclick = e => {
    e.preventDefault();
    const rm = e.target.closest("[data-rm]");
    if (rm) { const [ph] = ed.photos.splice(Number(rm.dataset.rm), 1); if (ph.path) ed.removed.push(ph.path); renderThumbs(); return; }
    const cv = e.target.closest("[data-cover]");
    if (cv) { const [ph] = ed.photos.splice(Number(cv.dataset.cover), 1); ed.photos.unshift(ph); renderThumbs(); }
  };
  $("addPhBtn").onclick = () => $("eFiles").click();
  $("eFiles").onchange = async e => {
    const files = [...e.target.files]; e.target.value = "";
    if (files.length) $("eStatus").textContent = L.t("loading");
    for (const f of files) {
      try {
        const full = await resizeImage(f, 1080, 0.78);
        const thumb = await resizeImage(f, 420, 0.72);
        ed.photos.push({ full, thumb, src: "data:image/jpeg;base64," + thumb });
        renderThumbs();
      } catch (err) { toast("Photo error"); }
    }
    $("eStatus").textContent = "";
  };

  function readSizeRows() {
    $("eSizes").querySelectorAll("tr").forEach(tr => {
      const s = tr.dataset.s;
      ed.sizes[s] = { qty: Math.max(0, parseInt(normDigits(tr.querySelector(".q input").value), 10) || 0), barcode: normDigits(tr.querySelector(".b input").value) };
    });
  }
  function renderSizeRows() {
    $("eSizes").innerHTML = sizesFor($("eCat").value, $("eSzType").value).map(s => {
      const v = ed.sizes[s] || { qty: 0, barcode: "" };
      return `<tr data-s="${esc(s)}"><td class="s">${esc(s)}</td>
        <td class="q"><input class="in" inputmode="numeric" dir="ltr" value="${v.qty || 0}"></td>
        <td class="b"><div class="row" style="gap:6px"><input class="in" dir="ltr" value="${esc(v.barcode || "")}"><button type="button" class="icon" data-scanfor="${esc(s)}">▦</button></div></td></tr>`;
    }).join("");
  }
  let lastCat = null;
  function fillCats() {
    $("eCat").innerHTML = CATS.map(c => `<option value="${esc(c.id)}">${esc(catLabel(c.id))}</option>`).join("")
      + `<option value="__new">${esc(L.t("newCat"))}</option>`;
  }
  // show commas while typing the price, plus the amount in words (e.g. 18 million)
  function priceHint() {
    const n = parseInt(normDigits($("ePrice").value).replace(/[^\d]/g, ""), 10) || 0;
    let words = "";
    if (n >= 1e9) words = L.num(+(n / 1e9).toFixed(3)) + " " + L.t("billion");
    else if (n >= 1e6) words = L.num(+(n / 1e6).toFixed(3)) + " " + L.t("million");
    else if (n >= 1e3) words = L.num(+(n / 1e3).toFixed(3)) + " " + L.t("thousand");
    $("priceHint").textContent = n ? (words ? words + " " + CFG.currency[L.lang] : L.price(n)) : "";
  }
  $("ePrice").oninput = () => {
    const el = $("ePrice");
    const digits = normDigits(el.value).replace(/[^\d]/g, "").replace(/^0+(?=\d)/, "");
    el.value = digits ? Number(digits).toLocaleString("en-US") : "";
    priceHint();
  };

  $("eCat").onchange = () => {
    if ($("eCat").value === "__new") {
      $("eCat").value = lastCat;
      $("ncFa").value = ""; $("ncEn").value = ""; $("ncSizes").value = "top";
      $("newCat").classList.remove("hidden"); $("ncFa").focus();
      return;
    }
    lastCat = $("eCat").value;
    $("eSzType").value = catOf(lastCat).sizes;
    readSizeRows(); renderSizeRows();
  };
  $("eSzType").onchange = () => { readSizeRows(); renderSizeRows(); };
  $("ncCancel").onclick = () => $("newCat").classList.add("hidden");
  $("ncAdd").onclick = async () => {
    const fa = $("ncFa").value.trim(), en = $("ncEn").value.trim() || fa;
    if (!fa) return toast(L.t("nameRequired"));
    const existing = CATS.find(c => c.fa === fa || c.en.toLowerCase() === en.toLowerCase());
    let id = existing && existing.id;
    if (!id) {
      const c = { id: "c" + Date.now().toString(36), fa, en, sizes: $("ncSizes").value };
      $("ncAdd").disabled = true;
      try {
        data = await store.update(d => { d.categories = d.categories || []; d.categories.push(c); }, "Add category " + en);
        setCustomCats(data.categories); id = c.id;
      } catch (e) { toast(L.t("saveError")); $("ncAdd").disabled = false; return; }
      $("ncAdd").disabled = false;
    }
    fillCats(); $("eCat").value = id; lastCat = id; $("eSzType").value = catOf(id).sizes;
    $("newCat").classList.add("hidden");
    readSizeRows(); renderSizeRows(); render();
    toast(L.t("saved"));
  };
  $("eSizes").onclick = e => {
    const b = e.target.closest("[data-scanfor]");
    if (!b) return;
    const input = b.parentElement.querySelector("input");
    openScan(null, code => { input.value = code; closeModal("scanM"); });
  };

  $("eSave").onclick = async () => {
    readSizeRows();
    const name = $("eName").value.trim();
    if (!name) return toast(L.t("nameRequired"));
    const category = $("eCat").value;
    const sizes = {};
    const sizeType = $("eSzType").value;
    sizesFor(category, sizeType).forEach(s => { sizes[s] = ed.sizes[s] || { qty: 0, barcode: "" }; });
    // warn about a barcode already used by another item
    for (const s in sizes) {
      const bc = sizes[s].barcode;
      if (!bc) continue;
      const clash = data.products.find(p => p.id !== ed.id && Object.values(p.sizes || {}).some(v => v && v.barcode === bc));
      if (clash && !confirm(L.t("barcode") + " " + bc + " → " + clash.name + "\nOK?")) return;
    }
    $("eSave").disabled = true; $("eStatus").textContent = L.t("saving");
    try {
      const id = ed.id || Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const photos = [];
      for (const ph of ed.photos) {
        if (ph.path) { photos.push(ph.path); continue; }
        const path = "images/" + id + "-" + Math.random().toString(36).slice(2, 8) + ".jpg";
        await store.putImage(path, ph.full);
        await store.putImage(thumbOf(path), ph.thumb);
        ph.path = path; photos.push(path);
      }
      const fields = {
        name, category, photos, sizes, sizeType,
        price: parseInt(normDigits($("ePrice").value).replace(/[^\d]/g, ""), 10) || 0,
        description: $("eDesc").value.trim(),
        hidden: $("eHidden").checked
      };
      const isNew = !ed.id;
      // the form shows the stock as typed, so drop unsaved +/- for this item
      Object.keys(pending).forEach(k => { if (k.startsWith(id + "|")) delete pending[k]; });
      data = await store.update(d => {
        let p = d.products.find(x => x.id === id);
        if (!p) { p = { id, code: d.nextCode || 1, createdAt: Date.now() }; d.nextCode = (d.nextCode || 1) + 1; d.products.push(p); }
        Object.assign(p, fields, { updatedAt: Date.now() });
      }, (isNew ? "Add " : "Edit ") + name);
      for (const path of ed.removed) { await store.deleteFile(path); await store.deleteFile(thumbOf(path)); }
      const saved = data.products.find(x => x.id === id);
      if (saved) store.putText(itemPagePath(saved), itemPageHtml(saved, siteBase()), "Item page " + itemPagePath(saved)).catch(() => {});
      closeModal("editM"); render();
      toast(L.t("saved") + (DEMO ? "" : " · " + L.t("catalogNote")), 3500);
    } catch (e) {
      $("eStatus").textContent = L.t("saveError") + " (" + (e.status || e.message) + ")";
      $("eSave").disabled = false;
    }
  };

  $("eDel").onclick = async () => {
    if (!ed.id || !confirm(L.t("confirmDelete"))) return;
    const p = data.products.find(x => x.id === ed.id);
    $("eStatus").textContent = L.t("saving");
    try {
      data = await store.update(d => { d.products = d.products.filter(x => x.id !== ed.id); }, "Delete " + (p ? p.name : ed.id));
      for (const path of (p && p.photos) || []) { await store.deleteFile(path); await store.deleteFile(thumbOf(path)); }
      if (p) store.deleteFile(itemPagePath(p)).catch(() => {});
      closeModal("editM"); render();
    } catch (e) { $("eStatus").textContent = L.t("saveError"); }
  };

  function siteBase() { return new URL(".", location.href).href; }

  function resizeImage(file, max, quality) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement("canvas");
        c.width = Math.round(img.naturalWidth * scale); c.height = Math.round(img.naturalHeight * scale);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        res(c.toDataURL("image/jpeg", quality).split(",")[1]);
      };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("image")); };
      img.src = url;
    });
  }

  /* ---------- sell: tap a size to take one off ---------- */
  let sellId = null;
  function openSell(id) {
    sellId = id;
    renderSell();
    openModal("sellM");
  }
  function renderSell() {
    const p = data.products.find(x => x.id === sellId);
    if (!p) return;
    const ph = p.photos && p.photos[0];
    $("sellHead").innerHTML = `${ph ? imgTag(thumbOf(ph), 'style="width:56px;height:70px;object-fit:cover;border-radius:10px"') : ""}
      <div><b>${esc(p.name)}</b><div class="status">${esc(codeOf(p))} · ${esc(catLabel(p.category))}</div></div>`;
    $("sellSizes").innerHTML = sizesOf(p).map(s => {
      const n = qty(p, s);
      return `<button data-s="${esc(s)}" ${n ? "" : "disabled"}><b>${esc(s)}</b><small>${L.num(n)}</small></button>`;
    }).join("");
  }
  function sellOne(id, s) {
    const p = data.products.find(x => x.id === id);
    if (!p || !changeQty(id, s, -1)) { toast(L.t("soldOut")); return false; }
    toast(L.t("soldOne") + " · " + p.name + " · " + L.t("size") + " " + s + " · " + L.t("available") + ": " + L.num(qty(p, s)), 6000,
      { label: L.t("undo"), fn: () => { changeQty(id, s, 1); if (!$("sellM").classList.contains("hidden")) renderSell(); } });
    return true;
  }
  $("sellSizes").onclick = e => {
    const b = e.target.closest("[data-s]");
    if (!b || b.disabled) return;
    if (sellOne(sellId, b.dataset.s)) closeModal("sellM");
  };

  /* ---------- scanning ---------- */
  let captureCb = null;

  function findByBarcode(code) {
    const out = [];
    data.products.forEach(p => sizesOf(p).forEach(s => {
      const v = p.sizes && p.sizes[s];
      if (v && v.barcode && String(v.barcode) === code) out.push({ p, s });
    }));
    return out;
  }

  async function openScan(code, onCapture) {
    captureCb = onCapture || null;
    $("scanResult").innerHTML = ""; $("manualCode").value = "";
    $("scanMsg").textContent = L.t("scanHint");
    openModal("scanM");
    if (code) handleCode(code);
    try {
      await Scanner.start($("vid"), handleCode);
      $("vidBox").classList.remove("hidden");
    } catch (e) {
      // no camera or permission denied: typing or a USB/Bluetooth scanner still works
      $("vidBox").classList.add("hidden");
      $("scanMsg").textContent = L.t("typeBarcode");
      $("manualCode").focus();
    }
  }

  $("manualGo").onclick = () => { const c = normDigits($("manualCode").value); if (c) { $("manualCode").value = ""; handleCode(c); } };
  $("manualCode").onkeydown = e => { if (e.key === "Enter") $("manualGo").onclick(); };

  function handleCode(code) {
    code = normDigits(code);
    if (captureCb) return captureCb(code);
    const hits = findByBarcode(code);
    if (!hits.length) return showAssign(code);
    $("scanResult").innerHTML = hits.map(({ p, s }) => {
      const ph = p.photos && p.photos[0];
      return `<div class="result"><div class="row">
          ${ph ? imgTag(thumbOf(ph), 'style="width:56px;height:70px;object-fit:cover;border-radius:8px"') : ""}
          <div style="flex:1"><b>${esc(p.name)}</b><div class="status">${esc(codeOf(p))} · ${esc(L.t("size"))} <b dir="ltr">${esc(s)}</b> · ${esc(L.t("available"))}: <b data-left="${esc(p.id)}|${esc(s)}">${L.num(qty(p, s))}</b></div></div></div>
        <div class="grid2"><button class="btn primary big" data-act="-1" data-id="${esc(p.id)}" data-s="${esc(s)}">${esc(L.t("sold"))}</button>
          <button class="btn big" data-act="1" data-id="${esc(p.id)}" data-s="${esc(s)}">${esc(L.t("received"))}</button></div></div>`;
    }).join("");
  }

  $("scanResult").onclick = e => {
    const b = e.target.closest("[data-act]");
    if (b) {
      const d = Number(b.dataset.act);
      if (d < 0) { if (!sellOne(b.dataset.id, b.dataset.s)) return; }
      else {
        const p = data.products.find(x => x.id === b.dataset.id);
        changeQty(b.dataset.id, b.dataset.s, d);
        toast(p.name + " · " + b.dataset.s + ": " + L.num(qty(p, b.dataset.s)));
      }
      $("scanResult").innerHTML = "";
      Scanner.resetRepeat();
      return;
    }
    const a = e.target.closest("#assignBtn");
    if (a) assignBarcode(a.dataset.code);
  };

  function showAssign(code) {
    const opts = data.products.slice().sort((a, b) => (a.name || "").localeCompare(b.name || ""))
      .map(p => `<option value="${esc(p.id)}">${esc(p.name)} (${esc(codeOf(p))})</option>`).join("");
    $("scanResult").innerHTML = `<div class="result"><b>${esc(L.t("notFound"))}</b> <span dir="ltr">${esc(code)}</span>
      ${opts ? `<p class="muted">${esc(L.t("useBarcode"))}:</p>
      <div class="row"><select class="in" id="asP">${opts}</select><select class="in" id="asS" style="width:90px"></select></div>
      <button class="btn primary big" id="assignBtn" data-code="${esc(code)}" style="width:100%;margin-top:10px">${esc(L.t("assign"))}</button>` : ""}</div>`;
    if (!opts) return;
    const fill = () => {
      const p = data.products.find(x => x.id === $("asP").value);
      $("asS").innerHTML = sizesOf(p).map(s => `<option>${esc(s)}</option>`).join("");
    };
    $("asP").onchange = fill; fill();
  }

  async function assignBarcode(code) {
    const id = $("asP").value, s = $("asS").value;
    try {
      data = await store.update(d => {
        const p = d.products.find(x => x.id === id);
        if (!p) return;
        p.sizes = p.sizes || {}; p.sizes[s] = p.sizes[s] || { qty: 0, barcode: "" };
        p.sizes[s].barcode = code; p.updatedAt = Date.now();
      }, "Set barcode");
      Scanner.resetRepeat();
      handleCode(code);
      render();
    } catch (e) { toast(L.t("saveError")); }
  }

  boot();
})();
