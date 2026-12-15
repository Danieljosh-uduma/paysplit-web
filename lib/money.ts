export function nairaToKobo(value: string): number | null {
  const cleaned = value.replaceAll(",", "").trim();
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const [whole, fraction = ""] = cleaned.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}

export function koboToNaira(kobo: number): string {
  const sign = kobo < 0 ? "-" : "";
  const amount = Math.abs(kobo);
  return `${sign}${Math.trunc(amount / 100)}.${String(amount % 100).padStart(2, "0")}`;
}

export function formatNaira(kobo: number): string {
  const [whole, cents] = koboToNaira(kobo).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `₦${grouped}.${cents}`;
}

export function percentToBasisPoints(value: string): number | null {
  if (!/^\d+(\.\d{1,2})?$/.test(value.trim())) return null;
  const points = Math.round(Number(value.trim()) * 100);
  return points > 0 && points <= 10000 ? points : null;
}

export function formatPercent(basisPoints: number): string {
  return `${(basisPoints / 100).toFixed(2).replace(/\.?0+$/, "")}%`;
}

export function ruleValue(method: string, value: number): string {
  return method === "fixed" ? formatNaira(value) : formatPercent(value);
}
