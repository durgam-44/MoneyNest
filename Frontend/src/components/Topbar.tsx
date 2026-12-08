"use client";

import {useEffect, useRef, useState} from "react";
import Link from "next/link";
import {usePathname, useRouter} from "next/navigation";
import Icon from "./Icons";
import {initials} from "@/lib/utils";

type User = {full_name: string; email: string; currency: string};
const labels: Record<string, string> = {
  dashboard: "Overview", transactions: "Transactions", wallets: "Wallets",
  budgets: "Budgets", "savings-goals": "Savings goals", calendar: "Money calendar",
  "loans-debts": "Loans & debts", subscriptions: "Subscriptions",
  "nest-ai": "NestAI", "financial-health": "Financial health",
  "future-simulator": "Future simulator", analytics: "Analytics & reports",
  settings: "Settings",
};

export default function Topbar({
  onMenu, user, onLogout,
}: {onMenu: () => void; user: User; onLogout: () => void}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const current = labels[pathname.split("/").filter(Boolean)[0]] || "Workspace";

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === "Escape") {
        setProfileOpen(false);
        searchRef.current?.blur();
      }
    }
    function handleClick(event: MouseEvent) {
      if (!profileRef.current?.contains(event.target as Node)) setProfileOpen(false);
    }
    document.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handleClick);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handleClick);
    };
  }, []);

  function search(event: React.FormEvent) {
    event.preventDefault();
    if (!query.trim()) return;
    router.push(`/transactions?search=${encodeURIComponent(query.trim())}`);
    searchRef.current?.blur();
  }

  return (
    <header className="topbar">
      <div className="topbar-start">
        <button type="button" className="icon-button mobile-menu" onClick={onMenu} aria-label="Open navigation">
          <Icon name="menu" size={21}/>
        </button>
        <div className="breadcrumb">
          <span>Workspace</span><Icon name="chevron" size={14}/><strong>{current}</strong>
        </div>
      </div>
      <form className="global-search" onSubmit={search} role="search">
        <Icon name="search" size={18}/>
        <input ref={searchRef} value={query} onChange={e => setQuery(e.target.value)}
          placeholder="Search transactions, expenses…" aria-label="Search transactions"/>
        <kbd>Ctrl / ⌘ K</kbd>
      </form>
      <div className="topbar-actions">
        <Link className="button button-primary topbar-quickadd" href="/transactions?new=1">
          <Icon name="plus" size={16}/> <span>New transaction</span>
        </Link>
        <span className="currency-label">{user.currency}</span>
        <div className="profile-dropdown" ref={profileRef}>
          <button className="profile-button" aria-expanded={profileOpen} aria-haspopup="menu"
            onClick={() => setProfileOpen(previous => !previous)}>
            <span className="avatar">{initials(user.full_name)}</span>
            <span className="profile-text"><b>{user.full_name}</b><small>{user.email}</small></span>
            <span className="profile-caret">⌄</span>
          </button>
          {profileOpen && <div className="profile-menu" role="menu">
            <div className="profile-menu-heading"><strong>{user.full_name}</strong><small>Personal workspace</small></div>
            <Link href="/settings" onClick={() => setProfileOpen(false)} role="menuitem">
              <Icon name="settings" size={16}/> Account settings
            </Link>
            <button onClick={() => {setProfileOpen(false); void onLogout();}} role="menuitem">
              <Icon name="logout" size={16}/> Sign out
            </button>
          </div>}
        </div>
      </div>
    </header>
  );
}
