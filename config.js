// ====== Shop settings: edit these once ======
window.L30_CONFIG = {
  shopName: "L30 Mod",
  instagram: "l30mod",          // Instagram username (without @)
  logo: "logo.webp",            // shop logo shown in the header (round); leave "" for none
  currency: { fa: "تومان", en: "Toman" },
  defaultLang: "fa",            // "fa" (Persian) or "en"

  // Where the data lives. Fill in after creating the GitHub repository.
  // Leave owner empty to run in demo mode (data stays on this phone only).
  github: {
    owner: "L30mod" ,          // GitHub username that owns the repository
    repo: "l30mod",             // repository name
    branch: "main"
  },

  // Categories. "sizes" picks the size list: "top" (S–3XL), "pants" (35–45) or "one" (one size).
  // You can add, rename or reorder these. Don't change an "id" once items use it.
  categories: [
    { id: "tshirt",     fa: "تی‌شرت",        en: "T-shirts",     sizes: "top" },
    { id: "longsleeve", fa: "آستین بلند",     en: "Long sleeves", sizes: "top" },
    { id: "shirt",      fa: "پیراهن",        en: "Shirts",       sizes: "top" },
    { id: "polo",       fa: "پولوشرت",       en: "Polos",        sizes: "top" },
    { id: "sweater",    fa: "بافت و سویشرت", en: "Sweaters",     sizes: "top" },
    { id: "hoodie",     fa: "هودی",          en: "Hoodies",      sizes: "top" },
    { id: "puffer",     fa: "پافر",          en: "Puffers",      sizes: "top" },
    { id: "jacket",     fa: "کاپشن و کت",    en: "Jackets",      sizes: "top" },
    { id: "pants",      fa: "شلوار بلند",    en: "Long pants",   sizes: "pants" },
    { id: "jeans",      fa: "شلوار جین",     en: "Jeans",        sizes: "pants" },
    { id: "jogger",     fa: "جاگر",          en: "Joggers",      sizes: "pants" },
    { id: "shorts",     fa: "شلوارک",        en: "Shorts",       sizes: "pants" },
    { id: "accessory",  fa: "اکسسوری",       en: "Accessories",  sizes: "one" },
    { id: "top",        fa: "سایر بالاتنه",  en: "Other tops",   sizes: "top" }
  ],

  topSizes: ["S", "M", "L", "XL", "2XL", "3XL"],
  oneSize: ["Free"],
  pantsSizes: ["35", "36", "37", "38", "39", "40", "41", "42", "43", "44", "45"]
};
