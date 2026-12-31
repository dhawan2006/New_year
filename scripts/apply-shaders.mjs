// Writes edited shaders from shaders/ back into the site's scripts in public/.
// The site's code reads its shaders from its own bundle, so after editing a file
// in shaders/, run:  npm run shaders:apply   (then reload the page)
import { readFileSync, writeFileSync } from "node:fs";

const manifestPath = "shaders/manifest.json";
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));

// The literal's source text for this code. Template literals (`…`) hold the code
// as written; "…" and '…' strings need their quotes, backslashes and newlines escaped.
function encode(code, quote) {
  if (quote === "`") return code;
  return code
    .replace(/\\/g, "\\\\")
    .replace(quote === '"' ? /"/g : /'/g, "\\" + quote)
    .replace(/\r/g, "\\r")
    .replace(/\n/g, "\\n");
}

let updated = 0;
for (const shader of manifest.shaders) {
  const code = readFileSync(shader.file, "utf8");
  if (code === shader.code) continue;
  const raw = encode(code, shader.quote);
  const script = readFileSync(shader.script, "utf8");
  const from = shader.quote + shader.raw + shader.quote;
  if (!script.includes(from)) {
    console.warn(`Couldn't find ${shader.file}'s original code in ${shader.script}; skipped.`);
    continue;
  }
  writeFileSync(shader.script, script.split(from).join(shader.quote + raw + shader.quote));
  shader.raw = raw;
  shader.code = code;
  updated++;
  console.log(`Updated ${shader.script} from ${shader.file}`);
}
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
console.log(updated ? `${updated} shader(s) applied.` : "No shader changes to apply.");
