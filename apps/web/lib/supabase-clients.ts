import { cookies } from "next/headers";
import { createServerClient, createBrowserClient, type CookieOptions } from "@supabase/ssr";

export function supabaseServerRSC() {
  const cookieStore = cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        async get(name: string) {
          return (await cookieStore).get(name)?.value;
        },
        // NO-OP setters so Next doesn't throw in RSC
        set(_name: string, _value: string, _opts: CookieOptions) {},
        remove(_name: string, _opts: CookieOptions) {},
      },
    }
  );
}

export function supabaseServerRoute() {
  const cookieStore = cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        async get(name: string) {
          return (await cookieStore).get(name)?.value;
        },
        async set(name: string, value: string, options: CookieOptions) {
          (await cookieStore).set(name, value, options); // allowed here
        },
        async remove(name: string, options: CookieOptions) {
          (await cookieStore).set(name, "", { ...options, expires: new Date(0) });
        },
      },
    }
  );
}

