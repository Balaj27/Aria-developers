import { leasingContact, officeAddress, officeDirectionsUrl, officeEmailLink } from "./aria-contact.mjs";

export const footerTop = `
  <div class="aria-footer-grid">
    <div class="aria-footer-office">
      <p class="aria-footer-label">Visit our office</p>
      ${officeAddress}
      <a class="aria-footer-directions" href="${officeDirectionsUrl}" target="_blank" rel="noopener noreferrer">Get directions <span aria-hidden="true">↗</span></a>
    </div>
    <div class="aria-footer-links" role="navigation" aria-label="Footer">
      <p class="aria-footer-label">Explore</p>
      <a href="/">Home</a>
      <a href="/portfolio">Portfolio</a>
      <a href="/about">About</a>
      <a href="/contact">Contact</a>
      <a href="/contact#submit-a-site">Submit a Site</a>
      <a href="https://www.linkedin.com/company/aria-developers-llc/">LinkedIn</a>
    </div>
    <div class="aria-footer-contact">
      <div class="aria-contact-group">
        <p class="aria-contact-label">General inquiries</p>
        ${officeEmailLink}
      </div>
      ${leasingContact}
    </div>
  </div>`;

export const footerBottom = `<p class="aria-footer-copyright">© 2026 Aria Developers, LLC</p>
  <p class="aria-footer-housing"><span class="aria-eho" aria-hidden="true">EHO</span>Equal Housing Opportunity. We do not discriminate on the basis of race, color, religion, sex, national origin, disability, familial status, or any other protected class.</p>`;
