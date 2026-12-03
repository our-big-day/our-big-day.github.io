/**
 * ============================================================================
 *  PARTH & DARSHINI | E-WEDDING INVITATION INTERACTIVITY (V2)
 * ============================================================================
 */
(function () {
  "use strict";

  const inviteData =
    typeof structuredClone === "function"
      ? structuredClone(window.DEFAULT_INVITATION_DATA)
      : JSON.parse(JSON.stringify(window.DEFAULT_INVITATION_DATA));
  let activeDayFilter = "all";
  let toastTimer = null;
  let lastModalTrigger = null;

  // ==========================================================================
  // BURNISHED GOLD FOIL LINE-ART RITUAL ICONS
  // ==========================================================================
  const EVENT_ICONS = {
    ganesha: `<img src="assets/ganesha-crest.png" width="56" height="56" loading="lazy" alt="" class="ritual-icon-img" />`,
    kalash: `<img src="assets/icon-kalash.png" width="56" height="56" loading="lazy" alt="" class="ritual-icon-img" />`,
    haldi: `<img src="assets/icon-haldi.png" width="56" height="56" loading="lazy" alt="" class="ritual-icon-img" />`,
    garba: `<img src="assets/icon-garba.png" width="56" height="56" loading="lazy" alt="" class="ritual-icon-img" />`,
    mandap: `<img src="assets/icon-mandap.png" width="56" height="56" loading="lazy" alt="" class="ritual-icon-img" />`
  };

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeICS(str) {
    return String(str ?? "")
      .replace(/\\/g, "\\\\")
      .replace(/([,;])/g, "\\$1")
      .replace(/\r?\n/g, "\\n");
  }

  function getCoupleNames() {
    return `${inviteData.groom.firstName} & ${inviteData.bride.firstName}`;
  }

  function getMonogram() {
    const g = (inviteData.groom.firstName || "P").trim().charAt(0).toUpperCase();
    const b = (inviteData.bride.firstName || "D").trim().charAt(0).toUpperCase();
    return `${g} & ${b}`;
  }

  function showToast(msg) {
    const el = document.getElementById("toast-banner");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove("is-visible");
    }, 3200);
  }

  // ==========================================================================
  // RENDERING ALL SECTIONS
  // ==========================================================================
  function renderInvitation() {
    const coupleNames = getCoupleNames();
    const monogram = getMonogram();
    const dateSuffix = inviteData.dateRangeShort ? ` | ${inviteData.dateRangeShort}` : "";
    document.title = `${coupleNames} | Wedding Invitation${dateSuffix}`;

    document.querySelectorAll("[data-bind]").forEach((el) => {
      const key = el.getAttribute("data-bind");
      if (key === "coupleNames") el.textContent = coupleNames;
      else if (key === "coupleNamesStacked") {
        el.innerHTML = `<span class="script-line">${escapeHtml(inviteData.groom.firstName)}</span><span class="script-amp">&amp;</span><span class="script-line">${escapeHtml(inviteData.bride.firstName)}</span>`;
      } else if (key === "monogram") el.textContent = monogram;
      else if (key === "mantra") el.textContent = inviteData.mantra;
      else if (key === "prelude") el.textContent = inviteData.prelude;
      else if (key === "dateRangeLong") el.textContent = inviteData.dateRangeLong || "";
      else if (key === "inviteLine") el.textContent = inviteData.inviteLine;
      else if (key === "coupleCaption") el.textContent = inviteData.coupleCaption;
      else if (key === "closingLine") el.textContent = inviteData.closingLine;
      else if (key === "rsvpNote") el.textContent = inviteData.rsvp?.note || "";
      else if (key === "rsvpDeadline") {
        el.textContent = inviteData.rsvp?.deadline || "";
        el.style.display = inviteData.rsvp?.deadline ? "" : "none";
      }
    });

    const photoEl = document.getElementById("couple-photo-img");
    if (photoEl && inviteData.couplePhoto) {
      photoEl.src = inviteData.couplePhoto;
      photoEl.alt = `${coupleNames} portrait`;
    }

    const rsvpSelect = document.getElementById("rsvp-attending");
    if (rsvpSelect && Array.isArray(inviteData.rsvp?.options) && inviteData.rsvp.options.length > 0) {
      rsvpSelect.innerHTML = inviteData.rsvp.options
        .map((opt) => `<option value="${escapeHtml(opt)}">${escapeHtml(opt)}</option>`)
        .join("");
    }

    renderHeroDates();
    renderFamilies();
    renderDayTabs();
    renderSchedule();
    renderVenues();
  }

  function renderHeroDates() {
    const container = document.getElementById("hero-dates-grid");
    if (!container) return;
    container.innerHTML = inviteData.days
      .map(
        (day) => `
      <a class="hero-date-pill" href="#day-card-${escapeHtml(day.id)}" data-jump-day="${escapeHtml(day.id)}">
        <span class="hero-date-pill__date">
          <span class="date-orn" aria-hidden="true">✦</span>
          <span class="date-text">${escapeHtml(day.dateDisplay)}</span>
          <span class="date-orn" aria-hidden="true">✦</span>
        </span>
        <span class="hero-date-pill__title">${escapeHtml(day.coverSummary)}</span>
        <span class="hero-date-pill__venue">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0Z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
          ${escapeHtml(day.shortVenue)}
        </span>
      </a>
    `
      )
      .join("");

    container.querySelectorAll("[data-jump-day]").forEach((link) => {
      link.addEventListener("click", () => {
        activeDayFilter = "all";
        renderDayTabs();
        renderSchedule();
      });
    });
  }

  function renderFamilies() {
    const container = document.getElementById("families-grid");
    if (!container) return;

    const cards = [
      { badge: "The Groom", person: inviteData.groom },
      { badge: "The Bride", person: inviteData.bride }
    ];

    const formatParents = (raw) => {
      const parts = String(raw || "").split(/\s*&\s*/);
      if (parts.length === 2) {
        return `<span class="family-parent-line">${escapeHtml(parts[0])}</span><span class="family-amp">&amp;</span><span class="family-parent-line">${escapeHtml(parts[1])}</span>`;
      }
      return escapeHtml(raw);
    };

    container.innerHTML = cards
      .map(
        ({ badge, person }) => `
      <div class="family-card">
        <span class="family-card__badge">${escapeHtml(badge)}</span>
        <h3 class="family-card__name">${escapeHtml(person.fullName || person.firstName)}</h3>
        <p class="family-card__relation">${escapeHtml(person.relationLabel)}</p>
        <p class="family-card__parents">${formatParents(person.parents)}</p>
        ${
          person.grandparents
            ? `<p class="family-card__grandparents">${escapeHtml(person.grandparents)}</p>`
            : ""
        }
        ${
          person.hometown
            ? `<div class="family-card__hometown">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0Z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
                <span>${escapeHtml(person.hometown)}</span>
              </div>`
            : ""
        }
      </div>
    `
      )
      .join("");
  }

  function renderDayTabs() {
    const tabsEl = document.getElementById("day-tabs");
    if (!tabsEl) return;

    const buttons = [
      { id: "all", label: "All Days" },
      ...inviteData.days.map((d) => ({ id: d.id, label: d.tabLabel || d.dateDisplay }))
    ];

    tabsEl.innerHTML = buttons
      .map(
        (btn) => `
      <button
        type="button"
        class="day-tab-btn ${activeDayFilter === btn.id ? "is-active" : ""}"
        data-day-tab="${escapeHtml(btn.id)}"
        aria-pressed="${activeDayFilter === btn.id}"
      >
        ${escapeHtml(btn.label)}
      </button>
    `
      )
      .join("");

    tabsEl.querySelectorAll("[data-day-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeDayFilter = btn.getAttribute("data-day-tab");
        renderDayTabs();
        renderSchedule();
      });
    });
  }

  function renderSchedule() {
    const stackEl = document.getElementById("day-schedule-stack");
    if (!stackEl) return;
    stackEl.classList.toggle("is-filtered-single", activeDayFilter !== "all");

    stackEl.innerHTML = inviteData.days
      .map((day, idx) => {
        const isHidden = activeDayFilter !== "all" && activeDayFilter !== day.id;
        const venueObj = inviteData.venues.find((v) => v.id === day.venueId) || inviteData.venues[0];
        const mapHref = venueObj?.googleMapsUrl || "#sec-venues";
        const dayBtnLabel = day.shortTitle ? `Add ${day.shortTitle} to Calendar` : `Add Day ${idx + 1} to Calendar`;

        const eventsHtml = day.events
          .map(
            (ev) => `
          <div class="timeline-item">
            <div class="timeline-item__icon" aria-hidden="true">
              ${EVENT_ICONS[ev.icon] || EVENT_ICONS.ganesha}
            </div>
            <div class="timeline-item__body">
              <div class="timeline-item__meta">
                <span class="timeline-item__time">${escapeHtml(ev.time)}</span>
                ${ev.locationNote ? `<span class="timeline-item__loc">${escapeHtml(ev.locationNote)}</span>` : ""}
              </div>
              <h4 class="timeline-item__title">${escapeHtml(ev.title)}</h4>
              ${ev.description ? `<p class="timeline-item__desc">${escapeHtml(ev.description)}</p>` : ""}
              ${ev.attire ? `<span class="timeline-item__attire">Attire: ${escapeHtml(ev.attire)}</span>` : ""}
            </div>
          </div>
        `
          )
          .join("");

        return `
        <div id="day-card-${escapeHtml(day.id)}" class="day-card ${isHidden ? "is-hidden" : ""}">
          <div class="day-card__header">
            <h3 class="day-card__date">
              <span class="date-orn" aria-hidden="true">✦</span>
              <span class="date-text">${escapeHtml(day.dateDisplay)}</span>
              <span class="date-orn" aria-hidden="true">✦</span>
            </h3>
            <a class="day-card__venue-link" href="${escapeHtml(mapHref)}" target="_blank" rel="noopener">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0Z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              <span>${escapeHtml(day.shortVenue || day.fullVenue)}</span>
            </a>
          </div>
          <div class="timeline-list">
            ${eventsHtml}
          </div>
          <div class="day-card__footer">
            <button type="button" class="btn-outline" data-ics-day="${escapeHtml(day.id)}">
              ${escapeHtml(dayBtnLabel)}
            </button>
          </div>
        </div>
      `;
      })
      .join("");

    stackEl.querySelectorAll("[data-ics-day]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dayId = btn.getAttribute("data-ics-day");
        downloadICS(dayId);
      });
    });
  }

  function renderVenues() {
    const stackEl = document.getElementById("venues-stack");
    if (!stackEl) return;

    stackEl.innerHTML = inviteData.venues
      .map((venue, idx) => {
        const queryEncoded = encodeURIComponent(venue.mapQuery || venue.address || venue.name);
        const googleLink =
          venue.googleMapsUrl || `https://www.google.com/maps/search/?api=1&query=${queryEncoded}`;
        const appleLink =
          venue.appleMapsUrl || `https://maps.apple.com/?q=${queryEncoded}`;

        return `
        <div class="venue-card" id="venue-card-${escapeHtml(venue.id || idx)}">
          <div class="venue-card__top">
            <span class="venue-badge">${escapeHtml(venue.badge)}</span>
            <h3 class="venue-name">${escapeHtml(venue.name)}</h3>
            <p class="venue-address">${escapeHtml(venue.address)}</p>
            <p class="venue-events-note">${escapeHtml(venue.eventsSummary)}${
              venue.parkingNote ? ` • ${escapeHtml(venue.parkingNote)}` : ""
            }</p>
          </div>

          <div class="venue-card__actions">
            <a class="venue-btn venue-btn--primary" href="${escapeHtml(googleLink)}" target="_blank" rel="noopener">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polygon points="3 11 22 2 13 21 11 13 3 11"/>
              </svg>
              <span>Google Maps</span>
            </a>
            <a class="venue-btn" href="${escapeHtml(appleLink)}" target="_blank" rel="noopener">
              <span>Apple Maps</span>
            </a>
            <button class="venue-btn" type="button" data-copy-address="${escapeHtml(venue.address)}">
              <span>Copy Address</span>
            </button>
          </div>
        </div>
      `;
      })
      .join("");

    stackEl.querySelectorAll("[data-copy-address]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const addr = btn.getAttribute("data-copy-address");
        try {
          await navigator.clipboard.writeText(addr);
          showToast("Venue address copied!");
        } catch {
          showToast(addr);
        }
      });
    });
  }

  // ==========================================================================
  // LIVE COUNTDOWN TIMER
  // ==========================================================================
  function startCountdown() {
    const dEl = document.getElementById("cd-days");
    const hEl = document.getElementById("cd-hours");
    const mEl = document.getElementById("cd-mins");
    const sEl = document.getElementById("cd-secs");

    function update() {
      const target = new Date(inviteData.weddingDateISO || "2027-02-10T08:00:00+05:30").getTime();
      const diff = Math.max(0, target - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      if (dEl) dEl.textContent = String(days).padStart(2, "0");
      if (hEl) hEl.textContent = String(hours).padStart(2, "0");
      if (mEl) mEl.textContent = String(mins).padStart(2, "0");
      if (sEl) sEl.textContent = String(secs).padStart(2, "0");
    }

    update();
    setInterval(update, 1000);
  }

  // ==========================================================================
  // CALENDAR (.ICS) EXPORT — UTC ISO SAFARI/iOS SAFE
  // ==========================================================================
  function toICSUTC(dateObj) {
    return dateObj.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  }

  function downloadICS(dayIdFilter = null) {
    const couple = getCoupleNames();
    const daysToExport = dayIdFilter
      ? inviteData.days.filter((d) => d.id === dayIdFilter)
      : inviteData.days;

    const events = [];
    const stamp = toICSUTC(new Date());

    daysToExport.forEach((day) => {
      day.events.forEach((ev, idx) => {
        const startObj = ev.startISO ? new Date(ev.startISO) : new Date(inviteData.weddingDateISO || "2027-02-10T09:00:00+05:30");
        const safeStart = Number.isNaN(startObj.getTime()) ? new Date("2027-02-10T09:00:00+05:30") : startObj;
        const endObj = new Date(safeStart.getTime() + (ev.durationMin || 120) * 60000);

        events.push(
          [
            "BEGIN:VEVENT",
            `UID:${day.id}-${idx}-${Date.now()}@parthdarshini.invite`,
            `DTSTAMP:${stamp}`,
            `DTSTART:${toICSUTC(safeStart)}`,
            `DTEND:${toICSUTC(endObj)}`,
            `SUMMARY:${escapeICS(`${couple}: ${ev.title}`)}`,
            `LOCATION:${escapeICS(day.fullVenue)}`,
            `DESCRIPTION:${escapeICS(ev.description || day.coverSummary)}`,
            "END:VEVENT"
          ].join("\r\n")
        );
      });
    });

    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Wedding Invitation//EN",
      "CALSCALE:GREGORIAN",
      ...events,
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${couple.replace(/\s+/g, "-").toLowerCase()}-wedding.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Calendar invite downloaded!");
  }

  // ==========================================================================
  // FLOATING LOTUS PETALS & GOLD SHIMMER CANVAS (CALM FADE AFTER 60S)
  // ==========================================================================
  let petalsBurst = [];

  function initPetalsCanvas() {
    const canvas = document.getElementById("petals-canvas");
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const startedAt = Date.now();

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    const petalColors = [
      "rgba(232, 148, 168, 0.52)",
      "rgba(244, 194, 206, 0.56)",
      "rgba(214, 170, 84, 0.42)",
      "rgba(255, 238, 212, 0.58)"
    ];

    const coverLimit = width < 600 ? 18 : 28;
    const detailsLimit = width < 600 ? 40 : 68;
    const particles = Array.from({ length: detailsLimit }, () => createPetal(true));

    function pickPetalX() {
      const onCover = document.body.classList.contains("cover-petals");
      if (!onCover && width >= 780 && Math.random() < 0.74) {
        const margin = Math.max(80, (width - 920) * 0.5 + 32);
        return Math.random() < 0.5
          ? Math.random() * margin
          : width - Math.random() * margin;
      }
      return Math.random() * width;
    }

    function createPetal(randomY = false) {
      const isSparkle = Math.random() < 0.22;
      return {
        isSparkle,
        x: pickPetalX(),
        y: randomY ? Math.random() * height : -24,
        size: isSparkle ? 1.8 + Math.random() * 2.1 : 6.4 + Math.random() * 7.2,
        speedY: isSparkle ? 0.28 + Math.random() * 0.45 : 0.46 + Math.random() * 0.85,
        speedX: -0.35 + Math.random() * 0.7,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.03,
        swayPhase: Math.random() * Math.PI * 2,
        tiltPhase: Math.random() * Math.PI * 2,
        color: isSparkle
          ? "rgba(212, 168, 72, 0.56)"
          : petalColors[Math.floor(Math.random() * petalColors.length)]
      };
    }

    function drawPetalShape(p, ambientScale) {
      if (p.isSparkle) {
        const pulse = (0.65 + 0.35 * Math.sin(p.swayPhase * 2)) * ambientScale;
        ctx.globalAlpha = pulse;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      const scaleY = 0.55 + 0.45 * Math.abs(Math.sin(p.tiltPhase));
      ctx.globalAlpha = ambientScale;
      ctx.scale(1, scaleY);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, -p.size);
      ctx.bezierCurveTo(p.size * 0.85, -p.size * 0.55, p.size * 0.75, p.size * 0.65, 0, p.size);
      ctx.bezierCurveTo(-p.size * 0.75, p.size * 0.65, -p.size * 0.85, -p.size * 0.55, 0, -p.size);
      ctx.fill();
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);

      const onCover = document.body.classList.contains("cover-petals");
      const activeAmbient = onCover ? particles.slice(0, coverLimit) : particles;
      const elapsed = Date.now() - startedAt;
      const ambientAlpha = onCover
        ? 0.78
        : elapsed < 90000
          ? 1
          : Math.max(0.78, 1 - (elapsed - 90000) / 15000);

      const all = [...activeAmbient, ...petalsBurst];
      for (let i = all.length - 1; i >= 0; i--) {
        const p = all[i];
        p.swayPhase += 0.022;
        p.tiltPhase += 0.032;
        p.x += p.speedX + Math.sin(p.swayPhase) * 0.42;
        p.y += p.speedY;
        p.rot += p.rotSpeed;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        drawPetalShape(p, p.isBurst ? 1 : ambientAlpha);
        ctx.restore();

        if (p.isBurst) {
          p.speedY += 0.035;
          p.speedX *= 0.99;
          p.life -= 1;
          if (p.life <= 0 || p.y > height + 30) {
            const idx = petalsBurst.indexOf(p);
            if (idx > -1) petalsBurst.splice(idx, 1);
          }
        } else if (p.y > height + 24) {
          Object.assign(p, createPetal(false));
        }
      }

      requestAnimationFrame(draw);
    }

    requestAnimationFrame(draw);
  }

  function triggerPetalBurst(amount = 42) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const colors = [
      "rgba(232, 148, 168, 0.88)",
      "rgba(246, 202, 214, 0.9)",
      "rgba(218, 178, 88, 0.85)",
      "rgba(255, 242, 216, 0.9)"
    ];
    for (let i = 0; i < amount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 5.2;
      petalsBurst.push({
        isBurst: true,
        isSparkle: i % 5 === 0,
        life: 110 + Math.random() * 70,
        x: width * 0.5,
        y: height * 0.48,
        size: i % 5 === 0 ? 2.6 + Math.random() * 2 : 7 + Math.random() * 8,
        speedX: Math.cos(angle) * speed,
        speedY: Math.sin(angle) * speed - 2.2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.09,
        swayPhase: Math.random() * Math.PI * 2,
        tiltPhase: Math.random() * Math.PI * 2,
        color: colors[i % colors.length]
      });
    }
  }

  // ==========================================================================
  // ROYAL CURTAIN REVEAL, ACCESSIBLE MODALS, RSVP & SHARE
  // ==========================================================================
  function openEnvelope() {
    const overlay = document.getElementById("envelope-overlay");
    if (!overlay || overlay.classList.contains("is-opening") || overlay.classList.contains("is-opened")) {
      return;
    }
    document.body.classList.remove("cover-petals");
    overlay.classList.add("is-opening");
    triggerPetalBurst(24);

    setTimeout(() => {
      overlay.classList.add("is-opened");
      document.body.classList.remove("envelope-locked");
    }, 700);
  }

  function openModal(id, triggerEl = null) {
    const modal = document.getElementById(id);
    if (!modal) return;
    lastModalTrigger = triggerEl || document.activeElement;
    modal.classList.add("is-open");
    document.body.classList.add("modal-open");
    const firstField = modal.querySelector("input:not([type='hidden']):not([tabindex='-1']), select, textarea, button");
    if (firstField) {
      setTimeout(() => firstField.focus(), 60);
    }
  }

  function closeModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.remove("is-open");
    document.body.classList.remove("modal-open");
    if (lastModalTrigger && typeof lastModalTrigger.focus === "function") {
      lastModalTrigger.focus();
      lastModalTrigger = null;
    }
  }

  function closeAllModals() {
    document.querySelectorAll(".modal-backdrop.is-open").forEach((m) => closeModal(m.id));
  }

  async function shareInvitation() {
    const couple = getCoupleNames();
    const whenText = inviteData.dateRangeShort || "Feb 10–11, 2027";
    const whereText = inviteData.locationSummary || "Gujarat, India";
    const shareData = {
      title: `${couple} | Wedding Invitation`,
      text: `${couple} invite you to celebrate their wedding on ${whenText} in ${whereText}!`,
      url: window.location.href
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // user cancelled or unsupported
      }
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("Invitation link copied to share!");
    } catch {
      showToast("Copy this page URL to share with family!");
    }
  }

  async function handleRSVPSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const honeypot = (document.getElementById("rsvp-honeypot")?.value || "").trim();
    if (honeypot) {
      closeModal("rsvp-modal");
      form.reset();
      return;
    }

    const name = document.getElementById("rsvp-name").value.trim().slice(0, 100);
    const guestsRaw = Number.parseInt(document.getElementById("rsvp-guests").value, 10);
    const guests = Number.isNaN(guestsRaw) ? 1 : Math.min(25, Math.max(1, guestsRaw));
    const contact = (document.getElementById("rsvp-contact")?.value || "").trim().slice(0, 100);
    const attending = document.getElementById("rsvp-attending").value;
    const dietary = (document.getElementById("rsvp-dietary")?.value || "").trim().slice(0, 140);
    const message = (document.getElementById("rsvp-message")?.value || "").trim().slice(0, 500);

    if (!name || !contact) {
      showToast("Please enter your name and contact info.");
      return;
    }

    const couple = getCoupleNames();
    const lines = [
      `*Wedding RSVP for ${couple}*`,
      `Name: ${name}`,
      `Guests: ${guests}`,
      `Contact: ${contact}`,
      `Attending: ${attending}`
    ];
    if (dietary) lines.push(`Dietary/Notes: ${dietary}`);
    if (message) lines.push(`Blessings: "${message}"`);

    const text = lines.join("\n");
    const waDigits = (inviteData.rsvp?.whatsappNumber || "").replace(/\D/g, "");
    const webhookUrl = (inviteData.rsvp?.webhookUrl || "").trim();
    const submitBtn = document.getElementById("submit-rsvp-btn");
    const originalBtnHtml = submitBtn ? submitBtn.innerHTML : "";

    let sent = !webhookUrl;
    if (webhookUrl) {
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = "<span>Sending RSVP...</span>";
      }
      const payload = {
        card_label: inviteData.rsvp?.cardLabel || couple,
        guest_name: name,
        guest_count: guests,
        contact,
        attending,
        dietary,
        message,
        bot_field: honeypot
      };
      const isAppsScript = webhookUrl.includes("script.google.com");
      try {
        const res = await fetch(webhookUrl, {
          method: "POST",
          ...(isAppsScript
            ? {
                mode: "no-cors",
                headers: { "Content-Type": "text/plain;charset=utf-8" }
              }
            : {
                headers: { "Content-Type": "application/json", Accept: "application/json" }
              }),
          body: JSON.stringify(payload)
        });
        sent = isAppsScript ? true : res.ok;
      } catch (err) {
        console.warn("Webhook RSVP error:", err);
        sent = false;
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;
        }
      }
    }

    if (!sent) {
      showToast("Couldn't send RSVP. Please check your connection and try again.");
      return;
    }

    closeModal("rsvp-modal");
    triggerPetalBurst();
    form.reset();

    if (waDigits) {
      const waUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(text)}`;
      window.open(waUrl, "_blank", "noopener");
      showToast("RSVP recorded & opening WhatsApp!");
    } else if (webhookUrl) {
      showToast("Thank you! Your RSVP & blessings have been received.");
    } else {
      navigator.clipboard?.writeText(text).catch(() => {});
      showToast("Thank you! Your RSVP & blessings have been sent.");
    }
  }

  // ==========================================================================
  // SCROLL REVEAL & BOTTOM NAV ACTIVE STATE
  // ==========================================================================
  function initScrollEffects() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          }
        });
      },
      { threshold: 0.12 }
    );

    document.querySelectorAll(".reveal-on-scroll").forEach((el) => observer.observe(el));

    const sections = ["sec-home", "sec-families", "sec-events", "sec-venues", "sec-rsvp"];
    const navLinks = document.querySelectorAll(".mobile-nav-link[data-nav]");
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle("is-active", link.getAttribute("data-nav") === id);
            });
          }
        });
      },
      { rootMargin: "-35% 0px -50% 0px" }
    );

    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) navObserver.observe(el);
    });
  }

  // ==========================================================================
  // INITIALIZE
  // ==========================================================================
  function init() {
    renderInvitation();
    startCountdown();
    initPetalsCanvas();
    initScrollEffects();

    const params = new URLSearchParams(window.location.search);
    if (params.get("open") === "1") {
      openEnvelope();
    }

    document.getElementById("open-envelope-btn")?.addEventListener("click", openEnvelope);
    document.getElementById("share-bottom-btn")?.addEventListener("click", shareInvitation);
    document.getElementById("save-all-ics-btn")?.addEventListener("click", () => downloadICS(null));

    document.getElementById("open-rsvp-btn")?.addEventListener("click", (e) => openModal("rsvp-modal", e.currentTarget));
    document.getElementById("nav-rsvp-btn")?.addEventListener("click", (e) => openModal("rsvp-modal", e.currentTarget));
    document.getElementById("rsvp-form")?.addEventListener("submit", handleRSVPSubmit);

    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.getAttribute("data-close-modal")));
    });

    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeModal(backdrop.id);
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAllModals();
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
