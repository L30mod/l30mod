/* Data storage for the owner page.
   GitHubStore: reads and writes data/inventory.json and images in the GitHub repository.
   LocalStore: demo mode, keeps everything in this browser. */
(function () {
  const DATA_PATH = "data/inventory.json";

  function b64encodeUtf8(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }
  function b64decodeUtf8(b64) {
    const bin = atob(b64.replace(/\s/g, ""));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  const empty = () => ({ updatedAt: null, nextCode: 1, products: [] });

  class GitHubStore {
    constructor(cfg, token) {
      this.owner = cfg.owner; this.repo = cfg.repo; this.branch = cfg.branch || "main"; this.token = token;
    }
    async api(path, opts = {}) {
      const r = await fetch("https://api.github.com/repos/" + this.owner + "/" + this.repo + path, {
        ...opts,
        cache: "no-store",
        headers: {
          Accept: "application/vnd.github+json",
          Authorization: "Bearer " + this.token,
          "X-GitHub-Api-Version": "2022-11-28",
          ...(opts.body ? { "Content-Type": "application/json" } : {})
        }
      });
      if (!r.ok) { const e = new Error("GitHub " + r.status); e.status = r.status; throw e; }
      return r.status === 204 ? null : r.json();
    }
    async checkAccess() {
      const info = await this.api("");
      if (!info.permissions || !info.permissions.push) { const e = new Error("no push"); e.status = 403; throw e; }
      return true;
    }
    async load() {
      try {
        const f = await this.api("/contents/" + DATA_PATH + "?ref=" + this.branch);
        let text = f.content ? b64decodeUtf8(f.content) : null;
        if (text == null) { // files over 1 MB come without content
          const blob = await this.api("/git/blobs/" + f.sha);
          text = b64decodeUtf8(blob.content);
        }
        return { data: JSON.parse(text), sha: f.sha };
      } catch (e) {
        if (e.status === 404) return { data: empty(), sha: null };
        throw e;
      }
    }
    async save(data, sha, message) {
      data.updatedAt = Date.now();
      const body = { message, content: b64encodeUtf8(JSON.stringify(data, null, 1)), branch: this.branch };
      if (sha) body.sha = sha;
      const r = await this.api("/contents/" + DATA_PATH, { method: "PUT", body: JSON.stringify(body) });
      return r.content.sha;
    }
    /* Re-reads the latest data, applies the change, writes it back; retries if someone saved in between. */
    async update(mutate, message) {
      for (let i = 0; i < 4; i++) {
        const { data, sha } = await this.load();
        mutate(data);
        try { await this.save(data, sha, message); return data; }
        catch (e) { if (e.status !== 409 && e.status !== 422) throw e; await new Promise(r => setTimeout(r, 600 * (i + 1))); }
      }
      throw new Error("conflict");
    }
    async putImage(path, base64) {
      await this.api("/contents/" + path, { method: "PUT", body: JSON.stringify({ message: "Add photo " + path, content: base64, branch: this.branch }) });
    }
    async putText(path, text, message) {
      let sha;
      try { sha = (await this.api("/contents/" + path + "?ref=" + this.branch)).sha; } catch (e) { if (e.status !== 404) throw e; }
      const body = { message, content: b64encodeUtf8(text), branch: this.branch };
      if (sha) body.sha = sha;
      await this.api("/contents/" + path, { method: "PUT", body: JSON.stringify(body) });
    }
    async deleteFile(path) {
      try {
        const f = await this.api("/contents/" + path + "?ref=" + this.branch);
        await this.api("/contents/" + path, { method: "DELETE", body: JSON.stringify({ message: "Remove " + path, sha: f.sha, branch: this.branch }) });
      } catch (e) { /* already gone is fine */ }
    }
    imageUrl(path) { return path; } // served by the site itself
    fallbackUrl(path) {
      // a brand-new photo is in the repository before the site finishes updating
      return "https://raw.githubusercontent.com/" + this.owner + "/" + this.repo + "/" + this.branch + "/" + path;
    }
  }

  class LocalStore {
    async checkAccess() { return true; }
    async load() { return { data: JSON.parse(localStorage.getItem("l30_demo") || "null") || empty(), sha: null }; }
    async update(mutate) {
      const { data } = await this.load();
      mutate(data); data.updatedAt = Date.now();
      localStorage.setItem("l30_demo", JSON.stringify(data));
      return data;
    }
    async putImage(path, base64) {
      try { localStorage.setItem("l30_demo_img:" + path, "data:image/jpeg;base64," + base64); }
      catch (e) { throw new Error("Demo storage full"); }
    }
    async putText() {}
    async deleteFile(path) { localStorage.removeItem("l30_demo_img:" + path); }
    imageUrl(path) { return localStorage.getItem("l30_demo_img:" + path) || ""; }
    fallbackUrl() { return ""; }
  }

  window.L30Store = { GitHubStore, LocalStore };
})();
