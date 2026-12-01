"use client";
import React, { useMemo } from "react";
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ReferenceArea, LabelList,
} from "recharts";
import { CHART, SERIES, axisProps, ChartTooltip, Legend, Grad, ChartHeader, ClientOnly, CountUp, LiveBadge, RadialGauge } from "./Charts";

type LFn = (en: string, ar: string) => string;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ANIM = { animationDuration: 1300, animationEasing: "ease-out" as const };

/* ================= EMPLOYEE ================= */
const MY_REQUESTS = [1, 2, 1, 0, 2, 1, 1, 2, 1, 2, 1].map((v, i) => ({ m: MONTHS[i], requests: v }));
const MY_TURNAROUND = [9.1, 8.4, 7.2, 6.1, 5.0, 4.4, 3.9, 3.6, 3.3, 3.1, 3.0].map((v, i) => ({ m: MONTHS[i], hours: v }));

export function EmployeeCharts({ L }: { L: LFn }) {
  const leave = [
    { name: L("Taken", "مستهلكة"), value: 7.5, color: CHART.red },
    { name: L("Remaining", "متبقية"), value: 22.5, color: "#F1F1EE" },
  ];
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="panel p-5 animate-fadeUp">
        <ChartHeader title={L("Annual Leave Balance", "رصيد الإجازة السنوية")} sub={L("2026 entitlement: 30 days", "الاستحقاق لعام 2026: 30 يوماً")} />
        <ClientOnly height={190}>
          <div className="relative h-[190px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={leave} dataKey="value" innerRadius={62} outerRadius={84} startAngle={90} endAngle={-270} paddingAngle={2} stroke="none" cornerRadius={6} {...ANIM}>
                  {leave.map((d) => <Cell key={d.name} fill={d.color} />)}
                </Pie>
                <Tooltip content={<ChartTooltip unit={L(" days", " يوم")} />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <div className="text-[28px] font-bold text-navy tracking-tight"><CountUp value={22.5} decimals={1} /></div>
              <div className="text-[11px] text-slate-500">{L("days remaining", "يوم متبقٍ")}</div>
            </div>
          </div>
        </ClientOnly>
        <Legend items={[{ label: L("Taken 7.5d", "مستهلكة 7.5"), color: CHART.red }, { label: L("Remaining 22.5d", "متبقية 22.5"), color: "#D0D0CB" }]} />
      </div>

      <div className="panel p-5 animate-fadeUp">
        <ChartHeader title={L("My Self-Service Requests", "طلباتي عبر الخدمة الذاتية")} sub={L("14 completed in 2026, by month", "14 طلباً مكتملاً في 2026 حسب الشهر")} />
        <ClientOnly height={210}>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={MY_REQUESTS} margin={{ top: 8, right: 4, left: -28, bottom: 0 }} barCategoryGap="28%">
              <CartesianGrid vertical={false} stroke={CHART.grid} />
              <XAxis dataKey="m" {...axisProps} />
              <YAxis allowDecimals={false} {...axisProps} />
              <Tooltip cursor={{ fill: "rgba(239,56,67,0.06)" }} content={<ChartTooltip />} />
              <Bar dataKey="requests" name={L("Requests", "الطلبات")} fill={CHART.red} radius={[4, 4, 0, 0]} {...ANIM} />
            </BarChart>
          </ResponsiveContainer>
        </ClientOnly>
      </div>

      <div className="panel p-5 animate-fadeUp">
        <ChartHeader
          title={L("Approval Turnaround (Oracle AME)", "زمن الاعتماد (Oracle AME)")}
          sub={L("Average hours from submit to approved", "متوسط الساعات من التقديم إلى الاعتماد")}
          right={<span className="chip bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">↓ 67%</span>}
        />
        <ClientOnly height={210}>
          <ResponsiveContainer width="100%" height={210}>
            <AreaChart data={MY_TURNAROUND} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
              <defs><Grad id="gEmpTat" color={CHART.red} /></defs>
              <CartesianGrid vertical={false} stroke={CHART.grid} />
              <XAxis dataKey="m" {...axisProps} />
              <YAxis {...axisProps} unit="h" />
              <Tooltip content={<ChartTooltip unit="h" />} />
              <Area type="monotone" dataKey="hours" name={L("Avg turnaround", "متوسط الزمن")} stroke={CHART.red} strokeWidth={2} fill="url(#gEmpTat)" dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }} {...ANIM} />
            </AreaChart>
          </ResponsiveContainer>
        </ClientOnly>
      </div>
    </div>
  );
}

/* ================= LINE MANAGER ================= */
const FORECAST = MONTHS.map((m, i) => {
  // seasonal absence % by grid region: Ramadan (Feb–Mar) and summer (Jul–Aug) peaks
  const season = [0.2, 0.75, 0.85, 0.3, 0.25, 0.45, 1, 0.95, 0.4, 0.25, 0.3, 0.6][i];
  return {
    m,
    muscat: +(5 + season * 7).toFixed(1),
    sohar: +(8 + season * 20).toFixed(1),
    nizwa: +(4 + season * 5).toFixed(1),
    rustaq: +(6 + season * 8).toFixed(1),
    _forecast: i >= 11,
  };
});
const TURNAROUND_TREND = MONTHS.slice(0, 11).map((m, i) => ({
  m,
  before: [8.9, 8.6, 9.2, 8.8, 8.7, 9.0, 9.4, 9.1, 8.8, 8.9, 8.8][i],
  ai: [8.7, 7.9, 6.8, 5.6, 4.7, 4.1, 3.6, 3.3, 3.1, 2.9, 2.8][i],
}));

export function ManagerCharts({ L }: { L: LFn }) {
  const regions = [
    { key: "muscat", label: "Muscat Grid", color: SERIES[0] },
    { key: "sohar", label: "Sohar Operations", color: SERIES[1] },
    { key: "nizwa", label: "Nizwa Substation", color: SERIES[2] },
    { key: "rustaq", label: "Rustaq & Ibri", color: SERIES[3] },
  ];
  return (
    <div className="grid grid-cols-1 xl:grid-cols-5 gap-4">
      <div className="panel p-5 xl:col-span-3 animate-fadeUp">
        <ChartHeader
          title={L("Seasonal Absence Forecast by Grid Region (2026)", "توقعات الغياب الموسمية حسب منطقة الشبكة (2026)")}
          sub={L("Predicted % of shift staff on leave. Shaded bands are Ramadan and summer peaks.", "النسبة المتوقعة لموظفي المناوبات في إجازة. المناطق المظللة لذروة رمضان والصيف.")}
          right={<span className="chip bg-brand-50 text-brand-800 text-[10px]">ML v2.4 · AUC 0.91</span>}
        />
        <ClientOnly height={260}>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={FORECAST} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke={CHART.grid} />
              <ReferenceArea x1="Feb" x2="Mar" fill={CHART.red} fillOpacity={0.05} label={{ value: L("Ramadan", "رمضان"), position: "insideTop", fill: CHART.axis, fontSize: 10 }} />
              <ReferenceArea x1="Jul" x2="Aug" fill={CHART.red} fillOpacity={0.05} label={{ value: L("Summer", "الصيف"), position: "insideTop", fill: CHART.axis, fontSize: 10 }} />
              <ReferenceLine y={25} stroke={CHART.warn} strokeDasharray="4 4" label={{ value: L("Standby threshold 25%", "حد الاحتياط 25%"), position: "insideTopRight", fill: CHART.warn, fontSize: 10 }} />
              <XAxis dataKey="m" {...axisProps} />
              <YAxis {...axisProps} unit="%" domain={[0, 32]} />
              <Tooltip content={<ChartTooltip unit="%" />} />
              {regions.map((r) => (
                <Line key={r.key} type="monotone" dataKey={r.key} name={r.label} stroke={r.color} strokeWidth={2} dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }} {...ANIM} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </ClientOnly>
        <div className="mt-2"><Legend items={regions.map((r) => ({ label: r.label, color: r.color }))} /></div>
      </div>

      <div className="panel p-5 xl:col-span-2 animate-fadeUp">
        <ChartHeader
          title={L("Approval Turnaround: Before vs With AI", "زمن الاعتماد: قبل وبعد الذكاء الاصطناعي")}
          sub={L("Average hours per request, my team", "متوسط الساعات لكل طلب لفريقي")}
          right={<span className="chip bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">↓ 68%</span>}
        />
        <ClientOnly height={260}>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={TURNAROUND_TREND} margin={{ top: 10, right: 8, left: -24, bottom: 0 }}>
              <defs><Grad id="gMgrAi" color={CHART.red} from={0.3} /></defs>
              <CartesianGrid vertical={false} stroke={CHART.grid} />
              <XAxis dataKey="m" {...axisProps} />
              <YAxis {...axisProps} unit="h" />
              <Tooltip content={<ChartTooltip unit="h" />} />
              <Area type="monotone" dataKey="before" name={L("Manual (2025 baseline)", "يدوي (أساس 2025)")} stroke={CHART.context} strokeDasharray="5 4" strokeWidth={2} fill="none" dot={false} {...ANIM} />
              <Area type="monotone" dataKey="ai" name={L("With AI assistant", "مع المساعد الذكي")} stroke={CHART.red} strokeWidth={2} fill="url(#gMgrAi)" dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }} {...ANIM} />
            </AreaChart>
          </ResponsiveContainer>
        </ClientOnly>
        <div className="mt-2"><Legend items={[{ label: L("With AI assistant", "مع المساعد الذكي"), color: CHART.red }, { label: L("Manual baseline", "الأساس اليدوي"), color: CHART.context, dashed: true }]} /></div>
      </div>
    </div>
  );
}

/* ================= HR OPERATIONS ================= */
const WEEKLY = Array.from({ length: 12 }, (_, i) => {
  const total = Math.round(2100 + i * 95 + Math.sin(i * 1.3) * 140);
  const rate = 0.71 + (0.874 - 0.71) * (i / 11) + Math.sin(i) * 0.006;
  const ai = Math.round(total * rate);
  return { w: `W${36 + i}`, ai, human: total - ai, rate: +(rate * 100).toFixed(1) };
});
const INTENTS = [
  { name: "Leave balance & request", v: 4820 },
  { name: "Payslip & salary", v: 3610 },
  { name: "Certificates & letters", v: 2240 },
  { name: "Policy questions (RAG)", v: 1980 },
  { name: "Business trip / per-diem", v: 1270 },
  { name: "Training enrolment", v: 860 },
];

export function HrCharts({ L, unresolved }: { L: LFn; unresolved: { reason: string; status: string }[] }) {
  // 30-day history plus anything raised live in this demo session
  const reasons = useMemo(() => {
    const base: [string, number][] = [["Knowledge Gap", 18], ["Low-Confidence Intent", 11], ["RBAC Refusal", 6], ["EBS API Timeout", 4]];
    return base.map(([name, n], i) => ({ name, value: n + unresolved.filter((u) => u.reason === name).length, color: SERIES[i] }));
  }, [unresolved]);
  const total = reasons.reduce((a, r) => a + r.value, 0);
  const patched = 31 + unresolved.filter((u) => u.status !== "NEW").length;
  const pct = total ? Math.round((patched / total) * 100) : 100;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
      <div className="panel p-5 xl:col-span-2 animate-fadeUp">
        <ChartHeader
          title={L("AI Assistant vs HR Escalation: Weekly Volume", "المساعد الذكي مقابل التصعيد للموارد: الحجم الأسبوعي")}
          sub={L("Across ~1,300 employees. Governed self-service & automatic HR escalation (Spec F.4).", "عبر ~1,300 موظف. خدمة ذاتية محكومة وتصعيد آلي للموارد (المواصفة F.4).")}
          right={<LiveBadge text={L("Live from SIEM", "مباشر من SIEM")} />}
        />
        <ClientOnly height={260}>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={WEEKLY} margin={{ top: 10, right: 8, left: -10, bottom: 0 }}>
              <defs>
                <Grad id="gHrAi" color={CHART.red} from={0.55} to={0.12} />
                <Grad id="gHrHu" color={CHART.blue} from={0.4} to={0.1} />
              </defs>
              <CartesianGrid vertical={false} stroke={CHART.grid} />
              <XAxis dataKey="w" {...axisProps} />
              <YAxis {...axisProps} tickFormatter={(v) => `${(v / 1000).toFixed(1)}k`} />
              <Tooltip content={<ChartTooltip />} />
              <Area type="monotone" stackId="1" dataKey="ai" name={L("Resolved by AI", "حلّها المساعد الذكي")} stroke={CHART.red} strokeWidth={2} fill="url(#gHrAi)" {...ANIM} />
              <Area type="monotone" stackId="1" dataKey="human" name={L("Routed to HR agent", "حُوّلت لموظف الموارد")} stroke={CHART.blue} strokeWidth={2} fill="url(#gHrHu)" {...ANIM} />
            </AreaChart>
          </ResponsiveContainer>
        </ClientOnly>
        <div className="mt-2"><Legend items={[{ label: L("Resolved by AI", "حلّها المساعد الذكي"), color: CHART.red }, { label: L("Routed to HR agent", "حُوّلت لموظف الموارد"), color: CHART.blue }]} /></div>
      </div>

      <div className="panel p-5 animate-fadeUp">
        <ChartHeader title={L("Knowledge-Gap Loop", "حلقة سد الفجوات المعرفية")} sub={L("Unresolved queries by root cause, last 30 days plus live", "الأسئلة غير المجابة حسب السبب (مباشر)")} />
        <ClientOnly height={170}>
          <div className="relative h-[170px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={reasons} dataKey="value" nameKey="name" innerRadius={52} outerRadius={74} paddingAngle={3} stroke="#fff" strokeWidth={2} cornerRadius={4} {...ANIM}>
                  {reasons.map((d) => <Cell key={d.name} fill={d.color} />)}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <div className="text-[24px] font-bold text-navy"><CountUp value={pct} suffix="%" /></div>
              <div className="text-[10px] text-slate-500">{L("patched", "تمت معالجتها")}</div>
            </div>
          </div>
        </ClientOnly>
        <div className="space-y-1 mt-2">
          {reasons.map((r) => (
            <div key={r.name} className="flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1.5 text-slate-600"><span className="w-2.5 h-2.5 rounded-[3px]" style={{ background: r.color }} />{r.name}</span>
              <span className="font-semibold tabular-nums text-slate-800">{r.value}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="panel p-5 xl:col-span-3 animate-fadeUp">
        <ChartHeader title={L("Top Self-Service Intents (last 30 days)", "أكثر طلبات الخدمة الذاتية (آخر 30 يوماً)")} sub={L("Conversations recognised by the bilingual NLP pipeline", "المحادثات التي تعرّف عليها محرك اللغة ثنائي اللغة")} />
        <ClientOnly height={230}>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={INTENTS} layout="vertical" margin={{ top: 0, right: 48, left: 10, bottom: 0 }} barCategoryGap="22%">
              <defs>
                <linearGradient id="gIntent" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor={CHART.redDark} />
                  <stop offset="100%" stopColor={CHART.red} />
                </linearGradient>
              </defs>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" width={170} {...axisProps} tick={{ fill: "#40403C", fontSize: 11 }} />
              <Tooltip cursor={{ fill: "rgba(239,56,67,0.06)" }} content={<ChartTooltip />} />
              <Bar dataKey="v" name={L("Conversations", "المحادثات")} fill="url(#gIntent)" radius={[0, 4, 4, 0]} {...ANIM}>
                <LabelList dataKey="v" position="right" formatter={(v: number) => v.toLocaleString()} style={{ fill: "#40403C", fontSize: 11, fontWeight: 600 }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ClientOnly>
      </div>
    </div>
  );
}

/* ================= EXECUTIVE ================= */
const WORKFORCE_BY_STATUS = [
  { name: "Operations & Field", value: 640, color: SERIES[0] },
  { name: "Engineering & Grid", value: 410, color: SERIES[1] },
  { name: "Corporate & HR", value: 250, color: SERIES[2] },
];
const GOAL_ALIGNMENT = [
  { dept: "Grid Ops", score: 95 },
  { dept: "Distribution", score: 94 },
  { dept: "HR & Admin", score: 96 },
  { dept: "Finance", score: 92 },
  { dept: "HSE", score: 97 },
];
const ATTRITION_RISK = [
  { band: "Low Risk", count: 1118 },
  { band: "Moderate", count: 146 },
  { band: "Elevated (Advisory)", count: 36 },
];
const SENTIMENT_TREND = MONTHS.slice(0, 11).map((m, i) => ({ m, v: [71, 73, 74, 76, 77, 78, 79, 80, 81, 81, 82][i] }));

export function ExecutiveCharts({ L }: { L: LFn }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-4">
      <div className="panel p-5 xl:col-span-2 animate-fadeUp">
        <ChartHeader
          title={L("Employee Sentiment & Engagement Index (Spec C.4, G.2)", "مؤشر مشاعر وتفاعل الموظفين (المواصفة C.4, G.2)")}
          sub={L("Aggregated sentiment trend across conversational self-service & HR interactions", "اتجاه المشاعر المجمع عبر تفاعلات الخدمة الذاتية والموارد البشرية")}
          right={<div className="text-end"><div className="text-[22px] font-bold text-navy leading-none"><CountUp value={82} suffix="/100" /></div><div className="text-[10px] text-emerald-700 mt-1">{L("Positive trend", "اتجاه إيجابي")}</div></div>}
        />
        <ClientOnly height={240}>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={SENTIMENT_TREND} margin={{ top: 10, right: 8, left: -14, bottom: 0 }}>
              <defs><Grad id="gSav" color={CHART.red} from={0.45} /></defs>
              <CartesianGrid vertical={false} stroke={CHART.grid} />
              <XAxis dataKey="m" {...axisProps} />
              <YAxis {...axisProps} domain={[60, 100]} />
              <Tooltip content={<ChartTooltip formatter={(v: number) => `${v}/100`} />} />
              <Area type="monotone" dataKey="v" name={L("Engagement", "التفاعل")} stroke={CHART.red} strokeWidth={2.5} fill="url(#gSav)" dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }} animationDuration={1800} />
            </AreaChart>
          </ResponsiveContainer>
        </ClientOnly>
      </div>

      <div className="panel p-5 animate-fadeUp">
        <ChartHeader title={L("Workforce Planning Mix (Spec G.1)", "تخطيط القوى العاملة (G.1)")} sub={L("~1,300 employees (Sec 2.0)", "~1,300 موظف (البند 2.0)")} />
        <ClientOnly height={180}>
          <div className="relative h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={WORKFORCE_BY_STATUS} dataKey="value" nameKey="name" innerRadius={54} outerRadius={78} paddingAngle={3} stroke="#fff" strokeWidth={2} cornerRadius={4} {...ANIM}>
                  {WORKFORCE_BY_STATUS.map((d) => <Cell key={d.name} fill={d.color} />)}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <div className="text-[22px] font-bold text-navy"><CountUp value={1300} /></div>
              <div className="text-[10px] text-slate-500">{L("employees", "موظف")}</div>
            </div>
          </div>
        </ClientOnly>
        <div className="space-y-1 mt-2">
          {WORKFORCE_BY_STATUS.map((r) => (
            <div key={r.name} className="flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1.5 text-slate-600"><span className="w-2.5 h-2.5 rounded-[3px]" style={{ background: r.color }} />{r.name}</span>
              <span className="font-semibold tabular-nums text-slate-800">{r.value} · {Math.round((r.value / 1300) * 100)}%</span>
            </div>
          ))}
        </div>
      </div>

      <div className="panel p-5 animate-fadeUp flex flex-col items-center justify-between text-center">
        <div className="section-title mb-2 self-start">{L("Corporate KPI Alignment (Spec C.3)", "مواءمة مؤشرات الأداء (C.3)")}</div>
        <RadialGauge value={94.2} decimals={1} size={150} stroke={12} color={CHART.red} sub={L("aligned to corporate KPIs", "مرتبطة بأهداف الشركة")} />
        <div className="text-[11px] text-emerald-700 font-semibold mt-1">{L("Real-time KPI tracking active", "تتبع مؤشرات الأداء الفوري مفعّل")}</div>
      </div>

      <div className="panel p-5 xl:col-span-2 animate-fadeUp">
        <ChartHeader title={L("Goal Alignment by Directorate (Spec C.3)", "مواءمة الأهداف حسب المديرية (C.3)")} sub={L("Department KPIs aligned to NEDC corporate objectives", "مؤشرات الإدارات المتوافقة مع أهداف الشركة")} />
        <ClientOnly height={200}>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={GOAL_ALIGNMENT} margin={{ top: 18, right: 8, left: -22, bottom: 0 }} barCategoryGap="28%">
              <CartesianGrid vertical={false} stroke={CHART.grid} />
              <XAxis dataKey="dept" {...axisProps} />
              <YAxis {...axisProps} domain={[0, 100]} unit="%" />
              <Tooltip content={<ChartTooltip unit="%" />} />
              <Bar dataKey="score" name={L("Alignment", "المواءمة")} fill={CHART.teal} radius={[4, 4, 0, 0]} {...ANIM}>
                <LabelList dataKey="score" position="top" formatter={(v: number) => `${v}%`} style={{ fill: "#40403C", fontSize: 11, fontWeight: 600 }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ClientOnly>
      </div>

      <div className="panel p-5 xl:col-span-2 animate-fadeUp">
        <ChartHeader
          title={L("Predictive Attrition Risk Indicators (Req 6.1 · Advisory)", "مؤشرات مخاطر التسرب الوظيفي التنبؤية (المتطلب 6.1)")}
          sub={L("Governed decision-support bands across ~1,300 employees", "فئات استشارية لدعم القرار عبر ~1,300 موظف")}
        />
        <ClientOnly height={200}>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={ATTRITION_RISK} margin={{ top: 18, right: 8, left: -16, bottom: 0 }} barCategoryGap="34%">
              <CartesianGrid vertical={false} stroke={CHART.grid} />
              <XAxis dataKey="band" {...axisProps} />
              <YAxis allowDecimals={false} {...axisProps} />
              <Tooltip cursor={{ fill: "rgba(239,56,67,0.06)" }} content={<ChartTooltip />} />
              <Bar dataKey="count" name={L("Employees", "الموظفين")} fill={CHART.red} radius={[4, 4, 0, 0]} {...ANIM}>
                <LabelList dataKey="count" position="top" style={{ fill: "#40403C", fontSize: 11, fontWeight: 600 }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ClientOnly>
      </div>
    </div>
  );
}
