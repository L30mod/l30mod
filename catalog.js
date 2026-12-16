/* Public catalog page */
(function () {
  const { CFG, L, CATS, setCustomCats, catLabel, sizesFor, qtyOf, totalQty, esc, codeOf, thumbOf, normDigits, toast } = window.L30;
  const DEMO = !CFG.github.owner;
  const IG = "https://ig.me/m/" + encodeURIComponent(CFG.instagram);
  const $ = id => document.getElementById(id);

  let products = [];
  let cat = "all", size = null, query = "", current = null, pickedSize = null;

  function imgSrc(path) {
    if (!path) return "";
    if (DEMO) return localStorage.getItem("l30_demo_img:" + path) || "";
    return path;
  }

  async function load() {
    $("grid").innerHTML = "";
    showEmpty(L.t("loading"));
    try {
      let data;
      if (DEMO) data = JSON.parse(localStorage.getItem("l30_demo") || '{"products":[]}');
      else {
        const r = await fetch("data/inventory.json?v=" + Date.now(), { cache: "no-store" });
        if (!r.ok) throw new Error(r.status);
        data = await r.json();
      }
      setCustomCats(data.categories);
      products = (data.products || []).filter(p => !p.hidden);
      render();
    } catch (e) {
      showEmpty(L.t("loadError"));
    }
  }

  function showEmpty(msg) { $("empty").textContent = msg; $("empty").classList.toggle("hidden", !msg); }

  function renderFilters() {
    const used = CATS.filter(c => products.some(p => p.category === c.id));
    $("cats").innerHTML = `<button class="chip ${cat === "all" ? "on" : ""}" data-c="all">${esc(L.t("all"))}</button>` +
      used.map(c => `<button class="chip ${cat === c.id ? "on" : ""}" data-c="${esc(c.id)}">${esc(catLabel(c.id))}</button>`).join("");
    const list = cat === "all" ? [] : sizesFor(cat);
    $("sizes").innerHTML = list.map(s => `<button class="chip ${size === s ? "on" : ""}" data-s="${esc(s)}" dir="ltr">${esc(s)}</button>`).join("");
    $("sizes").classList.toggle("hidden", list.length < 2);
  }

  function render() {
    renderFilters();
    const q = normDigits(query).toLowerCase();
    let list = products.filter(p =>
      (cat === "all" || p.category === cat) &&
      (!size || qtyOf(p, size) > 0) &&
      (!q || (p.name || "").toLowerCase().includes(q) || codeOf(p).toLowerCase().includes(q) || (p.description || "").toLowerCase().includes(q))
    );
    // in-stock first, newest first
    list.sort((a, b) => (totalQty(b) > 0) - (totalQty(a) > 0) || (b.createdAt || 0) - (a.createdAt || 0));
    $("grid").innerHTML = list.map(p => {
      const tot = totalQty(p);
      const sz = sizesFor(p.category).map(s => {
        const n = qtyOf(p, s);
        return `<span class="${n ? "" : "no"}">${esc(s)}${n ? " · <b>" + L.num(n) + "</b>" : ""}</span>`;
      }).join("");
      const ph = p.photos && p.photos[0];
      return `<div class="card ${tot ? "" : "out"}" data-id="${esc(p.id)}">
        <div class="ph">${ph ? `<img loading="lazy" decoding="async" alt="" src="${esc(imgSrc(thumbOf(ph)) || imgSrc(ph))}">` : ""}
          ${(p.photos || []).length > 1 ? `<span class="pcount">📷 ${L.num(p.photos.length)}</span>` : ""}
          ${tot ? (Date.now() - (p.createdAt || 0) < 14 * 864e5 ? `<span class="badge new">${esc(L.t("newIn"))}</span>` : "") : `<span class="badge">${esc(L.t("soldOut"))}</span>`}</div>
        <div class="info"><div class="ct">${esc(catLabel(p.category))}</div><div class="nm">${esc(p.name)}</div>
          ${p.price ? `<div class="pr">${esc(L.price(p.price))}</div>` : ""}
          <div class="sz">${sz}</div></div></div>`;
    }).join("");
    showEmpty(list.length ? "" : L.t("noItems"));
  }

  function open(id) {
    current = products.find(p => p.id === id);
    if (!current) return;
    pickedSize = null;
    $("dName").textContent = current.name;
    $("dPrice").textContent = L.price(current.price);
    $("dCode").textContent = L.t("code") + ": " + codeOf(current);
    $("dDesc").textContent = current.description || "";
    const photos = current.photos || [];
    $("dGal").innerHTML = photos.map(p => `<img alt="" decoding="async" src="${esc(imgSrc(p))}">`).join("");
    $("dGal").classList.toggle("hidden", !photos.length);
    $("dGal").scrollLeft = 0;
    $("dDots").innerHTML = photos.length > 1 ? photos.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("") : "";
    renderSizes();
    prepShare();
    $("detail").classList.remove("hidden");
    document.body.style.overflow = "hidden";
    history.pushState({ d: 1 }, "", "#" + encodeURIComponent(codeOf(current)));
  }

  function renderSizes() {
    $("dSizes").innerHTML = sizesFor(current.category).map(s => {
      const n = qtyOf(current, s);
      return `<button data-s="${esc(s)}" class="${pickedSize === s ? "on" : ""}" ${n ? "" : "disabled"}>${esc(s)}<small>${n ? L.num(n) + " " + esc(L.t("left")) : esc(L.t("soldOut"))}</small></button>`;
    }).join("");
  }

  function close(fromPop) {
    $("detail").classList.add("hidden");
    document.body.style.overflow = "";
    if (!fromPop && history.state && history.state.d) history.back();
  }

  function orderMessage() {
    let txt = L.t("orderText") + ":\n" + current.name + " (" + codeOf(current) + ")";
    if (pickedSize) txt += "\n" + L.t("size") + ": " + pickedSize;
    if (current.price) txt += "\n" + L.t("price") + ": " + L.price(current.price);
    txt += "\n" + new URL(".", location.href).href + "p/" + codeOf(current) + ".html";
    return txt;
  }

  // events
  $("cats").onclick = e => { const b = e.target.closest("[data-c]"); if (!b) return; cat = b.dataset.c; size = null; render(); };
  $("sizes").onclick = e => { const b = e.target.closest("[data-s]"); if (!b) return; size = size === b.dataset.s ? null : b.dataset.s; render(); };
  $("q").oninput = e => { query = e.target.value; render(); };
  $("grid").onclick = e => { const c = e.target.closest(".card"); if (c) open(c.dataset.id); };
  $("dClose").onclick = () => close();
  $("dGal").onscroll = () => {
    const g = $("dGal"), i = Math.round(Math.abs(g.scrollLeft) / (g.clientWidth || 1));
    [...$("dDots").children].forEach((d, k) => d.classList.toggle("on", k === i));
  };
  $("detail").onclick = e => { if (e.target.id === "detail") close(); };
  $("dSizes").onclick = e => { const b = e.target.closest("[data-s]"); if (!b || b.disabled) return; pickedSize = b.dataset.s; renderSizes(); };
  $("dMsg").onclick = () => {
    // Instagram DMs can't be pre-filled, so copy the order text for the customer to paste.
    const txt = orderMessage();
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => toast(L.t("copied"), 5000)).catch(() => {});
  };
  // Phones that can share files: send the item photo itself through the share sheet (Instagram → Chats)
  let shareFile = null;
  async function prepShare() {
    shareFile = null; $("dShare").classList.add("hidden");
    const ph = current && current.photos && current.photos[0];
    if (!ph || DEMO || !navigator.canShare) return;
    try {
      const want = current.id;
      const blob = await (await fetch(ph)).blob();
      const f = new File([blob], codeOf(current) + ".jpg", { type: "image/jpeg" });
      if (current && current.id === want && navigator.canShare({ files: [f] })) { shareFile = f; $("dShare").classList.remove("hidden"); }
    } catch (e) {}
  }
  $("dShare").onclick = async () => {
    if (!shareFile) return;
    const txt = orderMessage();
    try { if (navigator.clipboard) await navigator.clipboard.writeText(txt); } catch (e) {}
    toast(L.t("shareHint"), 6000);
    try { await navigator.share({ files: [shareFile], text: txt }); } catch (e) {}
  };
  window.addEventListener("popstate", () => { if (!$("detail").classList.contains("hidden")) close(true); });
  $("langBtn").onclick = () => { L.toggle(); setLangBtn(); render(); if (current && !$("detail").classList.contains("hidden")) open(current.id); };

  function setLangBtn() { $("langBtn").textContent = L.lang === "fa" ? "EN" : "فا"; }

  $("brand").innerHTML = esc(CFG.shopName) + `<small data-i18n="tagline">${esc(L.t("tagline"))}</small>`;
  document.title = CFG.shopName;
  $("igTop").href = "https://instagram.com/" + encodeURIComponent(CFG.instagram);
  $("dMsg").href = IG;
  L.apply(); setLangBtn();
  load().then(() => {
    // open a product directly from a shared link like ...#L30-0012
    const h = decodeURIComponent(location.hash.slice(1));
    const p = h && products.find(x => codeOf(x) === h);
    if (p) { history.replaceState(null, "", location.pathname); open(p.id); }
  });
})();
