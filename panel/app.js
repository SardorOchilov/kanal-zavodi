/* Kanal Zavodi paneli v2 — batafsil analitika (ochiq JSON: ../api/data.json) */
(() => {
  "use strict";
  const API = "../api/data.json";
  const SERIES = ["--s1", "--s2", "--s3", "--s4", "--s5"];
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const fmt = new Intl.NumberFormat("uz-UZ");
  const n = (x) => fmt.format(Math.round(x || 0));
  const qisqa = (x) => {
    x = x || 0; const a = Math.abs(x);
    if (a >= 1e6) return (x / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace(".0", "") + "M";
    if (a >= 1e4) return Math.round(x / 1e3) + "K";
    if (a >= 1e3) return (x / 1e3).toFixed(1).replace(".0", "") + "K";
    return n(x);
  };
  const foiz = (x, d = 0) => (isFinite(x) ? x.toFixed(d) : "0") + "%";
  const vaqt = (s) => { s = Math.round(s || 0); return s >= 60 ? Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") : s + " s"; };
  const sanaQ = (d) => new Date(d + (d.length === 10 ? "T00:00:00" : "")).toLocaleDateString("uz-UZ", { day: "numeric", month: "short" });
  const sanaT = (d) => new Date(d).toLocaleDateString("uz-UZ", { day: "numeric", month: "short", year: "numeric" });
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const isoDur = (p) => { const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(p || "") || []; return (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0); };
  const HAFTA = ["Yakshanba", "Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba"];
  const HQ = ["Ya", "Du", "Se", "Ch", "Pa", "Ju", "Sh"];

  const NOM = {
    trafik: { SHORTS: "Shorts lentasi", YT_SEARCH: "YouTube qidiruv", YT_CHANNEL: "Kanal sahifasi", ADVERTISING: "Reklama", SUBSCRIBER: "Obunalar lentasi",
      RELATED_VIDEO: "Tavsiya etilgan", YT_OTHER_PAGE: "Boshqa YouTube sahifalari", PLAYLIST: "Pleylist", EXT_URL: "Tashqi saytlar",
      NO_LINK_OTHER: "To'g'ridan-to'g'ri", NOTIFICATION: "Bildirishnoma", END_SCREEN: "Yakuniy ekran", HASHTAGS: "Heshteglar",
      SOUND_PAGE: "Ovoz sahifasi", YT_PLAYLIST_PAGE: "Pleylist sahifasi", CAMPAIGN_CARD: "Kampaniya", VIDEO_REMIXES: "Remikslar",
      SHORTS_CONTENT_LINKS: "Shorts havolalari", ANNOTATION: "Kartochka", PRODUCT_PAGE: "Mahsulot sahifasi", LIVE_REDIRECT: "Jonli efir" },
    joy: { SHORTS_FEED: "Shorts lentasi", WATCH: "Video sahifasi", BROWSE: "Bosh sahifa", CHANNEL: "Kanal sahifasi", EMBEDDED: "Saytga joylangan",
      YT_OTHER: "Boshqa", SEARCH: "Qidiruv", EXTERNAL_APP: "Tashqi ilova", MOBILE: "Mobil sayt" },
    qurilma: { MOBILE: "Telefon", TV: "Televizor", TABLET: "Planshet", DESKTOP: "Kompyuter", GAME_CONSOLE: "O'yin konsoli", UNKNOWN_PLATFORM: "Noma'lum" },
    os: { ANDROID: "Android", IOS: "iOS", SMART_TV: "Smart TV", WEBOS: "LG webOS", ROKUOS: "Roku", WINDOWS: "Windows", MACINTOSH: "macOS",
      TIZEN: "Samsung Tizen", LINUX: "Linux", CHROMECAST: "Chromecast", PLAYSTATION: "PlayStation", XBOX: "Xbox", FIRE_OS: "Fire OS", KAIOS: "KaiOS" },
    davlat: { UZ: "O'zbekiston", US: "AQSH", IN: "Hindiston", ID: "Indoneziya", BR: "Braziliya", MX: "Meksika", PH: "Filippin", RU: "Rossiya",
      KZ: "Qozog'iston", TR: "Turkiya", DE: "Germaniya", PK: "Pokiston", VN: "Vyetnam", EG: "Misr", BD: "Bangladesh", TH: "Tailand",
      MY: "Malayziya", GB: "Britaniya", SA: "Saudiya Arabistoni", IQ: "Iroq", KG: "Qirg'iziston", TJ: "Tojikiston", AR: "Argentina",
      CO: "Kolumbiya", PE: "Peru", CL: "Chili", ES: "Ispaniya", FR: "Fransiya", IT: "Italiya", PL: "Polsha", UA: "Ukraina", CA: "Kanada",
      AU: "Avstraliya", NG: "Nigeriya", ZA: "JAR", MA: "Marokash", DZ: "Jazoir", AE: "BAA", JP: "Yaponiya", KR: "Koreya", NP: "Nepal",
      LK: "Shri-Lanka", MM: "Myanma", KH: "Kambodja", EC: "Ekvador", VE: "Venesuela", GT: "Gvatemala", BO: "Boliviya", DO: "Dominikana",
      TM: "Turkmaniston", AZ: "Ozarbayjon", AF: "Afg'oniston", IR: "Eron" },
  };
  const nom = (t, k) => NOM[t][k] || (k || "").replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
  const ICO = {
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l6-3.5z"/>',
    money: '<path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
    msg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    pct: '<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
    film: '<rect x="2" y="3" width="20" height="18" rx="2"/><path d="M7 3v18M17 3v18M2 9h5M17 9h5M2 15h5M17 15h5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  };
  const ico = (k, rang) => `<span class="ico" style="color:${rang}"><svg viewBox="0 0 24 24">${ICO[k]}</svg></span>`;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} },
  };

  // ---------- Holat ----------
  const H = {
    data: null,
    aktiv: "umumiy", bolim: "umumiy",
    davr: +(store.get("kz_davr") || 28),
    metrika: store.get("kz_metrika") || "views",
    vSort: store.get("kz_vsort") || "sana", vKor: store.get("kz_vkor") || "grid", vQ: "", vHolat: "all",
    cmpSort: "v", cmpDesc: true,
    obDavr: store.get("kz_obdavr") || "all",
  };
  (() => {
    // 1) ?k=<kanal>&b=<bo'lim>&v=<video> — Telegram xabaridagi tugmalar shunday ochadi (Telegram hash'ga o'z ma'lumotini yozadi)
    const P = new URLSearchParams(location.search);
    if (P.get("k")) { H.aktiv = P.get("k"); H.bolim = P.get("b") || "umumiy"; }
    H.ochVideo = P.get("v") || null;
    if (P.get("k") || P.get("v")) return;
    // 2) #<kanal>/<bo'lim> — panel ichidagi havolalar
    const h = decodeURIComponent(location.hash.slice(1));
    if (h.startsWith("tgWebApp")) return;
    const [a, b] = h.split("/"); if (a) { H.aktiv = a; H.bolim = b || "umumiy"; }
  })();

  // ---------- Telegram Mini App ----------
  const TG = window.Telegram?.WebApp;
  const tgIchida = !!(TG && TG.initData);
  if (tgIchida) {
    TG.ready(); TG.expand();
    const mavzu = () => document.documentElement.setAttribute("data-theme", TG.colorScheme === "light" ? "light" : "dark");
    mavzu();
    try { const c = TG.colorScheme === "light" ? "#f3f3f6" : "#0a0a0d"; TG.setHeaderColor(c); TG.setBackgroundColor(c); } catch {}
    TG.onEvent?.("themeChanged", () => { mavzu(); H.data && chiz(); });
    TG.BackButton?.onClick(() => { if ($(".modal")) return yopModal(); H.bolim !== "umumiy" && H.aktiv !== "umumiy" ? tanla(H.aktiv, "umumiy") : tanla("umumiy"); });
  }
  const tgOrqa = () => { if (!tgIchida || !TG.BackButton) return; (H.aktiv === "umumiy" && !$(".modal")) ? TG.BackButton.hide() : TG.BackButton.show(); };

  // ---------- Yuklash ----------
  (async () => {
    try {
      const [r, rt] = await Promise.all([
        fetch(API + "?t=" + Date.now(), { cache: "no-store" }),
        fetch(API.replace("data.json", "tarix.json") + "?t=" + Date.now(), { cache: "no-store" }).catch(() => null),
      ]);
      if (!r.ok) throw new Error("Ma'lumot fayli topilmadi (" + r.status + ")");
      H.data = await r.json();
      if (!H.data.kanallar) throw new Error("Ma'lumot formati noto'g'ri");
      try { H.tarix = rt && rt.ok ? (await rt.json()).s || [] : []; } catch { H.tarix = []; }
      boshla();
    } catch (err) { $("#xato").textContent = err.message; }
  })();
  window.addEventListener("hashchange", () => {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h.startsWith("tgWebApp")) return;
    const [a, b] = h.split("/");
    if (H.data && ((a || "umumiy") !== H.aktiv || (b || "umumiy") !== H.bolim)) tanla(a || "umumiy", b || "umumiy", true);
  });

  // ---------- Hisob-kitob ----------
  const K = () => H.data.kanallar.filter((k) => !k.xato);
  const kanalRang = (k) => css(SERIES[H.data.kanallar.findIndex((x) => x.id === k.id) % SERIES.length]);
  const kesim = (kun, d, s = 0) => (kun || []).slice(Math.max(0, (kun || []).length - d - s), (kun || []).length - s);
  const yig = (rows, f) => rows.reduce((s, r) => s + (+r[f] || 0), 0);
  const vazn = (rows, f) => { const v = yig(rows, "views"); return v ? rows.reduce((s, r) => s + (+r[f] || 0) * r.views, 0) / v : 0; };
  function hisob(k, d) {
    const kun = k.kunlik || [], hoz = kesim(kun, d), old = kesim(kun, d, d);
    const S = (rows) => ({
      v: yig(rows, "views"), min: yig(rows, "estimatedMinutesWatched"), net: yig(rows, "subscribersGained") - yig(rows, "subscribersLost"),
      gain: yig(rows, "subscribersGained"), lost: yig(rows, "subscribersLost"), like: yig(rows, "likes"), dis: yig(rows, "dislikes"),
      share: yig(rows, "shares"), com: yig(rows, "comments"), rev: yig(rows, "revenue"), shorts: yig(rows, "shorts"),
      avd: vazn(rows, "averageViewDuration"), avp: vazn(rows, "averageViewPercentage"),
    });
    const a = S(hoz), b = S(old);
    return { hoz, old, a, b, toliq: old.length >= d && b.v > 0 };
  }
  const chip = (a, b, ok, teskari) => {
    if (!ok || !b) return `<span class="chip nol">yangi</span>`;
    const p = ((a - b) / Math.abs(b)) * 100, yaxshi = teskari ? p <= 0 : p >= 0;
    return `<span class="chip ${yaxshi ? "up" : "down"}">${p >= 0 ? "↑" : "↓"} ${Math.abs(p).toFixed(0)}%</span>`;
  };
  const METRIKA = {
    views: { nomi: "Ko'rishlar", f: (r) => r.views, rang: "--s1", fmt: n },
    min: { nomi: "Ko'rish vaqti (soat)", f: (r) => r.estimatedMinutesWatched / 60, rang: "--s5", fmt: (x) => n(x) + " soat" },
    subs: { nomi: "Yangi obunachi", f: (r) => r.subscribersGained - r.subscribersLost, rang: "--s3", fmt: (x) => (x >= 0 ? "+" : "") + n(x) },
    likes: { nomi: "Like", f: (r) => r.likes, rang: "--s2", fmt: n },
    shares: { nomi: "Ulashish", f: (r) => r.shares || 0, rang: "--s4", fmt: n },
    avp: { nomi: "O'rtacha ko'rish %", f: (r) => r.averageViewPercentage || 0, rang: "--s1", fmt: (x) => foiz(x, 1), ortacha: true },
  };

  // ---------- Tuzilma ----------
  function boshla() {
    $("#kirish").hidden = true; $("#ilova").hidden = false;
    if (!tgIchida && !$("#mavzu")) {
      const MODE = ["auto", "dark", "light"], BELGI = { auto: "◐", dark: "🌙", light: "☀️" }, NOMI = { auto: "Avto (qurilma)", dark: "Qorong'i", light: "Yorug'" };
      const qo = (m) => { m === "auto" ? document.documentElement.removeAttribute("data-theme") : document.documentElement.setAttribute("data-theme", m); const b = $("#mavzu"); if (b) { b.textContent = BELGI[m]; b.title = "Mavzu: " + NOMI[m]; } };
      const btn = Object.assign(document.createElement("button"), { id: "mavzu", className: "mavzu-btn", type: "button" });
      $(".top-row .yangi").after(btn);
      let m = store.get("kz_mavzu") || "auto"; qo(m);
      btn.onclick = () => { m = MODE[(MODE.indexOf(m) + 1) % 3]; store.set("kz_mavzu", m); qo(m); chiz(); };
    }
    const t = new Date(H.data.yangilangan);
    $("#yangi").textContent = "Yangilandi " + t.toLocaleString("uz-UZ", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
    const tabs = [{ id: "umumiy", nomi: "Umumiy" }, ...H.data.kanallar];
    $("#tablar").innerHTML = tabs.map((k) =>
      `<button class="tab ${k.avatar ? "" : "umumiy"}" role="tab" data-id="${esc(k.id)}" aria-selected="${k.id === H.aktiv}" title="${esc(k.nomi)} ${esc(k.handle || "")}">${k.avatar ? `<img src="${esc(k.avatar)}" alt="">` : `<span class="tab-ico">▦</span>`}<span class="tab-t"><span class="tab-n">${esc(k.nomi)}</span>${k.handle ? `<span class="tab-h">${esc(k.handle)}</span>` : `<span class="tab-h">5 kanal</span>`}</span></button>`).join("");
    $("#tablar").onclick = (e) => { const b = e.target.closest(".tab"); if (b) tanla(b.dataset.id); };
    // Telefonda barmoq bilan chapga/o'ngga surib kanallar orasida o'tish
    let sx = 0, sy = 0, st = 0;
    const main = $("#sahifa");
    main.addEventListener("touchstart", (e) => { if (e.touches.length !== 1 || $(".modal")) return; sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now(); }, { passive: true });
    main.addEventListener("touchend", (e) => {
      if (!st || $(".modal")) return;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy, dt = Date.now() - st; st = 0;
      if (dt > 600 || Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.6) return;
      if (e.target.closest(".chart, .scroll-x, .subnav, .kal, .heat, input, select")) return;
      qoshni(dx < 0 ? 1 : -1);
    }, { passive: true });
    document.addEventListener("keydown", (e) => { if ($(".modal") || /INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName)) return; if (e.key === "ArrowRight") qoshni(1); if (e.key === "ArrowLeft") qoshni(-1); });
    // Havolada faqat video bo'lsa — kanalini o'zimiz topamiz
    if (H.ochVideo && !tabs.some((t) => t.id === H.aktiv && t.id !== "umumiy")) {
      const kk = H.data.kanallar.find((k) => (k.videolar || []).some((v) => v.id === H.ochVideo));
      if (kk) H.aktiv = kk.id;
    }
    if (!tabs.some((t) => t.id === H.aktiv)) H.aktiv = "umumiy";
    $$(".tab").forEach((b) => b.setAttribute("aria-selected", b.dataset.id === H.aktiv));
    chiz();
    if (H.ochVideo) {
      const kk = H.data.kanallar.find((k) => (k.videolar || []).some((v) => v.id === H.ochVideo));
      const vid = H.ochVideo;
      H.ochVideo = null;
      if (kk) setTimeout(() => videoModal(`${kk.id}|${vid}`), 150);
    }
  }
  // Qo'shni kanalga o'tish (‹ › strelka, barmoq bilan surish, klaviatura ← →); bo'lim saqlanadi
  function qoshni(qadam) {
    const ids = ["umumiy", ...H.data.kanallar.map((k) => k.id)];
    const i = ids.indexOf(H.aktiv), j = (i + qadam + ids.length) % ids.length;
    tanla(ids[j], ids[j] === "umumiy" ? "umumiy" : H.bolim);
  }
  function tanla(id, bolim = "umumiy", hashdan) {
    H.aktiv = id; H.bolim = id === "umumiy" ? "umumiy" : bolim;
    if (!hashdan) history.replaceState(null, "", id === "umumiy" ? location.pathname : "#" + encodeURIComponent(id) + (H.bolim !== "umumiy" ? "/" + H.bolim : ""));
    $$(".tab").forEach((b) => b.setAttribute("aria-selected", b.dataset.id === id));
    document.querySelector(`.tab[data-id="${CSS.escape(id)}"]`)?.scrollIntoView({ inline: "nearest", block: "nearest", behavior: "smooth" });
    chiz(); window.scrollTo({ top: 0 });
  }
  function chiz() {
    const el = $("#sahifa");
    const k = H.data.kanallar.find((x) => x.id === H.aktiv);
    el.innerHTML = `<div class="fade">${H.aktiv === "umumiy" || !k ? umumiy() : kanal(k)}</div>`;
    ulash(el);
    tgOrqa();
  }
  function ulash(el) {
    $$(".seg button[data-d]", el).forEach((b) => b.onclick = () => { H.davr = +b.dataset.d; store.set("kz_davr", H.davr); chiz(); });
    const gq = $("#gq", el);
    if (gq) {
      gq.value = H.gq || ""; $("#gqnat").innerHTML = gqNatija(gq.value);
      const bog = () => $$("[data-video]", $("#gqnat")).forEach((b) => b.onclick = (e) => { e.preventDefault(); videoModal(b.dataset.video); });
      bog();
      gq.oninput = () => { H.gq = gq.value; $("#gqnat").innerHTML = gqNatija(gq.value); bog(); };
    }
    $$(".ob-sw button", el).forEach((b) => b.onclick = () => { H.obDavr = b.dataset.ob; store.set("kz_obdavr", H.obDavr); chiz(); });
    $$(".metric-sw button", el).forEach((b) => b.onclick = () => { H.metrika = b.dataset.m; store.set("kz_metrika", H.metrika); chiz(); });
    $$("[data-goto]", el).forEach((r) => r.onclick = (e) => { e.preventDefault(); const [a, b] = r.dataset.goto.split("/"); tanla(a, b || "umumiy"); });
    $$(".nav-btn", el).forEach((b) => b.onclick = () => qoshni(+b.dataset.qadam));
    $$(".subnav button", el).forEach((b) => b.onclick = () => tanla(H.aktiv, b.dataset.b));
    $$("[data-video]", el).forEach((b) => b.onclick = (e) => { e.preventDefault(); videoModal(b.dataset.video); });
    $$("th.s[data-c]", el).forEach((th) => th.onclick = () => { H.cmpDesc = H.cmpSort === th.dataset.c ? !H.cmpDesc : true; H.cmpSort = th.dataset.c; chiz(); });
    const q = $("#vq", el);
    if (q) {
      q.value = H.vQ;
      q.oninput = () => { H.vQ = q.value; const pos = q.selectionStart; $("#vlist").innerHTML = videoRoyxat(K().find((k) => k.id === H.aktiv)); $$("[data-video]", $("#vlist")).forEach((b) => b.onclick = (e) => { e.preventDefault(); videoModal(b.dataset.video); }); q.setSelectionRange(pos, pos); };
      $("#vsort", el).onchange = (e) => { H.vSort = e.target.value; store.set("kz_vsort", H.vSort); chiz(); };
      $("#vholat", el).onchange = (e) => { H.vHolat = e.target.value; chiz(); };
      $$(".view-sw button", el).forEach((b) => b.onclick = () => { H.vKor = b.dataset.v; store.set("kz_vkor", H.vKor); chiz(); });
      $("#csv", el).onclick = () => csv(K().find((k) => k.id === H.aktiv));
    }
    $$("[data-chart]", el).forEach((c) => GRAFIK[c.dataset.chart]?.(c));
  }
  const davrTugma = () => `<div class="seg" role="group" aria-label="Davr">${[7, 28, 90].map((d) => `<button data-d="${d}" aria-pressed="${d === H.davr}">${d} kun</button>`).join("")}</div>`;
  const metrikaTugma = (ruxsat = Object.keys(METRIKA)) => `<div class="metric-sw">${ruxsat.map((m) => `<button data-m="${m}" aria-pressed="${m === H.metrika}">${METRIKA[m].nomi.replace(" (soat)", "")}</button>`).join("")}</div>`;
  const footer = () => `<div class="footer"><span>YouTube Analytics ma'lumoti 2–3 kun kechikadi · oxirgi kun ${esc(sanaQ(K()[0]?.oxirgi_sana || "2026-01-01"))} · kesimlar (auditoriya, trafik) oxirgi 28 kun</span>${H.aktiv !== "umumiy" ? `<button class="link" data-goto="umumiy">← Barcha kanallar</button>` : `<a class="link" href="../api/data.json" target="_blank" rel="noopener" style="text-decoration:none">API: data.json</a>`}</div>`;

  function spark(q, rang, w = 200, h = 38, cls = "spark") {
    if (!q.length) return `<svg class="${cls}" viewBox="0 0 ${w} ${h}"></svg>`;
    const max = Math.max(1, ...q), min = Math.min(0, ...q);
    const x = (i) => (q.length === 1 ? w / 2 : (i * w) / (q.length - 1));
    const y = (v) => 3 + (h - 6) * (1 - (v - min) / (max - min || 1));
    const d = q.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
    const id = "g" + Math.random().toString(36).slice(2, 8);
    return `<svg class="${cls}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${rang}" stop-opacity=".35"/><stop offset="1" stop-color="${rang}" stop-opacity="0"/></linearGradient></defs><path d="${d}L${w},${h}L0,${h}Z" fill="url(#${id})"/><path d="${d}" fill="none" stroke="${rang}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
  }
  const kpi = (icon, rang, label, val, ch, izoh, q) => `<div class="kcard glass"><div class="top"><div class="l">${ico(icon, rang)}${label}</div>${ch || ""}</div><div class="v num">${val}</div><div class="d">${izoh || ""}</div>${q ? spark(q, rang) : ""}</div>`;
  const barRow = (nomi, qiymat, max, jami, rang) => `<div class="bar-row"><span title="${esc(nomi)}" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(nomi)}</span><div class="track"><div class="fill" style="width:${max ? (qiymat / max) * 100 : 0}%;${rang ? `background:${rang}` : ""}"></div></div><span class="val">${jami ? foiz((qiymat / jami) * 100) : qisqa(qiymat)}</span></div>`;
  const bos = (t = "Ma'lumot yo'q") => `<div class="bos">${t}</div>`;
  const card = (sarlavha, sub, ichi, cls = "") => `<div class="card glass ${cls}"><div class="card-h"><h2>${sarlavha}</h2>${sub ? `<span class="sub">${sub}</span>` : ""}</div>${ichi}</div>`;

  // YPP (monetizatsiya) hisobi
  function ypp(k) {
    const kun = k.kunlik || [];
    const sh90 = yig(kesim(kun, 90), "shorts"), sh14 = yig(kesim(kun, 14), "shorts") / Math.max(1, Math.min(14, kun.length));
    const net28 = yig(kesim(kun, 28), "subscribersGained") - yig(kesim(kun, 28), "subscribersLost");
    const subRate = net28 / 28;
    const chegara = Date.now() - 90 * 864e5;
    const yuk90 = (k.videolar || []).filter((v) => v.holat === "public" && new Date(v.sana).getTime() >= chegara).length;
    const kunKerak = (qoldi, tezlik) => (qoldi <= 0 ? 0 : tezlik > 0 ? Math.ceil(qoldi / tezlik) : Infinity);
    return { sh90, sh14, subRate, yuk90, kunKerak, obun: k.obunachi };
  }
  const eta = (d) => (d === 0 ? "✅ bajarildi" : d === Infinity ? "hozirgi tezlikda — noma'lum" : d > 730 ? "2+ yil (hozirgi tezlikda)" : `~${n(d)} kunda (hozirgi tezlikda)`);
  const cond = (nomi, bor, kerak, izoh) => {
    const p = Math.min(100, (bor / kerak) * 100);
    return `<div class="cond"><div class="row"><span>${nomi}</span><b>${qisqa(bor)} / ${qisqa(kerak)}</b></div><div class="bar"><i class="${p >= 100 ? "ok" : ""}" style="width:${Math.max(2, p)}%"></i></div>${izoh ? `<small>${izoh}</small>` : ""}</div>`;
  };

  // ---------- UMUMIY (5 kanal) ----------
  function umumiy() {
    const ks = K();
    const h = ks.map((k) => ({ k, ...hisob(k, H.davr) }));
    const S = (f) => h.reduce((s, x) => s + x.a[f], 0), S0 = (f) => h.reduce((s, x) => s + x.b[f], 0);
    const ok = h.some((x) => x.toliq);
    const kunlar = [...new Set(h.flatMap((x) => x.hoz.map((r) => r.day)))].sort();
    const jamiQ = (f) => kunlar.map((d) => h.reduce((s, x) => s + (+(x.hoz.find((r) => r.day === d) || {})[f] || 0), 0));
    const obun = ks.reduce((s, k) => s + k.obunachi, 0);
    const jamiVideo = ks.reduce((s, k) => s + k.video_soni, 0);
    GRAFIK._ks = ks;
    const ust = { v: (x) => x.a.v, o: (x) => x.k.obunachi, net: (x) => x.a.net, min: (x) => x.a.min, avp: (x) => x.a.avp, like: (x) => x.a.like, share: (x) => x.a.share, konv: (x) => (x.a.v ? (x.a.gain / x.a.v) * 1000 : 0), vid: (x) => x.k.video_soni };
    const tart = h.slice().sort((a, b) => (H.cmpDesc ? -1 : 1) * (ust[H.cmpSort](a) - ust[H.cmpSort](b)));
    const th = (c, t) => `<th class="s ${H.cmpSort === c ? "on" : ""}" data-c="${c}">${t}${H.cmpSort === c ? (H.cmpDesc ? " ↓" : " ↑") : ""}</th>`;
    const eng = h.slice().sort((a, b) => b.a.v - a.a.v)[0];
    const engVideo = ks.flatMap((k) => (k.videolar || []).map((v) => ({ ...v, kanal: k }))).sort((a, b) => (b.v28 || 0) - (a.v28 || 0))[0];
    return `
      <div class="hero"><div class="who"><div><h1>Kanalni tanlang</h1><div class="meta">${ks.length} ta kanal · ${n(jamiVideo)} video · ${qisqa(ks.reduce((s, k) => s + k.jami_korish, 0))} jami ko'rish</div></div></div>${davrTugma()}</div>
      <div class="pick-grid">
        ${h.slice().sort((a, b) => b.k.obunachi - a.k.obunachi).map((x) => {
          const rang = kanalRang(x.k);
          return `<button class="pick glass" data-goto="${esc(x.k.id)}" style="--k:${rang}">
            <span class="pick-top"><img src="${esc(x.k.avatar)}" alt=""><span class="arrow">→</span></span>
            <strong>${esc(x.k.nomi)}</strong><span class="h">${esc(x.k.handle)}</span>
            <span class="pick-stats"><span><b class="num">${n(x.k.obunachi)}</b>obunachi</span><span><b class="num">${qisqa(x.a.v)}</b>${H.davr} kun</span></span>
            ${spark(x.hoz.map((r) => r.views), rang, 200, 34)}
            <span class="pick-foot">${chip(x.a.v, x.b.v, x.toliq)}<span>${n(x.k.video_soni)} video</span></span>
          </button>`;
        }).join("")}
      </div>
      <div class="card-h" style="margin:30px 2px 12px"><h2 style="font:600 1.15rem 'Space Grotesk',Inter">Umumiy ko'rinish</h2><span class="sub">5 kanal birga · ${H.davr} kun</span></div>
      <div class="kpi kpi-sm kpi-3">
        ${kpi("users", css("--s3"), "Obunachilar", n(obun), `<span class="chip ${S("net") >= 0 ? "up" : "down"}">${S("net") >= 0 ? "+" : ""}${n(S("net"))}</span>`, `oxirgi ${H.davr} kunda`, jamiQ("subscribersGained"))}
        ${kpi("eye", css("--s1"), "Ko'rishlar", qisqa(S("v")), chip(S("v"), S0("v"), ok), `oldingi ${H.davr} kunga nisbatan`, jamiQ("views"))}
        ${kpi("clock", css("--s5"), "Ko'rish vaqti", `${n(S("min") / 60)}<small>soat</small>`, chip(S("min"), S0("min"), ok), "", jamiQ("estimatedMinutesWatched"))}
        ${kpi("heart", css("--s2"), "Like", qisqa(S("like")), chip(S("like"), S0("like"), ok), `${foiz(S("v") ? (S("like") / S("v")) * 100 : 0, 1)} ko'rishdan`, jamiQ("likes"))}
        ${kpi("share", css("--s4"), "Ulashish", n(S("share")), chip(S("share"), S0("share"), ok), "", jamiQ("shares"))}
        ${kpi("money", css("--s4"), "Daromad", `$${S("rev").toFixed(2)}`, "", S("rev") > 0 ? `oxirgi ${H.davr} kun` : "Monetizatsiya hali yo'q", null)}
      </div>
      ${jonli(ks.map((k) => k.id))}
      ${globalQidiruv()}
      ${obunaReyting(ks.flatMap((k) => (k.videolar || []).map((v) => ({ k, v }))), true)}
      ${card("Kunlik dinamika", "", `<div class="toolbar" style="margin:-4px 0 10px">${metrikaTugma(["views", "min", "subs", "likes", "shares"])}</div>
        <div class="legend">${ks.map((k) => `<span><i class="sw" style="background:${kanalRang(k)}"></i>${esc(k.nomi)} <span style="color:var(--text-muted)">${esc(k.handle)}</span></span>`).join("")}</div>
        <div class="chart" data-chart="umumiyChiziq"></div>`, "mt")}
      <div class="grid2">
        ${card("Kanallarni solishtirish", "ustun nomini bosing — saralanadi", `<div class="scroll-x"><table class="cmp"><thead><tr><th>Kanal</th>${th("o", "Obunachi")}${th("net", "+Obuna")}${th("v", "Ko'rish")}${th("min", "Soat")}${th("avp", "Ko'rish %")}${th("like", "Like")}${th("share", "Ulash")}${th("konv", "Obuna/1K")}${th("vid", "Video")}</tr></thead><tbody>
          ${tart.map((x) => `<tr class="click" data-goto="${esc(x.k.id)}"><td><div class="who"><i style="background:${kanalRang(x.k)}"></i><img src="${esc(x.k.avatar)}" alt="">${esc(x.k.nomi)}</div></td><td>${n(x.k.obunachi)}</td><td class="${x.a.net >= 0 ? "up" : "down"}">${x.a.net >= 0 ? "+" : ""}${n(x.a.net)}</td><td>${qisqa(x.a.v)}</td><td>${n(x.a.min / 60)}</td><td>${foiz(x.a.avp)}</td><td>${qisqa(x.a.like)}</td><td>${n(x.a.share)}</td><td>${(x.a.v ? (x.a.gain / x.a.v) * 1000 : 0).toFixed(1)}</td><td>${n(x.k.video_soni)}</td></tr>`).join("")}
        </tbody></table></div>`)}
        ${card("💡 Xulosalar", `${H.davr} kun`, `<div class="insights">
          ${eng ? `<div class="ins"><span class="e">🏆</span><div><b>${esc(eng.k.nomi)} — eng faol kanal</b><span>${qisqa(eng.a.v)} ko'rish, umumiyning ${foiz(S("v") ? (eng.a.v / S("v")) * 100 : 0)} qismi</span></div></div>` : ""}
          ${engVideo ? `<div class="ins" data-video="${esc(engVideo.kanal.id)}|${esc(engVideo.id)}" style="cursor:pointer"><span class="e">🔥</span><div><b>Eng zo'r video (28 kun)</b><span>${esc(engVideo.sarlavha.slice(0, 70))} — ${qisqa(engVideo.v28)} ko'rish</span></div></div>` : ""}
          <div class="ins"><span class="e">📱</span><div><b>Shorts ulushi ${foiz(S("v") ? (S("shorts") / S("v")) * 100 : 0)}</b><span>Ko'rishlarning deyarli hammasi Shorts lentasidan keladi</span></div></div>
          <div class="ins"><span class="e">🎯</span><div><b>Har 1000 ko'rishga ${(S("v") ? (S("net") / S("v")) * 1000 : 0).toFixed(1)} yangi obunachi</b><span>${S("net") > 0 ? "Obunaga chaqiruv (Subscribe) kuchaytirilsa, bu raqam o'sadi" : "Obunachi qo'shilmayapti"}</span></div></div>
        </div>`)}
      </div>
      ${card("💰 Monetizatsiyaga yo'l", "YouTube hamkorlik dasturi (YPP) shartlari · Shorts yo'li", `<div class="mini-ypp">${ks.map((k) => {
        const y = ypp(k);
        return `<div class="r" data-goto="${esc(k.id)}/pul" style="cursor:pointer"><div class="who"><img src="${esc(k.avatar)}" alt=""><span>${esc(k.nomi)}</span></div>
          <div><div class="lbl"><span>Obunachi</span><span>${n(y.obun)} / 1 000</span></div><div class="meter"><i style="width:${Math.min(100, (y.obun / 1000) * 100)}%"></i></div></div>
          <div><div class="lbl"><span>Shorts ko'rish (90 kun)</span><span>${qisqa(y.sh90)} / 10M</span></div><div class="meter"><i style="width:${Math.max(1, Math.min(100, (y.sh90 / 1e7) * 100))}%"></i></div></div></div>`;
      }).join("")}</div>`, "mt")}
      ${footer()}`;
  }

  // ---------- KANAL ----------
  function kanal(k) {
    if (k.xato) return `<div class="hero"><h1>${esc(k.nomi)}</h1></div>${card("Xato", "", bos("Ma'lumot olinmadi: " + esc(k.xato)))}`;
    const BOL = [["umumiy", "📊 Umumiy"], ["videolar", "🎬 Videolar", (k.videolar || []).length], ["tahlil", "🧪 Tahlil"], ["auditoriya", "👥 Auditoriya"], ["trafik", "🚦 Trafik"], ["pul", "💰 Monetizatsiya"]];
    if (!BOL.some((b) => b[0] === H.bolim)) H.bolim = "umumiy";
    const ichi = { umumiy: kUmumiy, videolar: kVideolar, tahlil: kTahlil, auditoriya: kAuditoriya, trafik: kTrafik, pul: kPul }[H.bolim](k);
    return `
      <div class="hero">
        <div class="kanal-nav"><button class="nav-btn" data-qadam="-1" aria-label="Oldingi kanal">‹</button><button class="nav-btn" data-qadam="1" aria-label="Keyingi kanal">›</button><span class="nav-pos">${H.data.kanallar.findIndex((x) => x.id === k.id) + 1} / ${H.data.kanallar.length}</span></div>
        <div class="who"><img src="${esc(k.avatar)}" alt=""><div><h1>${esc(k.nomi)}</h1>
          <div class="meta"><a href="https://youtube.com/${esc(k.handle)}" target="_blank" rel="noopener">${esc(k.handle)} ↗</a> · ${n(k.obunachi)} obunachi · ${n(k.video_soni)} video · ${qisqa(k.jami_korish)} jami ko'rish · ochilgan ${esc(sanaT(k.ochilgan))}</div></div></div>
        ${["umumiy", "videolar"].includes(H.bolim) ? davrTugma() : ""}
      </div>
      <nav class="subnav" role="tablist">${BOL.map(([id, t, c]) => `<button role="tab" data-b="${id}" aria-selected="${id === H.bolim}">${t}${c ? `<span class="cnt">${c}</span>` : ""}</button>`).join("")}</nav>
      ${ichi}
      ${footer()}`;
  }

  function kUmumiy(k) {
    const x = hisob(k, H.davr), a = x.a, b = x.b;
    GRAFIK._k = k;
    const hoz = x.hoz;
    const engKun = hoz.slice().sort((p, q) => q.views - p.views)[0];
    const hafta = HAFTA.map((_, i) => { const r = hoz.filter((d) => new Date(d.day + "T00:00:00").getDay() === i); return r.length ? yig(r, "views") / r.length : 0; });
    const engHafta = hafta.indexOf(Math.max(...hafta));
    const tr = (k.trafik || [])[0], trJami = (k.trafik || []).reduce((s, t) => s + t.views, 0);
    const v7 = yig(kesim(k.kunlik, 7), "subscribersGained") - yig(kesim(k.kunlik, 7), "subscribersLost");
    const top = (k.videolar || []).filter((v) => v.v28).sort((p, q) => q.v28 - p.v28).slice(0, 8);
    const ins = [];
    if (engKun?.views) ins.push(["📈", `Eng yaxshi kun — ${sanaQ(engKun.day)}`, `${n(engKun.views)} ko'rish, +${n(engKun.subscribersGained)} obunachi`]);
    if (hafta[engHafta]) ins.push(["📅", `${HAFTA[engHafta]} — eng kuchli kun`, `O'rtacha ${n(hafta[engHafta])} ko'rish. Muhim videolarni shu kuni chiqaring`]);
    if (a.avp) ins.push([a.avp >= 70 ? "🟢" : a.avp >= 50 ? "🟡" : "🔴", `O'rtacha ${foiz(a.avp)} qismi ko'riladi`, a.avp >= 70 ? "Ushlab turish zo'r — videolar oxirigacha ko'rilyapti" : "Boshidagi 2 soniyani kuchliroq qilish ushlab turishni oshiradi"]);
    if (tr) ins.push(["🚦", `${foiz((tr.views / trJami) * 100)} ko'rish: ${nom("trafik", tr.insightTrafficSourceType)}`, "Asosiy trafik manbai (28 kun)"]);
    ins.push(["🎯", `Prognoz: 30 kunda ~${n(k.obunachi + (v7 / 7) * 30)} obunachi`, `Oxirgi 7 kun tezligi: kuniga ${(v7 / 7).toFixed(1)} ta`]);
    return `
      <div class="kpi kpi-sm">
        ${kpi("users", css("--s3"), "Yangi obunachi", `${a.net >= 0 ? "+" : ""}${n(a.net)}`, chip(a.net, b.net, x.toliq), `+${n(a.gain)} qo'shildi · −${n(a.lost)} ketdi`, hoz.map((r) => r.subscribersGained - r.subscribersLost))}
        ${kpi("eye", css("--s1"), "Ko'rishlar", qisqa(a.v), chip(a.v, b.v, x.toliq), `kuniga o'rtacha ${qisqa(a.v / Math.max(1, hoz.length))}`, hoz.map((r) => r.views))}
        ${kpi("clock", css("--s5"), "Ko'rish vaqti", `${n(a.min / 60)}<small>soat</small>`, chip(a.min, b.min, x.toliq), "", hoz.map((r) => r.estimatedMinutesWatched))}
        ${kpi("play", css("--s2"), "O'rtacha ko'rish", vaqt(a.avd), chip(a.avd, b.avd, x.toliq), `videoning ${foiz(a.avp)} qismi`, hoz.map((r) => r.averageViewDuration))}
        ${kpi("heart", css("--s2"), "Like", qisqa(a.like), chip(a.like, b.like, x.toliq), `${foiz(a.v ? (a.like / a.v) * 100 : 0, 1)} ko'rishdan`, hoz.map((r) => r.likes))}
        ${kpi("share", css("--s4"), "Ulashish", n(a.share), chip(a.share, b.share, x.toliq), "", hoz.map((r) => r.shares || 0))}
        ${kpi("msg", css("--s1"), "Izohlar", n(a.com), chip(a.com, b.com, x.toliq), "", hoz.map((r) => r.comments || 0))}
        ${kpi("money", css("--s4"), "Daromad", `$${a.rev.toFixed(2)}`, a.rev ? chip(a.rev, b.rev, x.toliq) : "", a.rev ? `oxirgi ${H.davr} kun` : "Monetizatsiya yo'q", null)}
      </div>
      ${jonli([k.id])}
      ${obunaReyting((k.videolar || []).map((v) => ({ k, v })), false)}
      ${card("Kunlik dinamika", "", `<div class="toolbar" style="margin:-4px 0 10px">${metrikaTugma()}</div><div class="chart" data-chart="kanalChiziq"></div>`, "mt")}
      <div class="grid2">
        ${card("Obunachilar oqimi", "qo'shilgan − ketgan", `<div class="chart" data-chart="kanalObuna"></div>`)}
        ${card("💡 Xulosalar", "avtomatik", `<div class="insights">${ins.map(([e, t, s]) => `<div class="ins"><span class="e">${e}</span><div><b>${esc(t)}</b><span>${esc(s)}</span></div></div>`).join("")}</div>`)}
      </div>
      <div class="grid2e">
        ${card("🔥 Eng ko'p ko'rilganlar", "oxirgi 28 kun", top.length ? top.map((v, i) => vidQator(k, v, i + 1, v.v28, `${vaqt(v.avd)} · ${foiz(v.avp || 0)} ko'rildi · +${n(v.obuna || 0)} obuna`)).join("") : bos("Oxirgi 28 kunda ko'rish yo'q"))}
        ${card("Hafta kunlari bo'yicha", `o'rtacha ko'rish · ${H.davr} kun`, (() => { const mx = Math.max(...hafta); return [1, 2, 3, 4, 5, 6, 0].map((i) => barRow(HAFTA[i], hafta[i], mx, 0, i === engHafta ? css("--s3") : "")).join(""); })())}
      </div>`;
  }
  // ⭐ Obunachi olib kelgan videolar reytingi (kanal yoki 5 kanal birga)
  function obunaReyting(items, kopKanal, limit = 10) {
    const f = H.obDavr === "28" ? (v) => v.o28 || 0 : (v) => v.obuna || 0;
    const vk = H.obDavr === "28" ? (v) => v.v28 || 0 : (v) => v.korish || 0;
    const list = items.filter((x) => f(x.v) > 0).sort((a, b) => f(b.v) - f(a.v)).slice(0, limit);
    const jami = items.reduce((s, x) => s + f(x.v), 0), mx = Math.max(1, ...list.map((x) => f(x.v)));
    const medal = ["🥇", "🥈", "🥉"];
    const sw = `<div class="seg ob-sw" role="group" aria-label="Obuna davri"><button data-ob="all" aria-pressed="${H.obDavr !== "28"}">Hamma vaqt</button><button data-ob="28" aria-pressed="${H.obDavr === "28"}">28 kun</button></div>`;
    const body = list.length ? `<div class="ob-list">${list.map((x, i) => {
      const s = f(x.v), v = vk(x.v), konv = v ? (s / v) * 1000 : 0;
      return `<button class="ob-row" data-video="${esc(x.k.id)}|${esc(x.v.id)}">
        <span class="ob-rank">${medal[i] || i + 1}</span>
        <span class="ob-th"><img src="${esc(x.v.rasm)}" alt="" loading="lazy">${kopKanal ? `<img class="ob-av" src="${esc(x.k.avatar)}" alt="" title="${esc(x.k.nomi)}">` : ""}</span>
        <span class="ob-mid"><span class="ob-t">${esc(x.v.sarlavha)}</span>
          <span class="ob-bar"><i style="width:${(s / mx) * 100}%"></i></span>
          <span class="ob-m">${qisqa(v)} ko'rish · har 1000 ko'rishga <b>${konv.toFixed(1)}</b> obuna${kopKanal ? ` · ${esc(x.k.nomi)}` : ""}</span></span>
        <span class="ob-num num">+${n(s)}<small>obunachi</small></span>
      </button>`;
    }).join("")}</div>
      <div class="sub" style="margin-top:12px">Ro'yxatdagi ${list.length} ta video ${H.obDavr === "28" ? "oxirgi 28 kunda" : "jami"} <b style="color:var(--text-primary)">+${n(list.reduce((s, x) => s + f(x.v), 0))}</b> obunachi olib keldi — barcha videolar orqali kelganining ${foiz(jami ? (list.reduce((s, x) => s + f(x.v), 0) / jami) * 100 : 0)} qismi.</div>`
      : bos(H.obDavr === "28" ? "Oxirgi 28 kunda video orqali obunachi kelmagan" : "Hali video orqali obunachi kelmagan");
    return `<div class="card glass mt ob-card"><div class="card-h ob-h"><div><h2>⭐ Eng ko'p obunachi olib kelgan videolar</h2><span class="sub">bosing — video statistikasi ochiladi</span></div>${sw}</div>${body}</div>`;
  }

  const vidQator = (k, v, i, son, meta) => `<a class="vid" href="#" data-video="${esc(k.id)}|${esc(v.id)}"><span class="n">${i}</span><span class="th"><img src="${esc(v.rasm || "")}" alt="" loading="lazy"></span><div><div class="t">${esc(v.sarlavha)}</div><div class="m">${esc(meta)}</div></div><div class="k num">${qisqa(son)}<small>ko'rish</small></div></a>`;

  // --- Videolar ---
  const SORT = {
    sana: ["Eng yangi", (v) => new Date(v.sana).getTime()],
    korish: ["Eng ko'p ko'rilgan", (v) => v.korish],
    v28: ["28 kunda ko'p ko'rilgan", (v) => v.v28 || 0],
    avp: ["Eng yaxshi ushlab turish", (v) => v.avp || 0],
    likep: ["Like % (ko'rishga nisbatan)", (v) => (v.korish ? v.like / v.korish : 0)],
    obuna: ["Ko'p obuna olib kelgan (hamma vaqt)", (v) => v.obuna || 0],
    o28: ["Ko'p obuna olib kelgan (28 kun)", (v) => v.o28 || 0],
    ulash: ["Ko'p ulashilgan", (v) => v.ulash || 0],
  };
  function filtrVideo(k) {
    const q = H.vQ.trim().toLowerCase();
    return (k.videolar || []).filter((v) => (H.vHolat === "all" || v.holat === H.vHolat) && (!q || v.sarlavha.toLowerCase().includes(q) || (v.teglar || []).some((t) => t.toLowerCase().includes(q))))
      .sort((a, b) => SORT[H.vSort][1](b) - SORT[H.vSort][1](a));
  }
  function videoRoyxat(k) {
    const vs = filtrVideo(k), topIds = new Set((k.videolar || []).slice().sort((a, b) => b.korish - a.korish).slice(0, 3).map((v) => v.id));
    if (!vs.length) return bos("Hech narsa topilmadi");
    const holat = (v) => (v.holat === "public" ? "" : v.holat === "private" ? "🔒 Yopiq" : v.holat === "unlisted" ? "🔗 Ro'yxatsiz" : v.holat);
    if (H.vKor === "list") return `<div class="vlist"><div class="vrow h"><span></span><span>Video</span><span class="r">Ko'rish</span><span class="r x">28 kun</span><span class="r x">Ko'rildi %</span><span class="r x">Like</span><span class="r x">Obuna</span></div>
      ${vs.map((v) => `<div class="vrow" data-video="${esc(k.id)}|${esc(v.id)}"><img src="${esc(v.rasm)}" alt="" loading="lazy"><div><div class="tt">${esc(v.sarlavha)}</div><div class="m">${sanaT(v.sana)} ${holat(v) ? "· " + holat(v) : ""}</div></div><span class="c num">${qisqa(v.korish)}</span><span class="c x num">${qisqa(v.v28 || 0)}</span><span class="c x">${v.avp ? foiz(v.avp) : "—"}</span><span class="c x num">${qisqa(v.like)}</span><span class="c x num">${v.obuna != null ? "+" + n(v.obuna) : "—"}</span></div>`).join("")}</div>`;
    return `<div class="vgrid">${vs.map((v) => `<button class="vcard glass" data-video="${esc(k.id)}|${esc(v.id)}">
      <div class="img"><img src="${esc(v.rasm)}" alt="" loading="lazy">${topIds.has(v.id) ? `<span class="badge top">TOP</span>` : holat(v) ? `<span class="badge">${holat(v)}</span>` : ""}<span class="dur">${vaqt(isoDur(v.davomiylik))}</span></div>
      <div class="body"><div class="tt">${esc(v.sarlavha)}</div><div class="dt">${sanaT(v.sana)}</div>
        <div class="meter" title="O'rtacha ko'rilgan qism"><i style="width:${Math.min(100, v.avp || 0)}%"></i></div>
        <div class="vstats"><span><b>${qisqa(v.korish)}</b>ko'rish</span><span><b>${v.avp ? foiz(v.avp) : "—"}</b>ko'rildi</span><span><b>${qisqa(v.like)}</b>like</span><span><b>${v.obuna != null ? "+" + n(v.obuna) : "—"}</b>obuna</span></div></div></button>`).join("")}</div>`;
  }
  function kVideolar(k) {
    const vs = k.videolar || [];
    const pub = vs.filter((v) => v.holat === "public");
    const ortV = pub.length ? pub.reduce((s, v) => s + v.korish, 0) / pub.length : 0;
    const avpV = pub.filter((v) => v.avp);
    const ortAvp = avpV.length ? avpV.reduce((s, v) => s + v.avp, 0) / avpV.length : 0;
    // Yuklash vaqti issiqlik xaritasi (Toshkent, UTC+5)
    const grid = Array.from({ length: 7 }, () => Array.from({ length: 24 }, () => ({ c: 0, v: 0 })));
    pub.forEach((v) => { const t = new Date(new Date(v.sana).getTime() + 5 * 3600e3); const g = grid[t.getUTCDay()][t.getUTCHours()]; g.c++; g.v += v.korish; });
    const mx = Math.max(1, ...grid.flat().map((g) => (g.c ? g.v / g.c : 0)));
    let eng = null; grid.forEach((r, d) => r.forEach((g, hh) => { if (g.c && (!eng || g.v / g.c > eng.o)) eng = { d, hh, o: g.v / g.c, c: g.c }; }));
    const heat = `<div class="heat"><span></span>${Array.from({ length: 24 }, (_, i) => `<span class="hh">${i % 3 === 0 ? i : ""}</span>`).join("")}
      ${[1, 2, 3, 4, 5, 6, 0].map((d) => `<span class="lbl">${HQ[d]}</span>${grid[d].map((g, hh) => { const o = g.c ? g.v / g.c : 0; return `<span class="c" title="${HAFTA[d]} ${hh}:00 — ${g.c} video, o'rtacha ${n(o)} ko'rish" style="${g.c ? `background:color-mix(in srgb, var(--s1) ${Math.round(20 + (o / mx) * 80)}%, transparent)` : ""}"></span>`; }).join("")}`).join("")}</div>`;
    const tegSon = {}; pub.forEach((v) => (v.teglar || []).forEach((t) => { const x = t.toLowerCase(); tegSon[x] = tegSon[x] || { c: 0, v: 0 }; tegSon[x].c++; tegSon[x].v += v.korish; }));
    const teglar = Object.entries(tegSon).filter(([, s]) => s.c >= 2).map(([t, s]) => [t, s.v / s.c, s.c]).sort((a, b) => b[1] - a[1]).slice(0, 18);
    return `
      <div class="kpi kpi-sm">
        ${kpi("film", css("--s1"), "Videolar", n(vs.length), "", `${pub.length} ochiq · ${vs.length - pub.length} yopiq/ro'yxatsiz`, null)}
        ${kpi("eye", css("--s3"), "O'rtacha ko'rish", qisqa(ortV), "", "bitta ochiq videoga", null)}
        ${kpi("pct", css("--s5"), "O'rtacha ko'rildi", foiz(ortAvp), "", "videoning qancha qismi ko'riladi", null)}
        ${kpi("users", css("--s2"), "Obuna olib kelgan", n(pub.reduce((s, v) => s + (v.obuna || 0), 0)), "", "barcha videolar orqali", null)}
      </div>
      <div class="card glass mt">
        <div class="toolbar">
          <div class="qidir-w"><svg viewBox="0 0 24 24">${ICO.search}</svg><input id="vq" class="qidir" type="search" placeholder="Sarlavha yoki teg bo'yicha qidirish" autocomplete="off"></div>
          <select id="vsort" class="sel" aria-label="Saralash">${Object.entries(SORT).map(([kk, [t]]) => `<option value="${kk}" ${kk === H.vSort ? "selected" : ""}>${t}</option>`).join("")}</select>
          <select id="vholat" class="sel" aria-label="Holat"><option value="all">Hammasi</option><option value="public" ${H.vHolat === "public" ? "selected" : ""}>Ochiq</option><option value="private" ${H.vHolat === "private" ? "selected" : ""}>Yopiq</option><option value="unlisted" ${H.vHolat === "unlisted" ? "selected" : ""}>Ro'yxatsiz</option></select>
          <div class="view-sw"><button data-v="grid" aria-pressed="${H.vKor === "grid"}" title="Kartalar">▦</button><button data-v="list" aria-pressed="${H.vKor === "list"}" title="Ro'yxat">☰</button></div>
          <button class="btn" id="csv">⬇ CSV</button>
        </div>
        <div id="vlist">${videoRoyxat(k)}</div>
      </div>
      <div class="grid2e">
        ${card("🕒 Yuklash vaqti va natija", "Toshkent vaqti · rang = o'rtacha ko'rish", `${heat}<div class="sub" style="margin-top:12px">${eng ? `Eng yaxshi natija: <b style="color:var(--text-primary)">${HAFTA[eng.d]}, ${eng.hh}:00</b> — o'rtacha ${n(eng.o)} ko'rish (${eng.c} video)` : "Ma'lumot kam"}</div>`)}
        ${card("🏷 Teglar samaradorligi", "2+ videoda ishlatilgan · o'rtacha ko'rish", teglar.length ? `<div class="tag-cloud">${teglar.map(([t, o, c]) => `<span title="${c} video">#${esc(t)}<b>${qisqa(o)}</b></span>`).join("")}</div>` : bos("Teglar kam"))}
      </div>`;
  }
  function csv(k) {
    const rows = [["Sarlavha", "Sana", "Holat", "Ko'rish", "28 kun", "Like", "Izoh", "Ulashish", "O'rtacha ko'rish (s)", "Ko'rildi %", "Obuna", "Havola"]];
    filtrVideo(k).forEach((v) => rows.push([v.sarlavha, v.sana.slice(0, 10), v.holat, v.korish, v.v28 || 0, v.like, v.izoh, v.ulash || 0, v.avd || 0, v.avp || 0, v.obuna || 0, "https://youtube.com/shorts/" + v.id]));
    const text = "﻿" + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" })), download: `${k.handle.replace("@", "") || k.id}_videolar.csv` });
    document.body.appendChild(a); a.click(); a.remove();
  }

  // --- Auditoriya ---
  function kAuditoriya(k) {
    const yosh = k.yosh || [];
    const guruh = [...new Set(yosh.map((r) => r.ageGroup))].sort();
    const jins = (g) => yosh.filter((r) => r.gender === g).reduce((s, r) => s + r.viewerPercentage, 0);
    const erk = jins("male"), ayol = jins("female"), boshqa = Math.max(0, 100 - erk - ayol);
    const mxAge = Math.max(1, ...guruh.map((g) => yosh.filter((r) => r.ageGroup === g).reduce((s, r) => s + r.viewerPercentage, 0)));
    const davJ = (k.davlatlar || []).reduce((s, d) => s + d.views, 0), davMx = Math.max(1, ...(k.davlatlar || []).map((d) => d.views));
    const qurJ = (k.qurilma || []).reduce((s, d) => s + d.views, 0), qurMx = Math.max(1, ...(k.qurilma || []).map((d) => d.views));
    const osJ = (k.os || []).reduce((s, d) => s + d.views, 0), osMx = Math.max(1, ...(k.os || []).map((d) => d.views));
    const ob = Object.fromEntries((k.obuna_holat || []).map((r) => [r.subscribedStatus, r]));
    const obJ = (ob.SUBSCRIBED?.views || 0) + (ob.UNSUBSCRIBED?.views || 0);
    const Er = css("--s1"), Ay = css("--s5");
    return `
      <div class="grid2e" style="margin-top:0">
        ${card("Yosh va jins", "ko'ruvchilar ulushi · 28 kun", yosh.length ? `
          <div class="split"><i style="width:${erk}%;background:${Er}"></i><i style="width:${ayol}%;background:${Ay}"></i>${boshqa > 0.5 ? `<i style="width:${boshqa}%;background:var(--text-muted)"></i>` : ""}</div>
          <div class="legend"><span><i class="sw" style="background:${Er}"></i>Erkak ${foiz(erk)}</span><span><i class="sw" style="background:${Ay}"></i>Ayol ${foiz(ayol)}</span></div>
          ${guruh.map((g) => { const m = yosh.find((r) => r.ageGroup === g && r.gender === "male")?.viewerPercentage || 0, f = yosh.find((r) => r.ageGroup === g && r.gender === "female")?.viewerPercentage || 0;
            return `<div class="age-row"><span>${g.replace("age", "").replace("-", "–")}</span><div class="tr" style="width:${((m + f) / mxAge) * 100}%;min-width:4px"><i style="flex:${m || 0.001};background:${Er}"></i><i style="flex:${f || 0.001};background:${Ay}"></i></div><span class="val">${foiz(m + f, 1)}</span></div>`; }).join("")}` : bos("Yosh/jins ma'lumoti yo'q (kam ko'rish)"))}
        ${card("Mamlakatlar", "ko'rish ulushi · 28 kun", (k.davlatlar || []).length ? (k.davlatlar || []).map((d) => barRow(nom("davlat", d.country), d.views, davMx, davJ)).join("") : bos())}
      </div>
      <div class="grid2e">
        ${card("Qurilmalar", "28 kun", (k.qurilma || []).length ? (k.qurilma || []).map((d) => barRow(nom("qurilma", d.deviceType), d.views, qurMx, qurJ, css("--s3"))).join("") : bos())}
        ${card("Operatsion tizim", "28 kun", (k.os || []).length ? (k.os || []).map((d) => barRow(nom("os", d.operatingSystem), d.views, osMx, osJ, css("--s2"))).join("") : bos())}
      </div>
      ${card("Obunachi va obuna bo'lmaganlar", "28 kun", obJ ? `
        <div class="split"><i style="width:${(ob.SUBSCRIBED?.views || 0) / obJ * 100}%;background:${css("--s3")}"></i><i style="width:${(ob.UNSUBSCRIBED?.views || 0) / obJ * 100}%;background:${css("--s1")}"></i></div>
        <div class="kv">
          <span><i class="sw" style="background:${css("--s3")}"></i>Obunachilar ko'rishi</span><b>${n(ob.SUBSCRIBED?.views)} · ${foiz(((ob.SUBSCRIBED?.views || 0) / obJ) * 100, 1)} · o'rtacha ${vaqt(ob.SUBSCRIBED?.averageViewDuration)}</b>
          <span><i class="sw" style="background:${css("--s1")}"></i>Obuna bo'lmaganlar</span><b>${n(ob.UNSUBSCRIBED?.views)} · ${foiz(((ob.UNSUBSCRIBED?.views || 0) / obJ) * 100, 1)} · o'rtacha ${vaqt(ob.UNSUBSCRIBED?.averageViewDuration)}</b>
        </div><div class="sub" style="margin-top:10px">Yangi tomoshabinlar ko'p — demak YouTube videolarni keng auditoriyaga tavsiya qilyapti.</div>` : bos(), "mt")}`;
  }

  // --- Trafik ---
  function kTrafik(k) {
    const trA = k.trafik || [], trJ = trA.reduce((s, t) => s + t.views, 0), tr = trA.filter((t, i) => i < 4 || t.views / (trJ || 1) >= 0.005), trMx = Math.max(1, ...tr.map((t) => t.views));
    const joy = k.joy || [], joyJ = joy.reduce((s, t) => s + t.views, 0), joyMx = Math.max(1, ...joy.map((t) => t.views));
    const qd = (k.qidiruv || []).filter((q) => !/^�+$/.test(q.insightTrafficSourceDetail));
    const tsh = k.tashqi || [], tshMx = Math.max(1, ...tsh.map((t) => t.views));
    const rang = [css("--s1"), css("--s2"), css("--s3"), css("--s4"), css("--s5")];
    return `
      ${card("Trafik manbalari", "tomoshabinlar videolaringizni qayerdan topadi · 28 kun", tr.length ? `
        <div class="split">${tr.slice(0, 5).map((t, i) => `<i style="width:${(t.views / trJ) * 100}%;background:${rang[i]}" title="${esc(nom("trafik", t.insightTrafficSourceType))}"></i>`).join("")}</div>
        ${tr.map((t, i) => barRow(nom("trafik", t.insightTrafficSourceType), t.views, trMx, trJ, rang[i] || "")).join("")}${trA.length > tr.length ? `<div class="sub" style="margin-top:6px">+ yana ${trA.length - tr.length} ta kichik manba (0.5% dan kam)</div>` : ""}
        <div class="sub" style="margin-top:10px">Har manba bo'yicha ko'rish vaqti: ${tr.slice(0, 3).map((t) => `${esc(nom("trafik", t.insightTrafficSourceType))} — ${n(t.estimatedMinutesWatched / 60)} soat`).join(" · ")}</div>` : bos())}
      <div class="grid2e">
        ${card("🔎 Qidiruv so'zlari", "YouTube qidiruvda nima yozib topishgan", qd.length ? `<div class="tag-cloud">${qd.map((q) => `<span>${esc(q.insightTrafficSourceDetail)}<b>${n(q.views)}</b></span>`).join("")}</div><div class="sub" style="margin-top:12px">Bu so'zlarni sarlavha va teglarda ishlating</div>` : bos("Qidiruvdan ko'rish hali kam"))}
        ${card("Ijro joyi", "video qayerda ko'rilgan", joy.length ? joy.map((t) => barRow(nom("joy", t.insightPlaybackLocationType), t.views, joyMx, joyJ, css("--s3"))).join("") : bos())}
      </div>
      ${card("🌐 Tashqi manbalar", "boshqa saytlar va ilovalardan", tsh.length ? tsh.map((t) => barRow(t.insightTrafficSourceDetail.replace("org.telegram.messenger", "Telegram").replace("org.telegram.plus", "Telegram Plus"), t.views, tshMx, 0, css("--s4"))).join("") : bos("Tashqi trafik yo'q"), "mt")}`;
  }

  // ---------- ⚡ Jonli (soatlik suratlardan) ----------
  function jonliHisob(ids) {
    const T = H.tarix || [];
    if (T.length < 2) return null;
    const a = T[T.length - 1], t1 = new Date(a.t).getTime();
    const yaqin = (soat) => T.slice(0, -1).reduce((best, s) => Math.abs(t1 - soat * 3600e3 - new Date(s.t).getTime()) < Math.abs(t1 - soat * 3600e3 - new Date(best.t).getTime()) ? s : best, T[0]);
    const delta = (x, y) => {
      let v = 0, o = 0, vs = 0;
      ids.forEach((id) => {
        const p = y.k[id], q = x.k[id]; if (!p || !q) return;
        o += q.o - p.o;
        let s = 0; Object.entries(q.vd).forEach(([vid, c]) => { if (p.vd[vid] != null) s += c - p.vd[vid]; });
        vs += s; v += Math.max(q.v - p.v, s);
      });
      return { v, o, vs, soat: Math.max(1 / 60, (new Date(x.t) - new Date(y.t)) / 3600e3) };
    };
    const s1 = delta(a, T[T.length - 2]), s24 = delta(a, yaqin(24));
    // soatlik ustunlar (oxirgi 48 surat)
    const qator = T.slice(-49);
    const ustunlar = qator.slice(1).map((s, i) => { const d = delta(s, qator[i]); return { t: s.t, v: Math.max(0, d.v) / d.soat }; });
    // o'sayotgan videolar (oxirgi ~6 soat)
    const b6 = yaqin(6), vids = [];
    ids.forEach((id) => {
      const q = a.k[id], p = b6.k[id]; if (!q || !p) return;
      Object.entries(q.vd).forEach(([vid, c]) => { if (p.vd[vid] != null && c - p.vd[vid] > 0) vids.push({ id, vid, d: c - p.vd[vid] }); });
    });
    vids.sort((x, y) => y.d - x.d);
    return { s1, s24, ustunlar, vids: vids.slice(0, 5), soat6: (t1 - new Date(b6.t)) / 3600e3, n: T.length, oxirgi: a.t };
  }
  function jonli(ids) {
    const j = jonliHisob(ids);
    if (!j) return card("⚡ Jonli", "har soat yangilanadi", `<div class="bos">Jonli ma'lumot yig'ilmoqda — panel har soat "surat" oladi. 2 ta suratdan keyin bu yerda oxirgi soat va 24 soatdagi o'sish ko'rinadi.</div>`, "mt");
    GRAFIK._jonli = j;
    const vmap = Object.fromEntries(K().flatMap((k) => (k.videolar || []).map((v) => [v.id, { k, v }])));
    const davr24 = j.s24.soat >= 20 ? "24 soat" : j.s24.soat >= 1 ? `${Math.round(j.s24.soat)} soat` : `${Math.round(j.s24.soat * 60)} daq`;
    const davr1 = j.s1.soat >= 1 ? `${Math.round(j.s1.soat)} soat` : `${Math.round(j.s1.soat * 60)} daq`;
    return `<div class="card glass mt jonli">
      <div class="card-h"><h2><span class="live" style="display:inline-block;margin-right:8px"></span>Jonli</h2><span class="sub">YouTube raqamlari · oxirgi surat ${new Date(j.oxirgi).toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" })}</span></div>
      <div class="jonli-grid">
        <div class="jl"><span>Ko'rish · oxirgi ${davr1}</span><b class="num">+${n(j.s1.v)}</b><small>${j.s1.soat >= 0.33 ? `soatiga ~${qisqa(j.s1.v / j.s1.soat)}` : "oraliq juda qisqa"}</small></div>
        <div class="jl"><span>Ko'rish · oxirgi ${davr24}</span><b class="num">+${qisqa(j.s24.v)}</b><small>${j.s24.soat >= 20 ? "bir sutka" : "tarix yig'ilmoqda"}</small></div>
        <div class="jl"><span>Obunachi · oxirgi ${davr24}</span><b class="num ${j.s24.o >= 0 ? "up" : "down"}">${j.s24.o >= 0 ? "+" : ""}${n(j.s24.o)}</b><small>oxirgi ${davr1}: ${j.s1.o >= 0 ? "+" : ""}${n(j.s1.o)}</small></div>
      </div>
      ${j.ustunlar.length >= 2 ? `<div class="sub" style="margin:14px 0 6px">Soatiga ko'rish (oxirgi ${j.ustunlar.length} surat)</div><div class="chart" data-chart="jonliUstun"></div>` : ""}
      ${j.vids.length ? `<div class="sub" style="margin:14px 0 8px">🔥 Hozir o'sayotgan videolar (oxirgi ${j.soat6 >= 1 ? Math.round(j.soat6) + " soat" : Math.round(j.soat6 * 60) + " daqiqa"})</div>
        ${j.vids.map((x, i) => { const m = vmap[x.vid]; return m ? `<a class="vid" href="#" data-video="${esc(m.k.id)}|${esc(x.vid)}"><span class="n">${i + 1}</span><span class="th"><img src="${esc(m.v.rasm)}" alt="" loading="lazy"></span><div><div class="t">${esc(m.v.sarlavha)}</div><div class="m">${ids.length > 1 ? esc(m.k.nomi) + " · " : ""}jami ${qisqa(m.v.korish)}</div></div><div class="k num up">+${qisqa(x.d)}<small>ko'rish</small></div></a>` : ""; }).join("")}` : ""}
    </div>`;
  }

  // ---------- 🔎 Barcha videolardan qidirish ----------
  function globalQidiruv() {
    return `<div class="card glass mt"><div class="card-h"><h2>🔎 Barcha videolardan qidirish</h2><span class="sub">${n(K().reduce((s, k) => s + (k.videolar || []).length, 0))} ta video · 5 kanal</span></div>
      <div class="qidir-w"><svg viewBox="0 0 24 24">${ICO.search}</svg><input id="gq" class="qidir" type="search" placeholder="Masalan: McQueen, coil, ramp…" autocomplete="off"></div>
      <div id="gqnat" style="margin-top:10px"></div></div>`;
  }
  function gqNatija(q) {
    q = q.trim().toLowerCase();
    if (q.length < 2) return "";
    const all = K().flatMap((k) => (k.videolar || []).map((v) => ({ k, v }))).filter((x) => x.v.sarlavha.toLowerCase().includes(q) || (x.v.teglar || []).some((t) => t.toLowerCase().includes(q)));
    if (!all.length) return bos("Topilmadi");
    const jami = all.reduce((s, x) => s + x.v.korish, 0);
    return `<div class="sub" style="margin-bottom:6px">${all.length} ta video · jami ${qisqa(jami)} ko'rish · o'rtacha ${qisqa(jami / all.length)}</div>` +
      all.sort((a, b) => b.v.korish - a.v.korish).slice(0, 20).map((x, i) => `<a class="vid" href="#" data-video="${esc(x.k.id)}|${esc(x.v.id)}"><span class="n">${i + 1}</span><span class="th"><img src="${esc(x.v.rasm)}" alt="" loading="lazy"></span><div><div class="t">${esc(x.v.sarlavha)}</div><div class="m">${esc(x.k.nomi)} · ${sanaT(x.v.sana)}</div></div><div class="k num">${qisqa(x.v.korish)}<small>ko'rish</small></div></a>`).join("");
  }

  // ---------- 🧪 Tahlil ----------
  const STOP = new Set(["the", "and", "vs", "who", "can", "with", "for", "you", "this", "that", "what", "how", "from", "into", "over", "shorts", "short", "his", "are", "will", "was", "has", "its", "one", "all", "out", "get", "but", "not", "they"]);
  function kTahlil(k) {
    const pub = (k.videolar || []).filter((v) => v.holat === "public");
    if (pub.length < 3) return card("🧪 Tahlil", "", bos("Tahlil uchun kamida 3 ta ochiq video kerak"));
    GRAFIK._k = k;
    const ort = (arr) => (arr.length ? arr.reduce((s, v) => s + v.korish, 0) / arr.length : 0);
    const umumOrt = ort(pub);
    // So'zlar
    const soz = {};
    pub.forEach((v) => { new Set((v.sarlavha.toLowerCase().match(/[\p{L}\p{N}']{3,}/gu) || []).filter((w) => !STOP.has(w) && !/^\d+$/.test(w))).forEach((w) => { (soz[w] = soz[w] || []).push(v); }); });
    const sozlar = Object.entries(soz).filter(([, a]) => a.length >= 2).map(([w, a]) => [w, ort(a), a.length]).sort((a, b) => b[1] - a[1]);
    const engYaxshi = sozlar.slice(0, 12), engYomon = sozlar.slice(-6).reverse().filter((x) => !engYaxshi.includes(x));
    // Emoji, uzunlik, savol
    const emojiR = /\p{Extended_Pictographic}/u;
    const guruh = (nomi, f) => { const a = pub.filter(f), b = pub.filter((v) => !f(v)); return { nomi, a: ort(a), b: ort(b), na: a.length, nb: b.length }; };
    const testlar = [
      guruh("Emoji bor", (v) => emojiR.test(v.sarlavha)),
      guruh("Savol belgisi (?)", (v) => v.sarlavha.includes("?")),
      guruh("Raqam bor (km/h, tonna…)", (v) => /\d/.test(v.sarlavha)),
      guruh("KATTA HARFLI so'z", (v) => /\b[A-Z]{4,}\b/.test(v.sarlavha)),
    ];
    const uz = [[0, 40, "40 belgigacha"], [40, 60, "40–60"], [60, 80, "60–80"], [80, 999, "80+"]].map(([a, b, t]) => { const arr = pub.filter((v) => v.sarlavha.length >= a && v.sarlavha.length < b); return [t, ort(arr), arr.length]; });
    const uzMx = Math.max(1, ...uz.map((x) => x[1]));
    // Tezlik (kuniga ko'rish)
    const kun = (v) => Math.max(1, (Date.now() - new Date(v.sana)) / 864e5);
    const tez = pub.slice().sort((a, b) => b.korish / kun(b) - a.korish / kun(a)).slice(0, 8);
    // Kalendar: oxirgi 10 hafta
    const bugun = new Date(); bugun.setHours(0, 0, 0, 0);
    const bosh = new Date(bugun); bosh.setDate(bosh.getDate() - 69 - ((bosh.getDay() + 6) % 7));
    const kunMap = {};
    pub.forEach((v) => { const t = new Date(new Date(v.sana).getTime() + 5 * 3600e3).toISOString().slice(0, 10); (kunMap[t] = kunMap[t] || []).push(v); });
    const kunlar = []; for (let d = new Date(bosh); d <= bugun; d.setDate(d.getDate() + 1)) kunlar.push(new Date(d));
    const kalMx = Math.max(1, ...Object.values(kunMap).map((a) => a.length));
    const haftalar = Math.ceil(kunlar.length / 7);
    const kal = `<div class="kal" style="grid-template-columns:28px repeat(${haftalar}, minmax(0,1fr))">${[0, 1, 2, 3, 4, 5, 6].map((r) => `<span class="lbl">${HQ[(r + 1) % 7]}</span>` + Array.from({ length: haftalar }, (_, c) => {
      const d = kunlar[c * 7 + r]; if (!d) return `<span></span>`;
      const key = new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), a = kunMap[key] || [];
      return `<span class="c" title="${sanaT(d)} — ${a.length} video${a.length ? ", " + n(a.reduce((s, v) => s + v.korish, 0)) + " ko'rish" : ""}" style="${a.length ? `background:color-mix(in srgb, var(--s3) ${Math.round(30 + (a.length / kalMx) * 70)}%, transparent)` : ""}"></span>`;
    }).join("")).join("")}</div>`;
    const faolKun = Object.keys(kunMap).filter((d) => new Date(d) >= bosh).length;
    const farq = (a, b) => (b ? ((a - b) / b) * 100 : 0);
    return `
      ${card("⏱ Video uzunligi va ushlab turish", "har nuqta — bitta video · katta nuqta = ko'p ko'rilgan", `<div class="chart" data-chart="tarqoq"></div><div class="sub" style="margin-top:8px">Yuqoriroq = video ko'proq oxirigacha ko'rilgan. Qaysi uzunlik eng yaxshi ishlashini shundan ko'rasiz.</div>`)}
      <div class="grid2e">
        ${card("🏷 Sarlavhadagi so'zlar", "2+ videoda uchragan · o'rtacha ko'rish", engYaxshi.length ? `<div class="sub" style="margin-bottom:8px">✅ Eng yaxshi ishlagan so'zlar</div><div class="tag-cloud">${engYaxshi.map(([w, o, c]) => `<span title="${c} video">${esc(w)}<b>${qisqa(o)}</b></span>`).join("")}</div>
          ${engYomon.length ? `<div class="sub" style="margin:14px 0 8px">⚠️ Kam ishlagan so'zlar</div><div class="tag-cloud">${engYomon.map(([w, o, c]) => `<span title="${c} video" style="opacity:.75">${esc(w)}<b>${qisqa(o)}</b></span>`).join("")}</div>` : ""}
          <div class="sub" style="margin-top:12px">Kanal o'rtachasi: ${qisqa(umumOrt)} ko'rish</div>` : bos("So'zlar kam"))}
        ${card("🧩 Sarlavha uslubi", "bor / yo'q · o'rtacha ko'rish", `<div class="kv">${testlar.map((t) => `<span>${t.nomi} <small style="color:var(--text-muted)">(${t.na}/${t.na + t.nb})</small></span><b>${t.na && t.nb ? `${qisqa(t.a)} vs ${qisqa(t.b)} <span class="chip ${t.a >= t.b ? "up" : "down"}" style="margin-left:4px">${farq(t.a, t.b) >= 0 ? "+" : ""}${farq(t.a, t.b).toFixed(0)}%</span>` : "—"}</b>`).join("")}</div>
          <div class="sub" style="margin:16px 0 6px">Sarlavha uzunligi</div>${uz.map(([t, o, c]) => barRow(`${t} (${c})`, o, uzMx, 0, css("--s2"))).join("")}`)}
      </div>
      <div class="grid2e">
        ${card("🚀 Eng tez o'sgan videolar", "chiqqanidan beri kuniga o'rtacha ko'rish", tez.map((v, i) => vidQator(k, v, i + 1, v.korish / kun(v), `${sanaT(v.sana)} · jami ${qisqa(v.korish)}`).replace("<small>ko'rish</small>", "<small>kuniga</small>")).join(""))}
        ${card("📆 Yuklash kalendari", "oxirgi 10 hafta · rang = shu kuni chiqqan videolar soni", `${kal}<div class="sub" style="margin-top:12px">${faolKun} kun video chiqqan · haftasiga o'rtacha ${(pub.filter((v) => new Date(v.sana) >= bosh).length / haftalar).toFixed(1)} ta video</div>`)}
      </div>`;
  }

  // --- Monetizatsiya ---
  function kPul(k) {
    const y = ypp(k);
    const shKerak1 = 3e6, shKerak2 = 1e7;
    const subD1 = y.kunKerak(500 - y.obun, y.subRate), subD2 = y.kunKerak(1000 - y.obun, y.subRate);
    const shTez = y.sh14 * 90;
    const shIzoh = (kerak) => y.sh90 >= kerak ? "✅ bajarildi" : `Hozirgi tezlik: kuniga ${qisqa(y.sh14)} → 90 kunda ~${qisqa(shTez)} (${shTez >= kerak ? "yetadi ✅" : `yana ${qisqa(kerak / 90 - y.sh14)}/kun kerak`})`;
    const ok1 = y.obun >= 500 && y.yuk90 >= 3 && y.sh90 >= shKerak1, ok2 = y.obun >= 1000 && y.sh90 >= shKerak2;
    const x = hisob(k, 90);
    GRAFIK._k = k;
    return `
      <div class="ypp-grid">
        <div class="ypp-tier glass">
          <h3>1-bosqich: Fan funding <span class="chip ${ok1 ? "up" : "nol"}">${ok1 ? "✅ tayyor" : "jarayonda"}</span></h3>
          <p>Super Thanks, a'zolik, Shorts'dagi ba'zi daromadlar. Ariza berish mumkin bo'ladi.</p>
          ${cond("Obunachilar", y.obun, 500, eta(subD1))}
          ${cond("Ochiq videolar (90 kun)", y.yuk90, 3, y.yuk90 >= 3 ? "✅ bajarildi" : `yana ${3 - y.yuk90} ta video`)}
          ${cond("Shorts ko'rishlari (90 kun)", y.sh90, shKerak1, shIzoh(shKerak1))}
        </div>
        <div class="ypp-tier glass">
          <h3>2-bosqich: Reklama daromadi <span class="chip ${ok2 ? "up" : "nol"}">${ok2 ? "✅ tayyor" : "jarayonda"}</span></h3>
          <p>Shorts reklama daromadidan ulush (to'liq monetizatsiya).</p>
          ${cond("Obunachilar", y.obun, 1000, eta(subD2))}
          ${cond("Shorts ko'rishlari (90 kun)", y.sh90, shKerak2, shIzoh(shKerak2))}
        </div>
      </div>
      <div class="kpi kpi-sm kpi-3 mt">
        ${kpi("users", css("--s3"), "Obunachi tezligi", `${y.subRate >= 0 ? "+" : ""}${y.subRate.toFixed(1)}<small>/kun</small>`, "", "oxirgi 28 kun o'rtachasi", null)}
        ${kpi("film", css("--s1"), "Shorts ko'rish", `${qisqa(y.sh14)}<small>/kun</small>`, "", "oxirgi 14 kun o'rtachasi", null)}
        ${kpi("money", css("--s4"), "Daromad (90 kun)", `$${x.a.rev.toFixed(2)}`, "", k.daromad_bor ? "YouTube Analytics" : "Hali monetizatsiya yo'q", null)}
      </div>
      ${card("Shorts ko'rishlari (kunlik)", "oxirgi 90 kun · monetizatsiya uchun hisoblanadigan ko'rishlar", `<div class="chart" data-chart="shortsChiziq"></div>`, "mt")}
      ${k.daromad_bor ? card("Daromad (kunlik, $)", "90 kun", `<div class="chart" data-chart="daromadChiziq"></div>`, "mt") : ""}
      <div class="sub" style="margin-top:12px">Shartlar YouTube'ning 2026 yildagi Shorts yo'li bo'yicha taxminiy. Aniq holatni YouTube Studio → "Earn" bo'limida ko'ring.</div>`;
  }

  // ---------- Video modal ----------
  function videoModal(kalit) {
    const [kid, vid] = kalit.split("|");
    const k = K().find((x) => x.id === kid), v = k?.videolar?.find((x) => x.id === vid);
    if (!v) return;
    const likeP = v.korish ? (v.like / v.korish) * 100 : 0;
    const m = document.createElement("div");
    m.className = "modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
    m.innerHTML = `<div class="modal-in">
      <div class="modal-head"><img src="${esc(v.rasm.replace("mqdefault", "maxresdefault"))}" onerror="this.src='${esc(v.rasm)}'" alt=""><button class="modal-x" aria-label="Yopish">✕</button></div>
      <div class="modal-body">
        <h2>${esc(v.sarlavha)}</h2>
        <div class="meta"><span class="m-kanal"><img src="${esc(k.avatar)}" alt=""><b>${esc(k.nomi)}</b> ${esc(k.handle || "")}</span> · ${sanaT(v.sana)} · ${vaqt(isoDur(v.davomiylik))} · ${v.holat === "public" ? "Ochiq" : esc(v.holat)}</div>
        ${(() => { // Shu videoning jonli o'sishi (soatlik suratlardan)
          const T = H.tarix || []; if (T.length < 2) return "";
          const a = T[T.length - 1], c = a.k[kid]?.vd?.[vid]; if (c == null) return "";
          const t1 = new Date(a.t).getTime(), oldin = (soat) => T.slice(0, -1).reduce((b, s) => Math.abs(t1 - soat * 3600e3 - new Date(s.t)) < Math.abs(t1 - soat * 3600e3 - new Date(b.t)) ? s : b, T[0]);
          const d = (s) => { const p = s.k[kid]?.vd?.[vid]; return p == null ? null : { v: c - p, soat: (t1 - new Date(s.t)) / 3600e3 }; };
          const s1 = d(T[T.length - 2]), s24 = d(oldin(24));
          const yoz = (x) => x.soat >= 1 ? Math.round(x.soat) + " soat" : Math.round(x.soat * 60) + " daq";
          return s1 ? `<div class="m-jonli"><span class="live"></span>Jonli: oxirgi ${yoz(s1)}da <b class="up">+${n(s1.v)}</b>${s24 && s24.soat > s1.soat + 0.5 ? ` · oxirgi ${yoz(s24)}da <b class="up">+${n(s24.v)}</b>` : ""} ko'rish</div>` : "";
        })()}
        <div class="kpi kpi-sm kpi-3">
          ${kpi("eye", css("--s1"), "Ko'rish", n(v.korish), "", v.v28 ? `${n(v.v28)} oxirgi 28 kunda` : "", null)}
          ${kpi("pct", css("--s5"), "Ko'rildi", v.avp ? foiz(v.avp) : "—", "", v.avd ? `o'rtacha ${vaqt(v.avd)}` : "", null)}
          ${kpi("heart", css("--s2"), "Like", n(v.like), "", `${foiz(likeP, 1)} ko'rishdan`, null)}
          ${kpi("users", css("--s3"), "Obuna", v.obuna != null ? "+" + n(v.obuna) : "—", "", (v.korish && v.obuna ? `har 1000 ko'rishga ${((v.obuna / v.korish) * 1000).toFixed(1)}` : "") + (v.o28 ? ` · +${n(v.o28)} 28 kunda` : ""), null)}
          ${kpi("share", css("--s4"), "Ulashish", n(v.ulash || 0), "", "", null)}
          ${kpi("msg", css("--s1"), "Izoh", n(v.izoh), "", "", null)}
        </div>
        ${v.ushlash ? `<div class="card glass mt"><div class="card-h"><h2>Ushlab turish egri chizig'i</h2><span class="sub">videoning qaysi joyida qancha tomoshabin qoladi</span></div><div class="chart" id="ushlashChart"></div><div class="sub" style="margin-top:8px">100% dan yuqori = video qayta-qayta ko'rilgan (Shorts aylanishi). Pasayish joylari — tomoshabin ketgan nuqtalar.</div></div>` : `<div class="sub mt">Ushlab turish grafigi faqat eng ko'p ko'rilgan 6 ta video uchun olinadi.</div>`}
        ${(v.teglar || []).length ? `<div class="mt"><div class="sub" style="margin-bottom:8px">Teglar</div><div class="tag-cloud">${v.teglar.map((t) => `<span>#${esc(t)}</span>`).join("")}</div></div>` : ""}
        <div class="modal-links">
          <a class="btn" href="https://youtube.com/shorts/${esc(v.id)}" target="_blank" rel="noopener">▶ YouTube'da ochish</a>
          <a class="btn" href="https://studio.youtube.com/video/${esc(v.id)}/analytics/tab-overview/period-default" target="_blank" rel="noopener">📊 Studio analitikasi</a>
        </div>
      </div></div>`;
    document.body.appendChild(m);
    document.body.style.overflow = "hidden";
    m.addEventListener("click", (e) => { if (e.target === m || e.target.closest(".modal-x")) yopModal(); });
    document.addEventListener("keydown", escYop);
    if (v.ushlash) ushlashGrafik($("#ushlashChart", m), v.ushlash);
    tgOrqa();
  }
  const escYop = (e) => { if (e.key === "Escape") yopModal(); };
  function yopModal() { $(".modal")?.remove(); document.body.style.overflow = ""; document.removeEventListener("keydown", escYop); tgOrqa(); }

  // ---------- Grafiklar ----------
  const GRAFIK = {
    jonliUstun(el) {
      const u = GRAFIK._jonli.ustunlar;
      const W = Math.max(280, el.clientWidth), H2 = 120, L = 40, R = 4, T = 8, B = 20;
      const mx = Math.max(1, ...u.map((x) => x.v)), { top } = oqlash(mx);
      const bw = (W - L - R) / u.length, gap = Math.min(2, bw * 0.3), y = (v) => T + (H2 - T - B) * (1 - v / top), x = (i) => L + i * bw + bw / 2;
      let g = `<line x1="${L}" x2="${W - R}" y1="${y(0)}" y2="${y(0)}" stroke="${css("--border-hi")}"/><text x="${L - 6}" y="${y(top) + 8}" text-anchor="end">${qisqa(top)}</text>`;
      const har = Math.max(1, Math.round(u.length / 4));
      for (let i = 0; i < u.length; i += har) g += `<text x="${x(i)}" y="${H2 - 4}" text-anchor="middle">${new Date(u[i].t).toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" })}</text>`;
      const bars = u.map((d, i) => { const h = y(0) - y(d.v); return h > 0.5 ? `<rect x="${L + i * bw + gap / 2}" y="${y(d.v)}" width="${Math.max(1, bw - gap)}" height="${h}" rx="${Math.min(3, (bw - gap) / 2)}" fill="${css("--s1")}"/>` : ""; }).join("");
      el.innerHTML = `<svg viewBox="0 0 ${W} ${H2}" role="img" aria-label="Soatiga ko'rish">${g}${bars}<line class="xh" y1="${T}" y2="${H2 - B}" stroke="${css("--text-muted")}" stroke-dasharray="3 3" opacity="0"/><g class="dots"></g><rect x="${L}" y="0" width="${W - L - R}" height="${H2}" fill="transparent"/></svg><div class="tip"></div>`;
      hover(el, u.length, x, (i) => ({ dots: "", tip: `<b>${new Date(u[i].t).toLocaleString("uz-UZ", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</b><div class="r"><span>Soatiga ko'rish</span><span>${n(u[i].v)}</span></div>` }));
    },
    tarqoq(el) {
      const k = GRAFIK._k, vs = (k.videolar || []).filter((v) => v.avp && v.holat === "public");
      if (vs.length < 2) { el.innerHTML = bos("Ushlab turish ma'lumoti bor videolar kam"); return; }
      const W = Math.max(300, el.clientWidth), H2 = W < 500 ? 230 : 280, L = 44, R = 12, T = 12, B = 30;
      const d = vs.map((v) => isoDur(v.davomiylik)), maxD = Math.max(10, ...d), maxP = Math.max(100, ...vs.map((v) => v.avp));
      const oX = oqlash(maxD), oY = oqlash(maxP);
      const x = (s) => L + (W - L - R) * (s / oX.top), y = (p) => T + (H2 - T - B) * (1 - p / oY.top);
      const mxV = Math.max(1, ...vs.map((v) => v.korish)), r = (v) => 4 + Math.sqrt(v.korish / mxV) * 14;
      let g = "";
      for (let p = 0; p <= oY.top + 1e-9; p += oY.step) g += `<line x1="${L}" x2="${W - R}" y1="${y(p)}" y2="${y(p)}" stroke="${css("--grid")}" ${p ? 'stroke-dasharray="2 4"' : ""}/><text x="${L - 8}" y="${y(p) + 4}" text-anchor="end">${p}%</text>`;
      for (let s = 0; s <= oX.top + 1e-9; s += oX.step) g += `<text x="${x(s)}" y="${H2 - 10}" text-anchor="middle">${s}s</text>`;
      g += `<line x1="${L}" x2="${W - R}" y1="${y(100)}" y2="${y(100)}" stroke="${css("--s3")}" stroke-dasharray="4 4" opacity=".6"/><text x="${W - R}" y="${y(100) - 5}" text-anchor="end" style="fill:${css("--s3")}">100% — to'liq ko'rildi</text>`;
      const pts = vs.map((v, i) => `<circle class="pt" data-i="${i}" cx="${x(d[i])}" cy="${y(v.avp)}" r="${r(v)}" fill="${css("--s1")}" fill-opacity=".45" stroke="${css("--s1")}" stroke-width="1.5" style="cursor:pointer"/>`).join("");
      el.innerHTML = `<svg viewBox="0 0 ${W} ${H2}" role="img" aria-label="Uzunlik va ushlab turish">${g}${pts}</svg><div class="tip"></div>`;
      const tip = el.querySelector(".tip"), svg = el.querySelector("svg");
      el.querySelectorAll(".pt").forEach((c) => {
        const v = vs[+c.dataset.i];
        c.addEventListener("pointerenter", () => {
          const rb = svg.getBoundingClientRect(), px = (+c.getAttribute("cx") / W) * rb.width, py = (+c.getAttribute("cy") / H2) * rb.height;
          tip.innerHTML = `<b>${vaqt(d[+c.dataset.i])} · ${foiz(v.avp)} ko'rildi</b><div style="max-width:240px;white-space:normal;margin-bottom:4px">${esc(v.sarlavha)}</div><div class="r"><span>Ko'rish</span><span>${n(v.korish)}</span></div>`;
          tip.style.display = "block"; const tw = tip.offsetWidth;
          tip.style.left = Math.min(Math.max(0, px - tw / 2), rb.width - tw) + "px"; tip.style.top = Math.max(0, py - tip.offsetHeight - 14) + "px";
          c.setAttribute("fill-opacity", ".85");
        });
        c.addEventListener("pointerleave", () => { tip.style.display = "none"; c.setAttribute("fill-opacity", ".45"); });
        c.addEventListener("click", () => videoModal(`${k.id}|${v.id}`));
      });
    },
    umumiyChiziq(el) {
      const M = METRIKA[H.metrika] && !METRIKA[H.metrika].ortacha ? METRIKA[H.metrika] : METRIKA.views;
      const ks = GRAFIK._ks;
      const kunlar = [...new Set(ks.flatMap((k) => kesim(k.kunlik, H.davr).map((r) => r.day)))].sort();
      const ser = ks.map((k) => { const m = Object.fromEntries((k.kunlik || []).map((r) => [r.day, M.f(r)])); return { nomi: k.nomi, rang: kanalRang(k), q: kunlar.map((d) => m[d] || 0) }; });
      chiziq(el, kunlar, ser, false, M.fmt);
    },
    kanalChiziq(el) {
      const M = METRIKA[H.metrika] || METRIKA.views, rows = kesim(GRAFIK._k.kunlik, H.davr);
      chiziq(el, rows.map((r) => r.day), [{ nomi: M.nomi, rang: css(M.rang), q: rows.map(M.f) }], true, M.fmt);
    },
    kanalObuna(el) {
      const rows = kesim(GRAFIK._k.kunlik, H.davr);
      ustun(el, rows.map((r) => r.day), rows.map((r) => r.subscribersGained - r.subscribersLost), rows);
    },
    shortsChiziq(el) {
      const rows = kesim(GRAFIK._k.kunlik, 90);
      chiziq(el, rows.map((r) => r.day), [{ nomi: "Shorts ko'rish", rang: css("--s1"), q: rows.map((r) => r.shorts || 0) }], true, n);
    },
    daromadChiziq(el) {
      const rows = kesim(GRAFIK._k.kunlik, 90);
      chiziq(el, rows.map((r) => r.day), [{ nomi: "Daromad", rang: css("--s4"), q: rows.map((r) => r.revenue || 0) }], true, (x) => "$" + x.toFixed(2));
    },
  };
  function oqlash(max) {
    if (max <= 0) return { top: 1, step: 1 };
    const raw = max / 4, p = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= raw);
    return { top: step * Math.ceil(max / step - 1e-9), step };
  }
  function chiziq(el, kunlar, ser, maydon, f = n, xFmt = sanaQ) {
    if (!kunlar.length) { el.innerHTML = bos(); return; }
    const W = Math.max(300, el.clientWidth), H2 = W < 500 ? 210 : 260, L = 44, R = 8, T = 12, B = 26;
    const max = Math.max(1e-9, ...ser.flatMap((s) => s.q)), min = Math.min(0, ...ser.flatMap((s) => s.q));
    const o = oqlash(max - min), top = min + o.top, step = o.step;
    const x = (i) => L + (kunlar.length === 1 ? (W - L - R) / 2 : (i * (W - L - R)) / (kunlar.length - 1));
    const y = (v) => T + (H2 - T - B) * (1 - (v - min) / (top - min || 1));
    let g = "";
    for (let v = min; v <= top + 1e-9; v += step) g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="${css("--grid")}" ${Math.abs(v) > 1e-9 ? 'stroke-dasharray="2 4"' : ""}/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${qisqa(v)}</text>`;
    const har = Math.max(1, Math.round((kunlar.length - 1) / (W < 500 ? 3 : 6)));
    for (let i = 0; i < kunlar.length; i += har) g += `<text x="${x(i)}" y="${H2 - 6}" text-anchor="middle">${xFmt(kunlar[i])}</text>`;
    const defs = ser.map((s, j) => `<linearGradient id="ga${j}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${s.rang}" stop-opacity=".32"/><stop offset="1" stop-color="${s.rang}" stop-opacity="0"/></linearGradient>`).join("");
    const yollar = ser.map((s, j) => {
      const d = s.q.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
      return (maydon ? `<path d="${d}L${x(s.q.length - 1)},${y(Math.max(0, min))}L${x(0)},${y(Math.max(0, min))}Z" fill="url(#ga${j})"/>` : "") + `<path d="${d}" fill="none" stroke="${s.rang}" stroke-width="2.25" stroke-linejoin="round" stroke-linecap="round"/>`;
    }).join("");
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H2}" role="img" aria-label="Grafik"><defs>${defs}</defs>${g}${yollar}<line class="xh" y1="${T}" y2="${H2 - B}" stroke="${css("--text-muted")}" stroke-dasharray="3 3" opacity="0"/><g class="dots"></g><rect x="${L}" y="0" width="${W - L - R}" height="${H2}" fill="transparent"/></svg><div class="tip"></div>`;
    hover(el, kunlar.length, x, (i) => ({
      dots: ser.map((s) => `<circle cx="${x(i)}" cy="${y(s.q[i])}" r="4.5" fill="${s.rang}" stroke="${css("--surface-solid")}" stroke-width="2"/>`).join(""),
      tip: `<b>${xFmt(kunlar[i])}</b>` + ser.slice().sort((a, b) => b.q[i] - a.q[i]).map((s) => `<div class="r"><span><i class="sw" style="background:${s.rang}"></i>${esc(s.nomi)}</span><span>${f(s.q[i])}</span></div>`).join(""),
    }));
  }
  function ushlashGrafik(el, rows) {
    chiziq(el, rows.map((r) => r[0]), [{ nomi: "Qolgan tomoshabin", rang: css("--s5"), q: rows.map((r) => r[1] * 100) }], true, (v) => foiz(v), (t) => Math.round(t * 100) + "%");
    const svg = el.querySelector("svg"); if (!svg) return;
  }
  function ustun(el, kunlar, qiymat, rows) {
    if (!kunlar.length) { el.innerHTML = bos(); return; }
    const W = Math.max(280, el.clientWidth), H2 = W < 500 ? 210 : 260, L = 34, R = 6, T = 12, B = 26;
    const pos = Math.max(1, ...qiymat), neg = Math.max(0, ...qiymat.map((v) => -v));
    const span = pos + neg || 1, y0 = T + (H2 - T - B) * (pos / span), y = (v) => y0 - (v / span) * (H2 - T - B);
    const bw = (W - L - R) / kunlar.length, gap = Math.min(2, bw * 0.25), x = (i) => L + i * bw + bw / 2;
    let g = `<line x1="${L}" x2="${W - R}" y1="${y0}" y2="${y0}" stroke="${css("--border-hi")}"/><text x="${L - 6}" y="${y(pos) + 4}" text-anchor="end">+${n(pos)}</text><text x="${L - 6}" y="${y0 + 4}" text-anchor="end">0</text>`;
    if (neg) g += `<text x="${L - 6}" y="${y(-neg) + 4}" text-anchor="end">−${n(neg)}</text>`;
    const har = Math.max(1, Math.round((kunlar.length - 1) / (W < 500 ? 3 : 4)));
    for (let i = 0; i < kunlar.length; i += har) g += `<text x="${x(i)}" y="${H2 - 6}" text-anchor="middle">${sanaQ(kunlar[i])}</text>`;
    const r = Math.max(0, Math.min(4, (bw - gap) / 2));
    const bars = qiymat.map((v, i) => {
      if (!v) return "";
      const w = Math.max(1, bw - gap), xx = L + i * bw + gap / 2, rang = v > 0 ? css("--s3") : css("--bad"), yy = y(v);
      return v > 0 ? `<path d="M${xx},${y0}V${yy + r}Q${xx},${yy} ${xx + r},${yy}H${xx + w - r}Q${xx + w},${yy} ${xx + w},${yy + r}V${y0}Z" fill="${rang}"/>`
        : `<path d="M${xx},${y0}V${yy - r}Q${xx},${yy} ${xx + r},${yy}H${xx + w - r}Q${xx + w},${yy} ${xx + w},${yy - r}V${y0}Z" fill="${rang}"/>`;
    }).join("");
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H2}" role="img" aria-label="Obunachilar o'zgarishi">${g}${bars}<line class="xh" y1="${T}" y2="${H2 - B}" stroke="${css("--text-muted")}" stroke-dasharray="3 3" opacity="0"/><g class="dots"></g><rect x="${L}" y="0" width="${W - L - R}" height="${H2}" fill="transparent"/></svg><div class="tip"></div>`;
    hover(el, kunlar.length, x, (i) => ({ dots: "", tip: `<b>${sanaQ(kunlar[i])}</b><div class="r"><span>Qo'shildi</span><span class="up">+${n(rows[i].subscribersGained)}</span></div><div class="r"><span>Ketdi</span><span class="down">−${n(rows[i].subscribersLost)}</span></div><div class="r"><span>Sof</span><span>${qiymat[i] >= 0 ? "+" : ""}${n(qiymat[i])}</span></div>` }));
  }
  function hover(el, len, x, f) {
    const svg = el.querySelector("svg"), tip = el.querySelector(".tip"), xh = svg.querySelector(".xh"), dots = svg.querySelector(".dots"), vb = svg.viewBox.baseVal;
    const move = (cx) => {
      const r = svg.getBoundingClientRect(), sx = ((cx - r.left) / r.width) * vb.width;
      let best = 0, bd = Infinity;
      for (let i = 0; i < len; i++) { const d = Math.abs(x(i) - sx); if (d < bd) { bd = d; best = i; } }
      const o = f(best);
      xh.setAttribute("x1", x(best)); xh.setAttribute("x2", x(best)); xh.setAttribute("opacity", ".7");
      dots.innerHTML = o.dots; tip.innerHTML = o.tip; tip.style.display = "block";
      const px = (x(best) / vb.width) * r.width, tw = tip.offsetWidth;
      tip.style.left = Math.min(Math.max(0, px + 14 + tw > r.width ? px - tw - 14 : px + 14), r.width - tw) + "px"; tip.style.top = "6px";
    };
    const hide = () => { tip.style.display = "none"; xh.setAttribute("opacity", "0"); dots.innerHTML = ""; };
    svg.addEventListener("pointermove", (e) => move(e.clientX));
    svg.addEventListener("pointerdown", (e) => move(e.clientX));
    svg.addEventListener("pointerleave", hide);
  }
  let rt; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => H.data && !$(".modal") && chiz(), 200); });
  matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", () => H.data && chiz());
})();
