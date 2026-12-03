import fs from "node:fs";
import path from "node:path";

const outDir = path.join(process.cwd(), "public", "images", "demo");
fs.mkdirSync(outDir, { recursive: true });

// Brand placeholder logo matching the black boxed wordmark from code.html
// Replace public/images/logo.svg (or update src/components/layout/BrandLogo.tsx) with your official logo file.
const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 76" fill="none">
  <rect width="220" height="76" rx="4" fill="#111111"/>
  <rect x="6" y="6" width="208" height="64" rx="2" stroke="#c59a3f" stroke-opacity="0.45" stroke-width="1"/>
  <text x="110" y="33" text-anchor="middle" fill="#ffffff" font-family="Georgia, 'Times New Roman', serif" font-size="20" font-weight="700" letter-spacing="2.5">DOLLARS</text>
  <text x="110" y="51" text-anchor="middle" fill="#c59a3f" font-family="Georgia, 'Times New Roman', serif" font-size="14" font-weight="600" letter-spacing="4">BIJOUX</text>
  <text x="110" y="63" text-anchor="middle" fill="#a3a3a3" font-family="Arial, sans-serif" font-size="7" letter-spacing="1.8">DB INDUSTRIE</text>
</svg>`;

fs.writeFileSync(path.join(process.cwd(), "public", "images", "logo.svg"), logoSvg, "utf8");

function makeStudioCard({ title, subtitle, shape, dark = false }) {
  const bg = dark ? "#1c1c1e" : "#f4f2ee";
  const frame = dark ? "#2f2f32" : "#e5e0d8";
  const gold = "#c59a3f";
  const ink = dark ? "#f5f5f5" : "#1a1a1a";
  const muted = dark ? "#a1a1aa" : "#71717a";

  const shapes = {
    bracelet: `
      <ellipse cx="300" cy="270" rx="115" ry="62" stroke="${gold}" stroke-width="14" fill="none"/>
      <ellipse cx="300" cy="270" rx="115" ry="62" stroke="${ink}" stroke-opacity="0.18" stroke-width="2" stroke-dasharray="14 10" fill="none"/>
      <rect x="266" y="201" width="68" height="18" rx="4" fill="${gold}"/>`,
    signet: `
      <circle cx="300" cy="275" r="88" stroke="${gold}" stroke-width="14" fill="none"/>
      <ellipse cx="300" cy="198" rx="52" ry="36" fill="${gold}" stroke="${ink}" stroke-opacity="0.2" stroke-width="2"/>
      <path d="M300 176 L316 198 L300 220 L284 198 Z" stroke="${bg}" stroke-width="2" fill="none"/>`,
    box: `
      <rect x="200" y="220" width="200" height="120" rx="10" fill="#262628" stroke="${gold}" stroke-width="2.5"/>
      <line x1="200" y1="266" x2="400" y2="266" stroke="${gold}" stroke-width="2"/>
      <circle cx="272" cy="242" r="18" stroke="${gold}" stroke-width="4" fill="none"/>
      <circle cx="328" cy="242" r="18" stroke="${gold}" stroke-width="4" fill="none"/>`,
    chain: `
      <path d="M210 170 C210 340, 390 340, 390 170" stroke="${gold}" stroke-width="10" stroke-linecap="round" fill="none"/>
      <path d="M228 175 C228 318, 372 318, 372 175" stroke="${gold}" stroke-opacity="0.5" stroke-width="4" stroke-dasharray="8 8" fill="none"/>
      <circle cx="300" cy="316" r="18" fill="${gold}"/>`,
    ring: `
      <circle cx="300" cy="285" r="78" stroke="${gold}" stroke-width="11" fill="none"/>
      <polygon points="300,165 328,195 300,220 272,195" fill="${bg}" stroke="${gold}" stroke-width="4"/>`,
    pair: `
      <circle cx="265" cy="275" r="68" stroke="${gold}" stroke-width="11" fill="none"/>
      <circle cx="335" cy="275" r="68" stroke="${ink}" stroke-opacity="0.7" stroke-width="11" fill="none"/>`,
    earrings: `
      <circle cx="255" cy="240" r="16" stroke="${gold}" stroke-width="4" fill="none"/>
      <line x1="255" y1="256" x2="255" y2="335" stroke="${gold}" stroke-width="4"/>
      <circle cx="255" cy="345" r="12" fill="${gold}"/>
      <circle cx="345" cy="240" r="16" stroke="${gold}" stroke-width="4" fill="none"/>
      <line x1="345" y1="256" x2="345" y2="335" stroke="${gold}" stroke-width="4"/>
      <circle cx="345" cy="345" r="12" fill="${gold}"/>`,
    watch: `
      <rect x="278" y="150" width="44" height="60" rx="6" fill="${ink}" fill-opacity="0.8"/>
      <rect x="278" y="340" width="44" height="60" rx="6" fill="${ink}" fill-opacity="0.8"/>
      <circle cx="300" cy="275" r="66" fill="${bg}" stroke="${gold}" stroke-width="8"/>
      <line x1="300" y1="275" x2="300" y2="235" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>
      <line x1="300" y1="275" x2="332" y2="275" stroke="${gold}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="300" cy="275" r="5" fill="${ink}"/>`,
    medal: `
      <path d="M265 155 L292 228 M335 155 L308 228" stroke="${ink}" stroke-opacity="0.55" stroke-width="12" stroke-linecap="round"/>
      <circle cx="300" cy="292" r="72" fill="${bg}" stroke="${gold}" stroke-width="8"/>
      <circle cx="300" cy="292" r="54" stroke="${gold}" stroke-opacity="0.45" stroke-width="2" fill="none"/>
      <polygon points="300,256 310,280 336,282 316,298 322,324 300,310 278,324 284,298 264,282 290,280" fill="${gold}"/>`,
    cufflinks: `
      <rect x="206" y="232" width="76" height="76" rx="12" fill="${ink}" stroke="${gold}" stroke-width="5"/>
      <rect x="318" y="232" width="76" height="76" rx="12" fill="${ink}" stroke="${gold}" stroke-width="5"/>
      <text x="244" y="278" text-anchor="middle" fill="${gold}" font-family="Georgia, serif" font-size="24" font-weight="700">DB</text>
      <text x="356" y="278" text-anchor="middle" fill="${gold}" font-family="Georgia, serif" font-size="24" font-weight="700">DB</text>`,
    pin: `
      <polygon points="300,185 375,245 346,340 254,340 225,245" fill="${ink}" stroke="${gold}" stroke-width="6"/>
      <polygon points="300,214 344,250 328,308 272,308 256,250" stroke="${gold}" stroke-width="2" fill="none"/>
      <circle cx="300" cy="268" r="14" fill="${gold}"/>`,
    keychain: `
      <circle cx="300" cy="200" r="34" stroke="${ink}" stroke-opacity="0.7" stroke-width="7" fill="none"/>
      <line x1="300" y1="234" x2="300" y2="262" stroke="${gold}" stroke-width="6"/>
      <rect x="256" y="262" width="88" height="106" rx="14" fill="${ink}" stroke="${gold}" stroke-width="4"/>
      <line x1="276" y1="308" x2="324" y2="308" stroke="${gold}" stroke-width="2.5"/>
      <line x1="284" y1="324" x2="316" y2="324" stroke="${gold}" stroke-opacity="0.6" stroke-width="2"/>`,
    compass: `
      <circle cx="300" cy="272" r="76" stroke="${gold}" stroke-width="5" fill="none"/>
      <path d="M300 205 L264 328 M300 205 L336 328" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>
      <path d="M256 286 L300 326 L344 286" stroke="${gold}" stroke-width="4" fill="none"/>`,
    scales: `
      <line x1="300" y1="190" x2="300" y2="342" stroke="${gold}" stroke-width="6"/>
      <line x1="226" y1="222" x2="374" y2="222" stroke="${gold}" stroke-width="5"/>
      <path d="M226 222 L206 282 L246 282 Z M374 222 L354 282 L394 282 Z" stroke="${ink}" stroke-width="3" fill="none"/>
      <line x1="264" y1="342" x2="336" y2="342" stroke="${gold}" stroke-width="8" stroke-linecap="round"/>`,
  };

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" fill="none">
  <rect width="600" height="600" fill="${bg}"/>
  <rect x="28" y="28" width="544" height="544" rx="16" stroke="${frame}" stroke-width="1.5"/>
  <text x="300" y="84" text-anchor="middle" fill="${gold}" font-family="Arial, sans-serif" font-size="13" font-weight="700" letter-spacing="4">DOLLARS BIJOUX • VISUEL DÉMO</text>
  ${shapes[shape] || shapes.ring}
  <line x1="240" y1="454" x2="360" y2="454" stroke="${frame}" stroke-width="1.5"/>
  <text x="300" y="492" text-anchor="middle" fill="${ink}" font-family="Georgia, 'Times New Roman', serif" font-size="24" font-weight="700">${title}</text>
  <text x="300" y="522" text-anchor="middle" fill="${muted}" font-family="Arial, sans-serif" font-size="14" letter-spacing="1.2">${subtitle}</text>
</svg>`;
}

const assets = [
  // New arrivals & products
  { file: "gourmette-imperiale.svg", title: "Gourmette Impériale", subtitle: "ACIER 316L • DORURE 18K", shape: "bracelet" },
  { file: "chevaliere-sceau.svg", title: "Chevalière Sceau Héraldique", subtitle: "ACIER PUR • GRAVURE ATELIER", shape: "signet" },
  { file: "duo-coeur-velours.svg", title: "Duo Cœur Aimanté", subtitle: "COFFRET 2 PIÈCES", shape: "box" },
  { file: "chaine-corde-18k.svg", title: "Chaîne Corde Tressée", subtitle: "OR 18K • INALTÉRABLE", shape: "chain" },
  { file: "alliance-eternelle.svg", title: "Alliance Éternelle", subtitle: "ACIER 316L & FINITION OR", shape: "pair" },
  { file: "solitaire-royale.svg", title: "Bague Solitaire Royale", subtitle: "FIANÇAILLES • ZIRCONIUM", shape: "ring" },
  { file: "montre-atelier.svg", title: "Montre Atelier Chrono", subtitle: "ACIER BROSSÉ • VERRE MINÉRAL", shape: "watch" },
  { file: "boucles-perle.svg", title: "Boucles Éclat Doré", subtitle: "ACIER 316L HYPOALLERGÉNIQUE", shape: "earrings" },
  { file: "product-default.svg", title: "Création Joaillerie", subtitle: "DOLLARS BIJOUX", shape: "ring" },

  // Categories
  { file: "cat-bagues.svg", title: "Bagues", subtitle: "CATALOGUE", shape: "ring" },
  { file: "cat-chaines-reins.svg", title: "Chaînes de reins", subtitle: "CATALOGUE", shape: "chain" },
  { file: "cat-chaines.svg", title: "Chaînes", subtitle: "CATALOGUE", shape: "chain" },
  { file: "cat-alliances.svg", title: "Alliances", subtitle: "MARIAGE", shape: "pair" },
  { file: "cat-fiancailles.svg", title: "Fiançailles", subtitle: "SOLITAIRES", shape: "ring" },
  { file: "cat-boucles.svg", title: "Boucles d'oreilles", subtitle: "CATALOGUE", shape: "earrings" },
  { file: "cat-chevillieres.svg", title: "Chevillières", subtitle: "CATALOGUE", shape: "bracelet" },
  { file: "cat-gourmettes.svg", title: "Gourmettes", subtitle: "CATALOGUE", shape: "bracelet" },
  { file: "cat-montres.svg", title: "Montres", subtitle: "HORLOGERIE", shape: "watch" },
  { file: "cat-packs.svg", title: "Packs complets", subtitle: "COFFRETS CADEAUX", shape: "box" },

  // Professions
  { file: "prof-sante.svg", title: "Santé & Médecine", subtitle: "CADUCÉE & SERMENT", shape: "medal" },
  { file: "prof-droit.svg", title: "Droit & Justice", subtitle: "BALANCE DE THÉMIS", shape: "scales" },
  { file: "prof-ingenieurs.svg", title: "Ingénieurs & Architectes", subtitle: "COMPAS & ÉQUERRE", shape: "compass" },
  { file: "prof-armees.svg", title: "Défense & Armées", subtitle: "CHEVALIÈRES HÉRALDIQUES", shape: "signet" },

  // Corporate
  { file: "corp-pins.svg", title: "Pin's & Insignes", subtitle: "DB INDUSTRIE • B2B", shape: "pin" },
  { file: "corp-manchettes.svg", title: "Boutons de manchette", subtitle: "DB INDUSTRIE • B2B", shape: "cufflinks" },
  { file: "corp-porte-cles.svg", title: "Porte-clés gravés", subtitle: "DB INDUSTRIE • B2B", shape: "keychain" },
  { file: "corp-medailles.svg", title: "Médailles & Trophées", subtitle: "DB INDUSTRIE • B2B", shape: "medal" },
  { file: "corp-coffrets.svg", title: "Coffrets cadeaux", subtitle: "DB INDUSTRIE • B2B", shape: "box" },
];

for (const item of assets) {
  fs.writeFileSync(path.join(outDir, item.file), makeStudioCard(item), "utf8");
}

console.log(`Generated ${assets.length} demo studio SVGs and brand logo.`);
