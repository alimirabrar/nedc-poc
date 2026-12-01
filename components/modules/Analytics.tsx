"use client";
import React, { useState } from "react";
import { LineChart, BarChart3, TrendingUp, AlertTriangle, ShieldCheck, Users, Search, RefreshCw, CheckCircle2, ArrowUpRight, ArrowDownRight, Layers } from "lucide-react";
import { useStore } from "@/lib/store";
import type { Role } from "@/lib/types";
import { EmployeeCharts, ManagerCharts, HrCharts, ExecutiveCharts } from "@/components/charts/AnalyticsCharts";

export default function Analytics() {
  const { L, lang, role, setRole, unresolved, setUnresolvedStatus, policies, addPolicy } = useStore();
  const [selectedRoleView, setSelectedRoleView] = useState<Role>(role);
  const [showGovModal, setShowGovModal] = useState(false);
  const [patchText, setPatchText] = useState("");

  return (
    <div className="p-3 sm:p-5 space-y-5">
      {/* Top Banner */}
      <div className="hero p-5 sm:p-7 text-white flex flex-col 2xl:flex-row justify-between items-start 2xl:items-center gap-5">
        <div>
          <div className="text-lg sm:text-[22px] leading-tight font-semibold tracking-tight flex items-center gap-3">
            <span className="w-11 h-11 shrink-0 rounded-xl bg-brand-500 text-white flex items-center justify-center shadow-brand"><LineChart size={21} /></span>
            {L("HR Analytics, Performance & Predictive Decision Support (Req 6 · Spec C, D, G)", "تحليلات الموارد البشرية والأداء ودعم القرار (المتطلب 6 · المواصفات C, D, G)")}
          </div>
          <div className="text-[13px] text-white/60 mt-2 sm:ps-14 max-w-3xl">
            {L("Role-based governed dashboards: KPI tracking, goal alignment, sentiment analysis, workforce planning & continuous learning loop", "لوحات تحكم قائمة على الأدوار: تتبع مؤشرات الأداء، مواءمة الأهداف، تحليل المشاعر، تخطيط القوى العاملة والتحسين المستمر")}
          </div>
        </div>

        {/* 4-Role Dashboard Switcher */}
        <div className="segmented text-xs shrink-0">
          <button
            onClick={() => setSelectedRoleView("employee")}
            className={`px-2.5 py-1.5 rounded-lg font-semibold transition ${
              selectedRoleView === "employee" ? "bg-white text-navy shadow-sm" : "text-white/70 hover:text-white hover:bg-white/10"
            }`}
          >
            {L("Employee", "موظف")}
          </button>
          <button
            onClick={() => setSelectedRoleView("manager")}
            className={`px-2.5 py-1.5 rounded-lg font-semibold transition ${
              selectedRoleView === "manager" ? "bg-white text-navy shadow-sm" : "text-white/70 hover:text-white hover:bg-white/10"
            }`}
          >
            {L("Line Manager", "مدير مباشر")}
          </button>
          <button
            onClick={() => setSelectedRoleView("hr")}
            className={`px-2.5 py-1.5 rounded-lg font-semibold transition ${
              selectedRoleView === "hr" ? "bg-white text-navy shadow-sm" : "text-white/70 hover:text-white hover:bg-white/10"
            }`}
          >
            {L("HR Operations", "عمليات الموارد")}
          </button>
          <button
            onClick={() => setSelectedRoleView("executive")}
            className={`px-2.5 py-1.5 rounded-lg font-semibold transition ${
              selectedRoleView === "executive" ? "bg-white text-navy shadow-sm" : "text-white/70 hover:text-white hover:bg-white/10"
            }`}
          >
            {L("Executive View", "الإدارة العليا")}
          </button>
        </div>
      </div>

      {/* Governed Human-in-the-Loop Predictive Banner (Req 6.3 & 2.4) */}
      <div className="panel p-4 bg-amber-50/70 border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-900">
        <div className="flex items-center gap-3">
          <ShieldCheck className="text-amber-700 shrink-0" size={18} />
          <div>
            <span className="font-bold">{L("Governed Decision-Support & Controlled Learning (Req 6.3 & 2.4):", "دعم القرار المحكوم والتعلم المنضبط (المتطلب 6.3 و 2.4):")}</span>{" "}
            {L(
              "Analytics are generated from governed Oracle EBS data sources for decision support only. Automated HR actions remain subject to RBAC, Oracle AME approvals, and human review.",
              "تُستمد التحليلات من مصادر بيانات Oracle EBS المحكومة لدعم القرار فقط. تخضع جميع الإجراءات لضوابط الصلاحيات واعتمادات Oracle AME والمراجعة البشرية."
            )}
          </div>
        </div>
        <button
          onClick={() => setShowGovModal(true)}
          className="btn-ghost !py-1 text-xs text-amber-800 bg-white border border-amber-200 shrink-0 font-semibold"
        >
          {L("AI Governance Controls", "ضوابط حوكمة الذكاء الاصطناعي")}
        </button>
      </div>

      {/* VIEW 1: Employee View */}
      {selectedRoleView === "employee" && (
        <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="panel p-5">
            <div className="kpi-label">{L("Annual Leave Utilization", "استهلاك الإجازة السنوية")}</div>
            <div className="text-[26px] leading-tight font-bold tracking-tight tabular-nums text-navy mt-1">22.5 <span className="text-xs font-normal text-slate-500">/ 30 {L("days remaining", "يوم متبقي")}</span></div>
            <div className="w-full bg-slate-100 h-2 rounded-full mt-3 overflow-hidden">
              <div className="bg-nama-teal h-full w-[25%]" />
            </div>
            <div className="text-[11px] text-slate-400 mt-2">7.5 days taken (25% utilized)</div>
          </div>
          <div className="panel p-5">
            <div className="kpi-label">{L("Mandatory Certifications", "شهادات السلامة الإلزامية")}</div>
            <div className="text-[26px] leading-tight font-bold tracking-tight tabular-nums text-emerald-600 mt-1">100% <span className="text-xs font-normal text-slate-500">{L("Compliance", "امتثال")}</span></div>
            <div className="text-[11px] text-slate-500 mt-2">HV Substation Safety v4 certified until Dec 2026</div>
          </div>
          <div className="panel p-5">
            <div className="kpi-label">{L("Self-Service Requests (2026)", "طلبات الخدمة الذاتية")}</div>
            <div className="text-[26px] leading-tight font-bold tracking-tight tabular-nums text-navy mt-1">14 <span className="text-xs font-normal text-slate-500">{L("completed", "مكتملة")}</span></div>
            <div className="text-[11px] text-slate-500 mt-2">Average Oracle AME turnaround: 4.2 hours</div>
          </div>
        </div>
        <EmployeeCharts L={L} />
        </div>
      )}

      {/* VIEW 2: Line Manager View */}
      {selectedRoleView === "manager" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="panel p-5">
              <div className="kpi-label">{L("Direct Reports in Grid Ops", "فريق العمل المباشر")}</div>
              <div className="text-[26px] leading-tight font-bold tracking-tight tabular-nums text-navy mt-1">18 <span className="text-xs font-normal text-slate-500">Engineers</span></div>
              <div className="text-[11px] text-emerald-600 mt-1 font-semibold">100% on active duty</div>
            </div>
            <div className="panel p-5">
              <div className="kpi-label">{L("Team Leave Coverage", "تغطية مناوبات الإجازات")}</div>
              <div className="text-[26px] leading-tight font-bold tracking-tight tabular-nums text-emerald-600 mt-1">94%</div>
              <div className="text-[11px] text-slate-500 mt-1">No overlapping shift gaps</div>
            </div>
            <div className="panel p-5">
              <div className="kpi-label">{L("Avg Approval Turnaround", "متوسط وقت الاعتماد")}</div>
              <div className="text-[26px] leading-tight font-bold tracking-tight tabular-nums text-navy mt-1">2.8h</div>
              <div className="text-[11px] text-emerald-600 mt-1">↓ 68% faster with AI</div>
            </div>
            <div className="panel p-5">
              <div className="kpi-label">{L("Team Overtime Cap", "سقف الساعات الإضافية")}</div>
              <div className="text-[26px] leading-tight font-bold tracking-tight tabular-nums text-navy mt-1">8.4h <span className="text-xs font-normal text-slate-500">/ 12h max</span></div>
              <div className="text-[11px] text-slate-500 mt-1">Compliant with Labour Law</div>
            </div>
          </div>

          <ManagerCharts L={L} />

          {/* Department Absence Forecaster */}
          <div className="panel p-5">
            <div className="section-title mb-2 flex items-center justify-between">
              <span>{L("Predictive Absence Forecaster — Ramadan & Summer 2026", "التنبؤ بنمط الإجازات والغياب — رمضان وصيف 2026")}</span>
              <span className="chip bg-brand-50 text-brand-800">ML Model v2.4 (Oman In-Country)</span>
            </div>
            <div className="text-xs text-slate-500 mb-3">
              {L("Forecasts seasonal grid operation staffing requirements based on historical EBS leave trends and holiday calendars.", "يتنبأ باحتياجات التغطية لمحطات التوزيع بناءً على بيانات الإجازات التاريخية في Oracle EBS.")}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="font-bold text-slate-700">Muscat Grid</div>
                <div className="text-lg font-bold tracking-tight tabular-nums text-emerald-600 mt-1">12% Peak</div>
                <div className="text-[10px] text-slate-400">Risk: Low</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="font-bold text-slate-700">Sohar Operations</div>
                <div className="text-lg font-bold tracking-tight tabular-nums text-amber-600 mt-1">28% Peak</div>
                <div className="text-[10px] text-amber-700">Risk: Moderate (Standby buffer needed)</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="font-bold text-slate-700">Nizwa Substation</div>
                <div className="text-lg font-bold tracking-tight tabular-nums text-emerald-600 mt-1">9% Peak</div>
                <div className="text-[10px] text-slate-400">Risk: Low</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="font-bold text-slate-700">Rustaq & Ibri</div>
                <div className="text-lg font-bold tracking-tight tabular-nums text-emerald-600 mt-1">14% Peak</div>
                <div className="text-[10px] text-slate-400">Risk: Low</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: HR Operations View */}
      {selectedRoleView === "hr" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="panel p-5">
              <div className="kpi-label">{L("Supported Workforce (Req 10.1)", "القوى العاملة المدعومة (10.1)")}</div>
              <div className="text-[26px] leading-tight font-bold tracking-tight tabular-nums text-navy mt-1">~1,300</div>
              <div className="text-[11px] text-slate-500 mt-1">{L("Concurrent/active EBS employees", "موظف متزامن في Oracle HRMS")}</div>
            </div>
            <div className="panel p-5">
              <div className="kpi-label">{L("AI Self-Service Resolution", "نسبة حل المساعد الذكي")}</div>
              <div className="text-[26px] leading-tight font-bold tracking-tight tabular-nums text-emerald-600 mt-1">87.4%</div>
              <div className="text-[11px] text-emerald-700 mt-1">{L("Resolved without HR intervention", "تمت معالجتها دون تدخل الموارد")}</div>
            </div>
            <div className="panel p-5">
              <div className="kpi-label">{L("No-IT Operational Reporting", "تقارير تشغيلية بدون IT")}</div>
              <div className="text-[26px] leading-tight font-bold tracking-tight tabular-nums text-navy mt-1">{L("Active", "مفعّل")}</div>
              <div className="text-[11px] text-slate-500 mt-1">{L("Spec D.5 · Direct HR self-reporting", "المواصفة D.5 · تقارير مباشرة للموارد")}</div>
            </div>
            <div className="panel p-5">
              <div className="kpi-label">{L("Continuous Learning Loop (Req 2.4)", "حلقة التحسين المستمر (2.4)")}</div>
              <div className="text-[26px] leading-tight font-bold tracking-tight tabular-nums text-amber-600 mt-1">{unresolved.filter((u) => u.status === "NEW").length}</div>
              <div className="text-[11px] text-amber-700 mt-1">{L("Queries queued for KB review", "استفسارات بانتظار مراجعة المعرفة")}</div>
            </div>
          </div>

          <HrCharts L={L} unresolved={unresolved} />

          {/* Unresolved Query Loop & Fix System (Req 2.4) */}
          <div className="panel p-5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <div>
                <div className="section-title">{L("Continuous Learning & Feedback Loop (Req 2.4 · Spec F.5)", "آلية التعلم المستمر والتغذية الراجعة (المتطلب 2.4 · F.5)")}</div>
                <div className="text-xs text-slate-500">{L("Controlled governance review for low-confidence intents and centralized HR knowledge base updates", "مراجعة محكومة للاستفسارات منخفضة الثقة وتحديث قاعدة المعرفة المركزية")}</div>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              {unresolved.map((item) => (
                <div key={item.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`chip ${
                        item.reason === "Knowledge Gap" ? "bg-amber-100 text-amber-800" :
                        item.reason === "RBAC Refusal" ? "bg-rose-100 text-rose-800" :
                        item.reason === "EBS API Timeout" ? "bg-purple-100 text-purple-800" :
                        "bg-blue-100 text-blue-800"
                      }`}>
                        {item.reason}
                      </span>
                      <span className="mono text-[11px] text-slate-400">Conf: {item.confidence.toFixed(2)}</span>
                    </div>
                    <div className="font-bold text-slate-800 text-sm">"{item.text}"</div>
                    <div className="text-[10px] text-slate-400">{new Date(item.ts).toLocaleString()}</div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {item.status === "NEW" ? (
                      <>
                        <button
                          onClick={() => setUnresolvedStatus(item.id, "PATCHED")}
                          className="btn-ghost text-xs !py-1 text-brand-700 bg-brand-50 border border-brand-200"
                        >
                          {L("Patch Knowledge Base", "تحديث وتغذية القاعدة")}
                        </button>
                        <button
                          onClick={() => setUnresolvedStatus(item.id, "PROMOTED_TO_UAT")}
                          className="btn-primary text-xs !py-1"
                        >
                          {L("Promote Intent to UAT", "ترقية النموذج لـ UAT")}
                        </button>
                      </>
                    ) : (
                      <span className="chip bg-emerald-100 text-emerald-800 font-semibold">
                        {item.status}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 4: Senior Management / Executive View */}
      {selectedRoleView === "executive" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="panel p-5">
              <div className="kpi-label">{L("Active Workforce Scale (Sec 2.0)", "حجم القوى العاملة (البند 2.0)")}</div>
              <div className="text-[26px] leading-tight font-bold tracking-tight tabular-nums text-navy mt-1">~1,300</div>
              <div className="text-[11px] text-slate-500 mt-1">{L("Oracle EBS HRMS concurrent scope", "نطاق المستخدمين في Oracle EBS")}</div>
            </div>
            <div className="panel p-5">
              <div className="kpi-label">{L("Corporate KPI Alignment (Spec C.3)", "مواءمة مؤشرات الأداء (C.3)")}</div>
              <div className="text-[26px] leading-tight font-bold tracking-tight tabular-nums text-emerald-600 mt-1">94.2%</div>
              <div className="text-[11px] text-emerald-700 mt-1">{L("Department goals linked to corporate KPIs", "أهداف الإدارات مرتبطة بمؤشرات الشركة")}</div>
            </div>
            <div className="panel p-5">
              <div className="kpi-label">{L("Attrition Risk Band (Req 6.1)", "مؤشر مخاطر التسرب (6.1)")}</div>
              <div className="text-[26px] leading-tight font-bold tracking-tight tabular-nums text-amber-600 mt-1">{L("Low", "منخفض")}</div>
              <div className="text-[11px] text-slate-500 mt-1">{L("Predictive advisory indicator only", "مؤشر استشاري لدعم القرار فقط")}</div>
            </div>
            <div className="panel p-5">
              <div className="kpi-label">{L("Employee Engagement (Spec G.2)", "مؤشر تفاعل الموظفين (G.2)")}</div>
              <div className="text-[26px] leading-tight font-bold tracking-tight tabular-nums text-navy mt-1">82 / 100</div>
              <div className="text-[11px] text-emerald-700 mt-1">{L("Sentiment & self-service adoption", "تحليل المشاعر وتبني الخدمة الذاتية")}</div>
            </div>
          </div>

          <ExecutiveCharts L={L} />

          <div className="panel p-5">
            <div className="section-title mb-2">{L("Strategic Workforce Planning & Lean Optimization (Spec G.1–G.4)", "التخطيط الاستراتيجي للقوى العاملة والتحسين الرشيق (G.1–G.4)")}</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs mt-3">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="font-bold text-slate-700">{L("Goal Alignment & Rewards (Spec C.3, C.5)", "مواءمة الأهداف والمكافآت (C.3, C.5)")}</div>
                <div className="text-xs text-slate-500 mt-1">{L("Department KPIs aligned with corporate goals; performance-linked reward recommendations enabled", "ربط مؤشرات الإدارات بأهداف الشركة وتوصيات المكافآت المرتبطة بالأداء")}</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="font-bold text-slate-700">{L("Lean Workforce Analytics (Spec G.3)", "تحليلات القوى العاملة الرشيقة (G.3)")}</div>
                <div className="text-xs text-slate-500 mt-1">{L("Identifies manual HR bottlenecks & optimizes turnaround without core EBS changes", "رصد الاختناقات اليدوية وتحسين زمن الإنجاز دون تعديل نواة Oracle EBS")}</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="font-bold text-slate-700">{L("ICV & Omanisation Mandate (Sec 20, 23)", "نسبة التعمين والمحتوى المحلي (20، 23)")}</div>
                <div className="text-xs text-slate-500 mt-1">{L("Min 30% Omani project staffing & 60% company Omanisation tracked per tender terms", "30% حد أدنى للتعمين بالمشروع و60% بالشركة وفق شروط المناقصة")}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Governance & Controls Modal */}
      {showGovModal && (
        <div className="modal-backdrop">
          <div className="modal p-6 w-full max-w-2xl space-y-4">
            <div className="flex justify-between items-center font-bold text-base text-navy pb-2 border-b">
              <span>{L("AI Governance & Data Controls (NEDC/2026/146)", "ضوابط حوكمة الذكاء الاصطناعي والبيانات (NEDC/2026/146)")}</span>
              <button onClick={() => setShowGovModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <div className="space-y-2 text-xs max-h-96 overflow-y-auto scroll-thin">
              {[
                "1. Req 6.3: All analytics generated strictly from governed Oracle EBS data sources",
                "2. Req 7.3: RBAC & ABAC least-privilege aligned with Oracle EBS responsibilities",
                "3. Req 7.4: Segregation of duties — AI advises, Oracle AME & humans approve",
                "4. Req 2.4: Continuous learning / feedback under controlled HR governance",
                "5. Req 9.1 / Spec H.2: In-country hosting & data residency within the Sultanate of Oman",
                "6. Spec A.10 / H.1: Full compliance with Oman Personal Data Protection Law (PDPL)",
                "7. Spec H.3: AI-driven privacy monitoring controls & PII masking",
                "8. Spec L: Comprehensive audit trails with no tampering & 24-hour incident reporting",
              ].map((step, idx) => (
                <div key={idx} className="p-2 bg-slate-50 rounded border border-slate-200 font-medium text-slate-800">
                  {step}
                </div>
              ))}
            </div>
            <div className="flex justify-end pt-2">
              <button onClick={() => setShowGovModal(false)} className="btn-primary text-xs">
                {L("Close", "إغلاق")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
