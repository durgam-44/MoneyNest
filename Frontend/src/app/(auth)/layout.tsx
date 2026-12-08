"use client";

import {Suspense} from "react";
import {usePathname} from "next/navigation";
import AuthForm, {type AuthMode} from "@/components/AuthForm";

function AuthRoute() {
  const path = usePathname();
  const mode: AuthMode = path.startsWith("/register") ? "register"
    : path.startsWith("/forgot-password") ? "forgot"
    : path.startsWith("/reset-password") ? "reset" : "login";
  return <AuthForm mode={mode}/>;
}

/* Keep this layout mounted while moving between auth routes.
   That is what makes the diagonal split-panel transition animate smoothly. */
export default function AuthLayout({children}: {children: React.ReactNode}) {
  return <Suspense fallback={<main className="circuit-auth"><div className="circuit-auth-shell">Loading account access…</div></main>}>
    <AuthRoute/>
    {children}
  </Suspense>;
}
