/* ==========================================================================
   Quit Notice — interactions
   - Mobile menu dialog
   - Pauseable pest ticker
   - Live "quit notice" builder with WhatsApp handoff and copy-to-clipboard
   - Form validation synced to :user-invalid for assistive tech
   ========================================================================== */

(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     Business details — replace these placeholders before launch.
     whatsappNumber must use international format with digits only.
     ------------------------------------------------------------------------ */
  const BUSINESS = {
    whatsappNumber: "2348000000000",
    phone: "+2348000000000",
  };

  const PESTS = {
    cockroach: {
      label: "Cockroaches",
      low: 25000,
      high: 45000,
      treatment: "Gel baiting, residual spray and a follow-up visit.",
    },
    rodents: {
      label: "Rats & mice",
      low: 30000,
      high: 55000,
      treatment: "Trapping, bait stations, an entry-point check and sealing advice.",
    },
    fumigation: {
      label: "Full fumigation",
      low: 45000,
      high: 90000,
      treatment: "Full interior and exterior fumigation, a safety brief and a follow-up visit.",
    },
    termites: {
      label: "Termites",
      low: 60000,
      high: 120000,
      treatment: "Colony inspection, soil and timber treatment, and damage advice.",
    },
    mosquitoes: {
      label: "Mosquitoes",
      low: 20000,
      high: 40000,
      treatment: "Larva control, resting-spot misting and a breeding-site check.",
    },
    bedbugs: {
      label: "Bedbugs",
      low: 35000,
      high: 65000,
      treatment: "Steam treatment, targeted residual spray, mattress care and a follow-up visit.",
    },
  };

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const naira = new Intl.NumberFormat("en-NG", { maximumFractionDigits: 0 });

  const formatNaira = (amount) => `₦${naira.format(amount)}`;
  const formatRange = (low, high) => `${formatNaira(low)} – ${formatNaira(high)}`;
  const buildWhatsAppUrl = (message) =>
    `https://wa.me/${BUSINESS.whatsappNumber}?text=${encodeURIComponent(message)}`;

  /* ------------------------------------------------------------------------
     Year and WhatsApp links
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const whatsappLinks = document.querySelectorAll("[data-whatsapp]");
  whatsappLinks.forEach((link) => {
    const message = link.dataset.waMessage || "Hello Quit Notice, I need help with pests.";
    link.href = buildWhatsAppUrl(message);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  });

  /* ------------------------------------------------------------------------
     Mobile menu (native modal dialog keeps focus and Escape handling)
     ------------------------------------------------------------------------ */
  const menuDialog = document.getElementById("mobile-menu");
  const menuOpenBtn = document.querySelector(".menu-btn");
  const menuCloseBtn = menuDialog ? menuDialog.querySelector("[data-menu-close]") : null;

  function openMenu() {
    if (!menuDialog || !menuOpenBtn || menuDialog.open) return;
    if (typeof menuDialog.showModal === "function") {
      menuDialog.showModal();
    } else {
      menuDialog.setAttribute("open", "");
    }
    document.documentElement.classList.add("menu-open");
    menuOpenBtn.setAttribute("aria-expanded", "true");
  }

  function closeMenu() {
    if (!menuDialog || !menuDialog.open) return;
    menuDialog.close();
  }

  if (menuDialog && menuOpenBtn) {
    menuOpenBtn.addEventListener("click", openMenu);
    menuCloseBtn.addEventListener("click", closeMenu);

    menuDialog.addEventListener("click", (event) => {
      if (event.target === menuDialog) closeMenu();
    });

    menuDialog.addEventListener("close", () => {
      document.documentElement.classList.remove("menu-open");
      menuOpenBtn.setAttribute("aria-expanded", "false");
    });

    menuDialog.querySelectorAll("[data-menu-link]").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });
  }

  /* ------------------------------------------------------------------------
     Ticker: pause/play control (animation only runs when motion is welcome)
     ------------------------------------------------------------------------ */
  const ticker = document.querySelector("[data-ticker]");
  const tickerToggle = ticker ? ticker.querySelector("[data-ticker-toggle]") : null;
  const tickerLabel = ticker ? ticker.querySelector("[data-ticker-label]") : null;
  const tickerIcon = ticker ? ticker.querySelector("[data-ticker-icon]") : null;

  if (ticker && tickerToggle) {
    tickerToggle.addEventListener("click", () => {
      const isPaused = ticker.dataset.paused === "true";
      if (isPaused) {
        delete ticker.dataset.paused;
        tickerLabel.textContent = "Pause";
        tickerToggle.setAttribute("aria-label", "Pause scrolling ticker");
        if (tickerIcon) tickerIcon.setAttribute("href", "#icon-pause");
      } else {
        ticker.dataset.paused = "true";
        tickerLabel.textContent = "Play";
        tickerToggle.setAttribute("aria-label", "Play scrolling ticker");
        if (tickerIcon) tickerIcon.setAttribute("href", "#icon-play");
      }
    });
  }

  /* ------------------------------------------------------------------------
     Notice builder
     ------------------------------------------------------------------------ */
  const form = document.getElementById("notice-form");
  if (!form) return;

  // Keep the no-JavaScript fallback destination in step with the config above.
  form.action = `https://wa.me/${BUSINESS.whatsappNumber}`;

  const deskSection = document.getElementById("eviction-desk");
  const deskTitle = document.getElementById("desk-title");
  const formStatus = document.getElementById("form-status");
  const copyBtn = document.getElementById("copy-notice");
  const copyLabel = document.getElementById("copy-label");
  const estimateOutput = document.getElementById("estimate-output");

  const preview = {
    pest: document.getElementById("preview-pest"),
    property: document.getElementById("preview-property"),
    area: document.getElementById("preview-area"),
    name: document.getElementById("preview-name"),
    treatment: document.getElementById("preview-treatment"),
    when: document.getElementById("preview-when"),
    price: document.getElementById("preview-price"),
    stamp: document.getElementById("preview-stamp"),
    stampWord: document.getElementById("preview-stamp-word"),
    status: document.getElementById("preview-status"),
  };

  const pestInputs = Array.from(form.querySelectorAll('input[name="pest"]'));
  const whenInputs = Array.from(form.querySelectorAll('input[name="when"]'));
  const propertySelect = document.getElementById("property");
  const areaSelect = document.getElementById("area");
  const nameInput = document.getElementById("name");

  function getCheckedValue(inputs, fallback) {
    return inputs.find((input) => input.checked)?.value ?? fallback;
  }

  function getArea() {
    const value = areaSelect.value;
    if (!value) {
      return { valid: false, phrase: "your area", chat: "Not provided" };
    }
    if (value === "Outside Lagos & Abuja") {
      return { valid: true, phrase: "an area outside Lagos & Abuja", chat: value };
    }
    return { valid: true, phrase: value, chat: value };
  }

  function getProperty() {
    const option = propertySelect.selectedOptions[0];
    return {
      label: option?.value ?? "Flat / apartment",
      phrase: option?.dataset.phrase ?? "a flat or apartment",
      multiplier: Number.parseFloat(option?.dataset.mult ?? "1") || 1,
    };
  }

  function getNoticeState() {
    const pestKey = getCheckedValue(pestInputs, "cockroach");
    const pest = PESTS[pestKey] || PESTS.cockroach;
    const property = getProperty();
    const area = getArea();
    const when = getCheckedValue(whenInputs, "Today if possible");
    const name = nameInput.value.trim().replace(/\s+/g, " ");
    const nameValid = name.length >= 2;

    const roundToThousand = (value) => Math.round(value / 1000) * 1000;
    const low = roundToThousand(pest.low * property.multiplier);
    const high = roundToThousand(pest.high * property.multiplier);

    return {
      pestKey,
      pest,
      property,
      area,
      when,
      name,
      nameValid,
      low,
      high,
      range: formatRange(low, high),
      ready: nameValid && area.valid,
    };
  }

  function setPlaceholder(el, text, isPlaceholder) {
    if (!el) return;
    el.textContent = text;
    el.classList.toggle("is-placeholder", isPlaceholder);
  }

  function updateNotice() {
    const state = getNoticeState();

    setPlaceholder(preview.pest, state.pest.label, false);
    setPlaceholder(preview.property, state.property.phrase, false);
    setPlaceholder(preview.area, state.area.phrase, !state.area.valid);
    setPlaceholder(preview.name, state.nameValid ? state.name : "Your name here", !state.nameValid);
    setPlaceholder(preview.treatment, state.pest.treatment, false);
    setPlaceholder(preview.when, state.when, false);

    if (preview.price) preview.price.textContent = state.range;
    if (estimateOutput) estimateOutput.textContent = state.range;

    if (preview.stamp) {
      preview.stamp.classList.toggle("stamp--draft", !state.ready);
      preview.stamp.classList.toggle("stamp--ready", state.ready);
    }
    if (preview.stampWord) preview.stampWord.textContent = state.ready ? "READY" : "DRAFT";
    if (preview.status) preview.status.textContent = state.ready ? "Ready" : "Draft";

    return state;
  }

  function buildNoticeMessage() {
    const state = getNoticeState();
    return [
      "QUIT NOTICE — Pest eviction request",
      "",
      `Name: ${state.name || "Not provided"}`,
      `Pest: ${state.pest.label}`,
      `Property: ${state.property.label}`,
      `Area: ${state.area.chat}`,
      `Preferred visit: ${state.when}`,
      `Indicative range: ${state.range}`,
      `Treatment: ${state.pest.treatment}`,
      "",
      "Please confirm the final price and visit time.",
      "Sent from the Quit Notice website.",
    ].join("\n");
  }

  function setStatus(message) {
    if (formStatus) formStatus.textContent = message;
  }

  /* Prefill from service cards, business button and footer links */
  document.querySelectorAll("[data-add-service]").forEach((button) => {
    button.addEventListener("click", () => {
      const service = button.dataset.addService;
      const targetInput = pestInputs.find((input) => input.value === service);
      if (targetInput) targetInput.checked = true;

      if (button.dataset.property) {
        const matchingOption = Array.from(propertySelect.options).find(
          (option) => option.value === button.dataset.property
        );
        if (matchingOption) propertySelect.value = matchingOption.value;
      }

      const state = updateNotice();
      const isCommercial = Boolean(button.dataset.property);
      setStatus(
        isCommercial
          ? `${state.pest.label} selected for ${state.property.label.toLowerCase()}. Add your area and first name to finish the notice.`
          : `${state.pest.label} added to your notice. Add your area and first name to finish it.`
      );

      if (deskSection) {
        deskSection.scrollIntoView({
          behavior: prefersReducedMotion.matches ? "auto" : "smooth",
          block: "start",
        });
        if (deskTitle) deskTitle.focus({ preventScroll: true });
      }
    });
  });

  /* Copy-to-clipboard with a fallback for older browsers */
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) {
        /* Fall through to the legacy path below. */
      }
    }

    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.top = "0";
    helper.style.left = "-9999px";
    document.body.appendChild(helper);
    helper.select();

    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }
    helper.remove();
    return copied;
  }

  /* Validation: custom messages + :user-invalid bridge for assistive tech */

  const announcer = document.createElement("div");
  announcer.className = "sr-only";
  announcer.setAttribute("aria-live", "polite");
  document.body.appendChild(announcer);

  let announceTimer;
  let validationAttempted = false;
  const flaggedFields = new WeakSet();
  const announcedFields = new WeakSet();
  let announcedField = null;

  const labelText = (el) => {
    const label = el.labels?.[0];
    return label ? label.textContent.replace(/\s+/g, " ").trim() : "";
  };

  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute("aria-describedby") || "")
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
    else el.removeAttribute("aria-describedby");
  };

  const announceError = (el) => {
    const error = el.dataset.error ? document.getElementById(el.dataset.error) : null;
    if (!error) return;
    clearTimeout(announceTimer);
    announcer.textContent = "";
    announcedField = el;
    announceTimer = window.setTimeout(() => {
      announcer.textContent = `${labelText(el)}: ${error.textContent.replace(/\s+/g, " ").trim()}`;
    }, 500);
  };

  const syncAria = (el, announce = false) => {
    if (!el || !el.matches?.("input, select, textarea")) return;
    // After a submit or copy attempt, keep every invalid control marked until
    // it is fixed. Before that, rely on the browser's :user-invalid timing.
    const invalid = validationAttempted ? !el.validity.valid : el.matches(":user-invalid");
    el.setAttribute("aria-invalid", invalid ? "true" : "false");

    if (invalid) {
      if (announce && !announcedFields.has(el)) {
        announceError(el);
        announcedFields.add(el);
      }
      linkError(el, true);
      flaggedFields.add(el);
    } else {
      linkError(el, false);
      flaggedFields.delete(el);
      announcedFields.delete(el);
      if (announcedField === el) {
        clearTimeout(announceTimer);
        announcer.textContent = "";
      }
    }
  };

  const controls = Array.from(form.querySelectorAll("input, select, textarea"));
  controls.forEach((el) => {
    el.setAttribute("aria-invalid", "false");
    syncAria(el);
  });

  form.addEventListener("focusout", (event) => {
    const el = event.target;
    if (el instanceof HTMLElement) syncAria(el, true);
  });

  form.addEventListener("input", (event) => {
    const el = event.target;
    if (!(el instanceof HTMLElement)) return;
    if (el.hasAttribute("aria-invalid")) syncAria(el);
    updateNotice();
  });

  form.addEventListener("change", (event) => {
    const el = event.target;
    if (!(el instanceof HTMLElement)) return;
    syncAria(el, true);
    updateNotice();
  });

  form.addEventListener("invalid", (event) => {
    const el = event.target;
    if (!(el instanceof HTMLElement)) return;
    validationAttempted = true;
    announcedFields.add(el);
    syncAria(el);
  }, true);

  areaSelect.addEventListener("invalid", () => {
    areaSelect.setCustomValidity(
      areaSelect.value ? "Choose an area from the list." : "Choose the area where you need service."
    );
  });
  areaSelect.addEventListener("change", () => {
    areaSelect.setCustomValidity("");
    syncAria(areaSelect);
  });

  nameInput.addEventListener("invalid", () => {
    nameInput.setCustomValidity(
      nameInput.value.trim().length === 0
        ? "Enter your first name."
        : "Enter your first name using at least 2 letters."
    );
  });
  nameInput.addEventListener("input", () => {
    nameInput.setCustomValidity("");
  });

  function validateName() {
    const trimmed = nameInput.value.trim();
    if (trimmed.length < 2) {
      nameInput.setCustomValidity("Enter your first name using at least 2 letters.");
      return false;
    }
    nameInput.setCustomValidity("");
    return true;
  }

  // Validate on demand for both submit and copy, mark every invalid control
  // and let the browser surface its message and move focus to the first one.
  function validateForm() {
    const nameOk = validateName();
    const fieldsOk = form.checkValidity();
    controls.forEach((el) => syncAria(el));

    if (!nameOk || !fieldsOk) {
      validationAttempted = true;
      controls.forEach((el) => syncAria(el));
      form.reportValidity();
      return false;
    }

    return true;
  }

  /* Submit: open WhatsApp with a ready-to-send notice */
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!validateForm()) return;

    const state = getNoticeState();
    if (!state.ready) {
      updateNotice();
      return;
    }

    const url = buildWhatsAppUrl(buildNoticeMessage());
    setStatus("Opening WhatsApp with your notice ready to send.");

    const newWindow = window.open(url, "_blank");
    if (newWindow) {
      newWindow.opener = null;
    } else {
      window.location.href = url;
    }
  });

  /* Copy: same notice text, ready for email or any chat app */
  let copyResetTimer;
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      if (!validateForm()) return;

      const copied = await copyText(buildNoticeMessage());
      if (copied) {
        if (copyLabel) copyLabel.textContent = "Copied!";
        setStatus("Notice copied. Paste it into WhatsApp, email or any chat.");
      } else {
        setStatus("Could not copy automatically. Select the notice text and copy it instead.");
      }

      window.clearTimeout(copyResetTimer);
      copyResetTimer = window.setTimeout(() => {
        if (copyLabel) copyLabel.textContent = "Copy notice";
      }, 2400);
    });
  }

  /* Initial paint */
  updateNotice();
})();
