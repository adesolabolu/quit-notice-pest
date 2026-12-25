/* ==========================================================================
   GreenShield Pest Control Template — interactions
   - Mobile menu dialog
   - Pauseable service ticker
   - Filterable "Our Work" photo gallery + accessible lightbox modal
   - Live quote estimator with WhatsApp handoff and copy-to-clipboard
   - Form validation synced to :user-invalid for assistive tech
   ========================================================================== */

(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     Business details — swap these values for your pest control business.
     whatsappNumber must use international format with digits only.
     ------------------------------------------------------------------------ */
  const BUSINESS = {
    name: "GreenShield Pest Control",
    whatsappNumber: "2348000000000",
    phone: "+2348000000000",
  };

  const PESTS = {
    cockroach: {
      label: "Cockroaches",
      low: 25000,
      high: 45000,
      treatment: "Gel baiting, residual spray and entry-point check.",
    },
    rodents: {
      label: "Rats & mice",
      low: 30000,
      high: 55000,
      treatment: "Trapping, tamper-resistant bait stations, entry-point check and sealing advice.",
    },
    fumigation: {
      label: "Full fumigation",
      low: 45000,
      high: 90000,
      treatment: "Full interior and exterior fumigation with low-odour products and a safety brief.",
    },
    termites: {
      label: "Termites",
      low: 60000,
      high: 120000,
      treatment: "Colony inspection, soil and timber barrier treatment, and prevention plan.",
    },
    mosquitoes: {
      label: "Mosquitoes",
      low: 20000,
      high: 40000,
      treatment: "Larva control, perimeter foliage misting and breeding-site check.",
    },
    bedbugs: {
      label: "Bedbugs",
      low: 35000,
      high: 65000,
      treatment: "High-temperature dry steam, targeted residual barrier and mattress care.",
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
    const message = link.dataset.waMessage || `Hello ${BUSINESS.name}, I need help with pest control.`;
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
    if (menuCloseBtn) menuCloseBtn.addEventListener("click", closeMenu);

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
     Ticker: pause/play control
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
        if (tickerLabel) tickerLabel.textContent = "Pause";
        tickerToggle.setAttribute("aria-label", "Pause scrolling ticker");
        if (tickerIcon) tickerIcon.setAttribute("href", "#icon-pause");
      } else {
        ticker.dataset.paused = "true";
        if (tickerLabel) tickerLabel.textContent = "Play";
        tickerToggle.setAttribute("aria-label", "Play scrolling ticker");
        if (tickerIcon) tickerIcon.setAttribute("href", "#icon-play");
      }
    });
  }

  /* ------------------------------------------------------------------------
     Quote estimator & booking summary
     ------------------------------------------------------------------------ */
  const form = document.getElementById("quote-form");
  const quoteSection = document.getElementById("quote");
  const quoteTitle = document.getElementById("quote-title");
  const formStatus = document.getElementById("form-status");
  const copyBtn = document.getElementById("copy-quote");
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
    status: document.getElementById("preview-status"),
    state: document.getElementById("summary-state"),
  };

  let selectServiceForQuote = () => {};

  if (form) {
    form.action = `https://wa.me/${BUSINESS.whatsappNumber}`;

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
        return { valid: false, label: "Choose your area", chat: "Not provided" };
      }
      return { valid: true, label: value, chat: value };
    }

    function getProperty() {
      const option = propertySelect.selectedOptions[0];
      return {
        label: option?.value ?? "Flat / apartment",
        multiplier: Number.parseFloat(option?.dataset.mult ?? "1") || 1,
      };
    }

    function getQuoteState() {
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

    function updateQuote() {
      const state = getQuoteState();

      setPlaceholder(preview.pest, state.pest.label, false);
      setPlaceholder(preview.property, state.property.label, false);
      setPlaceholder(preview.area, state.area.label, !state.area.valid);
      setPlaceholder(preview.name, state.nameValid ? state.name : "Your name here", !state.nameValid);
      setPlaceholder(preview.treatment, state.pest.treatment, false);
      setPlaceholder(preview.when, state.when, false);

      if (preview.price) preview.price.textContent = state.range;
      if (estimateOutput) estimateOutput.textContent = state.range;

      if (preview.state) {
        preview.state.textContent = state.ready ? "Ready" : "Draft";
        preview.state.classList.toggle("is-ready", state.ready);
      }
      if (preview.status) {
        preview.status.textContent = state.ready ? "Ready to send" : "Fill location & name";
      }

      return state;
    }

    function buildQuoteMessage() {
      const state = getQuoteState();
      return [
        `${BUSINESS.name} — Quote Request`,
        "",
        `Name: ${state.name || "Not provided"}`,
        `Service: ${state.pest.label}`,
        `Property: ${state.property.label}`,
        `Location: ${state.area.chat}`,
        `Preferred visit: ${state.when}`,
        `Estimated range: ${state.range}`,
        `Scope: ${state.pest.treatment}`,
        "",
        "Please confirm final pricing and available visit slots.",
      ].join("\n");
    }

    function setStatus(message, linkUrl, linkLabel) {
      if (!formStatus) return;
      formStatus.textContent = "";
      formStatus.append(document.createTextNode(message));
      if (linkUrl && linkLabel) {
        formStatus.append(document.createTextNode(" "));
        const anchor = document.createElement("a");
        anchor.href = linkUrl;
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
        anchor.textContent = linkLabel;
        formStatus.append(anchor);
      }
    }

    selectServiceForQuote = (service, property) => {
      const targetInput = pestInputs.find((input) => input.value === service);
      if (targetInput) targetInput.checked = true;

      if (property) {
        const matchingOption = Array.from(propertySelect.options).find(
          (option) => option.value === property
        );
        if (matchingOption) propertySelect.value = matchingOption.value;
      }

      const state = updateQuote();
      setStatus(
        property
          ? `${state.pest.label} selected for ${state.property.label.toLowerCase()}. Choose your location and name to finish.`
          : `${state.pest.label} selected. Choose your location and name to get your quote.`
      );

      if (quoteSection) {
        quoteSection.scrollIntoView({
          behavior: prefersReducedMotion.matches ? "auto" : "smooth",
          block: "start",
        });
        if (quoteTitle) quoteTitle.focus({ preventScroll: true });
      }
    };

    /* Prefill from service cards, commercial button and footer links */
    document.querySelectorAll("[data-add-service]").forEach((button) => {
      button.addEventListener("click", () => {
        selectServiceForQuote(button.dataset.addService, button.dataset.property || "");
      });
    });

    /* Copy-to-clipboard with fallback */
    async function copyText(text) {
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(text);
          return true;
        } catch (error) {
          /* Fall through to legacy path */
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

    /* Validation synced to ARIA & :user-invalid */
    const announcer = document.createElement("div");
    announcer.className = "sr-only";
    announcer.setAttribute("aria-live", "polite");
    document.body.appendChild(announcer);

    let announceTimer;
    let validationAttempted = false;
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
      const invalid = validationAttempted ? !el.validity.valid : el.matches(":user-invalid");
      el.setAttribute("aria-invalid", invalid ? "true" : "false");

      if (invalid) {
        if (announce && !announcedFields.has(el)) {
          announceError(el);
          announcedFields.add(el);
        }
        linkError(el, true);
      } else {
        linkError(el, false);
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
      updateQuote();
    });

    form.addEventListener("change", (event) => {
      const el = event.target;
      if (!(el instanceof HTMLElement)) return;
      syncAria(el, true);
      updateQuote();
    });

    form.addEventListener(
      "invalid",
      (event) => {
        const el = event.target;
        if (!(el instanceof HTMLElement)) return;
        validationAttempted = true;
        announcedFields.add(el);
        syncAria(el);
      },
      true
    );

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
          ? "Enter your name."
          : "Enter your name using at least 2 letters."
      );
    });
    nameInput.addEventListener("input", () => {
      nameInput.setCustomValidity("");
    });

    function validateName() {
      const trimmed = nameInput.value.trim();
      if (trimmed.length < 2) {
        nameInput.setCustomValidity("Enter your name using at least 2 letters.");
        return false;
      }
      nameInput.setCustomValidity("");
      return true;
    }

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

    /* Submit: trigger safe anchor handoff to WhatsApp + inline link fallback */
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!validateForm()) return;

      const state = getQuoteState();
      if (!state.ready) {
        updateQuote();
        return;
      }

      const url = buildWhatsAppUrl(buildQuoteMessage());
      setStatus("Your quote is ready to send.", url, "Open WhatsApp →");

      const link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.click();
    });

    /* Copy summary to clipboard */
    let copyResetTimer;
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        if (!validateForm()) return;

        const copied = await copyText(buildQuoteMessage());
        if (copied) {
          if (copyLabel) copyLabel.textContent = "Copied!";
          setStatus("Quote summary copied. Paste it into WhatsApp, email or SMS.");
        } else {
          setStatus("Could not copy automatically. Please copy from the summary card.");
        }

        window.clearTimeout(copyResetTimer);
        copyResetTimer = window.setTimeout(() => {
          if (copyLabel) copyLabel.textContent = "Copy summary";
        }, 2400);
      });
    }

    updateQuote();
  }

  /* ------------------------------------------------------------------------
     Our Work: category filter + native <dialog> lightbox
     ------------------------------------------------------------------------ */
  const workGrid = document.getElementById("work-grid");
  const filterButtons = Array.from(document.querySelectorAll("[data-work-filter]"));
  const workCards = workGrid ? Array.from(workGrid.querySelectorAll(".work-card")) : [];

  const lightbox = document.getElementById("work-lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxMeta = document.getElementById("lightbox-meta");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxSummary = document.getElementById("lightbox-summary");
  const lightboxClose = lightbox ? lightbox.querySelector("[data-lightbox-close]") : null;
  const lightboxPrev = lightbox ? lightbox.querySelector("[data-lightbox-prev]") : null;
  const lightboxNext = lightbox ? lightbox.querySelector("[data-lightbox-next]") : null;
  const lightboxBook = document.getElementById("lightbox-book");

  let activeCards = workCards;
  let currentIndex = 0;

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const category = btn.dataset.workFilter || "all";

      filterButtons.forEach((other) => {
        const isCurrent = other === btn;
        other.classList.toggle("is-active", isCurrent);
        other.setAttribute("aria-pressed", isCurrent ? "true" : "false");
      });

      activeCards = [];
      workCards.forEach((card) => {
        const match = category === "all" || card.dataset.workCategory === category;
        card.hidden = !match;
        if (match) activeCards.push(card);
      });
    });
  });

  function renderLightbox(index) {
    if (!activeCards.length || !lightbox) return;
    currentIndex = (index + activeCards.length) % activeCards.length;
    const card = activeCards[currentIndex];
    const img = card.querySelector("img");

    if (lightboxImg && img) {
      lightboxImg.src = img.currentSrc || img.src;
      lightboxImg.alt = img.alt;
    }
    if (lightboxMeta) lightboxMeta.textContent = card.dataset.workMeta || "";
    if (lightboxTitle) lightboxTitle.textContent = card.dataset.workTitle || "";
    if (lightboxSummary) lightboxSummary.textContent = card.dataset.workSummary || "";
    if (lightboxBook) {
      lightboxBook.dataset.service = card.dataset.workService || "fumigation";
      lightboxBook.dataset.property =
        card.dataset.workCategory === "commercial" ? "Restaurant / hotel" : "";
    }
  }

  function openLightbox(card) {
    if (!lightbox) return;
    const idx = activeCards.indexOf(card);
    renderLightbox(idx >= 0 ? idx : 0);

    if (typeof lightbox.showModal === "function") {
      lightbox.showModal();
    } else {
      lightbox.setAttribute("open", "");
    }
    document.documentElement.classList.add("menu-open");
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.open) return;
    lightbox.close();
  }

  workCards.forEach((card) => {
    const trigger = card.querySelector(".work-card__trigger");
    if (trigger) {
      trigger.addEventListener("click", () => openLightbox(card));
    }
  });

  if (lightbox) {
    if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
    if (lightboxPrev) lightboxPrev.addEventListener("click", () => renderLightbox(currentIndex - 1));
    if (lightboxNext) lightboxNext.addEventListener("click", () => renderLightbox(currentIndex + 1));

    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });

    lightbox.addEventListener("close", () => {
      document.documentElement.classList.remove("menu-open");
    });

    lightbox.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        renderLightbox(currentIndex - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        renderLightbox(currentIndex + 1);
      }
    });

    if (lightboxBook) {
      lightboxBook.addEventListener("click", () => {
        const service = lightboxBook.dataset.service || "fumigation";
        const property = lightboxBook.dataset.property || "";
        closeLightbox();
        selectServiceForQuote(service, property);
      });
    }
  }
})();
