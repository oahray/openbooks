/**
 * Routes that always render in light mode (unauthenticated marketing, auth, tour).
 * Must stay in sync with the inline `themeScript` in `app/layout.tsx` (first paint / FOUC).
 */
export function isPublicLightRoute(pathname: string): boolean {
  if (pathname === "/" || pathname === "/tour") return true;
  if (pathname.startsWith("/auth")) return true;
  if (pathname.startsWith("/accept-invite")) return true;
  return false;
}
