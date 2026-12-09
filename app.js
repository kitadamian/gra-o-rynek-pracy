/* ==========================================================
   APP — interfejs: motywy, dźwięk, wykresy, filtry, quiz
   ========================================================== */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const fmt = (n, d = 1) => n.toLocaleString("pl-PL", { minimumFractionDigits: d, maximumFractionDigits: d });
  const money = (n) => new Intl.NumberFormat("pl-PL", { maximumFractionDigits: 0 }).format(n) + " zł";
  const plain = (n) => new Intl.NumberFormat("pl-PL", { maximumFractionDigits: 0 }).format(n);

  /* ---------------- motyw ---------------- */
  const THEME_KEY = "grp_theme";
  function applyTheme(theme, announce) {
    document.documentElement.setAttribute("data-theme", theme);
    const btn = $("#theme-toggle");
    if (btn) {
      btn.setAttribute("aria-pressed", String(theme === "dark"));
      btn.setAttribute("aria-label", theme === "dark" ? "Włącz tryb jasny" : "Włącz tryb ciemny");
      btn.setAttribute("title", theme === "dark" ? "Tryb jasny" : "Tryb ciemny");
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#131619" : "#F3EDE2");
    window.Prefs.set(THEME_KEY, theme);
    if (announce) toast(theme === "dark" ? "Tryb ciemny włączony" : "Tryb jasny włączony");
  }
  function initTheme() {
    const saved = window.Prefs.get(THEME_KEY);
    const sys = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    applyTheme(saved || sys, false);
    $("#theme-toggle").addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next, true);
      Sound.sfx("click");
    });
  }

  /* ---------------- dźwięk ---------------- */
  function initSound() {
    const btn = $("#sound-toggle");
    const sync = () => {
      const on = Sound.isOn();
      btn.setAttribute("aria-pressed", String(on));
      btn.setAttribute("aria-label", on ? "Wyłącz muzykę i dźwięki" : "Włącz muzykę i dźwięki");
      btn.setAttribute("title", on ? "Wyłącz dźwięk" : "Włącz muzykę i dźwięki");
    };
    btn.addEventListener("click", async () => {
      const on = await Sound.toggle();
      sync();
      toast(on ? "Muzyka i efekty włączone" : "Dźwięk wyłączony");
      if (on) Sound.sfx("success");
    });
    sync();

    // jeśli użytkownik wcześniej włączył dźwięk — start po pierwszym geście
    const kick = async () => {
      document.removeEventListener("pointerdown", kick);
      document.removeEventListener("keydown", kick);
      if (Sound.savedOn() && !Sound.isOn()) {
        await SoundEngineEnable();
        sync();
      }
    };
    document.addEventListener("pointerdown", kick, { once: true });
    document.addEventListener("keydown", kick, { once: true });
  }
  async function SoundEngineEnable() {
    if (window.AudioEngine) await window.AudioEngine.enable();
  }

  /* ---------------- toast ---------------- */
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
  }

  /* ---------------- ticker ---------------- */
  function initTicker() {
    const track = $("#ticker-track");
    if (!track) return;
    const items = [
      "stopa bezrobocia <b>5,8%</b> — X 2026",
      "bezrobotni <b>905,3 tys.</b>",
      "płaca minimalna <b>4 806 zł</b>",
      "minimalna stawka godzinowa <b>31,40 zł</b>",
      "mediana wynagrodzeń <b>7 530 zł</b>",
      "osoby w wieku produkcyjnym <b>21,7 mln</b>",
      "najniższe bezrobocie: <b>wielkopolskie 3,8%</b>",
      "najwyższe: <b>warmińsko-mazurskie 9,3%</b>",
      "ludność Polski <b>37,3 mln</b>",
      "mediana wieku <b>≈44 lata</b>"
    ];
    const block = items.map(t => `<span>${t}</span>`).join("");
    track.innerHTML = block + block;
  }

  /* ---------------- fakty ---------------- */
  function initFacts() {
    const list = $("#fact-list");
    if (!list) return;
    list.innerHTML = DATA.facts.map(f => `
      <div class="fact">
        <span class="f-label">${f.label}<span class="f-note">${f.note} · ${f.src}</span></span>
        <b>${f.value}</b>
      </div>`).join("");
  }

  /* ---------------- wykres bezrobocia ---------------- */
  let chartYear = "2026";
  function initChart() {
    const wrap = $("#chart-unemployment");
    const tabs = $("#year-tabs");
    if (!wrap || !tabs) return;
    const years = Object.keys(DATA.unemployment);
    tabs.innerHTML = years.map(y =>
      `<button type="button" data-year="${y}" aria-pressed="${y === chartYear}">${y}</button>`).join("");
    tabs.addEventListener("click", (e) => {
      const b = e.target.closest("[data-year]");
      if (!b) return;
      chartYear = b.dataset.year;
      $$("[data-year]", tabs).forEach(x => x.setAttribute("aria-pressed", String(x.dataset.year === chartYear)));
      drawChart();
      Sound.sfx("click");
    });
    drawChart();
  }

  function drawChart() {
    const wrap = $("#chart-unemployment");
    if (!wrap) return;
    const vals = DATA.unemployment[chartYear];
    const w = Math.max(280, Math.min(760, wrap.clientWidth || 720));
    const small = w < 460;
    const h = small ? 230 : 300;
    const pad = small ? { l: 34, r: 14, t: 22, b: 30 } : { l: 40, r: 18, t: 24, b: 34 };
    const fs = small ? 9.5 : 10;
    const min = Math.min(...vals), max = Math.max(...vals);
    const lo = Math.floor((min - 0.4) * 2) / 2;
    const hi = Math.ceil((max + 0.4) * 2) / 2;
    const X = i => pad.l + (w - pad.l - pad.r) * (i / 11);
    const Y = v => pad.t + (h - pad.t - pad.b) * (1 - (v - lo) / (hi - lo));

    const pts = vals.map((v, i) => [X(i), Y(v)]);
    const line = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
    const area = `${line} L${pts[pts.length - 1][0].toFixed(1)},${(h - pad.b).toFixed(1)} L${pts[0][0].toFixed(1)},${(h - pad.b).toFixed(1)} Z`;

    const steps = small ? 3 : 4;
    const ticks = [];
    const step = (hi - lo) / steps;
    for (let i = 0; i <= steps; i++) ticks.push(lo + step * i);

    const last = vals[vals.length - 1];
    const first = vals[0];

    wrap.innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Stopa bezrobocia rejestrowanego w ${chartYear} roku, od ${fmt(first)}% do ${fmt(last)}%.">
        ${ticks.map(t => `
          <line class="grid-line" x1="${pad.l}" x2="${w - pad.r}" y1="${Y(t)}" y2="${Y(t)}"/>
          <text x="${pad.l - 7}" y="${Y(t) + 3}" text-anchor="end" style="font-size:${fs}px">${fmt(t)}%</text>`).join("")}
        <path class="series-area" d="${area}"/>
        <path class="series-line" d="${line}"/>
        ${pts.map((p, i) => `<circle class="point ${i === pts.length - 1 ? "hi" : ""}" cx="${p[0]}" cy="${p[1]}" r="${i === pts.length - 1 ? 4.5 : 3}"><title>${DATA.months[i]}: ${fmt(vals[i])}%</title></circle>`).join("")}
        ${DATA.months.slice(0, vals.length).map((m, i) => {
          const show = !small || i % 2 === 0 || i === vals.length - 1;
          return show ? `<text x="${X(i)}" y="${h - 9}" text-anchor="middle" style="font-size:${fs}px">${m}</text>` : "";
        }).join("")}
        <text x="${pts[pts.length - 1][0]}" y="${Y(last) - 11}" text-anchor="end" style="font-family:var(--font-mono);font-size:${fs + 2}px;fill:var(--ink);font-weight:700">${fmt(last)}%</text>
      </svg>`;

    const diff = (last - first).toFixed(1).replace(".", ",");
    const note = $("#chart-note");
    if (note) note.textContent = `najnowszy odczyt: ${fmt(last)}% (${DATA.months[vals.length - 1]} ${chartYear}) · zmiana w roku: ${diff > 0 ? "+" : ""}${diff} pkt`;
  }

  let chartResize;
  window.addEventListener("resize", () => {
    clearTimeout(chartResize);
    chartResize = setTimeout(() => { if ($("#chart-unemployment")) drawChart(); }, 180);
  });

  /* ---------------- regiony ---------------- */
  const selected = new Set();
  function initRegions() {
    const box = $("#region-bars");
    const note = $("#region-compare");
    if (!box) return;
    const max = Math.max(...DATA.regions.map(r => r.rate));
    const sorted = [...DATA.regions].sort((a, b) => b.rate - a.rate);
    box.innerHTML = sorted.map(r => `
      <button type="button" class="region-bar" data-region="${r.name}" aria-pressed="false">
        <span class="nm">${r.name}</span>
        <span class="track"><i style="width:${(r.rate / max) * 100}%"></i></span>
        <span class="val">${fmt(r.rate)}%</span>
      </button>`).join("");

    box.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-region]");
      if (!btn) return;
      const name = btn.dataset.region;
      if (selected.has(name)) selected.delete(name);
      else {
        if (selected.size >= 2) selected.delete(selected.values().next().value);
        selected.add(name);
      }
      $$("[data-region]", box).forEach(b => {
        const on = selected.has(b.dataset.region);
        b.setAttribute("aria-pressed", String(on));
        b.style.outline = on ? "2px solid var(--accent)" : "none";
      });
      Sound.sfx("select");
      if (selected.size === 0) {
        note.innerHTML = "Wybierz pierwszy region, aby rozpocząć porównanie.";
      } else if (selected.size === 1) {
        const r = DATA.regions.find(x => x.name === [...selected][0]);
        note.innerHTML = `<b>${r.name}</b> — ${fmt(r.rate)}% (${r.city}). Zmiana rok do roku: ${r.change > 0 ? "+" : ""}${fmt(r.change)} pkt. Wybierz drugi region.`;
      } else {
        const [a, b] = [...selected].map(n => DATA.regions.find(x => x.name === n));
        const d = Math.abs(a.rate - b.rate);
        const higher = a.rate > b.rate ? a : b;
        const lower = a.rate > b.rate ? b : a;
        const rel = ((higher.rate / lower.rate - 1) * 100).toFixed(0);
        note.innerHTML = `<b>${higher.name} ${fmt(higher.rate)}%</b> vs <b>${lower.name} ${fmt(lower.rate)}%</b> — różnica <b>${fmt(d)} pkt proc.</b> Stopa bezrobocia w ${higher.name} jest relatywnie o ${rel}% wyższa. To nie znaczy, że osób bez pracy jest o ${rel}% więcej — liczby bezwzględne zależą też od wielkości regionu.`;
      }
    });
  }

  /* ---------------- umowy ---------------- */
  function dots(n) {
    return `<span class="dots">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</span>`;
  }
  function initContracts() {
    const grid = $("#contract-grid");
    if (!grid) return;
    grid.innerHTML = DATA.contracts.map(c => `
      <article class="contract">
        <div class="c-head">
          <span class="c-kind">${c.short}</span>
          <h4>${c.name}</h4>
          <div class="c-short">${c.law}</div>
        </div>
        <div class="c-body">
          <div class="rating">Stabilność ${dots(c.stability)}</div>
          <div class="rating">Zarobki netto ${dots(c.earnings)}</div>
          <p>${c.note}</p>
          <ul class="pros">${c.rights.slice(0, 3).map(r => `<li>${r}</li>`).join("")}</ul>
          <ul class="cons">${c.gaps.slice(0, 2).map(g => `<li>${g}</li>`).join("")}</ul>
        </div>
        <div class="c-foot"><span>${c.net}</span><span>${c.rights.length} praw</span></div>
      </article>`).join("");

    const table = $("#contract-table");
    if (!table) return;
    table.innerHTML = `
      <thead><tr><th scope="col">Kryterium</th>${DATA.contracts.map(c => `<th scope="col">${c.short}</th>`).join("")}</tr></thead>
      <tbody>
        <tr><th scope="row">Stabilność</th>${DATA.contracts.map(c => `<td>${dots(c.stability)}</td>`).join("")}</tr>
        <tr><th scope="row">Zarobki netto</th>${DATA.contracts.map(c => `<td>${c.net}</td>`).join("")}</tr>
        <tr><th scope="row">Prawa i ochrona</th>${DATA.contracts.map(c => `<td>${c.rights.slice(0, 2).join("; ")}</td>`).join("")}</tr>
        <tr><th scope="row">Na co uważać</th>${DATA.contracts.map(c => `<td>${c.gaps.join("; ")}</td>`).join("")}</tr>
        <tr><th scope="row">Podstawa prawna</th>${DATA.contracts.map(c => `<td style="font-size:11px">${c.law}</td>`).join("")}</tr>
      </tbody>`;
  }

  /* ---------------- wsparcie ---------------- */
  const CATS = {
    all: "wszystko",
    finanse: "Finanse",
    szkolenia: "Szkolenia",
    zatrudnienie: "Zatrudnienie",
    mlodzi: "Młodzi",
    niepelnosprawni: "Niepełnosprawność",
    organizacje: "Organizacje",
    prawo: "Prawo i porady"
  };
  function initSupport() {
    const filters = $("#support-filters");
    const grid = $("#support-grid");
    if (!filters || !grid) return;
    let cat = "all";
    filters.innerHTML = Object.entries(CATS).map(([k, v]) =>
      `<button type="button" data-cat="${k}" aria-pressed="${k === "all"}">${v}</button>`).join("");

    const draw = () => {
      const items = DATA.support.filter(s => cat === "all" || s.cat === cat);
      grid.innerHTML = items.map(s => `
        <article class="support-card">
          <span class="cat">${CATS[s.cat] || s.cat}</span>
          <h4>${s.title}</h4>
          <div class="who">Dla kogo: ${s.who}</div>
          <p>${s.what}</p>
          <div class="amount"><b>${s.amount}</b><br><span style="font-size:11.5px;color:var(--ink-soft)">${s.how}</span></div>
          <a href="${s.src}" target="_blank" rel="noopener">${s.srcName} ↗</a>
        </article>`).join("");
    };
    filters.addEventListener("click", (e) => {
      const b = e.target.closest("[data-cat]");
      if (!b) return;
      cat = b.dataset.cat;
      $$("[data-cat]", filters).forEach(x => x.setAttribute("aria-pressed", String(x.dataset.cat === cat)));
      draw();
      Sound.sfx("click");
    });
    draw();
  }

  /* ---------------- poradnik ---------------- */
  const GUIDE = [
    { id: "cv", title: "CV", lead: "Dokument, który ma wytrzymać 20 sekund uwagi rekrutera. Zasady z poradników praca.gov.pl i Europass." },
    { id: "cover", title: "List motywacyjny", lead: "Jedna strona, trzy akapity, zero kopiowania CV. Konkretnie do firmy i stanowiska." },
    { id: "portfolio", title: "Portfolio", lead: "Dowód zamiast deklaracji. Nawet bez doświadczenia komercyjnego można pokazać realny warsztat." },
    { id: "search", title: "Szukanie pracy", lead: "System, nie loteria. Kanały, tempo aplikowania i przygotowanie do rozmowy." }
  ];
  function initGuide() {
    const tabs = $("#guide-tabs");
    const panel = $("#guide-panel");
    if (!tabs || !panel) return;
    let active = 0;

    const draw = () => {
      const g = GUIDE[active];
      tabs.innerHTML = GUIDE.map((t, i) => `
        <button type="button" role="tab" id="tab-${t.id}" data-tab="${i}"
          aria-selected="${i === active}" aria-controls="guide-panel" tabindex="${i === active ? 0 : -1}">${t.title}</button>`).join("");
      const items = DATA.guide[g.id] || [];
      panel.innerHTML = `
        <h3>${g.title}</h3>
        <p class="lead">${g.lead}</p>
        <ol class="guide-list">${items.map(i => `<li>${i}</li>`).join("")}</ol>
        <div class="guide-links">
          <a href="https://europass.europa.eu/pl/create-europass-cv" target="_blank" rel="noopener">Europass — kreator CV ↗</a>
          <a href="https://psz.praca.gov.pl/" target="_blank" rel="noopener">praca.gov.pl — poradnik PUP ↗</a>
          <a href="https://barometrzawodow.pl/" target="_blank" rel="noopener">Barometr zawodów 2026 ↗</a>
        </div>`;
      panel.setAttribute("aria-labelledby", "tab-" + g.id);
    };

    tabs.addEventListener("click", (e) => {
      const b = e.target.closest("[data-tab]");
      if (!b) return;
      active = Number(b.dataset.tab);
      draw();
      Sound.sfx("click");
      tabs.querySelector("[aria-selected='true']").focus();
    });
    tabs.addEventListener("keydown", (e) => {
      if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)) return;
      e.preventDefault();
      const dir = (e.key === "ArrowRight" || e.key === "ArrowDown") ? 1 : -1;
      active = (active + dir + GUIDE.length) % GUIDE.length;
      draw();
      tabs.querySelector("[aria-selected='true']").focus();
    });
    draw();
  }

  /* ---------------- tablica ofert ---------------- */
  function initBoard() {
    const rows = $("#board-rows");
    const sectorSel = $("#offer-sector");
    const contractSel = $("#offer-contract");
    const demandSel = $("#offer-demand");
    if (!rows || !sectorSel) return;

    sectorSel.innerHTML += Object.entries(DATA.sectors)
      .sort((a, b) => a[1].name.localeCompare(b[1].name, "pl"))
      .map(([k, v]) => `<option value="${k}">${v.name}</option>`).join("");

    const maxMedian = Math.max(...Object.values(DATA.sectors).map(s => s.median));

    const draw = () => {
      const list = DATA.offers.filter(o =>
        (sectorSel.value === "all" || o.sector === sectorSel.value) &&
        (contractSel.value === "all" || o.contract === contractSel.value) &&
        (demandSel.value === "all" || o.demand === demandSel.value)
      );
      if (!list.length) {
        rows.innerHTML = `<div class="board-row" style="grid-template-columns:1fr"><span>Brak pozycji dla wybranych filtrów. Zmień kryteria.</span></div>`;
        return;
      }
      const budget = (o) => Math.round((o.low + o.high) / 2 / 50) * 50;
      rows.innerHTML = list.map(o => {
        const sec = DATA.sectors[o.sector] || { name: o.sector, median: 0 };
        const b = budget(o);
        return `<div class="board-row">
          <div>
            <h4>${o.role}</h4>
            <div class="b-sub">${o.tags.slice(0, 3).join(" · ")} · wymagania ${o.req}/100</div>
          </div>
          <span class="b-sector" style="font-size:11.5px">${sec.name}</span>
          <span class="b-sector"><span class="tag-mini ${o.demand === "deficyt" ? "deficit" : ""}">${o.demand}</span><br><span style="font-size:10.5px;font-family:var(--font-mono)">${o.contract === "uop" ? "o pracę" : o.contract === "b2b" ? "B2B" : "zlecenie"}</span></span>
          <div class="b-pay"><span class="b-tag">Widełki brutto</span>${plain(o.low)}–${plain(o.high)} zł
            <div class="b-bar"><i style="width:${(b / 20000) * 100}%"></i></div>
          </div>
          <div class="b-pay"><span class="b-tag">Mediana branży</span>${plain(sec.median)} zł
            <div class="b-bar"><i style="width:${(sec.median / maxMedian) * 100}%"></i></div>
          </div>
        </div>`;
      }).join("");
    };
    [sectorSel, contractSel, demandSel].forEach(s => s.addEventListener("change", () => { draw(); Sound.sfx("click"); }));
    draw();
  }

  /* ---------------- quiz ---------------- */
  function initQuiz() {
    const root = $("#quiz-root");
    if (!root) return;
    let idx = 0, score = 0, answers = [];

    const draw = () => {
      if (idx >= DATA.quiz.length) {
        const pct = Math.round((score / DATA.quiz.length) * 100);
        let msg;
        if (pct >= 85) msg = "Bardzo dobrze. Rozumiesz różnice między umowami i nie dasz się nabrać na „wszyscy u nas na B2B”.";
        else if (pct >= 60) msg = "Solidny wynik. Wróć do pytań, które Cię zaskoczyły — tam siedzą realne pieniądze.";
        else msg = "Warto jeszcze raz przejść sekcję Umowy i Wsparcie. To nie wiedza dla samej wiedzy — to konkretne prawa i kwoty.";
        root.innerHTML = `
          <div class="quiz-result">
            <span class="eyebrow" style="justify-content:center;display:flex">Wynik quizu</span>
            <div class="score">${score}/${DATA.quiz.length}</div>
            <p>${msg}</p>
            <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:8px">
              <button class="btn primary" id="quiz-restart">Zagraj ponownie</button>
              <a class="btn ghost" href="#umowy">Wróć do umów</a>
            </div>
          </div>`;
        $("#quiz-restart").addEventListener("click", () => { idx = 0; score = 0; answers = []; draw(); Sound.sfx("click"); });
        return;
      }
      const q = DATA.quiz[idx];
      root.innerHTML = `
        <div class="quiz-progress" aria-hidden="true">
          ${DATA.quiz.map((_, i) => `<i class="${answers[i] === true ? "ok" : answers[i] === false ? "err" : i < idx ? "done" : ""}"></i>`).join("")}
        </div>
        <div class="quiz-meta" id="quiz-meta">PYTANIE ${idx + 1} / ${DATA.quiz.length} · WYNIK ${score}</div>
        <div class="quiz-q">${q.q}</div>
        <div class="quiz-opts">
          <button type="button" data-ans="1">Prawda</button>
          <button type="button" data-ans="0">Fałsz</button>
        </div>
        <div class="quiz-feedback" id="quiz-feedback"></div>`;
      root.querySelectorAll("[data-ans]").forEach(b => b.addEventListener("click", () => answer(b.dataset.ans === "1")));
    };

    const answer = (val) => {
      const q = DATA.quiz[idx];
      const ok = val === q.a;
      answers[idx] = ok;
      if (ok) score++;
      Sound.sfx(ok ? "success" : "wrong");
      root.querySelectorAll("[data-ans]").forEach(b => {
        b.disabled = true;
        const isTrue = b.dataset.ans === "1";
        if (isTrue === q.a) b.style.borderColor = "var(--good)";
        if (isTrue === val && !ok) b.style.borderColor = "var(--accent)";
      });
      const meta = $("#quiz-meta");
      if (meta) meta.textContent = `PYTANIE ${idx + 1} / ${DATA.quiz.length} · WYNIK ${score}`;
      const bar = root.querySelector(`.quiz-progress i:nth-child(${idx + 1})`);
      if (bar) { bar.classList.remove("done"); bar.classList.add(ok ? "ok" : "err"); }
      const fb = $("#quiz-feedback");
      fb.classList.add("show");
      fb.innerHTML = `
        <b>${ok ? "Dobrze" : "Nie tym razem"}</b> — ${q.a ? "to prawda." : "to mit."}
        <div class="exp">${q.exp}</div>
        <div class="src">źródło: <a href="${q.src}" target="_blank" rel="noopener">sprawdź w dokumencie ↗</a></div>
        <div style="margin-top:14px"><button class="btn small primary" id="quiz-next">${idx + 1 === DATA.quiz.length ? "Zobacz wynik" : "Następne pytanie"} →</button></div>`;
      $("#quiz-next").addEventListener("click", () => { idx++; draw(); });
    };

    draw();
  }

  /* ---------------- źródła ---------------- */
  function initSources() {
    const list = $("#sources-list");
    if (!list) return;
    list.innerHTML = DATA.sources.map(s =>
      `<a href="${s.url}" target="_blank" rel="noopener">${s.name}</a>`).join("");
  }

  /* ---------------- scrollspy ---------------- */
  function initSpy() {
    const sections = $$("main section[id]");
    if (!("IntersectionObserver" in window)) return;
    const links = $$(".nav a, .mobile-nav a");
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const id = en.target.id;
        links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + id));
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    sections.forEach(s => obs.observe(s));
  }

  document.addEventListener("DOMContentLoaded", () => {
    try { initTheme(); } catch (e) { console.warn("theme", e); }
    try { initSound(); } catch (e) { console.warn("sound", e); }
    initTicker();
    initFacts();
    initChart();
    initRegions();
    initContracts();
    initSupport();
    initGuide();
    initBoard();
    initQuiz();
    initSources();
    initSpy();
    // pierwszy gest gdziekolwiek odblokowuje audio (polityka przeglądarek)
    document.addEventListener("pointerdown", () => { if (window.AudioEngine) window.AudioEngine.ctx && window.AudioEngine.ctx.resume(); }, { passive: true });
  });

  window.showToast = toast;
})();
