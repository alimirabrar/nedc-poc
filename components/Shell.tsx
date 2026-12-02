"use client";
import React, { useEffect, useRef, useState } from "react";
import { Bell, Bot, Briefcase, Cable, ChevronDown, ChevronRight, GraduationCap, KeyRound, LineChart, Settings, ShieldCheck, Workflow, X, ClipboardCheck, Languages, Server, Menu, PanelLeftClose, PanelLeftOpen, Check, Sparkles, BellOff, Radio } from "lucide-react";
import { StoreProvider, useStore, ModuleId } from "@/lib/store";
import type { Role } from "@/lib/types";
import { EMPLOYEES, ROLE_PERSONA } from "@/lib/ebs";
import EssWorkspace from "./modules/EssWorkspace";
import ManagerConsole from "./modules/ManagerConsole";
import Lifecycle from "./modules/Lifecycle";
import Analytics from "./modules/Analytics";
import Learning from "./modules/Learning";
import Integrations from "./modules/Integrations";
import TalentAcquisition from "./modules/TalentAcquisition";
import InterviewIntelligence from "./modules/InterviewIntelligence";

export default function Shell() {
  return (
    <StoreProvider>
      <App />
    </StoreProvider>
  );
}

type NavItem = { id: ModuleId; icon: any; en: string; ar: string; sub: string };

const NAV: NavItem[] = [
  { id: "ess", icon: Bot, en: "AI Self-Service & X-Ray", ar: "الخدمة الذاتية الذكية", sub: "Req 2–4, 12.1 · Spec F" },
  { id: "talent", icon: Briefcase, en: "Talent & Hiring", ar: "استقطاب المواهب والتوظيف", sub: "Req 5.1 · Jobs & ATS" },
  { id: "interviews", icon: Radio, en: "Interview Intelligence", ar: "ذكاء المقابلات (Gemini)", sub: "Gemini Live · Scorecards" },
  { id: "manager", icon: ClipboardCheck, en: "Approvals & HR Console", ar: "الموافقات ومكتب الموارد", sub: "Req 4 · Spec F.4, F.5" },
  { id: "lifecycle", icon: Workflow, en: "Lifecycle Automation", ar: "أتمتة دورة حياة الموظف", sub: "Req 5.1–5.2 · Spec A" },
  { id: "analytics", icon: LineChart, en: "Analytics & Predictive", ar: "التحليلات والتنبؤ", sub: "Req 6 · Spec C, D, G" },
  { id: "learning", icon: GraduationCap, en: "Learning & Competency", ar: "التعلم والكفاءات", sub: "Spec E.1–E.4" },
  { id: "integrations", icon: Cable, en: "Integrations Hub", ar: "مركز التكامل", sub: "Req 1 · Spec B.1–B.7" },
];

// Visual grouping of the navigation (presentation only — module ids unchanged)
const NAV_GROUPS: { en: string; ar: string; ids: ModuleId[] }[] = [
  { en: "Self-Service", ar: "الخدمة الذاتية", ids: ["ess", "learning"] },
  { en: "Talent & Hiring", ar: "المواهب والتوظيف", ids: ["talent", "interviews"] },
  { en: "HR Operations", ar: "عمليات الموارد البشرية", ids: ["manager", "lifecycle", "analytics"] },
  { en: "Platform & Governance", ar: "المنصة والحوكمة", ids: ["integrations"] },
];

const ROLES: { id: Role; en: string; ar: string }[] = [
  { id: "employee", en: "Employee", ar: "موظف" },
  { id: "manager", en: "Line Manager", ar: "مدير مباشر" },
  { id: "hr", en: "HR Operations", ar: "عمليات الموارد البشرية" },
  { id: "executive", en: "Senior Management", ar: "الإدارة العليا" },
];

/** Closes a popover when clicking outside of it (UI behaviour only). */
function useClickOutside<T extends HTMLElement>(open: boolean, onClose: () => void) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) onClose(); };
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("mousedown", h);
    document.addEventListener("keydown", k);
    return () => { document.removeEventListener("mousedown", h); document.removeEventListener("keydown", k); };
  }, [open, onClose]);
  return ref;
}

function App() {
  const s = useStore();
  const { module } = s;
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const railOpen = pinned || hovered || focused;

  // Remember whether the person pinned the sidebar open
  useEffect(() => { setPinned(localStorage.getItem("nedc.sidebarPinned") === "1"); }, []);
  const togglePin = () => { setPinned((p) => { localStorage.setItem("nedc.sidebarPinned", p ? "0" : "1"); return !p; }); };

  // Small intent delay so a quick pass of the mouse does not pop the menu open
  const onRailEnter = () => { if (hoverTimer.current) clearTimeout(hoverTimer.current); hoverTimer.current = setTimeout(() => setHovered(true), 90); };
  const onRailLeave = () => { if (hoverTimer.current) clearTimeout(hoverTimer.current); hoverTimer.current = setTimeout(() => setHovered(false), 160); };

  // close the mobile drawer whenever the module changes
  useEffect(() => { setMobileOpen(false); }, [module]);

  return (
    <div className="h-screen flex overflow-hidden bg-[rgb(var(--canvas))]">
      {/* Desktop sidebar */}
      {/* Desktop sidebar: icon rail that expands over the content on hover (or stays open when pinned) */}
      <aside className={`hidden lg:block relative z-40 shrink-0 transition-[width] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] ${pinned ? "w-[var(--sidebar-w)]" : RAIL_W}`}>
        <div
          onMouseEnter={onRailEnter}
          onMouseLeave={onRailLeave}
          onFocus={(e) => { if ((e.target as HTMLElement).matches(":focus-visible")) setFocused(true); }}
          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocused(false); }}
          className={`absolute inset-y-0 start-0 overflow-hidden bg-white transition-[width,box-shadow] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] ${railOpen ? "w-[var(--sidebar-w)]" : RAIL_W} ${railOpen && !pinned ? "shadow-[12px_0_40px_-12px_rgba(30,31,28,.28)]" : ""}`}
        >
          <div className="h-full w-[var(--sidebar-w)]">
            <Sidebar expanded={railOpen} pinned={pinned} onTogglePin={togglePin} />
          </div>
        </div>
      </aside>

      {/* Mobile / tablet drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-ink-950/50 backdrop-blur-sm animate-fadeIn" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 start-0 w-[290px] max-w-[86vw] animate-fadeUp shadow-pop">
            <Sidebar expanded onClose={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <Header onMenu={() => setMobileOpen(true)} />
        <main className="flex-1 min-h-0 overflow-y-auto scroll-thin">
          <div key={module} className="h-full animate-fadeUp">
            {module === "ess" && <EssWorkspace />}
            {module === "talent" && <TalentAcquisition />}
            {module === "interviews" && <InterviewIntelligence />}
            {module === "manager" && s.role !== "employee" && <ManagerConsole />}
            {module === "lifecycle" && <Lifecycle />}
            {module === "analytics" && <Analytics />}
            {module === "learning" && <Learning />}
            {module === "integrations" && <Integrations />}
          </div>
        </main>
      </div>
      {s.settingsOpen && <SettingsModal />}
    </div>
  );
}

const RAIL_W = "w-[68px]";

function Sidebar({ expanded, pinned, onTogglePin, onClose }: { expanded: boolean; pinned?: boolean; onTogglePin?: () => void; onClose?: () => void }) {
  const s = useStore();
  const { L, module } = s;
  const groups = NAV_GROUPS.map((g) => ({
    ...g,
    items: g.ids
      .filter((id) => !(s.role === "employee" && id === "manager"))
      .map((id) => NAV.find((x) => x.id === id)!)
      .filter(Boolean),
  })).filter((g) => g.items.length > 0);

  // Text fades in slightly after the panel starts opening, and out immediately when it closes
  const fade = `transition-opacity duration-200 ${expanded ? "opacity-100 delay-100" : "opacity-0 pointer-events-none"}`;
  const fit = expanded ? "w-full" : "w-[44px]";

  return (
    <nav className="relative h-full w-full flex flex-col bg-white border-e border-slate-200/80">
      {/* Brand: mark in the rail, full logo when open */}
      <div className="relative h-[var(--header-h)] shrink-0 flex items-center border-b border-slate-100">
        <img src="/brand/nama-mark.png" alt="Nama" className={`absolute start-4 top-1/2 -translate-y-1/2 w-9 h-9 object-contain transition-all duration-300 ${expanded ? "opacity-0 scale-75" : "opacity-100 scale-100"}`} />
        <img src="/brand/nama-logo.png" alt="Nama — نماء" className={`absolute start-5 top-1/2 -translate-y-1/2 h-[52px] w-auto object-contain transition-all duration-300 ${expanded ? "opacity-100 translate-x-0 delay-75" : "opacity-0 -translate-x-2 rtl:translate-x-2"}`} />
        {onClose && (
          <button onClick={onClose} className="absolute end-4 w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:text-navy hover:bg-slate-100 transition" aria-label="Close menu"><X size={18} /></button>
        )}
      </div>

      {/* Navigation */}
      <div className="relative flex-1 overflow-y-auto overflow-x-hidden scroll-thin pt-4 pb-3 px-3">
        {groups.map((g, gi) => (
          <div key={g.en} className={gi > 0 ? "mt-3" : ""}>
            <div className="relative h-7 flex items-center">
              <span className={`px-3 text-[10px] font-semibold uppercase tracking-[.12em] text-slate-400 whitespace-nowrap ${fade}`}>{L(g.en, g.ar)}</span>
              <span className={`absolute start-[10px] w-6 h-px bg-slate-200 transition-opacity duration-200 ${expanded ? "opacity-0" : "opacity-100"}`} />
            </div>
            <div className="space-y-0.5">
              {g.items.map((n) => {
                const active = module === n.id;
                const code = n.sub.split(" · ")[0];
                const pending = n.id === "manager" ? s.ledger.filter((l) => l.status === "PENDING_APPROVAL").length + s.cases.filter((c) => c.status !== "RESOLVED").length : 0;
                return (
                  <button
                    key={n.id}
                    onClick={() => { s.setModule(n.id); onClose?.(); }}
                    title={expanded ? n.sub : `${L(n.en, n.ar)} · ${n.sub}`}
                    aria-label={L(n.en, n.ar)}
                    aria-current={active ? "page" : undefined}
                    className={`group relative ${fit} h-9 ps-3 pe-2 text-start rounded-lg flex items-center gap-3 overflow-hidden transition-[background-color,color,box-shadow] duration-200 ${
                      active
                        ? "bg-gradient-to-r from-brand-50 to-brand-50/40 text-brand-700 ring-1 ring-inset ring-brand-100 shadow-[0_1px_2px_rgba(239,56,67,.06)]"
                        : "text-slate-600 hover:text-navy hover:bg-slate-100/70"
                    }`}
                  >
                    {active && <span className="absolute start-0 top-1/2 -translate-y-1/2 h-4 w-[3px] rounded-e-full bg-brand-500" />}
                    <n.icon
                      size={18}
                      strokeWidth={active ? 2.2 : 1.8}
                      className={`shrink-0 transition-all duration-200 ${active ? "text-brand-500" : "text-slate-400 group-hover:text-navy group-hover:scale-110"}`}
                    />
                    <span className={`flex-1 min-w-0 truncate whitespace-nowrap text-[13px] tracking-[-.005em] ${active ? "font-semibold" : "font-medium"} ${fade}`}>{L(n.en, n.ar)}</span>
                    {pending > 0 ? (
                      <span className={`shrink-0 inline-flex items-center justify-center h-5 min-w-[20px] px-1.5 rounded-full bg-brand-500 text-white text-[10.5px] font-semibold tabular-nums shadow-brand ${fade}`}>{pending}</span>
                    ) : (
                      <span className={`shrink-0 font-mono text-[10px] ${expanded ? (active ? "text-brand-400 opacity-100" : "text-slate-300 opacity-0 group-hover:opacity-100") : "opacity-0"} transition-opacity duration-200`}>{code}</span>
                    )}
                    {pending > 0 && (
                      <span className={`absolute top-1.5 start-[27px] w-2 h-2 rounded-full bg-brand-500 ring-2 ring-white transition-all duration-200 ${expanded ? "opacity-0 scale-50" : "opacity-100 scale-100"}`} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Platform status + pin */}
      <div className="relative px-3 pt-3 pb-3 border-t border-slate-100 shrink-0 space-y-1">
        <div title={L("Oracle EBS R12.2 — Unchanged · Live", "Oracle EBS R12.2 — بدون تعديل · متصل")} className={`${fit} rounded-xl p-2 bg-white ring-1 ring-inset ring-slate-200/80 shadow-xs overflow-hidden`}>
          <div className="flex items-center gap-2.5">
            <span className="relative w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-100 flex items-center justify-center shrink-0">
              <Server size={14} />
              <span className="absolute -top-0.5 -end-0.5 flex w-2 h-2"><span className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-60" /><span className="relative w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white" /></span>
            </span>
            <span className={`flex-1 min-w-0 whitespace-nowrap ${fade}`}>
              <span className="block text-[12px] font-semibold text-navy leading-tight truncate">Oracle EBS R12.2</span>
              <span className="block text-[10.5px] text-slate-400 mt-0.5 truncate">{L("Zero core modification", "بدون تعديل على النواة")}</span>
            </span>
            <span className={`shrink-0 me-1 inline-flex items-center rounded-full px-2 py-0.5 bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-100 text-[10px] font-semibold ${fade}`}>
              {L("Live", "متصل")}
            </span>
          </div>
        </div>
        {onTogglePin && (
          <button
            onClick={onTogglePin}
            title={pinned ? L("Unpin sidebar (open on hover)", "إلغاء التثبيت") : L("Keep sidebar open", "تثبيت القائمة")}
            className={`${fit} flex items-center gap-2.5 rounded-lg ps-[14px] h-9 text-[12px] font-medium text-slate-500 hover:bg-slate-100/70 hover:text-navy transition-colors overflow-hidden`}
          >
            {pinned ? <PanelLeftClose size={16} className="shrink-0 rtl:-scale-x-100" /> : <PanelLeftOpen size={16} className="shrink-0 rtl:-scale-x-100" />}
            <span className={`whitespace-nowrap ${fade}`}>{pinned ? L("Unpin sidebar", "إلغاء التثبيت") : L("Keep sidebar open", "تثبيت القائمة")}</span>
          </button>
        )}
      </div>
    </nav>
  );
}

function Header({ onMenu }: { onMenu: () => void }) {
  const s = useStore();
  const { L, lang } = s;
  const [roleOpen, setRoleOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const roleRef = useClickOutside<HTMLDivElement>(roleOpen, () => setRoleOpen(false));
  const bellRef = useClickOutside<HTMLDivElement>(bellOpen, () => setBellOpen(false));
  const mine = s.notifications.filter((n) => n.targetEmployeeId === s.persona.id);
  const unread = mine.filter((n) => !n.read).length;
  const current = NAV.find((n) => n.id === s.module)!;
  const group = NAV_GROUPS.find((g) => g.ids.includes(s.module))!;
  const roleDef = ROLES.find((r) => r.id === s.role)!;

  return (
    <header className="h-[var(--header-h)] shrink-0 bg-white/85 backdrop-blur-xl border-b border-slate-200/80 flex items-center px-3 sm:px-5 gap-2 sm:gap-3 relative z-30">
      <button onClick={onMenu} className="icon-btn lg:hidden" aria-label="Open menu"><Menu size={20} /></button>
      <img src="/brand/nama-mark.png" alt="" className="w-8 h-8 object-contain hidden sm:block lg:hidden" />

      {/* Breadcrumb + page title */}
      <div className="min-w-0 flex-1">
        <div className="hidden sm:flex items-center gap-1.5 text-[11.5px] text-slate-400 leading-none whitespace-nowrap min-w-0">
          <span>{L("Enterprise Workspace", "مساحة العمل المؤسسية")}</span>
          <ChevronRight size={12} className="rtl:-scale-x-100" />
          <span>{L(group.en, group.ar)}</span>
          <ChevronRight size={12} className="rtl:-scale-x-100" />
          <span className="text-slate-600 font-medium truncate">{current.sub}</span>
        </div>
        <div className="text-[15px] sm:text-[16px] font-semibold text-navy truncate tracking-tight sm:mt-1">{L(current.en, current.ar)}</div>
      </div>

      <button onClick={() => s.setSettingsOpen(true)} className="icon-btn" title="AI engine"><Settings size={18} /></button>

      <button onClick={() => s.setLang(lang === "en" ? "ar" : "en")} className="btn-ghost !px-2.5 !py-2 !h-9">
        <Languages size={15} /> <span className={lang === "en" ? "font-arabic" : ""}>{lang === "en" ? "عربي" : "EN"}</span>
      </button>

      {/* Notifications */}
      <div className="relative" ref={bellRef}>
        <button onClick={() => { setBellOpen(!bellOpen); if (!bellOpen) setTimeout(s.markAllRead, 2500); }} className={`icon-btn ${bellOpen ? "bg-slate-100 text-navy" : ""}`} aria-label={L("Notifications", "الإشعارات")}>
          <Bell size={18} />
          {unread > 0 && <span className="absolute top-1 end-1 min-w-[17px] h-[17px] px-1 rounded-full bg-brand-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white animate-pulseRing">{unread}</span>}
        </button>
        {bellOpen && (
          <div className="absolute end-0 mt-2 w-[min(24rem,calc(100vw-1.5rem))] popover overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <div className="text-[13px] font-semibold text-navy">{L("Notifications", "الإشعارات")}</div>
              <div className="text-[11px] text-slate-400 truncate ms-2">{s.persona.nameEn}</div>
            </div>
            <div className="max-h-96 overflow-y-auto scroll-thin p-1.5">
              {mine.length === 0 && (
                <div className="py-10 text-center text-[13px] text-slate-400">
                  <BellOff size={22} className="mx-auto mb-2 text-slate-300" />
                  {L("No notifications yet.", "لا توجد إشعارات.")}
                </div>
              )}
              {mine.map((n) => (
                <div key={n.id} className={`flex gap-3 p-3 rounded-xl text-[13px] ${n.read ? "" : "bg-brand-50/60"}`}>
                  <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${n.read ? "bg-slate-200" : "bg-brand-500"}`} />
                  <div className="min-w-0">
                    <div className="text-slate-700 leading-snug">{lang === "ar" ? n.ar : n.en}</div>
                    <div className="text-[11px] text-slate-400 mt-1">{new Date(n.ts).toLocaleTimeString()}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="hidden sm:block w-px h-7 bg-slate-200" />

      {/* Profile / role switcher */}
      <div className="relative" ref={roleRef}>
        <button onClick={() => setRoleOpen(!roleOpen)} className={`flex items-center gap-2.5 rounded-xl ps-1 pe-2 py-1 transition hover:bg-slate-50 ${roleOpen ? "bg-slate-50" : ""}`}>
          <span className="w-9 h-9 rounded-[10px] bg-gradient-to-br from-ink-700 to-ink-900 text-white text-[12px] font-bold flex items-center justify-center ring-2 ring-white shadow-xs">{s.persona.initials}</span>
          <span className="text-start leading-tight hidden md:block">
            <span className="block text-[13px] font-semibold text-navy">{lang === "ar" ? s.persona.nameAr : s.persona.nameEn}</span>
            <span className="block text-[11px] text-brand-600 font-semibold">{L(roleDef.en, roleDef.ar)}</span>
          </span>
          <ChevronDown size={15} className={`hidden sm:block text-slate-400 transition ${roleOpen ? "rotate-180" : ""}`} />
        </button>
        {roleOpen && (
          <div className="absolute end-0 mt-2 w-[min(22rem,calc(100vw-1.5rem))] popover p-1.5">
            <div className="px-3 pt-2 pb-2 eyebrow flex items-center gap-1.5 !normal-case !tracking-normal !text-[11.5px] !text-slate-500"><KeyRound size={13} /> {L("Role Switcher (SSO persona · FND Responsibility)", "تبديل الدور (هوية الدخول الموحد)")}</div>
            {ROLES.map((r) => {
              const e = EMPLOYEES[ROLE_PERSONA[r.id]];
              const on = s.role === r.id;
              return (
                <button key={r.id} onClick={() => { s.setRole(r.id); setRoleOpen(false); if (r.id === "manager" || r.id === "hr") s.setModule("manager"); if (r.id === "executive") s.setModule("analytics"); if (r.id === "employee") s.setModule("ess"); }} className={`w-full text-start p-2.5 rounded-xl flex gap-3 items-center transition ${on ? "bg-brand-50" : "hover:bg-slate-50"}`}>
                  <span className={`w-9 h-9 rounded-[10px] text-[12px] font-bold flex items-center justify-center shrink-0 ${on ? "bg-brand-500 text-white" : "bg-slate-100 text-slate-600"}`}>{e.initials}</span>
                  <span className="leading-tight min-w-0 flex-1">
                    <span className="block text-[13px] font-semibold text-navy truncate">{L(r.en, r.ar)} — {lang === "ar" ? e.nameAr : e.nameEn}</span>
                    <span className="block text-[11px] text-slate-500 mt-0.5 leading-snug">{lang === "ar" ? e.titleAr : e.titleEn} · <span className="mono">{e.responsibility}</span></span>
                  </span>
                  {on && <Check size={16} className="text-brand-600 shrink-0" />}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </header>
  );
}

function SettingsModal() {
  const s = useStore();
  const { L } = s;
  const [key, setKey] = useState(s.settings.apiKey);
  const [geminiKey, setGeminiKey] = useState(s.settings.geminiApiKey || "");
  const [demo, setDemo] = useState(s.settings.forceDemo);
  const [model, setModel] = useState(s.settings.model);
  useEffect(() => {
    setKey(s.settings.apiKey);
    setGeminiKey(s.settings.geminiApiKey || "");
    setDemo(s.settings.forceDemo);
    setModel(s.settings.model);
  }, [s.settings]);
  return (
    <div className="modal-backdrop" onClick={() => s.setSettingsOpen(false)}>
      <div className="modal w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3 px-6 pt-6 pb-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center"><Settings size={19} /></span>
            <div>
              <div className="text-[16px] font-semibold text-navy">{L("AI Engine Settings", "إعدادات محرك الذكاء الاصطناعي")}</div>
              <div className="text-[12px] text-slate-500 flex items-center gap-1"><Sparkles size={12} /> AI Engine · Llama 3.3</div>
            </div>
          </div>
          <button onClick={() => s.setSettingsOpen(false)} className="icon-btn -me-2 -mt-1"><X size={18} /></button>
        </div>
        <div className="px-6 pb-6 space-y-4">
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 text-[13px] text-slate-600 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span>{L("Server AI Key", "مفتاح الخادم")}</span>
              <span className={`chip ${s.groqServer ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200" : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"}`}>{s.groqServer ? L("configured", "مُعد") : L("not configured", "غير مُعد")}</span>
            </div>
            <div className="text-[12px] text-slate-500 leading-relaxed">{L("If no key is configured, the deterministic intent engine handles requests seamlessly.", "عند عدم توفر المفتاح يعمل محرك النوايا الحتمي بسلاسة.")}</div>
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label className="text-[12px] font-semibold text-slate-700">{L("AI API Key", "مفتاح واجهة الذكاء الاصطناعي")}</label>
              {s.settings.apiKey && <span className="chip bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">{L("Saved in browser", "محفوظ في المتصفح")}</span>}
            </div>
            <input value={key} onChange={(e) => setKey(e.target.value)} type="password" placeholder="sk-..." className="mt-1.5 w-full border px-3 py-2.5 text-sm mono" />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label className="text-[12px] font-semibold text-slate-700">{L("Gemini API Key (Live Interviews)", "مفتاح Gemini (للمقابلات المباشرة)")}</label>
              {(s.settings.geminiApiKey || s.geminiServer) && <span className="chip bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">{s.geminiServer ? L("Server Configured", "مُعد بالخادم") : L("Saved in browser", "محفوظ في المتصفح")}</span>}
            </div>
            <input value={geminiKey} onChange={(e) => setGeminiKey(e.target.value)} type="password" placeholder="AIza..." className="mt-1.5 w-full border px-3 py-2.5 text-sm mono" />
          </div>
          <div>
            <label className="text-[12px] font-semibold text-slate-700 block">{L("Model", "النموذج")}</label>
            <select value={model} onChange={(e) => setModel(e.target.value)} className="mt-1.5 w-full border px-3 py-2.5 text-sm">
              <option value="llama-3.3-70b-versatile">llama-3.3-70b-versatile (default)</option>
              <option value="llama-3.1-8b-instant">llama-3.1-8b-instant</option>
            </select>
          </div>
          <label className="flex items-center gap-2.5 text-[13px] text-slate-700 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
            <input type="checkbox" checked={demo} onChange={(e) => setDemo(e.target.checked)} /> {L("Use Local Deterministic Engine (no external LLM calls)", "استخدام المحرك المحلي الحتمي")}
          </label>
        </div>
        <div className="flex justify-end gap-2 px-6 py-4 border-t border-slate-100 bg-slate-50/60 rounded-b-2xl">
          <button className="btn-ghost" onClick={() => { setKey(""); setGeminiKey(""); }}>{L("Clear keys", "مسح المفاتيح")}</button>
          <button className="btn-primary" onClick={() => { s.setSettings({ apiKey: key.trim(), geminiApiKey: geminiKey.trim(), forceDemo: demo, model }); s.setSettingsOpen(false); }}>{L("Save", "حفظ")}</button>
        </div>
      </div>
    </div>
  );
}
