/**
 * When `NEXT_PUBLIC_ALLOW_AUTH` is exactly `"false"`, public sign-in / sign-up routes and
 * CTAs are disabled. Set in production (e.g. Vercel) until you are ready to onboard users.
 * When unset or any other value, auth is allowed (typical for local dev).
 */
export function isPublicAuthEnabled(): boolean {
  return process.env.NEXT_PUBLIC_ALLOW_AUTH !== "false";
}
