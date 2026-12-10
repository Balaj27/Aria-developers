import { properties } from "./aria-portfolio-properties.mjs";

const labels = { office: "Office", retail: "Retail", multifamily: "Multifamily" };
const css = `
[data-framer-name="Filter Tabs"]{z-index:2;scroll-margin-top:96px}
.aria-project-filters{display:flex;flex-wrap:wrap;gap:8px;width:100%;max-width:1312px}
.aria-project-filters button{border:1px solid #ddd;border-radius:100px;padding:7px 14px;background:#fff;color:#171717;font:500 13px/1.2 Geist,Arial,sans-serif;cursor:pointer}
.aria-project-filters button[aria-pressed="true"]{background:#171717;color:#fff;border-color:#171717}
.aria-project{width:100%;color:var(--token-941db1f7-f072-45a1-b1e3-147eed72640c);font-family:Geist,Arial,sans-serif}
.aria-project[hidden]{display:none}
.aria-project-media{position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;background:#eee}
.aria-project-media img,.aria-featured-photo{width:100%;height:100%;display:block}
.aria-project-media img{object-fit:cover}
.aria-featured-photo{object-fit:cover}
.aria-project-tag{position:absolute;top:20px;left:20px;border-radius:100px;padding:8px 12px;background:#fff;color:#171717;font-size:11px;font-weight:500;letter-spacing:.1em;text-transform:uppercase}
.aria-project-controls{position:absolute;bottom:16px;right:16px;display:flex;gap:6px}
.aria-project-controls button,.aria-project-arrow{display:grid;place-items:center;width:36px;height:36px;border:1px solid #ddd;border-radius:50%;background:#fff;color:#171717;font:inherit;cursor:pointer}
.aria-project .aria-project-head{margin-top:22px;align-items:flex-end;justify-content:space-between}
.aria-project-head a{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;width:100%;color:inherit;text-decoration:none}
.aria-project-head a:hover h3,.aria-featured-copy a:hover{text-decoration:underline;text-underline-offset:.18em}
.aria-project-arrow{flex:none}
.aria-project h3{margin:0 0 6px;font-size:clamp(23px,3vw,32px);line-height:1.1;font-weight:400;letter-spacing:-.03em}
.aria-project-address,.aria-project-details{margin:0;font-size:14px;line-height:1.5}
.aria-project-address{color:#505050}
.aria-project-details{margin-top:16px;padding-top:16px;border-top:1px solid #ddd;font-weight:500}
.aria-featured{color:#fff;background:#252525}
.aria-featured-photo{position:absolute;inset:0}
.aria-featured .aria-featured-copy{width:min(100%,640px);flex:none}
.aria-featured-copy h2{font:400 clamp(36px,5vw,72px)/1.05 Geist,Arial,sans-serif;letter-spacing:-.04em;margin:0}
.aria-featured-copy p,.aria-featured-copy a{font:400 16px/1.5 Geist,Arial,sans-serif;color:inherit;margin:0}
.aria-featured-copy .aria-featured-label{font-size:11px;letter-spacing:.12em;text-transform:uppercase}
`;

const node = (tag, props, ...children) => ({ tag, props, children });

function projectCard(project) {
  const { id, title, address, details, images, href, category, status } = project;
  const heading = node("div", {},
    node("h3", {}, title),
    node("p", { className: "aria-project-address" }, address));
  const head = href
    ? node("a", { href, "aria-label": "Visit community site for " + title }, heading,
      node("span", { className: "aria-project-arrow", "aria-hidden": "true" }, "↗"))
    : heading;
  const photoButton = (direction, label, icon) => node("button", {
    type: "button", "aria-label": label + " for " + title,
    "data-photo-direction": direction,
  }, icon);
  return node("article", { key: id, className: "aria-project framer-wy9r7w-container", "data-category": category },
    node("div", { className: "aria-project-media", "data-photos": JSON.stringify(images) },
      node("img", { src: images[0], alt: title, loading: "lazy" }),
      node("span", { className: "aria-project-tag" }, labels[category]),
      ...(images.length > 1 ? [node("div", { className: "aria-project-controls" },
        photoButton(-1, "Previous photo", "‹"), photoButton(1, "Next photo", "›"))] : [])),
    node("div", { className: "aria-project-head framer-x93mcn" }, head),
    node("p", { className: "aria-project-details" }, [details, status && !details.includes(status) ? status : ""].filter(Boolean).join(" · ")));
}

export function portfolioCards() {
  return properties.map(projectCard);
}

export function portfolioFilters() {
  const filters = [["", "All  " + properties.length], ...Object.entries(labels)];
  return [node("div", { className: "aria-project-filters", role: "group", "aria-label": "Property type" },
    ...filters.map(([key, label]) => node("button", {
      key, type: "button", "aria-pressed": String(!key), "data-portfolio-filter": key,
    }, label)))];
}

export function featuredProperty() {
  const project = properties[0];
  return [
    node("style", { key: "portfolio-styles" }, css),
    node("div", { key: project.id, className: "framer-jz9btc aria-featured" },
      node("img", { className: "aria-featured-photo", src: project.images[1], alt: "Pool and apartments at " + project.title }),
      node("div", { className: "framer-qroist", style: { background: "linear-gradient(90deg,#000c,transparent), linear-gradient(0deg,#0008,transparent)" } }),
      node("div", { className: "aria-featured-copy framer-ok3pm" },
        node("p", { className: "aria-featured-label" }, "Featured · " + labels[project.category]),
        node("h2", {}, project.title),
        node("p", {}, project.address),
        node("p", {}, project.details),
        node("a", { href: project.href }, "Visit Community Site ↗"))),
  ];
}

export function renderPortfolioReact(tree, jsx, jsxs) {
  return tree.map(function render(entry) {
    if (typeof entry === "string") return entry;
    const { tag, children, props: { key, ...props } } = entry;
    const values = children.map(render);
    if (values.length > 1) return jsxs(tag, { ...props, children: values }, key);
    return jsx(tag, values.length ? { ...props, children: values[0] } : props, key);
  });
}

const escape = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
const inlineStyle = style => Object.entries(style).map(([key, value]) =>
  key.replace(/[A-Z]/g, letter => "-" + letter.toLowerCase()) + ":" + value).join(";");

export function renderPortfolioHtml(tree) {
  return tree.map(function render(entry) {
    if (typeof entry === "string") return escape(entry);
    const { tag, children, props } = entry;
    const attrs = Object.entries(props).filter(([key, value]) => key !== "key" && typeof value !== "function")
      .map(([key, value]) => " " + (key === "className" ? "class" : key) + '="' +
        escape(key === "style" ? inlineStyle(value) : value) + '"').join("");
    return "<" + tag + attrs + ">" + (tag === "img" ? "" :
      (tag === "style" ? children.join("") : children.map(render).join("")) + "</" + tag + ">");
  }).join("");
}
