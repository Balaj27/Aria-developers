(() => {
  // Browsers can treat any incoming fragment as keyboard focus. Only opt in
  // to the heading ring for keyboard or assistive activation of a form link.
  const formTarget = "/contact#submit-a-site";
  const keyboardKey = "aria:form-keyboard";
  const root = document.documentElement;
  try {
    const activated = sessionStorage.getItem(keyboardKey);
    sessionStorage.removeItem(keyboardKey);
    if (activated && location.pathname + location.hash === formTarget) {
      root.dataset.formKeyboard = "";
    }
  } catch { /* Same-page keyboard navigation still works without storage. */ }
  let keyboardActivation = false;
  document.addEventListener("pointerdown", () => {
    keyboardActivation = false;
    delete root.dataset.formKeyboard;
  }, true);
  document.addEventListener("keydown", event => {
    keyboardActivation = event.key === "Enter";
    if (event.target.id === "submit-a-site") root.dataset.formKeyboard = "";
  }, true);

  // Each local document carries its own responsive and component styles.
  // Native navigation loads those styles and clears any open mobile drawer.
  document.addEventListener("click", event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element && event.target.closest("a[href]");
    if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
    const url = new URL(link.href);
    if (url.origin !== window.location.origin || !/^\/(?:about\/?|contact\/?|portfolio\/?|)$/.test(url.pathname)) return;
    if (url.pathname + url.hash === formTarget) {
      const keyboard = keyboardActivation || event.detail === 0;
      root.toggleAttribute("data-form-keyboard", keyboard);
      if (keyboard && url.pathname !== location.pathname) {
        try {
          sessionStorage.setItem(keyboardKey, "1");
        } catch { /* Storage is optional. */ }
      }
    }
    // Let the drawer close itself when a fragment link stays on this page.
    if (url.pathname === location.pathname && link.closest('[data-framer-name="Drawer"]')) return;
    event.stopImmediatePropagation();
  }, true);

  document.addEventListener("click", event => {
    if (!(event.target instanceof Element)) return;
    const marker = event.target.closest("[data-portfolio-marker]");
    if (marker) {
      const map = marker.closest(".aria-portfolio-map");
      map.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed", "false");
      marker.setAttribute("aria-pressed", "true");
      const title = document.createElement("strong");
      title.textContent = marker.title;
      const address = document.createElement("a");
      address.textContent = marker.dataset.address;
      address.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(address.textContent);
      map.querySelector("#map-property").replaceChildren(title, address);
      return;
    }
    const filter = event.target.closest("[data-portfolio-filter]");
    if (filter) {
      const category = filter.dataset.portfolioFilter;
      document.querySelector("#map-property")?.replaceChildren();
      document.querySelector('.aria-map-pin[aria-pressed="true"]')?.setAttribute("aria-pressed", "false");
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

  function externalDestination(link) {
    const url = new URL(link.getAttribute("href"), document.baseURI);
    if (url.origin === window.location.origin) return null;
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

  function showStatus(form, message, error = false) {
    const status = form.querySelector(".aria-form-status");
    status.toggleAttribute("data-error", error);
    status.textContent = message;
  }

  document.addEventListener("invalid", event => {
    const form = event.target.form;
    if (form?.matches(".aria-site-form")) {
      showStatus(form, "Please check the highlighted fields and complete all required details.", true);
    }
  }, true);

  async function submitSite(form) {
    const button = form.querySelector(".aria-form-submit");
    if (button.disabled) return;
    const data = new FormData(form);
    if (data.get("attachment")?.size > 4000000) {
      showStatus(form, "Please choose a file no larger than 4 MB.", true);
      return;
    }
    button.disabled = true;
    button.firstElementChild.textContent = "Submitting…";
    showStatus(form, "");
    try {
      const response = await fetch("/api/contact", { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok || !result.sent) {
        showStatus(form, result.error || "We couldn't send your site. Please try again.", true);
        return;
      }
      form.reset();
      showStatus(form, "Thank you. Your site has been submitted for review.");
    } catch {
      showStatus(form, "We couldn't confirm submission. Please check your connection and try again.", true);
    } finally {
      button.disabled = false;
      button.firstElementChild.textContent = "Submit a Site";
    }
  }

  document.addEventListener("submit", event => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    if (form.matches(".aria-site-form")) {
      submitSite(form);
      return;
    }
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
