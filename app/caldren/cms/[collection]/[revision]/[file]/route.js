import { readFile } from "node:fs/promises";
import { join } from "node:path";

const idPattern = /^[\w-]+$/;
const filePattern = /^[\w-]+\.framercms$/;

export async function GET(request, { params }) {
  const { collection, revision, file } = await params;
  if (!idPattern.test(collection) || !idPattern.test(revision) || !filePattern.test(file)) {
    return new Response(null, { status: 404 });
  }

  let contents;
  try {
    contents = await readFile(join(process.cwd(), "app", "_reference", "cms", collection, revision, file));
  } catch (error) {
    if (error.code === "ENOENT") return new Response(null, { status: 404 });
    throw error;
  }

  const range = new URL(request.url).searchParams.get("range");
  if (range !== null) {
    // Framer's CMS reader asks for concatenated inclusive byte ranges with a 200 response.
    const ranges = range.split(",");
    if (ranges.length > 256) return new Response(null, { status: 416 });

    const chunks = [];
    let total = 0;
    for (const segment of ranges) {
      const match = /^(\d+)-(\d+)$/.exec(segment);
      if (!match) return new Response(null, { status: 416 });

      const start = Number(match[1]);
      const end = Number(match[2]);
      if (end < start || end >= contents.length) return new Response(null, { status: 416 });

      const chunk = contents.subarray(start, end + 1);
      total += chunk.length;
      if (total > contents.length) return new Response(null, { status: 416 });
      chunks.push(chunk);
    }
    contents = Buffer.concat(chunks, total);
  }

  return new Response(contents, {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Length": String(contents.byteLength),
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
