/* Shared helpers: language, sizes, formatting */
(function () {
  const CFG = window.L30_CONFIG;

  const STR = {
    fa: {
      all: "همه", tops: "بالاتنه", pants: "شلوار", top: "بالاتنه",
      sizes: "سایزها", size: "سایز", available: "موجود", soldOut: "تمام شد",
      left: "عدد", search: "جستجو یا بارکد…", message: "سفارش در اینستاگرام",
      chooseSize: "سایز را انتخاب کنید", copied: "کپی شد ✓ در دایرکت روی کادر پیام بزنید و Paste را بزنید",
      orderText: "سلام، این محصول را می‌خواهم", link: "لینک",
      dmHint: "با زدن دکمه، متن سفارش (سایز، قیمت و لینک محصول) کپی می‌شود. در دایرکت روی کادر پیام بزنید و «Paste» را بزنید، بعد ارسال کنید.", noItems: "محصولی پیدا نشد",
      loading: "در حال بارگذاری…", loadError: "بارگذاری نشد. دوباره تلاش کنید.",
      inStockOnly: "فقط موجودها", code: "کد", close: "بستن", updated: "به‌روزرسانی",
      // admin
      inventory: "انبار", add: "افزودن", scan: "اسکن", edit: "ویرایش", save: "ذخیره",
      cancel: "انصراف", del: "حذف", name: "نام", category: "دسته", price: "قیمت",
      description: "توضیحات", photos: "عکس‌ها", addPhotos: "افزودن عکس (یک یا چند عکس)", qty: "تعداد",
      barcode: "بارکد", hidden: "در کاتالوگ نشان نده", total: "مجموع",
      sold: "فروش −۱", received: "ورود +۱", scanHint: "دوربین را روی بارکد بگیرید",
      notFound: "این بارکد ثبت نشده", typeBarcode: "بارکد را تایپ کنید",
      saving: "در حال ذخیره…", saved: "ذخیره شد", saveError: "ذخیره نشد",
      confirmDelete: "این محصول حذف شود؟", login: "ورود", token: "کلید دسترسی GitHub",
      logout: "خروج", demo: "حالت آزمایشی: اطلاعات فقط روی همین گوشی ذخیره می‌شود",
      viewCatalog: "دیدن کاتالوگ", nameRequired: "نام را وارد کنید",
      badToken: "کلید درست نیست یا دسترسی نوشتن ندارد", useBarcode: "این بارکد برای",
      assign: "ثبت بارکد", lowStock: "کم‌موجود", pending: "تغییرات در صف ذخیره",
      catalogNote: "کاتالوگ عمومی معمولاً ظرف ۱ تا ۲ دقیقه به‌روز می‌شود",
      sell: "فروش", sellTitle: "کدام سایز فروخته شد؟", soldOne: "۱ عدد فروخته شد", undo: "برگشت",
      sellHint: "روی سایز بزنید تا یک عدد کم شود", cover: "عکس اصلی", szLetters: "حرفی S M L XL 2XL 3XL", thousand: "هزار", million: "میلیون", billion: "میلیارد", newCat: "＋ دسته جدید…", catNameFa: "نام دسته (فارسی)", catNameEn: "نام انگلیسی (اختیاری)",
      sizeType: "نوع سایز", szTop: "S M L XL 2XL 3XL", szPants: "عددی ۳۰ تا ۳۸", szOne: "تک سایز", addCat: "افزودن دسته", copyLink: "کپی لینک ورود خودکار",
      linkCopied: "لینک ورود کپی شد. فقط برای خودتان نگه دارید؛ هر کس آن را داشته باشد می‌تواند انبار را تغییر دهد.",
      photoHint: "می‌توانید چند عکس را با هم انتخاب کنید. روی ★ بزنید تا عکس اصلی شود.", tagline: "پوشاک مردانه · موجودی لحظه‌ای", newIn: "جدید"
    },
    en: {
      all: "All", tops: "Tops", pants: "Pants", top: "Top",
      sizes: "Sizes", size: "Size", available: "Available", soldOut: "Sold out",
      left: "left", search: "Search or barcode…", message: "Order on Instagram",
      chooseSize: "Choose a size", copied: "Copied ✓ In the chat, tap the message box and choose Paste",
      orderText: "Hi, I'd like this item", link: "Link",
      dmHint: "Tapping the button copies your order (size, price and item link). In the Instagram chat, tap the message box, choose Paste, then send.", noItems: "No items found",
      loading: "Loading…", loadError: "Couldn't load. Please try again.",
      inStockOnly: "In stock only", code: "Code", close: "Close", updated: "Updated",
      inventory: "Inventory", add: "Add", scan: "Scan", edit: "Edit", save: "Save",
      cancel: "Cancel", del: "Delete", name: "Name", category: "Category", price: "Price",
      description: "Description", photos: "Photos", addPhotos: "Add photos (one or more)", qty: "Qty",
      barcode: "Barcode", hidden: "Hide from catalog", total: "Total",
      sold: "Sold −1", received: "Received +1", scanHint: "Point the camera at a barcode",
      notFound: "This barcode isn't registered", typeBarcode: "Type a barcode",
      saving: "Saving…", saved: "Saved", saveError: "Save failed",
      confirmDelete: "Delete this item?", login: "Sign in", token: "GitHub access token",
      logout: "Sign out", demo: "Demo mode: data is saved on this phone only",
      viewCatalog: "View catalog", nameRequired: "Enter a name",
      badToken: "Token is wrong or can't write to the repository", useBarcode: "Use this barcode for",
      assign: "Assign barcode", lowStock: "Low stock", pending: "Changes waiting to save",
      catalogNote: "The public catalog usually updates within 1–2 minutes",
      sell: "Sell", sellTitle: "Which size was sold?", soldOne: "Sold 1", undo: "Undo",
      sellHint: "Tap a size to take one off the count", cover: "Main photo", szLetters: "Letters S M L XL 2XL 3XL", thousand: "thousand", million: "million", billion: "billion", newCat: "＋ New category…", catNameFa: "Category name (Persian)", catNameEn: "English name (optional)",
      sizeType: "Size type", szTop: "S M L XL 2XL 3XL", szPants: "Numbers 30 to 38", szOne: "One size", addCat: "Add category", copyLink: "Copy auto sign-in link",
      linkCopied: "Sign-in link copied. Keep it private: anyone with it can change the inventory.",
      photoHint: "You can pick several photos at once. Tap ★ to make one the main photo.", tagline: "Menswear · live stock", newIn: "New"
    }
  };

  const L = {
    get lang() { return localStorage.getItem("l30_lang") || CFG.defaultLang || "fa"; },
    set lang(v) { localStorage.setItem("l30_lang", v); },
    t(k) { return (STR[L.lang] && STR[L.lang][k]) || STR.en[k] || k; },
    apply() {
      document.documentElement.lang = L.lang;
      document.documentElement.dir = L.lang === "fa" ? "rtl" : "ltr";
      document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = L.t(el.dataset.i18n); });
      document.querySelectorAll("[data-i18n-ph]").forEach(el => { el.placeholder = L.t(el.dataset.i18nPh); });
    },
    toggle() { L.lang = L.lang === "fa" ? "en" : "fa"; L.apply(); },
    num(n) { return Number(n || 0).toLocaleString(L.lang === "fa" ? "fa-IR" : "en-US"); },
    price(n) { return n ? L.num(n) + " " + CFG.currency[L.lang] : ""; }
  };

  const CATS = CFG.categories || [{ id: "top", fa: "بالاتنه", en: "Tops", sizes: "top" }, { id: "pants", fa: "شلوار", en: "Pants", sizes: "pants" }];
  // categories the owner added from the app are stored with the inventory data
  function setCustomCats(list) { (list || []).forEach(c => { if (c && c.id && !CATS.find(x => x.id === c.id)) CATS.push(c); }); }
  function catOf(id) { return CATS.find(c => c.id === id) || { id, fa: id, en: id, sizes: "top" }; }
  function catLabel(id) { const c = catOf(id); return c[L.lang] || c.en; }
  // type: "top" (S–3XL), "pants" (30–38) or "one"; an item can override its category's type
  function sizesFor(cat, type) {
    const t = type || catOf(cat).sizes;
    return t === "pants" ? CFG.pantsSizes : t === "one" ? (CFG.oneSize || ["Free"]) : CFG.topSizes;
  }
  function qtyOf(p, s) { return (p.sizes && p.sizes[s] && p.sizes[s].qty) || 0; }
  function sizesOf(p) { return sizesFor(p.category, p.sizeType); }
  function totalQty(p) { return sizesOf(p).reduce((a, s) => a + qtyOf(p, s), 0); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function codeOf(p) { return "L30-" + String(p.code || 0).padStart(4, "0"); }
  function thumbOf(path) { return path ? path.replace(/\.jpg$/, "-t.jpg") : ""; }
  // Convert Persian/Arabic digits typed by a keyboard into Latin digits
  function normDigits(s) {
    return String(s || "").replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).trim();
  }
  // toast(message, ms, {label, fn}) — optional action button such as Undo
  function toast(msg, ms, action) {
    let el = document.getElementById("toast");
    if (!el) { el = document.createElement("div"); el.id = "toast"; document.body.appendChild(el); }
    el.innerHTML = "";
    const span = document.createElement("span"); span.textContent = msg; el.appendChild(span);
    if (action) {
      const b = document.createElement("button"); b.textContent = action.label;
      b.onclick = () => { el.classList.remove("show"); action.fn(); };
      el.appendChild(b);
    }
    el.classList.toggle("act", !!action);
    el.classList.add("show");
    clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("show"), ms || (action ? 5000 : 2600));
  }

  // show the shop logo in the header and as the browser icon
  document.addEventListener("DOMContentLoaded", () => {
    const img = document.getElementById("logo");
    if (!CFG.logo || !img) return;
    img.onload = () => {
      img.classList.remove("hidden");
      const link = document.querySelector("link[rel=icon]") || document.head.appendChild(document.createElement("link"));
      link.rel = "icon"; link.href = CFG.logo;
    };
    img.src = CFG.logo;
  });

  // Small page per item (p/L30-0012.html). When a customer pastes this link in an
  // Instagram DM, Instagram shows a preview card with the item's photo.
  function itemPagePath(p) { return "p/" + codeOf(p) + ".html"; }
  function itemPageHtml(p, base) {
    const code = codeOf(p), photo = p.photos && p.photos[0];
    const cat = catOf(p.category), title = p.name + " — " + CFG.shopName;
    const desc = [cat.fa, p.price ? Number(p.price).toLocaleString("fa-IR") + " " + CFG.currency.fa : "", code].filter(Boolean).join(" · ");
    const back = "../#" + code;
    return `<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta property="og:site_name" content="${esc(CFG.shopName)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="product">
<meta property="og:url" content="${esc(base + itemPagePath(p))}">
${photo ? `<meta property="og:image" content="${esc(base + photo)}">
<meta property="og:image:type" content="image/jpeg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${esc(base + photo)}">` : ""}
<meta http-equiv="refresh" content="0;url=${esc(back)}">
<script>location.replace(${JSON.stringify(back)})</script>
</head><body style="font-family:sans-serif;text-align:center;padding:40px">
${photo ? `<img src="../${esc(photo)}" alt="" style="max-width:280px;border-radius:12px">` : ""}
<p><a href="${esc(back)}">${esc(p.name)} (${esc(code)})</a></p>
</body></html>
`;
  }

  window.L30 = { itemPagePath, itemPageHtml, CFG, L, CATS, setCustomCats, catOf, catLabel, sizesFor, sizesOf, qtyOf, totalQty, esc, codeOf, thumbOf, normDigits, toast };
})();
