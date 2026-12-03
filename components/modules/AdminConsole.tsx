"use client";
import React, { useState } from "react";
import { ShieldCheck, Users, Cable, CheckCircle2, Lock, KeyRound, UserCheck } from "lucide-react";
import { useStore, type ModuleId } from "@/lib/store";
import Integrations from "./Integrations";

const ALL_MODULES: { id: ModuleId; en: string; ar: string }[] = [
  { id: "ess", en: "AI Self-Service", ar: "الخدمة الذاتية" },
  { id: "learning", en: "Learning & LMS", ar: "التعلم والمنصة" },
  { id: "talent", en: "Talent & Hiring", ar: "استقطاب المواهب" },
  { id: "interviews", en: "Interview Intelligence", ar: "ذكاء المقابلات" },
  { id: "manager", en: "Approvals & HR Desk", ar: "الموافقات والموارد" },
  { id: "lifecycle", en: "Lifecycle Automation", ar: "أتمتة دورة الحياة" },
  { id: "analytics", en: "Analytics & Predictive", ar: "التحليلات والتنبؤ" },
  { id: "integrations", en: "Integrations Hub", ar: "مركز التكامل" },
  { id: "admin", en: "Admin & Permits", ar: "الإدارة والصلاحيات" },
];

interface DirectoryUser {
  id: string;
  email: string;
  nameEn: string;
  nameAr: string;
  titleEn: string;
  appRole: "employee" | "manager" | "hr" | "superadmin";
  employeeId: string;
  defaultPermits: ModuleId[];
}

const DIRECTORY_USERS: DirectoryUser[] = [
  {
    id: "USR-EMP-01",
    email: "salim.harthy@nedc.om",
    nameEn: "Eng. Salim Al-Harthy",
    nameAr: "م. سالم الحارثي",
    titleEn: "Senior Distribution Engineer",
    appRole: "employee",
    employeeId: "E10231",
    defaultPermits: ["ess", "learning"],
  },
  {
    id: "USR-MGR-02",
    email: "khalid.hinai@nedc.om",
    nameEn: "Khalid Al-Hinai",
    nameAr: "خالد الهنائي",
    titleEn: "Line Manager · Distribution Ops",
    appRole: "manager",
    employeeId: "E20015",
    defaultPermits: ["ess", "learning", "manager", "analytics"],
  },
  {
    id: "USR-HR-03",
    email: "aisha.busaidi@nedc.om",
    nameEn: "Aisha Al-Busaidi",
    nameAr: "عائشة البوسعيدية",
    titleEn: "HR Operations Specialist",
    appRole: "hr",
    employeeId: "E30007",
    defaultPermits: ["ess", "learning", "talent", "interviews", "manager", "lifecycle", "analytics"],
  },
  {
    id: "USR-ADMIN-04",
    email: "admin@nedc.om",
    nameEn: "Super Administrator",
    nameAr: "مدير النظام الأعلى",
    titleEn: "Super Admin · Full Platform Control",
    appRole: "superadmin",
    employeeId: "E40001",
    defaultPermits: ["ess", "talent", "interviews", "manager", "lifecycle", "analytics", "learning", "integrations", "admin"],
  },
];

export default function AdminConsole() {
  const { L, lang, authUser } = useStore();
  const ar = lang === "ar";
  const [tab, setTab] = useState<"permits" | "integrations">("permits");
  const [permitsMap, setPermitsMap] = useState<Record<string, ModuleId[]>>(() =>
    Object.fromEntries(DIRECTORY_USERS.map((u) => [u.id, u.defaultPermits]))
  );

  const togglePermit = (userId: string, mod: ModuleId) => {
    setPermitsMap((prev) => {
      const current = prev[userId] || [];
      const exists = current.includes(mod);
      const next = exists ? current.filter((m) => m !== mod) : [...current, mod];
      return { ...prev, [userId]: next };
    });
  };

  return (
    <div className="p-3 sm:p-5 space-y-5">
      {/* Header */}
      <section className="panel p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="eyebrow !text-brand-600 flex items-center gap-1.5">
            <ShieldCheck size={14} /> {L("Platform Administration & Access Control", "إدارة المنصة والتحكم بالصلاحيات")}
          </div>
          <h1 className="mt-1.5 text-xl sm:text-2xl font-bold text-navy">
            {L("Users, Role Permits & System Integrations", "المستخدمون وصلاحيات الأدوار والتكامل")}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {L(
              "Inspect active user accounts, module-level RBAC permits, and Oracle EBS integration adapters.",
              "استعراض حسابات المستخدمين وصلاحيات الوصول للوحدات وتكامل أنظمة Oracle EBS."
            )}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("permits")}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
              tab === "permits" ? "bg-navy text-white shadow-xs" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Users size={14} /> {L("Users & Permits", "المستخدمون والصلاحيات")}
          </button>
          <button
            type="button"
            onClick={() => setTab("integrations")}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
              tab === "integrations" ? "bg-navy text-white shadow-xs" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Cable size={14} /> {L("Integrations", "التكامل والربط")}
          </button>
        </div>
      </section>

      {tab === "permits" ? (
        <div className="space-y-4">
          {/* Current Session User Permits */}
          {authUser && (
            <div className="panel p-4 sm:p-5 bg-emerald-50/40 border-emerald-200">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                    <UserCheck size={17} />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-navy">
                      {L("Current Signed-In Session", "الجلسة النشطة الحالية")}: {ar ? authUser.nameAr : authUser.nameEn}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {authUser.email} · {authUser.employeeId} · <span className="uppercase font-bold text-emerald-700">{authUser.appRole}</span>
                    </div>
                  </div>
                </div>
                <span className="chip bg-emerald-100 text-emerald-800 font-semibold text-[11px]">
                  {authUser.allowedModules.length} {L("Active Permits", "صلاحيات مفعلة")}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {authUser.allowedModules.map((modId) => {
                  const mod = ALL_MODULES.find((m) => m.id === modId);
                  return (
                    <span key={modId} className="chip bg-white border border-emerald-200 text-emerald-800 text-[11px]">
                      <CheckCircle2 size={11} /> {mod ? (ar ? mod.ar : mod.en) : modId}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* Directory & Permits Matrix */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {DIRECTORY_USERS.map((u) => {
              const userPermits = permitsMap[u.id] || [];
              const isCurrent = authUser?.email === u.email;
              return (
                <div key={u.id} className={`panel p-5 space-y-4 ${isCurrent ? "ring-1 ring-brand-400 border-brand-300" : ""}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-navy">{ar ? u.nameAr : u.nameEn}</h3>
                        <span className="chip bg-slate-100 text-slate-700 text-[10px] uppercase font-bold">{u.appRole}</span>
                        {isCurrent && (
                          <span className="chip bg-brand-50 text-brand-700 border border-brand-200 text-[10px]">
                            {L("You", "أنت")}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{u.titleEn}</div>
                      <div className="text-[11px] mono text-slate-400 mt-0.5">{u.email} · {u.employeeId}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-lg font-bold text-navy tabular-nums">{userPermits.length}/{ALL_MODULES.length}</div>
                      <div className="text-[10px] text-slate-400">{L("Permits", "صلاحيات")}</div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100">
                    <div className="text-[11px] font-semibold text-slate-500 mb-2 flex items-center gap-1.5">
                      <KeyRound size={12} /> {L("Module Access Permits", "صلاحيات الوصول للوحدات")}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {ALL_MODULES.map((m) => {
                        const granted = userPermits.includes(m.id);
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => togglePermit(u.id, m.id)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition flex items-center gap-1 ${
                              granted
                                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                                : "bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-600"
                            }`}
                          >
                            {granted ? <CheckCircle2 size={11} /> : <Lock size={10} />}
                            {ar ? m.ar : m.en}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="-m-3 sm:-m-5">
          <Integrations />
        </div>
      )}
    </div>
  );
}
