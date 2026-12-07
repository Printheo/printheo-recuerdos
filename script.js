/* ============================================================
   PRINTHEO RECUERDOS · Interacciones
   - Menú móvil accesible
   - Navegación activa y sombra de cabecera
   - Animaciones de aparición
   - Reproductor de las muestras en video (MP4 local o YouTube)
   ============================================================ */

(function () {
  "use strict";

  document.documentElement.classList.add("js");

  /* ---------- Año dinámico ---------- */

  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Cabecera y navegación activa ---------- */

  const header = document.getElementById("site-header");
  const navLinks = Array.from(document.querySelectorAll(".nav a"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  let ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
      document.body.classList.toggle("has-scrolled", window.scrollY > 260);

      const marker = window.scrollY + 150;
      let current = null;
      sections.forEach(function (section) {
        if (section.offsetTop <= marker) current = section;
      });

      navLinks.forEach(function (link) {
        const target = current ? "#" + current.id : "";
        if (target && link.getAttribute("href") === target) {
          link.setAttribute("aria-current", "true");
        } else {
          link.removeAttribute("aria-current");
        }
      });

      ticking = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Menú móvil ---------- */

  const menu = document.getElementById("mobile-menu");
  const menuToggle = document.querySelector(".menu-toggle");

  function focusableIn(container) {
    return Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter(function (el) {
      return el.offsetParent !== null;
    });
  }

  function openMenu() {
    if (!menu || !menuToggle) return;
    menu.removeAttribute("inert");
    menu.classList.add("is-open");
    menuToggle.setAttribute("aria-expanded", "true");
    document.body.classList.add("no-scroll");
    const closeButton = menu.querySelector(".mobile-menu__close");
    if (closeButton) {
      // El panel sale de `inert` y de `visibility: hidden` en este mismo
      // instante; damos un instante para que el navegador lo haga focusable.
      window.setTimeout(function () {
        closeButton.focus();
      }, 120);
    }
  }

  function closeMenu(returnFocus) {
    if (!menu || !menuToggle) return;
    const wasOpen = menu.classList.contains("is-open");
    menu.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("no-scroll");
    if (wasOpen && returnFocus !== false) menuToggle.focus();
    window.setTimeout(function () {
      if (!menu.classList.contains("is-open")) menu.setAttribute("inert", "");
    }, 320);
  }

  if (menu && menuToggle) {
    menuToggle.addEventListener("click", function () {
      if (menu.classList.contains("is-open")) closeMenu();
      else openMenu();
    });

    menu.querySelectorAll("[data-close-menu]").forEach(function (element) {
      element.addEventListener("click", function () {
        closeMenu();
      });
    });

    menu.querySelectorAll(".mobile-menu__nav a, .mobile-menu__footer .wa-link").forEach(function (link) {
      link.addEventListener("click", function () {
        closeMenu(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (!menu.classList.contains("is-open")) return;

      if (event.key === "Escape") {
        closeMenu();
        return;
      }

      if (event.key !== "Tab") return;

      const focusables = focusableIn(menu);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1060) closeMenu(false);
    });
  }

  /* ---------- Aparición suave al hacer scroll ---------- */

  const revealItems = Array.from(document.querySelectorAll(".reveal"));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  } else {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
    );

    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  }

  /* ---------- Reproductor de muestras ---------- */

  const dialog = document.getElementById("video-dialog");
  const dialogFrame = document.getElementById("video-dialog-frame");
  const dialogTitle = document.getElementById("video-dialog-title");
  const dialogKicker = document.getElementById("video-dialog-kicker");
  const dialogDesc = document.getElementById("video-dialog-desc");
  const closeDialogButton = dialog ? dialog.querySelector("[data-close-video]") : null;
  const cards = Array.from(document.querySelectorAll(".video-card"));
  const toast = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 4200);
  }

  function youtubeId(value) {
    if (!value) return "";
    const clean = value.trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(clean)) return clean;

    try {
      const url = new URL(clean);
      if (url.hostname.includes("youtu.be")) {
        return url.pathname.split("/").filter(Boolean)[0] || "";
      }
      if (url.hostname.includes("youtube.com")) {
        if (url.searchParams.get("v")) return url.searchParams.get("v");
        const parts = url.pathname.split("/").filter(Boolean);
        const marker = parts.findIndex(function (part) {
          return part === "embed" || part === "shorts" || part === "live";
        });
        if (marker !== -1 && parts[marker + 1]) return parts[marker + 1];
      }
    } catch (error) {
      return "";
    }

    return "";
  }

  function closeDialog() {
    if (!dialog || !dialog.open) return;
    dialog.close();
  }

  function prepareYoutubeCards() {
    cards.forEach(function (card) {
      const id = youtubeId(card.dataset.youtube);
      if (!id) return;

      const button = card.querySelector(".video-card__button");
      const media = card.querySelector(".video-card__media");
      if (!button || !media) return;

      let thumb = media.querySelector(".video-card__thumb");
      if (!thumb) {
        thumb = document.createElement("img");
        thumb.className = "video-card__thumb";
        media.insertBefore(thumb, media.firstChild);
      }

      thumb.src = "https://i.ytimg.com/vi/" + id + "/maxresdefault.jpg";
      thumb.alt = "Portada de " + (card.dataset.title || "la muestra");
      thumb.width = 900;
      thumb.height = 637;
      thumb.loading = "lazy";
      thumb.decoding = "async";
      thumb.addEventListener("error", function () {
        if (thumb.src.includes("maxresdefault")) {
          thumb.src = "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg";
        }
      });

      const placeholder = media.querySelector(".video-card__placeholder");
      if (placeholder) placeholder.remove();

      const badge = media.querySelector(".video-card__badge");
      if (badge) badge.textContent = card.dataset.duration || "Video";

      card.classList.remove("video-card--pending");
      button.disabled = false;
      button.setAttribute(
        "aria-label",
        "Reproducir " + (card.dataset.title || "muestra") + " en esta página"
      );
    });
  }

  function openCard(card) {
    if (!dialog || !dialogFrame) return;

    const localVideo = card.dataset.video || "";
    const id = youtubeId(card.dataset.youtube);

    if (!localVideo && !id) {
      showToast("Esta muestra estará disponible próximamente.");
      return;
    }

    if (dialogTitle) dialogTitle.textContent = card.dataset.title || "Muestra";
    if (dialogKicker) dialogKicker.textContent = card.dataset.subtitle || "Canción personalizada";
    if (dialogDesc) dialogDesc.textContent = card.dataset.description || "";

    dialogFrame.innerHTML = "";

    if (localVideo) {
      const video = document.createElement("video");
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.preload = "metadata";
      if (card.dataset.poster) video.poster = card.dataset.poster;
      video.setAttribute("aria-label", card.dataset.title || "Video de muestra");

      const source = document.createElement("source");
      source.src = localVideo;
      source.type = "video/mp4";
      video.appendChild(source);
      dialogFrame.appendChild(video);

      video.addEventListener("error", function () {
        showToast("No pudimos cargar este video. Revisa tu conexión o escríbenos por WhatsApp.");
      });

      if (typeof dialog.showModal === "function") {
        if (!dialog.open) dialog.showModal();
      } else {
        window.open(localVideo, "_blank", "noopener");
        return;
      }

      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(function () {
          /* El navegador puede pedir un toque adicional; los controles nativos quedan visibles. */
        });
      }
    } else {
      const iframe = document.createElement("iframe");
      iframe.src =
        "https://www.youtube-nocookie.com/embed/" +
        id +
        "?autoplay=1&rel=0&modestbranding=1&playsinline=1";
      iframe.title = card.dataset.title || "Video de muestra";
      iframe.allow =
        "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; webview";
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      dialogFrame.appendChild(iframe);

      if (typeof dialog.showModal === "function") {
        if (!dialog.open) dialog.showModal();
      } else {
        window.open(
          "https://www.youtube.com/watch?v=" + encodeURIComponent(id),
          "_blank",
          "noopener"
        );
        return;
      }
    }

    document.body.classList.add("no-scroll");
    if (closeDialogButton) closeDialogButton.focus();
  }

  if (dialog) {
    cards.forEach(function (card) {
      const button = card.querySelector(".video-card__button");
      if (!button) return;
      button.addEventListener("click", function () {
        openCard(card);
      });
    });

    if (closeDialogButton) {
      closeDialogButton.addEventListener("click", closeDialog);
    }

    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) closeDialog();
    });

    dialog.addEventListener("close", function () {
      if (dialogFrame) dialogFrame.innerHTML = "";
      document.body.classList.remove("no-scroll");
    });

    dialog.addEventListener("cancel", function () {
      document.body.classList.remove("no-scroll");
    });
  }

  prepareYoutubeCards();
})();
