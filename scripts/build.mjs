import {cp, mkdir, rm} from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const output = path.join(root, "..", "dist");
const files = [
  "index.html",
  "app.js",
  "styles.css",
  "site.js",
  "site-actions.js",
  "agent-manifest.json",
  "rallypoint_guide.network.json",
  "links.json",
  "agent-mcp.json",
  "_headers",
  "runtime",
  "bridge",
  ".well-known"
];

await rm(output, {recursive: true, force: true});
await mkdir(output, {recursive: true});
for (const file of files) {
  await cp(path.join(root, "..", file), path.join(output, file), {recursive: true});
}
console.log(`Built static site in ${output}`);
