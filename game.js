/* ==========================================================
   GRA — symulator 12 miesięcy
   ========================================================== */
(function () {
  const TOTAL_MONTHS = 12;
  const MONTH_NAMES = ["styczeń","luty","marzec","kwiecień","maj","czerwiec","lipiec","sierpień","wrzesień","październik","listopad","grudzień"];
  const BENEFIT = 1784;
  const NET_FACTOR = { uop: 0.74, zlecenie: 0.83, b2b: 0.87, dzielo: 0.9, proba: 0.74 };

  const el = (s, r = document) => r.querySelector(s);
  const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const money = (n) => new Intl.NumberFormat("pl-PL", { maximumFractionDigits: 0 }).format(Math.round(n)) + " zł";
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const Game = {
    root: null,
    state: null,
    modal: null,

    init() {
      this.root = el("#game-root");
      if (!this.root) return;
      this.buildModal();
      this.root.addEventListener("click", (e) => this.onClick(e));
      this.render();
    },

    buildModal() {
      const m = document.createElement("div");
      m.className = "modal";
      m.id = "event-modal";
      m.setAttribute("role", "dialog");
      m.setAttribute("aria-modal", "true");
      m.setAttribute("aria-labelledby", "event-title");
      m.innerHTML = '<div class="modal-card" id="event-card"></div>';
      document.body.appendChild(m);
      this.modal = m;
      m.addEventListener("click", (e) => {
        if (e.target === m) return; // wymagamy decyzji
      });
    },

    newState(persona) {
      const p = DATA.personas.find(x => x.id === persona.id);
      return {
        phase: "play",
        persona: p,
        month: 1,
        actionsLeft: 2,
        cash: p.cash,
        energy: p.energy,
        skills: p.skills,
        network: p.network,
        cv: p.cv,
        stability: 62,
        job: p.job ? { ...p.job, brutto: 7160 } : null,
        business: null,
        registered: false,
        benefitMonths: 0,
        grantGiven: false,
        internships: 0,
        offers: null,
        lastResult: null,
        log: [],
        event: null
      };
    },

    start(personaId) {
      const p = DATA.personas.find(x => x.id === personaId);
      if (!p) return;
      this.state = this.newState(p);
      this.addLog("Start", `Zaczynasz jako ${p.name.toLowerCase()}.`);
      if (p.job) this.addLog("Praca", `Masz etat: ${p.job.role}, ${money(p.job.pay)} netto.`);
      Sound.sfx("select");
      this.render();
      el("#gra").scrollIntoView({ behavior: "smooth", block: "start" });
    },

    addLog(tag, text) {
      this.state.log.unshift({ tag, text, month: this.state.month });
      if (this.state.log.length > 40) this.state.log.pop();
    },

    /* ---------- rozliczenie miesiąca ---------- */
    settle() {
      const s = this.state;
      let income = 0;
      if (s.job) {
        income += s.job.pay;
        s.skills = clamp(s.skills + 2);
        s.energy = clamp(s.energy - 10);
        s.cv = clamp(s.cv + 1);
        s.stability = clamp(s.stability + (s.job.contract === "uop" ? 2 : 0));
      } else if (s.business) {
        income += s.business.income - 2400;
        s.energy = clamp(s.energy - 14);
        s.skills = clamp(s.skills + 2);
        s.stability = clamp(s.stability - 1);
      }
      if (!s.job && !s.business && s.benefitMonths > 0) {
        income += BENEFIT;
        s.benefitMonths--;
        this.addLog("Zasiłek", `Wypłata z PUP: ${money(BENEFIT)}.`);
      }
      s.cash += income - s.persona.cost;
      s.energy = clamp(s.energy - 7);
      if (!s.job && !s.business) s.stability = clamp(s.stability - 2);

      if (income > 0) this.addLog("Wpływ", `${money(income)} — ${s.job ? "wynagrodzenie" : s.business ? "przychód z firmy" : "zasiłek"}.`);
      this.addLog("Koszty", `Utrzymanie: ${money(s.persona.cost)}.`);

      if (s.cash < 0) {
        s.stability = clamp(s.stability - 6);
        this.addLog("Uwaga", "Budżet na minusie. To realny stres — w grze i w życiu.");
      }
      if (s.energy < 16) {
        s.energy = 34;
        s.skills = clamp(s.skills - 4);
        s.stability = clamp(s.stability - 5);
        this.addLog("Wypalenie", "Zabrakło energii. Musisz zwolnić tempo.");
      }
      if (s.stability < 22) {
        s.energy = clamp(s.energy - 10);
        s.stability = clamp(s.stability + 6);
        this.addLog("Kryzys", "Stabilność spadła krytycznie. Warto skorzystać ze wsparcia.");
      }
    },

    /* ---------- akcje ---------- */
    actions() {
      const s = this.state;
      const list = [];

      list.push({
        id: "search",
        icon: "🔎",
        name: s.job ? "Szukaj lepszej pracy" : "Szukaj pracy",
        desc: "Trzy oferty dopasowane do Twoich kompetencji.",
        cost: "energia −6",
        run: () => { s.energy = clamp(s.energy - 6); this.makeOffers(); s.phase = "offers"; }
      });

      list.push({
        id: "train",
        icon: "🎓",
        name: "Szkolenie / kurs",
        desc: "Podnosisz kompetencje i CV. Czasem finansowane z KFS.",
        cost: "1 400 zł · energia −14",
        disabled: s.cash < 1400,
        run: () => {
          s.cash -= 1400; s.energy = clamp(s.energy - 14);
          s.skills = clamp(s.skills + 9); s.cv = clamp(s.cv + 3);
          this.setResult("Kurs ukończony. Kompetencje +9, CV +3.", "KFS może sfinansować nawet 90% kosztów szkolenia pracowników — zapytaj pracodawcę lub PUP.");
          Sound.sfx("success");
        }
      });

      if (!s.job && !s.business) {
        list.push({
          id: "intern",
          icon: "🧪",
          name: "Staż / praktyka",
          desc: "Stypendium, doświadczenie i kontakty. Max 2 razy.",
          cost: s.internships >= 2 ? "wykorzystane" : "energia −8",
          disabled: s.internships >= 2,
          run: () => {
            s.internships++; s.cash += 1450; s.energy = clamp(s.energy - 8);
            s.skills = clamp(s.skills + 7); s.network = clamp(s.network + 5); s.cv = clamp(s.cv + 4);
            this.setResult("Staż zakończony: +1 450 zł stypendium, kompetencje +7, sieć +5.", "Staż w PUP trwa zwykle 3–6 miesięcy i może skończyć się zatrudnieniem.");
            Sound.sfx("coin");
          }
        });
      }

      list.push({
        id: "gig",
        icon: "⚡",
        name: "Dorabianie",
        desc: "Zlecenie dorywcze. Szybka gotówka, mniej energii.",
        cost: "+1 600 zł · energia −14",
        run: () => {
          s.cash += 1600; s.energy = clamp(s.energy - 14); s.skills = clamp(s.skills + 1);
          s.stability = clamp(s.stability - 1);
          this.setResult("Zlecenie wykonane. +1 600 zł, ale energia i stabilność spadły.", "Minimalna stawka godzinowa na zleceniu w 2026 r. to 31,40 zł brutto.");
          Sound.sfx("coin");
        }
      });

      list.push({
        id: "network",
        icon: "🤝",
        name: "Networking",
        desc: "Spotkanie branżowe, LinkedIn, rozmowy z ludźmi z branży.",
        cost: "350 zł · energia −5",
        disabled: s.cash < 350,
        run: () => {
          s.cash -= 350; s.energy = clamp(s.energy - 5); s.network = clamp(s.network + 8);
          this.setResult("Trzy nowe kontakty. Sieć +8.", "Większość ofert nigdy nie trafia do ogłoszeń — krąży w sieciach kontaktów.");
          Sound.sfx("select");
        }
      });

      list.push({
        id: "portfolio",
        icon: "🗂️",
        name: "Portfolio i CV",
        desc: "Porządkujesz dorobek i dopasowujesz dokumenty.",
        cost: "energia −6 · CV +10",
        run: () => {
          s.energy = clamp(s.energy - 6); s.cv = clamp(s.cv + 10); s.network = clamp(s.network + 1);
          this.setResult("Portfolio odświeżone. CV +10.", "3–5 najlepszych realizacji z opisem problemu i efektu działa lepiej niż lista wszystkiego.");
          Sound.sfx("select");
        }
      });

      list.push({
        id: "rest",
        icon: "🌿",
        name: "Odpoczynek",
        desc: "Sen, spacer, oderwanie od ekranu.",
        cost: "energia +40",
        run: () => {
          s.energy = clamp(s.energy + 40); s.stability = clamp(s.stability + 4);
          this.setResult("Energia wróciła. +40.", "Wypalenie to nie słabość — to sygnał, że tempo jest za wysokie.");
          Sound.sfx("select");
        }
      });

      if (!s.registered && !s.business) {
        list.push({
          id: "pup",
          icon: "🏛️",
          name: "Zarejestruj się w PUP",
          desc: "Zasiłek, szkolenia, staże i dotacja na firmę.",
          cost: "+1 784 zł zasiłku",
          run: () => {
            s.registered = true; s.benefitMonths = 6; s.cash += BENEFIT;
            this.setResult("Jesteś zarejestrowany/a. Pierwszy zasiłek wpłynął.", "Rejestracja w PUP jest bezpłatna i daje dostęp do form wsparcia także bez prawa do zasiłku.");
            Sound.sfx("coin");
          }
        });
      }

      if (s.registered && !s.grantGiven && !s.business) {
        list.push({
          id: "grant",
          icon: "💰",
          name: "Wniosek o dotację",
          desc: "Jednorazowe środki na własną firmę z Funduszu Pracy.",
          cost: "energia −6 · szansa zależna od kompetencji",
          disabled: s.skills < 35,
          run: () => {
            s.energy = clamp(s.energy - 6);
            const chance = 0.45 + s.skills / 260 + s.cv / 500;
            if (Math.random() < chance) {
              s.grantGiven = true; s.cash += 30000;
              this.setResult("Dotacja przyznana: 30 000 zł na start firmy.", "Ustawowo do 6-krotności przeciętnego wynagrodzenia; w naborach 2026 najczęściej 25–35 tys. zł.");
              Sound.sfx("success");
            } else {
              this.setResult("Wniosek odrzucony — brakuje uzasadnienia lub środków.", "Poproś doradcę PUP o feedback i złóż poprawiony biznesplan w kolejnym naborze.", true);
              Sound.sfx("fail");
            }
          }
        });
      }

      if ((s.grantGiven || s.cash >= 18000) && !s.business && !s.job) {
        list.push({
          id: "business",
          icon: "🏗️",
          name: "Załóż firmę",
          desc: "Własna działalność: wyższy przychód, wyższe ryzyko.",
          cost: "−3 000 zł · energia −10",
          run: () => {
            s.cash -= 3000; s.energy = clamp(s.energy - 10);
            s.business = { income: 7400 };
            s.stability = clamp(s.stability - 4);
            this.setResult("Firma zarejestrowana. Przychód ok. 7 400 zł/mies., koszty stałe 2 400 zł.", "Pamiętaj o składkach ZUS, podatku i urlopie, którego nikt Ci nie wypłaci.");
            Sound.sfx("stamp");
          }
        });
      }

      if (s.job) {
        list.push({
          id: "raise",
          icon: "📈",
          name: "Rozmowa o podwyżce",
          desc: "Argumenty: wyniki, kompetencje, dane rynkowe.",
          cost: "energia −5",
          run: () => {
            s.energy = clamp(s.energy - 5);
            const chance = 0.22 + s.network / 320 + s.skills / 420;
            if (Math.random() < chance) {
              s.job.pay = Math.round(s.job.pay * 1.09 / 50) * 50;
              s.stability = clamp(s.stability + 5);
              this.setResult(`Podwyżka przyznana. Nowa pensja: ${money(s.job.pay)} netto.`, "Przygotuj konkretne liczby: co poprawiłeś, o ile, i jakie są stawki rynkowe.");
              Sound.sfx("success");
            } else {
              s.stability = clamp(s.stability - 3);
              this.setResult("Odmowa. „Wróćmy do tego za pół roku”.", "Zbierz dowody wyników i wróć z konkretną kwotą oraz widełkami z rynku.", true);
              Sound.sfx("fail");
            }
          }
        });
      }

      return list;
    },

    /* ---------- oferty ---------- */
    makeOffers() {
      const s = this.state;
      const pool = DATA.offers
        .filter(o => o.req <= s.skills + 30)
        .map(o => ({ ...o }))
        .sort(() => Math.random() - 0.5);
      const picks = [];
      const used = new Set();
      for (const o of pool) {
        if (used.has(o.role)) continue;
        picks.push(o); used.add(o.role);
        if (picks.length === 3) break;
      }
      // zawsze dorzuć jedną „trudną" ofertę dla kontrastu
      if (picks.length < 3) picks.push(DATA.offers[picks.length % DATA.offers.length]);

      s.offers = picks.map(o => {
        const brutto = Math.round((o.low + o.high) / 2 / 50) * 50;
        let chance = 0.12 + s.skills / 240 + s.network / 340 + s.cv / 420 + s.stability / 1200;
        if (o.req > s.skills) chance -= (o.req - s.skills) / 110;
        if (s.persona.id === "50plus") chance -= 0.04;
        if (s.persona.id === "absolwent") chance += 0.03;
        chance = Math.max(0.07, Math.min(0.86, chance));
        return {
          ...o,
          brutto,
          net: Math.round(brutto * (NET_FACTOR[o.contract] || 0.8) / 50) * 50,
          chance
        };
      });
    },

    apply(idx) {
      const s = this.state;
      const offer = s.offers[idx];
      if (!offer) return;
      const ok = Math.random() < offer.chance;
      if (ok) {
        s.job = {
          role: offer.role,
          contract: offer.contract,
          pay: offer.net,
          brutto: offer.brutto,
          sector: offer.sector
        };
        s.stability = clamp(s.stability + 6);
        s.cv = clamp(s.cv + 2);
        this.addLog("Zatrudnienie", `${offer.role} — ${this.contractName(offer.contract)}, ${money(offer.net)} netto.`);
        this.setResult(`Jesteś zatrudniony/a: ${offer.role}. ${money(offer.net)} netto miesięcznie.`, this.contractTip(offer.contract));
        Sound.sfx("success");
      } else {
        s.stability = clamp(s.stability - 2);
        s.energy = clamp(s.energy - 2);
        s.cv = clamp(s.cv + 1);
        this.setResult("Odrzucono aplikację. Wracasz do puli.", "To normalne: jedna aplikacja to jedna próba. Poproś o feedback i aplikuj dalej.", true);
        Sound.sfx("fail");
      }
      s.phase = "play";
      s.offers = null;
      this.finishAction();
    },

    contractName(id) {
      return { uop: "umowa o pracę", zlecenie: "umowa zlecenia", b2b: "B2B", proba: "okres próbny" }[id] || id;
    },

    contractTip(id) {
      if (id === "uop") return "Umowa o pracę: urlop, chorobowe, odprawa i ochrona. Najlepszy balans bezpieczeństwa.";
      if (id === "zlecenie") return "Zlecenie: wyższe netto, ale bez urlopu i ochrony. Sprawdź stawkę godzinową — min. 31,40 zł.";
      return "B2B: najwyższe stawki, ale sam opłacasz składki i nie masz płatnego urlopu.";
    },

    setResult(text, tip, bad = false) {
      this.state.lastResult = { text, tip, bad };
      if (!bad) Sound.sfx("click");
    },

    finishAction() {
      const s = this.state;
      s.actionsLeft--;
      if (s.actionsLeft <= 0) {
        this.render();
        setTimeout(() => this.maybeEvent(), 420);
      } else {
        this.render();
      }
    },

    /* ---------- zdarzenia ---------- */
    maybeEvent() {
      const s = this.state;
      const pool = DATA.events.filter(ev => {
        if (ev.when === "employed") return !!s.job || !!s.business;
        if (ev.when === "unemployed") return !s.job && !s.business;
        return true;
      });
      if (!pool.length || Math.random() > 0.72) { this.advanceMonth(); return; }
      const ev = pool[Math.floor(Math.random() * pool.length)];
      s.event = ev;
      this.showEvent(ev);
    },

    showEvent(ev) {
      const card = el("#event-card", this.modal);
      card.innerHTML = `
        <span class="kicker">Zdarzenie · ${MONTH_NAMES[this.state.month - 1]}</span>
        <h3 id="event-title">${esc(ev.title)}</h3>
        <p>${esc(ev.text)}</p>
        <div class="modal-options">
          ${ev.options.map((o, i) => `<button type="button" data-opt="${i}">${esc(o.label)}</button>`).join("")}
        </div>
        <div class="modal-tip" id="event-tip"></div>
      `;
      this.modal.classList.add("open");
      Sound.sfx("month");
      card.querySelectorAll("[data-opt]").forEach(btn => {
        btn.addEventListener("click", () => this.chooseOption(ev, Number(btn.dataset.opt)));
      });
    },

    chooseOption(ev, i) {
      const s = this.state;
      const opt = ev.options[i];
      const f = opt.effects || {};
      s.cash += f.cash || 0;
      s.energy = clamp(s.energy + (f.energy || 0));
      s.skills = clamp(s.skills + (f.skills || 0));
      s.network = clamp(s.network + (f.network || 0));
      s.cv = clamp(s.cv + (f.cv || 0));
      s.stability = clamp(s.stability + (f.stability || 0));
      this.addLog("Wybór", opt.result);
      const card = el("#event-card", this.modal);
      card.querySelector(".modal-options").innerHTML =
        `<div class="result-box">${esc(opt.result)}</div>
         <button type="button" class="btn primary" id="event-next">Przejdź do kolejnego miesiąca →</button>`;
      const tip = el("#event-tip");
      tip.innerHTML = `${esc(ev.tip)} <a href="${ev.src}" target="_blank" rel="noopener">źródło ↗</a>`;
      tip.classList.add("show");
      el("#event-next").addEventListener("click", () => {
        this.modal.classList.remove("open");
        this.advanceMonth();
      });
      Sound.sfx("stamp");
    },

    advanceMonth() {
      const s = this.state;
      this.modal.classList.remove("open");
      if (s.month >= TOTAL_MONTHS) { s.phase = "summary"; this.render(); Sound.sfx("success"); return; }
      s.month++;
      s.actionsLeft = 2;
      s.lastResult = null;
      s.offers = null;
      s.event = null;
      this.settle();
      this.render();
      Sound.sfx("month");
      el("#game-month-label").textContent = `Miesiąc ${s.month} / ${TOTAL_MONTHS}`;
    },

    /* ---------- render ---------- */
    render() {
      if (!this.root) return;
      const s = this.state;
      if (!s || s.phase === "start") { this.renderStart(); return; }
      if (s.phase === "summary") { this.renderSummary(); return; }

      el("#game-stage-label").textContent = s.phase === "offers" ? "Oferty pracy" : s.job ? "Praca" : s.business ? "Firma" : "Poszukiwanie";
      el("#game-month-label").textContent = `Miesiąc ${s.month} / ${TOTAL_MONTHS} · ${MONTH_NAMES[s.month - 1]}`;

      if (s.phase === "offers") { this.renderOffers(); return; }

      const status = s.job
        ? `${s.job.role} · ${this.contractName(s.job.contract)} · ${money(s.job.pay)} netto`
        : s.business
          ? `Własna firma · przychód ok. ${money(s.business.income)}`
          : s.registered ? "Zarejestrowany/a w PUP" : "Bez pracy";

      this.root.innerHTML = `
        ${this.statsGridHTML()}
        <div class="panel-head" style="margin-bottom:12px">
          <h4 style="font-family:var(--font-mono);font-size:11.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-soft)">${esc(status)}</h4>
          <span class="hint">${s.actionsLeft} ${s.actionsLeft === 1 ? "decyzja" : "decyzje"} w tym miesiącu</span>
        </div>
        ${s.lastResult ? `<div class="result-box ${s.lastResult.bad ? "bad" : ""}">${esc(s.lastResult.text)}<span class="tip">${esc(s.lastResult.tip)}</span></div>` : ""}
        <div class="action-grid" style="margin-top:14px">
          ${this.actions().map(a => `
            <button class="action" data-action="${a.id}" ${a.disabled ? "disabled" : ""}>
              <span class="a-top"><span class="a-name">${esc(a.name)}</span><span class="a-ico" aria-hidden="true">${a.icon}</span></span>
              <span class="a-desc">${esc(a.desc)}</span>
              <span class="a-cost">${esc(a.cost)}</span>
            </button>`).join("")}
        </div>
        ${this.logHTML()}
      `;
    },

    statsGridHTML() {
      const s = this.state;
      return `<div class="stat-grid">
        <div class="stat-cell"><span class="k">Gotówka</span><span class="v">${money(s.cash)}</span></div>
        <div class="stat-cell"><span class="k">Energia</span><span class="v">${Math.round(s.energy)}<small>/100</small></span>${meter(s.energy)}</div>
        <div class="stat-cell"><span class="k">Kompetencje</span><span class="v">${Math.round(s.skills)}<small>/100</small></span>${meter(s.skills, "good")}</div>
        <div class="stat-cell"><span class="k">Sieć</span><span class="v">${Math.round(s.network)}<small>/100</small></span>${meter(s.network)}</div>
        <div class="stat-cell"><span class="k">CV / portfolio</span><span class="v">${Math.round(s.cv)}<small>/100</small></span>${meter(s.cv)}</div>
        <div class="stat-cell"><span class="k">Stabilność</span><span class="v">${Math.round(s.stability)}<small>/100</small></span>${meter(s.stability, s.stability < 35 ? "bad" : "good")}</div>
      </div>`;
    },

    logHTML() {
      const s = this.state;
      if (!s.log.length) return "";
      return `<div class="log" aria-label="Dziennik gry">
        ${s.log.slice(0, 8).map(l => `<div class="log-item"><b>${esc(l.tag)}</b><span>${esc(l.text)}</span></div>`).join("")}
      </div>`;
    },

    renderStart() {
      el("#game-stage-label").textContent = "Start";
      el("#game-month-label").textContent = `Miesiąc 0 / ${TOTAL_MONTHS}`;
      this.root.innerHTML = `
        <p style="max-width:62ch;font-size:13.5px;color:var(--ink-soft);margin-bottom:18px">
          Wybierz punkt startu. Każda persona ma inne pieniądze, energię i bagaż doświadczeń — ale wszystkie mają 12 miesięcy i te same zasady rynku.
        </p>
        <div class="persona-grid">
          ${DATA.personas.map(p => `
            <button class="persona" data-persona="${p.id}">
              <span class="icon" aria-hidden="true">${p.icon}</span>
              <h4>${esc(p.name)}</h4>
              <span class="age">${p.age} lat</span>
              <p>${esc(p.desc)}</p>
              <span class="bonus">${esc(p.bonus)}</span>
            </button>`).join("")}
        </div>
        <div class="compare-note" style="margin-top:18px">
          <b>Zasady:</b> dwa działania na miesiąc, potem jedno zdarzenie losowe. Wynagrodzenie wpływa na początku kolejnego miesiąca, razem z kosztami utrzymania. Cel: przetrwać rok w dobrej formie i z sensowną poduszką finansową.
        </div>`;
    },

    renderOffers() {
      const s = this.state;
      this.root.innerHTML = `
        ${this.statsGridHTML()}
        <div class="panel">
          <div class="panel-head">
            <h4>Trzy oferty na Twoim poziomie</h4>
            <span class="hint">szansa wyliczana z kompetencji, sieci i CV</span>
          </div>
          <div class="offer-list">
            ${s.offers.map((o, i) => `
              <div class="offer">
                <div>
                  <h5>${esc(o.role)}</h5>
                  <div class="meta">
                    <span>${esc(DATA.sectors[o.sector].name)}</span>
                    <span>${this.contractName(o.contract)}</span>
                    <span class="tag-mini ${o.demand === "deficyt" ? "deficit" : ""}">${o.demand}</span>
                    <span>wymagania: ${o.req}/100</span>
                  </div>
                </div>
                <div>
                  <div class="pay">${money(o.net)}<small>NETTO / MIES.</small></div>
                  <div style="font-family:var(--font-mono);font-size:9.5px;color:var(--ink-faint);text-align:right">${money(o.brutto)} brutto</div>
                  <button class="btn small primary" style="margin-top:8px;width:100%" data-apply="${i}">Aplikuj · ${Math.round(o.chance * 100)}%</button>
                </div>
              </div>`).join("")}
          </div>
          <div style="margin-top:14px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap">
            <button class="btn ghost small" data-back="1">← Wróć do decyzji</button>
            <span class="hint">Aplikacja nie kosztuje dodatkowej energii</span>
          </div>
        </div>`;
    },

    renderSummary() {
      const s = this.state;
      const score = Math.round(
        s.cash / 1200 + s.skills * 2 + s.network * 1.4 + s.cv * 0.9 + s.stability * 1.3 +
        (s.job ? 60 : 0) + (s.business ? 75 : 0)
      );
      let title, text;
      if (s.business) {
        title = "Przedsiębiorca z krwi i kości";
        text = "Zbudowałeś własne źródło dochodu. Uważaj na pułapkę braku urlopu i odkładaj na gorsze miesiące — na B2B i we własnej firmie nikt nie zapłaci Ci za chorobę.";
      } else if (s.job && s.job.contract === "uop") {
        title = "Stabilny etat, świadome wybory";
        text = "Masz umowę o pracę: urlop, chorobowe i ochronę. To nie znaczy „na zawsze” — raz w roku sprawdź, czy Twoja pensja nadąża za rynkiem.";
      } else if (s.job) {
        title = "Elastyczna kariera";
        text = "Pracujesz, ale na umowie cywilnoprawnej lub B2B. Wyższe netto to kompensata za brak urlopu i ochrony — sam musisz zadbać o poduszkę i odpoczynek.";
      } else if (s.cash > 3000) {
        title = "Między rozdziałami";
        text = "Nie znalazłeś jeszcze pracy, ale nie zbankrutowałeś. To dobry moment na staż, bon szkoleniowy albo kurs finansowany z KFS.";
      } else {
        title = "Trudny rok";
        text = "Budżet się nie spiął. To nie porażka — to sygnał, żeby skorzystać z instytucji: PUP, OHP, organizacji pozarządowych i bezpłatnej pomocy prawnej.";
      }
      el("#game-stage-label").textContent = "Wynik";
      el("#game-month-label").textContent = "Koniec roku";
      this.root.innerHTML = `
        <div style="text-align:center;padding:10px 0 4px">
          <span class="eyebrow" style="justify-content:center">Wynik roku</span>
          <h3 style="font-size:clamp(1.6rem,4.4vw,2.4rem);margin-bottom:8px">${esc(title)}</h3>
          <p style="max-width:52ch;margin:0 auto 4px;color:var(--ink-soft);font-size:13.5px">${esc(text)}</p>
        </div>
        <div class="summary-grid">
          <div class="summary-cell"><span>Punkty</span><b>${score}</b></div>
          <div class="summary-cell"><span>Gotówka</span><b>${money(s.cash)}</b></div>
          <div class="summary-cell"><span>Kompetencje</span><b>${Math.round(s.skills)}</b></div>
          <div class="summary-cell"><span>Sieć</span><b>${Math.round(s.network)}</b></div>
          <div class="summary-cell"><span>CV</span><b>${Math.round(s.cv)}</b></div>
          <div class="summary-cell"><span>Stabilność</span><b>${Math.round(s.stability)}</b></div>
        </div>
        ${s.log.length ? `<div class="panel" style="margin-top:6px"><div class="panel-head"><h4>Twoja ścieżka</h4></div>${this.logHTML()}</div>` : ""}
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px">
          <button class="btn primary" data-restart="1">Zagraj jeszcze raz</button>
          <a class="btn ghost" href="#wsparcie">Zobacz realne formy wsparcia</a>
          <a class="btn ghost" href="#poradnik">Poradnik CV i listu</a>
        </div>`;
    },

    /* ---------- obsługa kliknięć ---------- */
    onClick(e) {
      const persona = e.target.closest("[data-persona]");
      if (persona) { this.start(persona.dataset.persona); return; }

      const act = e.target.closest("[data-action]");
      if (act && !act.disabled) {
        const a = this.actions().find(x => x.id === act.dataset.action);
        if (!a || a.disabled) return;
        Sound.sfx("select");
        a.run();
        if (this.state.phase !== "offers") this.finishAction();
        else this.render();
        return;
      }

      const apply = e.target.closest("[data-apply]");
      if (apply) { this.apply(Number(apply.dataset.apply)); return; }

      const back = e.target.closest("[data-back]");
      if (back) {
        this.state.phase = "play";
        this.state.offers = null;
        Sound.sfx("click");
        this.finishAction();
        return;
      }

      const restart = e.target.closest("[data-restart]");
      if (restart) {
        this.state = null;
        this.renderStart();
        el("#gra").scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  function meter(v, cls = "") {
    const c = cls || (v < 30 ? "bad" : v < 55 ? "warn" : "good");
    return `<div class="meter ${c}" aria-hidden="true"><i style="width:${clamp(v)}%"></i></div>`;
  }

  window.Game = Game;
  document.addEventListener("DOMContentLoaded", () => Game.init());
})();
