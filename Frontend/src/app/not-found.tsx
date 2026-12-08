import Link from "next/link";
export default function NotFound() {
  return <main className="fallback-page">
    <div className="fallback-card">
      <span className="eyebrow">MONEYNEST · PAGE NOT FOUND</span>
      <div className="fallback-number">404</div>
      <h1>We couldn't find that page.</h1>
      <p>The link may have changed. Your personal finance workspace is just a click away.</p>
      <Link href="/dashboard" className="button button-primary">Back to dashboard</Link>
    </div>
  </main>;
}
