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

  /* ---------- Video de bienvenida ---------- */

  const introVideoSection = document.getElementById("inicio");
  const introVideo = document.getElementById("intro-video");

  if (introVideoSection && introVideo) {
    const introCloseButtons = Array.from(document.querySelectorAll("[data-video-close]"));
    const introGestureEvents = ["pointerdown", "touchstart", "click", "keydown", "wheel", "scroll"];
    let introClosed = false;
    let waitingForUnmuteGesture = false;

    function isIntroCloseTarget(target) {
      return !!(target && typeof target.closest === "function" && target.closest("[data-video-close]"));
    }

    function removeIntroGestureListeners() {
      introGestureEvents.forEach(function (type) {
        window.removeEventListener(type, handleFirstIntroGesture, true);
      });
    }

    function handleFirstIntroGesture(event) {
      if (!waitingForUnmuteGesture || introClosed) return;
      if (isIntroCloseTarget(event.target)) return;
      if (event.type === "keydown" && event.key === "Escape") return;

      waitingForUnmuteGesture = false;
      removeIntroGestureListeners();
      if (introVideo.volume === 0) introVideo.volume = 1;
      introVideo.muted = false;
      if (introVideo.paused && !introVideo.ended) {
        const attempt = introVideo.play();
        if (attempt && typeof attempt.catch === "function") {
          attempt.catch(function () {});
        }
      }
    }

    function armIntroUnmuteGesture() {
      if (waitingForUnmuteGesture || introClosed) return;
      waitingForUnmuteGesture = true;
      introGestureEvents.forEach(function (type) {
        window.addEventListener(type, handleFirstIntroGesture, { capture: true, passive: true });
      });
    }

    function playIntroVideo() {
      if (reduceMotion || introClosed) return;
      if (introVideo.volume === 0) introVideo.volume = 1;
      introVideo.muted = false;

      const attempt = introVideo.play();
      if (attempt && typeof attempt.catch === "function") {
        attempt.catch(function () {
          if (introClosed) return;
          /* El navegador bloqueó el autoplay con sonido: arranca en silencio y
             se activa el audio con el primer clic, toque, tecla o desplazamiento. */
          introVideo.muted = true;
          const fallback = introVideo.play();
          if (fallback && typeof fallback.catch === "function") {
            fallback.catch(function () {});
          }
          armIntroUnmuteGesture();
        });
      }
    }

    function closeIntroVideo() {
      introClosed = true;
      waitingForUnmuteGesture = false;
      removeIntroGestureListeners();
      introVideo.pause();
      try {
        introVideo.currentTime = 0;
      } catch (error) {
        /* Si el video aún no cargó, no hay posición que reiniciar. */
      }
      introVideoSection.hidden = true;
      const hero = document.getElementById("hero");
      if (hero) {
        /* El enlace "ir al inicio" debe seguir funcionando aunque el video esté oculto. */
        if (introVideoSection.id === "inicio") {
          introVideoSection.removeAttribute("id");
        }
        hero.id = "inicio";
        hero.setAttribute("tabindex", "-1");
        hero.focus({ preventScroll: true });
      }
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }

    introCloseButtons.forEach(function (button) {
      button.addEventListener("click", closeIntroVideo);
    });

    introVideoSection.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeIntroVideo();
    });

    /* Si se activa el sonido desde los controles nativos, ya no hace falta el gesto. */
    introVideo.addEventListener("volumechange", function () {
      if (!introVideo.muted && waitingForUnmuteGesture) {
        waitingForUnmuteGesture = false;
        removeIntroGestureListeners();
      }
    });

    playIntroVideo();
  }

  /* ---------- Formulario de pedido ---------- */

  /*
   * Entrega de los pedidos:
   * 1) Crea una clave gratuita en https://web3forms.com con el correo
   *    regala.cancion.vida@gmail.com y pégala en `web3formsKey`.
   * 2) Si queda vacía, el formulario usa FormSubmit.co, que no requiere
   *    configuración pero exige activar el correo la primera vez que llega
   *    un pedido (revisa la bandeja de entrada y haz clic en el enlace).
   */
  const ORDER_CONFIG = {
    web3formsKey: "",
    fallbackEmail: "regala.cancion.vida@gmail.com",
    whatsapp: "56987326010"
  };

  const orderForm = document.getElementById("order-form");

  if (orderForm) {
    const successPanel = document.getElementById("order-success");
    const statusEl = orderForm.querySelector("[data-status]");
    const submitBtn = orderForm.querySelector("[data-submit]");
    const newOrderBtn = document.getElementById("order-new");
    const honey = orderForm.querySelector('[name="_honey"]');
    const promoDetail = document.getElementById("of-promo-detail");
    const PROMO_DETAILS = {
      "Regalo Musical · $15.000": "Canción + cuadro A4 con foto y QR + 5 imanes + tarjeta de dedicatoria.",
      "Recuerdos Impresos · $10.000": "100 fotos impresas de 10 × 15 cm."
    };
    const DRAFT_KEY = "printheo-lead-draft-v2";
    let saveTimer = null;

    function fieldOf(control) {
      return control.closest(".field");
    }

    function setError(control, message) {
      const field = fieldOf(control);
      if (!field) return;
      field.classList.toggle("has-error", Boolean(message));
      if (control.type !== "radio" && control.type !== "checkbox") {
        control.setAttribute("aria-invalid", message ? "true" : "false");
      }
      const errorEl = field.querySelector("[data-error]");
      if (errorEl) errorEl.textContent = message || "";
    }

    function validateControl(control) {
      if (!control || !control.name) return true;

      const value = (control.value || "").trim();

      if (control.type === "checkbox") {
        if (!control.required) {
          setError(control, "");
          return true;
        }
        setError(control, control.checked ? "" : control.dataset.msg || "Marca esta casilla.");
        return control.checked;
      }

      if (control.required && !value) {
        setError(control, control.dataset.msg || "Este campo es obligatorio.");
        return false;
      }

      if (value && control.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
        setError(control, control.dataset.msg || "Revisa el correo: parece incompleto.");
        return false;
      }

      if (value && control.type === "tel") {
        const digits = value.replace(/\D/g, "");
        if (digits.length < 8 || digits.length > 13) {
          setError(control, control.dataset.msg || "Revisa el número: debe tener entre 8 y 13 dígitos.");
          return false;
        }
      }

      setError(control, "");
      return true;
    }

    function validateForm() {
      const controls = Array.from(
        orderForm.querySelectorAll("input, select, textarea")
      ).filter(function (control) {
        return control.name && control.name !== "_honey";
      });

      let firstInvalid = null;

      controls.forEach(function (control) {
        if (!validateControl(control) && !firstInvalid) firstInvalid = control;
      });

      return firstInvalid;
    }

    function refreshCounters() {
      orderForm.querySelectorAll("[data-count-for]").forEach(function (counter) {
        const control = orderForm.querySelector('[name="' + counter.dataset.countFor + '"]');
        if (!control) return;
        const max = control.maxLength > 0 ? control.maxLength : 0;
        counter.textContent = control.value.length + " / " + max;
      });
      refreshPromoDetail();
    }

    function refreshPromoDetail() {
      if (!promoDetail) return;
      const select = orderForm.querySelector('[name="promocion"]');
      if (!select) return;
      promoDetail.textContent = PROMO_DETAILS[select.value] || "";
    }

    function saveDraft() {
      try {
        const data = {};
        orderForm.querySelectorAll("input, select, textarea").forEach(function (control) {
          if (!control.name || control.name === "_honey" || control.name === "consentimiento") return;
          data[control.name] = control.value;
        });
        window.localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
      } catch (error) {
        /* Sin almacenamiento disponible: el formulario sigue funcionando. */
      }
    }

    function restoreDraft() {
      let data = null;
      try {
        data = JSON.parse(window.localStorage.getItem(DRAFT_KEY) || "null");
      } catch (error) {
        data = null;
      }
      if (!data || typeof data !== "object") return;

      Object.keys(data).forEach(function (name) {
        const control = orderForm.querySelector('[name="' + name + '"]');
        if (!control || control.type === "checkbox") return;
        control.value = data[name];
      });

      refreshCounters();
    }

    function makeOrderCode() {
      const now = new Date();
      const date =
        String(now.getFullYear()).slice(-2) +
        String(now.getMonth() + 1).padStart(2, "0") +
        String(now.getDate()).padStart(2, "0");
      const suffix = Math.random().toString(36).slice(2, 4).toUpperCase();
      return "PR-" + date + "-" + suffix;
    }

    function valueOf(name) {
      const control = orderForm.querySelector('[name="' + name + '"]');
      return control ? String(control.value || "").trim() : "";
    }

    function buildFields(code) {
      return {
        "Código de pedido": code,
        "Promoción": valueOf("promocion"),
        "Nombre": valueOf("nombre"),
        "WhatsApp": valueOf("whatsapp"),
        "Correo": valueOf("correo") || "No indicado",
        "Para quién": valueOf("para_quien"),
        "Ocasión": valueOf("ocasion") || "No indicada",
        "Mensaje": valueOf("mensaje") || "Sin mensaje",
        "Origen": "Formulario web · Printheo Recuerdos"
      };
    }

    function asyncSend(fields, subject) {
      if (ORDER_CONFIG.web3formsKey) {
        return window
          .fetch("https://api.web3forms.com/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify(
              Object.assign({}, fields, {
                access_key: ORDER_CONFIG.web3formsKey,
                subject: subject,
                from_name: "Formulario Printheo Recuerdos",
                botcheck: ""
              })
            )
          })
          .then(function (response) {
            return response.json().then(function (data) {
              if (!response.ok || data.success === false) {
                throw new Error(data.message || "No se pudo enviar el pedido.");
              }
              return data;
            });
          });
      }

      const finalFields = Object.assign({}, fields, {
        _subject: subject,
        _template: "table",
        _captcha: "false"
      });

      if (fields["Correo"] && fields["Correo"] !== "No indicado") {
        finalFields._replyto = fields["Correo"];
      }

      return window
        .fetch(
          "https://formsubmit.co/ajax/" + encodeURIComponent(ORDER_CONFIG.fallbackEmail),
          {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify(finalFields)
          }
        )
        .then(function (response) {
          return response.json().then(function (data) {
            if (!response.ok || data.success === false || data.success === "false") {
              throw new Error(data.message || "No se pudo enviar el pedido.");
            }
            return data;
          });
        });
    }

    function whatsappSummaryHref(fields) {
      const text =
        "Hola, quise dejar mis datos en la web pero no se enviaron.\n\n" +
        "Pedido: " + fields["Promoción"] + "\n" +
        "Para: " + fields["Para quién"] + "\n" +
        "Ocasión: " + fields["Ocasión"] + "\n" +
        "Mensaje: " + fields["Mensaje"] + "\n\n" +
        "Mi nombre es " + fields["Nombre"] + " y mi WhatsApp es " + fields["WhatsApp"] + ".";

      return "https://wa.me/" + ORDER_CONFIG.whatsapp + "?text=" + encodeURIComponent(text);
    }

    function showSuccess(code, name, para) {
      const codeEl = document.getElementById("order-code");
      if (codeEl) codeEl.textContent = code;

      const nameEl = document.getElementById("order-success-name");
      if (nameEl && name) nameEl.textContent = name.split(" ")[0];

      const wa = document.getElementById("order-wa");
      if (wa) {
        const text =
          "Hola, acabo de dejar mis datos en la web. Mi código es " +
          code +
          ". Quiero mi canción para " +
          (para || "esa persona especial") +
          ".";
        wa.href = "https://wa.me/" + ORDER_CONFIG.whatsapp + "?text=" + encodeURIComponent(text);
      }

      orderForm.hidden = true;
      if (successPanel) {
        successPanel.hidden = false;
        successPanel.focus();
        successPanel.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }

    orderForm.addEventListener("input", function (event) {
      const control = event.target;
      if (!control || !control.name) return;
      refreshCounters();
      window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(saveDraft, 400);
      const field = fieldOf(control);
      if (field && field.classList.contains("has-error")) validateControl(control);
    });

    orderForm.addEventListener("change", function (event) {
      const control = event.target;
      if (!control || !control.name) return;
      if (control.name === "promocion") refreshPromoDetail();
      window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(saveDraft, 400);
      const field = fieldOf(control);
      if (
        control.type === "checkbox" ||
        (field && field.classList.contains("has-error"))
      ) {
        validateControl(control);
      }
    });

    window.addEventListener("pagehide", saveDraft);

    orderForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (statusEl) statusEl.textContent = "";

      if (honey && honey.value) return;

      const invalid = validateForm();

      if (invalid) {
        invalid.focus();
        if (statusEl) {
          statusEl.textContent = "Revisa los campos marcados en rojo antes de enviar.";
        }
        return;
      }

      const code = makeOrderCode();
      const fields = buildFields(code);
      const subject =
        "Nuevo pedido " + code + " · " + fields["Promoción"] + " · " + fields["Nombre"];
      const originalHtml = submitBtn ? submitBtn.innerHTML : "";

      if (submitBtn) {
        submitBtn.setAttribute("aria-busy", "true");
        submitBtn.disabled = true;
        submitBtn.textContent = "Enviando…";
      }

      asyncSend(fields, subject)
        .then(function () {
          window.clearTimeout(saveTimer);
          orderForm.reset();
          try {
            window.localStorage.removeItem(DRAFT_KEY);
          } catch (error) {
            /* Sin almacenamiento disponible. */
          }
          orderForm.querySelectorAll(".has-error").forEach(function (field) {
            field.classList.remove("has-error");
          });
          orderForm.querySelectorAll("[data-error]").forEach(function (errorEl) {
            errorEl.textContent = "";
          });
          refreshCounters();
          showSuccess(code, fields["Nombre"], fields["Para quién"]);
        })
        .catch(function () {
          if (statusEl) {
            const link = whatsappSummaryHref(fields);
            statusEl.innerHTML =
              'No pudimos enviar el formulario. Revisa tu conexión o <a href="' +
              link +
              '" target="_blank" rel="noopener">envíanos tus datos por WhatsApp</a>.';
          }
        })
        .finally(function () {
          if (submitBtn) {
            submitBtn.removeAttribute("aria-busy");
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalHtml;
          }
        });
    });

    if (newOrderBtn) {
      newOrderBtn.addEventListener("click", function () {
        if (successPanel) successPanel.hidden = true;
        orderForm.hidden = false;
        orderForm.reset();
        refreshCounters();
        const first = document.getElementById("of-nombre");
        if (first) first.focus();
      });
    }

    restoreDraft();
    refreshCounters();
  }
})();
