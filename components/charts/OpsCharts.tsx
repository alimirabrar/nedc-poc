"use client";
import React, { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ReferenceDot, LabelList,
} from "recharts";
import { CHART, SERIES, axisProps, ChartTooltip, DarkTooltip, Legend, Grad, ChartHeader, ClientOnly, CountUp, LiveBadge, RadialGauge } from "./Charts";

type LFn = (en: string, ar: string) => string;
const ANIM = { animationDuration: 1300, animationEasing: "ease-out" as const };

/* Ticking clock for "live" charts */
function useTick(ms: number) {
  const [t, setT] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setT((x) => x + 1), ms);
    return () => clearInterval(id);
  }, [ms]);
  return t;
}
/* deterministic pseudo-random so SSR/first paint is stable */
const rnd = (seed: number) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

/* ================= MANAGER CONSOLE: APPROVALS ================= */
const DAYS = ["16 Nov", "17", "18", "19", "20", "23", "24", "25", "26", "27", "30 Nov"];
const DAILY = DAYS.map((d, i) => ({
  d,
  approved: [14, 18, 11, 16, 9, 21, 17, 19, 15, 12, 6][i],
  rejected: [1, 2, 0, 1, 1, 2, 1, 0, 2, 1, 0][i],
}));

export function ApprovalsCharts({ L, ledger }: { L: LFn; ledger: { status: string; type?: string }[] }) {
  const liveApproved = ledger.filter((l) => l.status === "APPROVED").length;
  const liveRejected = ledger.filter((l) => l.status === "REJECTED").length;
  const livePending = ledger.filter((l) => l.status === "PENDING_APPROVAL").length;
  const mix = [
    { name: L("Approved", "معتمدة"), value: 158 + liveApproved, color: CHART.teal },
    { name: L("Pending", "قيد الانتظار"), value: 7 + livePending, color: CHART.blue },
    { name: L("Rejected", "مرفوضة"), value: 11 + liveRejected, color: CHART.red },
  ];
  const total = mix.reduce((a, m) => a + m.value, 0);
  const daily = DAILY.map((d, i) => (i === DAILY.length - 1 ? { ...d, approved: d.approved + liveApproved, rejected: d.rejected + liveRejected } : d));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
      <div className="panel p-5 lg:col-span-2 animate-fadeUp">
        <ChartHeader
          title={L("Decisions per Working Day (Oracle AME)", "القرارات لكل يوم عمل (Oracle AME)")}
          sub={L("Last 11 working days. Today updates as you approve or reject.", "آخر 11 يوم عمل. يتحدث اليوم مباشرة مع كل اعتماد أو رفض.")}
          right={<LiveBadge text={L("Live", "مباشر")} />}
        />
        <ClientOnly height={210}>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={daily} margin={{ top: 8, right: 4, left: -26, bottom: 0 }} barCategoryGap="26%">
              <CartesianGrid vertical={false} stroke={CHART.grid} />
              <XAxis dataKey="d" {...axisProps} />
              <YAxis allowDecimals={false} {...axisProps} />
              <Tooltip cursor={{ fill: "rgba(239,56,67,0.06)" }} content={<ChartTooltip />} />
              <Bar dataKey="approved" stackId="a" name={L("Approved", "معتمدة")} fill={CHART.teal} stroke="#fff" strokeWidth={1} {...ANIM} />
              <Bar dataKey="rejected" stackId="a" name={L("Rejected", "مرفوضة")} fill={CHART.red} radius={[4, 4, 0, 0]} stroke="#fff" strokeWidth={1} {...ANIM} />
            </BarChart>
          </ResponsiveContainer>
        </ClientOnly>
        <div className="mt-2"><Legend items={[{ label: L("Approved", "معتمدة"), color: CHART.teal }, { label: L("Rejected", "مرفوضة"), color: CHART.red }]} /></div>
      </div>

      <div className="panel p-5 animate-fadeUp">
        <ChartHeader title={L("November Decision Mix", "توزيع قرارات نوفمبر")} />
        <ClientOnly height={160}>
          <div className="relative h-[160px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={mix} dataKey="value" nameKey="name" innerRadius={50} outerRadius={70} paddingAngle={3} stroke="#fff" strokeWidth={2} cornerRadius={4} {...ANIM}>
                  {mix.map((d) => <Cell key={d.name} fill={d.color} />)}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <div className="text-[22px] font-bold text-navy"><CountUp value={total} /></div>
              <div className="text-[10px] text-slate-500">{L("requests", "طلب")}</div>
            </div>
          </div>
        </ClientOnly>
        <div className="space-y-1 mt-2">
          {mix.map((r) => (
            <div key={r.name} className="flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1.5 text-slate-600"><span className="w-2.5 h-2.5 rounded-[3px]" style={{ background: r.color }} />{r.name}</span>
              <span className="font-semibold tabular-nums text-slate-800">{r.value}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="panel p-5 animate-fadeUp flex flex-col items-center justify-between text-center">
        <div className="section-title self-start">{L("Approval SLA (≤ 24h)", "اتفاقية زمن الاعتماد (≤ 24 ساعة)")}</div>
        <RadialGauge value={97.6} decimals={1} size={140} stroke={12} color={CHART.teal} sub={L("within SLA", "ضمن الاتفاقية")} />
        <div className="grid grid-cols-2 gap-2 w-full text-[11px]">
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-2"><div className="text-slate-500">{L("Median", "الوسيط")}</div><div className="font-bold text-navy">2.8h</div></div>
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-2"><div className="text-slate-500">{L("Auto-routed", "توجيه آلي")}</div><div className="font-bold text-navy">100%</div></div>
        </div>
      </div>
    </div>
  );
}

/* ================= COMPLIANCE: POSTURE (matrix tab) ================= */
const POSTURE = [
  { area: "PDPL Privacy", v: 100 },
  { area: "Data Residency", v: 100 },
  { area: "Security & SIEM", v: 98 },
  { area: "EBS Integration", v: 100 },
  { area: "AI Governance", v: 97 },
  { area: "Scalability SLA", v: 100 },
  { area: "Arabic / UX", v: 96 },
  { area: "Lifecycle", v: 94 },
];

export function CompliancePosture({ L }: { L: LFn }) {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-5 gap-4">
      <div className="panel p-5 xl:col-span-3 animate-fadeUp flex flex-col">
        <ChartHeader
          title={L("Tender Requirement Coverage (NEDC/2026/146)", "تغطية متطلبات المناقصة (NEDC/2026/146)")}
          sub={L("Mandatory Technical Criteria (1.1–12.1) & Scope Specs (A–L)", "المعايير الفنية الإلزامية (1.1–12.1) ومواصفات النطاق (A–L)")}
        />
        <div className="flex-1 grid grid-cols-3 gap-2 place-items-center content-center pt-2">
          <RadialGauge value={11} max={11} suffix="" size={130} stroke={11} color={CHART.red} sub={L("of 11 sections", "من 11 قسماً")} label={L("Mandatory Req", "المتطلبات الإلزامية")} />
          <RadialGauge value={12} max={12} suffix="" size={130} stroke={11} color={CHART.blue} sub={L("A–L specs", "المواصفات A–L")} label={L("Scope of Work", "نطاق العمل")} />
          <RadialGauge value={50} max={50} suffix="%" size={130} stroke={11} color={CHART.teal} sub={L("of 50% tech", "من 50% فني")} label={L("Tech Weight", "الوزن الفني")} />
        </div>
      </div>
      <div className="panel p-5 xl:col-span-2 animate-fadeUp">
        <ChartHeader title={L("Compliance Posture by Domain", "مستوى الامتثال حسب المجال")} sub={L("Demonstrated readiness score, %", "درجة الجاهزية المثبتة %")} />
        <ClientOnly height={250}>
          <ResponsiveContainer width="100%" height={250}>
            <RadarChart data={POSTURE} outerRadius="72%">
              <PolarGrid stroke={CHART.grid} />
              <PolarAngleAxis dataKey="area" tick={{ fill: "#55554F", fontSize: 10 }} />
              <PolarRadiusAxis domain={[80, 100]} tick={false} axisLine={false} />
              <Tooltip content={<ChartTooltip unit="%" />} />
              <Radar name={L("Readiness", "الجاهزية")} dataKey="v" stroke={CHART.red} strokeWidth={2} fill={CHART.red} fillOpacity={0.22} dot={{ r: 3, fill: CHART.red }} {...ANIM} />
            </RadarChart>
          </ResponsiveContainer>
        </ClientOnly>
      </div>
    </div>
  );
}

/* ================= COMPLIANCE: SIEM ================= */
export function SiemCharts({ L, logs }: { L: LFn; logs: { severity: string; pdpl: string }[] }) {
  const tick = useTick(1500);
  const stream = useMemo(() => {
    const pts = [];
    for (let i = 0; i < 40; i++) {
      const k = tick + i;
      pts.push({ t: i, events: Math.round(38 + Math.sin(k / 4) * 9 + rnd(k) * 14), blocked: Math.round(rnd(k + 999) * 3) });
    }
    return pts;
  }, [tick]);
  const pdpl = useMemo(() => {
    const base: Record<string, number> = { MASKED: 412, REDACTED: 96, MINIMISED: 1288, "N/A": 2210 };
    logs.forEach((l) => { base[l.pdpl] = (base[l.pdpl] || 0) + 1; });
    return [
      { name: "Minimised", value: base.MINIMISED, color: SERIES[0] },
      { name: "Masked", value: base.MASKED, color: SERIES[1] },
      { name: "Redacted", value: base.REDACTED, color: SERIES[2] },
      { name: "No PII", value: base["N/A"], color: CHART.context },
    ];
  }, [logs]);
  const now = stream[stream.length - 1];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
      <div className="panel p-5 xl:col-span-2 animate-fadeUp">
        <ChartHeader
          title={L("Audit Events per Second", "أحداث التدقيق في الثانية")}
          sub={L("Immutable SIEM ingestion from all 9 architecture layers", "استقبال سجلات SIEM غير القابلة للتعديل من الطبقات التسع")}
          right={<div className="flex items-center gap-3"><div className="text-end"><div className="text-[22px] font-bold text-navy leading-none tabular-nums">{now.events}</div><div className="text-[10px] text-slate-500">{L("events/s now", "حدث/ث الآن")}</div></div><LiveBadge text={L("Streaming", "بث مباشر")} /></div>}
        />
        <ClientOnly height={200}>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={stream} margin={{ top: 6, right: 4, left: -26, bottom: 0 }}>
              <defs><Grad id="gSiem" color={CHART.red} from={0.4} /></defs>
              <CartesianGrid vertical={false} stroke={CHART.grid} />
              <XAxis dataKey="t" hide />
              <YAxis {...axisProps} domain={[0, 70]} />
              <Tooltip content={<ChartTooltip unit="/s" />} labelFormatter={() => ""} />
              <Area type="monotone" dataKey="events" name={L("Events", "الأحداث")} stroke={CHART.red} strokeWidth={2} fill="url(#gSiem)" isAnimationActive={false} dot={false} />
              <Area type="step" dataKey="blocked" name={L("Guardrail blocks", "حظر الحماية")} stroke={CHART.ink} strokeWidth={1.5} fill="none" isAnimationActive={false} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </ClientOnly>
        <div className="mt-2"><Legend items={[{ label: L("Audit events", "أحداث التدقيق"), color: CHART.red }, { label: L("Guardrail blocks", "حالات الحظر"), color: CHART.ink }]} /></div>
      </div>

      <div className="panel p-5 animate-fadeUp">
        <ChartHeader title={L("PDPL Handling of Personal Data", "معالجة البيانات الشخصية وفق PDPL")} sub={L("Events this month by privacy treatment", "أحداث الشهر حسب معالجة الخصوصية")} />
        <ClientOnly height={170}>
          <ResponsiveContainer width="100%" height={170}>
            <BarChart data={pdpl} layout="vertical" margin={{ top: 0, right: 44, left: 0, bottom: 0 }} barCategoryGap="24%">
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" width={78} {...axisProps} tick={{ fill: "#40403C", fontSize: 11 }} />
              <Tooltip cursor={{ fill: "rgba(239,56,67,0.06)" }} content={<ChartTooltip />} />
              <Bar dataKey="value" name={L("Events", "الأحداث")} radius={[0, 4, 4, 0]} {...ANIM}>
                {pdpl.map((d) => <Cell key={d.name} fill={d.color} />)}
                <LabelList dataKey="value" position="right" formatter={(v: number) => v.toLocaleString()} style={{ fill: "#40403C", fontSize: 11, fontWeight: 600 }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ClientOnly>
        <div className="text-[11px] text-emerald-700 font-semibold mt-2 flex items-center gap-1">✓ {L("0 unmasked PII exposures", "0 حالات كشف لبيانات شخصية غير مقنّعة")}</div>
      </div>
    </div>
  );
}

/* ================= COMPLIANCE: LOAD SIMULATOR ================= */
const LOAD_POINTS = Array.from({ length: 24 }, (_, i) => 200 + i * 100);
export function LoadCurve({ L, simUsers }: { L: LFn; simUsers: number }) {
  const data = LOAD_POINTS.map((u) => ({
    u,
    query: +(0.35 + (u / 1300) * 0.45).toFixed(2),
    txn: +(0.75 + (u / 1300) * 0.85).toFixed(2),
    pods: Math.min(8, Math.max(2, Math.ceil(u / 325))),
  }));
  const q = +(0.35 + (simUsers / 1300) * 0.45).toFixed(2);
  const t = +(0.75 + (simUsers / 1300) * 0.85).toFixed(2);
  const pods = Math.min(8, Math.max(2, Math.ceil(simUsers / 325)));

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
      <div className="xl:col-span-2 rounded-xl border border-slate-200 p-4 bg-white">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div>
            <div className="text-[13px] font-semibold text-navy">{L("Response Time vs Concurrent Users", "زمن الاستجابة مقابل المستخدمين المتزامنين")}</div>
            <div className="text-[11px] text-slate-500">{L("Dashed lines are the RFP SLA ceilings. The marker follows the slider.", "الخطوط المتقطعة هي حدود الاتفاقية. المؤشر يتبع شريط التمرير.")}</div>
          </div>
        </div>
        <ClientOnly height={250}>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke={CHART.grid} />
              <XAxis dataKey="u" type="number" domain={[200, 2500]} ticks={[200, 650, 1300, 1950, 2500]} {...axisProps} tickFormatter={(v) => v.toLocaleString()} />
              <YAxis {...axisProps} domain={[0, 5.5]} ticks={[0, 1, 2, 3, 4, 5]} unit="s" />
              <ReferenceLine y={3} stroke={CHART.blue} strokeDasharray="4 4" label={{ value: L("Query SLA 3s", "حد الاستعلام 3ث"), position: "insideTopLeft", fill: CHART.blue, fontSize: 10 }} />
              <ReferenceLine y={5} stroke={CHART.red} strokeDasharray="4 4" label={{ value: L("Transaction SLA 5s", "حد المعاملة 5ث"), position: "insideTopLeft", fill: CHART.red, fontSize: 10 }} />
              <ReferenceLine x={1300} stroke={CHART.context} label={{ value: L("Tender 1,300", "المطلوب 1,300"), position: "insideBottomRight", fill: CHART.axis, fontSize: 10 }} />
              <ReferenceLine x={simUsers} stroke={CHART.ink} strokeOpacity={0.35} />
              <Tooltip content={<ChartTooltip unit="s" />} labelFormatter={(v) => `${Number(v).toLocaleString()} users`} />
              <Line type="monotone" dataKey="query" name={L("Data query", "استعلام البيانات")} stroke={CHART.blue} strokeWidth={2} dot={false} {...ANIM} />
              <Line type="monotone" dataKey="txn" name={L("EBS transaction", "معاملة EBS")} stroke={CHART.red} strokeWidth={2} dot={false} {...ANIM} />
              <ReferenceDot x={simUsers} y={q} r={6} fill={CHART.blue} stroke="#fff" strokeWidth={2} />
              <ReferenceDot x={simUsers} y={t} r={6} fill={CHART.red} stroke="#fff" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </ClientOnly>
        <div className="mt-1"><Legend items={[{ label: L("Data query", "استعلام البيانات"), color: CHART.blue }, { label: L("EBS transaction", "معاملة EBS"), color: CHART.red }]} /></div>
      </div>

      <div className="rounded-xl border border-slate-200 p-4 bg-white flex flex-col">
        <div className="text-[13px] font-semibold text-navy">{L("Kubernetes Autoscaling", "التوسع التلقائي للحاويات")}</div>
        <div className="text-[11px] text-slate-500 mb-2">{L("Active AI orchestrator pods (Oman region)", "الحاويات النشطة لمنسق الذكاء الاصطناعي")}</div>
        <div className="flex items-end gap-1.5 h-[120px] mt-2">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="flex-1 rounded-t-md transition-all duration-500" style={{ height: `${40 + i * 8}%`, background: i < pods ? CHART.red : "#F1F1EE", boxShadow: i < pods ? "0 4px 12px -4px rgba(239,56,67,.6)" : "none" }} />
          ))}
        </div>
        <div className="flex justify-between text-[10px] text-slate-400 mt-1"><span>Pod 1</span><span>Pod 8</span></div>
        <div className="mt-auto pt-4 grid grid-cols-2 gap-2 text-[11px]">
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-2"><div className="text-slate-500">{L("Active pods", "حاويات نشطة")}</div><div className="text-lg font-bold text-navy tabular-nums">{pods} / 8</div></div>
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-2"><div className="text-slate-500">{L("SLA headroom", "هامش الاتفاقية")}</div><div className="text-lg font-bold text-emerald-600 tabular-nums">{Math.round((1 - t / 5) * 100)}%</div></div>
        </div>
      </div>
    </div>
  );
}

/* ================= INTEGRATIONS ================= */
export function IntegrationCharts({
  L, systems, selected,
}: { L: LFn; systems: { id: number; short: string; latencyMs: number }[]; selected: { id: number; short: string; latencyMs: number } }) {
  const tick = useTick(1000);
  const stream = useMemo(() => {
    const pts = [];
    for (let i = 0; i < 45; i++) {
      const k = tick + i + selected.id * 100;
      const spike = rnd(k * 3) > 0.94 ? 0.35 : 0;
      pts.push({ t: i, ms: Math.round(selected.latencyMs * (0.82 + rnd(k) * 0.3 + spike)) });
    }
    return pts;
  }, [tick, selected.id, selected.latencyMs]);
  const p95 = Math.round([...stream].sort((a, b) => a.ms - b.ms)[Math.floor(stream.length * 0.95)].ms);
  const throughput = useMemo(
    () => Array.from({ length: 24 }, (_, h) => {
      const work = h >= 7 && h <= 15 ? 1 : h >= 16 && h <= 20 ? 0.45 : 0.12;
      return { h: `${String(h).padStart(2, "0")}:00`, calls: Math.round(220 + work * 2600 + rnd(h + 7) * 260) };
    }),
    []
  );
  const totalCalls = throughput.reduce((a, b) => a + b.calls, 0);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
      <div className="panel p-5 xl:col-span-2 animate-fadeUp">
        <ChartHeader
          title={<>{L("Live Latency", "زمن الاستجابة المباشر")}: <span className="text-brand-600">{selected.short}</span></>}
          sub={L("Round-trip through API Gateway and OIC adapter, last 45 seconds", "الرحلة الكاملة عبر بوابة الواجهات ومهايئ OIC، آخر 45 ثانية")}
          right={
            <div className="flex items-center gap-3">
              <div className="text-end"><div className="text-[22px] font-bold text-navy leading-none tabular-nums">{stream[stream.length - 1].ms}<span className="text-xs text-slate-500 font-normal"> ms</span></div><div className="text-[10px] text-slate-500">p95 {p95} ms</div></div>
              <LiveBadge text={L("Live", "مباشر")} />
            </div>
          }
        />
        <ClientOnly height={200}>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={stream} margin={{ top: 6, right: 4, left: 0, bottom: 0 }}>
              <defs><Grad id="gIntLat" color={CHART.red} from={0.4} /></defs>
              <CartesianGrid vertical={false} stroke={CHART.grid} />
              <XAxis dataKey="t" hide />
              <YAxis {...axisProps} width={52} unit=" ms" domain={[0, Math.ceil((selected.latencyMs * 1.8) / 50) * 50]} />
              <ReferenceLine y={selected.latencyMs * 1.5} stroke={CHART.warn} strokeDasharray="4 4" label={{ value: L("Alert threshold", "حد التنبيه"), position: "insideTopRight", fill: CHART.warn, fontSize: 10 }} />
              <Tooltip content={<ChartTooltip unit=" ms" />} labelFormatter={() => ""} />
              <Area type="monotone" dataKey="ms" name={L("Latency", "زمن الاستجابة")} stroke={CHART.red} strokeWidth={2} fill="url(#gIntLat)" isAnimationActive={false} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </ClientOnly>
      </div>

      <div className="panel p-5 animate-fadeUp">
        <ChartHeader title={L("Average Latency by System", "متوسط زمن الاستجابة لكل نظام")} sub={L("All 6 groups well under the 3s SLA", "جميع الأنظمة الست أقل بكثير من حد 3 ثوانٍ")} />
        <ClientOnly height={220}>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={systems} layout="vertical" margin={{ top: 0, right: 48, left: 0, bottom: 0 }} barCategoryGap="22%">
              <XAxis type="number" hide domain={[0, "dataMax + 80"]} />
              <YAxis type="category" dataKey="short" width={92} {...axisProps} tick={{ fill: "#40403C", fontSize: 11 }} />
              <Tooltip cursor={{ fill: "rgba(239,56,67,0.06)" }} content={<ChartTooltip unit=" ms" />} />
              <Bar dataKey="latencyMs" name={L("Avg latency", "متوسط الزمن")} radius={[0, 4, 4, 0]} {...ANIM}>
                {systems.map((s) => <Cell key={s.id} fill={s.id === selected.id ? CHART.red : "#D0D0CB"} />)}
                <LabelList dataKey="latencyMs" position="right" formatter={(v: number) => `${v} ms`} style={{ fill: "#40403C", fontSize: 11, fontWeight: 600 }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ClientOnly>
      </div>

      <div className="panel p-5 xl:col-span-3 animate-fadeUp">
        <ChartHeader
          title={L("Integration Calls, Last 24 Hours", "نداءات التكامل خلال آخر 24 ساعة")}
          sub={L("All systems combined. Peak follows the 07:00–15:00 shift pattern.", "جميع الأنظمة مجتمعة. الذروة تتبع نمط مناوبة 07:00–15:00.")}
          right={<div className="text-end"><div className="text-[22px] font-bold text-navy leading-none"><CountUp value={totalCalls} /></div><div className="text-[10px] text-emerald-700 mt-1">{L("99.98% success · 0 data-residency breaches", "نجاح 99.98% · 0 خروقات للإقامة السيادية")}</div></div>}
        />
        <ClientOnly height={180}>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={throughput} margin={{ top: 6, right: 4, left: -14, bottom: 0 }} barCategoryGap="18%">
              <defs>
                <linearGradient id="gThr" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={CHART.red} />
                  <stop offset="100%" stopColor={CHART.redDark} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke={CHART.grid} />
              <XAxis dataKey="h" {...axisProps} interval={2} />
              <YAxis {...axisProps} tickFormatter={(v) => `${(v / 1000).toFixed(1)}k`} />
              <Tooltip cursor={{ fill: "rgba(239,56,67,0.06)" }} content={<ChartTooltip />} />
              <Bar dataKey="calls" name={L("API calls", "النداءات")} fill="url(#gThr)" radius={[4, 4, 0, 0]} {...ANIM} />
            </BarChart>
          </ResponsiveContainer>
        </ClientOnly>
      </div>
    </div>
  );
}

/* ================= AI X-RAY (dark panel) ================= */
const LAYER_SHORT = ["Ingress", "IAM", "NLP", "Orchestr.", "RAG", "Gateway", "OIC/ISG", "EBS", "SIEM"];
const LAYER_WEIGHT = [0.03, 0.05, 0.1, 0.34, 0.16, 0.04, 0.1, 0.15, 0.03];

export function XRayCharts({
  L, latencyMs, confidence, trace, runId,
}: { L: LFn; latencyMs?: number; confidence?: number; trace?: { layer: number; status: string }[]; runId?: number }) {
  const total = latencyMs || 0;
  const data = LAYER_SHORT.map((name, i) => {
    const step = trace?.find((t) => t.layer === i + 1);
    const on = step && step.status !== "skipped";
    return { name, ms: on && total ? Math.max(4, Math.round(total * LAYER_WEIGHT[i])) : 0, blocked: step?.status === "blocked" };
  });
  const conf = Math.round((confidence ?? 0.96) * 100);
  if (!total) {
    return (
      <div className="rounded-lg border border-dashed border-slate-700 bg-slate-950/30 p-3 flex items-center gap-3">
        <div className="flex items-end gap-1 h-8">
          {[40, 70, 30, 90, 55, 75, 45].map((h, i) => (
            <span key={i} className="w-1.5 rounded-sm bg-brand-500/40 animate-pulse" style={{ height: `${h}%`, animationDelay: `${i * 120}ms` }} />
          ))}
        </div>
        <div className="text-[11px] text-slate-400">{L("Response analytics appear here: AI confidence and latency for each of the 9 layers. Run a demo scenario to see them.", "تظهر هنا تحليلات الاستجابة: ثقة الذكاء الاصطناعي وزمن كل طبقة من الطبقات التسع. شغّل سيناريو لعرضها.")}</div>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-5 gap-2">
      <div className="col-span-2 rounded-lg border border-slate-800 bg-slate-950/40 p-2 flex flex-col items-center justify-center">
        <RadialGauge value={total ? conf : 0} size={104} stroke={9} color={conf >= 85 ? "#34D399" : conf >= 70 ? "#FBBF24" : "#F87171"} track="#1E1F1C" sub={L("confidence", "الثقة")} dark />
        <div className="text-[10px] text-slate-400 -mt-1">{total ? `${total.toLocaleString()} ms ${L("end-to-end", "إجمالي")}` : L("awaiting query", "بانتظار استفسار")}</div>
      </div>
      <div className="col-span-3 rounded-lg border border-slate-800 bg-slate-950/40 p-2">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">{L("Latency by layer", "الزمن لكل طبقة")}</div>
        <ClientOnly height={118}>
          <ResponsiveContainer width="100%" height={118}>
            <BarChart key={runId} data={data} margin={{ top: 4, right: 0, left: -30, bottom: 0 }} barCategoryGap="18%">
              <XAxis dataKey="name" tick={{ fill: "#8F8F89", fontSize: 8 }} tickLine={false} axisLine={false} interval={0} angle={-35} textAnchor="end" height={30} />
              <YAxis tick={{ fill: "#6F6F69", fontSize: 9 }} tickLine={false} axisLine={false} />
              <Tooltip cursor={{ fill: "rgba(255,255,255,0.04)" }} content={<DarkTooltip unit=" ms" />} />
              <Bar dataKey="ms" name={L("Latency", "الزمن")} radius={[3, 3, 0, 0]} animationDuration={900}>
                {data.map((d) => <Cell key={d.name} fill={d.blocked ? "#F87171" : CHART.red} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ClientOnly>
      </div>
    </div>
  );
}
