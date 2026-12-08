"use client";

import {useCallback, useEffect, useState} from "react";
import Link from "next/link";
import Icon from "./Icons";
import {api} from "@/lib/api";
import {dateLabel, todayLocal} from "@/lib/utils";
import {useCurrency, useMoney} from "@/lib/CurrencyContext";

type Row = Record<string, any> & {id: number};
type DashboardData = {
  currency: string;
  total_balance: number; income: number; expenses: number; savings: number;
  wallet_count: number; transaction_count: number;
  recent_transactions: Row[]; budgets: Row[]; goals: Row[];
  upcoming: Array<{id: string; title: string; due_date: string; amount: number; type: string}>;
  monthly: Array<{month: string; year_month: string; income: number; expenses: number}>;
};

function EmptyPanel({icon, title, description, href, action}: {
  icon: string; title: string; description: string; href: string; action: string;
}) {
  return <div className="compact-empty">
    <Icon name={icon} size={22}/>
    <b>{title}</b><span>{description}</span>
    <Link href={href}>{action} <Icon name="chevron" size={14}/></Link>
  </div>;
}

export default function DashboardPage() {
  const money = useMoney();
  const currency = useCurrency();
  const [data, setData] = useState<DashboardData | null>(null);
  const [wallets, setWallets] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentDate, setCurrentDate] = useState("");
  const [calendarBase, setCalendarBase] = useState<number | null>(null);
  const [weekOffset, setWeekOffset] = useState(0);
  const [salutation, setSalutation] = useState("Welcome back");

  const load = useCallback(async () => {
    setError("");
    try {
      const [overview, walletRows] = await Promise.all([
        api<DashboardData>("/dashboard"),
        api<Row[]>("/data/wallets"),
      ]);
      setData(overview);
      setWallets(walletRows);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Dashboard data could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {void load()}, [load]);
  useEffect(() => {
    const now = new Date();
    setCalendarBase(new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12).getTime());
    setSalutation(now.getHours() < 12 ? "Good morning" : now.getHours() < 17 ? "Good afternoon" : "Good evening");
    setCurrentDate(now.toLocaleDateString(undefined, {
      weekday: "long", month: "long", day: "numeric", year: "numeric",
    }));
  }, []);
  const max = Math.max(1, ...(data?.monthly || []).flatMap(x => [x.income, x.expenses]));
  const savingsRate = data?.income ? Math.round(data.savings / data.income * 100) : null;
  const ringProgress = savingsRate === null ? 0 : Math.max(0, Math.min(100, savingsRate));
  const calendarDays = calendarBase === null ? [] : Array.from({length:7}, (_, index) => {
    const date = new Date(calendarBase);
    date.setDate(date.getDate() - ((date.getDay() + 6) % 7) + weekOffset * 7 + index);
    return {
      label: date.toLocaleDateString(undefined, {weekday: "short"}).slice(0,2),
      day: date.getDate(),
      dateKey: `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2, "0")}-${String(date.getDate()).padStart(2,"0")}`,
      month: date.toLocaleDateString(undefined, {month:"long",year:"numeric"}),
    };
  });
  const calendarLabel = calendarDays.length
    ? `${calendarDays[0].month}${calendarDays[0].month !== calendarDays[6].month ? ` – ${calendarDays[6].month}` : ""}`
    : "Your calendar";

  return <div className="dashboard-page studio-dashboard">
    <div className="dashboard-section-heading studio-dashboard-heading">
      <div>
        <span className="eyebrow">{currentDate ? currentDate.toUpperCase() : "YOUR FINANCIAL WORKSPACE"}</span>
        <h1>{salutation}<span className="studio-heading-punctuation">.</span></h1>
        <p className="page-subtitle">Here's what's happening with your money and what comes next.</p>
      </div>
      <div className="studio-heading-actions">
        <Link href="/analytics" className="button button-quiet button-small"><Icon name="chart" size={16}/> Insights</Link>
        <Link href="/transactions?new=1" className="button button-primary button-small"><Icon name="plus" size={16}/> Add transaction</Link>
      </div>
    </div>

    <section className="studio-dashboard-top" aria-label="Financial highlights and calendar">
      <article className="studio-spotlight">
        <div className="studio-spotlight-content">
          <span className="studio-spotlight-chip"><span className="studio-chip-dot"/> YOUR FINANCIAL SNAPSHOT</span>
          <h2>Your money in <em>focus</em></h2>
          <p>See what you've earned, spent and saved all from the activity you've recorded.</p>
          <div className="studio-spotlight-values">
            <div><small>NET CASH FLOW</small><strong>{data ? money(data.savings) : "—"}</strong></div>
            <div><small>TRACKED WALLETS</small><strong>{data ? data.wallet_count : "—"}</strong></div>
            <div><small>RECORDED ACTIVITY</small><strong>{data ? data.transaction_count : "—"}</strong></div>
          </div>
          <div className="studio-spotlight-actions">
            <Link className="studio-spotlight-button" href="/analytics">Explore insights <Icon name="chevron" size={15}/></Link>
            <Link className="studio-spotlight-secondary" href="/savings-goals">View goals <Icon name="chevron" size={14}/></Link>
          </div>
        </div>
        <div className="studio-spotlight-graphic">
          <div className="studio-score-ring" style={{"--progress": `${ringProgress}%`} as React.CSSProperties}
              role="img" aria-label={savingsRate === null ? "Savings rate unavailable until income is recorded" : `Savings rate ${savingsRate}%`}>
            <div className="studio-score-ring-inner">
              <strong>{savingsRate === null ? "—" : `${savingsRate}%`}</strong>
              <span>MONTHLY RATE</span>
            </div>
          </div>
          <small>{savingsRate === null ? "Add income to see your savings rate." : "From this month's recorded income and spending."}</small>
        </div>
      </article>

      <article className="studio-calendar-card">
        <div className="studio-calendar-top">
          <span className="studio-calendar-label"><Icon name="calendar" size={16}/> THE WEEK AHEAD</span>
          <Link href="/calendar" className="studio-calendar-open" aria-label="Open full money calendar"><Icon name="chevron" size={16}/></Link>
        </div>
        <div className="studio-calendar-title">
          <div><strong>{calendarDays.length ? String(calendarDays[0].day).padStart(2, "0") : "—"}</strong>
            <span><b>{calendarLabel}</b><small>{data ? `${data.upcoming.length} upcoming item${data.upcoming.length===1?"":"s"}` : "Calendar overview"}</small></span>
          </div>
          <div className="studio-calendar-controls">
            <button type="button" aria-label="Previous week" onClick={()=>setWeekOffset(v=>v-1)}>‹</button>
            <button type="button" aria-label="This week" onClick={()=>setWeekOffset(0)}>●</button>
            <button type="button" aria-label="Next week" onClick={()=>setWeekOffset(v=>v+1)}>›</button>
          </div>
        </div>
        <div className="studio-calendar-days">
          {calendarDays.length ? calendarDays.map(day =>
            <Link href="/calendar" key={day.dateKey} className={`studio-calendar-day ${day.dateKey===todayLocal() ? "is-today" : ""} ${data?.upcoming.some(event=>event.due_date===day.dateKey)?"has-event":""}`}
              title={`${day.month} ${day.day}`} aria-label={`Open calendar, ${day.label} ${day.day}`}>
              <span>{day.label}</span><strong>{day.day}</strong><i/>
            </Link>) : <div className="studio-calendar-loading">Loading the calendar…</div>}
        </div>
        <div className="studio-calendar-events">
          {data?.upcoming.length ? data.upcoming.slice(0,3).map((item,index)=>
            <div className="studio-calendar-event" key={item.id}>
              <span className={`studio-event-accent studio-event-accent-${index+1}`}/>
              <span><strong>{item.title}</strong><small>{dateLabel(item.due_date)}{item.due_date < todayLocal() ? " · Overdue" : ""}</small></span>
              <b>{item.amount ? money(item.amount) : "—"}</b>
            </div>) : <div className="studio-calendar-empty"><Icon name="check" size={17}/><span>{data ? "No upcoming bills or reminders yet." : "Loading upcoming items…"}</span></div>}
        </div>
      </article>
    </section>

    {error && <div className="inline-alert error-alert" role="alert">
      {error} <button onClick={() => void load()}>Retry</button>
    </div>}
    {loading ? <div className="dashboard-skeleton" role="status">
      {[1, 2, 3, 4].map(i => <div className="skeleton-card" key={i}/>)}
    </div> : data && <>
      <section className="metric-grid" aria-label="Current-month financial summary">
        <article className="metric-card metric-featured">
          <div className="metric-top">Total balance <span className="metric-icon"><Icon name="wallet" size={19}/></span></div>
          <div className="metric-value">{money(data.total_balance)}</div>
          <div className="metric-foot">Across {data.wallet_count} wallet{data.wallet_count === 1 ? "" : "s"}</div>
          <div className="featured-card-glow"/>
        </article>
        <article className="metric-card">
          <div className="metric-top">Income this month <span className="metric-icon positive"><Icon name="arrowDown" size={19}/></span></div>
          <div className="metric-value">{money(data.income)}</div>
          <div className="metric-foot">Your recorded incoming money</div>
        </article>
        <article className="metric-card">
          <div className="metric-top">Expenses this month <span className="metric-icon"><Icon name="arrowUp" size={19}/></span></div>
          <div className="metric-value">{money(data.expenses)}</div>
          <div className="metric-foot">Your recorded spending</div>
        </article>
        <article className="metric-card">
          <div className="metric-top">Net cash flow <span className="metric-icon positive"><Icon name="chart" size={19}/></span></div>
          <div className="metric-value">{money(data.savings)}</div>
          <div className="metric-foot">{savingsRate === null ? "Record income to calculate the rate" : `${savingsRate}% of recorded income this month`}</div>
        </article>
      </section>

      <section className="insight-banner">
        <span className="insight-symbol"><Icon name="spark" size={20}/></span>
        <div className="insight-copy">
          <strong>{data.transaction_count ? "A clearer picture, one transaction at a time." : "Your financial journey starts here."}</strong>
          <span>{data.transaction_count
            ? `You've recorded ${data.transaction_count} money movements. Explore what your numbers say about your habits.`
            : "Add a wallet and your first transaction to unlock meaningful trends, budgets, and insights."}</span>
        </div>
        <Link href={data.transaction_count ? "/nest-ai" : "/wallets"} className="text-link">
          {data.transaction_count ? "Ask NestAI" : "Add a wallet"} <Icon name="chevron" size={15}/>
        </Link>
      </section>

      <section className="dashboard-grid dashboard-grid-main">
        <article className="panel chart-panel">
          <div className="panel-heading"><div>
            <h2>Money in, money out</h2><p>Income and expenses over the last six months</p>
          </div><span className="quiet-chip">6 months</span></div>
          <div className="chart-legend">
            <span><i className="legend-income"/> Income</span>
            <span><i className="legend-expense"/> Expenses</span>
          </div>
          <div className="bar-chart" role="img" aria-label="Six-month comparison of income and expenses">
            {data.monthly.map(m => <div className="chart-month" key={m.year_month}>
              <div className="chart-bars">
                <span className="chart-bar income-bar"
                  style={{height: `${m.income ? Math.max(4, m.income / max * 100) : 0}%`}}
                  title={`Income: ${money(m.income)}`}/>
                <span className="chart-bar expense-bar"
                  style={{height: `${m.expenses ? Math.max(4, m.expenses / max * 100) : 0}%`}}
                  title={`Expenses: ${money(m.expenses)}`}/>
              </div>
              <small>{m.month}</small>
            </div>)}
          </div>
        </article>
        <article className="panel">
          <div className="panel-heading"><div><h2>Your wallets</h2>
            <p>Balances across tracked accounts</p></div>
            <Link href="/wallets" className="text-link">Manage <Icon name="chevron" size={15}/></Link>
          </div>
          {wallets.length
            ? wallets.slice(0, 5).map(wallet => <div className="wallet-list-row" key={wallet.id}>
                <span className="wallet-mini-icon"><Icon name="wallet" size={19}/></span>
                <span><b>{wallet.name}</b><small>{wallet.institution || wallet.type}</small></span>
                <strong>{money(wallet.balance)}</strong>
              </div>)
            : <EmptyPanel icon="wallet" title="No wallets yet" description="Create a wallet to start tracking balances."
                href="/wallets" action="Add a wallet"/>}
        </article>
      </section>

      <section className="dashboard-grid dashboard-grid-secondary">
        <article className="panel">
          <div className="panel-heading"><div><h2>Budget progress</h2>
            <p>Spend thoughtfully against your plans</p></div>
            <Link href="/budgets" className="text-link">All budgets <Icon name="chevron" size={15}/></Link>
          </div>
          {data.budgets.length
            ? data.budgets.slice(0, 4).map(b => <div className="budget-row" key={b.id}>
                <div><span>{b.name || b.category}</span>
                  <b>{money(b.spent)} <small>/ {money(b.amount)}</small></b>
                </div>
                <div className={`progress ${b.progress >= 100 ? "progress-warning" : ""}`}
                  role="progressbar" aria-label={`${b.name} budget used`} aria-valuenow={Math.min(100, b.progress)} aria-valuemin={0} aria-valuemax={100}>
                  <i style={{width: `${Math.min(100, Math.max(0, b.progress))}%`}}/>
                </div>
              </div>)
            : <EmptyPanel icon="pie" title="No budgets created" description="Set monthly spending limits and follow your progress."
                href="/budgets" action="Create a budget"/>}
        </article>
        <article className="panel">
          <div className="panel-heading"><div><h2>Savings goals</h2>
            <p>Milestones worth celebrating</p></div>
            <Link href="/savings-goals" className="text-link">All goals <Icon name="chevron" size={15}/></Link>
          </div>
          {data.goals.length
            ? data.goals.slice(0, 4).map(goal => <div className="budget-row" key={goal.id}>
                <div><span>{goal.name}</span>
                  <b>{money(goal.current_amount)} <small>/ {money(goal.target_amount)}</small></b>
                </div>
                <div className="progress" role="progressbar" aria-label={`${goal.name} progress`}
                  aria-valuenow={Math.min(100, goal.progress)} aria-valuemin={0} aria-valuemax={100}>
                  <i style={{width: `${Math.min(100, Math.max(0, goal.progress))}%`}}/>
                </div>
              </div>)
            : <EmptyPanel icon="target" title="No savings goals" description="Turn a big dream into a clear, achievable target."
                href="/savings-goals" action="Create a goal"/>}
        </article>
      </section>

      <section className="dashboard-grid bottom-grid">
        <article className="panel">
          <div className="panel-heading"><div><h2>Recent transactions</h2>
            <p>The latest activity from your ledger</p></div>
            <Link href="/transactions" className="text-link">See all <Icon name="chevron" size={15}/></Link>
          </div>
          {data.recent_transactions.length
            ? <div className="table-scroll"><table className="data-table">
                <thead><tr><th>DESCRIPTION</th><th>CATEGORY</th><th>DATE</th><th className="numeric-cell">AMOUNT</th></tr></thead>
                <tbody>{data.recent_transactions.map(tx => <tr key={tx.id}>
                  <td className="table-primary-text">{tx.title}</td>
                  <td>{tx.category || "Other"}</td><td>{dateLabel(tx.date)}</td>
                  <td className={`numeric-cell ${tx.type === "income" ? "amount-income" : tx.type === "transfer" ? "" : "amount-expense"}`}>
                    {tx.type === "income" ? "+" : tx.type === "transfer" ? "↔ " : "−"}{money(tx.amount)}
                  </td>
                </tr>)}</tbody>
              </table></div>
            : <EmptyPanel icon="arrows" title="No transactions yet" description="Your money movements will appear here."
                href="/transactions?new=1" action="Add a transaction"/>}
        </article>
        <article className="panel">
          <div className="panel-heading"><div><h2>Coming up</h2>
            <p>Bills, renewals, and reminders</p></div>
            <Link href="/calendar" className="text-link">Calendar <Icon name="chevron" size={15}/></Link>
          </div>
          {data.upcoming.length
            ? data.upcoming.slice(0, 5).map(event => <div className="upcoming-item" key={event.id}>
                <span className="upcoming-icon"><Icon name="calendar" size={19}/></span>
                <span><b>{event.title}</b>
                  <small>{event.due_date < todayLocal() ? "Overdue · " : ""}{dateLabel(event.due_date)}</small>
                </span>
                <strong>{event.amount ? money(event.amount) : "—"}</strong>
              </div>)
            : <EmptyPanel icon="calendar" title="Nothing scheduled" description="Add bill dates so nothing important slips by."
                href="/calendar" action="Open calendar"/>}
        </article>
      </section>
      <footer className="app-footer">
        <span>MoneyNest · A little more clarity every day.</span><span>All figures in {currency} · Based on your records</span>
      </footer>
    </>}
  </div>;
}
