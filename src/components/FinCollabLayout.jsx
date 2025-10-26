// src/components/FinCollabLayout.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

export default function FinCollabLayout({ title, children }) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-200 via-violet-200 to-fuchsia-100 p-8 text-gray-800 relative">
      {/* Decorative glows (soft) */}
      <div className="absolute inset-0 pointer-events-none select-none">
        <div className="absolute -top-24 -left-24 h-72 w-72 bg-white/40 blur-3xl rounded-full" />
        <div className="absolute -bottom-24 -right-24 h-72 w-72 bg-indigo-200/40 blur-3xl rounded-full" />
      </div>

      {/* Header */}
      <header className="flex justify-between items-center mb-8 relative z-10">
        <div className="flex items-center gap-3">
          <svg width="36" height="36" viewBox="0 0 24 24" className="shrink-0">
            <defs>
              <linearGradient id="g" x1="0" x2="1">
                <stop offset="0%" stopColor="#60a5fa" />
                <stop offset="100%" stopColor="#a78bfa" />
              </linearGradient>
            </defs>
            <path fill="url(#g)" d="M12 21s-6.716-3.83-9.193-7.308C1.02 11.738 1 9.5 2.343 8.157A4.5 4.5 0 0 1 8.7 8.7L12 12l3.3-3.3a4.5 4.5 0 0 1 6.357-.543c1.343 1.343 1.323 3.58-.464 5.535C18.716 17.17 12 21 12 21z"/>
          </svg>
          <h1 className="text-indigo-700 text-2xl font-bold tracking-wide">FinCollab</h1>
        </div>

        <button
          onClick={() => navigate("/")}
          className="text-indigo-700 border border-indigo-300 px-3 py-1 rounded-xl hover:bg-indigo-100 transition"
        >
          Logout
        </button>
      </header>

      {/* Content Card */}
      <div className="relative z-10 bg-white/30 backdrop-blur-xl border border-white/40 rounded-3xl shadow-2xl p-6 text-gray-800">
        <h2 className="text-2xl font-semibold mb-6">{title}</h2>
        {children}
      </div>
    </div>
  );
}
