import { existsSync, mkdirSync, renameSync } from "node:fs";
import path from "node:path";

const dist = path.resolve("dist");
for (const locale of ["mr", "hi", "en"]) {
  const source = path.join(dist, `${locale}.html`);
  const directory = path.join(dist, locale);
  const target = path.join(directory, "index.html");
  if (!existsSync(source)) throw new Error(`Missing Astro locale homepage: ${source}`);
  if (existsSync(target)) throw new Error(`Refusing to overwrite existing locale homepage: ${target}`);
  mkdirSync(directory, { recursive: true });
  renameSync(source, target);
  console.log(`Moved ${source} to ${target}`);
}
