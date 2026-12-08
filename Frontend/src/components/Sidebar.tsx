"use client";

import Link from "next/link";
import {usePathname} from "next/navigation";
import Icon from "./Icons";

const groups = [
  {label: "OVERVIEW", items: [
    {name: "Dashboard", href: "/dashboard", icon: "grid"},
  ]},
  {label: "MONEY MANAGEMENT", items: [
    {name: "Transactions", href: "/transactions", icon: "arrows"},
    {name: "Wallets", href: "/wallets", icon: "wallet"},
    {name: "Budgets", href: "/budgets", icon: "pie"},
    {name: "Savings goals", href: "/savings-goals", icon: "target"},
    {name: "Money calendar", href: "/calendar", icon: "calendar"},
    {name: "Loans & debts", href: "/loans-debts", icon: "hand"},
    {name: "Subscriptions", href: "/subscriptions", icon: "repeat"},
  ]},
  {label: "INTELLIGENCE", items: [
    {name: "NestAI", href: "/nest-ai", icon: "spark"},
    {name: "Financial health", href: "/financial-health", icon: "heart"},
    {name: "Future simulator", href: "/future-simulator", icon: "chart"},
    {name: "Analytics & reports", href: "/analytics", icon: "chart"},
  ]},
  {label: "ACCOUNT", items: [
    {name: "Settings", href: "/settings", icon: "settings"},
  ]},
];

export default function Sidebar({open, onClose}: {open: boolean; onClose: () => void}) {
  const pathname = usePathname();
  return <>
    <button type="button" className={`sidebar-scrim ${open ? "visible" : ""}`}
      onClick={onClose} aria-label="Close navigation" tabIndex={open ? 0 : -1}/>
    <aside className={`sidebar ${open ? "sidebar-open" : ""}`} aria-label="Main navigation">
      <div className="sidebar-brand-wrap">
        <Link href="/dashboard" className="brand" onClick={onClose} aria-label="MoneyNest dashboard">
          <span className="brand-mark"><span/></span>
          <span className="brand-name">money<span>nest</span></span>
        </Link>
        <div className="sidebar-caption">PERSONAL FINANCE WORKSPACE</div>
      </div>
      <nav className="side-nav" aria-label="Workspace sections">
        {groups.map(group => <div className="nav-group" key={group.label}>
          <div className="nav-label">{group.label}</div>
          {group.items.map(item => {
            const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href + "/"));
            return <Link key={item.href} href={item.href} onClick={onClose}
              className={`nav-link ${active ? "active" : ""}`} aria-current={active ? "page" : undefined}>
              <span className="nav-icon"><Icon name={item.icon} size={18}/></span>
              <span>{item.name}</span>
              {item.name === "NestAI" && <span className="nav-new">AI</span>}
              {active && <span className="nav-active-dot" aria-hidden="true"/>}
            </Link>;
          })}
        </div>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-promo">
          <div className="promo-icon"><Icon name="spark" size={19}/></div>
          <strong>A smarter money routine.</strong>
          <p>Explore your spending, uncover patterns, and plan what comes next.</p>
          <Link href="/nest-ai" onClick={onClose}>Explore NestAI <Icon name="chevron" size={14}/></Link>
        </div>
        <div className="sidebar-foot"><span className="sidebar-status-dot"/> Your space, your pace.</div>
      </div>
    </aside>
  </>;
}
