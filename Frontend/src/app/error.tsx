"use client";

export default function ErrorPage({reset}: {error: Error & {digest?: string}; reset: () => void}) {
  return <main className="fallback-page">
    <div className="fallback-card" role="alert">
      <span className="eyebrow">MONEYNEST · SOMETHING WENT WRONG</span>
      <h1>That didn't go as planned.</h1>
      <p>We couldn't show this page. Your saved records have not been changed by this screen.</p>
      <button type="button" className="button button-primary" onClick={() => reset()}>Try again</button>
    </div>
  </main>;
}
