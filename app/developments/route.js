import { serveReference } from "../_reference/respond";

export const dynamic = "force-static";

export function GET() {
  return serveReference("developments");
}
