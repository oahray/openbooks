import { afterEach, describe, expect, it, vi } from "vitest";
import { verifyTurnstileToken } from "./turnstile";

describe("verifyTurnstileToken", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("fails closed when no secret is configured", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");

    await expect(verifyTurnstileToken("token")).resolves.toEqual({
      success: false,
      errorCodes: ["missing-secret"],
    });
  });

  it("posts verification details to Cloudflare", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      json: vi.fn().mockResolvedValue({ success: true }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      verifyTurnstileToken("response-token", "203.0.113.10", "secret-key")
    ).resolves.toEqual({ success: true, errorCodes: undefined });

    expect(fetchMock).toHaveBeenCalledWith(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          secret: "secret-key",
          response: "response-token",
          remoteip: "203.0.113.10",
        }),
      }
    );
  });

  it("surfaces Cloudflare error codes", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        json: vi.fn().mockResolvedValue({
          success: false,
          "error-codes": ["invalid-input-response"],
        }),
      })
    );

    await expect(verifyTurnstileToken("bad-token", undefined, "secret")).resolves.toEqual({
      success: false,
      errorCodes: ["invalid-input-response"],
    });
  });
});
