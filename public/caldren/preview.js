(() => {
  // Each local document carries its own responsive and component styles.
  // Native navigation loads those styles and clears any open mobile drawer.
  document.addEventListener("click", event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element && event.target.closest("a[href]");
    if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
    const url = new URL(link.href);
    if (url.origin !== window.location.origin || !/^\/(?:about\/?|contact\/?|portfolio\/?|)$/.test(url.pathname)) return;
    event.stopImmediatePropagation();
  }, true);

  document.addEventListener("click", event => {
    if (!(event.target instanceof Element)) return;
    const filter = event.target.closest("[data-portfolio-filter]");
    if (filter) {
      const category = filter.dataset.portfolioFilter;
      for (const button of filter.parentElement.querySelectorAll("[data-portfolio-filter]")) {
        button.setAttribute("aria-pressed", String(button === filter));
      }
      for (const card of document.querySelectorAll(".aria-project[data-category]")) {
        card.hidden = Boolean(category && card.dataset.category !== category);
      }
      return;
    }
    const control = event.target.closest("[data-photo-direction]");
    if (control) {
      const media = control.closest("[data-photos]");
      const photos = JSON.parse(media.dataset.photos);
      const image = media.querySelector("img");
      const index = photos.indexOf(image.getAttribute("src"));
      image.src = photos[(index + Number(control.dataset.photoDirection) + photos.length) % photos.length];
    }
  }, true);

  const reference = "https://caldren.framer.website";
  const originalRoutes = /^\/(?:properties|locations|journal)(?:\/|$)|^\/developments\/.+/;

  // Use the original destinations for pages outside the four-page preview.
  function openOriginal(event) {
    if (event.type === "auxclick" && event.button !== 1) return;
    const link = event.target instanceof Element && event.target.closest("a[href], [data-nested-link][href]");
    if (!link) return;
    const url = new URL(link.getAttribute("href"), window.location.href);
    if (url.origin !== window.location.origin || !originalRoutes.test(url.pathname)) return;

    event.stopImmediatePropagation();
    if (link instanceof HTMLAnchorElement) return;

    event.preventDefault();
    const destination = reference + url.pathname + url.search + url.hash;
    if (event.ctrlKey || event.metaKey || event.button === 1 || link.getAttribute("target") === "_blank") {
      window.open(destination, "_blank", "noopener");
    } else {
      window.location.assign(destination);
    }
  }

  document.addEventListener("click", openOriginal, true);
  document.addEventListener("auxclick", openOriginal, true);
  document.addEventListener("keydown", event => {
    if (event.key === "Enter") openOriginal(event);
  }, true);

  // Keep the reference's form controls and browser validation in the local preview.
  document.addEventListener("submit", event => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    const name = form.getAttribute("data-framer-name");
    const message = name === "Subscribe Form"
      ? "Preview only. This address was not subscribed."
      : "Preview only. Your enquiry was not sent.";
    if (!form.nextElementSibling?.matches("[data-preview-status]")) {
      const status = document.createElement("p");
      status.dataset.previewStatus = "";
      status.setAttribute("role", "status");
      status.style.cssText = "margin:12px 0 0;font:14px/1.4 Geist, sans-serif";
      form.insertAdjacentElement("afterend", status);
      requestAnimationFrame(() => { status.textContent = message; });
    }
  }, true);
})();
