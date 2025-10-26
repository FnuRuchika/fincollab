import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const [role, setRole] = useState(null);          // "member" | "donor"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignup, setIsSignup] = useState(false); // toggles Login <-> Sign Up
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!role) return alert("Please choose Member or Donor at the top.");
    if (!email || !password) return alert("Please enter email and password.");

    // demo navigation — replace with real auth later
    if (role === "member") navigate("/member");
    if (role === "donor") navigate("/funder");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 flex items-center justify-center px-4 py-10">
      {/* decorative glow */}
      <div className="absolute inset-0 pointer-events-none select-none">
        <div className="absolute -top-24 -left-24 h-72 w-72 bg-white/10 blur-3xl rounded-full" />
        <div className="absolute -bottom-24 -right-24 h-72 w-72 bg-black/10 blur-3xl rounded-full" />
      </div>

      {/* Card */}
      <div className="relative w-full max-w-md rounded-3xl border border-white/20 bg-white/10 backdrop-blur-xl shadow-2xl">
        {/* Header */}
        <div className="px-8 pt-8">
          {/* tiny logo + brand */}
          <div className="flex items-center gap-3 mb-4">
            {/* inline SVG “hands/heart” style icon */}
            <svg width="36" height="36" viewBox="0 0 24 24" className="shrink-0">
              <defs>
                <linearGradient id="g" x1="0" x2="1">
                  <stop offset="0%" stopColor="#60a5fa" />
                  <stop offset="100%" stopColor="#a78bfa" />
                </linearGradient>
              </defs>
              <path fill="url(#g)" d="M12 21s-6.716-3.83-9.193-7.308C1.02 11.738 1 9.5 2.343 8.157A4.5 4.5 0 0 1 8.7 8.7L12 12l3.3-3.3a4.5 4.5 0 0 1 6.357-.543c1.343 1.343 1.323 3.58-.464 5.535C18.716 17.17 12 21 12 21z"/>
            </svg>
            <div>
              <div className="text-white/90 text-sm tracking-wide">Welcome to</div>
              <h1 className="text-2xl font-bold text-white leading-tight">FinCollab</h1>
            </div>
          </div>

          <p className="text-white/80 text-sm mb-6">
            Transparent, collaborative funding for nonprofits & donors.
          </p>
        </div>

        {/* Body */}
        <div className="px-8 pb-8">
          {/* Role Toggle */}
          <div className="flex items-center gap-2 mb-6">
            <span className="text-white/80 text-sm">I am a</span>
            <div className="flex bg-white/10 border border-white/20 rounded-xl p-1">
              <button
                type="button"
                onClick={() => setRole("member")}
                className={
                  "px-4 py-2 rounded-lg text-sm transition " +
                  (role === "member"
                    ? "bg-white text-indigo-700 font-semibold shadow"
                    : "text-white/90 hover:bg-white/10")
                }
              >
                Member
              </button>
              <button
                type="button"
                onClick={() => setRole("donor")}
                className={
                  "px-4 py-2 rounded-lg text-sm transition " +
                  (role === "donor"
                    ? "bg-white text-indigo-700 font-semibold shadow"
                    : "text-white/90 hover:bg-white/10")
                }
              >
                Donor
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignup && (
              <div>
                <label className="block text-white/90 text-sm mb-1">Full Name</label>
                <input
                  type="text"
                  className="w-full rounded-xl bg-white/90 text-gray-900 px-3 py-2 outline-none focus:ring-4 focus:ring-indigo-300"
                  placeholder="Your name"
                />
              </div>
            )}

            <div>
              <label className="block text-white/90 text-sm mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl bg-white/90 text-gray-900 px-3 py-2 outline-none focus:ring-4 focus:ring-indigo-300"
                placeholder="you@example.com"
                required
              />
            </div>

            <div>
              <label className="block text-white/90 text-sm mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl bg-white/90 text-gray-900 px-3 py-2 outline-none focus:ring-4 focus:ring-indigo-300"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-white text-indigo-700 font-semibold py-2 hover:bg-indigo-50 transition shadow"
            >
              {isSignup ? "Create Account" : "Log In"}
            </button>
          </form>

          {/* Footer links */}
          <div className="flex items-center justify-between mt-4 text-sm">
            <button
              type="button"
              onClick={() => alert("Forgot password flow coming soon")}
              className="text-white/80 hover:text-white underline underline-offset-4"
            >
              Forgot password?
            </button>
            <button
              type="button"
              onClick={() => setIsSignup((v) => !v)}
              className="text-white/90 hover:text-white"
            >
              {isSignup ? "Have an account? Log In" : "Don’t have an account? Sign Up"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
