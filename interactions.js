document.querySelectorAll(".menu").forEach((menu) => {
  const summary = menu.querySelector("summary");

  menu.addEventListener("toggle", () => {
    document.body.classList.toggle("menu-ouvert", menu.open);
  });

  menu.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.open) {
      menu.open = false;
      summary.focus();
    }
  });

  menu.addEventListener("click", (event) => {
    if (event.target.closest(".menu-panneau a")) menu.open = false;
  });
});

document.querySelectorAll("[data-carrousel]").forEach((carrousel) => {
  const group = carrousel.closest("[data-carrousel-groupe]");
  const previous = group.querySelector("[data-carrousel-precedent]");
  const next = group.querySelector("[data-carrousel-suivant]");
  const image = carrousel.querySelector(".carte img");
  const controls = group.querySelector(".carrousel-commandes");

  const updateButtons = () => {
    const max = carrousel.scrollWidth - carrousel.clientWidth;
    const startPadding = Number.parseFloat(getComputedStyle(carrousel).paddingLeft) || 0;
    previous.disabled = carrousel.scrollLeft <= startPadding + 1;
    next.disabled = carrousel.scrollLeft >= max - 1;
    if (image) controls.style.setProperty("--hauteur-image-carrousel", `${image.getBoundingClientRect().height}px`);
  };

  const scrollByCard = (direction) => {
    const card = carrousel.querySelector(":scope > *");
    const gap = Number.parseFloat(getComputedStyle(carrousel).columnGap) || 0;
    carrousel.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior: "smooth" });
  };

  previous.addEventListener("click", () => scrollByCard(-1));
  next.addEventListener("click", () => scrollByCard(1));
  carrousel.addEventListener("scroll", updateButtons, { passive: true });
  carrousel.addEventListener("wheel", (event) => {
    const max = carrousel.scrollWidth - carrousel.clientWidth;
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (max > 0 && ((delta < 0 && carrousel.scrollLeft > 0) || (delta > 0 && carrousel.scrollLeft < max))) {
      event.preventDefault();
      carrousel.scrollLeft += delta;
    }
  }, { passive: false });
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(updateButtons);
    observer.observe(carrousel);
    if (image) observer.observe(image);
  } else {
    window.addEventListener("resize", updateButtons);
  }
  updateButtons();
});

const visionneuse = document.querySelector("#visionneuse");
if (visionneuse) {
  const image = visionneuse.querySelector("[data-visionneuse-image]");
  const caption = visionneuse.querySelector("[data-visionneuse-legende]");
  const previous = visionneuse.querySelector("[data-visionneuse-precedent]");
  const next = visionneuse.querySelector("[data-visionneuse-suivant]");
  let photos = [];
  let index = 0;
  let trigger = null;

  const displayPhoto = () => {
    const photo = photos[index];
    image.src = photo.querySelector("img").currentSrc || photo.querySelector("img").src;
    image.alt = photo.querySelector("img").alt;
    caption.textContent = document.documentElement.lang === "en" && photo.dataset.enLegende
      ? photo.dataset.enLegende
      : photo.dataset.legende || "";
    caption.hidden = !caption.textContent;
    previous.disabled = index === 0;
    next.disabled = index === photos.length - 1;
  };

  document.querySelectorAll("[data-visionneuse-groupe]").forEach((group) => {
    const groupPhotos = [...group.querySelectorAll("[data-visionneuse-photo]")];
    groupPhotos.forEach((photo, photoIndex) => {
      photo.addEventListener("click", () => {
        photos = groupPhotos;
        index = photoIndex;
        trigger = photo;
        displayPhoto();
        visionneuse.showModal();
      });
    });
  });

  previous.addEventListener("click", () => {
    if (index > 0) { index -= 1; displayPhoto(); }
  });
  next.addEventListener("click", () => {
    if (index < photos.length - 1) { index += 1; displayPhoto(); }
  });
  visionneuse.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      visionneuse.close();
      return;
    }
    if (event.key === "ArrowLeft" && index > 0) { index -= 1; displayPhoto(); }
    if (event.key === "ArrowRight" && index < photos.length - 1) { index += 1; displayPhoto(); }
  });
  visionneuse.addEventListener("click", (event) => {
    if (event.target === visionneuse) visionneuse.close();
  });
  visionneuse.querySelector("[data-fermer-visionneuse]").addEventListener("click", () => visionneuse.close());
  visionneuse.addEventListener("close", () => {
    if (trigger) trigger.focus();
  });
}

const filterForm = document.querySelector("[data-filtres-concerts]");
let filteredConcertCount = null;
if (filterForm) {
  const cards = [...document.querySelectorAll("[data-concert]")];
  const count = document.querySelector("[data-compteur-concerts]");
  filterForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const style = filterForm.elements.style.value;
    const month = filterForm.elements.month.value;
    let visible = 0;
    cards.forEach((card) => {
      const show = (style === "tous" || card.dataset.style === style)
        && (month === "tous" || card.dataset.mois === month);
      card.hidden = !show;
      if (show) visible += 1;
    });
    filteredConcertCount = visible;
    count.textContent = document.documentElement.lang === "en"
      ? `${visible} ${visible === 1 ? "concert" : "concerts"}`
      : `${visible} concert${visible > 1 ? "s" : ""}`;
  });
}

const languageButtons = document.querySelectorAll("[data-langue]");
if (languageButtons.length) {
  const defaultTitle = document.title;
  const englishTitle = document.querySelector("title").dataset.enTitle || defaultTitle;
  const genericText = [...document.querySelectorAll("[data-en], [data-en-html]")].map((element) => ({
    element,
    text: element.textContent,
    html: element.innerHTML
  }));
  const translatedAttributes = [...document.querySelectorAll("[data-en-alt], [data-en-aria], [data-en-title-attr]")].map((element) => ({
    element,
    alt: element.getAttribute("alt"),
    ariaLabel: element.getAttribute("aria-label"),
    title: element.getAttribute("title")
  }));

  const setLanguage = (language) => {
    document.documentElement.lang = language;
    document.title = language === "en" ? englishTitle : defaultTitle;
    genericText.forEach(({ element, text, html }) => {
      if (language === "en") {
        if (element.hasAttribute("data-en-html")) element.innerHTML = element.dataset.enHtml;
        else element.textContent = element.dataset.en;
      } else if (element.hasAttribute("data-en-html")) {
        element.innerHTML = html;
      } else {
        element.textContent = text;
      }
    });
    translatedAttributes.forEach(({ element, alt, ariaLabel, title }) => {
      if (element.hasAttribute("data-en-alt")) {
        if (language === "en") element.setAttribute("alt", element.dataset.enAlt);
        else if (alt !== null) element.setAttribute("alt", alt);
      }
      if (element.hasAttribute("data-en-aria")) {
        if (language === "en") element.setAttribute("aria-label", element.dataset.enAria);
        else if (ariaLabel !== null) element.setAttribute("aria-label", ariaLabel);
      }
      if (element.hasAttribute("data-en-title-attr")) {
        if (language === "en") element.setAttribute("title", element.dataset.enTitleAttr);
        else if (title !== null) element.setAttribute("title", title);
      }
    });
    languageButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.langue === language));
    });
    if (filteredConcertCount !== null) {
      const count = document.querySelector("[data-compteur-concerts]");
      count.textContent = language === "en"
        ? `${filteredConcertCount} ${filteredConcertCount === 1 ? "concert" : "concerts"}`
        : `${filteredConcertCount} concert${filteredConcertCount > 1 ? "s" : ""}`;
    }
    sessionStorage.setItem("haute-tension-language", language);
  };

  languageButtons.forEach((button) => {
    button.addEventListener("click", () => setLanguage(button.dataset.langue));
  });
  const savedLanguage = sessionStorage.getItem("haute-tension-language");
  setLanguage(savedLanguage === "en" ? "en" : "fr");
}
