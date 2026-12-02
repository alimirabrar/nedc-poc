"use client";
import React, { useState } from "react";
import { Languages, Lock, LogIn, ShieldCheck } from "lucide-react";
import { useStore } from "@/lib/store";

export default function SignInGate() {
  const { L, lang, setLang, login } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    const user = await login(email, password);
    setBusy(false);
    if (!user) {
      setError(L("Invalid corporate email or password.", "البريد الإلكتروني أو كلمة المرور غير صحيحة."));
    }
  };

  return (
    <div className="min-h-screen bg-[rgb(var(--canvas))] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md panel p-7 sm:p-8 space-y-6 shadow-sm">
        <div className="flex items-center justify-between">
          <img src="/brand/nama-logo.png" alt="Nama — نماء" className="h-12 w-auto object-contain" />
          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "ar" : "en")}
            className="btn-ghost !py-1.5 !px-3 text-xs"
          >
            <Languages size={14} /> {lang === "en" ? "عربي" : "EN"}
          </button>
        </div>

        <div className="space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-brand-600 flex items-center gap-1.5">
            <ShieldCheck size={13} /> {L("Enterprise Identity Gate", "بوابة الهوية المؤسسية")}
          </div>
          <h1 className="text-2xl font-bold text-navy">
            {L("NEDC Enterprise Portal", "بوابة نماء المؤسسية")}
          </h1>
          <p className="text-xs text-slate-500">
            {L(
              "Authorized personnel only. Sign in with your corporate credentials.",
              "للمستخدمين المصرح لهم فقط. سجل الدخول ببياناتك المؤسسية."
            )}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs" autoComplete="on">
          <div>
            <label className="font-semibold text-slate-700 block mb-1.5">
              {L("Corporate Email", "البريد الإلكتروني المؤسسي")}
            </label>
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@nedc.om"
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30"
            />
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1.5">
              {L("Password", "كلمة المرور")}
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30"
            />
          </div>

          {error && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="btn-primary w-full justify-center py-2.5 text-sm disabled:opacity-60"
          >
            <LogIn size={16} /> {busy ? L("Verifying...", "جاري التحقق...") : L("Sign In", "تسجيل الدخول")}
          </button>
        </form>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
          <span className="flex items-center gap-1">
            <Lock size={12} /> {L("Secured · Role-Based Access", "محمي · تحكم بالوصول")}
          </span>
          <a href="/careers" className="text-brand-600 font-semibold hover:underline">
            {L("Careers Portal →", "بوابة التوظيف ←")}
          </a>
        </div>
      </div>
    </div>
  );
}
