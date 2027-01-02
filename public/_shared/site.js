// Copy buttons: <button class="copy" data-copy="#id"> copies the text of the element it points to.
let liveRegion;
let suppressDrawerScroll = false;

function openDrawerWithoutFollow(details) {
  if (!(details instanceof HTMLDetailsElement) || details.open) return;
  suppressDrawerScroll = true;
  details.open = true;
  setTimeout(() => {
    suppressDrawerScroll = false;
  }, 0);
}

function announce(message) {
  if (!liveRegion) {
    liveRegion = document.createElement("span");
    liveRegion.className = "sr-only";
    liveRegion.setAttribute("role", "status");
    liveRegion.setAttribute("aria-live", "polite");
    document.body.append(liveRegion);
  }
  liveRegion.textContent = "";
  requestAnimationFrame(() => {
    liveRegion.textContent = message;
  });
}

const isApplePlatform = /Mac|iPhone|iPad|iPod/i.test(navigator.userAgent);

for (const button of document.querySelectorAll("button.copy[data-copy], button.copy[data-copy-text]")) {
  const label = button.textContent;
  let timer;
  button.addEventListener("click", async () => {
    const source = button.dataset.copy ? document.querySelector(button.dataset.copy) : null;
    const raw = button.dataset.copyText ?? source?.textContent.trim();
    const text = raw?.replace(/^\$ /gm, "");
    if (!text) return;
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = "Copied";
      button.dataset.copied = "";
      announce(button.dataset.copyText ? "Agent setup prompt copied to clipboard" : "Command copied to clipboard");
    } catch {
      const shortcut = isApplePlatform ? "⌘C" : "Ctrl+C";
      const spokenShortcut = isApplePlatform ? "Command C" : "Control C";
      button.textContent = `Press ${shortcut}`;
      if (source) {
        getSelection()?.selectAllChildren(source);
        announce(`Command selected. Press ${spokenShortcut} to copy`);
      } else {
        const host = button.parentElement;
        let field = host?.querySelector("input.copy-fallback");
        if (!field && host) {
          field = document.createElement("input");
          field.type = "text";
          field.readOnly = true;
          field.className = "copy-fallback";
          field.setAttribute("aria-label", "Copyable setup prompt");
          host.append(field);
        }
        if (field) {
          field.value = text;
          field.focus();
          field.select();
          announce(`Prompt selected. Press ${spokenShortcut} to copy`);
        }
      }
    }
    timer = setTimeout(() => {
      button.textContent = label;
      delete button.dataset.copied;
    }, 1600);
  });
}

// Sticky documentation index rail: responsive drawer state, keyboard focus, active chapter label, and scrollspy
// (native CSS scroll-target-group when supported, with geometry-based scroll fallback for Firefox/Safari).
const docsRail = document.querySelector(".api-rail");
if (docsRail) {
  const narrowQuery = window.matchMedia("(max-width: 1020px)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobileRail = docsRail.querySelector(".api-rail-mobile");
  const mobileToggle = docsRail.querySelector(".api-rail-toggle");
  let currentLabelEl = mobileToggle?.querySelector("[data-rail-current]") || null;
  if (mobileToggle && !currentLabelEl) {
    currentLabelEl = document.createElement("span");
    currentLabelEl.className = "api-rail-current";
    currentLabelEl.dataset.railCurrent = "";
    mobileToggle.append(currentLabelEl);
  }

  if (mobileRail) {
    mobileRail.open = !narrowQuery.matches;
    narrowQuery.addEventListener("change", (event) => {
      mobileRail.open = !event.matches;
    });
  }

  const railLinks = new Map(
    [...docsRail.querySelectorAll("[data-rail-sec]")].map((a) => [a.dataset.railSec, a]),
  );
  const orderedIds = [...railLinks.keys()];
  const supportsScrollTargetGroup =
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("scroll-target-group: auto");

  const setActiveRail = (id, updateClass = true) => {
    for (const [secId, link] of railLinks) {
      const active = secId === id;
      if (updateClass) link.classList.toggle("is-active", active);
      if (active) {
        link.setAttribute("aria-current", "location");
        if (currentLabelEl) {
          currentLabelEl.textContent = (link.querySelector("span")?.textContent || link.textContent || "").trim();
        }
      } else {
        link.removeAttribute("aria-current");
      }
    }
  };

  const targets = orderedIds
    .map((id) => ({ id, el: document.getElementById(id) }))
    .filter((entry) => entry.el !== null);

  const resolveActiveByGeometry = () => {
    if (targets.length === 0) return orderedIds[0];
    const doc = document.documentElement;
    const atBottom =
      window.innerHeight + window.scrollY >= (doc.scrollHeight || 0) - 4 &&
      window.scrollY > 0;
    if (atBottom) return targets[targets.length - 1].id;
    const activationLine = narrowQuery.matches ? 104 : 120;
    let activeId = targets[0].id;
    for (const { id, el } of targets) {
      if (el.getBoundingClientRect().top <= activationLine) {
        activeId = id;
      }
    }
    return activeId;
  };

  const syncAriaCurrent = () => {
    const mobileClosed = Boolean(mobileRail && narrowQuery.matches && !mobileRail.open);
    if (!mobileClosed) {
      for (const link of railLinks.values()) link.classList.remove("is-active");
    }
    const current = mobileClosed
      ? null
      : docsRail.querySelector(".api-rail-nav a[data-rail-sec]:target-current");
    const activeId = current?.dataset.railSec || resolveActiveByGeometry();
    if (activeId) setActiveRail(activeId, mobileClosed);
  };

  for (const link of docsRail.querySelectorAll(".api-rail-nav a")) {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href") || "";
      if (href.startsWith("#")) {
        const targetId = href.slice(1);
        const target = document.getElementById(targetId);
        const isDetails = target instanceof HTMLDetailsElement;
        if (isDetails) openDrawerWithoutFollow(target);
        if (target && (isDetails || (mobileRail && narrowQuery.matches))) {
          event.preventDefault();
          if (mobileRail && narrowQuery.matches) mobileRail.open = false;
          if (window.location.hash !== href) {
            history.pushState(null, "", href);
          }
          target.scrollIntoView({ behavior: reducedMotion.matches ? "instant" : "smooth" });
          const focusTarget = isDetails ? target.querySelector("summary") : target.hasAttribute("tabindex") ? target : null;
          focusTarget?.focus({ preventScroll: true });
        }
        if (supportsScrollTargetGroup) {
          requestAnimationFrame(() => requestAnimationFrame(syncAriaCurrent));
        } else if (railLinks.has(targetId)) {
          setActiveRail(targetId, true);
        }
      } else if (mobileRail && narrowQuery.matches) {
        mobileRail.open = false;
      }
    });
  }

  if (supportsScrollTargetGroup && railLinks.size > 0) {
    for (const link of railLinks.values()) link.classList.remove("is-active");
    let railRaf = 0;
    const scheduleSync = () => {
      if (railRaf) return;
      railRaf = requestAnimationFrame(() => {
        railRaf = requestAnimationFrame(() => {
          railRaf = 0;
          syncAriaCurrent();
        });
      });
    };
    scheduleSync();
    window.addEventListener("load", scheduleSync, { once: true });
    window.addEventListener("scroll", scheduleSync, { passive: true });
    document.addEventListener("scrollend", syncAriaCurrent, { passive: true });
    window.addEventListener("hashchange", scheduleSync);
    mobileRail?.addEventListener("toggle", scheduleSync);
  } else if (railLinks.size > 0) {
    let fallbackRaf = 0;
    const scheduleFallback = () => {
      if (fallbackRaf) return;
      fallbackRaf = requestAnimationFrame(() => {
        fallbackRaf = 0;
        const activeId = resolveActiveByGeometry();
        if (activeId) setActiveRail(activeId, true);
      });
    };

    const initialHash = window.location.hash.slice(1);
    if (initialHash && railLinks.has(initialHash)) {
      setActiveRail(initialHash, true);
    } else if (orderedIds[0]) {
      setActiveRail(orderedIds[0], true);
    }
    window.addEventListener("load", scheduleFallback, { once: true });
    window.addEventListener("scroll", scheduleFallback, { passive: true });
    window.addEventListener("resize", scheduleFallback, { passive: true });
    window.addEventListener("hashchange", scheduleFallback);
  }
}

// API reference explorer: instant search, method & auth tier filtering, and expand/collapse.
const explorer = document.querySelector("[data-api-explorer]");
if (explorer) {
  const searchInput = document.getElementById("api-search");
  const countEl = document.getElementById("api-count");
  const emptyEl = document.getElementById("api-empty");
  const resetBtn = document.getElementById("api-reset");
  const expandBtn = document.getElementById("api-expand-all");
  const methodButtons = [...explorer.querySelectorAll("[data-filter-method]")];
  const authButtons = [...explorer.querySelectorAll("[data-filter-auth]")];
  const groups = [...explorer.querySelectorAll("[data-api-group]")];
  const endpoints = [...explorer.querySelectorAll(".api-ep")];
  const total = endpoints.length;

  let activeMethod = "ALL";
  let activeAuth = "ALL";

  function applyFilters() {
    const query = (searchInput?.value || "").trim().toLowerCase();
    let visible = 0;

    for (const group of groups) {
      const items = [...group.querySelectorAll(".api-ep")];
      let groupVisible = 0;
      for (const ep of items) {
        const matchMethod = activeMethod === "ALL" || ep.dataset.method === activeMethod;
        const matchAuth =
          activeAuth === "ALL" ||
          (activeAuth === "leader" ? ep.dataset.leader === "1" : ep.dataset.auth === activeAuth);
        const matchText = !query || (ep.dataset.search || "").includes(query);
        const show = matchMethod && matchAuth && matchText;
        ep.hidden = !show;
        if (show) {
          groupVisible++;
          visible++;
        }
      }
      group.hidden = groupVisible === 0;
      const ct = group.querySelector("[data-group-count]");
      if (ct) ct.textContent = String(groupVisible);
    }

    if (countEl) {
      countEl.innerHTML = `Showing <strong>${visible}</strong> of ${total} endpoints`;
    }
    if (emptyEl) emptyEl.hidden = visible > 0;
  }

  for (const btn of methodButtons) {
    btn.addEventListener("click", () => {
      activeMethod = btn.dataset.filterMethod || "ALL";
      for (const b of methodButtons) b.setAttribute("aria-pressed", String(b === btn));
      applyFilters();
    });
  }

  for (const btn of authButtons) {
    btn.addEventListener("click", () => {
      activeAuth = btn.dataset.filterAuth || "ALL";
      for (const b of authButtons) b.setAttribute("aria-pressed", String(b === btn));
      applyFilters();
    });
  }

  searchInput?.addEventListener("input", applyFilters);

  resetBtn?.addEventListener("click", () => {
    if (searchInput) searchInput.value = "";
    activeMethod = "ALL";
    activeAuth = "ALL";
    for (const b of methodButtons) b.setAttribute("aria-pressed", String(b.dataset.filterMethod === "ALL"));
    for (const b of authButtons) b.setAttribute("aria-pressed", String(b.dataset.filterAuth === "ALL"));
    applyFilters();
    searchInput?.focus();
  });

  expandBtn?.addEventListener("click", () => {
    const nextOpen = expandBtn.getAttribute("aria-pressed") !== "true";
    for (const ep of endpoints) {
      if (!ep.hidden) ep.open = nextOpen;
    }
    expandBtn.setAttribute("aria-pressed", String(nextOpen));
    expandBtn.textContent = nextOpen ? "Collapse visible" : "Expand visible";
  });
}

// Progressive animated screenshots: start with the lightweight static WebP for fast LCP,
// then swap to the animated WebP after load unless reduced motion or Save-Data is active.
const animatedShots = [...document.querySelectorAll("img[data-animated-src]")];
if (
  animatedShots.length > 0 &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
  !navigator.connection?.saveData
) {
  const upgradeAnimatedShots = () => {
    for (const img of animatedShots) {
      const animatedSrc = img.dataset.animatedSrc;
      if (!animatedSrc) continue;
      const preload = new Image();
      preload.decoding = "async";
      preload.src = animatedSrc;
      const swap = () => {
        img.src = animatedSrc;
      };
      if (typeof preload.decode === "function") {
        preload.decode().then(swap, () => {});
      } else {
        preload.addEventListener("load", swap, { once: true });
      }
    }
  };
  if (document.readyState === "complete") {
    upgradeAnimatedShots();
  } else {
    window.addEventListener("load", upgradeAnimatedShots, { once: true });
  }
}

// Shared sliding-indicator segmented control helper with Miru's trailing-edge squeeze
// (used by showcase tabs/theme/palettes, install guide, and benchmark scale switcher).
const createSegTrackController = (track) => {
  const indicator = track.querySelector("[data-seg-indicator]");
  const buttons = [...track.querySelectorAll(".seg-btn")];
  let hasMeasured = false;
  let last = null;

  const measure = (allowAnimate) => {
    const activeBtn = buttons.find((b) => b.getAttribute("aria-pressed") === "true");
    if (!indicator || !activeBtn || activeBtn.offsetWidth === 0 || activeBtn.offsetHeight === 0) {
      if (last !== null) {
        last = null;
        if (indicator) indicator.dataset.segDirection = "none";
      }
      hasMeasured = false;
      return;
    }
    const next = {
      x: activeBtn.offsetLeft,
      right: track.clientWidth - (activeBtn.offsetLeft + activeBtn.offsetWidth),
      y: activeBtn.offsetTop,
      h: activeBtn.offsetHeight,
    };
    if (last && last.x === next.x && last.right === next.right && last.y === next.y && last.h === next.h) return;
    const prev = last;
    last = next;

    if (!hasMeasured || !allowAnimate) {
      indicator.dataset.segAnimate = "false";
      indicator.dataset.segDirection = "none";
    } else {
      const sameRow = prev && Math.abs(next.y - prev.y) <= 2;
      indicator.dataset.segDirection =
        sameRow && next.x > prev.x ? "right" : sameRow && next.x < prev.x ? "left" : "none";
      indicator.dataset.segAnimate = "true";
    }

    indicator.style.setProperty("--seg-left", `${next.x}px`);
    indicator.style.setProperty("--seg-right", `${next.right}px`);
    indicator.style.setProperty("--seg-top", `${next.y}px`);
    indicator.style.setProperty("--seg-h", `${next.h}px`);
    track.dataset.segReady = "true";

    if (!hasMeasured || !allowAnimate) {
      hasMeasured = true;
      requestAnimationFrame(() => {
        indicator.dataset.segAnimate = "true";
      });
    } else if (track.scrollWidth > track.clientWidth) {
      const pad = 4;
      const left = activeBtn.offsetLeft - pad;
      const right = activeBtn.offsetLeft + activeBtn.offsetWidth + pad;
      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
      if (left < track.scrollLeft) {
        track.scrollTo({ left: Math.max(0, left), behavior });
      } else if (right > track.scrollLeft + track.clientWidth) {
        track.scrollTo({ left: right - track.clientWidth, behavior });
      }
    }
  };

  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(() => measure(false));
    ro.observe(track);
  }
  window.addEventListener("resize", () => measure(false), { passive: true });
  document.fonts?.ready?.then(() => measure(false));

  return { track, buttons, measure };
};

const bindSegKeyboard = (buttons, onSelect) => {
  for (let i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener("keydown", (event) => {
      const lastIdx = buttons.length - 1;
      const nextIdx =
        event.key === "ArrowRight" || event.key === "ArrowDown"
          ? (i + 1) % buttons.length
          : event.key === "ArrowLeft" || event.key === "ArrowUp"
            ? (i - 1 + buttons.length) % buttons.length
            : event.key === "Home"
              ? 0
              : event.key === "End"
                ? lastIdx
                : -1;
      if (nextIdx < 0) return;
      event.preventDefault();
      onSelect(buttons[nextIdx]);
      buttons[nextIdx].focus();
    });
  }
};

// Install guide selector: Miru-style segmented controls with sliding indicator & keyboard navigation.
const installPicker = document.querySelector("[data-install-picker]");
if (installPicker) {
  const mediumButtons = [...installPicker.querySelectorAll("[data-install-medium]")];
  const dbButtons = [...installPicker.querySelectorAll("[data-install-db]")];
  const panels = [...installPicker.querySelectorAll("[data-install-panel]")];
  const summaryEl = installPicker.querySelector("[data-install-summary]");
  const trackControllers = [...installPicker.querySelectorAll("[data-seg-track]")].map(createSegTrackController);

  let activeMedium =
    mediumButtons.find((b) => b.getAttribute("aria-pressed") === "true")?.dataset.installMedium || "compose";
  let activeDb =
    dbButtons.find((b) => b.getAttribute("aria-pressed") === "true")?.dataset.installDb || "sqlite";

  const renderInstallChoice = (animate = true) => {
    const key = `${activeMedium}:${activeDb}`;
    let activePanel = null;
    for (const panel of panels) {
      const match = panel.dataset.installPanel === key;
      panel.hidden = !match;
      if (match) {
        activePanel = panel;
        if (animate) {
          panel.dataset.panelEnter = "true";
        } else {
          delete panel.dataset.panelEnter;
        }
      } else {
        delete panel.dataset.panelEnter;
      }
    }
    if (summaryEl && activePanel?.dataset.installSummary) {
      summaryEl.textContent = activePanel.dataset.installSummary;
    }
    for (const ctrl of trackControllers) ctrl.measure(animate);
  };

  const selectMedium = (btn) => {
    activeMedium = btn.dataset.installMedium || "compose";
    for (const b of mediumButtons) b.setAttribute("aria-pressed", String(b === btn));
    renderInstallChoice(true);
  };

  const selectDb = (btn) => {
    activeDb = btn.dataset.installDb || "sqlite";
    for (const b of dbButtons) b.setAttribute("aria-pressed", String(b === btn));
    renderInstallChoice(true);
  };

  for (const btn of mediumButtons) btn.addEventListener("click", () => selectMedium(btn));
  for (const btn of dbButtons) btn.addEventListener("click", () => selectDb(btn));
  bindSegKeyboard(mediumButtons, selectMedium);
  bindSegKeyboard(dbButtons, selectDb);

  renderInstallChoice(false);
}

// Benchmark scale switcher: switches 100k / 10k / 1M telemetry ledgers and updates build provenance.
const benchPicker = document.querySelector("[data-bench-picker]");
if (benchPicker) {
  const scaleButtons = [...benchPicker.querySelectorAll("[data-bench-scale]")];
  const panels = [...benchPicker.querySelectorAll("[data-bench-panel]")];
  const provenanceEl = benchPicker.querySelector("[data-bench-provenance]");
  const trackControllers = [...benchPicker.querySelectorAll("[data-seg-track]")].map(createSegTrackController);

  let activeScale =
    scaleButtons.find((b) => b.getAttribute("aria-pressed") === "true")?.dataset.benchScale || "100k";

  const scaleNames = { "100k": "100,000", "10k": "10,000", "1m": "1 million" };

  const measureBenchFills = (panel) => {
    if (!panel || panel.hidden) return [];
    return [...panel.querySelectorAll(".bench-bars")].map((bars) =>
      [...bars.querySelectorAll(".bench-fill")].map((fill) => {
        const trackWidth = fill.parentElement?.getBoundingClientRect().width || 0;
        const fillWidth = fill.getBoundingClientRect().width;
        if (trackWidth <= 0 || fillWidth <= 0) return null;
        return `${Math.min(100, (fillWidth / trackWidth) * 100).toFixed(2)}%`;
      }),
    );
  };

  const applyBenchFillResize = (panel, prevWidths) => {
    const groups = [...panel.querySelectorAll(".bench-bars")];
    for (let g = 0; g < groups.length; g++) {
      const fills = [...groups[g].querySelectorAll(".bench-fill")];
      for (let i = 0; i < fills.length; i++) {
        const fromWidth = prevWidths[g]?.[i];
        if (fromWidth) {
          fills[i].style.setProperty("--bench-from-w", fromWidth);
          fills[i].dataset.barResize = "true";
        } else {
          fills[i].style.removeProperty("--bench-from-w");
          delete fills[i].dataset.barResize;
        }
      }
    }
  };

  const clearBenchFillResize = (panel) => {
    for (const fill of panel.querySelectorAll(".bench-fill")) {
      fill.style.removeProperty("--bench-from-w");
      delete fill.dataset.barResize;
    }
  };

  const renderBenchScale = (animate = true, shouldAnnounce = false) => {
    const prevPanel = animate ? panels.find((panel) => !panel.hidden) : null;
    const prevWidths = prevPanel ? measureBenchFills(prevPanel) : [];

    let activePanel = null;
    for (const panel of panels) {
      const match = panel.dataset.benchPanel === activeScale;
      panel.hidden = !match;
      if (match) {
        activePanel = panel;
        if (animate) {
          applyBenchFillResize(panel, prevWidths);
          panel.dataset.panelEnter = "true";
        } else {
          clearBenchFillResize(panel);
          delete panel.dataset.panelEnter;
        }
      } else {
        clearBenchFillResize(panel);
        delete panel.dataset.panelEnter;
      }
    }
    if (provenanceEl && activePanel?.dataset.benchProvenance) {
      provenanceEl.textContent = activePanel.dataset.benchProvenance;
    }
    for (const ctrl of trackControllers) ctrl.measure(animate);
    if (shouldAnnounce) {
      announce(`Showing ${scaleNames[activeScale] || activeScale} play benchmark results`);
    }
  };

  const selectScale = (btn) => {
    const nextScale = btn.dataset.benchScale || "100k";
    if (nextScale === activeScale) return;
    activeScale = nextScale;
    for (const b of scaleButtons) b.setAttribute("aria-pressed", String(b === btn));
    renderBenchScale(true, true);
  };

  for (const btn of scaleButtons) btn.addEventListener("click", () => selectScale(btn));
  bindSegKeyboard(scaleButtons, selectScale);

  renderBenchScale(false, false);
}

// Miru Screenshots Showcase Carousel: 6 views, editorial chapter rail, auto-traverse, optical Dark/Light morph, and Slide 5 palette morph.
const showcase = document.querySelector("[data-showcase]");
if (showcase) {
  const stage = showcase.querySelector("[data-showcase-stage]");
  const slideButtons = [...showcase.querySelectorAll("[data-showcase-slide]")];
  const themeButtons = [...showcase.querySelectorAll("[data-showcase-theme-btn]")];
  const paletteWrap = showcase.querySelector("[data-showcase-palettes]");
  const paletteButtons = [...showcase.querySelectorAll("[data-showcase-palette]")];
  const panels = [...showcase.querySelectorAll("[data-showcase-panel]")];
  const titleEl = showcase.querySelector("[data-showcase-title]");
  const captionEl = showcase.querySelector("[data-showcase-caption]");
  const counterEl = showcase.querySelector("[data-showcase-counter]");
  const prevBtn = showcase.querySelector("[data-showcase-prev]");
  const nextBtn = showcase.querySelector("[data-showcase-next]");
  const autoplayBtn = showcase.querySelector("[data-showcase-autoplay]");
  const autoplayLabelEl = showcase.querySelector("[data-showcase-autoplay-label]");
  const paletteFrame = showcase.querySelector("[data-palette-frame]");
  const palettePrevImg = showcase.querySelector("[data-palette-prev]");
  const paletteDarkImg = showcase.querySelector("[data-palette-dark]");
  const paletteLightImg = showcase.querySelector("[data-palette-light]");
  const trackControllers = [...showcase.querySelectorAll("[data-seg-track]")].map(createSegTrackController);
  const chaptersTrack = showcase.querySelector(".showcase-chapters");

  const AUTOPLAY_MS = 5500;
  const totalSlides = panels.length;
  let activeSlide = 0;
  let activeTheme = stage?.dataset.showcaseTheme === "light" ? "light" : "dark";
  let activePalette = "hononeko";
  let morphTimer = 0;
  let paletteTimer = 0;
  let tickFlip = "a";

  // Auto-traverse state: respects reduced motion, pauses cleanly on hover/focus/offscreen/hidden tab, and resumes exact remaining dwell.
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let userPaused = reducedMotionQuery.matches;
  let hoverPaused = false;
  let focusPaused = false;
  let inView = true;
  let pageVisible = document.visibilityState !== "hidden";
  let remainingMs = AUTOPLAY_MS;
  let cycleStartedAt = 0;
  let autoplayTimer = 0;

  const paletteAttr = (id) => `palette${id.replace(/(^|-)([a-z])/g, (_, __, ch) => ch.toUpperCase())}`;

  const clearAutoplayTimer = () => {
    if (autoplayTimer) {
      window.clearTimeout(autoplayTimer);
      autoplayTimer = 0;
    }
  };

  const syncAutoplay = (resetDuration = false) => {
    const shouldRun = !userPaused && !hoverPaused && !focusPaused && inView && pageVisible;
    if (resetDuration) {
      remainingMs = AUTOPLAY_MS;
      tickFlip = tickFlip === "a" ? "b" : "a";
      for (const btn of slideButtons) {
        if (Number(btn.dataset.showcaseSlide) === activeSlide) {
          btn.dataset.progressTick = tickFlip;
        } else {
          delete btn.dataset.progressTick;
        }
      }
    }

    if (autoplayBtn) {
      autoplayBtn.setAttribute("aria-pressed", String(userPaused));
      autoplayBtn.setAttribute("aria-label", userPaused ? "Resume automatic tour" : "Pause automatic tour");
    }
    if (autoplayLabelEl) {
      autoplayLabelEl.textContent = userPaused ? "Paused" : "Auto-tour";
    }

    if (shouldRun) {
      showcase.dataset.autoplayState = "running";
      if (!autoplayTimer || resetDuration) {
        clearAutoplayTimer();
        cycleStartedAt = performance.now();
        autoplayTimer = window.setTimeout(() => {
          autoplayTimer = 0;
          renderSlide(activeSlide + 1, true, false, "next");
        }, remainingMs);
      }
    } else {
      if (autoplayTimer && !resetDuration) {
        const elapsed = performance.now() - cycleStartedAt;
        remainingMs = Math.max(250, remainingMs - elapsed);
      }
      clearAutoplayTimer();
      showcase.dataset.autoplayState = "paused";
    }
  };

  const renderSlide = (index, animate = true, shouldAnnounce = false, forcedDir = null) => {
    const prevSlide = activeSlide;
    const nextIdx = ((index % totalSlides) + totalSlides) % totalSlides;
    const slideDir =
      !animate || nextIdx === prevSlide
        ? null
        : forcedDir || (nextIdx > prevSlide ? "next" : "prev");
    activeSlide = nextIdx;
    let currentPanel = null;
    for (const panel of panels) {
      const match = Number(panel.dataset.showcasePanel) === nextIdx;
      panel.hidden = !match;
      if (match) {
        currentPanel = panel;
        if (slideDir) {
          panel.dataset.slideDir = slideDir;
        } else {
          delete panel.dataset.slideDir;
        }
      } else {
        delete panel.dataset.slideDir;
      }
    }
    let activeBtn = null;
    for (const btn of slideButtons) {
      const isCurrent = Number(btn.dataset.showcaseSlide) === nextIdx;
      btn.setAttribute("aria-pressed", String(isCurrent));
      if (isCurrent) activeBtn = btn;
    }
    if (activeBtn && chaptersTrack && chaptersTrack.scrollWidth > chaptersTrack.clientWidth + 2) {
      const pad = 8;
      const left = activeBtn.offsetLeft - pad;
      const right = activeBtn.offsetLeft + activeBtn.offsetWidth + pad;
      const behavior = reducedMotionQuery.matches ? "auto" : "smooth";
      if (left < chaptersTrack.scrollLeft) {
        chaptersTrack.scrollTo({ left: Math.max(0, left), behavior });
      } else if (right > chaptersTrack.scrollLeft + chaptersTrack.clientWidth) {
        chaptersTrack.scrollTo({ left: right - chaptersTrack.clientWidth, behavior });
      }
    }
    if (stage) stage.dataset.activeSlide = String(nextIdx);
    if (titleEl && currentPanel?.dataset.slideTitle) titleEl.textContent = currentPanel.dataset.slideTitle;
    if (captionEl && currentPanel?.dataset.slideCaption) captionEl.textContent = currentPanel.dataset.slideCaption;
    if (counterEl) {
      const cur = String(nextIdx + 1).padStart(2, "0");
      const tot = String(totalSlides).padStart(2, "0");
      counterEl.textContent = `${cur} / ${tot}`;
    }
    if (paletteWrap) {
      paletteWrap.hidden = nextIdx !== 4;
    }
    for (const ctrl of trackControllers) ctrl.measure(animate);
    syncAutoplay(true);
    if (shouldAnnounce && currentPanel?.dataset.slideTitle) {
      announce(`Showing ${currentPanel.dataset.slideTitle}, slide ${nextIdx + 1} of ${totalSlides}`);
    }
  };

  const setTheme = (nextTheme, shouldAnnounce = true) => {
    if (nextTheme === activeTheme || !stage) return;
    activeTheme = nextTheme;
    for (const btn of themeButtons) {
      btn.setAttribute("aria-pressed", String(btn.dataset.showcaseThemeBtn === nextTheme));
    }
    clearTimeout(morphTimer);
    stage.dataset.morphing = "true";
    stage.dataset.showcaseTheme = nextTheme;
    for (const ctrl of trackControllers) ctrl.measure(true);
    morphTimer = window.setTimeout(() => {
      stage.dataset.morphing = "false";
    }, 580);
    syncAutoplay(true);
    if (shouldAnnounce) {
      announce(`Switched screenshot preview to ${nextTheme} theme`);
    }
  };

  const setPalette = (nextPalette) => {
    if (nextPalette === activePalette || !paletteFrame || !paletteDarkImg || !paletteLightImg) return;
    const key = paletteAttr(nextPalette);
    const nextDarkSrc = paletteDarkImg.dataset[key];
    const nextLightSrc = paletteLightImg.dataset[key];
    if (!nextDarkSrc || !nextLightSrc) return;

    const outgoingSrc = activeTheme === "light" ? paletteLightImg.src : paletteDarkImg.src;
    activePalette = nextPalette;
    for (const btn of paletteButtons) {
      btn.setAttribute("aria-pressed", String(btn.dataset.showcasePalette === nextPalette));
    }
    for (const ctrl of trackControllers) ctrl.measure(true);
    syncAutoplay(true);

    const reduced = reducedMotionQuery.matches;
    const commitSwap = () => {
      if (activePalette !== nextPalette) return;
      if (palettePrevImg && !reduced) {
        palettePrevImg.src = outgoingSrc;
      }
      paletteDarkImg.src = nextDarkSrc;
      paletteLightImg.src = nextLightSrc;
      if (!reduced) {
        clearTimeout(paletteTimer);
        paletteFrame.dataset.paletteWiping = "false";
        void paletteFrame.offsetWidth;
        paletteFrame.dataset.paletteWiping = "true";
        paletteTimer = window.setTimeout(() => {
          paletteFrame.dataset.paletteWiping = "false";
        }, 540);
      }
      announce(`Previewing ${nextPalette.replace("-", " ")} palette`);
    };

    const activeNextSrc = activeTheme === "light" ? nextLightSrc : nextDarkSrc;
    const preload = new Image();
    preload.decoding = "async";
    preload.src = activeNextSrc;
    if (typeof preload.decode === "function") {
      preload.decode().then(commitSwap, commitSwap);
    } else {
      preload.addEventListener("load", commitSwap, { once: true });
      preload.addEventListener("error", commitSwap, { once: true });
    }
  };

  for (const btn of slideButtons) {
    btn.addEventListener("click", () => renderSlide(Number(btn.dataset.showcaseSlide), true, true));
  }
  bindSegKeyboard(slideButtons, (btn) => renderSlide(Number(btn.dataset.showcaseSlide), true, true));
  for (let i = 0; i < slideButtons.length; i++) {
    slideButtons[i].addEventListener("keydown", (ev) => {
      if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
        ev.preventDefault();
        const next = (i + (ev.key === "ArrowDown" ? 1 : -1) + slideButtons.length) % slideButtons.length;
        slideButtons[next].focus();
        renderSlide(Number(slideButtons[next].dataset.showcaseSlide), true, true);
      }
    });
  }

  for (const btn of themeButtons) {
    btn.addEventListener("click", () => setTheme(btn.dataset.showcaseThemeBtn || "dark", true));
  }
  bindSegKeyboard(themeButtons, (btn) => setTheme(btn.dataset.showcaseThemeBtn || "dark", true));

  for (const btn of paletteButtons) {
    btn.addEventListener("click", () => setPalette(btn.dataset.showcasePalette || "hononeko"));
  }
  bindSegKeyboard(paletteButtons, (btn) => setPalette(btn.dataset.showcasePalette || "hononeko"));

  prevBtn?.addEventListener("click", () => renderSlide(activeSlide - 1, true, true, "prev"));
  nextBtn?.addEventListener("click", () => renderSlide(activeSlide + 1, true, true, "next"));

  autoplayBtn?.addEventListener("click", () => {
    userPaused = !userPaused;
    syncAutoplay(false);
    announce(userPaused ? "Automatic screenshot tour paused" : "Automatic screenshot tour resumed");
  });

  showcase.addEventListener("pointerenter", (ev) => {
    if (ev.pointerType === "mouse") {
      hoverPaused = true;
      syncAutoplay(false);
    }
  });
  showcase.addEventListener("pointerleave", (ev) => {
    if (ev.pointerType === "mouse") {
      hoverPaused = false;
      syncAutoplay(false);
    }
  });
  showcase.addEventListener("focusin", () => {
    focusPaused = true;
    syncAutoplay(false);
  });
  showcase.addEventListener("focusout", (ev) => {
    if (!showcase.contains(ev.relatedTarget)) {
      focusPaused = false;
      syncAutoplay(false);
    }
  });
  document.addEventListener("visibilitychange", () => {
    pageVisible = document.visibilityState !== "hidden";
    syncAutoplay(false);
  });
  if (typeof IntersectionObserver === "function") {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          inView = entry.isIntersecting;
          syncAutoplay(false);
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(showcase);
  }

  // Horizontal touch swipe on the showcase stage
  if (stage) {
    let swipeStartX = 0;
    let swipeStartY = 0;
    let swiping = false;
    stage.addEventListener(
      "touchstart",
      (ev) => {
        if (ev.touches.length !== 1) return;
        swipeStartX = ev.touches[0].clientX;
        swipeStartY = ev.touches[0].clientY;
        swiping = true;
      },
      { passive: true },
    );
    stage.addEventListener(
      "touchend",
      (ev) => {
        if (!swiping || ev.changedTouches.length !== 1) return;
        swiping = false;
        const dx = ev.changedTouches[0].clientX - swipeStartX;
        const dy = ev.changedTouches[0].clientY - swipeStartY;
        if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          const dir = dx < 0 ? "next" : "prev";
          renderSlide(dx < 0 ? activeSlide + 1 : activeSlide - 1, true, true, dir);
        }
      },
      { passive: true },
    );
  }

  renderSlide(0, false, false);
}

// Open a collapsible <details> section automatically when linked directly via URL hash.
const hashReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const openHashedDetails = (shouldScroll = false) => {
  const id = window.location.hash.slice(1);
  if (!id) return;
  const target = document.getElementById(id);
  if (target instanceof HTMLDetailsElement) {
    openDrawerWithoutFollow(target);
    if (shouldScroll) {
      requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: hashReducedMotion.matches ? "instant" : "smooth" });
      });
    }
  }
};
openHashedDetails(false);
window.addEventListener("hashchange", () => openHashedDetails(true));

// Smoothly scroll the viewport along with expanding FAQ, import, and feature collapsibles without pushing the header off-screen.
const disclosureDrawers = [...document.querySelectorAll(".faq-item, .feat-card")];

const featuresToggle = document.querySelector("[data-features-toggle]");
if (featuresToggle) {
  const featCards = [...document.querySelectorAll(".feat-card")];
  const syncToggle = () => {
    const allOpen = featCards.length > 0 && featCards.every((card) => card.open);
    featuresToggle.setAttribute("aria-pressed", String(allOpen));
    featuresToggle.textContent = allOpen ? "Collapse all" : "Expand all";
  };
  featuresToggle.addEventListener("click", () => {
    const nextOpen = featuresToggle.getAttribute("aria-pressed") !== "true";
    suppressDrawerScroll = true;
    for (const card of featCards) card.open = nextOpen;
    syncToggle();
    announce(nextOpen ? "All feature details expanded" : "All feature details collapsed");
    setTimeout(() => {
      suppressDrawerScroll = false;
    }, 0);
  });
  for (const card of featCards) card.addEventListener("toggle", syncToggle);
  syncToggle();
}

if (disclosureDrawers.length > 0) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const TOP_MARGIN = 24;
  const BOTTOM_MARGIN = 96;
  const FOLLOW_MS = 380;

  let activeRaf = 0;
  let stopTracking = null;

  const cancelFollow = () => {
    if (activeRaf) {
      cancelAnimationFrame(activeRaf);
      activeRaf = 0;
    }
    if (stopTracking) {
      stopTracking();
      stopTracking = null;
    }
  };

  const supportsSmoothDetails =
    typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("interpolate-size", "allow-keywords");

  const nudgeIntoView = (details, behavior = "instant") => {
    const topMargin =
      window.matchMedia("(max-width: 1020px)").matches && document.querySelector(".api-rail") ? 76 : TOP_MARGIN;
    const rect = details.getBoundingClientRect();
    const overflowBottom = rect.bottom + BOTTOM_MARGIN - window.innerHeight;
    const maxScrollDown = Math.max(0, rect.top - topMargin);
    const delta = Math.min(overflowBottom, maxScrollDown);
    if (delta > 0.5) {
      window.scrollBy({ top: delta, behavior });
    }
  };

  for (const details of disclosureDrawers) {
    details.addEventListener("toggle", () => {
      cancelFollow();
      if (!details.open || suppressDrawerScroll) return;

      if (reducedMotion.matches || !supportsSmoothDetails) {
        const behavior = reducedMotion.matches ? "instant" : "smooth";
        activeRaf = requestAnimationFrame(() => {
          activeRaf = 0;
          nudgeIntoView(details, behavior);
        });
        return;
      }

      const start = performance.now();
      const onUserScroll = () => cancelFollow();
      window.addEventListener("wheel", onUserScroll, { passive: true, once: true });
      window.addEventListener("touchstart", onUserScroll, { passive: true, once: true });
      stopTracking = () => {
        window.removeEventListener("wheel", onUserScroll);
        window.removeEventListener("touchstart", onUserScroll);
      };

      const step = (now) => {
        if (!details.open) {
          cancelFollow();
          return;
        }
        nudgeIntoView(details);
        if (now - start < FOLLOW_MS) {
          activeRaf = requestAnimationFrame(step);
        } else {
          cancelFollow();
        }
      };
      activeRaf = requestAnimationFrame(step);
    });
  }
}

// Floating Back-to-Top button (Miru MRU-271): appears softly on long scrollable pages.
(() => {
  const MIN_SCROLLABLE_PX = 600;
  const MIN_SHOW_OFFSET_PX = 400;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "back-to-top";
  btn.dataset.visible = "false";
  btn.setAttribute("aria-label", "Back to top");
  btn.setAttribute("title", "Back to top");
  btn.setAttribute("aria-hidden", "true");
  btn.tabIndex = -1;

  const svgNs = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNs, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "18");
  svg.setAttribute("height", "18");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2.25");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  const stem = document.createElementNS(svgNs, "path");
  stem.setAttribute("d", "M12 19V5");
  const head = document.createElementNS(svgNs, "path");
  head.setAttribute("d", "m5 12 7-7 7 7");
  svg.append(stem, head);
  btn.append(svg);
  document.body.append(btn);

  let rafPending = false;
  let visible = false;

  const evaluate = () => {
    const doc = document.documentElement;
    const clientHeight = doc.clientHeight || window.innerHeight || 0;
    const maxScroll = Math.max(0, (doc.scrollHeight || 0) - clientHeight);
    const nextVisible =
      maxScroll >= MIN_SCROLLABLE_PX &&
      window.scrollY >= Math.max(MIN_SHOW_OFFSET_PX, Math.round(clientHeight * 0.6));
    if (nextVisible === visible) return;
    visible = nextVisible;
    btn.dataset.visible = String(visible);
    btn.tabIndex = visible ? 0 : -1;
    if (visible) {
      btn.removeAttribute("aria-hidden");
    } else {
      btn.setAttribute("aria-hidden", "true");
    }
  };

  const schedule = () => {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      evaluate();
    });
  };

  btn.addEventListener("click", (event) => {
    window.scrollTo({
      top: 0,
      behavior: reducedMotion.matches ? "instant" : "smooth",
    });
    if (event.detail === 0) {
      const main = document.querySelector("main");
      if (main) {
        if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
        main.focus({ preventScroll: true });
      }
    }
  });

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  if ("ResizeObserver" in window) {
    new ResizeObserver(schedule).observe(document.documentElement);
  }
  evaluate();
})();
