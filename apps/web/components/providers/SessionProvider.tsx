"use client";
import { createContext, useContext } from "react";

type UserSnap = { id: string; email: string | undefined } | null;

const Ctx = createContext<UserSnap>(null);

export function SessionProvider({ user, children }: { user: UserSnap; children: React.ReactNode }) {
  return <Ctx.Provider value={user}>{children}</Ctx.Provider>;
}

export function useUserSnapshot() { return useContext(Ctx); }
