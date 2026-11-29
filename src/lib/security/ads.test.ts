import { describe, expect, it } from "vitest";
import { adsAllowedOn } from "./ads";
import { buildCsp } from "./csp";

describe("adsAllowedOn", () => {
  it("allows public pages", () => {
    for (const path of ["/", "/explore", "/offers", "/shops/abc", "/legal/privacy", "/privacy"]) expect(adsAllowedOn(path)).toBe(true);
  });
  it("never on signed-in or sensitive areas", () => {
    for (const path of ["/admin", "/admin/users", "/merchant/orders", "/driver", "/account/orders/1", "/checkout", "/settings/account", "/login", "/register", "/api/v1/x"]) expect(adsAllowedOn(path)).toBe(false);
  });
  it("does not confuse look-alike prefixes", () => {
    expect(adsAllowedOn("/administrators")).toBe(true);
  });
});

describe("buildCsp with ads", () => {
  it("adds the Google ad origins only when asked", () => {
    expect(buildCsp({ nonce: "n", isDev: false })).not.toContain("googlesyndication");
    const csp = buildCsp({ nonce: "n", isDev: false, ads: true });
    expect(csp).toContain("frame-src https://challenges.cloudflare.com https://www.openstreetmap.org https://googleads.g.doubleclick.net");
    expect(csp).toContain("https://ep1.adtrafficquality.google");
    expect(csp).toContain("object-src 'none'");
  });
});
