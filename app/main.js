// Deal math and verdicts. A verdict is computed from the discount alone, so a
// small cut can never dress up as a bargain.

export function pctOff(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function saved(deal) {
  return deal.was - deal.price;
}

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
}

export function verdict(deal) {
  const pct = pctOff(deal);
  if (pct >= 50) return { key: "steal", label: "Genuine steal — 50%+ off" };
  if (pct >= 30) return { key: "strong", label: "Strong deal" };
  if (pct >= 20) return { key: "good", label: "Good deal" };
  return { key: "modest", label: "Modest cut — check first" };
}

export function verdictWhy(deal) {
  const pct = pctOff(deal);
  const save = saved(deal);
  if (pct >= 50) return `Half price or better: ${pct}% off saves ${money(save)} against the usual price.`;
  if (pct >= 30) return `${pct}% off saves ${money(save)} — a real cut, not a token one.`;
  if (pct >= 20) return `${pct}% off saves ${money(save)}. Worth it if you already wanted it.`;
  return `Only ${pct}% off, saving ${money(save)}. Fine if you were buying anyway — not a reason to buy on its own.`;
}
