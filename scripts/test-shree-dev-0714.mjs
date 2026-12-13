import { readFileSync } from "node:fs";
import vm from "node:vm";
import path from "node:path";

const root = process.cwd();
const files = [
  "Padma.js",
  "Syllable.js",
  "parser.js",
  "DynamicFontParser.js",
  "Unicode_Shared.js",
  "Devanagari.js",
  "Shree_Dev_0714.js"
];
const context = vm.createContext({ console });
for (const file of files) {
  const source = readFileSync(path.join(root, "public/vendor/padma", file), "utf8");
  vm.runInContext(source, context, { filename: file, timeout: 5000 });
}
const results = vm.runInContext(`(() => {
  Devanagari.initialize();
  function convert(value) {
    const parser = new DynamicFontParser(value, Shree_Dev_0714);
    let output = "";
    while (parser.more()) {
      const internal = parser.next();
      if (internal == null) break;
      for (let i = 0; i < internal.length; i++) {
        const symbol = internal.charAt(i);
        output += Devanagari.fromPadma[symbol] == null ? symbol : Devanagari.fromPadma[symbol];
      }
    }
    return output;
  }
  return {
    fontFace: Shree_Dev_0714.fontFace,
    vowelA: convert("A"),
    consonantKa: convert("H"),
    consonantKaAa: convert("Hm"),
    conjunctKsha: convert(Shree_Dev_0714.conjct_KSH),
    marathiLla: convert(Shree_Dev_0714.consnt_LLA),
    marathiRha: convert(Shree_Dev_0714.consnt_RHA),
    mappingCount: Object.keys(Shree_Dev_0714.toPadma).length
  };
})()`, context, { timeout: 5000 });

if (results.fontFace !== "Shree-Dev-0714") throw new Error("Unexpected Shree font face.");
if (results.vowelA !== "अ") throw new Error("Independent vowel mapping failed: " + results.vowelA);
if (results.consonantKa !== "क") throw new Error("Consonant mapping failed: " + results.consonantKa);
if (results.consonantKaAa !== "का") throw new Error("Consonant + matra mapping failed: " + results.consonantKaAa);
if (results.conjunctKsha !== "क्ष") throw new Error("Conjunct mapping failed: " + results.conjunctKsha);
if (results.marathiLla !== "ळ") throw new Error("Marathi LLA mapping failed: " + results.marathiLla);
if (results.marathiRha !== "ऱ") throw new Error("Marathi RHA mapping failed: " + results.marathiRha);
if (results.mappingCount < 100) throw new Error("Shree mapping table appears incomplete.");
console.log("Shree-Dev-0714 engine checks passed:", results);
