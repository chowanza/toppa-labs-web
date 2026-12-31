(() => {
  const CONTACT_EMAIL = "contact@toppalabs.com";
  const PROMPT_META = {
    pricing: { sprite: "./assets/mascot/toppa-smirk.png", badge: "SMIRK", cls: "state-smirk" },
    speed: { sprite: "./assets/mascot/toppa-hype.png", badge: "HYPE", cls: "state-hype" },
    excel: { sprite: "./assets/mascot/toppa-deadpan.png", badge: "DEADPAN", cls: "state-deadpan" },
    warranty: { sprite: "./assets/mascot/toppa-glitch.png", badge: "GUARD", cls: "state-glitch" }
  };

  const HERO_MOODS = {
    smirk: { sprite: "./assets/mascot/toppa-smirk.png", anim: "anim-float" },
    hype: { sprite: "./assets/mascot/toppa-hype.png", anim: "anim-hype" },
    deadpan: { sprite: "./assets/mascot/toppa-deadpan.png", anim: "anim-deadpan" },
    glitch: { sprite: "./assets/mascot/toppa-glitch.png", anim: "anim-glitch" }
  };

  const BUDDY_BY_SECTION = {
    services: "./assets/mascot/toppa-smirk.png",
    process: "./assets/mascot/toppa-hype.png",
    labs: "./assets/mascot/toppa-hype.png",
    contact: "./assets/mascot/toppa-smirk.png"
  };

  let currentLang = "en";
  let currentPrompt = "pricing";
  let heroQuipIdx = 0;
  let heroQuipTimer = null;
  let marqueePaused = false;
  let lastGeneratedBrief = "";

  const dict = window.TOPPA_I18N || {};

  function getNested(obj, path) {
    return path.split(".").reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : null), obj);
  }

  function renderRichBold(el, text) {
    el.textContent = "";
    const parts = text.split(/<strong>|<\/strong>/);
    parts.forEach((segment, idx) => {
      if (idx % 2 === 1) {
        const strong = document.createElement("strong");
        strong.textContent = segment;
        el.appendChild(strong);
      } else {
        el.appendChild(document.createTextNode(segment));
      }
    });
  }

  function renderCopilotState() {
    const pack = dict[currentLang] || dict.en;
    const answer = pack?.copilot?.answers?.[currentPrompt];
    const meta = PROMPT_META[currentPrompt] || PROMPT_META.pricing;

    const spriteEl = document.getElementById("copilot-sprite");
    const avatarWrap = document.getElementById("copilot-avatar-wrap");
    const badgeEl = document.getElementById("copilot-state-tag");
    const qEl = document.getElementById("copilot-q");
    const aEl = document.getElementById("copilot-a");

    if (spriteEl) spriteEl.src = meta.sprite;
    if (avatarWrap) {
      avatarWrap.classList.remove("state-smirk", "state-hype", "state-deadpan", "state-glitch");
      avatarWrap.classList.add(meta.cls);
    }
    if (badgeEl) badgeEl.textContent = meta.badge;
    if (qEl && answer) qEl.textContent = answer.q;
    if (aEl && answer) aEl.textContent = answer.a;
  }

  function renderHeroMascot(animateSwap = false) {
    const pack = dict[currentLang] || dict.en;
    const quips = pack?.hero?.quips || [];
    const item = quips[heroQuipIdx % Math.max(1, quips.length)] || {
      mood: "smirk",
      text: pack?.hero?.speechSmirk || "// READY"
    };
    const visual = HERO_MOODS[item.mood] || HERO_MOODS.smirk;
    const btn = document.getElementById("hero-mascot-btn");
    const img = document.getElementById("hero-mascot-sprite");
    const speech = document.getElementById("hero-mascot-speech");

    if (img) img.src = visual.sprite;
    if (btn) {
      btn.classList.remove("anim-float", "anim-hype", "anim-deadpan", "anim-glitch");
      btn.classList.add(visual.anim);
    }
    if (speech) {
      if (animateSwap) {
        speech.classList.add("is-swapping");
        setTimeout(() => {
          speech.textContent = item.text;
          speech.classList.remove("is-swapping");
        }, 160);
      } else {
        speech.textContent = item.text;
      }
    }
  }

  function advanceHeroQuip() {
    const pack = dict[currentLang] || dict.en;
    const total = pack?.hero?.quips?.length || 1;
    heroQuipIdx = (heroQuipIdx + 1) % total;
    renderHeroMascot(true);
  }

  function startHeroQuipLoop() {
    if (heroQuipTimer) clearInterval(heroQuipTimer);
    heroQuipTimer = setInterval(advanceHeroQuip, 5000);
  }

  function applyLanguage(lang) {
    const pack = dict[lang] || dict.en;
    if (!pack) return;
    currentLang = lang;
    document.documentElement.lang = lang;

    try {
      localStorage.setItem("toppa-lang", lang);
    } catch (_) {}

    if (pack.meta?.title) document.title = pack.meta.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && pack.meta?.description) metaDesc.setAttribute("content", pack.meta.description);

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const val = getNested(pack, key);
      if (val === null) return;
      if (key === "copilot.desc" || key === "footer.desc") {
        renderRichBold(el, val);
      } else {
        el.textContent = val;
      }
    });

    document.querySelectorAll(".lang-code").forEach((el) => {
      el.textContent = lang.toUpperCase();
    });

    const marqueeBtn = document.getElementById("marquee-toggle");
    if (marqueeBtn) {
      marqueeBtn.textContent = marqueePaused ? pack.stack.play : pack.stack.pause;
    }

    renderCopilotState();
    renderHeroMascot();
  }

  function applyTheme(theme) {
    const next = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute("content", next === "light" ? "#F3F1E8" : "#0B120E");

    try {
      localStorage.setItem("toppa-theme", next);
    } catch (_) {}

    document.querySelectorAll("[data-theme-set]").forEach((btn) => {
      const active = btn.getAttribute("data-theme-set") === next;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  function initThemeAndLang() {
    let savedTheme = "dark";
    let savedLang = "en";
    try {
      const t = localStorage.getItem("toppa-theme");
      if (t === "light" || t === "dark") savedTheme = t;
      const l = localStorage.getItem("toppa-lang");
      if (l === "en" || l === "es") savedLang = l;
    } catch (_) {}

    document.querySelectorAll("[data-theme-set]").forEach((btn) => {
      btn.addEventListener("click", () => applyTheme(btn.getAttribute("data-theme-set")));
    });

    document.querySelectorAll("[data-lang-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => applyLanguage(currentLang === "en" ? "es" : "en"));
    });

    applyTheme(savedTheme);
    applyLanguage(savedLang);
  }

  function initScrollProgressAndSpy() {
    const bar = document.getElementById("scroll-progress");
    const navLinks = Array.from(document.querySelectorAll(".nav-link[data-section]"));
    const sections = navLinks
      .map((link) => document.getElementById(link.dataset.section))
      .filter(Boolean);

    const update = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      if (bar) bar.style.transform = `scaleY(${progress})`;

      const probe = window.scrollY + window.innerHeight * 0.32;
      let activeId = "hero";
      for (const sec of sections) {
        if (sec.offsetTop <= probe) activeId = sec.id;
      }
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.dataset.section === activeId);
      });

      const buddy = document.getElementById("scroll-buddy");
      const buddySprite = document.getElementById("buddy-sprite");
      const footer = document.querySelector(".site-footer");
      if (buddy) {
        const pastHero = window.scrollY > window.innerHeight * 0.65;
        const nearFooter = footer ? footer.getBoundingClientRect().top < window.innerHeight - 40 : false;
        const showBuddy = pastHero && !nearFooter;
        buddy.hidden = !showBuddy;
        if (showBuddy && buddySprite && BUDDY_BY_SECTION[activeId]) {
          buddySprite.src = BUDDY_BY_SECTION[activeId];
        }
      }
    };

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();
  }

  function initCopilotAndMarquee() {
    // Logo hover expression swap (Mascot IS the official logo)
    document.querySelectorAll(".brand-logo-img[data-hover-sprite]").forEach((img) => {
      const target = img.closest("a") || img;
      const hoverSrc = img.getAttribute("data-hover-sprite");
      const restSrc = img.getAttribute("data-rest-sprite");
      target.addEventListener("mouseenter", () => { if (hoverSrc) img.src = hoverSrc; });
      target.addEventListener("mouseleave", () => { if (restSrc) img.src = restSrc; });
    });

    // Interactive + Automatic Mischievous Hero Mascot
    const heroMascotBtn = document.getElementById("hero-mascot-btn");
    heroMascotBtn?.addEventListener("click", () => {
      advanceHeroQuip();
      startHeroQuipLoop();
    });
    startHeroQuipLoop();

    const chips = document.querySelectorAll(".prompt-chip[data-prompt]");
    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        currentPrompt = chip.dataset.prompt;
        chips.forEach((c) => {
          const active = c === chip;
          c.classList.toggle("is-active", active);
          c.setAttribute("aria-pressed", String(active));
        });
        renderCopilotState();
      });
    });

    const marqueeBtn = document.getElementById("marquee-toggle");
    const viewport = document.getElementById("marquee-viewport");
    if (marqueeBtn && viewport) {
      marqueeBtn.addEventListener("click", () => {
        marqueePaused = !marqueePaused;
        viewport.classList.toggle("is-paused", marqueePaused);
        const pack = dict[currentLang] || dict.en;
        marqueeBtn.textContent = marqueePaused ? pack.stack.play : pack.stack.pause;
      });
    }
  }

  function initMobileMenu() {
    const toggle = document.getElementById("menu-toggle");
    const nav = document.getElementById("mobile-nav");
    if (!toggle || !nav) return;

    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      nav.hidden = !open;
    };

    toggle.addEventListener("click", () => {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    nav.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("click", () => setOpen(false));
    });
  }

  function initDiscoveryModal() {
    const dialog = document.getElementById("discovery-modal");
    const form = document.getElementById("discovery-form");
    const successBox = document.getElementById("modal-success");
    const errorEl = document.getElementById("form-error");
    const serviceSelect = document.getElementById("lead-service");
    const mailtoLink = document.getElementById("mailto-link");
    const copyBtn = document.getElementById("copy-brief-btn");
    const closeBtn = document.getElementById("modal-close-btn");
    const cancelBtn = document.getElementById("modal-cancel-btn");
    const resetBtn = document.getElementById("modal-reset-btn");

    if (!dialog || !form) return;

    const resetModalView = () => {
      form.hidden = false;
      successBox.hidden = true;
      errorEl.hidden = true;
      errorEl.textContent = "";
    };

    document.querySelectorAll("[data-open-modal]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const track = trigger.getAttribute("data-open-modal");
        resetModalView();
        if (track && track !== "general" && serviceSelect) {
          serviceSelect.value = track;
        }
        dialog.showModal();
      });
    });

    closeBtn?.addEventListener("click", () => dialog.close("close"));
    cancelBtn?.addEventListener("click", () => dialog.close("cancel"));
    resetBtn?.addEventListener("click", () => {
      form.reset();
      resetModalView();
      document.getElementById("lead-name")?.focus();
    });

    dialog.addEventListener("close", () => {
      dialog.returnValue = "";
    });

    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const outside = (e) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      dialog.addEventListener("pointerdown", (e) => { pressedOutside = outside(e); });
      dialog.addEventListener("pointerup", (e) => {
        if (pressedOutside && outside(e)) dialog.close("backdrop");
      });
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const pack = dict[currentLang] || dict.en;
      const data = new FormData(form);
      const name = String(data.get("name") || "").trim();
      const email = String(data.get("email") || "").trim();
      const service = String(data.get("service") || "custom");
      const budget = String(data.get("budget") || "");
      const brief = String(data.get("brief") || "").trim();

      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !brief) {
        errorEl.textContent = pack.modal.errorRequired;
        errorEl.hidden = false;
        return;
      }

      errorEl.hidden = true;
      const serviceLabel = serviceSelect?.selectedOptions?.[0]?.textContent || service;
      const subject = `[Toppa Labs Discovery] ${name} — ${serviceLabel}`;
      lastGeneratedBrief = [
        `Toppa Labs — Discovery Request`,
        `Name: ${name}`,
        `Email: ${email}`,
        `Service Track: ${serviceLabel}`,
        `Budget Range: ${budget}`,
        `Language: ${currentLang.toUpperCase()}`,
        ``,
        `Project Brief:`,
        brief
      ].join("\n");

      if (mailtoLink) {
        mailtoLink.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lastGeneratedBrief)}`;
      }

      form.hidden = true;
      successBox.hidden = false;
    });

    copyBtn?.addEventListener("click", async () => {
      const pack = dict[currentLang] || dict.en;
      try {
        await navigator.clipboard.writeText(lastGeneratedBrief);
        copyBtn.textContent = pack.modal.copied;
        setTimeout(() => {
          copyBtn.textContent = (dict[currentLang] || dict.en).modal.copyBrief;
        }, 2200);
      } catch (_) {
        mailtoLink?.click();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const yearEl = document.getElementById("year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
    initThemeAndLang();
    initScrollProgressAndSpy();
    initCopilotAndMarquee();
    initMobileMenu();
    initDiscoveryModal();
  });
})();
