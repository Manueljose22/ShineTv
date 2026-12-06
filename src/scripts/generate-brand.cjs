
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const OUTPUT_DIR = path.join(
  process.cwd(),
  "src",
  "assets",
  "images",
  "brand"
);

const NAVY = "#080D18";
const BLUE = "#1765FF";
const CYAN = "#45C7FF";

function createSvg({ size = 1024, background = "none", monochrome = false, tagline = false } = {}) {
  const stroke = monochrome ? "#FFFFFF" : `url(#tvGradient)`;

  const logo = `
    <defs>
      <linearGradient id="tvGradient" x1="180" y1="180" x2="850" y2="850" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="${CYAN}"/>
        <stop offset="100%" stop-color="${BLUE}"/>
      </linearGradient>
      <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="13" result="blur"/>
        <feMerge>
          <feMergeNode in="blur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>

    ${background !== "none" ? `<rect width="1024" height="1024" fill="${background}"/>` : ""}

    <g fill="none" stroke="${stroke}" stroke-width="34" stroke-linecap="round" stroke-linejoin="round" filter="url(#glow)">
      <rect x="190" y="270" width="644" height="450" rx="92"/>
      <path d="M390 785 H634"/>
      <path d="M512 720 V785"/>
    </g>

    <path d="M445 390 L445 600 L630 495 Z"
      fill="${monochrome ? "#FFFFFF" : CYAN}"
      stroke="none"/>

    ${tagline ? `
      <text x="512" y="900"
        text-anchor="middle"
        font-family="Arial, sans-serif"
        font-size="43"
        font-weight="700"
        letter-spacing="5"
        fill="${CYAN}">SUA TV NO BOLSO</text>
    ` : ""}
  `;

  return `
    <svg xmlns="http://www.w3.org/2000/svg"
      width="${size}" height="${size}" viewBox="0 0 1024 1024">
      ${logo}
    </svg>
  `;
}

async function generate() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const assets = [
    {
      file: "icon.png",
      svg: createSvg({ background: NAVY }),
    },
    {
      file: "adaptive-icon.png",
      svg: createSvg(),
    },
    {
      file: "adaptive-icon-mono.png",
      svg: createSvg({ monochrome: true }),
    },
    {
      file: "splash.png",
      svg: createSvg({ background: NAVY, tagline: true }),
    },
  ];

  for (const asset of assets) {
    await sharp(Buffer.from(asset.svg))
      .resize(1024, 1024)
      .png()
      .toFile(path.join(OUTPUT_DIR, asset.file));

    console.log(`Gerado: ${asset.file}`);
  }

  fs.writeFileSync(
    path.join(OUTPUT_DIR, "brand.svg"),
    createSvg({ background: NAVY, tagline: true })
  );

  console.log("\nIdentidade visual ShineTv gerada com sucesso!");
}

generate().catch((error) => {
  console.error("Erro ao gerar os assets:", error);
  process.exit(1);
});
