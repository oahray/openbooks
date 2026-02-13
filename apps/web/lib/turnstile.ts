/**
 * Cloudflare Turnstile server-side verification.
 * https://developers.cloudflare.com/turnstile/get-started/server-side-validation
 */

type SiteverifyResponse = {
  success: boolean;
  "error-codes"?: string[];
  hostname?: string;
};

export async function verifyTurnstileToken(
  token: string,
  remoteip?: string,
  secret?: string
): Promise<{ success: boolean; errorCodes?: string[] }> {
  const key = secret ?? process.env.TURNSTILE_SECRET_KEY;
  if (!key) {
    return { success: false, errorCodes: ["missing-secret"] };
  }

  const body: { secret: string; response: string; remoteip?: string } = {
    secret: key,
    response: token,
  };
  if (remoteip) body.remoteip = remoteip;

  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = (await res.json().catch(() => ({}))) as SiteverifyResponse;
  return {
    success: data.success === true,
    errorCodes: data["error-codes"],
  };
}
