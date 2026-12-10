import { contactDirectory } from "./aria-contact.mjs";

export const footerTop = `
  <div class="aria-footer-grid">
    <a class="aria-footer-mark" href="/" aria-label="Aria Developers home">
      <img src="/aria-developers-icon.png" alt="" width="56" height="56">
    </a>
    <div class="aria-footer-links" role="navigation" aria-label="Footer">
      <p>Explore</p>
      <a href="/">Home</a>
      <a href="/developments">Portfolio</a>
      <a href="/about">About</a>
      <a href="/contact">Contact</a>
    </div>
    <div class="aria-footer-contact">${contactDirectory}</div>
  </div>`;

export const footerBottom = '<p class="aria-footer-copyright">© 2026 Aria Developers, LLC</p>';
