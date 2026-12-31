// Política de segurança (CSP) da página: só roda o código que está no próprio index.html, reconhecido pela impressão
// digital (sha256) do <script>. Este endereço (iptvquantic.github.io) é o mesmo do Meu Caixa e do NEXUS HUB, então um
// código injetado aqui alcançaria a conta aberta lá: com a digital, ele simplesmente não roda.
// Mexeu no código da página? Rode: node scripts/csp.js   (o robô do briefing também refaz sozinho todo dia)
const crypto = require("crypto");
const fs = require("fs");

const META = /(<meta http-equiv="Content-Security-Policy" content="[^"]*?script-src )([^;"]+)/;

function aplicarCsp(html) {
  if (!META.test(html)) throw new Error("não achei a política de segurança (CSP) no index.html");
  const digitais = [...html.matchAll(/<script>([\s\S]*?)<\/script\s*>/gi)]
    .map((m) => "'sha256-" + crypto.createHash("sha256").update(m[1].replace(/\r\n?/g, "\n"), "utf8").digest("base64") + "'");
  if (!digitais.length) throw new Error("nenhum <script> na página");
  return html.replace(META, (_, antes) => antes + digitais.join(" "));
}

module.exports = { aplicarCsp };

if (require.main === module) {
  const antes = fs.readFileSync("index.html", "utf-8");
  const depois = aplicarCsp(antes);
  if (process.argv.includes("--conferir")) {
    if (antes !== depois) { console.error("A política de segurança está desatualizada: rode node scripts/csp.js"); process.exit(1); }
    console.log("Política de segurança em dia.");
  } else {
    if (antes !== depois) fs.writeFileSync("index.html", depois);
    console.log(antes === depois ? "Política de segurança já estava em dia." : "Política de segurança refeita.");
  }
}
