"use client";
import React, { useState } from "react";
import { KeyRound, Languages, Lock, LogIn, ShieldCheck, UserCheck } from "lucide-react";
import { AUTH_USERS } from "@/lib/auth";
import { useStore } from "@/lib/store";

export default function SignInGate() {
  const { L, lang, setLang, login } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const user = login(email, password);
    if (!user) {
      setError(L("Invalid email or password. Please check your credentials.", "البريد الإلكتروني أو كلمة المرور غير صحيحة."));
    }
  };

  const quickFill = (em: string, pw: string) => {
    setEmail(em);
    setPassword(pw);
    setError("");
  };

  return (
    <div className="min-h-screen bg-[rgb(var(--canvas))] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Sign-In Form */}
        <div className="lg:col-span-6 panel p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="flex items-center justify-between">
            <img src="/brand/nama-logo.png" alt="Nama — نماء" className="h-12 w-auto object-contain" />
            <button onClick={() => setLang(lang === "en" ? "ar" : "en")} className="btn-ghost !py-1.5 !px-3 text-xs">
              <Languages size={14} /> {lang === "en" ? "عربي" : "EN"}
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-brand-600">
              {L("Enterprise Portal Sign-In", "تسجيل الدخول للمنصة المؤسسية")}
            </div>
            <h1 className="text-2xl font-bold text-navy">
              {L("NEDC AI Self-Service & HRMS", "منصة نماء للخدمة الذاتية والموارد البشرية")}
            </h1>
            <p className="text-xs text-slate-500">
              {L("Sign in with your role credentials to access authorized workspace modules.", "سجل الدخول ببيانات حسابك للوصول إلى الوحدات المصرح بها.")}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">{L("Work Email", "البريد الإلكتروني")}</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@nedc.om"
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">{L("Password", "كلمة المرور")}</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30"
              />
            </div>

            {error && (
              <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {error}
              </div>
            )}

            <button type="submit" className="btn-primary w-full justify-center py-2.5 text-sm">
              <LogIn size={16} /> {L("Sign In", "تسجيل الدخول")}
            </button>
          </form>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1"><Lock size={12} /> {L("Role-Based Access Control", "التحكم بالوصول حسب الدور")}</span>
            <a href="/careers" className="text-brand-600 font-semibold hover:underline">
              {L("Public Careers Portal →", "بوابة التوظيف العامة ←")}
            </a>
          </div>
        </div>

        {/* Right: Role Credentials Directory */}
        <div className="lg:col-span-6 hero p-6 sm:p-8 text-white flex flex-col justify-between space-y-4">
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-brand-300 flex items-center gap-1.5">
              <KeyRound size={13} /> {L("Authorized Role Accounts", "حسابات الأدوار المعتمدة")}
            </div>
            <h2 className="text-lg font-bold">
              {L("Select a Role to Fill Credentials", "اختر دوراً لتعبئة بيانات الدخول")}
            </h2>
            <p className="text-xs text-white/65">
              {L(
                "Each role enforces strict module visibility across the portal.",
                "يفرض كل دور صلاحيات وصول محددة لصفحات المنصة."
              )}
            </p>
          </div>

          <div className="space-y-2.5">
            {AUTH_USERS.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => quickFill(u.email, u.password)}
                className="w-full text-start p-3.5 rounded-xl bg-white/[.07] hover:bg-white/[.13] border border-white/10 transition flex items-start justify-between gap-3"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-white">{u.nameEn}</span>
                    <span className="chip bg-brand-500/80 text-white text-[10px] uppercase">{u.appRole}</span>
                  </div>
                  <div className="text-[11px] text-white/70">{u.titleEn}</div>
                  <div className="text-[11px] mono text-emerald-300 pt-1">
                    {u.email} · {u.password}
                  </div>
                </div>
                <span className="text-[10px] text-white/60 shrink-0 mt-1">
                  {u.allowedModules.length} {L("pages", "صفحات")}
                </span>
              </button>
            ))}
          </div>

          <div className="text-[11px] text-white/60 flex items-center gap-2 pt-2 border-t border-white/10">
            <ShieldCheck size={14} className="text-emerald-400 shrink-0" />
            <span>
              {L(
                "Employee: Chatbot + LMS only · HR: Full HR & Talent suite · Super Admin: Complete system control",
                "الموظف: المحادثة والتعلم فقط · الموارد البشرية: كافة وحدات الموارد والتوظيف · المدير الأعلى: تحكم كامل"
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
