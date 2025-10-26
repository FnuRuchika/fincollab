// Mock AI so your demo always works (swap to Cloudflare later)
export async function askAI(question, data) {
  const q = String(question || "").toLowerCase();
  if (!q.trim()) return "Ask me about remaining budget or cosign-required expenses.";

  // remaining balance
  if (q.includes("remaining") || q.includes("left")) {
    const spent = (data.budgets || []).reduce((a,b)=>a+(b.spent||0),0);
    const left = (data.grant?.awarded || 0) - spent;
    return `Remaining balance is $${left.toLocaleString()}.`;
  }

  // co-sign
  if (q.includes("cosign") || q.includes("co-sign")) {
    const needing = (data.expenses || []).filter(e => e.requiresCosign && e.status !== "approved");
    if (needing.length === 0) return "No expenses currently require co-sign.";
    return `Expenses needing co-sign:\n` + needing.map(e => `• ${e.purpose} — $${e.amount}`).join("\n");
  }

  // big expenses
  if (q.includes(">$") || q.includes("over") || q.includes("greater than")) {
    const num = Number(q.replace(/[^\d]/g,""));
    const hits = (data.expenses || []).filter(e => e.amount >= num);
    if (!Number.isFinite(num) || hits.length===0) return "No matching expenses found for that threshold.";
    return `Expenses >= $${num.toLocaleString()}:\n` + hits.map(e => `• ${e.purpose} — $${e.amount}`).join("\n");
  }

  return "Try: “remaining balance”, “expenses needing co-sign”, or “expenses over $500”.";
}
