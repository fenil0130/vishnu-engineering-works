function initMenu() {
  const menuToggle = document.querySelector(".menu-toggle");

  if (!menuToggle) {
    return;
  }

  const sidebar = document.querySelector(".sidebar");
  const overlay = document.querySelector(".sidebar-overlay");

  function setMenuOpen(isOpen, restoreFocus = false) {
    menuToggle.classList.toggle("is-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu",
    );
    sidebar.classList.toggle("is-open", isOpen);
    sidebar.setAttribute("aria-hidden", String(!isOpen));
    overlay.classList.toggle("is-visible", isOpen);
    overlay.setAttribute("aria-hidden", String(!isOpen));
    overlay.tabIndex = isOpen ? 0 : -1;
    document.body.classList.toggle("menu-open", isOpen);

    if (isOpen) {
      sidebar.querySelector("a").focus();
    } else if (restoreFocus) {
      menuToggle.focus();
    }
  }

  menuToggle.addEventListener("click", () => {
    setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
  });
  overlay.addEventListener("click", () => setMenuOpen(false, true));
  sidebar.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });
  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      menuToggle.getAttribute("aria-expanded") === "true"
    ) {
      setMenuOpen(false, true);
    }
  });
}

function initReveal() {
  document.documentElement.classList.add("drawing-ready");

  const revealTargets = document.querySelectorAll(
    ".reveal-on-scroll, .service-item",
  );
  if (!revealTargets.length) {
    return;
  }

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  if (!("IntersectionObserver" in window) || prefersReducedMotion) {
    revealTargets.forEach((target) => target.classList.add("is-visible"));
    return;
  }

  document.documentElement.classList.add("reveal-ready");
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -24px 0px" },
  );
  revealTargets.forEach((target) => revealObserver.observe(target));
}

function initHeroDrawing() {
  const moldStage = document.querySelector(".mold-stage");
  if (!moldStage || !("IntersectionObserver" in window)) {
    return;
  }

  const moldObserver = new IntersectionObserver(
    ([entry]) => {
      moldStage.classList.toggle("is-open", entry.isIntersecting);
    },
    { threshold: 0.35 },
  );
  moldObserver.observe(moldStage);
}

function initSectionNavigation() {
  const header = document.querySelector(".site-header");
  if (!header) {
    return;
  }

  const sectionLinks = document.querySelectorAll(
    '.nav-menus a[href^="#"], .sidebar a[href^="#"]',
  );
  const sections = Array.from(
    document.querySelectorAll("#home, #about, #services, #gallery, #contact"),
  );
  let scrollScheduled = false;

  function updateHeader() {
    if (sections.length) {
      const activeSection = sections.reduce((active, section) => {
        return section.getBoundingClientRect().top <= header.offsetHeight + 24
          ? section
          : active;
      }, sections[0]);

      sectionLinks.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${activeSection.id}`;
        link.classList.toggle("is-active", isActive);
        if (isActive) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    }

    scrollScheduled = false;
  }

  function scheduleHeaderUpdate() {
    if (scrollScheduled) {
      return;
    }

    scrollScheduled = true;
    window.requestAnimationFrame(updateHeader);
  }

  window.addEventListener("scroll", scheduleHeaderUpdate, { passive: true });
  window.addEventListener("resize", scheduleHeaderUpdate);
  updateHeader();
}

function initLightbox() {
  const lightboxes = Array.from(document.querySelectorAll(".lightbox"));
  if (!lightboxes.length) {
    return;
  }

  const isPortfolioPage = document.body.classList.contains("portfolio-page");
  const useIconControls =
    isPortfolioPage || document.body.classList.contains("home-page");
  let lockedScrollY = 0;

  function getActiveLightbox() {
    return lightboxes.find(
      (lightbox) =>
        lightbox.id === window.location.hash.slice(1) &&
        !lightbox.classList.contains("is-closed"),
    );
  }

  function syncPortfolioLightbox() {
    if (!isPortfolioPage) {
      return;
    }

    const activeLightbox = getActiveLightbox();
    lightboxes.forEach((lightbox) => {
      lightbox.classList.toggle("is-open", lightbox === activeLightbox);
    });

    if (activeLightbox && !document.body.classList.contains("lightbox-open")) {
      lockedScrollY = window.scrollY;
      document.body.classList.add("lightbox-open");
      document.body.style.top = `-${lockedScrollY}px`;
    } else if (
      !activeLightbox &&
      document.body.classList.contains("lightbox-open")
    ) {
      document.body.classList.remove("lightbox-open");
      document.body.style.removeProperty("top");
      window.scrollTo(0, lockedScrollY);
    }

    if (activeLightbox) {
      const activeIndex = lightboxes.indexOf(activeLightbox);
      activeLightbox
        .querySelector(".lightbox-counter")
        .replaceChildren(
          document.createTextNode(`${activeIndex + 1} / ${lightboxes.length}`),
        );
      activeLightbox.setAttribute(
        "aria-label",
        `Photo ${activeIndex + 1} of ${lightboxes.length}`,
      );
    }
  }

  function openPortfolioLightbox(id, focusSelector = ".lightbox-close") {
    const target = document.getElementById(id);
    if (!target || !target.classList.contains("lightbox")) {
      return;
    }

    target.classList.remove("is-closed");
    if (window.location.hash !== `#${id}`) {
      window.history.pushState(null, "", `#${id}`);
    }
    syncPortfolioLightbox();
    target.querySelector(focusSelector).focus({ preventScroll: true });
  }

  function closeLightbox() {
    const activeLightbox = getActiveLightbox();
    if (!activeLightbox) {
      return;
    }

    activeLightbox.classList.add("is-closed");
    const opener = document.querySelector(
      `.portfolio-gallery a[href="#${activeLightbox.id}"], .gallery-grid a[href="#${activeLightbox.id}"]`,
    );
    window.history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search,
    );
    syncPortfolioLightbox();
    if (opener) {
      opener.focus({ preventScroll: true });
    }
  }

  function addLightboxControls(lightbox, index) {
    const previousId =
      lightboxes[(index - 1 + lightboxes.length) % lightboxes.length].id;
    const nextId = lightboxes[(index + 1) % lightboxes.length].id;
    const previous = document.createElement(isPortfolioPage ? "button" : "a");
    const next = document.createElement(isPortfolioPage ? "button" : "a");
    const close = lightbox.querySelector(".lightbox-close");
    close.setAttribute("aria-label", "Close image");

    previous.className = "lightbox-prev";
    previous.setAttribute("aria-label", "Previous image");
    next.className = "lightbox-next";
    next.setAttribute("aria-label", "Next image");

    if (useIconControls) {
      if (isPortfolioPage) {
        previous.type = "button";
        next.type = "button";
        previous.addEventListener("click", () =>
          openPortfolioLightbox(previousId, ".lightbox-prev"),
        );
        next.addEventListener("click", () =>
          openPortfolioLightbox(nextId, ".lightbox-next"),
        );

        const counter = document.createElement("span");
        counter.className = "lightbox-counter";
        counter.setAttribute("aria-live", "polite");
        counter.setAttribute("aria-atomic", "true");
        lightbox.append(counter);
      } else {
        previous.href = `#${previousId}`;
        next.href = `#${nextId}`;
      }

      close.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
      previous.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>';
      next.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
    } else {
      previous.href = `#${previousId}`;
      previous.textContent = "Previous";
      next.href = `#${nextId}`;
      next.textContent = "Next";
    }

    lightbox.append(previous, next);
    close.addEventListener("click", (event) => {
      event.preventDefault();
      closeLightbox();
    });
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });

    let touchStart = null;
    lightbox.addEventListener(
      "touchstart",
      (event) => {
        if (event.touches.length === 1) {
          touchStart = {
            x: event.touches[0].clientX,
            y: event.touches[0].clientY,
          };
        }
      },
      { passive: true },
    );
    lightbox.addEventListener(
      "touchend",
      (event) => {
        if (!touchStart || !event.changedTouches.length) {
          return;
        }

        const deltaX = event.changedTouches[0].clientX - touchStart.x;
        const deltaY = event.changedTouches[0].clientY - touchStart.y;
        touchStart = null;
        if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY)) {
          if (isPortfolioPage) {
            openPortfolioLightbox(deltaX < 0 ? nextId : previousId);
          } else {
            window.location.hash = deltaX < 0 ? nextId : previousId;
          }
        }
      },
      { passive: true },
    );
  }

  function addGalleryIcons() {
    const thumbnails = document.querySelectorAll(
      isPortfolioPage
        ? '.portfolio-gallery a[href^="#img"]'
        : '.home-page .gallery-grid a[href^="#home-img"]',
    );

    thumbnails.forEach((opener) => {
      const icon = document.createElement("span");
      icon.className = "gallery-expand-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.innerHTML =
        '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg>';
      opener.append(icon);

      if (isPortfolioPage) {
        opener.addEventListener("click", (event) => {
          event.preventDefault();
          openPortfolioLightbox(opener.hash.slice(1));
        });
      }
    });
  }

  function handleLightboxKeys(event) {
    const activeLightbox = getActiveLightbox();
    if (!activeLightbox) {
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      closeLightbox();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      activeLightbox.querySelector(".lightbox-prev").click();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      activeLightbox.querySelector(".lightbox-next").click();
    }
  }

  lightboxes.forEach(addLightboxControls);
  addGalleryIcons();
  window.addEventListener("hashchange", () => {
    const target = document.getElementById(window.location.hash.slice(1));
    if (target && target.classList.contains("lightbox")) {
      target.classList.remove("is-closed");
    }
    syncPortfolioLightbox();
  });
  document.addEventListener("keydown", handleLightboxKeys);
  syncPortfolioLightbox();
}

function initForm() {
  const contactForm = document.querySelector(".needs-validation");
  if (!contactForm) {
    return;
  }

  const requiredFields = Array.from(
    contactForm.querySelectorAll("input[required], textarea[required]"),
  );
  const submitButton = contactForm.querySelector('button[type="submit"]');
  const requiredMessages = {
    "full-name": "Please enter your full name.",
    phone: "Please enter your phone number.",
    email: "Please enter your email address.",
    message: "Please enter your message.",
  };

  function validateField(field) {
    const error = document.getElementById(
      field.getAttribute("aria-describedby"),
    );
    let message = "";

    if (!field.value.trim()) {
      message = requiredMessages[field.id] || "This field is required.";
    } else if (!field.checkValidity()) {
      message =
        field.type === "email"
          ? "Please enter a valid email address."
          : "Please check this field.";
    }

    field.setAttribute("aria-invalid", String(Boolean(message)));
    error.textContent = message;
    return !message;
  }

  function handleSubmit(event) {
    const invalidFields = requiredFields.filter(
      (field) => !validateField(field),
    );

    if (invalidFields.length) {
      event.preventDefault();
      invalidFields[0].focus();
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Sending...";
    submitButton.setAttribute("aria-busy", "true");
  }

  requiredFields.forEach((field) => {
    field.addEventListener("blur", () => validateField(field));
    field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true") {
        validateField(field);
      }
    });
  });
  contactForm.addEventListener("submit", handleSubmit);
}

initMenu();
initReveal();
initHeroDrawing();
initSectionNavigation();
initLightbox();
initForm();
