"use client";
import React, { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer, ScatterChart, Scatter, ZAxis, BarChart, Bar, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ReferenceArea,
} from "recharts";
import {
  Workflow, Play, CheckCircle2, Award, Clock, Timer, TrendingDown, Users, Zap,
  ShieldCheck, Sparkles, Layers, Send, FileCode2, FileSpreadsheet, RotateCcw,
  ChevronDown, ChevronRight, AlertTriangle, UserCheck, MessageSquarePlus, Server, Lock,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { CHART, SERIES, axisProps, ChartTooltip, Legend, ChartHeader, ClientOnly, CountUp, RadialGauge } from "@/components/charts/Charts";
import {
  LIFECYCLE_STAGES,
  type LifecycleExecutionResult,
  type LifecycleStage,
} from "@/lib/lifecycle-data";

const METRICS: Record<number, { shortEn: string; shortAr: string; annualTx: number; minsManual: number; minsAuto: number }> = {
  1: { shortEn: "Recruit", shortAr: "التوظيف", annualTx: 5200, minsManual: 35, minsAuto: 6 },
  2: { shortEn: "Onboard", shortAr: "التهيئة", annualTx: 640, minsManual: 240, minsAuto: 40 },
  3: { shortEn: "Admin", shortAr: "الشؤون", annualTx: 9800, minsManual: 45, minsAuto: 3 },
  4: { shortEn: "Leave", shortAr: "الإجازات", annualTx: 14200, minsManual: 25, minsAuto: 2 },
  5: { shortEn: "Payroll", shortAr: "الرواتب", annualTx: 18500, minsManual: 15, minsAuto: 1.5 },
  6: { shortEn: "Benefits", shortAr: "المزايا", annualTx: 3400, minsManual: 50, minsAuto: 9 },
  7: { shortEn: "Learning", shortAr: "التعلم", annualTx: 2900, minsManual: 30, minsAuto: 4 },
  8: { shortEn: "Perform.", shortAr: "الأداء", annualTx: 2100, minsManual: 60, minsAuto: 18 },
  9: { shortEn: "Career", shortAr: "التنقل", annualTx: 420, minsManual: 120, minsAuto: 25 },
  10: { shortEn: "Exit", shortAr: "نهاية الخدمة", annualTx: 310, minsManual: 300, minsAuto: 60 },
};

const HUMAN_ACTORS = ["Employee", "Line Manager", "HR Manager", "HR Admin", "Oracle AME"];
const FTE_HOURS = 1800;
const AUDIT_STORAGE_KEY = "nedc.lifecycle.audit.v1";
const OPS_STORAGE_KEY = "nedc.lifecycle.ops.v1";

interface AuditRecord {
  txId: string;
  stageId: number;
  stageNameEn: string;
  stageNameAr: string;
  employeeId: string;
  timestamp: string;
  actorRole: string;
  rbacScope: string;
  pdplStatus: string;
  oracleSyncStatus: string;
  coreDbMods: number;
  maskedFields: string[];
  summaryEn: string;
  summaryAr: string;
}

interface OpsCounters {
  enrolledCourses: number;
  approvedLeaves: number;
  processedClearances: number;
  hoursSavedToday: number;
  txProcessed: number;
}

const DEFAULT_OPS: OpsCounters = {
  enrolledCourses: 0,
  approvedLeaves: 0,
  processedClearances: 0,
  hoursSavedToday: 14.5,
  txProcessed: 12,
};

const hoursOf = (s: LifecycleStage) => {
  const m = METRICS[s.id];
  return {
    manual: Math.round((m.annualTx * m.minsManual) / 60),
    auto: Math.round((m.annualTx * m.minsAuto) / 60),
    saved: Math.round((m.annualTx * (m.minsManual - m.minsAuto)) / 60),
  };
};

function stepMinutes(s: LifecycleStage) {
  const m = METRICS[s.id];
  const manualW = s.steps.map((_, i) => [1.2, 1, 1.4, 0.8][i % 4]);
  const autoW = s.steps.map((st) => (HUMAN_ACTORS.includes(st.actor) ? 4 : 1));
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
  const mw = sum(manualW);
  const aw = sum(autoW);
  return s.steps.map((st, i) => ({
    step: st.id,
    manual: +((m.minsManual * manualW[i]) / mw).toFixed(1),
    auto: +((m.minsAuto * autoW[i]) / aw).toFixed(1),
  }));
}

const ANIM = { animationDuration: 1100, animationEasing: "ease-out" as const };
const fmtMin = (v: number) => (v >= 60 ? `${(v / 60).toFixed(v % 60 === 0 ? 0 : 1)} h` : `${v % 1 === 0 ? v : v.toFixed(1)} min`);

function MatrixTooltip({ active, payload, lang, L }: any) {
  if (!active || !payload || !payload.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-xl bg-white/95 backdrop-blur border border-slate-200 shadow-pop px-3 py-2 text-[11px] min-w-[200px]">
      <div className="font-semibold text-slate-800 mb-1">{lang === "ar" ? d.nameAr : d.nameEn}</div>
      <div className="flex justify-between gap-3 py-0.5"><span className="text-slate-500">{L("Priority score", "درجة الأولوية")}</span><b className="tabular-nums text-slate-800">{d.y}</b></div>
      <div className="flex justify-between gap-3 py-0.5"><span className="text-slate-500">{L("Manual effort today", "الجهد اليدوي الحالي")}</span><b className="tabular-nums text-slate-800">{d.x}%</b></div>
      <div className="flex justify-between gap-3 py-0.5"><span className="text-slate-500">{L("Requests / year", "الطلبات سنوياً")}</span><b className="tabular-nums text-slate-800">{d.z.toLocaleString()}</b></div>
    </div>
  );
}

export default function Lifecycle() {
  const { L, lang, log, jobs, applications, interviews, ledger, enrolled, cases, jump } = useStore();
  const ar = lang === "ar";

  const [selectedStage, setSelectedStage] = useState<LifecycleStage>(LIFECYCLE_STAGES[0]);
  const [selectedScenarioIdx, setSelectedScenarioIdx] = useState<0 | 1>(0);
  const [customPrompt, setCustomPrompt] = useState("");
  const [activeTab, setActiveTab] = useState<"execution" | "payload" | "audit">("execution");

  const [simulating, setSimulating] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState<number | null>(null);
  const [phaseLabel, setPhaseLabel] = useState<string>("");
  const [execResult, setExecResult] = useState<LifecycleExecutionResult | null>(null);
  const [infoRequested, setInfoRequested] = useState(false);
  const [expandedPayloadStep, setExpandedPayloadStep] = useState<number>(1);

  const [auditTrail, setAuditTrail] = useState<AuditRecord[]>([]);
  const [ops, setOps] = useState<OpsCounters>(DEFAULT_OPS);

  useEffect(() => {
    try {
      const savedAudit = localStorage.getItem(AUDIT_STORAGE_KEY);
      if (savedAudit) setAuditTrail(JSON.parse(savedAudit));
      const savedOps = localStorage.getItem(OPS_STORAGE_KEY);
      if (savedOps) setOps(JSON.parse(savedOps));
    } catch {}
  }, []);

  const currentScenario = selectedStage.scenarios[selectedScenarioIdx];

  const selectStage = (s: LifecycleStage) => {
    if (simulating) return;
    setSelectedStage(s);
    setSelectedScenarioIdx(0);
    setCustomPrompt("");
    setExecResult(null);
    setPhaseIdx(null);
    setInfoRequested(false);
    setExpandedPayloadStep(1);
  };

  const appendAudit = (res: LifecycleExecutionResult, stg: LifecycleStage, empId: string) => {
    const entry: AuditRecord = {
      txId: res.auditEntry.txId,
      stageId: stg.id,
      stageNameEn: stg.nameEn,
      stageNameAr: stg.nameAr,
      employeeId: empId,
      timestamp: res.auditEntry.timestamp,
      actorRole: res.auditEntry.actorRole,
      rbacScope: res.auditEntry.rbacScope,
      pdplStatus: res.auditEntry.pdplStatus,
      oracleSyncStatus: res.auditEntry.oracleSyncStatus,
      coreDbMods: res.auditEntry.coreDbMods,
      maskedFields: res.auditEntry.maskedFields,
      summaryEn: res.summary.en,
      summaryAr: res.summary.ar,
    };
    setAuditTrail((prev) => {
      const next = [entry, ...prev].slice(0, 50);
      try { localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const applyOpsDelta = (delta: LifecycleExecutionResult["operationalDelta"]) => {
    setOps((prev) => {
      const next: OpsCounters = {
        enrolledCourses: prev.enrolledCourses + (delta.enrolledCourses || 0),
        approvedLeaves: prev.approvedLeaves + (delta.approvedLeaves || 0),
        processedClearances: prev.processedClearances + (delta.processedClearances || 0),
        hoursSavedToday: +(prev.hoursSavedToday + delta.hoursSavedToday).toFixed(1),
        txProcessed: prev.txProcessed + delta.txProcessed,
      };
      try { localStorage.setItem(OPS_STORAGE_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const runWorkflow = async (action: "run" | "approve" | "escalate" = "run") => {
    if (simulating) return;
    setSimulating(true);
    setInfoRequested(false);
    setActiveTab("execution");
    const promptToSend = customPrompt.trim() || (ar ? currentScenario.promptAr : currentScenario.promptEn);

    const phases = [
      L("QUEUED", "في الانتظار"),
      L("ANALYZING", "جاري التحليل"),
      L("ORACLE ISG SYNC", "مزامنة Oracle ISG"),
      L("FINALIZING", "الاعتماد النهائي"),
    ];
    setPhaseIdx(0);
    setPhaseLabel(phases[0]);

    const apiPromise = fetch("/api/nama-ai/lifecycle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        stageId: selectedStage.id,
        employeeId: currentScenario.employeeId,
        scenarioText: promptToSend,
        language: lang,
        action,
      }),
    }).then((r) => r.json() as Promise<LifecycleExecutionResult>);

    for (let i = 0; i < phases.length; i++) {
      setPhaseIdx(i);
      setPhaseLabel(phases[i]);
      await new Promise((r) => setTimeout(r, action === "run" ? 320 : 180));
    }

    try {
      const data = await apiPromise;
      setExecResult(data);
      appendAudit(data, selectedStage, currentScenario.employeeId);
      if (action === "run" || action === "approve") {
        applyOpsDelta(data.operationalDelta);
      }
      log({
        employeeId: currentScenario.employeeId,
        intent: `LIFECYCLE_${action.toUpperCase()}_${selectedStage.id}`,
        endpoint: `POST /oic/api/v1/${selectedStage.oraclePackage.toLowerCase()}`,
        severity: "INFO",
        category: "LIFECYCLE_AUTOMATION",
        pdpl: "MINIMISED",
        message: data.summary.en,
      });
    } finally {
      setSimulating(false);
      setPhaseIdx(null);
      setPhaseLabel("");
    }
  };

  const resetSessionState = () => {
    setAuditTrail([]);
    setOps(DEFAULT_OPS);
    setExecResult(null);
    setInfoRequested(false);
    try {
      localStorage.removeItem(AUDIT_STORAGE_KEY);
      localStorage.removeItem(OPS_STORAGE_KEY);
    } catch {}
  };

  const exportAudit = (fmt: "json" | "csv") => {
    if (auditTrail.length === 0) return;
    let content = "";
    let mime = "application/json";
    if (fmt === "json") {
      content = JSON.stringify(auditTrail, null, 2);
    } else {
      mime = "text/csv;charset=utf-8";
      const header = "txId,timestamp,stageId,employeeId,actorRole,pdplStatus,oracleSyncStatus,coreDbMods";
      const rows = auditTrail.map(
        (r) => `"${r.txId}","${r.timestamp}",${r.stageId},"${r.employeeId}","${r.actorRole}","${r.pdplStatus}","${r.oracleSyncStatus}",${r.coreDbMods}`
      );
      content = [header, ...rows].join("\n");
    }
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nedc-lifecycle-audit.${fmt}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  /* ---------- Portfolio analytics ---------- */
  const portfolio = useMemo(() => {
    const rows = LIFECYCLE_STAGES.map((s) => ({ s, h: hoursOf(s) }));
    const saved = rows.reduce((a, r) => a + r.h.saved, 0);
    const manual = rows.reduce((a, r) => a + r.h.manual, 0);
    const avgScore = Math.round(LIFECYCLE_STAGES.reduce((a, s) => a + s.score, 0) / LIFECYCLE_STAGES.length);
    const stepsCount = LIFECYCLE_STAGES.reduce((a, s) => a + s.steps.length, 0);
    return { saved, manual, avgScore, stepsCount, fte: saved / FTE_HOURS, reduction: Math.round((saved / manual) * 100) };
  }, []);

  const matrix = LIFECYCLE_STAGES.map((s) => ({
    id: s.id,
    nameEn: s.nameEn,
    nameAr: s.nameAr,
    x: parseInt(s.manualEffort, 10),
    y: s.score,
    z: METRICS[s.id].annualTx,
    r: Math.sqrt(METRICS[s.id].annualTx),
  }));

  const hoursData = LIFECYCLE_STAGES.map((s) => {
    const h = hoursOf(s);
    return { id: s.id, name: ar ? METRICS[s.id].shortAr : METRICS[s.id].shortEn, manual: h.manual, auto: h.auto };
  });

  const sel = METRICS[selectedStage.id];
  const selHours = hoursOf(selectedStage);
  const selCut = Math.round((1 - sel.minsAuto / sel.minsManual) * 100);
  const steps = stepMinutes(selectedStage);
  const timelineRows = [
    { row: `${L("Today", "حالياً")} · ${fmtMin(sel.minsManual)}`, ...Object.fromEntries(steps.map((s) => [`s${s.step}`, s.manual])) },
    { row: `${L("With Nama AI", "مع نماء الذكي")} · ${fmtMin(sel.minsAuto)}`, ...Object.fromEntries(steps.map((s) => [`s${s.step}`, s.auto])) },
  ];

  const kpis = [
    { icon: Clock, label: L("Hours saved / year", "ساعات موفرة سنوياً"), value: portfolio.saved, suffix: "", decimals: 0 },
    { icon: Users, label: L("FTE capacity released", "طاقة موظفين محررة"), value: portfolio.fte, suffix: "", decimals: 1 },
    { icon: TrendingDown, label: L("Manual effort removed", "خفض الجهد اليدوي"), value: portfolio.reduction, suffix: "%", decimals: 0 },
    { icon: Layers, label: L("Automated workflows", "مسارات مؤتمتة"), value: portfolio.stepsCount, suffix: "", decimals: 0 },
  ];

  return (
    <div className="p-3 sm:p-5 space-y-5">
      {/* ---------- Light hero ---------- */}
      <section className="panel relative overflow-hidden p-5 sm:p-7">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(55% 120% at 100% 0%, rgba(227,30,36,.08) 0%, rgba(227,30,36,0) 60%), radial-gradient(35% 90% at 0% 100%, rgba(59,111,216,.05) 0%, rgba(59,111,216,0) 60%)",
          }}
        />
        <img aria-hidden src="/brand/nama-mark.png" alt="" className="pointer-events-none absolute -top-10 -end-10 w-56 opacity-[.05] rtl:-scale-x-100" />

        <div className="relative flex flex-col 2xl:flex-row gap-6 2xl:items-center justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2 eyebrow !text-brand-600">
              <Workflow size={14} /> {L("Lifecycle Automation · Nama AI", "أتمتة دورة حياة الموظف · نماء الذكي")}
            </div>
            <h1 className="mt-2 text-[24px] sm:text-[28px] leading-tight font-bold tracking-tight text-navy">
              {L("Enterprise HR lifecycle, unified on one sovereign backbone", "دورة حياة الموظف الكاملة على منصة سيادية موحدة")}
            </h1>
            <p className="mt-2 text-[13.5px] text-slate-500 max-w-2xl leading-relaxed">
              {L(
                "Execute live workflows across all 10 HR lifecycle stages on top of Oracle EBS HRMS with zero core database modifications and full Oman PDPL governance.",
                "تنفيذ حي لمسارات العمل عبر مراحل الموارد البشرية العشر فوق Oracle EBS HRMS دون تعديل قاعدة البيانات وبامتثال كامل لقانون حماية البيانات العُماني."
              )}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="chip bg-white border border-slate-200 text-slate-700 !px-2.5 !py-1 shadow-xs">
                <ShieldCheck size={13} className="text-brand-500" /> {L("Oman PDPL Verified", "متوافق مع PDPL العُماني")}
              </span>
              <span className="chip bg-white border border-slate-200 text-slate-700 !px-2.5 !py-1 shadow-xs">
                <Award size={13} className="text-brand-500" /> {L("Avg priority score", "متوسط الأولوية")} <b className="text-navy tabular-nums">{portfolio.avgScore}</b>
              </span>
              <span className="chip bg-white border border-slate-200 text-slate-700 !px-2.5 !py-1 shadow-xs">
                <Sparkles size={13} className="text-brand-500" /> {L("1,300 Employees · Oman DC", "1,300 موظف · استضافة عُمانية")}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            {kpis.map((k) => (
              <div key={k.label} className="rounded-2xl bg-white/85 backdrop-blur border border-slate-200/80 shadow-xs px-4 py-3 min-w-[140px]">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                  <k.icon size={13} className="text-brand-500" /> {k.label}
                </div>
                <div className="mt-1 text-[24px] leading-tight font-bold tracking-tight text-navy tabular-nums">
                  <CountUp value={k.value} decimals={k.decimals} suffix={k.suffix} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Portfolio charts ---------- */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="panel p-5 animate-fadeUp">
          <ChartHeader
            title={L("Automation priority matrix", "مصفوفة أولوية الأتمتة")}
            sub={L("Manual effort vs priority score. Bubble size is yearly request volume. Click a bubble to open the module.", "الجهد اليدوي مقابل درجة الأولوية، وحجم الفقاعة هو عدد الطلبات السنوي.")}
          />
          <ClientOnly height={300}>
            <ResponsiveContainer width="100%" height={300}>
              <ScatterChart margin={{ top: 12, right: 16, left: -14, bottom: 8 }}>
                <CartesianGrid stroke={CHART.grid} />
                <ReferenceArea x1={80} x2={95} y1={90} y2={103} fill={CHART.red} fillOpacity={0.05} stroke="none"
                  label={{ value: L("Release-1 sweet spot", "أولوية الإصدار الأول"), position: "insideTopLeft", fill: CHART.redDark, fontSize: 11, fontWeight: 600 }} />
                <XAxis type="number" dataKey="x" name={L("Manual effort", "الجهد اليدوي")} domain={[55, 95]} ticks={[60, 70, 80, 90]} unit="%" {...axisProps}
                  label={{ value: L("Manual effort today", "الجهد اليدوي الحالي"), position: "insideBottom", offset: -4, fill: CHART.axis, fontSize: 11 }} />
                <YAxis type="number" dataKey="y" name={L("Score", "الدرجة")} domain={[75, 103]} ticks={[75, 80, 85, 90, 95, 100]} {...axisProps} />
                <ZAxis type="number" dataKey="r" range={[420, 2000]} />
                <ReferenceLine x={80} stroke={CHART.context} strokeDasharray="4 4" />
                <ReferenceLine y={90} stroke={CHART.context} strokeDasharray="4 4" />
                <Tooltip cursor={{ strokeDasharray: "3 3" }} content={<MatrixTooltip lang={lang} L={L} />} />
                <Scatter data={matrix} onClick={(d: any) => { const s = LIFECYCLE_STAGES.find((x) => x.id === d?.id); if (s) selectStage(s); }} className="cursor-pointer" {...ANIM}>
                  {matrix.map((d) => (
                    <Cell
                      key={d.id}
                      fill={d.id === selectedStage.id ? CHART.red : d.y >= 90 ? CHART.redSoft : CHART.ink}
                      fillOpacity={d.id === selectedStage.id ? 0.92 : 0.7}
                      stroke={d.id === selectedStage.id ? CHART.redDark : "#fff"}
                      strokeWidth={d.id === selectedStage.id ? 2.5 : 1.5}
                    />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </ClientOnly>
          <div className="mt-1">
            <Legend items={[{ label: L("Selected module", "الوحدة المحددة"), color: CHART.red }, { label: L("Score 90+", "أولوية 90+"), color: CHART.redSoft }, { label: L("Other modules", "وحدات أخرى"), color: CHART.ink }]} />
          </div>
        </div>

        <div className="panel p-5 animate-fadeUp">
          <ChartHeader
            title={L("Manual vs automated hours per year", "الساعات اليدوية مقابل المؤتمتة سنوياً")}
            sub={L("Estimated annual HR & employee effort across NEDC (1,300 employees). Click any bar to inspect.", "الجهد السنوي المقدر عبر نماء (1,300 موظف). اضغط على أي شريط للمعاينة.")}
          />
          <ClientOnly height={300}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={hoursData} layout="vertical" margin={{ top: 6, right: 16, left: 6, bottom: 4 }} barGap={3}
                onClick={(e: any) => { const id = e?.activePayload?.[0]?.payload?.id; const s = LIFECYCLE_STAGES.find((x) => x.id === id); if (s) selectStage(s); }}>
                <CartesianGrid stroke={CHART.grid} horizontal={false} />
                <XAxis type="number" {...axisProps} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                <YAxis type="category" dataKey="name" width={76} {...axisProps} tick={{ fill: CHART.ink, fontSize: 11 }} />
                <Tooltip cursor={{ fill: "rgba(0,0,0,0.03)" }} content={<ChartTooltip formatter={(v: number) => `${v.toLocaleString()} h/yr`} />} />
                <Bar dataKey="manual" name={L("Manual today", "يدوي حالياً")} fill={CHART.context} radius={[0, 4, 4, 0]} barSize={9} className="cursor-pointer" {...ANIM} />
                <Bar dataKey="auto" name={L("With Nama AI", "مع نماء الذكي")} radius={[0, 4, 4, 0]} barSize={9} className="cursor-pointer" {...ANIM}>
                  {hoursData.map((d) => <Cell key={d.id} fill={d.id === selectedStage.id ? CHART.redDark : CHART.red} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ClientOnly>
          <div className="mt-1"><Legend items={[{ label: L("Manual today", "يدوي حالياً"), color: CHART.context }, { label: L("With Nama AI", "مع نماء الذكي"), color: CHART.red }]} /></div>
        </div>
      </div>

      {/* ---------- 10 stage cards ---------- */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {LIFECYCLE_STAGES.map((stg) => {
          const isSelected = selectedStage.id === stg.id;
          return (
            <button
              key={stg.id}
              onClick={() => selectStage(stg)}
              className={`p-3 rounded-2xl border text-start transition flex flex-col gap-2 ${
                isSelected
                  ? "bg-brand-50 border-brand-400 ring-1 ring-brand-400 shadow-xs"
                  : "bg-white border-slate-200 hover:border-slate-300 hover:shadow-xs"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`w-2.5 h-2.5 rounded-full ${isSelected ? "bg-brand-500" : "bg-slate-300"}`} />
                <span className="text-[11px] text-slate-500">
                  {L("Priority", "الأولوية")} <b className={`tabular-nums ${isSelected ? "text-brand-700" : "text-navy"}`}>{stg.score}</b>
                </span>
              </div>
              <div className="text-[12.5px] font-semibold text-slate-800 leading-snug line-clamp-2">
                {ar ? stg.nameAr : stg.nameEn}
              </div>
              <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full rounded-full transition-all" style={{ width: `${stg.score}%`, background: isSelected ? CHART.red : CHART.context }} />
              </div>
              <div className="text-[10.5px] text-slate-500 flex items-center justify-between">
                <span>{L(`${stg.volume} volume`, stg.volume === "High" ? "حجم مرتفع" : stg.volume === "Medium" ? "حجم متوسط" : "حجم منخفض")}</span>
                <span className="tabular-nums">{stg.manualEffort} {L("manual", "يدوي")}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* ---------- Live Interactive Execution Console + Sidebar ---------- */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 items-start">
        {/* Left 2 cols: Execution Console */}
        <div className="xl:col-span-2 panel p-5 space-y-5">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-base text-navy">{ar ? selectedStage.nameAr : selectedStage.nameEn}</span>
                <span className="chip bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10.5px]">{selectedStage.ebsApiReadiness}</span>
                <span className="chip bg-slate-100 text-slate-700 border border-slate-200 text-[10.5px] mono">{selectedStage.oraclePackage}</span>
              </div>
              <div className="text-xs text-slate-500 mt-1">{ar ? selectedStage.descAr : selectedStage.descEn}</div>
            </div>
          </div>

          {/* Scenario Selector & Custom Prompt Bar */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="eyebrow">{L("Select Employee Scenario or Type Custom Request", "اختر سيناريو موظف أو اكتب طلباً مخصصاً")}</span>
              <span className="text-[11px] text-slate-500 tabular-nums">
                {currentScenario.employeeNameEn} · {currentScenario.grade} · <b className="text-navy">{currentScenario.salaryOmr}</b>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {selectedStage.scenarios.map((sc, idx) => {
                const active = selectedScenarioIdx === idx;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => {
                      setSelectedScenarioIdx(idx as 0 | 1);
                      setCustomPrompt("");
                      setExecResult(null);
                      setInfoRequested(false);
                    }}
                    className={`p-3 rounded-xl border text-start transition ${
                      active ? "bg-white border-brand-400 ring-1 ring-brand-400 shadow-xs" : "bg-white/70 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-bold text-navy truncate">{ar ? sc.employeeNameAr : sc.employeeNameEn}</span>
                      <span className="text-[10px] mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">{sc.employeeId}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 line-clamp-2">{ar ? sc.promptAr : sc.promptEn}</div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") runWorkflow("run"); }}
                aria-label={L("Custom lifecycle prompt", "طلب دورة حياة مخصص")}
                placeholder={ar ? currentScenario.promptAr : currentScenario.promptEn}
                className="flex-1 bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
              />
              <button
                type="button"
                onClick={() => runWorkflow("run")}
                disabled={simulating}
                className="btn-primary text-xs shrink-0 justify-center disabled:opacity-60"
              >
                {simulating ? <Zap size={14} className="animate-spin" /> : <Play size={14} />}
                {simulating
                  ? `${phaseLabel || L("Running...", "جاري التنفيذ...")}`
                  : L("Run Workflow with Nama AI", "تشغيل المسار عبر نماء الذكي")}
              </button>
            </div>
          </div>

          {/* 3 Interactive Tabs */}
          <div role="tablist" aria-label={L("Lifecycle workspace tabs", "تبويبات وحدة دورة الحياة")} className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-2.5">
            {[
              { id: "execution" as const, icon: Workflow, en: "Live Execution & Approvals", ar: "التنفيذ الحي والموافقات" },
              { id: "payload" as const, icon: FileCode2, en: "Oracle EBS ISG Payload Inspector", ar: "فاحص حزم Oracle EBS ISG" },
              { id: "audit" as const, icon: ShieldCheck, en: `PDPL & Governance Audit Trail (${auditTrail.length})`, ar: `سجل التدقيق والحوكمة (${auditTrail.length})` },
            ].map((t) => {
              const on = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={on}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                    on ? "bg-navy text-white shadow-xs" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  <t.icon size={13} /> {ar ? t.ar : t.en}
                </button>
              );
            })}
          </div>

          {/* TAB 1: Live Execution & Approvals */}
          {activeTab === "execution" && (
            <div className="space-y-4">
              {simulating && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 space-y-2.5 animate-pulse">
                  <div className="flex items-center justify-between text-xs font-bold text-amber-900">
                    <span>{L("Nama AI Sovereign Core executing workflow...", "نماء الذكي ينفذ المسار حالياً...")}</span>
                    <span className="mono">{phaseLabel}</span>
                  </div>
                  <div className="h-2 rounded-full bg-amber-100 overflow-hidden">
                    <div
                      className="h-full bg-amber-500 transition-all duration-300"
                      style={{ width: `${((phaseIdx ?? 0) + 1) * 25}%` }}
                    />
                  </div>
                </div>
              )}

              {execResult && !simulating && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-emerald-800 flex items-center gap-1.5">
                      <Sparkles size={13} /> {execResult.engine}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      <span className="chip bg-white border border-emerald-200 text-emerald-800">{execResult.region}</span>
                      <span className="chip bg-white border border-emerald-200 text-emerald-800">{execResult.compliance}</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-800 leading-relaxed font-medium">
                    {ar ? execResult.summary.ar : execResult.summary.en}
                  </p>
                </div>
              )}

              {/* 4 Animated Steps */}
              <div className="space-y-2">
                {(execResult ? execResult.steps : selectedStage.steps).map((st, idx) => {
                  const isRunning = simulating && phaseIdx === idx;
                  const isPassed =
                    (simulating && phaseIdx !== null && phaseIdx > idx) ||
                    (!simulating && execResult !== null);
                  const stepStatus = execResult
                    ? execResult.steps[idx].status
                    : isRunning
                    ? "ANALYZING..."
                    : isPassed
                    ? "COMPLETED"
                    : "READY";

                  const title = "title" in st ? (ar ? st.titleAr : st.title) : ar ? st.titleAr : st.titleEn;
                  const reasoning = "aiReasoning" in st ? (ar ? st.aiReasoningAr : st.aiReasoning) : ar ? st.aiReasoningAr : st.aiReasoningEn;
                  const policy = "policyRef" in st ? (ar ? st.policyRefAr : st.policyRef) : ar ? st.policyRefAr : st.policyRefEn;
                  const sm = steps[idx];

                  return (
                    <div
                      key={st.id}
                      className={`p-3.5 rounded-xl border transition-all space-y-2 ${
                        isRunning
                          ? "bg-amber-50 border-amber-400 shadow-xs"
                          : stepStatus === "AWAITING_APPROVAL"
                          ? "bg-amber-50/60 border-amber-300"
                          : stepStatus === "ESCALATED"
                          ? "bg-rose-50/60 border-rose-300"
                          : isPassed
                          ? "bg-emerald-50/60 border-emerald-300"
                          : "bg-slate-50 border-slate-200"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-7 h-7 shrink-0 rounded-lg text-xs font-bold flex items-center justify-center text-white ${isRunning ? "animate-pulse" : ""}`}
                            style={{ background: isRunning ? "#F59E0B" : isPassed ? CHART.good : SERIES[idx % SERIES.length] }}
                          >
                            {isPassed ? <CheckCircle2 size={15} /> : st.id}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-800">{title}</div>
                            <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-2">
                              <span>{st.actor}</span>
                              <span>·</span>
                              <span className="mono text-[10.5px] text-slate-600">{st.oracleApi}</span>
                              <span>·</span>
                              <span className="text-brand-700 font-medium">{policy}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5 shrink-0">
                          <div className="hidden sm:flex items-center gap-1.5 text-[11px] tabular-nums">
                            <span className="text-slate-400 line-through">{fmtMin(sm.manual)}</span>
                            <span className="text-slate-300">→</span>
                            <span className="font-semibold text-emerald-700">{fmtMin(sm.auto)}</span>
                          </div>
                          <span className={`text-[10px] mono px-2 py-0.5 rounded font-semibold ${
                            isRunning
                              ? "bg-amber-200 text-amber-900"
                              : stepStatus === "AWAITING_APPROVAL"
                              ? "bg-amber-200 text-amber-900"
                              : stepStatus === "ESCALATED"
                              ? "bg-rose-200 text-rose-900"
                              : isPassed
                              ? "bg-emerald-200 text-emerald-900"
                              : "bg-slate-200 text-slate-600"
                          }`}>
                            {stepStatus}
                          </span>
                        </div>
                      </div>
                      {execResult && (
                        <div className="text-[11.5px] text-slate-700 bg-white/80 rounded-lg px-3 py-2 border border-slate-200/70">
                          {reasoning}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Human-in-the-Loop Action Card */}
              {execResult?.requiresApproval && !simulating && (
                <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-950">
                      <AlertTriangle size={15} className="text-amber-600" />
                      {L("Human-in-the-Loop AME Approval Required", "مطلوب اعتماد بشري عبر Oracle AME")}
                    </div>
                    <span className="text-[11px] text-amber-800 font-medium">
                      {execResult.approvalChain.join(" → ")}
                    </span>
                  </div>
                  {execResult.escalationReason && (
                    <p className="text-xs text-amber-900">
                      {ar ? execResult.escalationReason.ar : execResult.escalationReason.en}
                    </p>
                  )}
                  {infoRequested && (
                    <div className="text-xs bg-white border border-amber-200 rounded-lg px-3 py-2 text-amber-900">
                      {L("Clarification request sent to employee via NEDC ESS Portal.", "تم إرسال طلب توضيح للموظف عبر بوابة الخدمة الذاتية.")}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => runWorkflow("approve")}
                      className="btn-primary !py-1.5 text-xs"
                    >
                      <UserCheck size={13} /> {L("Approve as Line Manager", "اعتماد كمدير مباشر")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setInfoRequested(true)}
                      className="btn-ghost !py-1.5 text-xs bg-white border border-slate-200"
                    >
                      <MessageSquarePlus size={13} /> {L("Request Info", "طلب معلومات إضافية")}
                    </button>
                    <button
                      type="button"
                      onClick={() => runWorkflow("escalate")}
                      className="btn-ghost !py-1.5 text-xs bg-white border border-rose-200 text-rose-700 hover:bg-rose-50"
                    >
                      <Send size={13} /> {L("Escalate to HR Specialist", "تصعيد لأخصائي الموارد البشرية")}
                    </button>
                  </div>
                </div>
              )}

              {/* Step timeline chart */}
              <div className="pt-2">
                <div className="flex items-center justify-between gap-3 mb-1">
                  <div className="eyebrow">{L("Time per request, step by step", "الوقت لكل طلب حسب الخطوة")}</div>
                  <span className="chip bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold tabular-nums">
                    <TrendingDown size={12} /> {selCut}% {L("faster", "أسرع")}
                  </span>
                </div>
                <ClientOnly height={120}>
                  <ResponsiveContainer width="100%" height={120}>
                    <BarChart key={selectedStage.id} data={timelineRows} layout="vertical" margin={{ top: 4, right: 12, left: 8, bottom: 0 }} barCategoryGap="28%">
                      <XAxis type="number" {...axisProps} tickFormatter={(v) => `${v}m`} domain={[0, "dataMax"]} />
                      <YAxis type="category" dataKey="row" width={135} {...axisProps} tick={{ fill: CHART.ink, fontSize: 11, fontWeight: 600 }} />
                      <Tooltip cursor={{ fill: "rgba(0,0,0,0.03)" }} content={<ChartTooltip formatter={(v: number) => fmtMin(v)} />} />
                      {steps.map((s, i) => (
                        <Bar key={s.step} dataKey={`s${s.step}`} stackId="t" name={`${L("Step", "الخطوة")} ${s.step}`} fill={SERIES[i % SERIES.length]}
                          stroke="#fff" strokeWidth={1.5} radius={i === steps.length - 1 ? [0, 4, 4, 0] : 0} {...ANIM} />
                      ))}
                    </BarChart>
                  </ResponsiveContainer>
                </ClientOnly>
              </div>
            </div>
          )}

          {/* TAB 2: Oracle EBS ISG Payload Inspector */}
          {activeTab === "payload" && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="chip bg-emerald-100 text-emerald-800 font-semibold">{L("Zero Core EBS Modifications", "صفر تعديلات على نواة Oracle")}</span>
                  <span className="chip bg-white border border-slate-200 text-slate-700 tabular-nums">{L("Latency ~138ms", "الاستجابة ~138ms")}</span>
                  <span className="chip bg-white border border-slate-200 text-slate-700">{L("RBAC Scope: Verified", "صلاحية RBAC: متحقق")}</span>
                </div>
                <span className="mono text-[11px] text-slate-500">OIC / REST ISG Gateway</span>
              </div>

              {selectedStage.steps.map((st) => {
                const open = expandedPayloadStep === st.id;
                return (
                  <div key={st.id} className="rounded-xl border border-slate-200 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setExpandedPayloadStep(open ? 0 : st.id)}
                      className="w-full px-4 py-3 bg-white hover:bg-slate-50 flex items-center justify-between gap-3 text-start"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-navy">{ar ? st.titleAr : st.titleEn}</div>
                        <div className="text-[11px] mono text-slate-500">{st.oracleApi}</div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {st.piiMaskedFields.length > 0 && (
                          <span className="chip bg-amber-50 text-amber-800 border border-amber-200 text-[10px]">
                            PDPL Masked: {st.piiMaskedFields.length}
                          </span>
                        )}
                        {open ? <ChevronDown size={15} className="text-slate-400" /> : <ChevronRight size={15} className="text-slate-400 rtl:rotate-180" />}
                      </div>
                    </button>
                    {open && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4 bg-slate-950 text-slate-100 text-[11px] mono">
                        <div>
                          <div className="text-emerald-400 font-semibold mb-1.5">REQUEST PAYLOAD (ISG REST)</div>
                          <pre className="overflow-x-auto leading-relaxed">{JSON.stringify(st.requestPayload, null, 2)}</pre>
                        </div>
                        <div>
                          <div className="text-sky-400 font-semibold mb-1.5">RESPONSE PAYLOAD (200 OK)</div>
                          <pre className="overflow-x-auto leading-relaxed">{JSON.stringify(st.responsePayload, null, 2)}</pre>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 3: PDPL & Governance Audit Trail */}
          {activeTab === "audit" && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs text-slate-500">
                  {L("Immutable session governance log with Oman PDPL PII masking.", "سجل حوكمة غير قابل للتعديل مع إخفاء البيانات وفق قانون PDPL العُماني.")}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => exportAudit("json")} disabled={auditTrail.length === 0} className="btn-ghost !py-1.5 text-xs border border-slate-200 disabled:opacity-40">
                    <FileCode2 size={13} /> JSON
                  </button>
                  <button type="button" onClick={() => exportAudit("csv")} disabled={auditTrail.length === 0} className="btn-ghost !py-1.5 text-xs border border-slate-200 disabled:opacity-40">
                    <FileSpreadsheet size={13} /> CSV
                  </button>
                  <button type="button" onClick={resetSessionState} className="btn-ghost !py-1.5 text-xs border border-rose-200 text-rose-700 hover:bg-rose-50">
                    <RotateCcw size={13} /> {L("Reset Session State", "إعادة تعيين الجلسة")}
                  </button>
                </div>
              </div>

              {auditTrail.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500">
                  {L("Run any lifecycle workflow to record an immutable PDPL & Oracle ISG audit entry.", "شغّل أي مسار عمل لتسجيل قيد تدقيق فوري وفق PDPL.")}
                </div>
              ) : (
                <div className="space-y-2 max-h-[380px] overflow-y-auto scroll-thin pe-1">
                  {auditTrail.map((a) => (
                    <div key={a.txId} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1.5 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="mono font-bold text-navy">{a.txId}</span>
                        <div className="flex flex-wrap gap-1.5">
                          <span className="chip bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px]">{a.oracleSyncStatus}</span>
                          <span className="chip bg-brand-50 text-brand-700 border border-brand-200 text-[10px]">{a.pdplStatus}</span>
                        </div>
                      </div>
                      <div className="text-slate-700 font-medium">{ar ? a.summaryAr : a.summaryEn}</div>
                      <div className="text-[11px] text-slate-500 flex flex-wrap gap-3">
                        <span>{a.employeeId}</span>
                        <span>·</span>
                        <span>{a.actorRole}</span>
                        <span>·</span>
                        <span>{L("Masked", "محجوب")}: {a.maskedFields.length > 0 ? a.maskedFields.join(", ") : "none"}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Sidebar: Scoring, Sovereign Telemetry, Live Operational State */}
        <div className="panel p-5 space-y-4">
          <div className="section-title pb-2 border-b border-slate-200">{L("Release-1 automation scoring", "تقييم أولوية الأتمتة للإصدار الأول")}</div>

          <div className="flex items-center gap-4">
            <ClientOnly height={128}>
              <RadialGauge key={selectedStage.id} value={selectedStage.score} size={128} stroke={11} suffix="" sub={L("of 100", "من 100")} />
            </ClientOnly>
            <div className="space-y-1">
              <div className="text-xs text-slate-500">{L("Priority score", "درجة الأولوية")}</div>
              <div className="text-[13px] font-semibold text-navy leading-snug">
                {selectedStage.score >= 90 ? L("Top priority for Release 1", "أولوية قصوى للإصدار الأول") : L("Planned for Release 1", "مخطط للإصدار الأول")}
              </div>
              <div className="text-[11px] text-slate-500 tabular-nums">
                {L("Rank", "الترتيب")} <b className="text-navy">#{[...LIFECYCLE_STAGES].sort((a, b) => b.score - a.score).findIndex((s) => s.id === selectedStage.id) + 1}</b>
              </div>
            </div>
          </div>

          {/* Sovereign Telemetry Strip */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2 text-[11px]">
            <div className="font-bold text-navy flex items-center gap-1.5">
              <Server size={13} className="text-brand-500" /> {L("Sovereign Telemetry", "القياس السيادي المباشر")}
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-slate-600">
              <div className="bg-white rounded-lg px-2.5 py-1.5 border border-slate-200/70">
                <div className="text-[10px] text-slate-400">{L("Engine", "المحرك")}</div>
                <div className="font-semibold text-navy">Nama AI</div>
              </div>
              <div className="bg-white rounded-lg px-2.5 py-1.5 border border-slate-200/70">
                <div className="text-[10px] text-slate-400">{L("Hosting", "الاستضافة")}</div>
                <div className="font-semibold text-navy">{L("Oman In-Country", "داخل عُمان")}</div>
              </div>
              <div className="bg-white rounded-lg px-2.5 py-1.5 border border-slate-200/70">
                <div className="text-[10px] text-slate-400">{L("PDPL Shield", "درع PDPL")}</div>
                <div className="font-semibold text-emerald-700 flex items-center gap-1"><Lock size={10} /> {L("Active", "نشط")}</div>
              </div>
              <div className="bg-white rounded-lg px-2.5 py-1.5 border border-slate-200/70">
                <div className="text-[10px] text-slate-400">{L("Workforce", "القوى العاملة")}</div>
                <div className="font-semibold text-navy tabular-nums">1,300</div>
              </div>
            </div>
          </div>

          {/* Dynamic Live Operational State */}
          <div className="rounded-xl border border-brand-200 bg-brand-50/40 p-3.5 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-navy">{L("Live Operational State", "الحالة التشغيلية المباشرة")}</span>
              <span className="chip bg-white border border-brand-200 text-brand-700 text-[10px] tabular-nums">{ops.txProcessed} tx</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="bg-white rounded-lg p-2 border border-slate-200/80">
                <div className="text-slate-500">{L("Enrolled Courses", "دورات مسجلة")}</div>
                <div className="font-bold text-navy text-sm tabular-nums">{enrolled.length + ops.enrolledCourses}</div>
              </div>
              <div className="bg-white rounded-lg p-2 border border-slate-200/80">
                <div className="text-slate-500">{L("Approved Leaves", "إجازات معتمدة")}</div>
                <div className="font-bold text-navy text-sm tabular-nums">{ledger.filter((l) => l.type === "LEAVE").length + ops.approvedLeaves}</div>
              </div>
              <div className="bg-white rounded-lg p-2 border border-slate-200/80">
                <div className="text-slate-500">{L("Clearances", "إخلاءات طرف")}</div>
                <div className="font-bold text-navy text-sm tabular-nums">{cases.length + ops.processedClearances}</div>
              </div>
              <div className="bg-white rounded-lg p-2 border border-slate-200/80">
                <div className="text-slate-500">{L("Hours Saved Today", "ساعات موفرة اليوم")}</div>
                <div className="font-bold text-emerald-700 text-sm tabular-nums">{ops.hoursSavedToday} h</div>
              </div>
            </div>
            {(() => {
              const targetMap: Record<number, { target: any; labelEn: string; labelAr: string }> = {
                1: { target: "talent", labelEn: "Open Talent & Hiring", labelAr: "فتح التوظيف" },
                2: { target: "talent", labelEn: "Open Onboarding Pipeline", labelAr: "فتح مسار التهيئة" },
                3: { target: "ess", labelEn: "Open Self-Service", labelAr: "فتح الخدمة الذاتية" },
                4: { target: "ess", labelEn: "Open Leave & Attendance", labelAr: "فتح الإجازات" },
                5: { target: "ess", labelEn: "Open Payroll Assistant", labelAr: "فتح الرواتب" },
                6: { target: "ess", labelEn: "Open Benefits", labelAr: "فتح المزايا" },
                7: { target: "learning", labelEn: "Open LMS Platform", labelAr: "فتح منصة التعلم" },
                8: { target: "analytics", labelEn: "Open Performance Analytics", labelAr: "فتح تحليلات الأداء" },
                9: { target: "talent", labelEn: "Open Career Mobility", labelAr: "فتح الترقيات" },
                10: { target: "ess", labelEn: "Open HR Case Handover", labelAr: "فتح مكتب الموارد" },
              };
              const info = targetMap[selectedStage.id];
              return (
                <button type="button" onClick={() => jump(info.target)} className="btn-primary !py-1.5 w-full justify-center text-xs">
                  {L(info.labelEn, info.labelAr)}
                </button>
              );
            })()}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-brand-50 border border-brand-100 p-3">
              <div className="text-[11px] text-brand-800 flex items-center gap-1"><Clock size={12} /> {L("Hours saved / year", "ساعات موفرة سنوياً")}</div>
              <div className="text-[22px] font-bold tracking-tight text-brand-700 leading-tight mt-0.5 tabular-nums"><CountUp key={selectedStage.id} value={selHours.saved} /></div>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
              <div className="text-[11px] text-slate-500 flex items-center gap-1"><Zap size={12} /> {L("Requests / year", "الطلبات سنوياً")}</div>
              <div className="text-[22px] font-bold tracking-tight text-navy leading-tight mt-0.5 tabular-nums"><CountUp key={selectedStage.id} value={sel.annualTx} /></div>
            </div>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-600 leading-relaxed flex gap-2">
            <ShieldCheck size={15} className="text-brand-500 shrink-0 mt-0.5" />
            <span>
              {L(
                `${jobs.length} active roles · ${applications.length} candidates · ${interviews.length} interviews synced via Oracle ISG with zero core DB edits.`,
                `${jobs.length} وظائف نشطة · ${applications.length} مرشحاً · ${interviews.length} مقابلات متزامنة عبر Oracle ISG دون تعديل قاعدة البيانات.`
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
