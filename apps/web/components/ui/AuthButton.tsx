"use client";
import { supabaseBrowser } from "@/lib/superbase-browser";
import { Button } from "@/components/ui/button";

export function SignOutButton() {
  const handle = async () => {
    const supabase = supabaseBrowser();
    await supabase.auth.signOut();
    window.location.assign("/auth");
  };
  return (
    <Button variant="outline" onClick={handle}>
      Sign out
    </Button>
  );
}