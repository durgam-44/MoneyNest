"use client";

import {useCallback, useEffect, useMemo, useState} from "react";
import {usePathname, useRouter, useSearchParams} from "next/navigation";
import Icon from "./Icons";
import {api} from "@/lib/api";
import {useCurrency, useMoney} from "@/lib/CurrencyContext";
import {dateLabel, todayLocal} from "@/lib/utils";

type Field={key:string;label:string;type?:string;required?:boolean;options?:string[];placeholder?:string};
type Item=Record<string,any>&{id:number};
const configs:Record<string,{title:string;eyebrow:string;description:string;singular:string;fields:Field[];columns:string[]}> = {
 transactions:{title:"Transactions",eyebrow:"YOUR MONEY, IN MOTION",description:"A clear record of what comes in, what goes out and where it happens.",singular:"transaction",fields:[{key:"title",label:"Description",required:true},{key:"type",label:"Type",type:"select",options:["expense","income","transfer"]},{key:"amount",label:"Amount (৳)",type:"number",required:true},{key:"category",label:"Category",type:"select",options:["Food & groceries","Housing","Transport","Shopping","Bills","Health","Education","Salary","Freelance","Other"]},{key:"wallet_id",label:"Wallet",type:"wallet",placeholder:"Choose a wallet"},{key:"transfer_to_wallet_id",label:"Destination wallet",type:"wallet-destination",placeholder:"Choose a destination for transfers"},{key:"date",label:"Date",type:"date",required:true},{key:"notes",label:"Notes",type:"textarea"}],columns:["title","type","category","date","amount"]},
 wallets:{title:"Wallets",eyebrow:"YOUR ACCOUNTS",description:"Keep bank accounts, mobile wallets and cash balances together.",singular:"wallet",fields:[{key:"name",label:"Wallet name",required:true},{key:"type",label:"Type",type:"select",options:["Bank","Mobile wallet","Cash","Card","Other"]},{key:"institution",label:"Bank or provider"},{key:"currency",label:"Currency",type:"select",options:["BDT","USD","EUR"]},{key:"opening_balance",label:"Opening balance (৳)",type:"number",required:true}],columns:["name","type","institution","balance"]},
 budgets:{title:"Budgets",eyebrow:"PLAN WITH PURPOSE",description:"Set a limit, see what's left and make adjustments before the month gets away from you.",singular:"budget",fields:[{key:"name",label:"Budget name",required:true},{key:"category",label:"Category",type:"select",options:["Food & groceries","Housing","Transport","Shopping","Bills","Health","Education","Entertainment","Other"]},{key:"amount",label:"Limit (৳)",type:"number",required:true},{key:"period",label:"Period",type:"select",options:["monthly"]},{key:"month",label:"Month",type:"month",required:true}],columns:["name","category","amount","spent","remaining"]},
 "savings-goals":{title:"Savings goals",eyebrow:"MAKE ROOM FOR WHAT MATTERS",description:"Give your plans a target and watch steady contributions add up.",singular:"savings goal",fields:[{key:"name",label:"Goal name",required:true},{key:"target_amount",label:"Target amount (৳)",type:"number",required:true},{key:"current_amount",label:"Already saved (৳)",type:"number"},{key:"target_date",label:"Target date",type:"date"}],columns:["name","target_amount","current_amount","progress","target_date"]},
 calendar:{title:"Money calendar",eyebrow:"STAY A STEP AHEAD",description:"Keep bill dates, reminders and planned payments visible in one place.",singular:"calendar event",fields:[{key:"title",label:"Event",required:true},{key:"type",label:"Type",type:"select",options:["bill","payment","reminder","salary","other"]},{key:"amount",label:"Amount (৳)",type:"number"},{key:"due_date",label:"Date",type:"date",required:true},{key:"status",label:"Status",type:"select",options:["upcoming","paid","done"]},{key:"notes",label:"Notes",type:"textarea"}],columns:["title","type","due_date","amount","status"]},
 "loans-debts":{title:"Loans & debts",eyebrow:"KNOW WHAT'S OWED",description:"Track money borrowed or lent, repayments and outstanding balances.",singular:"loan or debt",fields:[{key:"name",label:"Loan or person",required:true},{key:"type",label:"Direction",type:"select",options:["borrowed","lent"]},{key:"principal",label:"Original amount (৳)",type:"number",required:true},{key:"outstanding_amount",label:"Outstanding (৳)",type:"number"},{key:"interest_rate",label:"Annual interest (%)",type:"number"},{key:"due_date",label:"Due date",type:"date"},{key:"status",label:"Status",type:"select",options:["active","paid","overdue"]}],columns:["name","type","principal","outstanding_amount","due_date"]},
 subscriptions:{title:"Subscriptions",eyebrow:"RECURRING, NOT FORGOTTEN",description:"See what renews, how often it renews and what it costs over time.",singular:"subscription",fields:[{key:"name",label:"Service",required:true},{key:"amount",label:"Renewal amount (৳)",type:"number",required:true},{key:"billing_cycle",label:"Billing cycle",type:"select",options:["weekly","monthly","quarterly","yearly"]},{key:"next_renewal",label:"Next renewal",type:"date",required:true},{key:"category",label:"Category"},{key:"status",label:"Status",type:"select",options:["active","paused","cancelled"]}],columns:["name","amount","billing_cycle","next_renewal","status"]}
};

// Keep monetary values aligned and easy to compare in dense finance tables.
const AMOUNT_COLUMNS = new Set([
  "amount", "target_amount", "current_amount", "principal",
  "outstanding_amount", "opening_balance", "balance", "spent", "remaining",
]);
const PAGE_SIZE = 12;

function exportRows(items: Item[], columns: string[], slug: string) {
  const escaped = (value: unknown) => {
    let result = value === null || value === undefined ? "" : String(value);
    // Preserve actual negative numeric values but neutralize user-entered formula text.
    if (typeof value !== "number" && /^[\\s]*[=+@\\-]/.test(result)) result = "'" + result;
    return '"' + result.replaceAll('"', '""') + '"';
  };
  const lines = [columns.map(escaped).join(","),
    ...items.map(item => columns.map(key => escaped(item[key])).join(","))];
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {type: "text/csv;charset=utf-8"});
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `MoneyNest_${slug}_${todayLocal()}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export default function ResourcePage({slug}: {slug: string}) {
  const config = configs[slug];
  const money = useMoney();
  const currency = useCurrency();
  const pathname = usePathname();
  const router = useRouter();
  const params = useSearchParams();

  const [items, setItems] = useState<Item[]>([]);
  const [wallets, setWallets] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Item | null>(null);
  const [txType, setTxType] = useState("expense");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [actionItem, setActionItem] = useState<Item | null>(null);
  const [actionAmount, setActionAmount] = useState("");
  const [actionWallet, setActionWallet] = useState("");

  const load = useCallback(async () => {
    if (!config) return;
    setLoading(true);
    setError("");
    try {
      const [rows, accounts] = await Promise.all([
        api<Item[]>(`/data/${slug}`),
        slug === "loans-debts" || slug === "transactions"
          ? api<Item[]>("/data/wallets") : Promise.resolve([]),
      ]);
      setItems(rows);
      setWallets(accounts);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load records.");
    } finally {
      setLoading(false);
    }
  }, [slug, config]);

  useEffect(() => {void load()}, [load]);
  useEffect(() => {
    setSearch(params.get("search") || "");
    if (params.get("new") === "1") {
      setEditing(null);
      setTxType("expense");
      setModalError("");
      setModal(true);
      router.replace(pathname, {scroll: false});
    }
  }, [params, pathname, router]);
  useEffect(() => {setPage(1)}, [search, filter]);
  useEffect(() => {
    if (!modal && !actionItem) return;
    const listener = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !saving) {
        setModal(false);
        setActionItem(null);
      }
    };
    document.addEventListener("keydown", listener);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", listener);
      document.body.style.overflow = previous;
    };
  }, [modal, actionItem, saving]);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function openNew() {
    setEditing(null);
    setTxType("expense");
    setModalError("");
    setModal(true);
  }
  function openEdit(item: Item) {
    setEditing(item);
    setTxType(String(item.type || "expense"));
    setModalError("");
    setModal(true);
  }

  const filtered = useMemo(() => items.filter(item => {
    const matchesFilter = filter === "all" || String(
      slug === "transactions" ? item.type : item.status
    ) === filter;
    const haystack = Object.values(item).filter(value => typeof value === "string" || typeof value === "number")
      .join(" ").toLowerCase();
    return matchesFilter && haystack.includes(search.trim().toLowerCase());
  }), [items, filter, search, slug]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const displayed = filtered.slice((Math.min(page, totalPages) - 1) * PAGE_SIZE, Math.min(page, totalPages) * PAGE_SIZE);

  const metrics = useMemo(() => {
    const sum = (key: string, rows = items) => rows.reduce((acc, item) => acc + Number(item[key] || 0), 0);
    switch (slug) {
      case "transactions":
        return [
          {label: "Transactions", value: String(items.length), icon: "arrows", help: "Recorded movements"},
          {label: "Total income", value: money(sum("amount", items.filter(item => item.type === "income"))), icon: "arrowDown", help: "Across all records"},
          {label: "Total expenses", value: money(sum("amount", items.filter(item => item.type === "expense"))), icon: "arrowUp", help: "Excludes transfers"},
        ];
      case "wallets":
        return [
          {label: "Accounts", value: String(items.length), icon: "wallet", help: "Connected to your ledger"},
          {label: "Combined balance", value: money(sum("balance")), icon: "chart", help: "Same-currency accounts"},
          {label: "Account currency", value: currency, icon: "shield", help: "No implicit conversion"},
        ];
      case "budgets":
        return [
          {label: "Active budgets", value: String(items.length), icon: "pie", help: "Monthly category plans"},
          {label: "Budgeted", value: money(sum("amount")), icon: "target", help: "Total recorded limits"},
          {label: "Spent", value: money(sum("spent")), icon: "chart", help: "Matched category expenses"},
        ];
      case "savings-goals":
        return [
          {label: "Your goals", value: String(items.length), icon: "target", help: "Financial milestones"},
          {label: "Total target", value: money(sum("target_amount")), icon: "chart", help: "Combined goal amount"},
          {label: "Progress saved", value: money(sum("current_amount")), icon: "wallet", help: "Recorded contributions"},
        ];
      case "loans-debts":
        return [
          {label: "Accounts tracked", value: String(items.length), icon: "hand", help: "Borrowed and lent"},
          {label: "Total outstanding", value: money(sum("outstanding_amount")), icon: "chart", help: "All unsettled amounts"},
          {label: "Active", value: String(items.filter(x => x.status !== "paid").length), icon: "clock", help: "Not yet marked paid"},
        ];
      case "subscriptions":
        return [
          {label: "Subscriptions", value: String(items.length), icon: "repeat", help: "All recorded services"},
          {label: "Active services", value: String(items.filter(x => x.status === "active").length), icon: "check", help: "Currently tracked"},
          {label: "Renewal total", value: money(sum("amount", items.filter(x => x.status === "active"))), icon: "wallet", help: "Per billing cycle (mixed)"},
        ];
      default:
        return [
          {label: "Calendar events", value: String(items.length), icon: "calendar", help: "Planned finance dates"},
          {label: "Upcoming", value: String(items.filter(x => x.status === "upcoming").length), icon: "clock", help: "Still on your agenda"},
          {label: "Planned amount", value: money(sum("amount")), icon: "wallet", help: "Across all events"},
        ];
    }
  }, [items, money, currency, slug]);

  async function submit(formData: FormData) {
    setSaving(true);
    setModalError("");
    const payload: Record<string, unknown> = {};
    for (const field of config.fields) {
      if (slug === "transactions" && field.key === "transfer_to_wallet_id" && txType !== "transfer") {
        payload[field.key] = null;
        continue;
      }
      if (field.key === "currency" && slug === "wallets") {
        payload.currency = currency;
        continue;
      }
      const raw = formData.get(field.key);
      // Numeric values are strings to retain decimal precision over JSON.
      if (raw === null || raw === "") {
        payload[field.key] = null;
      } else if (field.key === "wallet_id" || field.key === "transfer_to_wallet_id") {
        payload[field.key] = Number(raw);
      } else {
        payload[field.key] = String(raw);
      }
    }
    if (slug === "transactions") payload.type = txType;
    try {
      if (editing) {
        await api(`/data/${slug}/${editing.id}`, {method: "PATCH", body: payload});
      } else {
        await api(`/data/${slug}`, {method: "POST", body: payload});
      }
      setModal(false);
      setToast(`${config.singular.charAt(0).toUpperCase() + config.singular.slice(1)} ${editing ? "updated" : "created"} successfully.`);
      await load();
    } catch (reason) {
      setModalError(reason instanceof Error ? reason.message : "Could not save this record.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(item: Item) {
    if (!window.confirm(`Delete this ${config.singular}? This action cannot be undone.`)) return;
    setError("");
    try {
      await api(`/data/${slug}/${item.id}`, {method: "DELETE"});
      setToast("Record deleted.");
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Delete failed.");
    }
  }

  async function runAction(event: React.FormEvent) {
    event.preventDefault();
    if (!actionItem || Number(actionAmount) <= 0) return;
    setSaving(true);
    setModalError("");
    try {
      if (slug === "savings-goals") {
        await api(`/data/savings-goals/${actionItem.id}/contribute`, {
          method: "POST", body: {amount: actionAmount},
        });
      } else {
        await api(`/data/loans-debts/${actionItem.id}/repay`, {
          method: "POST",
          body: {amount: actionAmount, wallet_id: actionWallet ? Number(actionWallet) : null},
        });
      }
      setActionItem(null);
      setActionAmount("");
      setActionWallet("");
      setToast(slug === "savings-goals" ? "Contribution recorded." : "Repayment recorded.");
      await load();
    } catch (reason) {
      setModalError(reason instanceof Error ? reason.message : "Action failed.");
    } finally {
      setSaving(false);
    }
  }

  const display = (item: Item, key: string): string => {
    const value = item[key];
    if (["amount", "target_amount", "current_amount", "principal", "outstanding_amount", "opening_balance", "balance", "spent", "remaining"].includes(key)) return money(value);
    if (key === "date" || key.includes("date") || key === "next_renewal") return dateLabel(value);
    if (key === "progress") return `${Math.round(Number(value || 0))}%`;
    return value === null || value === undefined || value === "" ? "—" : String(value);
  };

  if (!config) return <div className="empty-state">Module not configured.</div>;

  const filterOptions = slug === "transactions"
    ? [{key: "all", label: "All activity"}, {key: "income", label: "Income"}, {key: "expense", label: "Expenses"}, {key: "transfer", label: "Transfers"}]
    : slug === "subscriptions"
    ? [{key: "all", label: "All"}, {key: "active", label: "Active"}, {key: "paused", label: "Paused"}, {key: "cancelled", label: "Cancelled"}]
    : null;

  return <div className="module-page">
    <header className="page-heading-row">
      <div>
        <div className="eyebrow">{config.eyebrow}</div>
        <h1>{config.title}</h1>
        <p className="page-subtitle">{config.description}</p>
      </div>
      <button className="button button-primary" onClick={openNew}>
        <Icon name="plus" size={18}/> Add {config.singular}
      </button>
    </header>

    <section className="resource-stats" aria-label={`${config.title} summary`}>
      {metrics.map(metric => <article className="resource-stat" key={metric.label}>
        <div className="resource-stat-top">
          <span>{metric.label}</span>
          <span className="resource-stat-icon"><Icon name={metric.icon} size={18}/></span>
        </div>
        <strong>{metric.value}</strong>
        <small>{metric.help}</small>
      </article>)}
    </section>

    {slug === "wallets" && !loading && items.length > 0 && <section className="studio-wallet-grid" aria-label="Wallet balance overview">
      <article className="panel studio-wallet-distribution">
        <div className="panel-heading"><div><h2>Balance by wallet</h2>
          <p>Share of positive balances across your tracked accounts</p></div>
          <span className="quiet-chip">Recorded values</span>
        </div>
        {items.some(wallet=>Number(wallet.balance || 0) > 0)
          ? <div className="studio-wallet-bars">
              {items.filter(wallet=>Number(wallet.balance || 0) > 0)
                .sort((a,b)=>Number(b.balance)-Number(a.balance)).slice(0,6).map(wallet=>{
                  const total = items.reduce((sum,row)=>sum+Math.max(0,Number(row.balance||0)),0);
                  const ratio = total ? Math.max(0,Math.min(100,Number(wallet.balance)/total*100)) : 0;
                  return <div className="studio-wallet-bar-row" key={wallet.id}>
                    <span className="studio-wallet-badge"><Icon name="wallet" size={16}/></span>
                    <strong>{wallet.name}</strong>
                    <div className="studio-wallet-bar" role="progressbar" aria-label={`${wallet.name} share`} aria-valuenow={Math.round(ratio)} aria-valuemin={0} aria-valuemax={100}>
                      <i style={{width:`${ratio}%`}}/>
                    </div>
                    <b>{money(wallet.balance)}</b>
                  </div>
                })}
            </div>
          : <div className="compact-empty"><Icon name="wallet" size={22}/><span>Positive balances will appear here.</span></div>}
      </article>
      <article className="panel studio-wallet-share">
        <div className="panel-heading"><div><h2>Account mix</h2><p>Largest wallet share</p></div></div>
        {(()=> {
          const positive = items.filter(wallet=>Number(wallet.balance || 0) > 0)
            .sort((a,b)=>Number(b.balance)-Number(a.balance));
          const total = positive.reduce((sum,wallet)=>sum+Number(wallet.balance),0);
          const largest = positive[0];
          const portion = total>0 && largest ? largest.balance/total*100 : 0;
          return <><div className="studio-donut studio-wallet-donut" style={{"--share": `${Math.max(0,Math.min(100,portion))}%`} as React.CSSProperties}>
              <div className="studio-donut-inner"><strong>{total>0 ? money(total):"—"}</strong><span>POSITIVE BALANCES</span></div>
            </div>
            <div className="studio-wallet-share-caption">{largest
              ? <><strong>{largest.name}</strong> accounts for {Math.round(portion)}% of positive balances.</>
              : "Create or fund a wallet to see your account mix."}</div>
          </>;
        })()}
      </article>
    </section>}

    <section className="panel data-panel">
      <div className="data-toolbar">
        <div className="toolbar-headline">
          <span className="toolbar-head-icon"><Icon name={slug === "transactions" ? "arrows" : "grid"} size={18}/></span>
          <div><h2>Your {config.title.toLowerCase()}</h2>
            <p>{filtered.length} of {items.length} {items.length === 1 ? "record" : "records"} shown</p></div>
        </div>
        <div className="toolbar-actions">
          <label className="table-search">
            <Icon name="search" size={16}/>
            <input className="search-field" placeholder={`Search ${config.title.toLowerCase()}…`}
              value={search} onChange={e => setSearch(e.target.value)} aria-label={`Search ${config.title}`}/>
          </label>
          <button className="button button-quiet button-small" onClick={() => void load()}
            title="Refresh records"><Icon name="refresh" size={16}/> Refresh</button>
          <button className="button button-quiet button-small" onClick={() => exportRows(filtered, config.columns, slug)}
            disabled={!filtered.length} title="Export shown records as CSV">
            <Icon name="download" size={16}/> Export
          </button>
        </div>
      </div>
      {filterOptions && <div className="table-filter-tabs" role="group" aria-label="Filter records">
        {filterOptions.map(option => <button key={option.key}
          className={filter === option.key ? "selected" : ""}
          onClick={() => setFilter(option.key)} aria-pressed={filter === option.key}>
          {option.label}
        </button>)}
      </div>}
      {error && <div className="inline-alert error-alert" role="alert">{error}
        <button onClick={() => void load()}>Retry</button></div>}
      {loading
        ? <div className="loading-table"><span className="spinner"/> Loading your records…</div>
        : !filtered.length
        ? <div className="empty-state">
            <div className="empty-icon"><Icon name={slug === "wallets" ? "wallet" : "grid"} size={26}/></div>
            <h3>{search || filter !== "all" ? "No results found" : `Let's add your first ${config.singular}.`}</h3>
            <p>{search || filter !== "all" ? "Try a different search or reset your filters."
              : "Add a record to start building a clear, reliable financial history."}</p>
            {(search || filter !== "all")
              ? <button className="button button-quiet" onClick={() => {setSearch(""); setFilter("all")}}>Clear filters</button>
              : <button className="button button-primary" onClick={openNew}><Icon name="plus" size={16}/> Add {config.singular}</button>}
          </div>
        : <>
          <div className="table-scroll">
            <table className="data-table">
              <thead><tr>
                {config.columns.map(column => <th key={column} scope="col"
                  className={AMOUNT_COLUMNS.has(column) ? "numeric-cell" : undefined}>
                  {column.replaceAll("_", " ")}</th>)}
                <th className="action-col" scope="col">ACTIONS</th>
              </tr></thead>
              <tbody>{displayed.map(item => <tr key={item.id}>
                {config.columns.map(column => <td key={column}
                  className={AMOUNT_COLUMNS.has(column) ? "numeric-cell" : undefined}>
                  {column === "type" || column === "status"
                    ? <span className={`status-pill ${String(item[column] || "").toLowerCase()}`}>{display(item, column)}</span>
                    : column === "progress"
                    ? <div className="table-progress"><span>{display(item, column)}</span>
                        <i><b style={{width: `${Math.max(0, Math.min(100, Number(item.progress || 0)))}%`}}/></i>
                      </div>
                    : <span className={column === "amount" ? `amount-${item.type}` : column === "name" || column === "title" ? "table-primary-text" : ""}>
                        {display(item, column)}
                      </span>}
                </td>)}
                <td><div className="row-actions">
                  {(slug === "savings-goals" || slug === "loans-debts") && <button
                    className="row-action-primary"
                    title={slug === "savings-goals" ? "Add contribution" : "Record repayment"}
                    aria-label={slug === "savings-goals" ? `Contribute to ${item.name}` : `Repay ${item.name}`}
                    onClick={() => {setActionItem(item); setActionAmount(""); setActionWallet(""); setModalError("");}}>
                    <Icon name="plus" size={16}/>
                  </button>}
                  <button title="Edit" aria-label={`Edit ${item.name || item.title}`} onClick={() => openEdit(item)}>
                    <Icon name="edit" size={16}/>
                  </button>
                  <button title="Delete" aria-label={`Delete ${item.name || item.title}`} onClick={() => void remove(item)}>
                    <Icon name="trash" size={16}/>
                  </button>
                </div></td>
              </tr>)}</tbody>
            </table>
          </div>
          {totalPages > 1 && <div className="table-pagination">
            <span>Page {Math.min(page, totalPages)} of {totalPages}</span>
            <div><button className="button button-quiet button-small" disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>Previous</button>
              <button className="button button-quiet button-small" disabled={page >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))}>Next</button></div>
          </div>}
        </>
      }
    </section>

    {modal && <div className="modal-backdrop" onMouseDown={e => {if (e.target === e.currentTarget && !saving) setModal(false)}}>
      <section className="form-modal" role="dialog" aria-modal="true" aria-labelledby="record-modal-title">
        <div className="modal-heading">
          <div><div className="eyebrow">MANAGE YOUR FINANCES</div>
            <h2 id="record-modal-title">{editing ? `Edit ${config.singular}` : `New ${config.singular}`}</h2>
            <p>Review the details and keep your financial records accurate.</p>
          </div>
          <button className="icon-button" type="button" aria-label="Close dialog"
            onClick={() => setModal(false)} disabled={saving}><Icon name="close"/></button>
        </div>
        <form action={submit} className="record-form">
          <div className="form-grid">
            {config.fields.filter(field =>
              !(slug === "transactions" && field.key === "transfer_to_wallet_id" && txType !== "transfer")
              && !(slug === "wallets" && field.key === "currency")
            ).map(field => <label className={field.type === "textarea" ? "full-field" : ""} key={field.key}>
              {field.label.replace("(৳)", `(${currency})`)}
              {field.required && <span className="required-indicator" aria-label="required"> *</span>}
              {field.type === "select"
                ? <select name={field.key} defaultValue={editing?.[field.key] ?? field.options?.[0]}
                    onChange={field.key === "type" && slug === "transactions"
                      ? e => setTxType(e.target.value) : undefined}
                    required={field.required}>
                    {field.options?.map(option => <option value={option} key={option}>
                      {option.replaceAll("_", " ").replace(/^./, x => x.toUpperCase())}
                    </option>)}
                  </select>
                : field.type === "wallet" || field.type === "wallet-destination"
                ? <select name={field.key} defaultValue={editing?.[field.key] ?? ""}
                    required={slug === "transactions" && txType === "transfer"}>
                    <option value="">{field.placeholder || "Choose a wallet"}</option>
                    {wallets.map(wallet => <option value={wallet.id} key={wallet.id}>
                      {wallet.name} · {money(wallet.balance)}
                    </option>)}
                  </select>
                : field.type === "textarea"
                ? <textarea name={field.key} defaultValue={editing?.[field.key] ?? ""}
                    placeholder={field.placeholder || "Optional details"}/>
                : <input name={field.key} type={field.type || "text"}
                    defaultValue={editing?.[field.key] ?? (
                      field.type === "date" && field.required ? todayLocal()
                      : field.type === "month" ? todayLocal().slice(0, 7) : ""
                    )}
                    placeholder={field.placeholder}
                    min={field.type === "number" ? (field.key === "opening_balance" ? undefined
                      : ["target_amount", "principal", "amount"].includes(field.key) && slug !== "calendar" ? "0.01" : "0")
                      : undefined}
                    step={field.type === "number" ? "0.01" : undefined}
                    required={field.required}/>
              }
            </label>)}
          </div>
          {slug === "wallets" && <p className="form-hint"><Icon name="info" size={15}/>
            Wallets use your {currency} account currency. Automatic conversion is not supported.</p>}
          {slug === "savings-goals" && <p className="form-hint"><Icon name="info" size={15}/>
            Goal progress is a planning record; contributions do not move wallet balances.</p>}
          {slug === "transactions" && txType === "transfer" && <p className="form-hint"><Icon name="info" size={15}/>
            Transfers move value between two wallets and do not count as income or spending.</p>}
          {modalError && <div className="inline-alert error-alert" role="alert">{modalError}</div>}
          <div className="modal-actions">
            <button type="button" className="button button-quiet" disabled={saving} onClick={() => setModal(false)}>Cancel</button>
            <button className="button button-primary" disabled={saving}>
              {saving ? <span className="spinner light"/> : <Icon name="check" size={17}/>}
              {saving ? "Saving…" : editing ? "Save changes" : `Create ${config.singular}`}
            </button>
          </div>
        </form>
      </section>
    </div>}

    {actionItem && <div className="modal-backdrop" onMouseDown={e => {if (e.target === e.currentTarget && !saving) setActionItem(null)}}>
      <section className="form-modal action-modal" role="dialog" aria-modal="true" aria-labelledby="action-modal-title">
        <div className="modal-heading">
          <div><div className="eyebrow">{slug === "savings-goals" ? "GOAL CONTRIBUTION" : "LOAN REPAYMENT"}</div>
            <h2 id="action-modal-title">{slug === "savings-goals" ? "Add a contribution" : "Record a repayment"}</h2>
            <p>{actionItem.name} · {slug === "savings-goals"
              ? `${money(actionItem.current_amount)} of ${money(actionItem.target_amount)}`
              : `${money(actionItem.outstanding_amount)} outstanding`}</p>
          </div>
          <button className="icon-button" type="button" aria-label="Close dialog"
            disabled={saving} onClick={() => setActionItem(null)}><Icon name="close"/></button>
        </div>
        <form className="record-form" onSubmit={runAction}>
          <label>Amount ({currency})
            <input type="number" min="0.01" step="0.01"
              max={slug === "loans-debts" ? actionItem.outstanding_amount : undefined}
              value={actionAmount} onChange={e => setActionAmount(e.target.value)} required autoFocus/>
          </label>
          {slug === "loans-debts" && <label>Wallet (optional)
            <select value={actionWallet} onChange={e => setActionWallet(e.target.value)}>
              <option value="">Record repayment without wallet movement</option>
              {wallets.map(wallet => <option value={wallet.id} key={wallet.id}>{wallet.name}</option>)}
            </select>
          </label>}
          <p className="form-hint"><Icon name="info" size={15}/>
            {slug === "loans-debts"
              ? "Selecting a wallet also records the matching income or expense."
              : "This updates goal progress but does not deduct funds from a wallet."}
          </p>
          {modalError && <div className="inline-alert error-alert" role="alert">{modalError}</div>}
          <div className="modal-actions">
            <button type="button" className="button button-quiet" onClick={() => setActionItem(null)} disabled={saving}>Cancel</button>
            <button className="button button-primary" disabled={saving}>{saving ? "Saving…" : "Confirm"}</button>
          </div>
        </form>
      </section>
    </div>}
    {toast && <div className="toast" role="status">
      <Icon name="check" size={17}/>{toast}
      <button type="button" onClick={() => setToast("")} aria-label="Dismiss message">×</button>
    </div>}
  </div>;
}
