// src/pages/MemberPage.jsx
import AskAIBox from "../components/AskAIBox.jsx";
import React, { useMemo, useState } from "react";
import FinCollabLayout from "../components/FinCollabLayout.jsx";

const MOCK = {
  project: "Capital Wealth Management – FY25",
  grant: { name: "Dream Community Grant", awarded: 25000 },
  budgets: [
    { id: "b1", category: "Software", planned: 6000, spent: 2200, source: "SA Groups" },
    { id: "b2", category: "Workshops", planned: 8000, spent: 3500, source: "City Microgrant" },
    { id: "b3", category: "Outreach", planned: 3000, spent: 900, source: "General Donations" },
    { id: "b4", category: "Equipment", planned: 8000, spent: 5000, source: "SA Groups" }
  ],
  expenses: [
    { id: "e1342", category: "Software",  amount: 200,  purpose: "Domain & SSL",   status: "pending",      requiresCosign: false, signatures: [] },
    { id: "e1343", category: "Equipment", amount: 1800, purpose: "Laptops (2)",     status: "needs_cosign", requiresCosign: true,  signatures: [{ userId: "u1", role: "pm",      at: "10:20" }] },
    { id: "e1344", category: "Workshops", amount: 420,  purpose: "Venue deposit",   status: "approved",     requiresCosign: false, signatures: [{ userId: "u2", role: "finance",  at: "09:55" }] },
    { id: "e1345", category: "Outreach",  amount: 970,  purpose: "Office Supplies", status: "approved",     requiresCosign: true,  signatures: [{ userId: "u2", role: "finance" }] }
  ],
  activity: [
    { id: "a3", actor: "Donor",   text: "Can you tag expense #e1343 to SA Groupsfunds?",           ts: "10:40" },
    { id: "a2", actor: "Finance", text: "Flagged #e1343 as requiring co-sign (>$500).",        ts: "10:15" },
    { id: "a1", actor: "Ruchika", text: "Submitted expense #e1343 for $1,800.",                ts: "10:04" }
  ]
};

const ROLE_LABELS = { pm: "Program Manager", director: "Director", finance: "Finance Officer" };

// Higher-contrast badges on light glass
const STATUS_BADGE = {
  pending:      "bg-amber-100 text-amber-800 border border-amber-200",
  needs_cosign: "bg-orange-100 text-orange-800 border border-orange-200",
  approved:     "bg-emerald-100 text-emerald-800 border border-emerald-200",
  rejected:     "bg-rose-100 text-rose-800 border border-rose-200"
};

export default function MemberPage(props) {
  const [local, setLocal] = useState(props.data || MOCK);
  const useExternal = Boolean(props.data && props.onUpdateExpense && props.onAddActivity);
  const [role, setRole] = useState("pm");

  const totals = useMemo(() => {
    const spent = local.budgets.reduce((s, b) => s + (b.spent || 0), 0);
    const remaining = (local.grant.awarded || 0) - spent;
    return { spent, remaining };
  }, [local]);

  function logActivity(text) {
    if (useExternal) return props.onAddActivity?.(text);
    setLocal((s) => ({
      ...s,
      activity: [{ id: rid(), actor: ROLE_LABELS[role], text, ts: timeNow() }, ...s.activity]
    }));
  }
  function updateExpense(id, changes) {
    if (useExternal) return props.onUpdateExpense?.(id, changes);
    setLocal((s) => ({ ...s, expenses: s.expenses.map(e => e.id === id ? { ...e, ...changes } : e) }));
  }
  function handleAddSignature(e) {
    if (e.signatures?.some(s => s.role === role)) return logActivity(`You already signed #${e.id}.`);
    const newSigs = [...(e.signatures || []), { userId: "demo", role, at: timeNow() }];
    const distinct = new Set(newSigs.map(s => s.role)).size;
    if (e.requiresCosign && distinct >= 2) {
      updateExpense(e.id, { signatures: newSigs, status: "approved" });
      logActivity(`Co-signed and approved expense #${e.id} ($${num(e.amount)}).`);
    } else {
      updateExpense(e.id, { signatures: newSigs, status: "needs_cosign" });
      logActivity(`Added signature on expense #${e.id} as ${ROLE_LABELS[role]}.`);
    }
  }
  function handleApprove(e) {
    if (e.requiresCosign) {
      const distinct = new Set(e.signatures?.map(s => s.role));
      if (distinct.size >= 2) {
        updateExpense(e.id, { status: "approved" });
        logActivity(`Approved expense #${e.id} ($${num(e.amount)}).`);
      } else {
        logActivity(`Expense #${e.id} needs another role to co-sign.`);
      }
      return;
    }
    updateExpense(e.id, { status: "approved" });
    logActivity(`Approved expense #${e.id} ($${num(e.amount)}).`);
  }
  function handleReject(e) {
    updateExpense(e.id, { status: "rejected" });
    logActivity(`Rejected expense #${e.id} ($${num(e.amount)}).`);
  }

  return (
    <FinCollabLayout title="Member Dashboard">
      {/* Top project summary */}
      <div className="grid md:grid-cols-3 gap-4 mb-6">
        {/* Ask AI */}
        <div className="mb-6">
          <AskAIBox data={local} />
        </div>
        <Card>
          <Label>Project</Label>
          <Value>{local.project}</Value>
          <Sub>{local.grant.name}</Sub>
        </Card>
        <Card>
          <Label>Awarded</Label>
          <Value>${num(local.grant.awarded)}</Value>
          <Sub>Spent ${num(totals.spent)}</Sub>
        </Card>
        <Card>
          <Label>Remaining</Label>
          <Value>${num(totals.remaining)}</Value>
          <div className="mt-2 h-2 w-full rounded-full bg-gray-200">
            <div
              className="h-2 rounded-full bg-indigo-400"
              style={{ width: `${Math.min(100, (totals.spent / local.grant.awarded) * 100)}%` }}
            />
          </div>
        </Card>
      </div>

      {/* Role selector */}
      <div className="mb-6 flex items-center gap-3">
        <span className="text-gray-700 text-sm">Acting as:</span>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="rounded-xl bg-white text-gray-900 px-3 py-2 text-sm outline-none border border-gray-300 focus:ring-4 focus:ring-indigo-200"
        >
          <option value="pm">Program Manager</option>
          <option value="director">Director</option>
          <option value="finance">Finance Officer</option>
        </select>
      </div>

      {/* Main grid: budget + expenses + activity */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Budget table */}
        <div className="lg:col-span-2 space-y-6">
          <GlassSection title="Budget">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="text-gray-600">
                  <tr>
                    <Th>Category</Th><Th>Planned</Th><Th>Spent</Th><Th>Remaining</Th><Th>Funding Source</Th>
                  </tr>
                </thead>
                <tbody className="text-gray-800">
                  {local.budgets.map(b => (
                    <tr key={b.id} className="border-t border-white/50">
                      <Td>{b.category}</Td>
                      <Td>${num(b.planned)}</Td>
                      <Td>${num(b.spent)}</Td>
                      <Td>${num((b.planned || 0) - (b.spent || 0))}</Td>
                      <Td>{b.source}</Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassSection>

          {/* Expenses */}
          <GlassSection title="Expenses" subtitle="Rule: amounts > $500 need two different roles to co-sign.">
            <ul className="divide-y divide-white/50">
              {local.expenses.map(e => (
                <li key={e.id} className="py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-gray-900">{e.purpose}</span>
                      <span className={`px-2 py-0.5 text-xs rounded-full ${STATUS_BADGE[e.status]}`}>
                        {labelStatus(e.status)}
                      </span>
                      {e.requiresCosign && (
                        <span className="px-2 py-0.5 text-xs rounded-full border border-indigo-200 text-indigo-800 bg-indigo-50">
                          needs co-sign
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-600 mt-1">#{e.id} • {e.category} • ${num(e.amount)}</p>
                    {e.signatures?.length > 0 && (
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="text-xs text-gray-600">Signatures:</span>
                        {e.signatures.map((s, i) => (
                          <span key={i} className="text-xs px-2 py-0.5 rounded bg-white text-gray-800 border border-gray-200">
                            {ROLE_LABELS[s.role]}{s.at ? ` • ${s.at}` : ""}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Btn ghost onClick={() => handleAddSignature(e)}>Add Signature ({ROLE_LABELS[role]})</Btn>
                    <Btn positive onClick={() => handleApprove(e)}>Approve</Btn>
                    <Btn danger onClick={() => handleReject(e)}>Reject</Btn>
                  </div>
                </li>
              ))}
            </ul>
          </GlassSection>
        </div>

        {/* Activity */}
        <GlassSection title="Activity" right={<span className="text-xs text-gray-600">Audit trail</span>}>
          <QuickNote onSend={(t) => t && logActivity(t)} />
          <ul className="mt-4 space-y-3 max-h-80 overflow-auto pr-1">
            {local.activity.map(a => (
              <li key={a.id} className="flex gap-3">
                <div className="w-2 h-2 rounded-full bg-gray-400 mt-2" />
                <div>
                  <p className="text-sm text-gray-800">
                    <span className="font-medium">{a.actor}</span>{" "}
                    <span>{a.text}</span>
                  </p>
                  <p className="text-xs text-gray-600">{a.ts}</p>
                </div>
              </li>
            ))}
          </ul>
        </GlassSection>
      </div>
    </FinCollabLayout>
  );
}

/* ===== Small styled helpers (higher contrast) ===== */
function Card({ children }) {
  return (
    <div className="bg-white/60 backdrop-blur-md border border-white/60 rounded-2xl p-4 text-gray-800">
      {children}
    </div>
  );
}
function Label({ children }) { return <p className="text-sm text-gray-600">{children}</p>; }
function Value({ children }) { return <p className="text-2xl font-semibold text-gray-900">{children}</p>; }
function Sub({ children }) { return <p className="text-xs text-gray-600 mt-1">{children}</p>; }

function GlassSection({ title, subtitle, right, children }) {
  return (
    <section className="bg-white/60 backdrop-blur-md border border-white/60 rounded-2xl p-5 text-gray-800">
      <div className="flex items-end justify-between mb-3">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          {subtitle && <p className="text-gray-600 text-xs mt-1">{subtitle}</p>}
        </div>
        {right}
      </div>
      {children}
    </section>
  );
}
function Th({ children }) { return <th className="text-left font-medium py-2 pr-4">{children}</th>; }
function Td({ children }) { return <td className="py-2 pr-4">{children}</td>; }

function Btn({ children, onClick, positive, danger, ghost }) {
  const base = "px-3 py-2 text-sm rounded-xl border transition";
  const styles = positive
    ? "bg-emerald-500 text-white border-emerald-500 hover:bg-emerald-600"
    : danger
    ? "bg-rose-500 text-white border-rose-500 hover:bg-rose-600"
    : ghost
    ? "bg-white text-indigo-700 border border-indigo-200 hover:bg-indigo-50"
    : "bg-gray-100 text-gray-900 border-gray-200 hover:bg-gray-200";
  return <button className={`${base} ${styles}`} onClick={onClick}>{children}</button>;
}
function QuickNote({ onSend }) {
  const [val, setVal] = useState("");
  return (
    <div className="flex items-center gap-2">
      <input
        value={val}
        onChange={(e) => setVal(e.target.value)}
        placeholder="Add a quick note to activity…"
        className="flex-1 rounded-xl bg-white text-gray-900 px-3 py-2 text-sm outline-none border border-gray-300 focus:ring-4 focus:ring-indigo-200"
      />
      <button
        onClick={() => { onSend?.(val.trim()); setVal(""); }}
        className="px-3 py-2 text-sm rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700"
      >
        Post
      </button>
    </div>
  );
}

/* ===== tiny utils ===== */
function num(n)   { return Number(n).toLocaleString(); }
function rid()    { return (crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)); }
function timeNow(){ return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); }
function labelStatus(s){
  return s === "pending" ? "Pending"
    : s === "needs_cosign" ? "Needs Co-sign"
    : s === "approved" ? "Approved"
    : s === "rejected" ? "Rejected" : s;
}
