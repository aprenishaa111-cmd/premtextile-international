const LIGHT_SURFACE = new Set(['light', 'bright', 'paper', 'cotton']);

function luminanceFromColor(color) {
  const values = color.match(/[\d.]+/g)?.slice(0, 3).map(Number);
  if (!values || values.length < 3) return null;
  const [r, g, b] = values.map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function themeForSurface(surface) {
  if (typeof surface === 'string') return LIGHT_SURFACE.has(surface) ? 'light' : 'dark';
  if (!surface) return 'dark';
  const explicit = surface.dataset?.headerTheme || surface.dataset?.logoTheme;
  if (explicit) return LIGHT_SURFACE.has(explicit) ? 'light' : 'dark';

  const color = getComputedStyle(surface).backgroundColor;
  return (luminanceFromColor(color) ?? 0) > 0.48 ? 'light' : 'dark';
}

export function logoAssetFor(theme) {
  return themeForSurface(theme) === 'light' ? '/prem_logo_sharp_charcoal.png' : '/prem_logo_sharp_white.png';
}
