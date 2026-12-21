#!/usr/bin/env node
/*
 * src/proxy.ts imports src/data/xquad-moved.generated.json, which scripts/sync-xquad.mjs
 * writes from xquad's release history. A checkout that has not synced (a fresh clone, or
 * no network) has no such file, and the import would break `next typegen`, `tsc` and
 * `next dev`. This writes the portal's own entries there instead, so those still redirect.
 *
 * A table a sync wrote is left alone. `npm run build` always syncs first, so a build never
 * ships this fallback.
 */
import { copyFileSync, existsSync } from "node:fs";
import path from "node:path";

const data = path.resolve(import.meta.dirname, "../src/data");
const generated = path.join(data, "xquad-moved.generated.json");
if (!existsSync(generated)) {
  copyFileSync(path.join(data, "xquad-moved.json"), generated);
  console.log("ensure-xquad-moved: no synced moved-page table; using the portal's own entries (run npm run xquad:sync for the rest).");
}
