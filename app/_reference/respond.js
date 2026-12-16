import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { siteCriteria, contactFormFields } from "../../public/aria-contact.mjs";
import { footerTop, footerBottom } from "../../public/aria-footer.mjs";
import { portfolioFilters, portfolioMap, renderPortfolioHtml } from "../../public/aria-portfolio-cards.mjs";

const documents = {
  home: "home.html",
  about: "about.html",
  contact: "contact.html",
  portfolio: "developments.html",
};

// Apply these rules before the Framer runtime hydrates the desktop and mobile menus.
const siteStyles = `<style>
  @media (min-width: 1025px) {
    .framer-a53l8 :is([data-framer-name="Intro"].framer-1g7w5pq, .framer-6vm1re) { display: none !important; }
  }
  #submit-a-site { scroll-margin-top: 110px; }
  #submit-a-site:focus { outline: none; }
  html[data-form-keyboard] #submit-a-site:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 4px;
  }
  .aria-criteria {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 4px 18px;
    padding: 0;
    margin: 0 auto;
    max-width: 850px;
    list-style: none;
    font: 400 14px/1.5 Geist, Arial, sans-serif;
    color: #253750;
  }
  .aria-criteria li { display: flex; gap: 8px; text-align: left; }
  .aria-criteria li::before { content: "•"; color: #527798; }
  .aria-requirements .aria-criteria { color: var(--token-9d7cb6e0-6f44-432b-a34f-9e28030ebd9d, #fff); }
  .aria-requirements li::before { color: currentColor; }
  .aria-site-form .aria-criteria { display: grid; justify-content: start; margin: 0; }
  @media (max-width: 680px) {
    .aria-criteria { display: grid; justify-content: start; }
  }
  .aria-footer-housing { display: flex; align-items: center; gap: 12px; }
  .aria-eho { border: 1px solid; border-radius: 4px; padding: 5px; font-weight: 600; letter-spacing: .06em; }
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
  .aria-footer-office, .aria-footer-links, .aria-footer-contact {
    display: grid;
    min-width: 0;
    align-content: start;
    justify-items: start;
    gap: 10px;
  }
  .aria-footer-office address { font-style: normal; }
  .aria-footer-label, .aria-footer-contact .aria-contact-label {
    margin: 0;
    color: inherit;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: .09em;
    text-transform: uppercase;
  }
  .aria-footer-directions {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin-top: 4px;
    color: inherit;
    font-size: 13px;
    text-underline-offset: .2em;
  }
  .aria-footer-links a { color: inherit; text-decoration: none; }
  .aria-footer-links a:hover { text-decoration: underline; text-underline-offset: .2em; }
  .aria-footer-contact { gap: 16px; }
  footer .framer-s7ufot:has(.aria-footer-housing) { gap: 12px 28px; align-items: flex-start; }
  .aria-footer-copyright, .aria-footer-housing { margin: 0; color: #172440; font: 400 12px/1.5 Geist, Arial, sans-serif; }
  .aria-footer-housing { max-width: 70ch; }
  @media (max-width: 600px) {
    .framer-8RQ7x footer[data-framer-name="Footer"] {
      padding: 36px 20px 24px;
      background: linear-gradient(160deg, #10295b, #244d8b);
    }
    footer .framer-ae9t6x { gap: 28px !important; }
    .aria-footer-grid { grid-template-columns: minmax(76px, .65fr) minmax(0, 1.6fr); gap: 20px 16px; }
    .aria-footer-office { grid-column: 1 / -1; }
    .aria-footer-links { gap: 9px; }
    .aria-footer-contact .aria-contact-group { font-size: 13px; }
    .aria-footer-label, .aria-footer-contact .aria-contact-label { font-size: 10px; }
    .aria-footer-copyright, .aria-footer-housing { color: #e5edfb; }
  }
  section[data-framer-name="Hero"] .framer-1134wsl-container {
    translate: clamp(-80px, -5vw, -24px) 0;
  }
  .framer-JD6SL .framer-11ulaub .framer-8dotqa {
    gap: 12px;
  }
  .framer-1rbde0e img { object-position: 50% 32% !important; }
  .aria-about-intro {
    max-width: 62ch;
    margin: 0;
    color: var(--token-941db1f7-f072-45a1-b1e3-147eed72640c);
    font: 400 16px/1.55 Geist, Arial, sans-serif;
    text-align: center;
  }
  .aria-home-projects {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 28px 24px;
    grid-column: 1 / -1;
    width: 100%;
    min-width: 0;
    font-family: Geist, Arial, sans-serif;
  }
  .aria-home-project {
    display: grid;
    align-content: start;
    gap: 14px;
    min-width: 0;
    color: #fff;
    text-decoration: none;
  }
  .aria-home-project-media {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    aspect-ratio: 16 / 9;
  }
  .aria-home-project-media::before {
    content: "";
    position: absolute;
    inset: -12px;
    background: var(--project-photo) center / cover no-repeat;
    filter: blur(12px);
    z-index: -1;
  }
  .aria-home-project-media img { display: block; width: 100%; height: 100%; object-fit: contain; }
  .aria-home-project-badge {
    position: absolute;
    top: 12px;
    left: 12px;
    padding: 5px 10px;
    border-radius: 100px;
    background: #fff;
    color: #171717;
    font-size: 11px;
    font-weight: 500;
    letter-spacing: .08em;
    text-transform: uppercase;
  }
  .aria-home-project h3, .aria-home-project p { margin: 0; }
  .aria-home-project-copy { display: grid; gap: 5px; min-width: 0; }
  .aria-home-project h3 { font-size: clamp(22px, 2.2vw, 32px); font-weight: 400; line-height: 1.15; }
  .aria-home-project p { font-size: 14px; line-height: 1.5; }
  .aria-home-project-address { color: #d6e1f4; }
  .aria-home-project:hover h3 { text-decoration: underline; text-underline-offset: .16em; }
  @media (min-width: 810px) and (max-width: 1199.98px) {
    .aria-home-projects { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (min-width: 1200px) {
    section[data-framer-name="Hero"] .framer-dyjhoa { top: 137px !important; }
  }
  @media (min-width: 810px) and (max-width: 1199.98px) {
    section[data-framer-name="Featured Property"] .framer-1wafl0b h2.framer-text {
      --framer-font-size: 60px !important;
    }
  }
  @media (max-width: 809.98px) {
    .framer-a53l8 .framer-195o6rr h1.framer-text {
      --framer-font-size: min(31px, 6.6vw) !important;
    }
    .aria-home-projects { grid-template-columns: minmax(0, 1fr); gap: 28px; }
    section[data-framer-name="Hero"] .framer-dyjhoa { bottom: -22px !important; }
    section[data-framer-name="Hero"] .framer-1134wsl-container { translate: -14px 0; }
    .framer-1q3uelx .framer-1ne9234,
    .framer-1q3uelx .framer-j8vrso {
      width: 100% !important;
      min-width: 0;
      max-width: 100%;
    }
    .framer-1q3uelx h1.framer-text {
      --framer-font-size: clamp(27px, 7.8vw, 38px) !important;
      --framer-line-height: 1.12em !important;
      width: 100%;
      white-space: normal !important;
    }
    .framer-1q3uelx h1.framer-text span { white-space: normal !important; }
    section[data-framer-name="Numbers"] {
      padding-block: 40px !important;
    }
    section[data-framer-name="Numbers"] .framer-w0rs43 { gap: 22px !important; }
    section[data-framer-name="Numbers"] :is(.framer-11cpqdn, .framer-d0rwo8) {
      display: grid !important;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px !important;
      align-items: stretch;
    }
    section[data-framer-name="Numbers"] [data-framer-name="Stat"] {
      width: 100% !important;
      height: auto !important;
      min-width: 0;
      gap: 6px !important;
      padding: 14px 12px !important;
      border: 1px solid #22427824;
      border-radius: 10px;
      background: #fff8;
      --border-left-width: 0px !important;
    }
    section.framer-1w42apu[data-framer-name="Numbers"] [data-framer-name="Stat"] {
      border-color: #ffffff35;
      background: #ffffff0e;
    }
    section[data-framer-name="Numbers"] [data-framer-name="Stat"] > :not(:last-child) p {
      --framer-font-size: clamp(28px, 9vw, 38px) !important;
      font-variant-numeric: tabular-nums;
    }
    nav.framer-1OyF8 { max-width: 100vw !important; }
    nav.framer-1OyF8[data-framer-name="Phone Open"] {
      position: fixed !important;
      inset: 0 !important;
      width: 100% !important;
      height: 100dvh !important;
      max-height: none !important;
      overflow-y: auto !important;
      overscroll-behavior: contain;
      background: #111;
    }
    nav.framer-1OyF8 .framer-1xmnlnl {
      flex: 1 0 auto !important;
      height: auto !important;
      padding-bottom: max(24px, env(safe-area-inset-bottom)) !important;
    }
    nav.framer-1OyF8 .framer-18i9vge { padding-top: 14px !important; }
    nav.framer-1OyF8 .framer-1od09uq { padding-top: 20px !important; gap: 14px !important; }
    nav.framer-1OyF8 .framer-1xmnlnl a[data-framer-name="Portfolio"] .framer-1pdtxiu { display: none; }
    section[data-framer-name="Featured Property"] .framer-1v0s5ov,
    section[data-framer-name="Featured Property"] .framer-1wafl0b { width: 100% !important; min-width: 0; }
    section[data-framer-name="Featured Property"] .framer-1wafl0b h2.framer-text {
      --framer-font-size: clamp(30px, 9vw, 48px) !important;
      white-space: normal;
    }
  }
  section[data-framer-name="Contact Hero"] .framer-1oya3us {
    display: block !important;
    width: 100% !important;
    min-width: 0;
  }
  .framer-1oya3us .aria-contact-group { width: 100%; }
  .framer-lujt4 .framer-ebzbe0 { gap: 22px; min-width: 0; }
  .framer-lujt4 .framer-1kpqqgr { gap: 16px; }
  .framer-lujt4 .framer-nycwqt {
    flex-direction: column;
    gap: 20px;
    padding-top: 18px;
  }
  @media (min-width: 810px) {
    .framer-lujt4 .framer-85i2ak {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, min(45%, 500px));
      gap: clamp(28px, 4vw, 64px);
      align-items: stretch;
    }
    .framer-lujt4 .framer-85i2ak > :is(.framer-ebzbe0, .aria-site-form) {
      width: 100%;
      height: auto;
    }
    .framer-lujt4 .framer-nycwqt { flex: 1 0 auto; height: auto; }
    .framer-lujt4 .aria-contact-map {
      flex: 1 0 auto;
      grid-template-rows: auto minmax(0, 1fr);
    }
    .framer-lujt4 .aria-office-map { display: flex; flex-direction: column; }
    .framer-lujt4 .aria-office-map iframe {
      flex: 1 0 185px;
      height: auto;
    }
  }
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
  .aria-site-form .aria-form-status { margin: 0; font: 500 15px/1.5 Geist, Arial, sans-serif; color: #13583d; }
  .aria-site-form .aria-form-status:empty { display: none; }
  .aria-site-form .aria-form-status[data-error] { color: #982a20; }
  .aria-site-form .aria-form-submit:disabled { opacity: .7; cursor: wait; }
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
  .aria-contact-map { display: grid; gap: 10px; width: 100%; }
  .aria-contact-map h2 { margin: 0; font: 500 18px/1.3 Geist, Arial, sans-serif; }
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
    height: clamp(250px, 24vw, 340px);
    border: 0;
  }
  .aria-office-map-caption {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 12px 16px;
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
  let html = await readFile(join(process.cwd(), "app", "_reference", documents[page]), "utf8");
  html = html.replace("<!-- criteria -->", () => siteCriteria)
    .replace("<!-- contact form -->", () => contactFormFields)
    .replace("<!-- footer top -->", () => footerTop)
    .replace("<!-- footer bottom -->", () => footerBottom);
  if (page === "portfolio") {
    html = html
      .replace("<!-- aria-portfolio-map -->", () => renderPortfolioHtml(portfolioMap()))
      .replace("<!-- aria-portfolio-filters -->", () => renderPortfolioHtml(portfolioFilters()));
  }
  return new Response(html.replace("</head>", () => `${siteStyles}</head>`), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": "connect-src 'self'; form-action 'none'; object-src 'none'; base-uri 'self'",
    },
  });
}
