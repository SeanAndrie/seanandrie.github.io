(() => {
  const root = document.documentElement;
  const toggle = document.querySelector("[data-theme-toggle]");
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const header = document.querySelector("[data-site-header]");
  const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");

  const storage = {
    get() {
      try {
        return localStorage.getItem("theme");
      } catch (error) {
        return null;
      }
    },
    set(value) {
      try {
        localStorage.setItem("theme", value);
      } catch (error) {
        // Storage can be unavailable in private browsing; the toggle still works for this visit.
      }
    },
  };

  function applyTheme(theme) {
    root.dataset.theme = theme;

    if (themeMeta) {
      themeMeta.setAttribute("content", theme === "dark" ? "#252525" : "#ffffff");
    }

    if (toggle) {
      const next = theme === "dark" ? "light" : "dark";
      const label = `Switch to ${next} theme`;
      toggle.setAttribute("aria-label", label);
      toggle.setAttribute("title", label);
    }
  }

  applyTheme(root.dataset.theme === "dark" ? "dark" : "light");

  if (toggle) {
    toggle.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      storage.set(next);
      applyTheme(next);
    });
  }

  function followSystemTheme(event) {
    if (!storage.get()) {
      applyTheme(event.matches ? "dark" : "light");
    }
  }

  if (typeof colorScheme.addEventListener === "function") {
    colorScheme.addEventListener("change", followSystemTheme);
  } else if (typeof colorScheme.addListener === "function") {
    colorScheme.addListener(followSystemTheme);
  }

  document.querySelectorAll("[data-year]").forEach((year) => {
    year.textContent = String(new Date().getFullYear());
  });

  // Keep anchor targets clear of the sticky header, including when the mobile nav wraps.
  if (header) {
    const setHeaderHeight = () => {
      const height = Math.ceil(header.getBoundingClientRect().height);
      root.style.setProperty("--header-h", `${height}px`);
    };

    setHeaderHeight();

    if ("ResizeObserver" in window) {
      new ResizeObserver(setHeaderHeight).observe(header);
    } else {
      window.addEventListener("resize", setHeaderHeight);
    }
  }

  // Highlight the section currently in view.
  const navLinks = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
  const sections = navLinks
    .map((link) => document.querySelector(link.hash))
    .filter(Boolean);

  if (sections.length) {
    let queued = false;

    const updateActiveSection = () => {
      queued = false;

      const headerHeight = header ? header.getBoundingClientRect().height : 0;
      const threshold = headerHeight + Math.min(180, window.innerHeight * 0.25);
      const atPageEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      let activeId = null;

      sections.forEach((section) => {
        if (section.getBoundingClientRect().top <= threshold) {
          activeId = section.id;
        }
      });

      if (atPageEnd) {
        activeId = sections[sections.length - 1].id;
      }

      navLinks.forEach((link) => {
        if (activeId && link.hash === `#${activeId}`) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };

    const requestUpdate = () => {
      if (!queued) {
        queued = true;
        window.requestAnimationFrame(updateActiveSection);
      }
    };

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    window.addEventListener("hashchange", requestUpdate);
    updateActiveSection();
  }
})();
