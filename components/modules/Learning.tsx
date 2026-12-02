"use client";
import React, { useMemo, useState } from "react";
import { GraduationCap, Award, BookOpen, CheckCircle2, Clock, Sparkles, ShieldCheck, Cpu, Lock, Users, Target, TrendingUp, Circle, Play, Printer, X, ChevronRight } from "lucide-react";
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

interface Lesson {
  id: string;
  chapterEn: string;
  chapterAr: string;
  titleEn: string;
  titleAr: string;
  minutes: number;
  bodyEn: string;
  bodyAr: string;
}

const CURRICULUM: Record<string, Lesson[]> = {
  "CRS-HV-01": [
    {
      id: "hv-1",
      chapterEn: "Chapter 1 · Isolation & LOTO",
      chapterAr: "الفصل ١ · العزل الآمن",
      titleEn: "132/33kV Switching & Lockout/Tagout Procedures",
      titleAr: "إجراءات الفصل والوصل والعزل الآمن لمحطات 132/33 ك.ف",
      minutes: 25,
      bodyEn: "Before entering any high-voltage bay, verify circuit de-energization with a calibrated HV voltage detector, apply personal earth leads, and lock the isolator with a numbered LOTO padlock.",
      bodyAr: "قبل دخول أي خلية جهد عالٍ، يجب التحقق من انقطاع الجهد بجهاز فحص معتمد، وتوصيل التأريض الوقائي، وتثبيت قفل العزل الشخصي المرقم.",
    },
    {
      id: "hv-2",
      chapterEn: "Chapter 2 · Arc Flash & PPE",
      chapterAr: "الفصل ٢ · الوقاية الشخصية",
      titleEn: "Arc-Rated PPE Selection & Substation Clearance",
      titleAr: "اختيار معدات الوقاية من القوس الكهربائي ومسافات الأمان",
      minutes: 20,
      bodyEn: "Field engineers must wear Category 2/4 arc-flash suits, insulated gloves tested within 6 months, and maintain minimum approach distances defined in NEDC-HSE-POL-009.",
      bodyAr: "يجب على المهندسين ارتداء بدلات الوقاية من القوس الكهربائي والقفازات المعزولة المفحوصة كل 6 أشهر والالتزام بمسافات الأمان المعتمدة.",
    },
    {
      id: "hv-3",
      chapterEn: "Chapter 3 · Emergency Response",
      chapterAr: "الفصل ٣ · الاستجابة للطوارئ",
      titleEn: "Permit-to-Work Sign-Off & Grid Restoration",
      titleAr: "تصاريح العمل وإعادة تغذية الشبكة",
      minutes: 30,
      bodyEn: "Confirm all field crews have signed off the Permit-to-Work (PTW) and cleared all temporary earths before notifying Sohar or Muscat Control Centre to re-energize.",
      bodyAr: "تأكد من توقيع جميع الفرق الميدانية على إغلاق تصريح العمل وإزالة التأريض المؤقت قبل إشعار مركز التحكم لإعادة التغذية.",
    },
  ],
  "CRS-PDPL-02": [
    {
      id: "pdpl-1",
      chapterEn: "Chapter 1 · Royal Decree 6/2022",
      chapterAr: "الفصل ١ · المرسوم السلطاني 6/2022",
      titleEn: "Core Principles of Oman Personal Data Protection Law",
      titleAr: "المبادئ الأساسية لقانون حماية البيانات الشخصية العُماني",
      minutes: 20,
      bodyEn: "Employee personal and financial records require explicit lawful purpose, data minimization, and strict prohibition against cross-employee disclosure.",
      bodyAr: "تتطلب بيانات الموظفين الشخصية والمالية غرضاً مشروعاً محدداً وتقليل البيانات ومنع الإفصاح عن بيانات الزملاء.",
    },
    {
      id: "pdpl-2",
      chapterEn: "Chapter 2 · In-Country Residency",
      chapterAr: "الفصل ٢ · السيادة الرقمية",
      titleEn: "Oman Hosting Boundary & PII Masking",
      titleAr: "نطاق الاستضافة داخل عُمان وإخفاء البيانات الحساسة",
      minutes: 25,
      bodyEn: "All HRMS records, AI logs, and candidate transcripts must remain within Oman-approved boundaries with PII masking and immutable audit trails.",
      bodyAr: "تبقى كافة سجلات الموارد البشرية وسجلات الذكاء الاصطناعي داخل النطاق المعتمد بالسلطنة مع إخفاء الهوية والتدقيق الكامل.",
    },
  ],
  "CRS-SCADA-03": [
    {
      id: "scada-1",
      chapterEn: "Chapter 1 · RTU & IEC 104",
      chapterAr: "الفصل ١ · وحدات RTU",
      titleEn: "Substation Telemetry & Feeder Automation",
      titleAr: "القياس عن بُعد وأتمتة مغذيات التوزيع",
      minutes: 30,
      bodyEn: "Configure IEC 60870-5-104 point mapping for breaker status, busbar voltage, and transformer tap-changer positions across distribution feeders.",
      bodyAr: "إعداد خرائط النقاط وفق معيار IEC 104 لحالات القواطع وجهد القضبان ومغيرات الجهد في محطات التوزيع.",
    },
    {
      id: "scada-2",
      chapterEn: "Chapter 2 · DMS & FLISR",
      chapterAr: "الفصل ٢ · عزل الأعطال الآلي",
      titleEn: "Fault Location, Isolation & Service Restoration",
      titleAr: "تحديد الأعطال وعزلها وإعادة الخدمة آلياً",
      minutes: 35,
      bodyEn: "Implement automated FLISR sequences in DMS to isolate faulted 33kV/11kV sections and restore healthy downstream customers within seconds.",
      bodyAr: "تطبيق تسلسل FLISR في نظام إدارة التوزيع لعزل المقاطع المتعطلة وإعادة الخدمة للمشتركين خلال ثوانٍ.",
    },
  ],
  "CRS-LEAD-04": [
    {
      id: "lead-1",
      chapterEn: "Chapter 1 · Crisis Command",
      chapterAr: "الفصل ١ · قيادة الأزمات",
      titleEn: "Severe Weather & Cyclone Grid Mobilization",
      titleAr: "استجابة الشبكة للأنواء المناخية والطوارئ",
      minutes: 25,
      bodyEn: "Coordinate emergency dispatch teams, mobile generators, and safety stand-downs during severe weather alerts across Oman governorates.",
      bodyAr: "تنسيق فرق الطوارئ والمولدات المتنقلة وإجراءات السلامة خلال التنبيهات المناخية عبر محافظات السلطنة.",
    },
    {
      id: "lead-2",
      chapterEn: "Chapter 2 · Team Wellbeing",
      chapterAr: "الفصل ٢ · إدارة الفرق",
      titleEn: "Shift Fatigue Management & AME Approvals",
      titleAr: "إدارة إجهاد المناوبات واعتمادات Oracle AME",
      minutes: 20,
      bodyEn: "Monitor field overtime caps (max 12h/week in normal operations), balance standby rosters, and review leave requests within 24h SLA.",
      bodyAr: "مراقبة سقف العمل الإضافي الميداني وتوازن جداول المناوبات واعتماد طلبات الإجازات ضمن مهلة الخدمة.",
    },
  ],
};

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
  const [completedLessons, setCompletedLessons] = useState<Record<string, string[]>>({});
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);
  const [activeLessonIdx, setActiveLessonIdx] = useState(0);
  const [certCourse, setCertCourse] = useState<Course | null>(null);

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem("nedc.lms.progress");
      if (saved) setCompletedLessons(JSON.parse(saved));
    } catch {}
  }, []);

  const markLessonDone = (course: Course, lessonId: string) => {
    const lessons = CURRICULUM[course.id] || [];
    const prev = completedLessons[course.id] || [];
    const updatedList = prev.includes(lessonId) ? prev : [...prev, lessonId];
    const nextMap = { ...completedLessons, [course.id]: updatedList };
    setCompletedLessons(nextMap);
    try { localStorage.setItem("nedc.lms.progress", JSON.stringify(nextMap)); } catch {}

    if (activeLessonIdx + 1 < lessons.length) {
      setActiveLessonIdx(activeLessonIdx + 1);
    } else {
      setActiveCourse(null);
      setCertCourse(course);
    }
  };

  const openCourse = (c: Course) => {
    if (!enrolled.includes(c.id)) enroll(c.id);
    setActiveCourse(c);
    setActiveLessonIdx(0);
  };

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
                  {(() => {
                    const lessons = CURRICULUM[c.id] || [];
                    const done = (completedLessons[c.id] || []).length;
                    const pct = lessons.length ? Math.round((done / lessons.length) * 100) : 0;
                    const finished = lessons.length > 0 && done >= lessons.length;
                    return (
                      <div className="space-y-3">
                        {lessons.length > 0 && (
                          <div className="space-y-1">
                            <div className="flex justify-between text-[11px] text-slate-500">
                              <span>{lessons.length} {L("lessons", "دروس")}</span>
                              <span className="font-semibold text-navy">{pct}%</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                              <div className={`h-full rounded-full transition-all ${finished ? "bg-emerald-500" : "bg-brand-500"}`} style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        )}
                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                          <span className="text-[11.5px] text-slate-400">
                            {finished ? L("Completed", "مكتملة") : isEnrolled ? L("Enrolled in OLM", "مسجل في OLM") : L("NEDC LMS", "منصة التعلم")}
                          </span>
                          <div className="flex items-center gap-2">
                            {finished && (
                              <button onClick={() => setCertCourse(c)} className="btn-ghost !py-1.5 !px-3 text-xs text-emerald-700 border-emerald-200 bg-emerald-50">
                                <Award size={14} /> {L("Certificate", "الشهادة")}
                              </button>
                            )}
                            <button onClick={() => openCourse(c)} className="btn-primary !py-1.5 !px-3 text-xs">
                              <Play size={13} /> {finished ? L("Review", "مراجعة") : done > 0 ? L("Continue Course", "متابعة الدورة") : L("Start Course", "بدء الدورة")}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Interactive LMS Course Player Modal */}
      {activeCourse && (
        <div className="modal-backdrop" onClick={() => setActiveCourse(null)}>
          <div className="modal w-full max-w-4xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 py-4 bg-navy text-white flex items-center justify-between">
              <div>
                <div className="text-[11px] text-white/60 mono">{activeCourse.code}</div>
                <div className="font-bold text-base">{ar ? activeCourse.titleAr : activeCourse.titleEn}</div>
              </div>
              <button onClick={() => setActiveCourse(null)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"><X size={18} /></button>
            </div>
            {(() => {
              const lessons = CURRICULUM[activeCourse.id] || [];
              const cur = lessons[activeLessonIdx] || lessons[0];
              const doneIds = completedLessons[activeCourse.id] || [];
              return (
                <div className="grid grid-cols-1 md:grid-cols-12 min-h-[360px]">
                  <div className="md:col-span-4 border-e border-slate-200 bg-slate-50 p-3 space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 pb-1">
                      {L("Chapters & Lessons", "الفصول والدروس")}
                    </div>
                    {lessons.map((ls, idx) => {
                      const isDone = doneIds.includes(ls.id);
                      const isActive = idx === activeLessonIdx;
                      return (
                        <button
                          key={ls.id}
                          onClick={() => setActiveLessonIdx(idx)}
                          className={`w-full text-start p-2.5 rounded-xl border text-xs transition flex items-start gap-2 ${
                            isActive ? "bg-white border-brand-400 shadow-xs" : "border-transparent hover:bg-white/80"
                          }`}
                        >
                          {isDone ? <CheckCircle2 size={15} className="text-emerald-600 shrink-0 mt-0.5" /> : <Circle size={15} className="text-slate-300 shrink-0 mt-0.5" />}
                          <div className="min-w-0">
                            <div className="text-[10px] text-slate-400">{ar ? ls.chapterAr : ls.chapterEn}</div>
                            <div className="font-semibold text-navy leading-snug">{ar ? ls.titleAr : ls.titleEn}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="md:col-span-8 p-6 flex flex-col justify-between space-y-4">
                    {cur && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="chip bg-brand-50 text-brand-700 text-[10px]">{ar ? cur.chapterAr : cur.chapterEn}</span>
                          <span className="text-xs text-slate-400 flex items-center gap-1"><Clock size={12} /> {cur.minutes} min</span>
                        </div>
                        <h3 className="text-lg font-bold text-navy">{ar ? cur.titleAr : cur.titleEn}</h3>
                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700 leading-relaxed">
                          {ar ? cur.bodyAr : cur.bodyEn}
                        </div>
                      </div>
                    )}

                    <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                      <span className="text-xs text-slate-500">
                        {L(`Lesson ${activeLessonIdx + 1} of ${lessons.length}`, `الدرس ${activeLessonIdx + 1} من ${lessons.length}`)}
                      </span>
                      {cur && (
                        <button onClick={() => markLessonDone(activeCourse, cur.id)} className="btn-primary text-xs">
                          <CheckCircle2 size={14} />
                          {activeLessonIdx + 1 < lessons.length
                            ? L("Complete Lesson & Next", "إتمام الدرس والتالي")
                            : L("Complete Course & Get Certificate", "إتمام الدورة وإصدار الشهادة")}
                          <ChevronRight size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Certificate of Completion Modal */}
      {certCourse && (
        <div className="modal-backdrop" onClick={() => setCertCourse(null)}>
          <div className="modal w-full max-w-2xl p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="p-8 rounded-2xl border-4 border-double border-brand-500 bg-gradient-to-br from-white via-slate-50 to-brand-50/30 text-center space-y-4">
              <img src="/brand/nama-logo.png" alt="Nama" className="h-12 w-auto mx-auto object-contain" />
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-600">
                {L("Certificate of Completion", "شهادة إتمام دورة تدريبية")}
              </div>
              <div className="text-xs text-slate-500">{L("This certifies that", "تشهد شركة نماء لتوزيع الكهرباء بأن")}</div>
              <div className="text-2xl font-extrabold text-navy">{ar ? persona.nameAr : persona.nameEn}</div>
              <div className="text-xs text-slate-500">{persona.titleEn} · {persona.id}</div>
              <div className="text-xs text-slate-600 pt-1">{L("has successfully completed all modules & assessments of", "قد أتم بنجاح جميع وحدات ومتطلبات")}</div>
              <div className="text-lg font-bold text-brand-700">{ar ? certCourse.titleAr : certCourse.titleEn}</div>
              <div className="flex items-center justify-center gap-6 pt-3 text-[11px] text-slate-500">
                <span>{L("Credits:", "الساعات المعتمدة:")} <b>{certCourse.credits} CPD</b></span>
                <span>{L("Date:", "التاريخ:")} <b>{new Date().toISOString().slice(0, 10)}</b></span>
                <span className="mono">ID: CERT-{certCourse.id}-{persona.id}</span>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setCertCourse(null)} className="btn-ghost text-xs">{L("Close", "إغلاق")}</button>
              <button onClick={() => window.print()} className="btn-primary text-xs">
                <Printer size={14} /> {L("Print / Save PDF", "طباعة / حفظ PDF")}
              </button>
            </div>
          </div>
        </div>
      )}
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
