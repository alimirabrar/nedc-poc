"use client";
import React, { useState } from "react";
import {
  Lock, Cpu, Globe, KeyRound, Languages, BrainCircuit, BookOpen, Network, Cable, Database, ShieldCheck,
  Activity, Layers, Zap, ShieldAlert, Braces, Workflow,
} from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, CartesianGrid } from "recharts";
import type { Telemetry } from "@/lib/store";
import type { SessionState } from "@/lib/types";
import { useStore } from "@/lib/store";
import { CHART, ChartTooltip, ClientOnly, RadialGauge } from "@/components/charts/Charts";

interface TelemetryXRayProps {
  telemetry: Telemetry | null;
  session: SessionState | null;
}

type LFn = (en: string, ar: string) => string;

const LAYERS = [
  { num: 1, icon: Globe, short: "Ingress", name: "Channel & Ingress", sub: "Web/Mobile Portal · WAF & DDoS Filter" },
  { num: 2, icon: KeyRound, short: "IAM", name: "IAM & Identity Context", sub: "OIDC / OAuth 2.0 · FND User Context" },
  { num: 3, icon: Languages, short: "NLP", name: "Bilingual NLP Pipeline", sub: "Arabic (Omani) / English Dialect Normalizer" },
  { num: 4, icon: BrainCircuit, short: "Orchestr.", name: "AI Orchestrator & State", sub: "Llama 3.3 70B / Rule Machine & Guardrails" },
  { num: 5, icon: BookOpen, short: "RAG", name: "Governed In-Country RAG", sub: "Vector Index · Document Citation & Versioning" },
  { num: 6, icon: Network, short: "Gateway", name: "API Gateway (Oman Cloud)", sub: "mTLS · OAuth Token Exchange & Throttling" },
  { num: 7, icon: Cable, short: "OIC/ISG", name: "OIC / ISG Service Adapters", sub: "Oracle Integration Cloud & SOAP/REST ISG" },
  { num: 8, icon: Database, short: "EBS", name: "Oracle EBS HRMS R12.2", sub: "SSHR APIs & AME Workflow (Zero DB Mod)" },
  { num: 9, icon: ShieldCheck, short: "SIEM", name: "SIEM & PDPL Audit", sub: "Immutable Audit Log & PII Redaction" },
];
// Share of end-to-end latency per layer (same model as the analytics charts)
const LAYER_WEIGHT = [0.03, 0.05, 0.1, 0.34, 0.16, 0.04, 0.1, 0.15, 0.03];

type Tab = "pipeline" | "state" | "payloads";

/** Minimal JSON syntax highlighter (renders React spans, no HTML injection). */
function JsonView({ value }: { value: unknown }) {
  const text = JSON.stringify(value, null, 2) ?? "";
  const re = /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g;
  const out: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(<span key={k++} className="text-slate-400">{text.slice(last, m.index)}</span>);
    if (m[1]) {
      if (m[2]) {
        out.push(<span key={k++} className="text-sky-700">{m[1]}</span>);
        out.push(<span key={k++} className="text-slate-400">{m[2]}</span>);
      } else out.push(<span key={k++} className="text-emerald-700">{m[1]}</span>);
    } else if (m[3]) out.push(<span key={k++} className="text-violet-700">{m[3]}</span>);
    else if (m[4]) out.push(<span key={k++} className="text-amber-700">{m[4]}</span>);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(<span key={k++} className="text-slate-400">{text.slice(last)}</span>);
  return <pre dir="ltr" className="font-mono text-[11px] leading-[1.6] !whitespace-pre">{out}</pre>;
}

function Stat({ icon: Icon, label, value, caption, tone = "default" }: { icon: React.ElementType; label: string; value: React.ReactNode; caption?: string; tone?: "default" | "good" | "bad" }) {
  const toneCls = tone === "good" ? "text-emerald-600" : tone === "bad" ? "text-brand-600" : "text-navy";
  const iconCls = tone === "good" ? "text-emerald-600" : tone === "bad" ? "text-brand-600" : "text-slate-400";
  return (
    <div className="rounded-xl bg-white border border-slate-200/80 shadow-xs px-2 py-2 min-w-0">
      <div className="flex items-center gap-1 text-[10.5px] font-medium text-slate-500">
        <Icon size={11} className={`shrink-0 ${iconCls}`} />
        <span className="truncate">{label}</span>
      </div>
      <div className={`mt-1 text-[16px] font-semibold tabular-nums tracking-tight truncate ${toneCls}`}>{value}</div>
      {caption && <div className="text-[10px] text-slate-400 truncate">{caption}</div>}
    </div>
  );
}

/** Light-theme response analytics: confidence gauge + latency per layer. */
function XRayAnalytics({ L, telemetry, confidence }: { L: LFn; telemetry: Telemetry | null; confidence?: number }) {
  const total = telemetry?.latencyMs || 0;
  if (!total) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white/70 p-3 flex items-center gap-3">
        <div className="flex items-end gap-1 h-8 shrink-0">
          {[40, 70, 30, 90, 55, 75, 45].map((h, i) => (
            <span key={i} className="w-1.5 rounded-sm bg-brand-500/30 animate-pulse" style={{ height: `${h}%`, animationDelay: `${i * 120}ms` }} />
          ))}
        </div>
        <div className="text-[11.5px] text-slate-500 leading-relaxed">
          {L("Response analytics appear here: AI confidence and latency for each of the 9 layers. Run a demo scenario to see them.", "تظهر هنا تحليلات الاستجابة: ثقة الذكاء الاصطناعي وزمن كل طبقة من الطبقات التسع. شغّل سيناريو لعرضها.")}
        </div>
      </div>
    );
  }
  const data = LAYERS.map((l, i) => {
    const step = telemetry?.trace?.find((t) => t.layer === l.num);
    const on = step && step.status !== "skipped";
    return { name: l.short, ms: on ? Math.max(4, Math.round(total * LAYER_WEIGHT[i])) : 0, blocked: step?.status === "blocked" };
  });
  const conf = Math.round((confidence ?? 0.96) * 100);
  return (
    <div className="grid grid-cols-5 gap-2">
      <div className="col-span-2 rounded-xl bg-white border border-slate-200/80 shadow-xs p-2 flex flex-col items-center justify-center">
        <RadialGauge value={conf} size={104} stroke={9} color={conf >= 85 ? CHART.good : conf >= 70 ? CHART.warn : CHART.bad} track="#EEEEEA" sub={L("confidence", "الثقة")} />
        <div className="text-[10.5px] text-slate-500 -mt-1">{`${total.toLocaleString()} ms ${L("end-to-end", "إجمالي")}`}</div>
      </div>
      <div className="col-span-3 rounded-xl bg-white border border-slate-200/80 shadow-xs p-2.5">
        <div className="text-[10.5px] font-semibold uppercase tracking-[.08em] text-slate-500 mb-1">{L("Latency by layer", "الزمن لكل طبقة")}</div>
        <ClientOnly height={118}>
          <ResponsiveContainer width="100%" height={118}>
            <BarChart key={telemetry?.runId} data={data} margin={{ top: 4, right: 0, left: -30, bottom: 0 }} barCategoryGap="22%">
              <CartesianGrid vertical={false} stroke={CHART.grid} />
              <XAxis dataKey="name" tick={{ fill: CHART.axis, fontSize: 8 }} tickLine={false} axisLine={false} interval={0} angle={-35} textAnchor="end" height={30} />
              <YAxis tick={{ fill: CHART.axis, fontSize: 9 }} tickLine={false} axisLine={false} />
              <Tooltip cursor={{ fill: "rgba(44,45,42,0.04)" }} content={<ChartTooltip unit=" ms" />} />
              <Bar dataKey="ms" name={L("Latency", "الزمن")} radius={[4, 4, 0, 0]} animationDuration={900}>
                {data.map((d) => <Cell key={d.name} fill={d.blocked ? CHART.bad : CHART.red} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ClientOnly>
      </div>
    </div>
  );
}

export default function TelemetryXRay({ telemetry, session }: TelemetryXRayProps) {
  const { L } = useStore();
  const [tab, setTab] = useState<Tab>("pipeline");

  const trace = telemetry?.trace || [];
  const passed = trace.filter((t) => t.status === "active").length;
  const blocked = trace.some((t) => t.status === "blocked") || !!telemetry?.guardrail?.blocked;
  const apiCount = telemetry?.apiCalls?.length || 0;
  const live = !!telemetry;

  const sessionJson = {
    sessionId: session?.sessionId || "SESS-WAITING",
    authenticatedEmployeeId: session?.authenticatedEmployeeId || "E10231",
    fndUser: session?.fndUser || "SALIM.HARTHY",
    responsibility: session?.responsibility || "NEDC Employee Self-Service",
    detectedLanguage: session?.detectedLanguage || "en-US",
    dialect: session?.dialect || "Modern Standard Arabic",
    intent: session?.intent || "IDLE",
    intents: session?.intents || [],
    confidenceScore: session?.confidenceScore || 0.96,
    extractedEntities: session?.extractedEntities || {},
    missingMandatoryFields: session?.missingMandatoryFields || [],
    ebsValidationResult: session?.ebsValidationResult || "STANDBY",
    explicitConfirmationState: session?.explicitConfirmationState || "NOT_REQUIRED",
    correlationId: session?.correlationId || "CORR-STANDBY",
  };
  const step = session?.guidedStep || 1;

  const TABS: { id: Tab; icon: React.ElementType; label: string; count?: number }[] = [
    { id: "pipeline", icon: Layers, label: L("Pipeline", "المسار"), count: live ? passed : undefined },
    { id: "state", icon: Workflow, label: L("Session state", "حالة الجلسة") },
    { id: "payloads", icon: Braces, label: L("EBS payloads", "رسائل EBS"), count: apiCount || undefined },
  ];

  return (
    <div className="relative h-full flex flex-col bg-white text-slate-700 text-xs overflow-hidden">
      {/* Header */}
      <div className="relative px-4 pt-3.5 pb-3 shrink-0 border-b border-slate-100 bg-gradient-to-b from-slate-50/80 to-white">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-brand shrink-0">
              <Cpu size={17} className="text-white" />
            </span>
            <div className="min-w-0">
              <div className="text-[14px] font-semibold text-navy tracking-tight truncate">
                {L("AI Governance X-Ray", "مجهر الحوكمة")}
              </div>
              <div className="text-[11.5px] text-slate-500 truncate">
                {L("Live Oracle EBS trace", "تتبع Oracle EBS الحي")}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span
              className={`inline-flex items-center gap-1.5 h-6 px-2 rounded-full text-[10.5px] font-semibold ring-1 ring-inset ${
                blocked
                  ? "bg-brand-50 text-brand-700 ring-brand-200"
                  : live
                  ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                  : "bg-slate-100 text-slate-500 ring-slate-200"
              }`}
            >
              <span className="relative flex w-1.5 h-1.5">
                {live && <span className={`absolute inset-0 rounded-full animate-ping ${blocked ? "bg-brand-400" : "bg-emerald-400"} opacity-70`} />}
                <span className={`relative w-1.5 h-1.5 rounded-full ${blocked ? "bg-brand-500" : live ? "bg-emerald-500" : "bg-slate-400"}`} />
              </span>
              {blocked ? L("Blocked", "محظور") : live ? L("Live", "مباشر") : L("Idle", "خامل")}
            </span>
            <span className="hidden xl:inline-flex items-center h-6 px-2 rounded-full text-[10.5px] font-semibold bg-white text-slate-600 ring-1 ring-inset ring-slate-200">
              {telemetry?.mode === "groq" ? "Llama 3.3 · AI" : L("Deterministic", "محرك حتمي")}
            </span>
          </div>
        </div>

        {/* KPI strip */}
        <div className="grid grid-cols-4 gap-1.5 mt-3">
          <Stat
            icon={Zap}
            label={L("Latency", "الزمن")}
            value={<>{live ? telemetry!.latencyMs : 0}<span className="text-[10.5px] text-slate-400 ms-0.5">ms</span></>}
            caption={live ? L("end-to-end", "إجمالي") : L("awaiting query", "بانتظار طلب")}
          />
          <Stat
            icon={Layers}
            label={L("Layers", "الطبقات")}
            value={<>{passed}<span className="text-[10.5px] text-slate-400">/9</span></>}
            caption={live ? L("passed", "ناجحة") : L("on standby", "جاهزة")}
            tone={live ? "good" : "default"}
          />
          <Stat
            icon={Cable}
            label={L("Calls", "نداءات")}
            value={apiCount}
            caption={live ? L("EBS / OIC", "EBS / OIC") : L("none yet", "لا يوجد")}
          />
          <Stat
            icon={blocked ? ShieldAlert : ShieldCheck}
            label="PDPL"
            value={blocked ? L("Blocked", "محظور") : live ? L("Clear", "سليم") : L("Armed", "مفعّل")}
            caption={blocked ? L("request refused", "طلب مرفوض") : live ? L("no PII leak", "لا تسريب") : L("guardrail on", "الحماية تعمل")}
            tone={blocked ? "bad" : "good"}
          />
        </div>
      </div>

      {/* Body */}
      <div className="relative flex-1 overflow-y-auto scroll-thin px-4 py-3.5 space-y-3.5 bg-slate-50/60">
        <XRayAnalytics L={L} telemetry={telemetry} confidence={session?.confidenceScore} />

        {/* Tabs */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100/80 ring-1 ring-inset ring-slate-200/70">
          {TABS.map((t) => {
            const on = tab === t.id;
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 h-8 rounded-lg text-[11.5px] font-medium transition ${
                  on ? "bg-white text-navy shadow-card ring-1 ring-slate-200/70" : "text-slate-500 hover:text-navy"
                }`}
              >
                <Icon size={13} className={on ? "text-brand-500" : ""} />
                <span className="truncate">{t.label}</span>
                {t.count !== undefined && (
                  <span className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-semibold flex items-center justify-center tabular-nums ${on ? "bg-brand-500 text-white" : "bg-slate-200 text-slate-600"}`}>
                    {t.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* TAB: 9-layer pipeline (RFP Sec 7.1) */}
        {tab === "pipeline" && (
          <div className="animate-fadeIn">
            <div className="flex items-center justify-between mb-2 px-0.5">
              <span className="text-[10.5px] font-semibold uppercase tracking-[.1em] text-slate-500">
                {L("9-Layer Architecture Flow · Sec 7.1", "طبقات البنية التسع · البند 7.1")}
              </span>
              <span className="text-[10.5px] text-slate-500 tabular-nums">
                {live ? L(`${passed} passed`, `${passed} ناجحة`) : L("Awaiting request", "بانتظار طلب")}
              </span>
            </div>

            <ol className="relative">
              {LAYERS.map((layer, i) => {
                const t = trace.find((x) => x.layer === layer.num);
                const isActive = t?.status === "active";
                const isBlocked = t?.status === "blocked";
                const Icon = layer.icon;
                const last = i === LAYERS.length - 1;
                return (
                  <li key={layer.num} className="relative flex gap-3 pb-1.5 last:pb-0">
                    {!last && (
                      <span
                        aria-hidden
                        className={`absolute start-[15px] top-8 bottom-0 w-px ${
                          isActive ? "bg-gradient-to-b from-emerald-400 to-emerald-200" : isBlocked ? "bg-brand-300" : "bg-slate-200"
                        }`}
                      />
                    )}
                    <span
                      className={`relative z-[1] mt-0.5 w-[31px] h-[31px] rounded-[10px] flex items-center justify-center shrink-0 ring-1 ring-inset transition ${
                        isBlocked
                          ? "bg-brand-500 text-white ring-brand-500 shadow-brand"
                          : isActive
                          ? "bg-emerald-500 text-white ring-emerald-500 shadow-[0_6px_16px_-6px_rgba(16,185,129,.6)]"
                          : "bg-white text-slate-400 ring-slate-200"
                      }`}
                    >
                      <Icon size={14} />
                    </span>
                    <div
                      className={`flex-1 min-w-0 rounded-xl px-3 py-2 transition ${
                        isBlocked
                          ? "bg-brand-50/70 border border-brand-200"
                          : isActive
                          ? "bg-white border border-slate-200/80 shadow-xs"
                          : "border border-transparent"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className={`text-[12.5px] font-medium truncate ${isBlocked ? "text-brand-800" : isActive ? "text-navy" : "text-slate-500"}`}>
                            <span className="font-mono text-[10px] text-slate-400 me-1.5">{String(layer.num).padStart(2, "0")}</span>
                            {layer.name}
                          </div>
                          {!t && <div className="text-[10.5px] text-slate-400 truncate">{layer.sub}</div>}
                        </div>
                        <span
                          className={`shrink-0 text-[9.5px] font-semibold tracking-wide px-1.5 py-0.5 rounded-md ${
                            isBlocked
                              ? "bg-brand-500 text-white"
                              : isActive
                              ? "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200"
                              : t
                              ? "bg-slate-100 text-slate-500"
                              : "text-slate-400"
                          }`}
                        >
                          {isBlocked ? L("BLOCKED", "محظور") : isActive ? L("PASSED", "ناجح") : t ? L("SKIPPED", "متجاوز") : L("STANDBY", "جاهز")}
                        </span>
                      </div>
                      {t && <div dir="ltr" className="text-[10.5px] text-slate-500 mt-1 font-mono break-words leading-relaxed">{t.detail}</div>}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        {/* TAB: Session & state machine (Sec 9.3) */}
        {tab === "state" && (
          <div className="animate-fadeIn space-y-2.5">
            <div className="rounded-xl bg-white border border-slate-200/80 shadow-xs p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10.5px] font-semibold uppercase tracking-[.1em] text-slate-500">
                  {L("Guided transaction · Sec 9.3", "المعاملة الموجهة · البند 9.3")}
                </span>
                <span className="font-mono text-[11px] font-semibold text-brand-600 tabular-nums">
                  {L("Step", "الخطوة")} {step} / 28
                </span>
              </div>
              <div className="flex gap-[3px]">
                {Array.from({ length: 28 }).map((_, i) => (
                  <span key={i} className={`h-1.5 flex-1 rounded-full ${i < step ? "bg-gradient-to-r from-brand-500 to-brand-400" : "bg-slate-200"}`} />
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2 mt-3 text-[11px]">
                {[
                  [L("Intent", "النية"), sessionJson.intent],
                  [L("Language", "اللغة"), sessionJson.detectedLanguage],
                  [L("EBS validation", "تحقق EBS"), sessionJson.ebsValidationResult],
                  [L("Confirmation", "التأكيد"), sessionJson.explicitConfirmationState.replace(/_/g, " ")],
                ].map(([k, v]) => (
                  <div key={k} className="min-w-0 rounded-lg bg-slate-50 px-2 py-1.5">
                    <div className="text-slate-500 text-[10px]">{k}</div>
                    <div className="text-navy font-medium truncate font-mono text-[10.5px]" dir="ltr">{v}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="flex items-center justify-between px-3 h-8 border-b border-slate-100 bg-slate-50/80 text-[10.5px] text-slate-500">
                <span className="font-mono">session.json</span>
                <span className="font-mono truncate ms-3" dir="ltr">{sessionJson.correlationId}</span>
              </div>
              <div className="p-3 max-h-64 overflow-auto scroll-thin">
                <JsonView value={sessionJson} />
              </div>
            </div>
          </div>
        )}

        {/* TAB: Oracle EBS / OIC payload inspector (Sec 8.9) */}
        {tab === "payloads" && (
          <div className="animate-fadeIn space-y-2">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-[10.5px] font-semibold uppercase tracking-[.1em] text-slate-500">
                {L("EBS / OIC Payload Inspector · Sec 8.9", "مفتش رسائل EBS / OIC · البند 8.9")}
              </span>
              <span className="inline-flex items-center gap-1 text-[10.5px] text-amber-700 font-medium">
                <Lock size={11} />
                {L("Zero direct DB write", "لا كتابة مباشرة")}
              </span>
            </div>

            {apiCount === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white/70 p-5 text-center">
                <Activity size={18} className="mx-auto text-slate-400 mb-2" />
                <div className="text-slate-500 text-[11.5px]">
                  {L("Send a query or run a demo scenario to inspect live REST / SOAP / ISG payloads.", "أرسل استفساراً أو شغّل سيناريو تجريبي لمعاينة نداءات REST/SOAP الحية.")}
                </div>
              </div>
            ) : (
              telemetry!.apiCalls.map((call, idx) => {
                const method = call.method.toUpperCase();
                const mCls =
                  method === "GET"
                    ? "bg-sky-50 text-sky-700 ring-sky-200"
                    : method === "POST"
                    ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                    : method === "PUT" || method === "PATCH"
                    ? "bg-amber-50 text-amber-700 ring-amber-200"
                    : "bg-violet-50 text-violet-700 ring-violet-200";
                return (
                  <div key={idx} className="rounded-xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
                    <div className="p-3 space-y-1.5" dir="ltr">
                      <div className="flex items-center gap-2">
                        <span className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-md ring-1 ring-inset ${mCls}`}>{method}</span>
                        <span className="font-mono text-[11px] text-navy truncate flex-1" title={call.endpoint}>{call.endpoint}</span>
                        <span className="font-mono text-[10.5px] text-slate-400 shrink-0 tabular-nums">{call.latencyMs}ms</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                        <span className="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600">{call.protocol}</span>
                        <span className="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono">{call.ebsApi}</span>
                        <span className="px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200 font-mono">{call.writeMode}</span>
                      </div>
                    </div>
                    {call.request && (
                      <details className="border-t border-slate-100">
                        <summary className="cursor-pointer select-none flex items-center px-3 h-8 text-[10.5px] text-slate-500 hover:text-navy">
                          {L("ISG request / context", "بيانات الطلب والسياق")}
                        </summary>
                        <div className="px-3 pb-3 max-h-40 overflow-auto scroll-thin bg-slate-50/60">
                          <JsonView value={call.request} />
                        </div>
                      </details>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
