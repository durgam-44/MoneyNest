"use client";

import {useEffect, useState} from "react";
import Link from "next/link";
import Icon from "./Icons";
import {api} from "@/lib/api";
import {useMoney} from "@/lib/CurrencyContext";

type Category = {category: string; amount: number; share: number};
type Analytics = {
  income: number; expenses: number; net: number; savings_rate: number;
  categories: Category[]; period: string;
};
type Factor = {name: string; value: string; description: string; icon: string};
type Health = {
  score: number; label: string; factors: Factor[];
  suggestions: string[]; disclaimer: string; period: string;
};

function LoadError({message, retry}: {message: string; retry: () => void}) {
  return <div className="inline-alert error-alert" role="alert">
    {message} <button onClick={retry}>Try again</button>
  </div>;
}

export function AnalyticsPage() {
  const money = useMoney();
  const [data, setData] = useState<Analytics | null>(null);
  const [trend, setTrend] = useState<Array<{month: string;year_month:string; income:number; expenses:number}>>([]);
  const [range, setRange] = useState<3|6>(6);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  async function load() {
    setLoading(true); setError("");
    try {
      const [analytics, dashboard] = await Promise.all([
        api<Analytics>("/analytics"),
        api<{monthly: Array<{month:string;year_month:string;income:number;expenses:number}>}>("/dashboard"),
      ]);
      setData(analytics);
      setTrend(dashboard.monthly || []);
    } catch (reason) {setError(reason instanceof Error ? reason.message : "Could not load analytics.")}
    finally {setLoading(false)}
  }
  useEffect(() => {void load()}, []);
  const monthly = trend.slice(-range);
  const maxBar = Math.max(1, ...monthly.flatMap(item => [item.income,item.expenses]));
  const categoryLead = [...(data?.categories || [])].sort((a,b) => b.amount - a.amount)[0];
  const totalSpent = data?.categories.reduce((sum,cat)=>sum+cat.amount,0) || 0;
  const share = totalSpent > 0 && categoryLead ? Math.max(0,Math.min(100,categoryLead.amount/totalSpent*100)) : 0;
  return <div className="module-page studio-analytics">
    <div className="page-heading-row"><div>
      <div className="eyebrow">FINANCIAL PERFORMANCE / YOUR RECORDS</div>
      <h1>Analytics & reports</h1>
      <p className="page-subtitle">See cash flow, spending categories, and changes across your recorded months.</p>
    </div>
      <button className="button button-quiet" onClick={() => window.print()}>
        <Icon name="download" size={17}/> Print report
      </button>
    </div>
    {error && <LoadError message={error} retry={() => void load()}/>}
    {loading && <div className="loading-table"><span className="spinner"/> Preparing your report…</div>}
    {data && <>
      <section className="metric-grid four-metrics">
        {[
          {label: "Total income", value: money(data.income), icon: "arrowDown"},
          {label: "Total expenses", value: money(data.expenses), icon: "arrowUp"},
          {label: "Net cash flow", value: money(data.net), icon: "chart"},
          {label: "Recorded savings rate", value: `${data.savings_rate}%`, icon: "target"},
        ].map(metric => <article className="metric-card" key={metric.label}>
          <div className="metric-top">{metric.label}<span className="metric-icon"><Icon name={metric.icon} size={19}/></span></div>
          <div className="metric-value">{metric.value}</div>
          <div className="metric-foot">All-time recorded activity</div>
          <div className="studio-metric-spark" aria-hidden="true"><svg viewBox="0 0 100 24" preserveAspectRatio="none"><polyline points="0,19 15,15 28,17 40,7 56,11 73,5 84,8 100,2"/></svg></div>
        </article>)}
      </section>
      <section className="studio-analytics-grid">
        <article className="panel studio-trend-panel">
          <div className="panel-heading studio-chart-heading">
            <div><h2>Income & spending</h2><p>Compare monthly recorded transactions</p></div>
            <div className="studio-range-toggle" role="group" aria-label="Chart period">
              <button type="button" className={range===3?"is-selected":""} aria-pressed={range===3} onClick={()=>setRange(3)}>3 months</button>
              <button type="button" className={range===6?"is-selected":""} aria-pressed={range===6} onClick={()=>setRange(6)}>6 months</button>
            </div>
          </div>
          <div className="chart-legend studio-chart-legend">
            <span><i className="legend-income"/> Income</span>
            <span><i className="legend-expense"/> Spending</span>
          </div>
          {monthly.some(m=>m.income || m.expenses)
          ? <div className={`studio-bar-chart ${range===3?"studio-chart-three":""}`} role="img" aria-label={`Monthly income and spending for the last ${range} months`}>
              {monthly.map(month => <div className="studio-bar-column" key={month.year_month}>
                <div className="studio-bar-pair">
                  <span className="studio-bar studio-bar-income" style={{height:`${month.income ? Math.max(2,month.income / maxBar * 100) : 0}%`}} title={`${month.month} income: ${money(month.income)}`}/>
                  <span className="studio-bar studio-bar-expense" style={{height:`${month.expenses ? Math.max(2,month.expenses / maxBar * 100) : 0}%`}} title={`${month.month} spending: ${money(month.expenses)}`}/>
                </div>
                <small>{month.month}</small>
              </div>)}
            </div>
          : <div className="compact-empty studio-chart-empty"><Icon name="chart" size={24}/><strong>No cash flow to chart yet</strong><span>Add income and expenses to populate the chart.</span></div>}
        </article>
        <article className="panel studio-category-donut-panel">
          <div className="panel-heading"><div><h2>Spending mix</h2><p>All-time expense categories</p></div></div>
          <div className="studio-donut" style={{"--share":`${share}%`} as React.CSSProperties} role="img"
              aria-label={categoryLead ? `${categoryLead.category} accounts for ${Math.round(share)} percent of tracked category expenses` : "No expenses recorded"}>
            <div className="studio-donut-inner"><strong>{totalSpent ? money(totalSpent) : "—"}</strong><span>TOTAL SPENT</span></div>
          </div>
          <div className="studio-donut-caption">{categoryLead ? <><span className="studio-legend-dot"/>Largest category: <strong>{categoryLead.category}</strong></> : "Add expenses to compare categories."}</div>
          <Link className="text-link studio-donut-action" href="/transactions">View transactions <Icon name="chevron" size={15}/></Link>
        </article>
      </section>
      <section className="panel analytics-categories studio-categories">
        <div className="panel-heading">
          <div><h2>Where your money goes</h2><p>Expense totals grouped by category · All time</p></div>
          <span className="quiet-chip">Recorded expenses</span>
        </div>
        {data.categories.length
          ? data.categories.map(category => <div className="budget-row category-row" key={category.category}>
              <div><span>{category.category}</span>
                <b>{money(category.amount)} <small>· {category.share}% of all expenses</small></b>
              </div>
              <div className="progress" role="progressbar" aria-label={`${category.category} share`}
                aria-valuenow={Math.max(0,Math.min(100,category.share))} aria-valuemin={0} aria-valuemax={100}>
                <i style={{width: `${Math.max(0, Math.min(100, category.share))}%`}}/>
              </div>
            </div>)
          : <div className="empty-state">
              <span className="empty-icon"><Icon name="chart" size={25}/></span>
              <h3>Insights begin with your records</h3>
              <p>Add expense transactions to see which categories shape your spending.</p>
            </div>}
      </section>
      <section className="panel report-note">
        <Icon name="info" size={21}/><div><b>About your financial report</b>
          <p>Figures are based on what you've entered in MoneyNest, not verified bank statements. Transfers are excluded from income and expenses, and the report covers all recorded dates.</p>
        </div>
      </section>
    </>}
  </div>;
}

export function FinancialHealthPage() {
  const [data, setData] = useState<Health | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  async function load() {
    setError(""); setLoading(true);
    try {setData(await api<Health>("/financial-health"))}
    catch (reason) {setError(reason instanceof Error ? reason.message : "Could not load financial health.")}
    finally {setLoading(false)}
  }
  useEffect(() => {void load()}, []);
  return <div className="module-page">
    <div className="page-heading-row"><div><div className="eyebrow">BUILDING HEALTHY MONEY HABITS</div>
      <h1>Financial health</h1><p className="page-subtitle">An educational overview of your recorded habits, not a credit score.</p>
    </div></div>
    {error && <LoadError message={error} retry={() => void load()}/>}
    {loading && <div className="loading-table"><span className="spinner"/> Reviewing your records…</div>}
    {data && <>
      <section className="health-hero panel">
        <div><span className="eyebrow">YOUR TRACKING INDICATOR · LAST 90 DAYS</span>
          <div className="health-big-score">{data.score}<small>/100</small></div>
          <h2>{data.label}</h2>
          <p>{data.disclaimer}</p>
        </div>
        <div className="health-ring" style={{"--score": `${data.score}%`} as React.CSSProperties}>
          <strong>{data.score}</strong>
        </div>
      </section>
      <section className="insight-grid">
        {data.factors.map(factor => <article className="panel health-factor" key={factor.name}>
          <span className="factor-icon"><Icon name={factor.icon} size={20}/></span>
          <b>{factor.name}</b><strong>{factor.value}</strong><p>{factor.description}</p>
        </article>)}
      </section>
      <section className="panel">
        <div className="panel-heading"><div><h2>Helpful next steps</h2><p>Ways to get more from your records</p></div></div>
        <ul className="suggestion-list">
          {data.suggestions.map(suggestion => <li key={suggestion}>
            <Icon name="check" size={17}/>{suggestion}
          </li>)}
        </ul>
      </section>
    </>}
  </div>;
}

type DashboardBase = {income: number; expenses: number; total_balance: number};

export function FutureSimulatorPage() {
  const money = useMoney();
  const [income, setIncome] = useState(0);
  const [expense, setExpense] = useState(0);
  const [current, setCurrent] = useState(0);
  const [months, setMonths] = useState(12);
  const [rate, setRate] = useState(0);
  const [accountData, setAccountData] = useState<DashboardBase | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api<DashboardBase>("/dashboard").then(summary => {
      setAccountData(summary);
      setIncome(Math.max(0, summary.income));
      setExpense(Math.max(0, summary.expenses));
      setCurrent(summary.total_balance);
    }).catch(reason => setError(reason instanceof Error ? reason.message : "Couldn't load your current figures."));
  }, []);
  function resetToRecords() {
    if (!accountData) return;
    setIncome(accountData.income);
    setExpense(accountData.expenses);
    setCurrent(accountData.total_balance);
    setMonths(12);
    setRate(0);
  }
  const monthlySurplus = income - expense;
  const monthlyRate = rate / 1200;
  // End-of-month contribution convention. Annual rate is hypothetical, not a forecast.
  const factor = Math.pow(1 + monthlyRate, months);
  const projected = monthlyRate === 0
    ? current + monthlySurplus * months
    : current * factor + monthlySurplus * ((factor - 1) / monthlyRate);
  const growthComponent = projected - current - monthlySurplus * months;
  return <div className="module-page">
    <div className="page-heading-row"><div>
      <div className="eyebrow">SEE WHAT COULD BE POSSIBLE</div>
      <h1>Future simulator</h1>
      <p className="page-subtitle">Play with your numbers to explore different savings scenarios.</p>
    </div>
      <button className="button button-quiet" disabled={!accountData} onClick={resetToRecords}>
        <Icon name="refresh" size={17}/> Reset to my records
      </button>
    </div>
    {error && <div className="inline-alert error-alert" role="alert">{error}</div>}
    <div className="simulator-grid">
      <section className="panel simulator-controls">
        <div className="panel-heading"><div><h2>Your assumptions</h2><p>Slide to adjust each value instantly</p></div></div>
        {[
          {label: "Monthly take-home income", value: income, change: setIncome, min: 0, max: Math.max(300000, income), step: 1000, text: money(income)},
          {label: "Monthly expenses", value: expense, change: setExpense, min: 0, max: Math.max(250000, expense), step: 1000, text: money(expense)},
          {label: "Current savings", value: current, change: setCurrent, min: -1000000, max: Math.max(2000000, current), step: 5000, text: money(current)},
          {label: "Time horizon", value: months, change: setMonths, min: 1, max: 60, step: 1, text: `${months} months`},
          {label: "Hypothetical annual growth", value: rate, change: setRate, min: 0, max: 12, step: 0.5, text: `${rate.toFixed(1)}%`},
        ].map(field => <label key={field.label}>{field.label}<b>{field.text}</b>
          <input type="range" min={field.min} max={field.max} step={field.step} value={field.value}
            onChange={event => field.change(Number(event.target.value))}/>
        </label>)}
        <p className="simulator-footnote">
          This illustration assumes steady monthly cash flow and a constant hypothetical growth rate. It does not predict actual returns, inflation, taxes, or fees.
        </p>
      </section>
      <section className="panel projection-result">
        <span className="eyebrow">YOUR ESTIMATED BALANCE</span>
        <div className="projection-value">{money(projected)}</div>
        <p>Scenario balance after {months} months</p>
        <div className="projection-breakdown">
          <div><span>Starting balance</span><b>{money(current)}</b></div>
          <div><span>Monthly net cash flow</span><b className={monthlySurplus >= 0 ? "amount-income" : "amount-expense"}>{money(monthlySurplus)}</b></div>
          <div><span>Cash flow over {months} months</span><b>{money(monthlySurplus * months)}</b></div>
          <div><span>Hypothetical growth component</span><b>{money(growthComponent)}</b></div>
        </div>
        <div className="projection-callout"><Icon name="info" size={20}/>
          <span>{monthlySurplus < 0
            ? "Your scenario spends more than it earns each month. Review spending or income assumptions."
            : "Small, consistent improvements can compound over time. This is a scenario, not a guarantee."}</span>
        </div>
      </section>
    </div>
  </div>;
}
