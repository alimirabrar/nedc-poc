"use client";
import React, { useMemo, useState } from "react";
import {
  ResponsiveContainer, ScatterChart, Scatter, ZAxis, BarChart, Bar, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ReferenceArea, LabelList,
} from "recharts";
import { Workflow, Play, CheckCircle2, Award, Clock, Timer, TrendingDown, Users, Zap, ShieldCheck, Sparkles, Layers } from "lucide-react";
import { useStore } from "@/lib/store";
import { CHART, SERIES, axisProps, ChartTooltip, Legend, ChartHeader, ClientOnly, CountUp, RadialGauge } from "@/components/charts/Charts";

interface Stage {
  id: number;
  nameEn: string;
  nameAr: string;
  descEn: string;
  descAr: string;
  score: number; // Release-1 Prioritization Score
  volume: "High" | "Medium" | "Low";
  manualEffort: "85%" | "70%" | "60%" | "75%" | "80%" | "90%";
  ebsApiReadiness: "100% ISG Ready" | "FastFormula Ready" | "AME Workflow Ready";
  steps: { step: number; titleEn: string; titleAr: string; actor: string }[];
}

const STAGES: Stage[] = [
  {
    id: 1,
    nameEn: "1. Recruitment & Applicant Intake",
    nameAr: "١. التوظيف واستقبال الطلبات",
    descEn: "Automated candidate screening, Arabic CV parsing and interview scheduling",
    descAr: "فرز السير الذاتية باللغة العربية وجدولة المقابلات آلياً",
    score: 84,
    volume: "High",
    manualEffort: "85%",
    ebsApiReadiness: "100% ISG Ready",
    steps: [
      { step: 1, titleEn: "Job requisition opened in Oracle iRecruitment", titleAr: "فتح طلب التوظيف في iRecruitment", actor: "HR Manager" },
      { step: 2, titleEn: "Bilingual vacancy broadcast on NEDC Portal", titleAr: "نشر الإعلان ثنائي اللغة في بوابة نماء", actor: "AI Bot" },
      { step: 3, titleEn: "Automated CV parsing & competency scoring", titleAr: "تحليل السير الذاتية وتحديد نسبة التطابق", actor: "NLP Engine" },
      { step: 4, titleEn: "Stage candidate into Oracle HR applicant pool", titleAr: "تسجيل المترشح في سجلات المتقدمين في EBS", actor: "OIC Adapter" },
    ],
  },
  {
    id: 2,
    nameEn: "2. New Hire Onboarding",
    nameAr: "٢. تهيئة الموظفين الجدد",
    descEn: "Digital document collection, IT asset provisioning and mandatory safety briefing",
    descAr: "جمع المستندات الرقمية وصرف الأجهزة والتدريب الإلزامي على السلامة",
    score: 92,
    volume: "High",
    manualEffort: "90%",
    ebsApiReadiness: "100% ISG Ready",
    steps: [
      { step: 1, titleEn: "Generate Oracle FND User & Employee Number", titleAr: "توليد رقم الموظف وحساب FND_USER", actor: "API Gateway" },
      { step: 2, titleEn: "Push bank IBAN & national ID to Oracle HRMS", titleAr: "إرسال الآيبان والرقم المدني إلى HRMS", actor: "ISG REST" },
      { step: 3, titleEn: "Auto-enrol in High-Voltage Substation Safety", titleAr: "التسجيل التلقائي في دورة سلامة المحطات", actor: "Oracle OLM" },
      { step: 4, titleEn: "Dispatch 1st-day briefing checklist via WhatsApp/Portal", titleAr: "إرسال قائمة مهام اليوم الأول للموظف", actor: "AI ESS" },
    ],
  },
  {
    id: 3,
    nameEn: "3. Employee Administration",
    nameAr: "٣. إدارة شؤون الموظفين",
    descEn: "Self-service letters (NOC, salary certificates), ID renewals, and personal data changes",
    descAr: "الشهادات والخطابات الرسمية (عدم ممانعة، راتب) وتحديث البيانات الشخصية",
    score: 96,
    volume: "High",
    manualEffort: "85%",
    ebsApiReadiness: "AME Workflow Ready",
    steps: [
      { step: 1, titleEn: "Employee requests Embassy/Ministry letter in chat", titleAr: "طلب خطاب سفارة أو وزارة عبر المحادثة", actor: "Employee" },
      { step: 2, titleEn: "Verify active assignment & grade in EBS", titleAr: "التحقق من سريان التعيين والدرجة في EBS", actor: "ISG Adapter" },
      { step: 3, titleEn: "Generate watermarked PDF with QR verification code", titleAr: "توليد الشهادة بختم ورمز التحقق الرقمي", actor: "AI Document Gen" },
      { step: 4, titleEn: "Log issuance in Oracle HR administrative records", titleAr: "توثيق الإصدار في سجلات الموظف الإدارية", actor: "SSHR API" },
    ],
  },
  {
    id: 4,
    nameEn: "4. Leave & Attendance Management",
    nameAr: "٤. إدارة الإجازات والدوام",
    descEn: "Multi-turn absence request, accrual calculation, overlap guardrails, AME routing",
    descAr: "تقديم الإجازات واحتساب الأرصدة وفحص التعارض ومسار الموافقات",
    score: 98,
    volume: "High",
    manualEffort: "90%",
    ebsApiReadiness: "100% ISG Ready",
    steps: [
      { step: 1, titleEn: "Multi-turn slot collection (type, dates)", titleAr: "جمع تفاصيل الإجازة عبر الحوار الذكي", actor: "AI Assistant" },
      { step: 2, titleEn: "Oracle Net Accrual Balance calculation", titleAr: "احتساب رصيد الإجازة الصافي من EBS", actor: "PER_ACCRUAL" },
      { step: 3, titleEn: "Check existing absence & OLM training overlap", titleAr: "فحص تعارض الإجازات والدورات المجدولة", actor: "Validation Engine" },
      { step: 4, titleEn: "Explicit employee confirmation click", titleAr: "التأكيد الصريح من الموظف على البطاقة", actor: "Employee" },
      { step: 5, titleEn: "Route to Line Manager via Oracle AME (Zero DB Write)", titleAr: "تحويل الطلب للمدير عبر مسار موافقات AME", actor: "OIC Gateway" },
    ],
  },
  {
    id: 5,
    nameEn: "5. Payroll & Compensation",
    nameAr: "٥. الرواتب والمستحقات",
    descEn: "Payslip archive retrieval, FastFormula deductions, loan deductions, salary advances",
    descAr: "استعراض كشف الراتب واستقطاعات الصناديق والقروض والسلف المالية",
    score: 95,
    volume: "High",
    manualEffort: "70%",
    ebsApiReadiness: "FastFormula Ready",
    steps: [
      { step: 1, titleEn: "Query Oracle Payroll action information table", titleAr: "استعلام جدول PAY_ACTION_INFORMATION", actor: "ISG Service" },
      { step: 2, titleEn: "Retrieve Basic, Field & Housing components", titleAr: "جلب مفردات الراتب الأساسي والبدلات", actor: "OIC Adapter" },
      { step: 3, titleEn: "Display OMR payslip breakdown with SPF/JSF deductions", titleAr: "عرض تفاصيل الراتب والاستقطاعات بالريال", actor: "UI Card" },
      { step: 4, titleEn: "Allow salary advance simulation & request", titleAr: "إتاحة محاكاة وطلب سلفة الراتب", actor: "Finance Adapter" },
    ],
  },
  {
    id: 6,
    nameEn: "6. Benefits & Insurance (OAB)",
    nameAr: "٦. المزايا والتأمين الصحي",
    descEn: "Medical insurance claims, child education allowance, air ticket benefit claims",
    descAr: "مطالبات التأمين الطبي وبدل تعليم الأبناء وتذاكر السفر السنوية",
    score: 88,
    volume: "Medium",
    manualEffort: "75%",
    ebsApiReadiness: "100% ISG Ready",
    steps: [
      { step: 1, titleEn: "Read Oracle Advanced Benefits enrolment records", titleAr: "قراءة اشتراكات الموظف في Oracle OAB", actor: "BEN_PRTT API" },
      { step: 2, titleEn: "Verify family dependents eligibility", titleAr: "التحقق من أهلية المعالين والتابعين", actor: "Rule Engine" },
      { step: 3, titleEn: "Submit reimbursement invoice to Finance", titleAr: "إرسال فاتورة المطالبة إلى قسم المالية", actor: "OIC Finance" },
      { step: 4, titleEn: "Credit payment in subsequent payroll cycle", titleAr: "إدراج المستحق في مسير الرواتب القادم", actor: "Payroll FastFormula" },
    ],
  },
  {
    id: 7,
    nameEn: "7. Learning & Development (OLM)",
    nameAr: "٧. التعلم وتطوير الكفاءات",
    descEn: "Competency gap identification, safety certifications, 1-click OLM course enrolment",
    descAr: "تحديد الفجوات المهارية وشهادات السلامة والتسجيل بضغطة واحدة في OLM",
    score: 90,
    volume: "Medium",
    manualEffort: "60%",
    ebsApiReadiness: "100% ISG Ready",
    steps: [
      { step: 1, titleEn: "AI evaluates engineer grade & mandatory safety certs", titleAr: "تقييم الدرجة الوظيفية ومتطلبات السلامة", actor: "AI Engine" },
      { step: 2, titleEn: "Recommend high-voltage & grid management courses", titleAr: "اقتراح دورات شبكات الجهد العالي والتحكم", actor: "Recommender" },
      { step: 3, titleEn: "Call OTA_DELEGATE_BOOKING_API for direct enrolment", titleAr: "استدعاء واجهة التسجيل المباشر في OLM", actor: "ISG Adapter" },
      { step: 4, titleEn: "Sync calendar event & dispatch QR ticket", titleAr: "مزامنة التقويم وتوليد تذكرة الحضور الرقمية", actor: "AI ESS" },
    ],
  },
  {
    id: 8,
    nameEn: "8. Performance Management",
    nameAr: "٨. إدارة الأداء والتقييم",
    descEn: "Annual KPI goal alignment, mid-year check-ins, continuous feedback sentiment",
    descAr: "مواءمة مؤشرات الأداء السنوية والتقييم النصفي ورصد انطباعات الموظف",
    score: 82,
    volume: "Medium",
    manualEffort: "80%",
    ebsApiReadiness: "AME Workflow Ready",
    steps: [
      { step: 1, titleEn: "Align department utility KPIs with employee goals", titleAr: "ربط أهداف مديرية التوزيع بأهداف المهندس", actor: "Performance API" },
      { step: 2, titleEn: "Periodic conversational milestone check-ins", titleAr: "متابعة الإنجاز عبر حوارات دورية مع المساعد", actor: "AI Bot" },
      { step: 3, titleEn: "Line Manager appraisal rating review in AME", titleAr: "تقييم المدير المباشر عبر مسار AME", actor: "Line Manager" },
      { step: 4, titleEn: "Archive score in Oracle Appraisal tables", titleAr: "أرشفة النتيجة في سجلات تقييم الأداء", actor: "EBS Core" },
    ],
  },
  {
    id: 9,
    nameEn: "9. Career Movement & Promotions",
    nameAr: "٩. التدرج الوظيفي والترقيات",
    descEn: "Internal vacancies, transfer eligibility validation, grade step progression",
    descAr: "شواغر النقل الداخلي وفحص شروط الاستحقاق والترقية للدرجة التالية",
    score: 79,
    volume: "Low",
    manualEffort: "85%",
    ebsApiReadiness: "100% ISG Ready",
    steps: [
      { step: 1, titleEn: "Verify time-in-grade eligibility (min 3 years)", titleAr: "التحقق من إكمال المدة البينية (3 سنوات)", actor: "ISG Check" },
      { step: 2, titleEn: "Submit internal mobility application", titleAr: "تقديم طلب النقل الداخلي لمحطة أخرى", actor: "Employee" },
      { step: 3, titleEn: "Dual-manager approval workflow (Releasing & Receiving)", titleAr: "اعتماد مشترك بين المدير الحالي والمستقبل", actor: "Oracle AME" },
      { step: 4, titleEn: "Update Oracle Assignment & Organization records", titleAr: "تحديث السجل الوظيفي وموقع العمل في EBS", actor: "HR Admin" },
    ],
  },
  {
    id: 10,
    nameEn: "10. Separation, Clearance & Retirement",
    nameAr: "١٠. نهاية الخدمة وإخلاء الطرف",
    descEn: "Automated exit interview, inter-department clearance (Assets/Fleet/Finance), SPF handover",
    descAr: "المقابلة الختامية وإخلاء الطرف الإلكتروني (العهد/المركبات) ونقل المعاش للحماية الاجتماعية",
    score: 87,
    volume: "Low",
    manualEffort: "90%",
    ebsApiReadiness: "FastFormula Ready",
    steps: [
      { step: 1, titleEn: "Resignation notice / retirement forecast initiated", titleAr: "تقديم إشعار التقاعد أو الاستقالة", actor: "Employee" },
      { step: 2, titleEn: "Parallel clearance tasks (IT, Fleet, Tools, Finance)", titleAr: "إخلاء طرف متزامن (الأجهزة، المركبات، المالية)", actor: "Clearance Engine" },
      { step: 3, titleEn: "Final settlement calculation (unused leave encashment)", titleAr: "احتساب مكافأة نهاية الخدمة وبدل الإجازات", actor: "FastFormula" },
      { step: 4, titleEn: "End-date Oracle FND User & notify Social Protection Fund", titleAr: "إنهاء حساب FND_USER وإشعار صندوق الحماية", actor: "OIC Adapter" },
    ],
  },
];

/* ---------- Demo effort model (illustrative POC figures) ----------
 * annualTx  : requests per year across NEDC
 * minsManual: average handling minutes per request today (HR + employee + manager)
 * minsAuto  : average minutes per request once the stage is automated
 */
const METRICS: Record<number, { shortEn: string; shortAr: string; annualTx: number; minsManual: number; minsAuto: number }> = {
  1: { shortEn: "Recruit", shortAr: "التوظيف", annualTx: 5200, minsManual: 35, minsAuto: 6 },
  2: { shortEn: "Onboard", shortAr: "التهيئة", annualTx: 640, minsManual: 240, minsAuto: 40 },
  3: { shortEn: "Admin", shortAr: "الشؤون", annualTx: 9800, minsManual: 45, minsAuto: 3 },
  4: { shortEn: "Leave", shortAr: "الإجازات", annualTx: 14200, minsManual: 25, minsAuto: 2 },
  5: { shortEn: "Payroll", shortAr: "الرواتب", annualTx: 18500, minsManual: 15, minsAuto: 1.5 },
  6: { shortEn: "Benefits", shortAr: "المزايا", annualTx: 3400, minsManual: 50, minsAuto: 9 },
  7: { shortEn: "Learning", shortAr: "التعلم", annualTx: 2900, minsManual: 30, minsAuto: 4 },
  8: { shortEn: "Perform.", shortAr: "الأداء", annualTx: 2100, minsManual: 60, minsAuto: 18 },
  9: { shortEn: "Career", shortAr: "الترقيات", annualTx: 420, minsManual: 120, minsAuto: 25 },
  10: { shortEn: "Exit", shortAr: "نهاية الخدمة", annualTx: 310, minsManual: 300, minsAuto: 60 },
};

const HUMAN_ACTORS = ["Employee", "Line Manager", "HR Manager", "HR Admin"];
const FTE_HOURS = 1800;

const hoursOf = (s: Stage) => {
  const m = METRICS[s.id];
  return {
    manual: Math.round((m.annualTx * m.minsManual) / 60),
    auto: Math.round((m.annualTx * m.minsAuto) / 60),
    saved: Math.round((m.annualTx * (m.minsManual - m.minsAuto)) / 60),
  };
};

/* Split a stage's per-request minutes across its steps (manual vs automated). */
function stepMinutes(s: Stage) {
  const m = METRICS[s.id];
  const manualW = s.steps.map((_, i) => [1.2, 1, 1.4, 0.8, 1.1][i % 5]);
  const autoW = s.steps.map((st) => (HUMAN_ACTORS.includes(st.actor) ? 4 : 1));
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
  const mw = sum(manualW);
  const aw = sum(autoW);
  return s.steps.map((st, i) => ({
    step: st.step,
    manual: +((m.minsManual * manualW[i]) / mw).toFixed(1),
    auto: +((m.minsAuto * autoW[i]) / aw).toFixed(1),
  }));
}

const ANIM = { animationDuration: 1100, animationEasing: "ease-out" as const };
const fmtMin = (v: number) => (v >= 60 ? `${(v / 60).toFixed(v % 60 === 0 ? 0 : 1)} h` : `${v % 1 === 0 ? v : v.toFixed(1)} min`);

/* ---------- Tooltip for the priority matrix ---------- */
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
  const [selectedStage, setSelectedStage] = useState<Stage>(STAGES[0]); // Default to Recruitment & Intake
  const [simulating, setSimulating] = useState(false);
  const [activeStepIdx, setActiveStepIdx] = useState<number | null>(null);
  const [doneRun, setDoneRun] = useState<number | null>(null);

  const selectStage = (s: Stage) => {
    if (simulating) return;
    setSelectedStage(s);
    setDoneRun(null);
  };

  const runSimulation = () => {
    setSimulating(true);
    setDoneRun(null);
    setActiveStepIdx(0);
    log({
      employeeId: "E10231",
      intent: `LIFECYCLE_RUN_${selectedStage.id}`,
      endpoint: "POST /oic/api/v1/lifecycle/execute",
      severity: "INFO",
      category: "LIFECYCLE_AUTOMATION",
      pdpl: "MINIMISED",
      message: `Executed standardized automation for Stage ${selectedStage.id} (${selectedStage.nameEn})`,
    });

    let current = 0;
    const interval = setInterval(() => {
      current++;
      if (current < selectedStage.steps.length) {
        setActiveStepIdx(current);
      } else {
        clearInterval(interval);
        setSimulating(false);
        setActiveStepIdx(null);
        setDoneRun(selectedStage.id);
      }
    }, 650);
  };

  /* ---------- Portfolio figures ---------- */
  const portfolio = useMemo(() => {
    const rows = STAGES.map((s) => ({ s, h: hoursOf(s) }));
    const saved = rows.reduce((a, r) => a + r.h.saved, 0);
    const manual = rows.reduce((a, r) => a + r.h.manual, 0);
    const avgScore = Math.round(STAGES.reduce((a, s) => a + s.score, 0) / STAGES.length);
    const steps = STAGES.reduce((a, s) => a + s.steps.length, 0);
    return { saved, manual, avgScore, steps, fte: saved / FTE_HOURS, reduction: Math.round((saved / manual) * 100) };
  }, []);

  const matrix = STAGES.map((s) => ({
    id: s.id,
    nameEn: s.nameEn,
    nameAr: s.nameAr,
    x: parseInt(s.manualEffort, 10),
    y: s.score,
    z: METRICS[s.id].annualTx,
    r: Math.sqrt(METRICS[s.id].annualTx),
  }));

  const hoursData = STAGES.map((s) => {
    const h = hoursOf(s);
    return { id: s.id, name: ar ? METRICS[s.id].shortAr : METRICS[s.id].shortEn, manual: h.manual, auto: h.auto };
  });

  const sel = METRICS[selectedStage.id];
  const selHours = hoursOf(selectedStage);
  const selCut = Math.round((1 - sel.minsAuto / sel.minsManual) * 100);
  const steps = stepMinutes(selectedStage);
  const timelineRows = [
    { row: `${L("Today", "حالياً")} · ${fmtMin(sel.minsManual)}`, ...Object.fromEntries(steps.map((s) => [`s${s.step}`, s.manual])) },
    { row: `${L("With AI", "مع الأتمتة")} · ${fmtMin(sel.minsAuto)}`, ...Object.fromEntries(steps.map((s) => [`s${s.step}`, s.auto])) },
  ];

  const kpis = [
    { icon: Clock, label: L("Hours saved / year", "ساعات موفرة سنوياً"), value: portfolio.saved, suffix: "", decimals: 0 },
    { icon: Users, label: L("FTE capacity released", "طاقة موظفين محررة"), value: portfolio.fte, suffix: "", decimals: 1 },
    { icon: TrendingDown, label: L("Manual effort removed", "خفض الجهد اليدوي"), value: portfolio.reduction, suffix: "%", decimals: 0 },
    { icon: Layers, label: L("Automated steps", "خطوات مؤتمتة"), value: portfolio.steps, suffix: "", decimals: 0 },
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
              "radial-gradient(55% 120% at 100% 0%, rgba(239,56,67,.09) 0%, rgba(239,56,67,0) 60%), radial-gradient(35% 90% at 0% 100%, rgba(59,111,216,.05) 0%, rgba(59,111,216,0) 60%)",
          }}
        />
        <img aria-hidden src="/brand/nama-mark.png" alt="" className="pointer-events-none absolute -top-10 -end-10 w-56 opacity-[.05] rtl:-scale-x-100" />

        <div className="relative flex flex-col 2xl:flex-row gap-6 2xl:items-center justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2 eyebrow !text-brand-600">
              <Workflow size={14} /> {L("Lifecycle Automation", "أتمتة دورة حياة الموظف")}
            </div>
            <h1 className="mt-2 text-[24px] sm:text-[28px] leading-tight font-bold tracking-tight text-navy">
              {L("10 lifecycle stages, one automation backbone", "عشر مراحل لدورة حياة الموظف بعمود أتمتة واحد")}
            </h1>
            <p className="mt-2 text-[13.5px] text-slate-500 max-w-2xl leading-relaxed">
              {L(
                "From hiring to retirement, every stage runs the same standardized automation pattern on top of Oracle EBS HRMS. Pick a stage to see its workflow and the effort it removes.",
                "من التوظيف حتى التقاعد، تعمل كل مرحلة بنفس نمط الأتمتة المعياري فوق Oracle EBS HRMS. اختر مرحلة لعرض مسارها والجهد الذي توفره."
              )}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="chip bg-white border border-slate-200 text-slate-700 !px-2.5 !py-1 shadow-xs">
                <ShieldCheck size={13} className="text-brand-500" /> {L("Zero core DB changes", "دون تعديل قاعدة البيانات")}
              </span>
              <span className="chip bg-white border border-slate-200 text-slate-700 !px-2.5 !py-1 shadow-xs">
                <Award size={13} className="text-brand-500" /> {L("Avg priority score", "متوسط الأولوية")} <b className="text-navy">{portfolio.avgScore}</b>
              </span>
              <span className="chip bg-white border border-slate-200 text-slate-700 !px-2.5 !py-1 shadow-xs">
                <Sparkles size={13} className="text-brand-500" /> {L("10 / 10 stages API-ready", "10 / 10 مراحل جاهزة الواجهات")}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            {kpis.map((k) => (
              <div key={k.label} className="rounded-2xl bg-white/80 backdrop-blur border border-slate-200/80 shadow-xs px-4 py-3 min-w-[140px]">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                  <k.icon size={13} className="text-brand-500" /> {k.label}
                </div>
                <div className="mt-1 text-[24px] leading-tight font-bold tracking-tight text-navy">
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
            sub={L("Manual effort vs priority score. Bubble size is yearly request volume. Click a bubble to open the stage.", "الجهد اليدوي مقابل درجة الأولوية، وحجم الفقاعة هو عدد الطلبات السنوي. اضغط على فقاعة لفتح المرحلة.")}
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
                <Scatter data={matrix} onClick={(d: any) => { const s = STAGES.find((x) => x.id === d?.id); if (s) selectStage(s); }} className="cursor-pointer" {...ANIM}>
                  {matrix.map((d) => (
                    <Cell key={d.id} fill={d.id === selectedStage.id ? CHART.red : CHART.blue} fillOpacity={d.id === selectedStage.id ? 0.9 : 0.55} stroke="#fff" strokeWidth={2} />
                  ))}
                  <LabelList dataKey="id" position="center" fill="#fff" stroke="none" fontSize={11} fontWeight={700} />
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </ClientOnly>
          <div className="mt-1"><Legend items={[{ label: L("Selected stage", "المرحلة المختارة"), color: CHART.red }, { label: L("Other stages", "بقية المراحل"), color: CHART.blue }]} /></div>
        </div>

        <div className="panel p-5 animate-fadeUp">
          <ChartHeader
            title={L("HR hours per year, before and after", "ساعات العمل السنوية قبل الأتمتة وبعدها")}
            sub={L(`${portfolio.saved.toLocaleString()} hours a year handed back to the business across all 10 stages.`, `${portfolio.saved.toLocaleString()} ساعة سنوياً تعود للعمل عبر المراحل العشر.`)}
          />
          <ClientOnly height={300}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={hoursData} margin={{ top: 12, right: 4, left: -10, bottom: 0 }} barCategoryGap="22%" barGap={2}
                onClick={(e: any) => { const id = e?.activePayload?.[0]?.payload?.id; const s = STAGES.find((x) => x.id === id); if (s) selectStage(s); }}>
                <CartesianGrid vertical={false} stroke={CHART.grid} />
                <XAxis dataKey="name" {...axisProps} interval={0} tick={{ fill: CHART.axis, fontSize: 10.5 }} />
                <YAxis {...axisProps} tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : v)} />
                <Tooltip cursor={{ fill: "rgba(239,56,67,0.06)" }} content={<ChartTooltip unit={L(" h", " س")} />} />
                <Bar dataKey="manual" name={L("Manual today", "يدوي حالياً")} radius={[4, 4, 0, 0]} className="cursor-pointer" {...ANIM}>
                  {hoursData.map((d) => <Cell key={d.id} fill={CHART.context} fillOpacity={d.id === selectedStage.id ? 1 : 0.55} />)}
                </Bar>
                <Bar dataKey="auto" name={L("With AI automation", "مع الأتمتة")} radius={[4, 4, 0, 0]} className="cursor-pointer" {...ANIM}>
                  {hoursData.map((d) => <Cell key={d.id} fill={CHART.red} fillOpacity={d.id === selectedStage.id ? 1 : 0.55} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ClientOnly>
          <div className="mt-1"><Legend items={[{ label: L("Manual today", "يدوي حالياً"), color: CHART.context }, { label: L("With AI automation", "مع الأتمتة"), color: CHART.red }]} /></div>
        </div>
      </div>

      {/* ---------- 10 stage cards, filling the row ---------- */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {STAGES.map((stg) => {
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
                <span className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center ${isSelected ? "bg-brand-500 text-white" : "bg-slate-100 text-slate-700"}`}>
                  {stg.id}
                </span>
                <span className="text-[11px] text-slate-500">
                  {L("Score", "الدرجة")} <b className={`tabular-nums ${isSelected ? "text-brand-700" : "text-navy"}`}>{stg.score}</b>
                </span>
              </div>
              <div className="text-[12.5px] font-semibold text-slate-800 leading-snug line-clamp-2">
                {(ar ? stg.nameAr : stg.nameEn).replace(/^[0-9٠-٩]+\.\s*/, "")}
              </div>
              <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full rounded-full transition-all" style={{ width: `${stg.score}%`, background: isSelected ? CHART.red : CHART.context }} />
              </div>
              <div className="text-[10.5px] text-slate-500">
                {L(`${stg.volume} volume`, stg.volume === "High" ? "حجم مرتفع" : stg.volume === "Medium" ? "حجم متوسط" : "حجم منخفض")} · {stg.manualEffort} {L("manual", "يدوي")}
              </div>
            </button>
          );
        })}
      </div>

      {/* ---------- Selected stage ---------- */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 panel p-5 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div className="min-w-0">
              <div className="font-bold text-base text-navy">{ar ? selectedStage.nameAr : selectedStage.nameEn}</div>
              <div className="text-xs text-slate-500 mt-0.5">{ar ? selectedStage.descAr : selectedStage.descEn}</div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="chip bg-emerald-50 text-emerald-700 border border-emerald-200">{selectedStage.ebsApiReadiness}</span>
              <button onClick={runSimulation} disabled={simulating} className="btn-primary text-xs disabled:opacity-60 flex items-center gap-1.5">
                <Play size={14} className={simulating ? "animate-pulse" : ""} />
                {simulating ? L("Running workflow...", "جاري تشغيل المسار...") : L("Run workflow", "تشغيل المسار")}
              </button>
            </div>
          </div>

          {/* Step timeline chart */}
          <div>
            <div className="flex items-center justify-between gap-3 mb-1">
              <div className="eyebrow">{L("Time per request, step by step", "الوقت لكل طلب حسب الخطوة")}</div>
              <span className="chip bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                <TrendingDown size={12} /> {selCut}% {L("faster", "أسرع")}
              </span>
            </div>
            <ClientOnly height={120}>
              <ResponsiveContainer width="100%" height={120}>
                <BarChart key={selectedStage.id} data={timelineRows} layout="vertical" margin={{ top: 4, right: 12, left: 8, bottom: 0 }} barCategoryGap="28%">
                  <XAxis type="number" {...axisProps} tickFormatter={(v) => `${v}m`} domain={[0, "dataMax"]} />
                  <YAxis type="category" dataKey="row" width={130} {...axisProps} tick={{ fill: CHART.ink, fontSize: 11.5, fontWeight: 600 }} />
                  <Tooltip cursor={{ fill: "rgba(0,0,0,0.03)" }} content={<ChartTooltip formatter={(v: number) => fmtMin(v)} />} />
                  {steps.map((s, i) => (
                    <Bar key={s.step} dataKey={`s${s.step}`} stackId="t" name={`${L("Step", "الخطوة")} ${s.step}`} fill={SERIES[i % SERIES.length]}
                      stroke="#fff" strokeWidth={1.5} radius={i === steps.length - 1 ? [0, 4, 4, 0] : 0} {...ANIM} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </ClientOnly>
            <div className="mt-1"><Legend items={steps.map((s, i) => ({ label: `${L("Step", "الخطوة")} ${s.step}`, color: SERIES[i % SERIES.length] }))} /></div>
          </div>

          {/* Steps */}
          <div className="space-y-2">
            <div className="eyebrow">{L("Automated workflow steps", "خطوات المسار المؤتمت")}</div>
            {selectedStage.steps.map((step, idx) => {
              const isCurrent = activeStepIdx === idx;
              const isPassed = (activeStepIdx !== null && activeStepIdx > idx) || doneRun === selectedStage.id;
              const sm = steps[idx];
              return (
                <div
                  key={step.step}
                  className={`p-3 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                    isCurrent ? "bg-amber-50 border-amber-400 shadow-sm" : isPassed ? "bg-emerald-50 border-emerald-300" : "bg-slate-50 border-slate-200"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-7 h-7 shrink-0 rounded-lg text-xs font-bold flex items-center justify-center text-white ${isCurrent ? "animate-pulse" : ""}`}
                      style={{ background: isCurrent ? "#F59E0B" : isPassed ? CHART.good : SERIES[idx % SERIES.length] }}
                    >
                      {isPassed ? <CheckCircle2 size={16} /> : step.step}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-800">{ar ? step.titleAr : step.titleEn}</div>
                      <div className="text-[11px] text-slate-500">
                        {L("Execution actor", "المنفذ")}: <span className="mono font-semibold">{step.actor}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="hidden sm:flex items-center gap-1.5 text-[11px] tabular-nums">
                      <span className="text-slate-400 line-through">{fmtMin(sm.manual)}</span>
                      <span className="text-slate-300">→</span>
                      <span className="font-semibold text-emerald-700">{fmtMin(sm.auto)}</span>
                    </div>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                      isCurrent ? "bg-amber-200 text-amber-900 font-bold" : isPassed ? "bg-emerald-200 text-emerald-900" : "bg-slate-200 text-slate-600"
                    }`}>
                      {isCurrent ? "RUNNING..." : isPassed ? "COMPLETED" : "READY"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: scoring and impact */}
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
              <div className="text-[11px] text-slate-500">
                {L("Rank", "الترتيب")} <b className="text-navy">#{[...STAGES].sort((a, b) => b.score - a.score).findIndex((s) => s.id === selectedStage.id) + 1}</b> {L("of 10 stages", "من 10 مراحل")}
              </div>
            </div>
          </div>

          {/* Live Portal Integration Link for this stage */}
          {(() => {
            const map: Record<number, { count: string; target: any; labelEn: string; labelAr: string }> = {
              1: { count: `${jobs.length} jobs · ${applications.length} candidates · ${interviews.length} interviews`, target: "talent", labelEn: "Open Talent & Hiring", labelAr: "فتح التوظيف" },
              2: { count: `${applications.filter((a) => a.stage === "Offer" || a.stage === "Hired").length} onboarding · ${enrolled.length} safety courses`, target: "talent", labelEn: "Open Onboarding Pipeline", labelAr: "فتح مسار التهيئة" },
              3: { count: `${ledger.filter((l) => l.type === "PROFILE").length} profile transactions`, target: "ess", labelEn: "Open Self-Service", labelAr: "فتح الخدمة الذاتية" },
              4: { count: `${ledger.filter((l) => l.type === "LEAVE").length} leave requests in AME`, target: "ess", labelEn: "Open Leave & Attendance", labelAr: "فتح الإجازات" },
              5: { count: `OMR Payroll Archive · ISG Connected`, target: "ess", labelEn: "Open Payroll Assistant", labelAr: "فتح الرواتب" },
              6: { count: `Oracle OAB Enrolments Active`, target: "ess", labelEn: "Open Benefits", labelAr: "فتح المزايا" },
              7: { count: `${enrolled.length} enrolled courses`, target: "learning", labelEn: "Open LMS Platform", labelAr: "فتح منصة التعلم" },
              8: { count: `Corporate KPI & Sentiment Active`, target: "analytics", labelEn: "Open Performance Analytics", labelAr: "فتح تحليلات الأداء" },
              9: { count: `${applications.length} mobility & talent records`, target: "talent", labelEn: "Open Career Mobility", labelAr: "فتح الترقيات" },
              10: { count: `${cases.length} HR desk cases`, target: "ess", labelEn: "Open HR Case Handover", labelAr: "فتح مكتب الموارد" },
            };
            const info = map[selectedStage.id];
            return (
              <div className="rounded-xl border border-brand-200 bg-brand-50/40 p-3 space-y-2 text-xs">
                <div className="font-bold text-navy">{L("Live Operational State", "الحالة التشغيلية المباشرة")}</div>
                <div className="text-slate-600">{info.count}</div>
                <button onClick={() => jump(info.target)} className="btn-primary !py-1.5 w-full justify-center text-xs">
                  {L(info.labelEn, info.labelAr)}
                </button>
              </div>
            );
          })()}

          {/* Before vs after effort */}
          <div className="rounded-xl border border-slate-200 p-3 space-y-2.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-slate-700 flex items-center gap-1.5"><Timer size={13} className="text-brand-500" /> {L("Effort per request", "الجهد لكل طلب")}</span>
              <span className="font-bold text-emerald-700">−{selCut}%</span>
            </div>
            {[
              { label: L("Manual today", "يدوي حالياً"), v: sel.minsManual, color: CHART.context },
              { label: L("With AI automation", "مع الأتمتة"), v: sel.minsAuto, color: CHART.red },
            ].map((r) => (
              <div key={r.label}>
                <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                  <span>{r.label}</span>
                  <b className="text-slate-800 tabular-nums">{fmtMin(r.v)}</b>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${Math.max(2, (r.v / sel.minsManual) * 100)}%`, background: r.color, transition: "width 1s cubic-bezier(.2,.8,.2,1)" }} />
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-brand-50 border border-brand-100 p-3">
              <div className="text-[11px] text-brand-800 flex items-center gap-1"><Clock size={12} /> {L("Hours saved / year", "ساعات موفرة سنوياً")}</div>
              <div className="text-[22px] font-bold tracking-tight text-brand-700 leading-tight mt-0.5"><CountUp key={selectedStage.id} value={selHours.saved} /></div>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
              <div className="text-[11px] text-slate-500 flex items-center gap-1"><Zap size={12} /> {L("Requests / year", "الطلبات سنوياً")}</div>
              <div className="text-[22px] font-bold tracking-tight text-navy leading-tight mt-0.5"><CountUp key={selectedStage.id} value={sel.annualTx} /></div>
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between items-center p-2 rounded-lg bg-slate-50">
              <span className="text-slate-600">{L("Annual transaction volume", "حجم المعاملات السنوي")}</span>
              <span className="font-bold text-slate-800">{selectedStage.volume}</span>
            </div>
            <div className="flex justify-between items-center p-2 rounded-lg bg-slate-50">
              <span className="text-slate-600">{L("Current manual effort", "الجهد اليدوي الحالي")}</span>
              <span className="font-bold text-rose-600">{selectedStage.manualEffort}</span>
            </div>
            <div className="flex justify-between items-center p-2 rounded-lg bg-slate-50">
              <span className="text-slate-600">{L("Oracle EBS API readiness", "جاهزية واجهات Oracle")}</span>
              <span className="font-bold text-emerald-700">{selectedStage.ebsApiReadiness}</span>
            </div>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-600 leading-relaxed flex gap-2">
            <ShieldCheck size={15} className="text-brand-500 shrink-0 mt-0.5" />
            <span>
              {L(
                "All 10 stages operate via API Gateway & Oracle Integration Cloud (OIC) with zero core database schema modification, fully compliant with Oman PDPL data sovereignty rules.",
                "كافة المراحل العشر تعمل عبر بوابة الواجهات و OIC بدون أي تعديل في قاعدة بيانات Oracle الأساسية، ومتوافقة تماماً مع قانون حماية البيانات العُماني."
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
