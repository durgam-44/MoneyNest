"use client";

import {useCallback, useEffect, useState} from "react";
import {usePathname, useRouter} from "next/navigation";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import {api} from "@/lib/api";
import {CurrencyProvider} from "@/lib/CurrencyContext";

type User = {id: number; full_name: string; email: string; currency: string; language: string};

export default function AppShell({children}: {children: React.ReactNode}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const pathname = usePathname();
  const router = useRouter();

  const refreshUser = useCallback(async () => {
    try {
      const current = await api<User>("/auth/me");
      setUser(current);
      setReady(true);
    } catch {
      setUser(null);
      setReady(true);
      router.replace("/login");
    }
  }, [router]);

  useEffect(() => {
    void refreshUser();
    window.addEventListener("moneynest-user-updated", refreshUser);
    const expired = () => {setUser(null); router.replace("/login?expired=1");};
    window.addEventListener("moneynest-session-expired", expired);
    return () => {
      window.removeEventListener("moneynest-user-updated", refreshUser);
      window.removeEventListener("moneynest-session-expired", expired);
    };
  }, [refreshUser, router]);

  useEffect(() => {setMenuOpen(false)}, [pathname]);

  async function logout() {
    setLogoutError("");
    try {
      await api("/auth/logout", {method: "POST"});
      setUser(null);
      router.replace("/login");
      router.refresh();
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : "Couldn't sign out.");
    }
  }

  if (!ready) return (
    <div className="app-loading" role="status">
      <span className="loading-mark"/>
      <span>Opening your MoneyNest workspace…</span>
    </div>
  );
  if (!user) return null;

  return (
    <CurrencyProvider currency={user.currency}>
      <div className="app-frame">
        <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)}/>
        <div className="app-main">
          <Topbar onMenu={() => setMenuOpen(true)} user={user} onLogout={logout}/>
          {logoutError && <div className="global-error" role="alert">{logoutError}</div>}
          <main className="page-content page-route" key={pathname} id="main-content">{children}</main>
        </div>
      </div>
    </CurrencyProvider>
  );
}
