import { cp, mkdir, readdir, readFile } from "node:fs/promises";
import { build } from "esbuild";

const ruleFolder = new URL("../Web/vendor/rules/", import.meta.url);
const rules = {};
for (const name of (await readdir(ruleFolder)).sort()) {
  const { $schema, ...definitions } = JSON.parse(
    await readFile(new URL(name, ruleFolder), "utf8"),
  );
  for (const [key, definition] of Object.entries(definitions)) {
    if (Object.hasOwn(rules, key)) throw new Error(`Duplicate consent rule: ${key}`);
    rules[key] = definition;
  }
}

const output = "build/extension";
await mkdir(output, { recursive: true });
await Promise.all([
  build({
    entryPoints: ["Web/content.js", "Web/popup.js"],
    bundle: true,
    define: { BUNDLED_RULES: JSON.stringify(rules) },
    outdir: output,
    target: "safari17",
  }),
  ...["manifest.json", "popup.html", "popup.css", "dark.css", "blocking-rules.json", "icon-48.png", "icon-96.png", "icon-128.png", "toolbar-32.png", "toolbar-64.png"].map((file) =>
    cp(`Web/${file}`, `${output}/${file}`),
  ),
  cp("Web/vendor/LICENSE", `${output}/Consent-O-Matic-LICENSE.txt`),
]);
