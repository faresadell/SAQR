const CAPTCHA_ORIGIN = "https://challenges.cloudflare.com";
const TILE_ORIGIN = "https://tile.openstreetmap.org"; // map tiles for the address picker (plain <img>, no script from outside)
const MAP_ORIGIN = "https://www.openstreetmap.org"; // the OpenStreetMap embed that shows the driver on the customer's order page

/** Google AdSense origins, allowed only on public pages (see src/lib/security/ads.ts). */
const ADS = {
  script: ["https://pagead2.googlesyndication.com", "https://partner.googleadservices.com", "https://tpc.googlesyndication.com"],
  img: ["https://pagead2.googlesyndication.com", "https://tpc.googlesyndication.com", "https://*.adtrafficquality.google", "https://*.g.doubleclick.net", "https://www.google.com"],
  frame: ["https://googleads.g.doubleclick.net", "https://tpc.googlesyndication.com", "https://*.adtrafficquality.google", "https://www.google.com"],
  connect: ["https://pagead2.googlesyndication.com", "https://*.adtrafficquality.google", "https://*.g.doubleclick.net", "https://www.google.com"],
};

export interface CspOptions {
  nonce: string;
  isDev: boolean;
  /** Allow Google AdSense (public pages only). Default off. */
  ads?: boolean;
}

/**
 * Strict Content-Security-Policy.
 * - Scripts: same-origin + per-request nonce ('strict-dynamic'); no inline script without the nonce.
 * - No framing (clickjacking), no plugins, no base-tag hijacking, forms post to self only.
 * - Development relaxes only what Next.js dev tooling needs.
 */
export function buildCsp({ nonce, isDev, ads = false }: CspOptions): string {
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'", ...(isDev ? ["'unsafe-eval'"] : []), ...(ads ? ADS.script : [])],
    "style-src": isDev ? ["'self'", "'unsafe-inline'"] : ["'self'", `'nonce-${nonce}'`],
    "img-src": ["'self'", "data:", "blob:", TILE_ORIGIN, ...(ads ? ADS.img : [])],
    "font-src": ["'self'"],
    "connect-src": ["'self'", CAPTCHA_ORIGIN, ...(isDev ? ["ws:", "wss:"] : []), ...(ads ? ADS.connect : [])],
    "frame-src": [CAPTCHA_ORIGIN, MAP_ORIGIN, ...(ads ? ADS.frame : [])], // the "not a robot" widget (Cloudflare Turnstile) and the OpenStreetMap embed are the only things we embed
    "manifest-src": ["'self'"],
    "worker-src": ["'self'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };

  const parts = Object.entries(directives).map(([name, values]) => `${name} ${values.join(" ")}`);
  if (!isDev) parts.push("upgrade-insecure-requests");
  return parts.join("; ");
}
