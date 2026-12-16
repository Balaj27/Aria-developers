const company = "Aria Developers, LLC";
const street = "4732 Sugar Grove Blvd";
const city = "Stafford, TX 77477";
const office = "office@ariadevllc.com";
const leasing = "neha.a@xagproperties.com";
export const officeDirectionsUrl = "https://maps.google.com/?cid=7519439790452243340";
const pinnedMap = "https://maps.google.com/maps?cid=7519439790452243340&amp;output=embed";

const email = address => `<a href="mailto:${address}">${address}</a>`;
export const officeAddress = `<address><strong>${company}</strong><br>${street}<br>${city}</address>`;
export const officeEmailLink = email(office);

export const companyContact = `<div class="aria-contact-group">
  <p class="aria-contact-label">Company</p>
  ${officeAddress}
  <p class="aria-contact-label">Email</p>
  ${officeEmailLink}
</div>`;

export const leasingContact = `<div class="aria-contact-group">
  <p class="aria-contact-label">Acquisitions &amp; Leasing</p>
  <p><strong>Neha Abassi</strong>, Managing Partner, XAG Properties</p>
  ${email(leasing)}
</div>`;

export const contactDirectory = `<div class="aria-contact-directory">${companyContact}${leasingContact}</div>`;

const officeMap = `<div class="aria-contact-map">
  <h2>Our Office</h2>
  <div class="aria-office-map">
  <iframe title="Google Maps pin for Aria Developers, LLC in Stafford, Texas"
    src="${pinnedMap}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
  <div class="aria-office-map-caption">
    <a class="aria-map-directions" href="${officeDirectionsUrl}" target="_blank" rel="noopener noreferrer">Get directions <span aria-hidden="true">↗</span></a>
  </div>
  </div>
</div>`;

export const contactOfficeDetails = companyContact + officeMap;

const field = (label, input, layout = "framer-1bwsgoi") => `
  <label class="${layout}" data-border="true">
    <span class="aria-form-label">${label}</span>
    ${input}
  </label>`;

export const siteCriteria = `<ul class="aria-criteria" aria-label="What Aria is looking for">
  <li>Retail-appropriate sites</li>
  <li>1–10 acres (pad sites considered)</li>
  <li>Greater Houston, outside the inner loop</li>
  <li>Shovel-ready preferred</li>
  <li>Open to value-add retail and shopping centers</li>
</ul>`;

export const contactFormFields = `
  <h2 class="aria-form-heading" id="submit-a-site" tabindex="-1">Submit a Site</h2>
  ${siteCriteria}
  ${field("Name *", '<input name="name" type="text" autocomplete="name" placeholder="Your full name" required>')}
  ${field("Company", '<input name="company" type="text" autocomplete="organization" placeholder="Company name">')}
  <div class="framer-1x314i7">
    ${field("Email Address *", '<input name="email" type="email" autocomplete="email" placeholder="you@example.com" required>', "framer-183l990")}
    ${field("Phone *", '<input name="phone" type="tel" autocomplete="tel" placeholder="Your phone number" required>', "framer-cr450n")}
  </div>
  ${field("Tell us about the site *", '<textarea name="site" rows="3" placeholder="Share the location and any details about the site…" required></textarea>', "framer-165mlvg")}
  ${field("Optional PDF, JPG or PNG · 4 MB max", '<input name="attachment" type="file" accept=".pdf,.jpg,.jpeg,.png">')}
  <p class="aria-form-status" role="status" aria-live="polite"></p>
  <button type="submit" class="aria-form-submit">
    <span>Submit a Site</span><span class="framer-1K87s framer-o4rgia" aria-hidden="true"></span>
  </button>`;
