// src/pages/FunderPage.jsx
import React, { useMemo, useState } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import FinCollabLayout from "../components/FinCollabLayout.jsx";
import DonateModal from "../components/DonateModal.jsx";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

// 🔹 Cloudflare Worker helper (replace URL if yours is different)
async function askFinCollabAI(question, data) {
  try {
    const res = await fetch("https://fincollab-ai-worker.ruchikasharma1731.workers.dev", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, data }),
    });
    const json = await res.json();
    if (json.answer) return json.answer;
    if (typeof json.raw === "string" && json.raw.includes("7000")) {
      return "(AI) Model unavailable. Try again soon.";
    }
    return "(AI) No valid answer returned.";
  } catch (err) {
    return "(AI) Error: " + err.message;
  }
}

const COLORS = ["#6366f1", "#a78bfa", "#60a5fa", "#34d399", "#fbbf24", "#f87171"];

const MOCK = {
  totals: {
    totalFunding: 100000,
    totalGrants: 20,
    totalUtilized: 65000,
    remaining: 35000,
  },
  categories: [
    { name: "Education", value: 25000 },
    { name: "Health", value: 20000 },
    { name: "Water", value: 12000 },
    { name: "Tech Access", value: 8000 },
    { name: "Community Support", value: 1000 },
  ],
  utilizationOverTime: [
    { name: "Q1", value: 12000 },
    { name: "Q2", value: 18000 },
    { name: "Q3", value: 21000 },
    { name: "Q4", value: 14000 },
  ],
  transactions: [
    { id: 1, year: 2025, grant: "SPPU",            purpose: "Education Grant",  amount: 15000, status: "Completed" },
    { id: 2, year: 2025, grant: "City Micro",      purpose: "Tech Access Lab",  amount:  7000, status: "Ongoing"   },
    { id: 3, year: 2024, grant: "Health Plus",     purpose: "Community Clinic", amount: 10000, status: "Completed" },
    { id: 4, year: 2024, grant: "Water Solidarity",purpose: "Water Project",    amount:  8000, status: "Completed" },
    { id: 5, year: 2024, grant: "Green Fund",      purpose: "Ecology Init",     amount:  5000, status: "Completed" },
    { id: 6, year: 2023, grant: "Food Relief",     purpose: "Local Kitchen",    amount:  2000, status: "Completed" },
  ],
  impact: { projects: 20, communities: 5, educationDollars: 25000 },
};

// 🔹 Only send small, essential data to AI (faster)
function buildFastPayload() {
  return {
    totals: MOCK.totals,
    topCategories: MOCK.categories.slice(0, 4),
    sampleTx: MOCK.transactions.slice(0, 5),
  };
}

// 🔹 Instant local summary while AI thinks
function localSummary(data) {
  try {
    const t = data.totals || {};
    return `Total funding $${(t.totalFunding||0).toLocaleString()}, utilized $${(t.totalUtilized||0).toLocaleString()}, remaining $${(t.remaining||0).toLocaleString()}.`;
  } catch { return "Quick summary unavailable."; }
}

export default function FunderPage() {
  const [year, setYear] = useState("All");
  const [grantFilter, setGrantFilter] = useState("All");
  const [comment, setComment] = useState("");
  const [showDonate, setShowDonate] = useState(false);

  const years = useMemo(
    () => ["All", ...Array.from(new Set(MOCK.transactions.map(t => String(t.year))))],
    []
  );
  const grants = useMemo(
    () => ["All", ...Array.from(new Set(MOCK.transactions.map(t => t.grant)))],
    []
  );

  const filtered = useMemo(() => {
    return MOCK.transactions.filter(t => {
      const yOk = year === "All" || String(t.year) === year;
      const gOk = grantFilter === "All" || t.grant === grantFilter;
      return yOk && gOk;
    });
  }, [year, grantFilter]);

  const pieData = [
    { name: "Utilized", value: MOCK.totals.totalUtilized },
    { name: "Remaining", value: MOCK.totals.remaining },
  ];

  function exportCSV() {
    const header = "Year,Grant,Purpose,Amount,Status";
    const rows = filtered.map(r => `${r.year},${csv(r.grant)},${csv(r.purpose)},${r.amount},${r.status}`);
    downloadText("transactions.csv", [header, ...rows].join("\n"));
  }

  async function exportPDF() {
    const node = document.getElementById("report");
    if (!node) return alert("Nothing to export.");
    const originalBg = node.style.backgroundColor;
    node.style.backgroundColor = "white";
    const canvas = await html2canvas(node, { scale: 2 });
    node.style.backgroundColor = originalBg;
    const img = canvas.toDataURL("image/png");
    const pdf = new jsPDF({ orientation: "p", unit: "px", format: "a4" });
    const pageW = pdf.internal.pageSize.getWidth();
    const ratio = pageW / canvas.width;
    pdf.addImage(img, "PNG", 0, 16, canvas.width * ratio, canvas.height * ratio);
    pdf.save("FinCollab-Impact-Report.pdf");
  }

  return (
    <FinCollabLayout title="Donor Overview Dashboard">
      <div id="report" className="space-y-6">
        {/* KPIs */}
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <KPI label="Total Funding" value={MOCK.totals.totalFunding} prefix="$" />
          <KPI label="Total Grants" value={MOCK.totals.totalGrants} />
          <KPI label="Funds Utilized" value={MOCK.totals.totalUtilized} prefix="$" />
          <KPI label="Remaining" value={MOCK.totals.remaining} prefix="$" />
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <GlassSection title="Funds Utilization">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={pieData} dataKey="value" innerRadius={60} outerRadius={100}>
                  <Cell fill="#6366f1" /> {/* Utilized */}
                  <Cell fill="#a78bfa" /> {/* Remaining */}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </GlassSection>

          <GlassSection title="Category-wise Allocation">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={MOCK.categories}>
                <XAxis dataKey="name" stroke="#374151" />
                <YAxis stroke="#374151" />
                <Tooltip />
                <Bar dataKey="value" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </GlassSection>

          <GlassSection title="Funds Used Over Time">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={MOCK.utilizationOverTime}>
                <XAxis dataKey="name" stroke="#374151" />
                <YAxis stroke="#374151" />
                <Tooltip />
                <Bar dataKey="value" fill="#a78bfa" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </GlassSection>
        </div>

        {/* Transactions */}
        <GlassSection
          title="Transaction History"
          right={
            <div className="flex items-center gap-2">
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="rounded-xl bg-white/90 text-gray-900 px-3 py-2 text-sm outline-none"
              >
                {years.map((y) => (
                  <option key={y}>{y}</option>
                ))}
              </select>
              <select
                value={grantFilter}
                onChange={(e) => setGrantFilter(e.target.value)}
                className="rounded-xl bg-white/90 text-gray-900 px-3 py-2 text-sm outline-none"
              >
                {grants.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
              <button
                onClick={exportCSV}
                className="px-3 py-2 text-sm rounded-xl bg-white text-indigo-700 font-semibold hover:bg-indigo-50"
              >
                Export CSV
              </button>
              <button
                onClick={exportPDF}
                className="px-3 py-2 text-sm rounded-xl bg-white text-indigo-700 font-semibold hover:bg-indigo-50"
              >
                Download Impact PDF
              </button>
            </div>
          }
        >
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="text-gray-600">
                <tr>
                  <Th>Year</Th>
                  <Th>Grant</Th>
                  <Th>Purpose</Th>
                  <Th>Amount</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody className="text-gray-800">
                {filtered.map((t) => (
                  <tr key={t.id} className="border-t border-white/40">
                    <Td>{t.year}</Td>
                    <Td>{t.grant}</Td>
                    <Td>{t.purpose}</Td>
                    <Td>${num(t.amount)}</Td>
                    <Td>{t.status}</Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassSection>

        {/* Impact + Feedback */}
        <div className="grid lg:grid-cols-2 gap-6">
          <GlassSection title="Impact Metrics">
            <p className="text-gray-800">
              <b>{MOCK.impact.projects}</b> projects funded, <b>{MOCK.impact.communities}</b> communities helped,{" "}
              <b>${num(MOCK.impact.educationDollars)}</b> in education grants.
            </p>
          </GlassSection>

          <GlassSection
            title="Feedback & Support"
            right={<span className="text-xs text-gray-600">Your message goes to the nonprofit team</span>}
          >
            <CommentBox
              value={comment}
              onChange={setComment}
              onSubmit={() => {
                alert("Comment submitted!");
                setComment("");
              }}
            />
          </GlassSection>
        </div>

        {/* FinCollab AI Chat Section */}
        <GlassSection title="FinCollab AI Insights">
          <p className="text-gray-600 mb-3 text-sm">Ask FinCollab AI for quick funding insights or summaries.</p>
          <AIChat />
        </GlassSection>

        {/* CTA */}
        <div className="mt-6 flex justify-end">
          <button
            onClick={() => setShowDonate(true)}
            className="px-4 py-2 rounded-xl bg-emerald-400 text-emerald-900 font-semibold hover:bg-emerald-300"
          >
            Donate More 💖
          </button>
        </div>
      </div>

      {/* Donate Modal (demo) */}
      <DonateModal open={showDonate} onClose={() => setShowDonate(false)} />
    </FinCollabLayout>
  );
}

/* ===== Reusable styled bits (local to this page) ===== */
function KPI({ label, value, prefix = "" }) {
  return (
    <div className="bg-white/60 backdrop-blur-md border border-white/60 rounded-2xl p-4 text-gray-800">
      <p className="text-sm text-gray-600">{label}</p>
      <p className="text-2xl font-semibold mt-1">
        {prefix}
        {num(value)}
      </p>
    </div>
  );
}

function GlassSection({ title, right, children }) {
  return (
    <section className="bg-white/60 backdrop-blur-md border border-white/60 rounded-2xl p-5 text-gray-800">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold">{title}</h3>
        {right}
      </div>
      {children}
    </section>
  );
}
function Th({ children }) {
  return <th className="text-left font-medium py-2 pr-4">{children}</th>;
}
function Td({ children }) {
  return <td className="py-2 pr-4">{children}</td>;
}

function CommentBox({ value, onChange, onSubmit }) {
  return (
    <div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Leave a comment for the nonprofit..."
        rows={3}
        className="w-full rounded-xl bg-white/90 text-gray-900 px-3 py-2 text-sm outline-none focus:ring-4 focus:ring-indigo-300 mb-3"
      />
      <button onClick={onSubmit} className="px-3 py-2 text-sm rounded-xl bg-white text-indigo-700 font-semibold hover:bg-indigo-50">
        Submit
      </button>
    </div>
  );
}

function AIChat() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleAsk() {
    setLoading(true);
    const data = buildFastPayload();

    // show instant local summary first
    const instant = `(Instant Insight) ${localSummary(data)}`;
    setAnswer(instant);

    try {
      const reply = await askFinCollabAI(question, data);

      // ✅ only show fallback if truly no answer or network failed
      if (!reply || reply.toLowerCase().includes("error") || reply.includes("Failed to fetch")) {
        setAnswer(
          `${instant}\n\n showing your quick summary.`
        );
      } else {
        setAnswer(`${instant}\n\n🧠 ${reply.trim()}`);
      }
    } catch (err) {
      console.error("AIChat error:", err);
      setAnswer(
        `${instant}\n\n💡 FinCollab AI is currently unavailable. Please try again later.`
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <textarea
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder="Ask FinCollab AI about funding or project insights..."
        rows={2}
        className="w-full rounded-xl bg-white/90 text-gray-900 px-3 py-2 text-sm outline-none focus:ring-4 focus:ring-indigo-300 mb-3"
      />
      <button
        onClick={handleAsk}
        disabled={loading || !question.trim()}
        className={`px-3 py-2 text-sm rounded-xl font-semibold ${
          loading || !question.trim()
            ? "bg-gray-200 text-gray-500 cursor-not-allowed"
            : "bg-white text-indigo-700 hover:bg-indigo-50"
        }`}
      >
        {loading ? "Thinking… 💭" : "Ask AI"}
      </button>

      {answer && (
        <p className="text-gray-800 mt-3 whitespace-pre-wrap border-t pt-3 border-white/60">
          {answer}
        </p>
      )}
    </div>
  );
}



/* ===== tiny utils ===== */
function num(n) {
  return Number(n).toLocaleString();
}
function csv(s) {
  return `"${String(s).replaceAll('"', '""')}"`;
}
function downloadText(filename, text) {
  const blob = new Blob([text], { type: "text/plain" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
}
