import React, { useState } from "react";
import { askAI } from "../util/aiClient";

export default function AskAIBox({ data }) {
  const [q, setQ] = useState("");
  const [a, setA] = useState("");

  async function onAsk() {
    setA("Thinking…");
    const res = await askAI(q, data || {});
    setA(res);
  }

  return (
    <section className="bg-white/60 backdrop-blur-md border border-white/60 rounded-2xl p-5 text-gray-800">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold text-gray-900">Ask FinCollab AI</h3>
        <span className="text-xs text-gray-600">demo</span>
      </div>
      <div className="flex gap-2 mb-2">
        <input
          value={q}
          onChange={(e)=>setQ(e.target.value)}
          placeholder='e.g., "remaining balance", "expenses needing co-sign"'
          className="flex-1 rounded-xl bg-white text-gray-900 px-3 py-2 text-sm outline-none border border-gray-300 focus:ring-4 focus:ring-indigo-200"
        />
        <button onClick={onAsk} className="px-3 py-2 text-sm rounded-xl bg-indigo-600 text-white hover:bg-indigo-700">
          Ask
        </button>
      </div>
      {a && <pre className="whitespace-pre-wrap text-sm bg-white/70 rounded-lg p-3 text-gray-800">{a}</pre>}
    </section>
  );
}
