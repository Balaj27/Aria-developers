import { mkdir, writeFile } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const origin = "https://caldren.framer.website";
const cdn = "https://framerusercontent.com";
const assetsRoot = "public/caldren";
const htmlRoot = "app/_reference";
const sitePath = "/sites/6taLQO0uaqb68di7dghZoG/";
const showreel = `${cdn}/assets/fIEtQ6oiWN07YqYJKdjdgIJz7k.mp4`;
const pages = new Map([
  ["home", "/"],
  ["about", "/about"],
  ["contact", "/contact"],
  ["developments", "/developments"],
]);

// The other pages remain available on the reference site through their original links.
const outOfScope = /^(?:2h99nrgaCXr1D8NLKnbk-|mXOghy6GACUCpT4qoiv8vP0|dHCG7XT7ZkudxohZIESNg6|MvELZe7N0AhXEAyopRgPAJn|_AkI93HaDBQJ6l5gay9ATa|FGrK_2_5SuYp6W7kjvQzTQ|gqjSdxVxNdpPXvOrvH0XGz)/;
const modulePattern = /\.\/([\w.-]+\.mjs)(?=["'`])/g;
const mediaPattern = /https:\/\/(?:framerusercontent\.com\/(?:images|assets)\/[\w.-]+\.(?:avif|webp|png|jpe?g|svg|gif|woff2?|ttf)|fonts\.gstatic\.com\/[\w./-]+\.woff2?)/gi;
const variantPattern = /(https:\/\/framerusercontent\.com\/images\/[\w.-]+)\?scale-down-to=(\d+)/g;
const cmsPattern = /new URL\(`(\.\/[\w.-]+\.framercms)`,`(https:\/\/framerusercontent\.com\/modules\/[\w/-]+\.js)`\)\.href\.replace\(`\/modules\/`,`\/cms\/`\)/g;
const entries = new Map();
const media = new Set();
const variants = new Map();
const cmsFiles = new Map();

async function fetchSource(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(25000) });
      if (!response.ok) throw new Error(`${response.status} at ${url}`);
      return response;
    } catch (error) {
      if (attempt === 3) throw error;
      await delay(attempt * 500);
    }
  }
}

async function save(path, contents) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, contents);
}

async function inBatches(items, work) {
  for (let offset = 0; offset < items.length; offset += 12) {
    await Promise.all(items.slice(offset, offset + 12).map(work));
  }
}

function assetPath(url) {
  const { hostname, pathname } = new URL(url);
  if (hostname === "fonts.gstatic.com") return `/caldren/fonts/${basename(pathname)}`;
  return `/caldren${pathname}`;
}

function findMedia(source) {
  for (const match of source.matchAll(mediaPattern)) media.add(match[0]);
  for (const [url, original, width] of source.matchAll(variantPattern)) {
    variants.set(url, `/caldren/variants/${width}/${basename(original)}`);
  }
}

function cmsUrl(file, moduleUrl) {
  return new URL(file, moduleUrl.replace("/modules/", "/cms/")).href;
}

function localize(source) {
  return source.replaceAll(cdn + sitePath, "/caldren/runtime/")
    .replaceAll(showreel, assetPath(showreel))
    .replace(cmsPattern, (_, file, moduleUrl) => {
      const path = cmsFiles.get(cmsUrl(file, moduleUrl));
      return `new URL(${JSON.stringify(path)},import.meta.url).href`;
    })
    .replace(variantPattern, (url, _original, width) => {
      const path = variants.get(url);
      return path ? `${path}?scale-down-to=${width}` : url;
    })
    .replace(mediaPattern, url => media.has(url) ? assetPath(url) : url);
}

function preparePage(source) {
  const html = source
    .replace(/<script\b[^>]*src="https:\/\/events\.framer\.com\/script[^"]*"[^>]*>[\s\S]*?<\/script>/g, "")
    .replace(/<script>\s*try\{if\(localStorage\.getItem\("__framer_force_showing_editorbar_since"\)\)[\s\S]*?<\/script>/, "")
    .replace(/<link[^>]+href="https:\/\/fonts\.gstatic\.com"[^>]*>/g, "");

  return localize(html).replace(/<body\b[^>]*>/, "$&\n<script src=\"/caldren/preview.js\"></script>");
}

const snapshots = await Promise.all([...pages].map(async ([name, path]) => {
  const html = await (await fetchSource(origin + path)).text();
  findMedia(html);
  return [name, html];
}));

const runtimeNames = new Set(snapshots.flatMap(([, html]) => (
  [...html.matchAll(/https:\/\/framerusercontent\.com\/sites\/[\w-]+\/([\w.-]+\.mjs)/g)]
    .map(match => match[1])
)));
const searchIndexes = new Set(snapshots.flatMap(([, html]) => (
  [...html.matchAll(/https:\/\/framerusercontent\.com\/sites\/[\w-]+\/(searchIndex-[\w-]+\.json)/g)]
    .map(match => match[1])
)));

while (runtimeNames.size) {
  const names = [...runtimeNames];
  runtimeNames.clear();

  await inBatches(names, async name => {
    const source = (await (await fetchSource(cdn + sitePath + name)).text())
      .replace(/\n\/\/# sourceMappingURL=[^\n]*$/, "");
    entries.set(name, source);
    for (const match of source.matchAll(modulePattern)) {
      const dependency = match[1];
      if (!entries.has(dependency) && !outOfScope.test(dependency) && !names.includes(dependency)) {
        runtimeNames.add(dependency);
      }
    }
  });
}

// Keep the runtime fonts and the CMS chunks used when navigating between documents.
for (const source of entries.values()) {
  for (const match of source.matchAll(mediaPattern)) {
    if (/\.woff2?$/i.test(match[0])) media.add(match[0]);
  }
  for (const [, file, moduleUrl] of source.matchAll(cmsPattern)) {
    const url = cmsUrl(file, moduleUrl);
    cmsFiles.set(url, assetPath(url));
  }
}

const files = [
  ...[...media, showreel].map(url => [url, assetPath(url)]),
  ...variants,
  ...cmsFiles,
  ...[...searchIndexes].map(name => [cdn + sitePath + name, `/caldren/runtime/${name}`]),
];
console.log(`Mirroring ${entries.size} runtime files and ${files.length} media and CMS files`);
await inBatches(files, async ([url, path]) => {
  const response = await fetchSource(url);
  const root = cmsFiles.has(url) ? htmlRoot : assetsRoot;
  await save(join(root, path.slice("/caldren/".length)), Buffer.from(await response.arrayBuffer()));
});

await Promise.all([
  ...snapshots.map(([name, source]) => save(join(htmlRoot, `${name}.html`), preparePage(source))),
  ...[...entries].map(([name, source]) => save(join(assetsRoot, "runtime", name), localize(source))),
]);
