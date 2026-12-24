/** Theme generation for the theme studio: from a few choices to CSS tokens. */

export type Rgb = [red: number, green: number, blue: number];
type Lch = [lightness: number, chroma: number, hue: number];

export const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;

export const NEUTRALS = { slate: 'Slate', gray: 'Gray', stone: 'Stone', match: 'Match primary' };
export const FONTS = {
  system: 'System',
  humanist: 'Humanist',
  geometric: 'Geometric',
  serif: 'Serif',
  mono: 'Monospace',
};
export const DENSITIES = { compact: 'Compact', default: 'Default', roomy: 'Roomy' };

export interface ThemeOptions {
  /** Six-digit hex color, used as is for `--hl-brand-600`. */
  primary: string;
  neutral: keyof typeof NEUTRALS;
  /** `--hl-radius-md`, in pixels. The rest of the scale keeps its proportions. */
  radius: number;
  /** `--hl-text-base`, in pixels. */
  text: number;
  font: keyof typeof FONTS;
  density: keyof typeof DENSITIES;
}

/** The library's own values, for which the studio writes no CSS. */
export const DEFAULT_THEME: ThemeOptions = {
  primary: '#2463eb',
  neutral: 'slate',
  radius: 6,
  text: 16,
  font: 'system',
  density: 'default',
};

const FONT_STACKS: Record<keyof typeof FONTS, string> = {
  system: '',
  humanist: `Seravek, 'Gill Sans Nova', Ubuntu, Calibri, 'DejaVu Sans', source-sans-pro, sans-serif`,
  geometric: `Avenir, Montserrat, Corbel, 'URW Gothic', source-sans-pro, sans-serif`,
  serif: `Charter, 'Bitstream Charter', 'Sitka Text', Cambria, serif`,
  mono: `ui-monospace, 'Cascadia Code', 'Source Code Pro', Menlo, Consolas, monospace`,
};

/* ---------------------------------------------------------------- Color */

export function parseHex(hex: string): Rgb | null {
  const match = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex.trim());
  return match && (match.slice(1).map((part) => parseInt(part, 16) / 255) as Rgb);
}

const toHex = (rgb: Rgb): string =>
  `#${rgb
    .map((c) =>
      Math.round(Math.min(1, Math.max(0, c)) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;

const linear = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const encoded = (c: number): number =>
  c <= 0.0031308 ? c * 12.92 : 1.055 * Math.max(c, 0) ** (1 / 2.4) - 0.055;

/** Rows are the OKLab matrices from https://bottosson.github.io/posts/oklab/. */
function toLch(rgb: Rgb): Lch {
  const [r, g, b] = rgb.map(linear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    Math.hypot(a, bb),
    Math.atan2(bb, a),
  ];
}

function fromLch([lightness, chroma, hue]: Lch): Rgb {
  const a = chroma * Math.cos(hue);
  const b = chroma * Math.sin(hue);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    encoded(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    encoded(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    encoded(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

/** Drop chroma until the color fits in sRGB, keeping lightness and hue. */
function fit([lightness, chroma, hue]: Lch): string {
  let c = chroma;
  let rgb = fromLch([lightness, c, hue]);
  while (c > 0.001 && rgb.some((channel) => channel < -0.001 || channel > 1.001)) {
    c *= 0.96;
    rgb = fromLch([lightness, c, hue]);
  }
  return toHex(rgb);
}

/** WCAG contrast ratio between two hex colors. */
export function contrast(a: string, b: string): number {
  const luminance = (hex: string): number => {
    const [r, g, blue] = (parseHex(hex) ?? [0, 0, 0]).map(linear);
    return 0.2126 * r + 0.7152 * g + 0.0722 * blue;
  };
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
}

/** The library's `--hl-gray-900`, which cards use in the dark scheme. */
const DARK_SURFACE = '#101729';
const BRAND_LIGHTNESS = [0.97, 0.94, 0.885, 0.81, 0.715, 0.63, 0.55, 0.485, 0.42, 0.37, 0.27];
const BRAND_CHROMA = [0.08, 0.17, 0.32, 0.56, 0.82, 1, 1, 0.95, 0.83, 0.69, 0.48];
const GRAY_LIGHTNESS = [
  0.984, 0.968, 0.929, 0.869, 0.704, 0.554, 0.446, 0.372, 0.279, 0.208, 0.135,
];
const GRAY_CHROMA = [0.12, 0.2, 0.32, 0.5, 0.9, 1, 1, 1, 0.95, 0.9, 0.85];

/** Eleven steps around `hex`, which lands on 600 unchanged. */
export function brandRamp(hex: string): string[] {
  const [lightness, chroma, hue] = toLch(parseHex(hex) ?? [0, 0, 0]);
  const shift = lightness - BRAND_LIGHTNESS[6];
  return STEPS.map((step, i) => {
    if (step === 600) return hex.toLowerCase();
    // Move the neighbors with the chosen color, and the ends hardly at all.
    const weight = i < 6 ? (i / 6) ** 1.5 : ((10 - i) / 4) ** 0.8;
    // Dark schemes fill with 500 and hover with 400, so those stay visible on a
    // dark page even when the chosen color is close to black.
    const floor = [0.95, 0.9, 0.83, 0.76, 0.69, 0.6][i] ?? 0.16;
    let l = Math.min(0.985, Math.max(floor, BRAND_LIGHTNESS[i] + shift * weight));
    const color = () => fit([l, chroma * BRAND_CHROMA[i], hue]);
    // 500 also colors links in the dark scheme, where some hues need a lift.
    while (step === 500 && contrast(color(), DARK_SURFACE) < 4.6) l += 0.005;
    return color();
  });
}

function neutralRamp(neutral: ThemeOptions['neutral'], primary: string): string[] | null {
  if (neutral === 'slate') return null;
  const [chroma, hue] = {
    gray: [0, 0],
    stone: [0.013, 1.02],
    match: [0.026, toLch(parseHex(primary) ?? [0, 0, 0])[2]],
  }[neutral];
  return GRAY_LIGHTNESS.map((l, i) => fit([l, chroma * GRAY_CHROMA[i], hue]));
}

/* --------------------------------------------------------------- Tokens */

const rem = (px: number): string => `${Number((px / 16).toFixed(4))}rem`;
/** The library's `--hl-gray-950`. */
const INK = '#0c0f1d';

/** The tokens to declare for a theme: only those that differ from the library. */
export function themeTokens(theme: ThemeOptions): Record<string, string> {
  const tokens: Record<string, string> = {};
  if (theme.primary.toLowerCase() !== DEFAULT_THEME.primary) {
    const ramp = brandRamp(theme.primary);
    STEPS.forEach((step, i) => (tokens[`--hl-brand-${step}`] = ramp[i]));
    const [light, dark] = primaryText(ramp);
    if (light !== '#ffffff' || dark !== INK) {
      tokens['--hl-primary-fg'] = light === dark ? light : `light-dark(${light}, ${dark})`;
    }
    // Dark text can't sit on a darker hover, so those buttons lighten instead.
    if (contrast(ramp[7], light) < 4.5) {
      tokens['--hl-primary-hover'] = 'light-dark(var(--hl-brand-500), var(--hl-brand-400))';
      tokens['--hl-primary-active'] = 'light-dark(var(--hl-brand-400), var(--hl-brand-300))';
    }
    // The library's dark tint isn't part of the ramp, so it needs its own value.
    tokens['--hl-primary-subtle'] =
      'light-dark(var(--hl-brand-50), color-mix(in srgb, var(--hl-brand-950) 60%, transparent))';
    // Soft buttons and badges write in 700, which is too pale for bright colors.
    if (contrast(ramp[7], ramp[0]) < 4.5) {
      tokens['--hl-primary-subtle-fg'] = 'light-dark(var(--hl-brand-900), var(--hl-brand-200))';
    }
  }
  neutralRamp(theme.neutral, theme.primary)?.forEach(
    (color, i) => (tokens[`--hl-gray-${STEPS[i]}`] = color),
  );
  if (theme.radius !== DEFAULT_THEME.radius) {
    const scale = { xs: 1 / 3, sm: 2 / 3, md: 1, lg: 4 / 3, xl: 2, '2xl': 8 / 3 };
    for (const [name, factor] of Object.entries(scale)) {
      tokens[`--hl-radius-${name}`] = theme.radius ? rem(theme.radius * factor) : '0';
    }
  }
  if (theme.text !== DEFAULT_THEME.text) {
    const scale = { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, '2xl': 24, '3xl': 30, '4xl': 36 };
    for (const [name, px] of Object.entries(scale)) {
      tokens[`--hl-text-${name}`] = rem((px * theme.text) / 16);
    }
  }
  if (theme.font !== 'system') tokens['--hl-font-sans'] = FONT_STACKS[theme.font];
  if (theme.density !== 'default') {
    const [sm, md, lg] = theme.density === 'compact' ? [28, 34, 42] : [36, 46, 54];
    tokens['--hl-control-height-sm'] = rem(sm);
    tokens['--hl-control-block-size'] = rem(md);
    tokens['--hl-control-height-lg'] = rem(lg);
  }
  return tokens;
}

/** Text colors for solid primary fills, `[light scheme, dark scheme]`. */
function primaryText(ramp: string[]): [string, string] {
  const pick = (fill: string, preferred: string, other: string): string =>
    contrast(fill, preferred) >= 4.5 || contrast(fill, preferred) >= contrast(fill, other)
      ? preferred
      : other;
  return [pick(ramp[6], '#ffffff', INK), pick(ramp[5], INK, '#ffffff')];
}

/** The generated tokens as a stylesheet. */
export function themeCss(tokens: Record<string, string>): string {
  const lines = Object.entries(tokens).map(([name, value]) => `  ${name}: ${value};`);
  return lines.length ? `:root {\n${lines.join('\n')}\n}` : '';
}

/** Contrast of the pairs a primary color most often breaks, per scheme. */
export function themeContrast(theme: ThemeOptions) {
  const custom = theme.primary.toLowerCase() !== DEFAULT_THEME.primary;
  const ramp = custom ? brandRamp(theme.primary) : null;
  const [fillLight, fillDark] = ramp ? [ramp[6], ramp[5]] : [DEFAULT_THEME.primary, '#3c83f6'];
  const [textLight, textDark] = ramp ? primaryText(ramp) : ['#ffffff', INK];
  const gray = neutralRamp(theme.neutral, theme.primary) ?? [
    '#f8fafc',
    ...Array(8).fill(''),
    DARK_SURFACE,
    INK,
  ];
  return [
    {
      name: 'Button text',
      light: contrast(fillLight, textLight),
      dark: contrast(fillDark, textDark),
    },
    {
      // The page is the darker of the two surfaces in the light scheme, and
      // cards are the lighter one in the dark scheme.
      name: 'Links on pages and cards',
      light: contrast(fillLight, gray[0]),
      dark: contrast(fillDark, gray[9]),
    },
  ];
}
