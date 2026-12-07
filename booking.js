// Our own booking calendar. Talks to the Apps Script web app in CONFIG.bookingApi.
(function () {
  if (!CONFIG.bookingApi) return;
  const HK = "Asia/Hong_Kong";
  const root = document.getElementById("ownBooking");
  const wa = "https://wa.me/" + CONFIG.whatsapp.replace(/\D/g, "");
  const S = { tz: HK, slots: [], minutes: 60, month: null, day: null, pick: null, manage: null, moving: false, view: "loading", msg: null, busy: false, form: {} };

  // ---- small helpers ----
  function el(tag, props, ...kids) {
    const n = document.createElement(tag);
    for (const k in props || {}) {
      if (k === "on") for (const e in props.on) n.addEventListener(e, props.on[e]);
      else if (k in n && k !== "list") n[k] = props[k];
      else n.setAttribute(k, props[k]);
    }
    kids.flat().forEach(c => c != null && n.append(c));
    return n;
  }
  const two = (zh, en, tag) => el(tag || "span", {}, el("span", { className: "zh" }, zh), el("span", { className: "en" }, en));
  const fmt = (ms, loc, o, tz) => new Intl.DateTimeFormat(loc, Object.assign({ timeZone: tz || S.tz }, o)).format(ms);
  const dayKey = (ms, tz) => fmt(ms, "en-CA", { year: "numeric", month: "2-digit", day: "2-digit" }, tz);
  const clock = (ms, tz) => fmt(ms, "en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }, tz);
  const noon = key => Date.parse(key + "T12:00:00Z");   // for naming a date, always shown in UTC
  const dateZh = key => fmt(noon(key), "zh-HK", { month: "long", day: "numeric", weekday: "long" }, "UTC");
  const dateEn = key => fmt(noon(key), "en-GB", { weekday: "short", day: "numeric", month: "short" }, "UTC");
  const offset = tz => {
    const p = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "longOffset" }).formatToParts(S.pick || S.slots[0] || Date.now());
    const v = p.find(x => x.type === "timeZoneName").value;
    return v === "GMT" ? "GMT+00:00" : v;
  };

  const COMMON = [[HK, "香港 Hong Kong"], ["Asia/Shanghai", "中國內地 Mainland China"], ["Asia/Macau", "澳門 Macau"], ["Asia/Taipei", "台北 Taipei"],
    ["Asia/Singapore", "新加坡 Singapore"], ["Asia/Tokyo", "東京 Tokyo"], ["Europe/London", "倫敦 London"], ["Australia/Sydney", "悉尼 Sydney"],
    ["America/Toronto", "多倫多 Toronto"], ["America/Vancouver", "溫哥華 Vancouver"], ["America/New_York", "紐約 New York"], ["America/Los_Angeles", "洛杉磯 Los Angeles"]];

  async function api(body) {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 45000);
    try {
      // Plain text keeps this a simple request, which Apps Script needs.
      const r = await fetch(CONFIG.bookingApi, body ? { method: "POST", body: JSON.stringify(body), signal: ctl.signal } : { signal: ctl.signal });
      return await r.json();
    } catch (e) { return { ok: false, error: "network" }; }
    finally { clearTimeout(timer); }
  }

  const ERR = {
    taken: ["呢個時段啱啱俾人預約咗，請揀另一個時間。", "That time has just been taken. Please pick another."],
    invalid: ["請檢查姓名、電郵同電話。", "Please check your name, email and phone number."],
    limit: ["暫時未能網上預約，請 WhatsApp 我哋。", "We can't take this booking online right now. Please WhatsApp us."],
    notfound: ["搵唔到呢個預約，可能已取消或已完結。", "We can't find this booking. It may have been cancelled or already passed."],
    server: ["系統暫時有問題，請再試或 WhatsApp 我哋。", "Something went wrong. Please try again or WhatsApp us."],
    // The request may have arrived even though the answer didn't.
    network: ["連線中斷。請先查看電郵有冇確認信，先至再試。", "The connection dropped. Check your email for a confirmation before trying again."]
  };
  const fail = code => { S.msg = ERR[code] || ERR.server; };

  function setSlots(r) {
    S.slots = r.slots; S.minutes = r.minutes;
    if (S.slots.indexOf(S.pick) < 0) S.pick = null;
    chooseDay();
  }
  function chooseDay() {
    const days = new Set(S.slots.map(s => dayKey(s)));
    if (S.pick) S.day = dayKey(S.pick);
    else if (!days.has(S.day)) S.day = S.slots.length ? dayKey(S.slots[0]) : null;
    S.month = (S.day || S.month || dayKey(Date.now())).slice(0, 7);
  }

  async function load() {
    S.view = "loading"; draw();
    const m = /^#manage=([A-Za-z0-9_]+)\.([A-Za-z0-9-]+)$/.exec(location.hash);
    S.manage = null; S.moving = false;
    if (m) {
      const r = await api({ action: "info", id: m[1], token: m[2] });
      if (r.ok) { S.manage = { id: m[1], token: m[2], start: r.start, name: r.name }; setSlots(r); S.view = "manage"; }
      else { fail(r.error === "network" ? "server" : r.error); S.view = "error"; }
      draw(); document.getElementById("embedCard").scrollIntoView(); return;
    }
    const r = await api();
    if (r.ok) { setSlots(r); S.view = "pick"; } else { fail("server"); S.view = "error"; }
    draw();
  }

  async function send(body, done) {
    if (S.busy) return;
    S.busy = true; S.msg = null; draw();
    const r = await api(body);
    S.busy = false;
    if (r.ok) { S.done = Object.assign({ kind: done }, r); S.view = "done"; history.replaceState(null, "", location.pathname + location.search); }
    else {
      fail(r.error);
      if (r.error === "taken") {
        S.view = "pick"; S.pick = null;
        const fresh = await api(S.manage ? { action: "info", id: S.manage.id, token: S.manage.token } : null);
        if (fresh.ok) setSlots(fresh);
      }
    }
    draw(); document.getElementById("embedCard").scrollIntoView({ block: "start" });
  }

  // ---- pieces of the screen ----
  function tzMenu() {
    const known = COMMON.map(c => c[0]);
    const all = (Intl.supportedValuesOf ? Intl.supportedValuesOf("timeZone") : []).filter(z => known.indexOf(z) < 0);
    const opt = (z, label) => el("option", { value: z, selected: z === S.tz }, label + " (" + offset(z) + ")");
    const sel = el("select", { id: "tzSel", on: { change: e => { S.tz = e.target.value; chooseDay(); draw(); document.getElementById("tzSel").focus(); } } },
      el("optgroup", { label: "常用 Common" }, COMMON.map(c => opt(c[0], c[1]))),
      all.length ? el("optgroup", { label: "所有時區 All time zones" }, all.map(z => opt(z, z.replace(/_/g, " ")))) : null);
    return el("label", { className: "bk-tz" }, el("span", {}, "時區 Time zone"), sel);
  }

  function monthGrid() {
    const days = new Set(S.slots.map(s => dayKey(s)));
    const [y, m] = S.month.split("-").map(Number);
    const step = n => new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
    const first = dayKey(Date.now()).slice(0, 7), last = S.slots.length ? dayKey(S.slots[S.slots.length - 1]).slice(0, 7) : first;
    const nav = (n, sign, label, off) => el("button", { type: "button", className: "bk-nav", disabled: off, "aria-label": label, on: { click: () => { S.month = step(n); draw(); } } }, sign);
    const cells = "日一二三四五六".split("").map((d, i) => el("div", { className: "bk-wd" }, d, el("small", {}, "SMTWTFS"[i])));
    for (let i = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(); i > 0; i--) cells.push(el("div"));
    for (let d = 1, n = new Date(Date.UTC(y, m, 0)).getUTCDate(); d <= n; d++) {
      const key = S.month + "-" + String(d).padStart(2, "0"), free = days.has(key);
      cells.push(el("button", {
        type: "button", disabled: !free, className: "bk-day" + (free ? " free" : "") + (key === S.day ? " on" : ""),
        "aria-label": dateEn(key) + (free ? "" : " – no times"), "aria-pressed": String(key === S.day),
        on: { click: () => { S.day = key; S.pick = null; draw(); } }
      }, String(d)));
    }
    return el("div", { className: "bk-cal" },
      el("div", { className: "bk-mh" }, nav(-1, "‹", "Previous month", S.month <= first),
        el("b", {}, y + "年" + m + "月 ", el("small", {}, fmt(Date.UTC(y, m - 1, 15), "en-GB", { month: "long", year: "numeric" }, "UTC"))),
        nav(1, "›", "Next month", S.month >= last)),
      el("div", { className: "bk-grid" }, cells));
  }

  function timesList() {
    const box = el("div", { className: "bk-times" });
    if (!S.day) {
      box.append(two("暫時未有開放時段，請 WhatsApp 我哋預約。", "No times are open right now. Please WhatsApp us to book.", "p"),
        el("a", { className: "btn btn-wa", href: wa, target: "_blank", rel: "noopener" }, "WhatsApp"));
      return box;
    }
    box.append(el("h3", {}, dateZh(S.day) + " ", el("small", {}, dateEn(S.day))));
    box.append(el("div", { className: "bk-slots" }, S.slots.filter(s => dayKey(s) === S.day).map(s =>
      el("button", { type: "button", className: "bk-slot", on: { click: () => { S.pick = s; S.msg = null; S.view = "form"; draw(); document.getElementById("embedCard").scrollIntoView({ block: "start" }); } } },
        clock(s), S.tz === HK ? null : el("small", {}, "香港 HK " + dateEn(dayKey(s, HK)) + " " + clock(s, HK))))));
    return box;
  }

  function when(ms) {
    const k = dayKey(ms), hk = dayKey(ms, HK);
    const main = S.tz === HK
      ? two(dateZh(k) + " " + clock(ms) + "（香港時間）", dateEn(k) + ", " + clock(ms) + " (Hong Kong time)", "div")
      : two(dateZh(k) + " " + clock(ms) + "（" + S.tz.replace(/_/g, " ") + "）", dateEn(k) + ", " + clock(ms) + " (" + S.tz.replace(/_/g, " ") + ")", "div");
    main.className = "bk-when";
    if (S.tz !== HK) main.append(el("div", { className: "bk-hk" }, "香港時間 Hong Kong time: " + dateEn(hk) + ", " + clock(ms, HK)));
    return main;
  }

  const button = (zh, en, cls, click, type) => el("button", { type: type || "button", className: "btn " + cls, disabled: S.busy, on: click ? { click } : {} },
    S.busy && type === "submit" ? two("處理中…", "Please wait…") : two(zh, en));

  function form() {
    if (S.moving) {
      return el("form", { className: "bk-form", on: { submit: e => { e.preventDefault(); send({ action: "move", id: S.manage.id, token: S.manage.token, start: S.pick, tz: S.tz }, "moved"); } } },
        two("新時間", "New time", "h3"), when(S.pick),
        button("確認更改", "Confirm new time", "btn-book", null, "submit"), button("返回", "Back", "btn-out", () => { S.view = "pick"; S.pick = null; draw(); }));
    }
    const field = (name, zh, en, props) => el("label", {}, el("span", {}, zh + " ", el("small", {}, en)),
      el("input", Object.assign({ name, required: true, value: S.form[name] || "", disabled: S.busy, on: { input: e => { S.form[name] = e.target.value; } } }, props)));
    return el("form", { className: "bk-form", on: { submit: e => {
        e.preventDefault();
        send({ action: "book", start: S.pick, tz: S.tz, name: S.form.name, email: S.form.email, phone: S.form.phone, website: e.target.elements.website.value }, "booked");
      } } },
      when(S.pick),
      field("name", "姓名", "Name", { autocomplete: "name", maxLength: 80 }),
      field("email", "電郵", "Email", { type: "email", autocomplete: "email", maxLength: 120 }),
      field("phone", "電話", "Phone", { type: "tel", autocomplete: "tel", pattern: "\\+?[\\d\\s\\(\\)\\-]{8,25}", maxLength: 25, title: "8 digits or more" }),
      el("input", { name: "website", className: "bk-trap", tabIndex: -1, autocomplete: "off", "aria-hidden": "true" }),
      button("確認預約", "Confirm booking", "btn-book", null, "submit"),
      button("返回", "Back", "btn-out", () => { S.view = "pick"; S.pick = null; S.msg = null; draw(); }));
  }

  function manage() {
    return el("div", { className: "bk-form" }, two("你嘅預約", "Your booking", "h3"), el("div", {}, S.manage.name), when(S.manage.start),
      button("更改時間", "Change time", "btn-book", () => { S.moving = true; S.view = "pick"; draw(); }),
      S.sure
        ? el("div", { className: "bk-sure" }, two("確定取消？取消後唔可以還原。", "Cancel this booking? This can't be undone.", "p"),
            button("確定取消預約", "Yes, cancel it", "btn-danger", () => send({ action: "cancel", id: S.manage.id, token: S.manage.token }, "cancelled")),
            button("保留預約", "Keep my booking", "btn-out", () => { S.sure = false; draw(); }))
        : button("取消預約", "Cancel booking", "btn-out", () => { S.sure = true; draw(); }));
  }

  function done() {
    const T = { booked: ["預約成功！", "You're booked!"], moved: ["已更改時間", "Your booking has been moved"], cancelled: ["預約已取消", "Your booking is cancelled"] }[S.done.kind];
    return el("div", { className: "bk-form bk-done" }, el("div", { className: "bk-tick", "aria-hidden": "true" }, "✓"), two(T[0], T[1], "h3"),
      S.done.kind === "cancelled" ? null : when(S.done.start),
      S.done.emailed
        ? two("確認電郵已寄出。如收唔到，請查看垃圾郵件。", "We've emailed you the details. If you can't see it, check your spam folder.", "p")
        : two("電郵未能寄出，但已經處理好。請截圖記低。", "We couldn't send the email, but this is saved. Please take a screenshot.", "p"),
      button("返回日曆", "Back to the calendar", "btn-out", () => { S.pick = null; S.form = {}; S.sure = false; S.msg = null; load(); }));
  }

  function draw() {
    const out = [];
    if (S.msg) out.push(el("div", { className: "bk-msg", role: "alert" }, two(S.msg[0], S.msg[1])));
    if (S.view === "loading") out.push(el("div", { className: "bk-load", role: "status" }, two("載入時段中…", "Loading times…")));
    else if (S.view === "error") out.push(el("div", { className: "bk-form" },
      button("再試一次", "Try again", "btn-book", () => { S.msg = null; load(); }),
      el("a", { className: "btn btn-wa", href: wa, target: "_blank", rel: "noopener" }, "WhatsApp"),
      location.hash.indexOf("#manage=") === 0 ? button("預約新時間", "Make a new booking", "btn-out", () => { S.msg = null; history.replaceState(null, "", location.pathname); load(); }) : null));
    else {
      if (S.view !== "done") out.push(el("div", { className: "bk-top" },
        S.view === "pick" ? el("b", {}, S.moving ? two("揀新時間", "Pick a new time") : two("每節 " + S.minutes + " 分鐘", S.minutes + "-minute appointment")) : el("span"), tzMenu()));
      if (S.view === "pick") {
        out.push(el("div", { className: "bk-cols" }, monthGrid(), timesList()));
        if (S.moving) out.push(button("返回", "Back", "btn-out", () => { S.moving = false; S.view = "manage"; S.msg = null; draw(); }));
      }
      if (S.view === "form") out.push(form());
      if (S.view === "manage") out.push(manage());
      if (S.view === "done") out.push(done());
    }
    root.replaceChildren(...out);
  }

  addEventListener("hashchange", () => { if (location.hash.indexOf("#manage=") === 0) { S.msg = null; S.sure = false; load(); } });
  load();
})();
