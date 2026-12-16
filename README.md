# L30 Mod — inventory and catalog

Two pages, no server, free hosting on GitHub Pages (GitHub is fully available in Iran).

- `index.html` is the **public catalog** for the Instagram bio link. Customers see photos, price, and how many are left in each size, pick a size, and tap **Order on Instagram**. That copies a ready message (item name, code, size) and opens a DM to @l30mod, where they paste it. Instagram doesn't let websites pre-fill DMs.
- `admin.html` is the **owner page**. Add items with photos, prices, stock per size, and a barcode per size. Scan a barcode with the phone camera (or a USB/Bluetooth scanner, or type it) and tap **Sold −1** or **Received +1**. You can also tap −/+ next to each size. Scanning a tag that isn't registered lets you attach it to an item and size on the spot.
- Persian by default with an English toggle on both pages.
- Categories: t-shirts, long sleeves, shirts, polos, sweaters, hoodies, puffers, jackets, long pants, jeans, shorts, accessories. Tops use S–3XL, pants/jeans/joggers/shorts use 30–38 by default (each item can switch to S–3XL letters), accessories are one size. Edit the list in `config.js`.
- **Selling one item**: tap the green **Sell** button on the item, then tap the size (e.g. S). One is taken off and an **Undo** button appears for a few seconds. Or tap **Scan**, scan the tag, then **Sold −1**.

## One-time setup (about 15 minutes)

1. **Create a GitHub account** at github.com, if you don't have one.
2. **Create a public repository**, for example `l30mod`, and upload every file in this folder, keeping the folders (`data/`, `images/`, `vendor/`).
   The repository has to be public for free GitHub Pages. Only the catalog data and photos are in it. The access key is never stored there.
3. **Turn on the website**: repository → Settings → Pages → "Deploy from a branch" → branch `main`, folder `/ (root)` → Save.
   After a minute the site is at `https://l30mod.github.io/l30mod/`.
4. **Edit `config.js`** in the repository and fill in `owner` (your GitHub username) and `repo` (`l30mod`).
   Until those are filled in, the owner page runs in demo mode and saves only on that phone.
5. **Make an access key for the owner page**: github.com → Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token.
   - Repository access: *Only select repositories* → `l30mod`
   - Permissions → Repository permissions → **Contents: Read and write**
   - Expiration: the longest allowed (set a reminder to renew it)
   Copy the key (starts with `github_pat_`).
6. **On the owner's phone**, open `https://l30mod.github.io/l30mod/admin.html`, paste the key, sign in, then use "Add to Home Screen" so it opens like an app. The key stays on that phone only.
7. **Instagram bio**: put `https://l30mod.github.io/l30mod/` as the link.

## Good to know

- Changes appear in the owner page right away. The public catalog updates about 1–2 minutes later, while GitHub republishes the site.
- Stock taps are grouped and saved every second or so. If the connection drops, they wait and retry; the page shows "Changes waiting to save".
- Two phones can be used at once. Each save re-reads the latest data first, so counts don't overwrite each other.
- Photos are shrunk on the phone before upload (about 150 KB, plus a small thumbnail for the catalog grid), so pages stay light on slow connections.
- Every change is a commit in the repository, so there's a full history and anything can be undone from GitHub.
- Camera scanning needs the site opened over https (GitHub Pages is). On iPhone it uses the bundled ZXing library in `vendor/` (Apache-2.0).
- Item links: each item has a code like `L30-0012`; `.../l30mod/#L30-0012` opens that item directly, handy for Instagram posts.

---

## راهنمای کوتاه (فارسی)

- **صفحه کاتالوگ** (`index.html`): لینک بیو اینستاگرام. مشتری عکس، قیمت و تعداد موجود هر سایز را می‌بیند، سایز را انتخاب می‌کند و «سفارش در اینستاگرام» را می‌زند. متن سفارش کپی می‌شود و دایرکت پیج باز می‌شود.
- **صفحه مدیریت** (`admin.html`): افزودن محصول با عکس، قیمت، تعداد هر سایز و بارکد. با دوربین گوشی بارکد را اسکن کنید و «فروش −۱» یا «ورود +۱» را بزنید، یا کنار هر سایز − و + را بزنید.
- کاتالوگ عمومی معمولاً ۱ تا ۲ دقیقه بعد از هر تغییر به‌روز می‌شود.
