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
  let toastTimer = null;
  const preview = location.hostname !== "our-big-day.github.io";


  // ==========================================================================
  // BURNISHED GOLD FOIL LINE-ART RITUAL ICONS
  // ==========================================================================
  const EVENT_ICONS = {
    ganesha: `<img src="assets/ganesha-crest.png" width="56" height="56" loading="lazy" alt="" class="ritual-icon-img" />`,
    kalash: `<img src="assets/icon-kalash.png" width="56" height="56" loading="lazy" alt="" class="ritual-icon-img" />`,
    haldi: `<img src="assets/icon-haldi.png" width="56" height="56" loading="lazy" alt="" class="ritual-icon-img" />`,
    garba: `<img src="assets/icon-garba.png" width="56" height="56" loading="lazy" alt="" class="ritual-icon-img" />`,
    mandap: `<img src="assets/icon-mandap.png" width="56" height="56" loading="lazy" alt="" class="ritual-icon-img" />`,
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

    renderFamilies();
    renderVenues();
    setupInvitation();
    setupRSVP();
  }

  const days = inviteData.days;
  const wedding = days.find(day => day.events.some(event => event.icon === "mandap"));
  const byId = id => document.getElementById(id);
  const venueFor = day => inviteData.venues.find(venue => venue.id === day.venueId);
  const icon = id => `<svg class="icon" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const occasion = day => day.events.length === 1
    ? day.events[0].title
    : day.events.slice(0, -1).map(event => event.title).join(", ") + " & " + day.events.at(-1).title;
  // Use the calendar date in India, even when the guest is in a different time zone.
  const dayNumber = day => Number(day.events[0].startISO.slice(8, 10));
  const dayText = day => `${day.dayOfWeek}, ${dayNumber(day)} February`;

  function setupInvitation() {
    const ceremony = wedding.events.find(event => event.icon === "mandap");
    document.querySelector(".intro .venue").textContent = wedding.shortVenue;
    document.querySelector(".intro .time").textContent = ceremony.time + " · Gujarat, India";
    byId("directions").href = venueFor(wedding).googleMapsUrl;
    byId("save-wedding").addEventListener("click", () => downloadICS(wedding.id));
    byId("save-all-ics-btn").addEventListener("click", () => downloadICS());
    const program = byId("program");
    const tabs = byId("day-tabs");
    const all = byId("show-all");
    let selected = days[0];
    let showAll = false;
    tabs.innerHTML = days.map(day => `
      <button data-day-tab="${day.id}" aria-controls="program" aria-label="${dayText(day)}, ${escapeHtml(occasion(day))}">
        ${day.dayOfWeek.slice(0,3)}<span>${dayNumber(day)}</span>
      </button>`).join("");

    function dayView(day) {
      const venue = venueFor(day);
      const events = day.events.map(event => `
        <details class="ritual">
          <summary>
            ${EVENT_ICONS[event.icon]}
            <span class="description">
              <span class="kicker">${escapeHtml(event.time)}</span>
              <strong>${escapeHtml(event.title)}</strong>
              <em>Attire · ${escapeHtml(event.attire)}</em>
            </span>
          </summary>
          <p>${escapeHtml(event.description)}</p>
        </details>`).join("");
      const action = day.events.length === 1 ? "Add to calendar" : `Add all ${day.events.length} events to calendar`;
      return `<div class="day-view" id="day-card-${day.id}">
        <h3 class="date">${dayText(day)}</h3>
        <a class="map" href="${escapeHtml(venue.googleMapsUrl)}" target="_blank" rel="noopener">
          ${icon("pin")} ${escapeHtml(venue.name)} ${icon("out")}
        </a>
        <div class="schedule">${events}</div>
        <button class="gold" data-ics-day="${day.id}" aria-label="Add ${dayText(day)} to calendar">${icon("cal")} ${action}</button>
      </div>`;
    }

    function render() {
      for (const button of tabs.children) {
        button.setAttribute("aria-pressed", String(!showAll && selected.id === button.dataset.dayTab));
      }
      program.innerHTML = (showAll ? days : [selected]).map(dayView).join("");
      all.textContent = showAll ? "Show one day" : "View both days";
      all.setAttribute("aria-expanded", String(showAll));
    }
    tabs.addEventListener("click", e => {
      const target = e.target.closest("[data-day-tab]");
      if (!target) return;
      selected = days.find(day => day.id === target.dataset.dayTab);
      showAll = false;
      render();
    });
    program.addEventListener("click", e => {
      const button = e.target.closest("[data-ics-day]");
      if (button) downloadICS(button.dataset.icsDay);
    });
    all.addEventListener("click", () => {
      showAll = !showAll;
      render();
      byId("sec-events").scrollIntoView();
    });
    render();
  }

  function renderFamilies() {
    const container = document.getElementById("families-grid");
    if (!container) return;

    const cards = [
      { badge: "The Groom", person: inviteData.groom },
      { badge: "The Bride", person: inviteData.bride }
    ];

    function grandparents(text) {
      const [first, second] = text.split(" & ");
      return second ? `${escapeHtml(first)} <span>&amp; ${escapeHtml(second)}</span>` : escapeHtml(text);
    }

    const formatParents = (raw) => {
      const parts = String(raw || "").split(/\s*&\s*/);
      if (parts.length === 2) {
        return `<span class="family-parent-line">${escapeHtml(parts[0])}</span> <span class="family-amp">&amp;</span> <span class="family-parent-line">${escapeHtml(parts[1])}</span>`;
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
            ? `<p class="family-card__grandparents">${grandparents(person.grandparents)}</p>`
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
      const target = new Date(inviteData.weddingDateISO).getTime();
      const diff = Math.max(0, target - Date.now());
      if (!diff) {
        document.querySelector(".countdown-box").hidden = true;
        clearInterval(timer);
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      if (dEl) dEl.textContent = String(days).padStart(2, "0");
      if (hEl) hEl.textContent = String(hours).padStart(2, "0");
      if (mEl) mEl.textContent = String(mins).padStart(2, "0");
      if (sEl) sEl.textContent = String(secs).padStart(2, "0");
    }

    const timer = setInterval(update, 1000);
    update();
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
            `UID:${day.id}-${idx}-${toICSUTC(safeStart)}@parthdarshini.invite`,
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
  // FLOATING LOTUS PETALS & GOLD SHIMMER
  // ==========================================================================
  let petalsBurst = [];

  function initPetalsCanvas() {
    const canvas = document.getElementById("petals-canvas");
    const falling = document.getElementById("falling-petals");
    if (!canvas || !falling) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const burstCtx = canvas.getContext("2d");
    const fallingCtx = falling.getContext("2d");
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      for (const ctx of [burstCtx, fallingCtx]) {
        ctx.canvas.width = width * dpr;
        ctx.canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }

    resize();
    window.addEventListener("resize", resize);

    const petalColors = [
      "rgba(232, 148, 168, 0.52)",
      "rgba(244, 194, 206, 0.56)",
      "rgba(192, 104, 125, 0.5)",
      "rgba(255, 238, 212, 0.58)"
    ];

    const coverLimit = width < 600 ? 10 : 23;

    const particles = Array.from({ length: coverLimit }, () => createPetal(true));

    function pickPetalX() {
      const margin = width * (width < 600 ? 0.16 : 0.32);
      return Math.random() < 0.5 ? Math.random() * margin : width - Math.random() * margin;
    }

    function createPetal(randomY = false) {
      const isSparkle = Math.random() < 0.22;
      return {
        isSparkle,
        x: pickPetalX(),
        y: randomY ? Math.random() * height : -24,
        size: isSparkle ? 1.8 + Math.random() * 2.1 : 6.4 + Math.random() * 7.2,
        speedY: isSparkle ? 0.28 + Math.random() * 0.45 : 0.36 + Math.random() * 0.52,
        speedX: 0,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.03,
        swayPhase: Math.random() * Math.PI * 2,
        tiltPhase: Math.random() * Math.PI * 2,
        color: isSparkle
          ? "rgba(212, 168, 72, 0.56)"
          : petalColors[Math.floor(Math.random() * petalColors.length)]
      };
    }

    function drawPetalShape(ctx, p, ambientScale) {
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

    // Let petals drift while the cover is closed. Fade them out after opening.
    let driftUntil = Infinity;
    document.getElementById("open-envelope-btn").addEventListener("click", () => {
      driftUntil = performance.now() + 30000;
    }, {once:true});
    let previous = 0;
    function draw(now) {
      if (now - previous < 15) {
        requestAnimationFrame(draw);
        return;
      }
      previous = now;
      fallingCtx.clearRect(0, 0, width, height);
      if (petalsBurst.length) burstCtx.clearRect(0, 0, width, height);

      const ambientAlpha = 0.82 * Math.max(0, Math.min(1, (driftUntil - now) / 3500));
      const all = ambientAlpha ? [...particles, ...petalsBurst] : [...petalsBurst];
      for (let i = all.length - 1; i >= 0; i--) {
        const p = all[i];
        p.swayPhase += 0.022;
        p.tiltPhase += 0.032;
        p.x += p.speedX + Math.sin(p.swayPhase) * 0.42;
        p.y += p.speedY;
        p.rot += p.rotSpeed;

        const ctx = p.isBurst ? burstCtx : fallingCtx;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        drawPetalShape(ctx, p, p.isBurst ? Math.min(1, p.life / 32) : ambientAlpha);
        ctx.restore();

        if (p.isBurst) {
          p.speedY += 0.035;
          p.speedX *= 0.99;
          p.life -= 1;
          if (p.life <= 0 || p.y > height + 30) {
            const idx = petalsBurst.indexOf(p);
            if (idx > -1) petalsBurst.splice(idx, 1);
            if (!petalsBurst.length) burstCtx.clearRect(0, 0, width, height);
          }
        } else if (p.y > height + 24) {
          Object.assign(p, createPetal(false));
        }
      }

      if (ambientAlpha || petalsBurst.length) {
        requestAnimationFrame(draw);
      } else {
        canvas.addEventListener("burst", () => requestAnimationFrame(draw), { once: true });
      }
    }

    requestAnimationFrame(draw);
  }

  function triggerPetalBurst(amount = 42) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.getElementById("petals-canvas").dispatchEvent(new Event("burst"));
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
  async function openEnvelope() {
    const overlay = document.getElementById("envelope-overlay");
    const sheets = document.querySelectorAll("main, .mobile-bottom-nav");
    for (const sheet of sheets) sheet.hidden = false;
    window.scrollTo({top: 0, behavior: "instant"});
    initScrollEffects();
    const curtains = overlay.querySelectorAll(".envelope-curtain");
    // Start the burst as the panels part, after the cover card fades.
    curtains[0].addEventListener("transitionstart", () => triggerPetalBurst(27), {once:true});
    overlay.classList.add("is-opening");
    // Only wait for the two panels. Other ornaments can keep moving.
    const movements = [...curtains].flatMap(panel => panel.getAnimations());
    await Promise.allSettled(movements.map(animation => animation.finished));
    overlay.hidden = true;
    document.body.classList.remove("envelope-locked");
    for (const sheet of sheets) sheet.inert = false;
    byId("names").focus({ preventScroll: true });
    startCountdown();
  }

  async function shareInvitation() {
    const couple = getCoupleNames();
    const whenText = inviteData.dateRangeShort;
    const whereText = inviteData.locationSummary || "Gujarat, India";
    const shareData = {
      title: `${couple} | Wedding Invitation`,
      text: `${couple} invite you to celebrate their wedding on ${whenText} in ${whereText}!`,
      url: preview ? document.querySelector('meta[property="og:url"]').content : location.href.split("#")[0]
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(shareData.url);
      showToast("Invitation link copied to share!");
    } catch {
      window.prompt("Copy invitation link", shareData.url);
    }
  }

  // Keep the existing text field for the guest list, joining selected dates in calendar order.
  const selectedDays = () => [...byId("day-options").querySelectorAll(":checked")].map(box => days[Number(box.value)]);
  let afar = false;

  function attendance() {
    const options = inviteData.rsvp.options;
    if (afar) return options[options.length - 1];
    const selected = selectedDays();
    return selected.length === days.length
      ? options[0]
      : selected.map(day => options[days.indexOf(day) + 1]).join(" | ");
  }

  function showStep(step) {
    byId("choose-days").hidden = step !== 1;
    byId("rsvp-form").hidden = step !== 2;
    byId("receipt").hidden = step !== 3;
    byId("step").textContent = step === 3 ? (preview ? "Local preview" : "With love") : `Step ${step} of 2`;
    const heading = byId(["", "attending-title", "details-heading", "receipt-title"][step]);
    heading.focus({preventScroll:true});
    byId("sec-rsvp").scrollIntoView({block:"start"});
  }

  function setupRSVP() {
    const options = byId("day-options");
    const next = byId("continue");
    options.innerHTML = days.map((day,index) => `
      <label class="option">
        <input type="checkbox" value="${index}" name="day">
        <span class="day"><b>${dayNumber(day)}</b>Feb</span>
        <span><strong>${escapeHtml(occasion(day))}</strong><small>${escapeHtml(venueFor(day).name)}</small></span>
        <span class="tick">${icon("check")}</span>
      </label>`).join("");

    function updateDates() {
      const count = selectedDays().length;
      next.disabled = !count;
      next.querySelector("span").textContent = count
        ? `Continue with ${count} day${count === 1 ? "" : "s"}`
        : "Choose a date to continue";
    }
    function details(remote) {
      afar = remote;
      for (const id of ["guest-field","dietary-field"]) {
        byId(id).hidden = remote;
        byId(id).querySelector("input").disabled = remote;
      }
      byId("selection").textContent = remote ? "Sending blessings from afar"
        : selectedDays().map(day => `Feb ${dayNumber(day)}`).join(" · ");
      byId("edit-days").textContent = remote ? "Choose dates instead" : "Change dates";
      byId("form-error").textContent = "";
      byId("submit-rsvp-btn").textContent = preview ? "Test RSVP" : (remote ? "Send blessings" : "Send RSVP & blessings");
      showStep(2);
    }
    options.addEventListener("change",updateDates);
    next.addEventListener("click", () => details(false));
    byId("afar").addEventListener("click", () => details(true));
    byId("edit-days").addEventListener("click", () => showStep(1));
    byId("again").addEventListener("click", () => {
      for (const box of options.querySelectorAll("input")) box.checked = false;
      updateDates();
      showStep(1);
    });
    byId("rsvp-form").addEventListener("submit", handleRSVPSubmit);
    byId("preview-note").hidden = !preview;
    updateDates();
  }

  async function handleRSVPSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const fields = new FormData(form);
    if (fields.get("bot_field")) return;
    const payload = {
      card_label: inviteData.rsvp.cardLabel,
      guest_name: fields.get("guest_name").trim(),
      guest_count: afar ? 0 : Number(fields.get("guest_count")),
      contact: fields.get("contact").trim(),
      attending: attendance(),
      dietary: fields.get("dietary")?.trim() || "",
      message: fields.get("message").trim(),
      bot_field: ""
    };
    const error = byId("form-error");
    if (!payload.guest_name || !payload.contact) {
      error.textContent = "Please enter your name and contact information.";
      return;
    }
    if (!payload.attending) return showStep(1);
    error.textContent = "";
    const submit = byId("submit-rsvp-btn");
    if (!preview) {
      const webhook = inviteData.rsvp.webhookUrl;
      const oldLabel = submit.textContent;
      submit.disabled = byId("edit-days").disabled = true;
      submit.textContent = "Sending…";
      try {
        if (!webhook) throw new Error("Missing RSVP address");
        const appsScript = new URL(webhook).hostname === "script.google.com";
        const response = await fetch(webhook, {
          method:"POST",
          mode:appsScript ? "no-cors" : "cors",
          headers:{"Content-Type":appsScript ? "text/plain;charset=utf-8" : "application/json"},
          body:JSON.stringify(payload)
        });
        if (!appsScript && !response.ok) throw new Error("RSVP failed");
      } catch {
        error.textContent = "Couldn’t send your RSVP. Please check your connection and try again.";
        return;
      } finally {
        submit.disabled = byId("edit-days").disabled = false;
        submit.textContent = oldLabel;
      }
    }
    byId("receipt-title").textContent = preview ? "Preview complete. No RSVP was sent." : "Thank you for your blessings!";
    byId("receipt-info").textContent = afar ? payload.attending
      : `${payload.guest_count} guest${payload.guest_count === 1 ? "" : "s"} · ${byId("selection").textContent}`;
    byId("again").textContent = preview ? "Try another RSVP" : "Another household’s RSVP";
    form.reset();
    showStep(3);
    triggerPetalBurst(26);
  }


  function initScrollEffects() {
    const links = [...document.querySelectorAll("[data-nav]")];
    const pages = links.map(link => byId(link.dataset.nav));
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("arrived");
        reveal.unobserve(entry.target);
      }
    });
    pages.forEach(page => reveal.observe(page));

    let current = -1;
    function markSection() {
      // A short receipt can sit below the usual threshold on tall screens.
      const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      const index = atEnd ? pages.length - 1 : pages.reduce((active, page, i) =>
        page.getBoundingClientRect().top <= innerHeight * .35 ? i : active, 0);
      if (index === current) return;
      current = index;
      links.forEach((link, i) => {
        link.classList.toggle("is-active", i === index);
        if (index === i) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }
    markSection();
    window.addEventListener("scroll", markSection, {passive:true});
    window.addEventListener("resize", markSection);
  }

  function init() {
    renderInvitation();
    initPetalsCanvas();
    const opener = byId("open-envelope-btn");
    opener.addEventListener("click", openEnvelope, {once:true});
    if (location.hash) window.addEventListener("pageshow", () => opener.focus({preventScroll:true}), {once:true});
    byId("share-bottom-btn").addEventListener("click", shareInvitation);
    if (preview) byId("share-bottom-btn").querySelector("span").textContent = "Share live invitation";
  }
  document.addEventListener("DOMContentLoaded", init);
})();
