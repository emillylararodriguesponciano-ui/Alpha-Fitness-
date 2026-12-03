(() => {
  "use strict";

  const burger = document.getElementById("burger");
  const menu = document.getElementById("menu");
  const menuLinks = menu ? menu.querySelectorAll('a[href^="#"]') : [];
  const mobileQuery = window.matchMedia("(max-width: 760px)");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const setMenu = (open) => {
    if (!burger || !menu) return;
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    menu.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open && mobileQuery.matches);
  };

  burger?.addEventListener("click", () => {
    setMenu(burger.getAttribute("aria-expanded") !== "true");
  });

  menuLinks.forEach((link) => link.addEventListener("click", () => setMenu(false)));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });

  mobileQuery.addEventListener?.("change", (event) => {
    if (!event.matches) setMenu(false);
  });

  // Cards: hover on desktop; click/tap and keyboard activation on touch devices.
  const cards = document.querySelectorAll(".card");
  const touchMode = window.matchMedia("(hover: none), (pointer: coarse)");
  const closeOtherCards = (current) => {
    cards.forEach((card) => {
      if (card !== current) {
        card.classList.remove("is-active");
        card.setAttribute("aria-expanded", "false");
      }
    });
  };

  cards.forEach((card) => {
    card.setAttribute("role", "button");
    card.setAttribute("aria-expanded", "false");
    card.setAttribute("aria-label", `${card.querySelector(".card__title")?.textContent.trim() || "Modalidade"}: ver detalhes`);

    const toggle = (event) => {
      if (!touchMode.matches) return;
      if (event.target.closest(".card__link")) return;
      const willOpen = !card.classList.contains("is-active");
      closeOtherCards(card);
      card.classList.toggle("is-active", willOpen);
      card.setAttribute("aria-expanded", String(willOpen));
    };
    card.addEventListener("click", toggle);
    card.addEventListener("keydown", (event) => {
      if (!touchMode.matches || (event.key !== "Enter" && event.key !== " ")) return;
      if (event.target.closest(".card__link")) return;
      event.preventDefault();
      toggle(event);
    });
  });

  // Fill the enrollment form's plan field when a plan card CTA is selected.
  const planSelect = document.getElementById("planSelect");
  document.querySelectorAll("[data-plan]").forEach((link) => {
    link.addEventListener("click", () => {
      if (planSelect) planSelect.value = link.dataset.plan;
    });
  });

  // Client-side form feedback only. Connect a backend/CRM before production use.
  const bindFormFeedback = (formId, message) => {
    const form = document.getElementById(formId);
    if (!form) return;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const status = form.querySelector(".form__status");
      if (!form.reportValidity()) {
        if (status) status.textContent = "Confira os campos obrigatórios antes de continuar.";
        return;
      }
      if (status) status.textContent = message;
      form.reset();
    });
  };
  bindFormFeedback("enrollForm", "Obrigado! Seus dados foram validados. Conecte este formulário ao atendimento da academia para receber a solicitação.");
  // No contact form remains after the requested section removal.

  // GSAP scroll reveals and mobile stacked-card sequence.
  if (reduceMotion.matches || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  gsap.from(".hero__title", { y: 45, opacity: 0, duration: 0.9, ease: "power3.out", delay: 0.12 });
  gsap.from(".hero__text, .hero__actions", { y: 24, opacity: 0, duration: 0.75, stagger: 0.14, ease: "power2.out", delay: 0.35 });

  gsap.utils.toArray(".section__title, .section__lead, .stat, .plan, .enroll .form").forEach((element) => {
    gsap.from(element, {
      y: 28, opacity: 0, duration: 0.7, ease: "power2.out",
      scrollTrigger: { trigger: element, start: "top 88%", once: true }
    });
  });

  const stackCards = () => {
    const isMobile = window.matchMedia("(max-width: 760px)").matches;
    if (!isMobile) return;
    const cardItems = gsap.utils.toArray(".cards .card");
    cardItems.forEach((card, index) => {
      if (index === cardItems.length - 1) return;
      gsap.to(card, {
        scale: 1 - (cardItems.length - index - 1) * 0.025,
        transformOrigin: "top center",
        ease: "none",
        scrollTrigger: {
          trigger: card,
          start: "top 14%",
          end: "bottom 18%",
          scrub: true
        }
      });
    });
  };
  stackCards();
  window.addEventListener("resize", () => ScrollTrigger.refresh(), { passive: true });
  window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
})();