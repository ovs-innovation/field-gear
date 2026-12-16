import type { CurrencyCode, EnquiryStatus, GarmentSilhouette, QuotationStatus } from "../types";

export const BRAND_COLORS = {
  black: "#0B0B0C",
  orange: "#FF4B1F",
  orangeHover: "#EA451C",
  navy: "#0B1F3A",
  lightGrey: "#F2F2F0",
  white: "#FFFFFF",
} as const;

export const ENQUIRY_STATUSES: EnquiryStatus[] = [
  "New",
  "Under Review",
  "Contacted",
  "Quotation Sent",
  "Approved",
  "Rejected",
  "Completed",
];

export const QUOTATION_STATUSES: QuotationStatus[] = [
  "Draft",
  "Sent",
  "Approved",
  "Rejected",
  "Expired",
];

export const CURRENCY_SYMBOLS: Record<CurrencyCode | string, string> = {
  GBP: "£",
  USD: "$",
  EUR: "€",
  INR: "₹",
  ZAR: "R",
};

export function formatCurrency(amount: number, currency: string = "GBP"): string {
  const sym = CURRENCY_SYMBOLS[currency] ?? `${currency} `;
  return `${sym}${amount.toLocaleString("en-GB", {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export const KIT_SIZE_OPTIONS = [
  "YTH-S",
  "YTH-M",
  "YTH-L",
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "2XL",
  "3XL",
  "4XL",
] as const;

export interface PatternPreset {
  id: string;
  name: string;
  description: string;
}

export const KIT_PATTERNS: PatternPreset[] = [
  { id: "solid", name: "Solid Clean", description: "Pure base colour without overlay" },
  { id: "vertical-stripes", name: "Pro Stripes", description: "Classic vertical match stripes" },
  { id: "hoops", name: "Club Hoops", description: "Horizontal rugby & club hoops" },
  { id: "chevron", name: "Victory Chevron", description: "Sharp athletic chest chevrons" },
  { id: "diagonal-sash", name: "Diagonal Sash", description: "Dynamic shoulder-to-hip sash" },
  { id: "pinstripes", name: "Tailored Pinstripes", description: "Crisp fine vertical lines" },
  { id: "hex-mesh", name: "Hex Tech Mesh", description: "Sublimated technical micro-grid" },
  { id: "halftone-fade", name: "Gradient Speed", description: "Directional athletic fade" },
];

export const KIT_SWATCHES = [
  { name: "Field Black", hex: "#0B0B0C" },
  { name: "Signal Orange", hex: "#FF4B1F" },
  { name: "Turf Navy", hex: "#0B1F3A" },
  { name: "Pure White", hex: "#FFFFFF" },
  { name: "Light Grey", hex: "#F2F2F0" },
  { name: "Crimson Red", hex: "#C8102E" },
  { name: "Royal Blue", hex: "#0047AB" },
  { name: "Emerald Green", hex: "#006B3F" },
  { name: "Championship Gold", hex: "#FFB81C" },
  { name: "Sky Blue", hex: "#38BDF8" },
  { name: "Maroon", hex: "#6B1D2F" },
  { name: "Graphite", hex: "#374151" },
];

export const KIT_FONTS = [
  { name: "Athletic Block", value: "Impact, Haettenschweiler, 'Arial Narrow Bold', sans-serif" },
  { name: "Modern Condensed", value: "'Arial Narrow', Arial, sans-serif" },
  { name: "Bold Grotesque", value: "Arial, Helvetica, sans-serif" },
  { name: "Classic Varsity", value: "Georgia, serif" },
  { name: "Tech Mono", value: "'Courier New', monospace" },
];

export interface GarmentZonePaths {
  viewBox: string;
  clipPath: string;
  bodyPath: string;
  sleevesPaths: string[];
  collarPath: string;
  trimPaths: string[];
  accentPaths: string[];
  seamLines: string[];
}

export function getGarmentPaths(
  silhouette: GarmentSilhouette,
  view: "front" | "back" | "side"
): GarmentZonePaths {
  if (silhouette === "shorts") {
    return {
      viewBox: "0 0 500 560",
      clipPath: "M120,70 L380,70 L425,445 L285,465 L250,280 L215,465 L75,445 Z",
      bodyPath: "M120,70 L380,70 L425,445 L285,465 L250,280 L215,465 L75,445 Z",
      sleevesPaths: [
        "M118,120 L78,440 L108,443 L135,130 Z",
        "M382,120 L422,440 L392,443 L365,130 Z",
      ],
      collarPath: "M120,70 L380,70 L386,112 L114,112 Z",
      trimPaths: [
        "M75,432 L217,452 L215,465 L75,445 Z",
        "M425,432 L283,452 L285,465 L425,445 Z",
      ],
      accentPaths: ["M125,90 L375,90 L377,98 L123,98 Z"],
      seamLines: ["M250,112 L250,280", "M120,112 L380,112"],
    };
  }

  if (silhouette === "jersey-sleeveless") {
    const isBack = view === "back";
    return {
      viewBox: "0 0 500 560",
      clipPath: isBack
        ? "M165,55 Q250,70 335,55 L368,145 Q348,225 362,285 L370,505 L130,505 L138,285 Q152,225 132,145 Z"
        : "M165,55 Q250,120 335,55 L368,145 Q348,225 362,285 L370,505 L130,505 L138,285 Q152,225 132,145 Z",
      bodyPath: isBack
        ? "M165,55 Q250,70 335,55 L368,145 Q348,225 362,285 L370,505 L130,505 L138,285 Q152,225 132,145 Z"
        : "M165,55 Q250,120 335,55 L368,145 Q348,225 362,285 L370,505 L130,505 L138,285 Q152,225 132,145 Z",
      sleevesPaths: [
        "M132,145 Q152,225 138,285 L155,285 Q168,225 148,145 Z",
        "M368,145 Q348,225 362,285 L345,285 Q332,225 352,145 Z",
      ],
      collarPath: isBack
        ? "M165,55 Q250,70 335,55 L328,74 Q250,88 172,74 Z"
        : "M165,55 Q250,120 335,55 L324,72 Q250,136 176,72 Z",
      trimPaths: ["M130,490 L370,490 L370,505 L130,505 Z"],
      accentPaths: [
        "M136,285 L156,285 L152,490 L130,490 Z",
        "M364,285 L344,285 L348,490 L370,490 Z",
      ],
      seamLines: ["M132,488 L368,488"],
    };
  }

  if (view === "side") {
    return {
      viewBox: "0 0 500 560",
      clipPath: "M195,58 L305,68 L355,155 L350,505 L155,505 L145,155 Z",
      bodyPath: "M195,58 L305,68 L355,155 L350,505 L155,505 L145,155 Z",
      sleevesPaths: ["M195,78 L305,86 L342,245 L158,245 Z"],
      collarPath: "M195,58 L305,68 L295,86 L205,78 Z",
      trimPaths: [
        "M158,232 L342,232 L342,248 L158,248 Z",
        "M155,492 L350,492 L350,505 L155,505 Z",
      ],
      accentPaths: ["M228,248 L272,248 L272,492 L228,492 Z"],
      seamLines: ["M250,248 L250,505"],
    };
  }

  const isBack = view === "back";
  const isLongSleeve =
    silhouette === "hoodie" || silhouette === "jacket" || silhouette === "tracksuit";
  const isPolo = silhouette === "jersey-polo";

  const bodyPath = isBack
    ? "M172,56 Q250,74 328,56 L364,132 L368,506 L132,506 L136,132 Z"
    : "M172,56 Q250,108 328,56 L364,132 L368,506 L132,506 L136,132 Z";

  const sleevesPaths = isLongSleeve
    ? [
        "M172,56 L136,132 L46,358 L92,382 L144,230 L136,132 Z",
        "M328,56 L364,132 L454,358 L408,382 L356,230 L364,132 Z",
      ]
    : [
        "M172,56 L136,132 L44,238 L94,280 L144,216 L136,132 Z",
        "M328,56 L364,132 L456,238 L406,280 L356,216 L364,132 Z",
      ];

  const collarPath = isBack
    ? "M172,56 Q250,74 328,56 L322,74 Q250,92 178,74 Z"
    : silhouette === "jersey-vneck"
      ? "M172,56 L250,130 L328,56 L315,52 L250,112 L185,52 Z"
      : isPolo
        ? "M172,56 L250,104 L328,56 L338,88 L262,118 L250,158 L238,118 L162,88 Z"
        : "M172,56 Q250,112 328,56 L320,74 Q250,128 180,74 Z";

  const trimPaths = isLongSleeve
    ? [
        "M46,358 L92,382 L99,366 L53,342 Z",
        "M454,358 L408,382 L401,366 L447,342 Z",
        "M132,492 L368,492 L368,506 L132,506 Z",
      ]
    : [
        "M44,238 L94,280 L103,267 L53,225 Z",
        "M456,238 L406,280 L397,267 L447,225 Z",
        "M132,492 L368,492 L368,506 L132,506 Z",
      ];

  const accentPaths = [
    "M136,210 L152,210 L150,492 L132,492 Z",
    "M364,210 L348,210 L350,492 L368,492 Z",
  ];

  const fullOutline = isLongSleeve
    ? isBack
      ? "M172,56 Q250,74 328,56 L454,358 L408,382 L356,230 L368,506 L132,506 L144,230 L92,382 L46,358 Z"
      : "M172,56 Q250,108 328,56 L454,358 L408,382 L356,230 L368,506 L132,506 L144,230 L92,382 L46,358 Z"
    : isBack
      ? "M172,56 Q250,74 328,56 L456,238 L406,280 L356,216 L368,506 L132,506 L144,216 L94,280 L44,238 Z"
      : "M172,56 Q250,108 328,56 L456,238 L406,280 L356,216 L368,506 L132,506 L144,216 L94,280 L44,238 Z";

  const seamLines = ["M136,132 L144,216", "M364,132 L356,216", "M132,490 L368,490"];
  if (silhouette === "jacket" && !isBack) {
    seamLines.push("M250,110 L250,506");
  }

  return {
    viewBox: "0 0 500 560",
    clipPath: fullOutline,
    bodyPath,
    sleevesPaths,
    collarPath,
    trimPaths,
    accentPaths,
    seamLines,
  };
}

export function buildGarmentMockupSvg(opts: {
  silhouette?: GarmentSilhouette;
  view?: "front" | "back";
  bodyColor?: string;
  sleeveColor?: string;
  collarColor?: string;
  trimColor?: string;
  accentColor?: string;
  label?: string;
  number?: string;
}): string {
  const silhouette = opts.silhouette ?? "jersey-vneck";
  const view = opts.view ?? "front";
  const body = opts.bodyColor ?? "#0B1F3A";
  const sleeves = opts.sleeveColor ?? "#FF4B1F";
  const collar = opts.collarColor ?? "#FFFFFF";
  const trim = opts.trimColor ?? "#FFFFFF";
  const accent = opts.accentColor ?? "#FF4B1F";
  const paths = getGarmentPaths(silhouette, view);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${paths.viewBox}" width="800" height="896">
    <defs>
      <linearGradient id="fgShade" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.14"/>
        <stop offset="50%" stop-color="#000000" stop-opacity="0.02"/>
        <stop offset="100%" stop-color="#000000" stop-opacity="0.18"/>
      </linearGradient>
    </defs>
    <rect width="500" height="560" fill="#F2F2F0"/>
    <path d="${paths.bodyPath}" fill="${body}"/>
    ${paths.sleevesPaths.map((p) => `<path d="${p}" fill="${sleeves}"/>`).join("")}
    ${paths.accentPaths.map((p) => `<path d="${p}" fill="${accent}"/>`).join("")}
    ${paths.trimPaths.map((p) => `<path d="${p}" fill="${trim}"/>`).join("")}
    <path d="${paths.collarPath}" fill="${collar}"/>
    <path d="${paths.clipPath}" fill="url(#fgShade)"/>
    <path d="${paths.clipPath}" fill="none" stroke="rgba(11,11,12,0.18)" stroke-width="2"/>
    ${paths.seamLines
      .map(
        (p) =>
          `<path d="${p}" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.5" stroke-dasharray="4 3"/>`
      )
      .join("")}
    ${
      opts.label
        ? `<text x="250" y="${view === "back" ? "185" : "220"}" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="22" letter-spacing="2" fill="#FFFFFF">${opts.label}</text>`
        : ""
    }
    ${
      opts.number
        ? `<text x="250" y="340" text-anchor="middle" font-family="Impact,Arial,sans-serif" font-weight="900" font-size="112" fill="#FFFFFF">${opts.number}</text>`
        : ""
    }
  </svg>`;
}
