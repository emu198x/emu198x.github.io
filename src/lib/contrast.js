// Accessible inks for a machine's colour (198x decisions/family-visual-identity.md
// §3a). The declared colour is the brand; the fill and the ink a page renders
// are derived from it against a surface and a contrast floor, and are never
// written down. Ported from Code198x's src/lib/contrast.ts.

const hexToRgb = (hex) => {
  const h = hex.replace('#', '');
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
};

const rgbToHex = ({ r, g, b }) =>
  `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;

function rgbToHsl({ r, g, b }) {
  const [rn, gn, bn] = [r / 255, g / 255, b / 255];
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === rn ? (gn - bn) / d + (gn < bn ? 6 : 0) : max === gn ? (bn - rn) / d + 2 : (rn - gn) / d + 4;
  return { h: h / 6, s, l };
}

function hslToRgb(h, s, l) {
  if (s === 0) return { r: l * 255, g: l * 255, b: l * 255 };
  const hue = (p, q, t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return { r: hue(p, q, h + 1 / 3) * 255, g: hue(p, q, h) * 255, b: hue(p, q, h - 1 / 3) * 255 };
}

const luminance = ({ r, g, b }) => {
  const lin = (c) => (c / 255 <= 0.03928 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};

export function contrastRatio(a, b) {
  const [la, lb] = [luminance(hexToRgb(a)), luminance(hexToRgb(b))];
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/**
 * The colour nearest `fg` in lightness, with its hue and saturation, that
 * meets `ratio` against `bg`. A colour that already meets it is unchanged.
 */
export function accessibleInk(fg, bg, ratio = 4.5) {
  if (contrastRatio(fg, bg) >= ratio) return fg;
  const { h, s, l } = rgbToHsl(hexToRgb(fg));
  const darken = luminance(hexToRgb(bg)) > 0.18;
  const candidate = (lightness) => rgbToHex(hslToRgb(h, s, Math.min(1, Math.max(0, lightness))));
  let [lo, hi] = darken ? [0, l] : [l, 1];
  let best = candidate(darken ? 0 : 1);
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    const hex = candidate(mid);
    if (contrastRatio(hex, bg) >= ratio) {
      best = hex;
      if (darken) lo = mid;
      else hi = mid;
    } else if (darken) hi = mid;
    else lo = mid;
  }
  return best;
}

/** The surface every ink is derived against: the panel ground (§3a). */
export const DERIVE_ON = '#f6f6f4';
