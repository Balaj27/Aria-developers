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
.aria-project-media img{width:100%;height:100%;display:block;object-fit:cover}
.aria-project-tag{position:absolute;top:20px;left:20px;border-radius:100px;padding:8px 12px;background:#fff;color:#171717;font-size:11px;font-weight:500;letter-spacing:.1em;text-transform:uppercase}
.aria-project-controls{position:absolute;bottom:16px;right:16px;display:flex;gap:6px}
.aria-project-controls button,.aria-project-arrow{display:grid;place-items:center;width:36px;height:36px;border:1px solid #ddd;border-radius:50%;background:#fff;color:#171717;font:inherit;cursor:pointer}
.aria-project .aria-project-head{margin-top:22px;align-items:flex-end;justify-content:space-between}
.aria-project-head a{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;width:100%;color:inherit;text-decoration:none}
.aria-project-head a:hover h3{text-decoration:underline;text-underline-offset:.18em}
.aria-project-arrow{flex:none}
.aria-project h3{margin:0 0 6px;font-size:clamp(23px,3vw,32px);line-height:1.1;font-weight:400;letter-spacing:-.03em}
.aria-project-address,.aria-project-details{margin:0;font-size:14px;line-height:1.5}
.aria-project-address{color:#505050}
.aria-project-details{margin-top:16px;padding-top:16px;border-top:1px solid #ddd;font-weight:500}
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
  const filters = [["", "All"], ...Object.entries(labels)];
  return [node("style", { key: "portfolio-styles" }, css),
    node("div", { className: "aria-project-filters", role: "group", "aria-label": "Property type" },
    ...filters.map(([key, label]) => node("button", {
      key, type: "button", "aria-pressed": String(!key), "data-portfolio-filter": key,
    }, label)))];
}

// The local TIGERweb basemap uses this same longitude and latitude extent.
function mapPosition([latitude, longitude]) {
  return { left: (longitude + 95.94) / 1.08 * 100, top: (30.40 - latitude) / 1.02 * 100 };
}

function mapStyle({ left, top }) {
  return { left: left.toFixed(3) + "%", top: top.toFixed(3) + "%" };
}

function projectMarkers(projects) {
  const placed = [];
  // Offset nearby pins and draw their leaders back to the actual coordinates.
  const offsets = [[0, 0], [-8, 0], [8, 0], [0, -8], [0, 8],
    [-7, -7], [7, -7], [-7, 7], [7, 7], [-16, 0], [16, 0], [0, -16], [0, 16]];
  return projects.flatMap(({ id, title, address, category, coordinates }) => {
    const origin = mapPosition(coordinates);
    const pin = offsets.map(([x, y]) => ({ left: origin.left + x, top: origin.top + y }))
      .find(({ left, top }) =>
        left >= 5 && left <= 95 && top >= 5 && top <= 95 &&
        placed.every(point => Math.hypot(left - point.left, top - point.top) >= 7.8)) ?? origin;
    placed.push(pin);

    const x = pin.left - origin.left;
    const y = pin.top - origin.top;
    const distance = Math.hypot(x, y);
    const leader = node("span", {
      key: id + "-leader", className: "aria-map-leader", "data-category": category, "aria-hidden": "true",
      style: { ...mapStyle(origin), width: distance.toFixed(3) + "%",
        transform: "rotate(" + Math.atan2(y, x) + "rad)" },
    });
    const marker = node("button", {
      type: "button", "aria-pressed": "false", "aria-controls": "map-property",
      key: id, className: "aria-map-pin", style: mapStyle(pin),
      "data-portfolio-marker": id, "data-category": category,
      "aria-label": title + ", " + labels[category] + ", " + address,
      title, "data-address": address,
    });
    return distance > 0 ? [leader, marker] : [marker];
  });
}

export function portfolioMap() {
  const cities = [
    ["Conroe", [30.312, -95.456]],
    ["Houston", [29.755, -95.367]],
    ["Sugar Land", [29.61, -95.659]],
    ["Galveston Bay", [29.57, -94.99]],
  ];
  return [
    node("div", { className: "aria-map-canvas" },
      ...cities.map(([name, coords]) =>
        node("span", { className: "aria-map-place", style: mapStyle(mapPosition(coords)), "aria-hidden": "true" }, name)),
      ...projectMarkers(properties),
      node("p", { className: "aria-map-credit" }, "Approximate locations · ",
        node("a", { href: "https://tigerweb.geo.census.gov/tigerweb/" }, "U.S. Census map data"), " · ",
        node("a", { href: "https://www.openstreetmap.org/copyright" }, "© OpenStreetMap contributors"))),
    node("div", { className: "aria-map-legend" },
      ...["multifamily", "retail", "office"].map(category =>
        node("span", { "data-category": category }, labels[category]))),
    node("div", { id: "map-property", role: "status", "aria-atomic": "true" }),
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
