import React, { useState } from "react";

export default function DonateModal({ open, onClose }) {
  const [amount, setAmount] = useState(50);
  const [method, setMethod] = useState("card");
  const [processing, setProcessing] = useState(false);

  if (!open) return null;

  const pay = () => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      onClose();
      alert(`Thank you! $${Number(amount).toLocaleString()} pledged via ${label(method)}.`);
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-800">Make a Donation</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
        </div>

        {/* Amount */}
        <label className="block text-sm text-gray-700 mb-1">Amount (USD)</label>
        <div className="flex gap-2 mb-3">
          {[25,50,100,250].map(v=>(
            <button key={v}
              onClick={()=>setAmount(v)}
              className={`px-3 py-1.5 rounded-xl border ${amount===v ? "bg-indigo-600 text-white border-indigo-600" : "border-gray-300 text-gray-700 hover:bg-gray-50"}`}>
              ${v}
            </button>
          ))}
        </div>
        <input
          type="number" min="1" value={amount}
          onChange={e=>setAmount(e.target.value)}
          className="w-full mb-4 rounded-xl border border-gray-300 px-3 py-2 outline-none focus:ring-4 focus:ring-indigo-200"
          placeholder="Enter custom amount"
        />

        {/* Method */}
        <label className="block text-sm text-gray-700 mb-1">Payment Method</label>
        <div className="grid grid-cols-2 gap-2 mb-4">
          {[
            {id:"card", label:"Card (Visa/Mastercard)"},
            {id:"paypal", label:"PayPal"},
            {id:"apple", label:"Apple Pay"},
            {id:"google", label:"Google Pay"},
          ].map(m=>(
            <button key={m.id} onClick={()=>setMethod(m.id)}
              className={`rounded-xl border px-3 py-2 text-sm text-left ${method===m.id ? "border-indigo-600 bg-indigo-50" : "border-gray-300 hover:bg-gray-50"}`}>
              {m.label}
            </button>
          ))}
        </div>

        {/* Mock fields (only for Card) */}
        {method==="card" && (
          <div className="space-y-2 mb-3">
            <input className="w-full rounded-xl border border-gray-300 px-3 py-2" placeholder="Card number (demo)" />
            <div className="flex gap-2">
              <input className="w-1/2 rounded-xl border border-gray-300 px-3 py-2" placeholder="MM/YY" />
              <input className="w-1/2 rounded-xl border border-gray-300 px-3 py-2" placeholder="CVC" />
            </div>
          </div>
        )}

        <button
          onClick={pay}
          disabled={processing || !amount}
          className="w-full rounded-xl bg-indigo-600 text-white font-semibold py-2 hover:bg-indigo-700 disabled:opacity-60"
        >
          {processing ? "Processing…" : `Donate $${Number(amount || 0).toLocaleString()}`}
        </button>
        <p className="text-xs text-gray-500 mt-2 text-center">
          Demo only — no real payment is processed.
        </p>
      </div>
    </div>
  );
}

function label(id){ return id==="card"?"Card": id==="paypal"?"PayPal": id==="apple"?"Apple Pay":"Google Pay"; }
