import type { GarmentSilhouette } from "@field-gear/shared";
import { getGarmentPaths } from "@field-gear/shared";

export interface GarmentSvgRenderInput {
  silhouette: GarmentSilhouette;
  view: "front" | "back" | "side";
  zones: {
    body: string;
    sleeves: string;
    collar: string;
    trim: string;
    accent: string;
  };
  pattern: {
    id: string;
    color: string;
    opacity: number;
  };
}

function buildPatternDef(patternId: string, color: string, opacity: number): string {
  switch (patternId) {
    case "vertical-stripes":
      return `<pattern id="fgPat" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="22" height="44" fill="${color}" fill-opacity="${opacity}"/></pattern>`;
    case "hoops":
      return `<pattern id="fgPat" width="44" height="52" patternUnits="userSpaceOnUse"><rect width="44" height="26" fill="${color}" fill-opacity="${opacity}"/></pattern>`;
    case "pinstripes":
      return `<pattern id="fgPat" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="3" height="18" fill="${color}" fill-opacity="${opacity}"/></pattern>`;
    case "chevron":
      return `<pattern id="fgPat" width="120" height="70" patternUnits="userSpaceOnUse"><path d="M0,20 L60,55 L120,20 L120,42 L60,77 L0,42 Z" fill="${color}" fill-opacity="${opacity}"/></pattern>`;
    case "diagonal-sash":
      return `<pattern id="fgPat" width="500" height="560" patternUnits="userSpaceOnUse"><polygon points="300,0 440,0 180,560 40,560" fill="${color}" fill-opacity="${opacity}"/></pattern>`;
    case "hex-mesh":
      return `<pattern id="fgPat" width="28" height="24" patternUnits="userSpaceOnUse"><path d="M14 0 L28 7 L28 17 L14 24 L0 17 L0 7 Z" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="1.6"/></pattern>`;
    case "halftone-fade":
      return `<linearGradient id="fgPat" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="${color}" stop-opacity="0"/><stop offset="55%" stop-color="${color}" stop-opacity="${opacity * 0.45}"/><stop offset="100%" stop-color="${color}" stop-opacity="${opacity}"/></linearGradient>`;
    default:
      return "";
  }
}

export function buildInteractiveGarmentSvg(input: GarmentSvgRenderInput): string {
  const paths = getGarmentPaths(input.silhouette, input.view);
  const patternDef = buildPatternDef(input.pattern.id, input.pattern.color, input.pattern.opacity);
  const hasPattern = input.pattern.id !== "solid" && patternDef.length > 0;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${paths.viewBox}" width="500" height="560">
    <defs>
      <clipPath id="fgBodyClip"><path d="${paths.bodyPath}"/></clipPath>
      <clipPath id="fgFullClip"><path d="${paths.clipPath}"/></clipPath>
      <linearGradient id="fgFabricLight" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.16"/>
        <stop offset="45%" stop-color="#FFFFFF" stop-opacity="0.02"/>
        <stop offset="100%" stop-color="#000000" stop-opacity="0.20"/>
      </linearGradient>
      <radialGradient id="fgChestContour" cx="50%" cy="38%" r="48%">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.10"/>
        <stop offset="100%" stop-color="#000000" stop-opacity="0.14"/>
      </radialGradient>
      ${patternDef}
    </defs>
    <path d="${paths.bodyPath}" fill="${input.zones.body}"/>
    ${paths.sleevesPaths.map((p) => `<path d="${p}" fill="${input.zones.sleeves}"/>`).join("")}
    ${hasPattern ? `<rect x="0" y="0" width="500" height="560" fill="url(#fgPat)" clip-path="url(#fgBodyClip)"/>` : ""}
    ${paths.accentPaths.map((p) => `<path d="${p}" fill="${input.zones.accent}"/>`).join("")}
    ${paths.trimPaths.map((p) => `<path d="${p}" fill="${input.zones.trim}"/>`).join("")}
    <path d="${paths.collarPath}" fill="${input.zones.collar}"/>
    <path d="${paths.clipPath}" fill="url(#fgChestContour)"/>
    <path d="${paths.clipPath}" fill="url(#fgFabricLight)"/>
    ${paths.seamLines.map((p) => `<path d="${p}" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.4" stroke-dasharray="4 3"/>`).join("")}
    <path d="${paths.clipPath}" fill="none" stroke="rgba(11,11,12,0.28)" stroke-width="2"/>
  </svg>`;
}
