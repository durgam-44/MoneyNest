export function money(value: number | string | null | undefined, currency = "BDT") {
  const amount = Number(value ?? 0);
  if (!Number.isFinite(amount)) return "—";
  try {
    return new Intl.NumberFormat("en-BD", {
      style: "currency", currency,
      minimumFractionDigits: Math.abs(amount % 1) < 0.000001 ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString("en-BD", {maximumFractionDigits: 2})}`;
  }
}
export function todayLocal() {
  const now = new Date();
  const two = (value: number) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}
export function dateLabel(value?: string | null) {
  if (!value) return "—";
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-BD", {
    day: "numeric", month: "short", year: "numeric",
  });
}
export function initials(name?: string) {
  return (name || "MoneyNest User").trim().split(/\s+/).slice(0, 2)
    .map(part => part[0]?.toUpperCase()).join("");
}
