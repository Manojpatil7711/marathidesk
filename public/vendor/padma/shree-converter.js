/* MarathiDesk Shree-Dev-0714 adapter.
 * The upstream Padma files loaded below are GPL-2.0-or-later.
 * See /vendor/padma/THIRD-PARTY-NOTICES.md and /vendor/padma/GPL-2.0-or-later.txt.
 * This adapter is a small integration layer; it does not replace the upstream mapping.
 */
(function () {
  let readyPromise;
  const files = [
    "Padma.js",
    "Syllable.js",
    "parser.js",
    "DynamicFontParser.js",
    "Unicode_Shared.js",
    "Devanagari.js",
    "Shree_Dev_0714.js"
  ];

  function loadScript(file) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "/vendor/padma/" + file;
      script.async = false;
      script.onload = resolve;
      script.onerror = () => reject(new Error("Padma source load failed: " + file));
      document.head.appendChild(script);
    });
  }

  function convert(text) {
    const parser = new DynamicFontParser(String(text || ""), Shree_Dev_0714);
    let output = "";
    while (parser.more()) {
      const internal = parser.next();
      if (internal == null) break;
      for (let i = 0; i < internal.length; i++) {
        const symbol = internal.charAt(i);
        const mapped = Devanagari.fromPadma[symbol];
        output += mapped == null ? symbol : mapped;
      }
    }
    return output;
  }

  window.MarathiDeskShreeDev0714 = {
    ready() {
      if (!readyPromise) {
        readyPromise = (async () => {
          for (const file of files) await loadScript(file);
          Devanagari.initialize();
          if (!window.Padma || !window.Shree_Dev_0714 || !window.DynamicFontParser || !window.DeVanagari && !window.Devanagari) {
            throw new Error("Padma Shree-Dev-0714 engine did not initialize.");
          }
          return { convert, fontFace: Shree_Dev_0714.fontFace, displayName: Shree_Dev_0714.displayName };
        })();
      }
      return readyPromise;
    }
  };
})();
