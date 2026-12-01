"use client";
import React, { useMemo, useState } from "react";
import { GraduationCap, Award, BookOpen, CheckCircle2, Clock, Sparkles, ShieldCheck, Cpu, Lock, Users, Target, TrendingUp, Circle } from "lucide-react";
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip } from "recharts";
import { useStore } from "@/lib/store";
import { CHART, ChartTooltip, Legend, ClientOnly, CountUp, RadialGauge } from "@/components/charts/Charts";

interface Course {
  id: string;
  code: string;
  titleEn: string;
  titleAr: string;
  category: "Technical Grid" | "Health & Safety" | "Regulatory & PDPL" | "Leadership";
  categoryAr: string;
  duration: string;
  durationAr: string;
  mandatoryFor: string[];
  credits: number;
  provider: "Oracle Learning Management (OLM)";
  descEn: string;
  descAr: string;
}

const COURSES: Course[] = [
  {
    id: "CRS-HV-01",
    code: "NEDC-OLM-HV-401",
    titleEn: "High-Voltage Substation Safety Certification (HV-401)",
    titleAr: "شهادة سلامة محطات الجهد العالي (HV-401)",
    category: "Health & Safety",
    categoryAr: "الصحة والسلامة",
    duration: "16 hours (2 days)",
    durationAr: "١٦ ساعة (يومان)",
    mandatoryFor: ["NEDC-G08 (Operations)", "NEDC-G09 (Engineering)", "NEDC-M03 (Management)"],
    credits: 15,
    provider: "Oracle Learning Management (OLM)",
    descEn: "Mandatory qualification for field engineers operating 132/33kV distribution substations in Oman.",
    descAr: "تأهيل إلزامي لكافة المهندسين الميدانيين المشرفين على محطات التوزيع 132/33 ك.ف بالسلطنة.",
  },
  {
    id: "CRS-PDPL-02",
    code: "NEDC-OLM-LAW-102",
    titleEn: "Oman PDPL Data Privacy & Security Governance (Royal Decree 6/2022)",
    titleAr: "حوكمة خصوصية البيانات وقانون حماية البيانات العُماني (المرسوم 6/2022)",
    category: "Regulatory & PDPL",
    categoryAr: "الامتثال والتشريعات",
    duration: "8 hours (1 day)",
    durationAr: "٨ ساعات (يوم واحد)",
    mandatoryFor: ["All Grades"],
    credits: 10,
    provider: "Oracle Learning Management (OLM)",
    descEn: "Data classification, cross-border restrictions, employee privacy rights and SIEM audit duties.",
    descAr: "تصنيف البيانات، ضوابط النقل الحدودي، حقوق خصوصية الموظفين والتزامات التدقيق في سجلات SIEM.",
  },
  {
    id: "CRS-SCADA-03",
    code: "NEDC-OLM-TECH-305",
    titleEn: "Advanced Smart Grid SCADA & DMS Automation",
    titleAr: "أنظمة التحكم المتقدمة للشبكات الذكية SCADA و DMS",
    category: "Technical Grid",
    categoryAr: "الشبكات الفنية",
    duration: "24 hours (3 days)",
    durationAr: "٢٤ ساعة (٣ أيام)",
    mandatoryFor: ["NEDC-G08 (Operations)", "NEDC-G09 (Engineering)"],
    credits: 20,
    provider: "Oracle Learning Management (OLM)",
    descEn: "Distribution management systems, automated fault detection and feeder reconfiguration.",
    descAr: "إدارة شبكات التوزيع ورصد الأعطال الآلي وإعادة توزيع الأحمال الكهربائية.",
  },
  {
    id: "CRS-LEAD-04",
    code: "NEDC-OLM-MGT-201",
    titleEn: "Leadership & Incident Command for Grid Operations Supervisors",
    titleAr: "القيادة وإدارة حوادث الطوارئ لمشرفي عمليات الشبكة",
    category: "Leadership",
    categoryAr: "القيادة والإدارة",
    duration: "12 hours (1.5 days)",
    durationAr: "١٢ ساعة (يوم ونصف)",
    mandatoryFor: ["NEDC-M03 (Management)", "NEDC-E01 (Executive)"],
    credits: 12,
    provider: "Oracle Learning Management (OLM)",
    descEn: "Crisis management, emergency storm response, crew dispatching and communication protocols.",
    descAr: "إدارة الأزمات والاستجابة لطوارئ الأنواء المناخية وبروتوكولات توجيه الفرق الميدانية.",
  },
];

/* ---------------- Competency model ---------------- */
type CompKey = "hv" | "grid" | "privacy" | "lead" | "field" | "digital";
const COMPETENCIES: { key: CompKey; en: string; ar: string }[] = [
  { key: "hv", en: "HV Safety", ar: "سلامة الجهد العالي" },
  { key: "grid", en: "Grid Automation", ar: "أتمتة الشبكة" },
  { key: "digital", en: "Digital Tools", ar: "الأدوات الرقمية" },
  { key: "privacy", en: "Data Privacy", ar: "خصوصية البيانات" },
  { key: "lead", en: "Leadership", ar: "القيادة" },
  { key: "field", en: "Field Operations", ar: "العمليات الميدانية" },
];

/* Required proficiency (0–5) by grade family */
const REQUIRED: Record<string, Record<CompKey, number>> = {
  Engineering: { hv: 4.5, grid: 4, digital: 3.5, privacy: 3, lead: 2.5, field: 4 },
  Operations: { hv: 4.5, grid: 3.5, digital: 3, privacy: 3, lead: 2.5, field: 4.5 },
  Management: { hv: 3.5, grid: 3, digital: 3, privacy: 3.5, lead: 4.5, field: 3.5 },
  HR: { hv: 2, grid: 1.5, digital: 3.5, privacy: 4.5, lead: 3.5, field: 2 },
  Executive: { hv: 2.5, grid: 2.5, digital: 3.5, privacy: 4, lead: 5, field: 2.5 },
};
/* Current assessed proficiency from the Oracle HRMS competency profile */
const CURRENT: Record<string, Record<CompKey, number>> = {
  Engineering: { hv: 3.2, grid: 3.0, digital: 3.4, privacy: 1.8, lead: 2.2, field: 3.8 },
  Operations: { hv: 3.6, grid: 2.6, digital: 2.5, privacy: 1.9, lead: 2.0, field: 4.1 },
  Management: { hv: 3.0, grid: 2.6, digital: 2.8, privacy: 2.2, lead: 3.4, field: 3.2 },
  HR: { hv: 1.6, grid: 1.2, digital: 3.1, privacy: 3.0, lead: 3.0, field: 1.8 },
  Executive: { hv: 2.2, grid: 2.1, digital: 3.0, privacy: 2.6, lead: 4.2, field: 2.2 },
};
/* Proficiency uplift once a course is completed */
const UPLIFT: Record<string, Partial<Record<CompKey, number>>> = {
  "CRS-HV-01": { hv: 1.4, field: 0.4 },
  "CRS-PDPL-02": { privacy: 1.8, digital: 0.3 },
  "CRS-SCADA-03": { grid: 1.3, digital: 0.6 },
  "CRS-LEAD-04": { lead: 1.3, field: 0.3 },
};

const CATEGORY_META: Record<Course["category"], { icon: React.ElementType; tint: string }> = {
  "Health & Safety": { icon: ShieldCheck, tint: "bg-brand-50 text-brand-600 ring-brand-100" },
  "Technical Grid": { icon: Cpu, tint: "bg-[#EEF3FD] text-[#3B6FD8] ring-[#DCE6FA]" },
  "Regulatory & PDPL": { icon: Lock, tint: "bg-[#EAF7F4] text-[#14A38B] ring-[#D3EFE8]" },
  "Leadership": { icon: Users, tint: "bg-[#F4EEFC] text-[#9B5DE5] ring-[#E8DCFA]" },
};

const FILTERS: { id: string; en: string; ar: string }[] = [
  { id: "ALL", en: "All courses", ar: "كل الدورات" },
  { id: "Health & Safety", en: "Health & Safety", ar: "الصحة والسلامة" },
  { id: "Technical Grid", en: "Technical Grid", ar: "الشبكات الفنية" },
  { id: "Regulatory & PDPL", en: "Regulatory & PDPL", ar: "الامتثال والتشريعات" },
  { id: "Leadership", en: "Leadership", ar: "القيادة والإدارة" },
];

const CPD_TARGET = 40;
const gradeFamily = (grade: string) => {
  const m = grade.match(/\(([^)]+)\)/);
  const f = m ? m[1] : "Engineering";
  return REQUIRED[f] ? f : "Engineering";
};
const readiness = (cur: Record<CompKey, number>, req: Record<CompKey, number>) =>
  Math.round((COMPETENCIES.reduce((s, c) => s + Math.min(cur[c.key] / req[c.key], 1), 0) / COMPETENCIES.length) * 100);

export default function Learning() {
  const { L, lang, persona, enrolled, enroll } = useStore();
  const [filter, setFilter] = useState<string>("ALL");
  const ar = lang === "ar";

  const family = gradeFamily(persona.grade);
  const required = REQUIRED[family];
  const current = CURRENT[family];

  const projected = useMemo(() => {
    const p = { ...current };
    enrolled.forEach((id) => {
      const u = UPLIFT[id] || {};
      (Object.keys(u) as CompKey[]).forEach((k) => (p[k] = Math.min(5, +(p[k] + (u[k] || 0)).toFixed(1))));
    });
    return p;
  }, [enrolled, current]);

  const isMandatory = (c: Course) => c.mandatoryFor.includes(persona.grade) || c.mandatoryFor.includes("All Grades");
  const mandatory = COURSES.filter(isMandatory);
  const mandatoryDone = mandatory.filter((c) => enrolled.includes(c.id)).length;
  const cpdPlanned = COURSES.filter((c) => enrolled.includes(c.id)).reduce((s, c) => s + c.credits, 0);
  const readyNow = readiness(current, required);
  const readyProjected = readiness(projected, required);
  const hasPlan = enrolled.some((id) => COURSES.some((c) => c.id === id));

  const radarData = COMPETENCIES.map((c) => ({
    axis: ar ? c.ar : c.en,
    required: required[c.key],
    current: current[c.key],
    projected: projected[c.key],
  }));

  const gaps = COMPETENCIES.map((c) => ({ ...c, gap: +(required[c.key] - projected[c.key]).toFixed(1) }))
    .filter((g) => g.gap > 0)
    .sort((a, b) => b.gap - a.gap);

  // Recommended first: mandatory, then by biggest competency gap they close
  const ordered = [...COURSES].sort((a, b) => Number(isMandatory(b)) - Number(isMandatory(a)));
  const filteredCourses = ordered.filter((c) => filter === "ALL" || c.category === filter);
  const firstName = (ar ? persona.nameAr : persona.nameEn).replace(/^(Eng\.|Dr\.|م\.|د\.)\s*/, "").split(" ")[0];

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

        <div className="relative flex flex-col xl:flex-row gap-6 xl:items-center justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2 eyebrow !text-brand-600">
              <GraduationCap size={14} /> {L("Learning & Competency", "التعلم والكفاءات")}
            </div>
            <h1 className="mt-2 text-[24px] sm:text-[28px] leading-tight font-bold tracking-tight text-navy">
              {L(`Your learning path, ${firstName}`, `مسارك التعليمي يا ${firstName}`)}
            </h1>
            <p className="mt-2 text-[13.5px] text-slate-500 max-w-2xl leading-relaxed">
              {L(
                "Courses picked for your role, grade and field-safety requirements. Enrol in one click and your booking goes straight into Oracle Learning Management.",
                "دورات مختارة لوظيفتك ودرجتك واشتراطات السلامة الميدانية. سجّل بضغطة واحدة ويُحجز مقعدك مباشرة في Oracle Learning Management."
              )}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="chip bg-white border border-slate-200 text-slate-700 !px-2.5 !py-1 shadow-xs">
                <Award size={13} className="text-brand-500" /> {L("Grade", "الدرجة")} <b className="text-navy">{persona.grade}</b>
              </span>
              <span className="chip bg-white border border-slate-200 text-slate-700 !px-2.5 !py-1 shadow-xs">
                <Sparkles size={13} className="text-brand-500" /> {L("AI-personalised from your EBS job profile", "مخصصة بالذكاء الاصطناعي من ملفك الوظيفي")}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-stretch gap-3 shrink-0">
            <div className="rounded-2xl bg-white/80 backdrop-blur border border-slate-200/80 shadow-xs px-4 pt-3 pb-2 flex flex-col items-center">
              <ClientOnly height={112}>
                <RadialGauge value={readyProjected} size={112} stroke={10} sub={L("grade readiness", "جاهزية الدرجة")} />
              </ClientOnly>
              <div className="text-[11px] text-slate-500 -mt-1">
                {hasPlan && readyProjected > readyNow ? (
                  <span className="text-emerald-700 font-semibold inline-flex items-center gap-1">
                    <TrendingUp size={12} /> +{readyProjected - readyNow} {L("pts with your plan", "نقطة مع خطتك")}
                  </span>
                ) : (
                  L("Today", "الحالي")
                )}
              </div>
            </div>
            <div className="flex flex-col gap-3 min-w-[200px]">
              <HeroStat
                label={L("Required courses enrolled", "الدورات الإلزامية المسجلة")}
                value={<><CountUp value={mandatoryDone} /><span className="text-slate-400 font-semibold text-[16px]"> / {mandatory.length}</span></>}
                pct={mandatory.length ? (mandatoryDone / mandatory.length) * 100 : 100}
              />
              <HeroStat
                label={L("CPD credits planned", "نقاط التطوير المخطط لها")}
                value={<><CountUp value={cpdPlanned} /><span className="text-slate-400 font-semibold text-[16px]"> / {CPD_TARGET}</span></>}
                pct={Math.min(100, (cpdPlanned / CPD_TARGET) * 100)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Competency insight row ---------- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="panel p-5 lg:col-span-7">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
            <div>
              <div className="section-title">{L("Competency profile", "ملف الكفاءات")}</div>
              <div className="text-xs text-slate-500 mt-0.5">
                {L(`Your proficiency against what ${family.toLowerCase()} grades require (0–5 scale)`, "مستوى إتقانك مقارنة بمتطلبات درجتك (مقياس ٠–٥)")}
              </div>
            </div>
            <Legend
              items={[
                { label: L("Grade requirement", "متطلب الدرجة"), color: CHART.context, dashed: true },
                { label: L("Current", "الحالي"), color: CHART.red },
                ...(hasPlan ? [{ label: L("After enrolled courses", "بعد الدورات المسجلة"), color: CHART.blue }] : []),
              ]}
            />
          </div>
          <ClientOnly height={340}>
            <div dir="ltr" className="h-[340px] mt-1 animate-fadeUp">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} outerRadius="80%" margin={{ top: 8, right: 24, bottom: 8, left: 24 }}>
                  <PolarGrid stroke={CHART.grid} />
                  <PolarAngleAxis dataKey="axis" tick={{ fill: "#555551", fontSize: 11.5, fontWeight: 500 }} />
                  <PolarRadiusAxis domain={[0, 5]} tickCount={6} tick={false} axisLine={false} />
                  <Radar name={L("Grade requirement", "متطلب الدرجة")} dataKey="required" stroke={CHART.context} strokeWidth={2} strokeDasharray="5 4" fill="none" isAnimationActive={false} />
                  {hasPlan && (
                    <Radar name={L("After enrolled courses", "بعد الدورات المسجلة")} dataKey="projected" stroke={CHART.blue} strokeWidth={2} fill={CHART.blue} fillOpacity={0.08} isAnimationActive={false} dot={{ r: 3, fill: CHART.blue, stroke: "#fff", strokeWidth: 2 }} />
                  )}
                  <Radar name={L("Current", "الحالي")} dataKey="current" stroke={CHART.red} strokeWidth={2} fill={CHART.red} fillOpacity={0.12} isAnimationActive={false} dot={{ r: 3.5, fill: CHART.red, stroke: "#fff", strokeWidth: 2 }} />
                  <Tooltip content={<ChartTooltip formatter={(v: number) => `${v.toFixed(1)} / 5`} />} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </ClientOnly>
        </section>

        <section className="panel p-5 lg:col-span-5 flex flex-col">
          <div className="section-title flex items-center gap-2"><Target size={16} className="text-brand-500" /> {L("Skill gaps to close", "فجوات المهارات")}</div>
          <div className="text-xs text-slate-500 mt-0.5">{L("Largest gaps against your grade, after courses you're enrolled in", "أكبر الفجوات مقارنة بدرجتك بعد احتساب الدورات المسجلة")}</div>

          <div className="mt-4 space-y-3.5 flex-1">
            {gaps.length === 0 ? (
              <div className="h-full min-h-[160px] rounded-xl bg-emerald-50/60 border border-emerald-100 flex flex-col items-center justify-center text-center p-6">
                <CheckCircle2 className="text-emerald-600" size={28} />
                <div className="mt-2 font-semibold text-navy text-sm">{L("You meet every competency for your grade", "أنت تستوفي جميع كفاءات درجتك")}</div>
                <div className="text-xs text-slate-500 mt-1">{L("Your enrolled courses close all remaining gaps.", "دوراتك المسجلة تغطي جميع الفجوات المتبقية.")}</div>
              </div>
            ) : (
              gaps.slice(0, 4).map((g) => {
                const req = required[g.key];
                const curPct = (current[g.key] / 5) * 100;
                const projPct = (projected[g.key] / 5) * 100;
                const reqPct = (req / 5) * 100;
                return (
                  <div key={g.key}>
                    <div className="flex items-center justify-between text-[12.5px]">
                      <span className="font-medium text-slate-700">{ar ? g.ar : g.en}</span>
                      <span className="text-slate-500 tabular-nums">
                        <b className="text-navy">{projected[g.key].toFixed(1)}</b> / {req.toFixed(1)}
                        <span className="ms-2 chip bg-amber-50 text-amber-700 !text-[10.5px]">−{g.gap.toFixed(1)}</span>
                      </span>
                    </div>
                    <div className="relative mt-1.5 h-2 rounded-full bg-slate-100">
                      <div className="absolute inset-y-0 start-0 rounded-full bg-[#3B6FD8]/30 transition-all duration-700" style={{ width: `${projPct}%` }} />
                      <div className="absolute inset-y-0 start-0 rounded-full bg-brand-500 transition-all duration-700" style={{ width: `${curPct}%` }} />
                      <div className="absolute -top-1 -bottom-1 w-0.5 rounded bg-slate-400" style={{ insetInlineStart: `calc(${reqPct}% - 1px)` }} title={L("Grade requirement", "متطلب الدرجة")} />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100">
            <div className="eyebrow mb-2">{L("Required for your grade", "إلزامي لدرجتك")}</div>
            <div className="space-y-1.5">
              {mandatory.map((c) => {
                const done = enrolled.includes(c.id);
                return (
                  <div key={c.id} className="flex items-center gap-2 text-[12.5px]">
                    {done ? <CheckCircle2 size={15} className="text-emerald-600 shrink-0" /> : <Circle size={15} className="text-slate-300 shrink-0" />}
                    <span className={`truncate ${done ? "text-slate-500" : "text-slate-700 font-medium"}`}>{ar ? c.titleAr : c.titleEn}</span>
                    <span className={`ms-auto shrink-0 text-[11px] font-semibold ${done ? "text-emerald-700" : "text-brand-600"}`}>
                      {done ? L("Enrolled", "مسجل") : L("Action needed", "مطلوب")}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* ---------- Course catalogue ---------- */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <div className="section-title text-[17px]">{L("Recommended for you", "مقترحة لك")}</div>
            <div className="text-xs text-slate-500 mt-0.5">{L("Required courses first, then the ones that close your biggest gaps", "الدورات الإلزامية أولاً ثم الأكثر سداً للفجوات")}</div>
          </div>
          <div className="inline-flex flex-wrap items-center gap-1 rounded-xl p-1 bg-white border border-slate-200/80 shadow-xs">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg text-[12.5px] font-semibold transition ${
                  filter === f.id ? "bg-brand-500 text-white shadow-brand" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {ar ? f.ar : f.en}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCourses.map((c) => {
            const isEnrolled = enrolled.includes(c.id);
            const mand = isMandatory(c);
            const meta = CATEGORY_META[c.category];
            const Icon = meta.icon;
            const uplift = UPLIFT[c.id] || {};
            return (
              <article
                key={c.id}
                className={`panel group relative p-5 flex flex-col transition-all duration-200 hover:shadow-lift hover:-translate-y-0.5 ${
                  isEnrolled ? "!border-emerald-200 bg-gradient-to-b from-emerald-50/40 to-white" : ""
                }`}
              >
                <div className="flex items-start gap-4">
                  <span className={`w-11 h-11 rounded-xl ring-1 flex items-center justify-center shrink-0 ${meta.tint}`}>
                    <Icon size={20} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11.5px] font-medium text-slate-500">{ar ? c.categoryAr : c.category}</span>
                      {mand && !isEnrolled && (
                        <span className="chip bg-brand-50 text-brand-700 ring-1 ring-brand-100 !text-[10.5px]">{L("Required for your grade", "إلزامي لدرجتك")}</span>
                      )}
                      {isEnrolled && (
                        <span className="chip bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100 !text-[10.5px]"><CheckCircle2 size={11} /> {L("Enrolled", "مسجل")}</span>
                      )}
                    </div>
                    <h3 className="mt-1 text-[15.5px] font-semibold text-navy leading-snug tracking-tight">{ar ? c.titleAr : c.titleEn}</h3>
                    <p className="mt-1.5 text-[12.5px] text-slate-500 leading-relaxed">{ar ? c.descAr : c.descEn}</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-slate-600">
                  <span className="inline-flex items-center gap-1.5"><Clock size={13} className="text-slate-400" /> {ar ? c.durationAr : c.duration}</span>
                  <span className="inline-flex items-center gap-1.5"><Award size={13} className="text-slate-400" /> {c.credits} CPD</span>
                  <span className="inline-flex items-center gap-1.5 text-slate-400"><span className="mono text-[11px]">{c.code}</span></span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(Object.keys(uplift) as CompKey[]).map((k) => {
                    const comp = COMPETENCIES.find((x) => x.key === k)!;
                    return (
                      <span key={k} className="chip bg-slate-50 text-slate-600 ring-1 ring-slate-200/70 !font-medium !text-[11px]">
                        <TrendingUp size={11} className="text-[#3B6FD8]" /> {ar ? comp.ar : comp.en} +{uplift[k]!.toFixed(1)}
                      </span>
                    );
                  })}
                </div>

                <div className="mt-auto pt-4">
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <span className="text-[11.5px] text-slate-400">
                      {isEnrolled ? L("Booked in Oracle OLM", "تم الحجز في Oracle OLM") : L("Oracle Learning Management", "Oracle Learning Management")}
                    </span>
                    {isEnrolled ? (
                      <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-emerald-700">
                        <CheckCircle2 size={15} /> {L("Seat confirmed", "تم تأكيد المقعد")}
                      </span>
                    ) : (
                      <button onClick={() => enroll(c.id)} className="btn-primary">
                        <BookOpen size={14} /> {L("Enrol in 1 click", "سجّل بضغطة واحدة")}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function HeroStat({ label, value, pct }: { label: string; value: React.ReactNode; pct: number }) {
  return (
    <div className="flex-1 rounded-2xl bg-white/80 backdrop-blur border border-slate-200/80 shadow-xs px-4 py-3">
      <div className="text-[11.5px] font-medium text-slate-500">{label}</div>
      <div className="text-[22px] leading-tight font-bold tracking-tight text-navy mt-0.5 tabular-nums">{value}</div>
      <div className="mt-2 h-1.5 rounded-full bg-slate-100 overflow-hidden">
        <div className="h-full rounded-full bg-brand-500 transition-all duration-700" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
