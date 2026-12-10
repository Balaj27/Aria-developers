import { readFile } from "node:fs/promises";
import { join } from "node:path";

const documents = {
  home: "home.html",
  about: "about.html",
  contact: "contact.html",
  developments: "developments.html",
};

// Apply these rules before the Framer runtime hydrates the desktop and mobile menus.
const siteStyles = `<style>
  #__framer-badge-container,
  [data-framer-name="Use this template - badge (delete to remove)"],
  nav.framer-1OyF8 :is(
    [data-framer-name="Properties Trigger"],
    [data-framer-name="Properties"],
    [data-framer-name="Locations"],
    [data-framer-name="Journal"]
  ) {
    display: none !important;
  }

  nav.framer-1OyF8 a[data-framer-name="Logo"],
  nav.framer-1OyF8 a.framer-1cmkxde {
    aspect-ratio: 2080 / 525 !important;
    height: auto !important;
  }

  .framer-8RQ7x [data-framer-name="Monogram"] {
    mask: none !important;
    background: url("/aria-developers-icon.png") center / contain no-repeat !important;
  }

  .framer-8RQ7x [data-framer-name="Wordmark"] {
    mask: none !important;
    background: url("/aria-developers-logo-dark.png") center / contain no-repeat !important;
    aspect-ratio: 2080 / 525 !important;
    align-self: center;
    width: min(100%, 480px) !important;
    height: auto !important;
  }

  .aria-contact-directory, .aria-contact-group {
    display: grid;
    gap: 6px;
    font: 400 14px/1.5 Geist, Arial, sans-serif;
    overflow-wrap: anywhere;
  }
  .aria-contact-directory { gap: 16px; }
  .aria-contact-group p, .aria-office-map address { margin: 0; }
  .aria-contact-group address, .aria-office-map address { font-style: normal; }
  .aria-contact-group a { color: inherit; text-underline-offset: .2em; }
  .aria-contact-group .aria-contact-label {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: .09em;
    text-transform: uppercase;
  }
  .aria-footer-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(100px, .7fr) minmax(0, 1.35fr);
    gap: clamp(24px, 5vw, 72px);
    width: 100%;
    min-width: 0;
    color: #fff;
    font: 400 15px/1.5 Geist, Arial, sans-serif;
  }
  .aria-footer-mark { justify-self: start; }
  .aria-footer-mark img { display: block; object-fit: contain; }
  .aria-footer-links { display: grid; align-content: start; justify-items: start; gap: 10px; }
  .aria-footer-links p { margin: 0; font-size: 11px; font-weight: 600; letter-spacing: .09em; text-transform: uppercase; }
  .aria-footer-links a { color: inherit; text-decoration: none; }
  .aria-footer-links a:hover { text-decoration: underline; text-underline-offset: .2em; }
  .aria-footer-contact { min-width: 0; }
  .aria-footer-copyright { margin: 0; color: #172440; font: 400 12px/1.5 Geist, Arial, sans-serif; }
  @media (max-width: 600px) {
    .aria-footer-grid { grid-template-columns: minmax(0, 1fr); gap: 24px; }
  }
  nav .aria-contact-directory { font-size: 12px; gap: 8px; color: inherit; }
  nav .framer-15kws6b { gap: 14px; }
  .framer-1oya3us:has(.aria-contact-group) { width: 100%; min-width: 0; }
  .framer-1oya3us .aria-contact-group { width: 100%; }
  .aria-site-form .aria-form-heading {
    margin: 0;
    font: 400 clamp(28px, 3vw, 38px)/1.1 Geist, Arial, sans-serif;
    letter-spacing: -.04em;
  }
  .aria-site-form label { min-width: 0; }
  .aria-site-form .aria-form-label {
    color: var(--token-8dc09fbb-ea5b-4328-877c-b9ac7ef0d092);
    font: 500 10.5px/1.3 Geist, Arial, sans-serif;
    letter-spacing: .16em;
    text-transform: uppercase;
  }
  .aria-site-form input, .aria-site-form textarea {
    width: 100%;
    min-width: 0;
    margin: 0;
    border: 0;
    background: transparent;
    color: var(--token-fefc3024-350f-4c26-8c60-5370e6431493);
    font: 400 17px/1.4 Geist, Arial, sans-serif;
    padding: 0;
  }
  .aria-site-form :is(input, textarea)::placeholder {
    color: var(--token-8dc09fbb-ea5b-4328-877c-b9ac7ef0d092);
    opacity: 1;
  }
  .aria-site-form textarea { resize: vertical; }
  .aria-site-form :is(input, textarea, button):focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 4px;
  }
  .aria-site-form input[type=file] { font-size: 13px; }
  .aria-site-form input::file-selector-button {
    border: 1px solid var(--token-8a0d0ce7-d49f-4eee-a98c-4d106fac6eda);
    border-radius: 100px;
    margin-right: 12px;
    padding: 9px 16px;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  .aria-site-form .aria-form-submit {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    border: 0;
    border-radius: 100px;
    padding: 14px 20px;
    color: #fff;
    background: #171717;
    font: 500 14px/1.4 Geist, Arial, sans-serif;
    cursor: pointer;
    --43q7um: #fff;
  }
  .framer-f0uiar:has(.aria-office-map) { display: block; }
  .aria-office-map {
    width: 100%;
    overflow: hidden;
    border: 1px solid #dedede;
    border-radius: 20px;
    background: #f3f3f0;
    font: 400 15px/1.5 Geist, Arial, sans-serif;
  }
  .aria-office-map iframe {
    display: block;
    width: 100%;
    height: clamp(320px, 40vw, 530px);
    border: 0;
  }
  .aria-office-map-caption {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: clamp(18px, 3vw, 30px);
    color: #171717;
  }
  .aria-map-directions {
    padding: 12px 20px;
    border-radius: 100px;
    background: #171717;
    color: #fff;
    text-decoration: none;
  }
</style>`;

export async function serveReference(page) {
  const html = await readFile(join(process.cwd(), "app", "_reference", documents[page]), "utf8");
  return new Response(html.replace("</head>", () => `${siteStyles}</head>`), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": "connect-src 'self'; form-action 'none'; object-src 'none'; base-uri 'self'",
    },
  });
}
