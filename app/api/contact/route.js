import nodemailer from "nodemailer";

const error = (message, status = 400) => Response.json({ error: message }, { status });
const unavailable = () => error("We couldn't send your site. Please try again or contact us by email.", 503);

export async function POST(request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return error("Please use the form on our Contact page.", 403);
  }
  const length = Number(request.headers.get("content-length"));
  if (!length || length > 4200000) return error("Please upload a file of 4 MB or less.", 413);
  const data = await request.formData().catch(() => null);
  if (!data) return error("Please check your form details.");

  const field = key => typeof data.get(key) === "string" ? data.get(key).trim() : "";
  const name = field("name"), company = field("company"), email = field("email");
  const phone = field("phone"), site = field("site");
  if (!name || !phone || !site || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)) {
    return error("Enter your name, a valid email, a phone number and site details.");
  }
  if ([name, company, email, phone].some(value => value.length > 254) || site.length > 10000) {
    return error("Limit contact fields to 254 characters and site details to 10,000 characters.");
  }

  const file = data.get("attachment");
  const attachments = [];
  if (file?.size) {
    if (file.size > 4000000) return error("Please choose a file no larger than 4 MB.", 413);
    const content = Buffer.from(await file.arrayBuffer());
    const signature = content.subarray(0, 8).toString("hex");
    const extension = signature.startsWith("255044462d") ? "pdf"
      : signature.startsWith("ffd8ff") ? "jpg"
      : signature === "89504e470d0a1a0a" ? "png" : null;
    if (!extension) return error("Please attach a PDF, JPG or PNG file.");
    attachments.push({ filename: "site." + extension, content });
  }

  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, CONTACT_TO } = process.env;
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS || !CONTACT_TO) return unavailable();
  const mail = nodemailer.createTransport({
    host: SMTP_HOST, port: Number(SMTP_PORT), secure: SMTP_SECURE === "true",
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 20000,
  });
  try {
    const result = await mail.sendMail({
      from: SMTP_USER, to: CONTACT_TO, replyTo: { address: email },
      subject: "Aria Developers | New site submission",
      text: ["Name: " + name, "Company: " + company, "Email: " + email, "Phone: " + phone, "", site].join("\n"),
      attachments,
    });
    if (!result.accepted.length) return unavailable();
  } catch (err) {
    console.error("Contact delivery failed", err.code, err.responseCode);
    return unavailable();
  }

  // The team already has the submission. A failed receipt shouldn't prompt a duplicate.
  try {
    await mail.sendMail({
      from: { name: "Aria Developers", address: SMTP_USER },
      to: { address: email },
      replyTo: CONTACT_TO,
      subject: "We received your site submission | Aria Developers",
      headers: { "Auto-Submitted": "auto-replied" },
      text: `Hello,

Thank you for submitting your site to Aria Developers. Our acquisitions team will review the details and get in touch with you shortly.

If you have any questions or additional information to share, just reply to this email.

Best regards,
The Aria Developers Team`,
    });
  } catch (err) {
    console.error("Site confirmation failed", err.code, err.responseCode);
  }
  return Response.json({ sent: true });
}
