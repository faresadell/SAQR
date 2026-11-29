/**
 * Third-party ad code runs only on public pages. Signed-in areas (admin, merchant, driver, customer account, checkout) and the
 * sign-in / sign-up / API routes never load it and never get the ad origins in their Content-Security-Policy, so an ad script
 * can not read an administrator's or a shop's screen.
 */
const PRIVATE_PREFIXES = ["/admin", "/merchant", "/driver", "/account", "/checkout", "/cart", "/settings", "/login", "/register", "/forgot-password", "/reset-password", "/verify", "/setup", "/api"];

export function adsAllowedOn(pathname: string): boolean {
  return !PRIVATE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}
