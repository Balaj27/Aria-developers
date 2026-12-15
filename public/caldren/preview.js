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
      for (const item of document.querySelectorAll(".aria-project[data-category], .aria-map-canvas [data-category]")) {
        item.hidden = Boolean(category && item.dataset.category !== category);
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

  function externalDestination(link) {
    const url = new URL(link.getAttribute("href"), document.baseURI);
    if (url.origin === window.location.origin) {
      // These local paths redirect to the original reference site.
      return originalRoutes.test(url.pathname) ? new URL(url.pathname + url.search + url.hash, reference) : null;
    }
    return url.protocol === "https:" || url.protocol === "http:" ? url : null;
  }

  function setNewTab(link) {
    link.target = "_blank";
    link.relList.remove("opener");
    link.relList.add("noopener");
  }

  function openExternal(event) {
    if (event.type === "auxclick" && event.button !== 1) return;
    const link = event.target instanceof Element && event.target.closest("a[href], [data-nested-link][href]");
    if (!link) return;
    const destination = externalDestination(link);
    if (!destination) return;
    if (link instanceof HTMLAnchorElement) {
      if (event.type === "keydown") return; // The browser will dispatch a click for Enter.
      setNewTab(link);
      event.stopImmediatePropagation();
      return;
    }
    event.stopImmediatePropagation();
    event.preventDefault();
    window.open(destination.href, "_blank", "noopener");
  }

  // Set the native link behavior before clicks, including links inserted by Framer.
  function prepareExternalLinks(root) {
    if (root instanceof HTMLAnchorElement && root.hasAttribute("href") && externalDestination(root)) setNewTab(root);
    for (const link of root.querySelectorAll("a[href]")) {
      if (externalDestination(link)) setNewTab(link);
    }
  }
  document.addEventListener("DOMContentLoaded", () => {
    prepareExternalLinks(document);
    new MutationObserver(records => {
      for (const record of records) {
        if (record.type === "attributes") prepareExternalLinks(record.target);
        for (const node of record.addedNodes) {
          if (node instanceof Element) prepareExternalLinks(node);
        }
      }
    }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["href"] });
  }, { once: true });

  document.addEventListener("click", openExternal, true);
  document.addEventListener("auxclick", openExternal, true);
  document.addEventListener("keydown", event => {
    if (event.key === "Enter") openExternal(event);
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
