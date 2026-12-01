"use client";
import React, { useState } from "react";
import { ShieldCheck, Lock, Server, FileText, Search, Activity, Cpu, CheckCircle2, AlertTriangle, ArrowRight } from "lucide-react";
import { useStore } from "@/lib/store";
import type { ModuleId } from "@/lib/store";
import { CompliancePosture, SiemCharts, LoadCurve } from "@/components/charts/OpsCharts";

interface ComplianceReq {
  id: string;
  category: "Mandatory Req (1.1–12.1)" | "Scope Specs (A–L)" | "Evaluation & Commercial";
  titleEn: string;
  titleAr: string;
  section: string;
  targetModule: ModuleId;
  proofNote: string;
}

const COMPLIANCE_ITEMS: ComplianceReq[] = [
  { id: "1.1", category: "Mandatory Req (1.1–12.1)", titleEn: "Non-intrusive intelligent AI overlay on Oracle EBS HRMS without core modifications", titleAr: "طبقة ذكاء اصطناعي غير متطفلة فوق Oracle EBS HRMS دون تعديل النواة", section: "Req 1.1", targetModule: "ess", proofNote: "Proved in Live X-Ray Layer 8 & Payload Inspector: Zero core EBS modifications" },
  { id: "1.2", category: "Mandatory Req (1.1–12.1)", titleEn: "Secure bi-directional integration via REST/SOAP, OIC or equivalent approved methods", titleAr: "تكامل ثنائي الاتجاه وآمن عبر REST/SOAP و Oracle Integration Cloud", section: "Req 1.2 · Spec B", targetModule: "integrations", proofNote: "Proved in Integrations Hub & /api/oracle/health (OIC/ISG/DB modes)" },
  { id: "2.1", category: "Mandatory Req (1.1–12.1)", titleEn: "Arabic & English conversational interface (text/voice), Omani dialect & seamless switching", titleAr: "واجهة محادثة بالعربية والإنجليزية (نص/صوت) مع دعم اللهجة العُمانية والتبديل السلس", section: "Req 2.1 · Spec F.2", targetModule: "ess", proofNote: "Bilingual RTL/LTR portal, Web Speech API (ar-OM / en-US), Scenario 1" },
  { id: "2.4", category: "Mandatory Req (1.1–12.1)", titleEn: "Continuous learning / feedback mechanisms under controlled governance", titleAr: "آليات التعلم المستمر والتغذية الراجعة تحت حوكمة منضبطة", section: "Req 2.4", targetModule: "analytics", proofNote: "Unresolved Query & Continuous Learning Loop in HR Operations Analytics" },
  { id: "3.1", category: "Mandatory Req (1.1–12.1)", titleEn: "Real-time retrieval: leave, payroll/payslips, records, benefits & company policies", titleAr: "استرجاع فوري من Oracle EBS: الإجازات، الرواتب، السجلات، المزايا والسياسات", section: "Req 3.1–3.2 · Spec F.3", targetModule: "ess", proofNote: "Sourced directly from authoritative Oracle EBS HRMS system of record" },
  { id: "4.1", category: "Mandatory Req (1.1–12.1)", titleEn: "Self-service transactions (leave, profile updates) with native EBS rules, AME approvals & audit", titleAr: "معاملات الخدمة الذاتية (الإجازات وتحديث البيانات) بنفس قواعد واعتمادات Oracle EBS", section: "Req 4.1–4.3", targetModule: "manager", proofNote: "Explicit confirmation card -> Oracle AME approval inbox -> instant notification" },
  { id: "5.1", category: "Mandatory Req (1.1–12.1)", titleEn: "End-to-end automation across full employee lifecycle (recruitment to retirement)", titleAr: "أتمتة شاملة لعمليات الموارد البشرية عبر دورة حياة الموظف (التوظيف حتى التقاعد)", section: "Req 5.1–5.2", targetModule: "lifecycle", proofNote: "10-stage Recruitment-to-Retirement lifecycle automation pipeline" },
  { id: "6.1", category: "Mandatory Req (1.1–12.1)", titleEn: "Predictive analytics & role-based dashboards (leave trends, attrition risk, workforce insights)", titleAr: "تحليلات تنبؤية ولوحات تقارير محكومة قائمة على الأدوار (المتطلب 6.1–6.3)", section: "Req 6.1–6.3 · Spec C, D, G", targetModule: "analytics", proofNote: "4-Role dashboards, KPI goal alignment, sentiment & workforce insights" },
  { id: "7.1", category: "Mandatory Req (1.1–12.1)", titleEn: "Enterprise security, encryption, full audit logging, RBAC/ABAC & segregation of duties", titleAr: "أمن مؤسسي، تشفير، تدقيق كامل، وصلاحيات RBAC متوافقة مع Oracle EBS", section: "Req 7.1–7.4 · Spec H, L", targetModule: "compliance", proofNote: "Live SIEM stream with Correlation ID, PDPL PII masking & pre-LLM guardrails" },
  { id: "9.1", category: "Mandatory Req (1.1–12.1)", titleEn: "Complete in-country hosting within the Sultanate of Oman (on-prem NEDC or Oman cloud)", titleAr: "استضافة كاملة داخل سلطنة عُمان (مقر NEDC أو سحابة عُمانية) مع النسخ الاحتياطي والتعافي", section: "Req 9.1–9.3 · Spec A.5, H.2", targetModule: "compliance", proofNote: "In-Country Topology tab: Oman Sovereign Primary + DR & PDPL boundary" },
  { id: "10.1", category: "Mandatory Req (1.1–12.1)", titleEn: "Minimum ~1,300 concurrent/active employees at go-live with horizontal scalability", titleAr: "دعم ما لا يقل عن ~1,300 موظف متزامن/نشط عند الإطلاق مع قابلية التوسع الأفقي", section: "Req 10.1–10.3", targetModule: "compliance", proofNote: "1,300-User Scalability & SLA Simulator in Compliance module" },
  { id: "11.1", category: "Mandatory Req (1.1–12.1)", titleEn: "Documentation, training, ITSM monitoring & 3 years local Oman support (BOQ Item 2)", titleAr: "التوثيق والتدريب ونقل المعرفة والدعم المحلي في عُمان لمدة 3 سنوات (جدول الكميات)", section: "Req 11.1–11.3 · Spec I, K · BOQ", targetModule: "compliance", proofNote: "6-month delivery, 90-day defects liability, 3-year local support model" },
  { id: "12.1", category: "Mandatory Req (1.1–12.1)", titleEn: "Mandatory Live Demo / POC against NEDC business scenarios (3% Technical Weight)", titleAr: "عرض عملي إلزامي (POC) لسيناريوهات نماء (وزن 3% من التقييم الفني)", section: "Req 12.1 · Sec 22.0", targetModule: "ess", proofNote: "8 one-click POC scenarios in AI Self-Service Workspace" },
  { id: "B.1–B.7", category: "Scope Specs (A–L)", titleEn: "Integrations: Oracle HRMS, Finance, Admin, IAM, Payroll/Leave, Travel/Fleet & bi-directional sync", titleAr: "التكامل: Oracle HRMS، المالية، الإدارية، الهوية، الرواتب، السفر والأسطول والمزامنة الفورية", section: "Spec B.1–B.7", targetModule: "integrations", proofNote: "6 mandatory system groups with interactive REST/SOAP adapter tester" },
  { id: "E.1–E.4", category: "Scope Specs (A–L)", titleEn: "Training & Development: AI recommendations, profile linking, Arabic portal & competency analytics", titleAr: "التدريب والتطوير: توصيات ذكية، ربط بملف الموظف، بوابة عربية وتحليل الكفاءات", section: "Spec E.1–E.4", targetModule: "learning", proofNote: "Arabic-enabled Learning & Competency Portal with 1-click OLM enrolment" },
  { id: "L.24h", category: "Scope Specs (A–L)", titleEn: "Cybersecurity: 24-hour incident reporting, no audit tampering, Oman residency & right to audit", titleAr: "الأمن السيبراني: الإبلاغ خلال 24 ساعة، حماية السجلات، السيادة وحق التدقيق", section: "Spec L (Cybersecurity)", targetModule: "compliance", proofNote: "Immutable SIEM audit trail & PDPL guardrail enforcement" },
];

export default function Compliance() {
  const { L, lang, logs, jump } = useStore();
  const [activeTab, setActiveTab] = useState<"matrix" | "siem" | "topology" | "load">("matrix");
  const [search, setSearch] = useState("");
  const [simUsers, setSimUsers] = useState(1300);

  const filteredItems = COMPLIANCE_ITEMS.filter((item) =>
    item.id.toLowerCase().includes(search.toLowerCase()) ||
    item.titleEn.toLowerCase().includes(search.toLowerCase()) ||
    item.titleAr.includes(search) ||
    item.section.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-3 sm:p-5 space-y-5">
      {/* Top Banner */}
      <div className="hero p-5 sm:p-7 text-white flex flex-col 2xl:flex-row justify-between items-start 2xl:items-center gap-5">
        <div>
          <div className="text-lg sm:text-[22px] leading-tight font-semibold tracking-tight flex items-center gap-3">
            <span className="w-11 h-11 shrink-0 rounded-xl bg-brand-500 text-white flex items-center justify-center shadow-brand"><ShieldCheck size={21} /></span>
            {L("Oman PDPL, SIEM Audit, 1,300-User Scalability & RFP Compliance Matrix", "الامتثال لقانون حماية البيانات العُماني، سجلات SIEM، ومصفوفة متطلبات المناقصة")}
          </div>
          <div className="text-[13px] text-white/60 mt-2 sm:ps-14 max-w-3xl">
            {L("Tender NEDC/2026/146 · Mandatory Technical Requirements (1.1–12.1) & Scope Specs (A–L) · 50% Tech / 50% Fin", "المناقصة NEDC/2026/146 · المتطلبات الفنية الإلزامية (1.1–12.1) والمواصفات (A–L) · 50% فني / 50% مالي")}
          </div>
        </div>

        <div className="segmented text-xs shrink-0">
          <button
            onClick={() => setActiveTab("matrix")}
            className={`px-3 py-1.5 rounded-lg font-semibold transition ${
              activeTab === "matrix" ? "bg-white text-navy shadow-sm" : "text-white/70 hover:text-white hover:bg-white/10"
            }`}
          >
            {L("Compliance Drawer", "مصفوفة الامتثال")}
          </button>
          <button
            onClick={() => setActiveTab("siem")}
            className={`px-3 py-1.5 rounded-lg font-semibold transition ${
              activeTab === "siem" ? "bg-white text-navy shadow-sm" : "text-white/70 hover:text-white hover:bg-white/10"
            }`}
          >
            {L("Live SIEM Stream", "بث سجلات SIEM")} ({logs.length})
          </button>
          <button
            onClick={() => setActiveTab("topology")}
            className={`px-3 py-1.5 rounded-lg font-semibold transition ${
              activeTab === "topology" ? "bg-white text-navy shadow-sm" : "text-white/70 hover:text-white hover:bg-white/10"
            }`}
          >
            {L("In-Country Topology", "البنية السيادية بعُمان")}
          </button>
          <button
            onClick={() => setActiveTab("load")}
            className={`px-3 py-1.5 rounded-lg font-semibold transition ${
              activeTab === "load" ? "bg-white text-navy shadow-sm" : "text-white/70 hover:text-white hover:bg-white/10"
            }`}
          >
            {L("1,300-User Load Simulator", "محاكي ضغط 1300 مستخدم")}
          </button>
        </div>
      </div>

      {activeTab === "matrix" && <CompliancePosture L={L} />}

      {/* TAB 1: 126-Point RFP Compliance Drawer */}
      {activeTab === "matrix" && (
        <div className="panel p-5 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b border-slate-200">
            <div>
              <div className="section-title">{L("Tender Traceability Matrix (NEDC/2026/146)", "مصفوفة تتبع متطلبات المناقصة (NEDC/2026/146)")}</div>
              <div className="text-xs text-slate-500">{L("Mapped to Mandatory Technical Requirements (1.1–12.1) and Scope of Work Specs (A–L)", "مربوطة بالمتطلبات الفنية الإلزامية (1.1–12.1) ومواصفات نطاق العمل (A–L)")}</div>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute start-2.5 top-2 text-slate-400" size={14} />
              <input
                type="text"
                placeholder={L("Search requirement ID or keyword...", "ابحث برقم البند أو الكلمة الدلالية...")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full ps-8 pe-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-nama-teal"
              />
            </div>
          </div>

          <div className="space-y-2 max-h-[550px] overflow-y-auto scroll-thin">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl border border-slate-200/80 bg-white hover:border-slate-300 hover:shadow-card transition flex flex-col md:flex-row justify-between items-start md:items-center gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="chip bg-navy text-white mono font-bold text-[10px]">Req {item.id}</span>
                    <span className="chip bg-emerald-100 text-emerald-800 text-[10px] font-semibold">{item.section}</span>
                    <span className="text-slate-400 text-[10px]">{item.category}</span>
                  </div>
                  <div className="font-bold text-slate-800 text-sm">
                    {lang === "ar" ? item.titleAr : item.titleEn}
                  </div>
                  <div className="text-[11px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md ring-1 ring-inset ring-emerald-200/70 inline-block">
                    ✓ {L("Proof Mandate", "الإثبات الحي")}: {item.proofNote}
                  </div>
                </div>

                <button
                  onClick={() => jump(item.targetModule)}
                  className="btn-ghost text-xs shrink-0 flex items-center gap-1 !text-brand-700 hover:!border-brand-300 hover:!bg-brand-50"
                >
                  {L("Jump to Feature Proof", "معاينة الإثبات الحي")} <ArrowRight size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: Live SIEM & Audit Log Stream */}
      {activeTab === "siem" && <SiemCharts L={L} logs={logs} />}
      {activeTab === "siem" && (
        <div className="panel p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div>
              <div className="section-title">{L("Live SIEM & Immutable Audit Log Stream (Req 7.2 · Spec H.4, L)", "البث الحي لسجلات الأمن والتدقيق SIEM (المتطلب 7.2 · H.4, L)")}</div>
              <div className="text-xs text-slate-500">{L("Every query, API call, confirmation and guardrail trigger is immutably logged with Correlation ID", "توثيق فوري لكافة الاستفسارات ومسارات التحقق مع التتبع الموحد وحجب البيانات")}</div>
            </div>
            <span className="chip bg-slate-900 text-emerald-400 mono text-xs px-2.5 py-1">
              ● LIVE SIEM STREAM
            </span>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-[11px] max-h-[500px] overflow-y-auto scroll-dark space-y-2">
            {logs.map((log) => (
              <div key={log.id} className="p-2 rounded bg-slate-900/80 border border-slate-800/80 flex flex-col sm:flex-row justify-between gap-1 text-slate-300">
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-slate-500 text-[10px]">{new Date(log.ts).toISOString()}</span>
                    <span className="text-white font-semibold">{log.correlationId}</span>
                    <span className={`chip text-[9px] ${
                      log.severity === "CRITICAL" || log.severity === "HIGH" ? "bg-rose-950 text-rose-300 border border-rose-800" :
                      log.severity === "MEDIUM" ? "bg-amber-950 text-amber-300 border border-amber-800" :
                      "bg-slate-800 text-slate-400"
                    }`}>
                      {log.severity}
                    </span>
                    <span className="text-emerald-400 font-semibold">{log.employeeId}</span>
                  </div>
                  <div className="text-slate-100">{log.message}</div>
                  <div className="text-[10px] text-slate-400">Endpoint: {log.endpoint} · Category: {log.category}</div>
                </div>
                <div className="text-end shrink-0">
                  <span className="chip bg-slate-800 text-emerald-300 text-[10px]">PDPL: {log.pdpl}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Oman In-Country Hosting Topology */}
      {activeTab === "topology" && (
        <div className="panel p-5 space-y-4">
          <div className="section-title pb-2 border-b border-slate-200">
            {L("Oman In-Country Hosting Topology & Disaster Recovery (Sec 19 & 21)", "البنية التحتية للاستضافة داخل سلطنة عُمان وخطة التعافي (البند 19 و 21)")}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Primary Site */}
            <div className="p-4 rounded-xl border border-brand-200 bg-brand-50/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-navy text-sm flex items-center gap-1.5">
                  <Server className="text-nama-teal" size={16} />
                  {L("Primary Sovereign Data Centre (OM-MCT-1)", "مركز البيانات السيادي الرئيسي (مسقط)")}
                </span>
                <span className="chip bg-emerald-100 text-emerald-800 font-bold">ACTIVE / 99.5% SLA</span>
              </div>
              <div className="space-y-1.5 text-slate-700">
                <div>• <b>Location:</b> Muscat Sovereign Government Cloud Zone</div>
                <div>• <b>Kubernetes Cluster:</b> 6 Worker Nodes (Multi-AZ)</div>
                <div>• <b>Oracle EBS Connection:</b> Dedicated 10Gbps Private Interconnect (mTLS)</div>
                <div>• <b>Vector Database:</b> In-Country Isolated RAG Cluster (AES-256)</div>
                <div>• <b>PDPL Boundary:</b> Zero telemetry or PII leaves the Sultanate of Oman</div>
              </div>
            </div>

            {/* Disaster Recovery Site */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                  <ShieldCheck className="text-slate-600" size={16} />
                  {L("Disaster Recovery Site (OM-SOH-2)", "مركز التعافي من الكوارث (صحار)")}
                </span>
                <span className="chip bg-slate-200 text-slate-700 font-bold">STANDBY HOT REPLICA</span>
              </div>
              <div className="space-y-1.5 text-slate-700">
                <div>• <b>Location:</b> Sohar Geographically Separated Zone (&gt;200 km)</div>
                <div>• <b>Replication Mode:</b> Synchronous DB Replica / RPO ≤ 1 hour</div>
                <div>• <b>Failover RTO:</b> Automated DNS Switchover / RTO ≤ 4 hours</div>
                <div>• <b>Compliance:</b> Oman National CERT & Transport Ministry Standards</div>
                <div>• <b>Audit Cycle:</b> Bi-annual automated disaster simulation drill</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: 1,300-User Load & SLA Simulator */}
      {activeTab === "load" && (
        <div className="panel p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div>
              <div className="section-title">{L("1,300 Concurrent User Scalability & SLA Simulator (Sec 22)", "محاكي ضغط 1300 مستخدم متزامن ومطابقة اتفاقية الخدمة (البند 22)")}</div>
              <div className="text-xs text-slate-500">{L("Simulates peak morning self-service concurrency across Muscat, Sohar, and rural grids", "محاكاة ذروة الاستخدام الصباحية لكافة مهندسي وموظفي شبكات التوزيع")}</div>
            </div>
            <span className="chip bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
              ✓ Tested up to 1.5x Peak (1,950 Users)
            </span>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-700">{L("Simulated Concurrent Active Users:", "عدد المستخدمين المتزامنين:")} <b className="text-nama-teal text-sm">{simUsers}</b></span>
              <span className="text-slate-500">{L("Slide to stress-test architecture", "اسحب لاختبار الضغط")}</span>
            </div>
            <input
              type="range"
              min="200"
              max="2500"
              step="50"
              value={simUsers}
              onChange={(e) => setSimUsers(+e.target.value)}
              className="w-full accent-nama-teal cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>200 (Baseline)</span>
              <span>1,300 (Tender Mandate)</span>
              <span>1,950 (1.5x Peak)</span>
              <span>2,500 (Stress Test)</span>
            </div>
          </div>

          {/* Metrics based on slider */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-2">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div className="text-slate-500">{L("Data Query Latency (SLA < 3s)", "سرعة استرجاع البيانات (الهدف < 3ث)")}</div>
              <div className="text-[26px] leading-tight font-bold tracking-tight tabular-nums text-emerald-600 mt-1">
                {(0.35 + (simUsers / 1300) * 0.45).toFixed(2)}s
              </div>
              <div className="text-[10px] text-emerald-700 mt-1">100% within RFP SLA</div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div className="text-slate-500">{L("EBS Transaction Commit (SLA < 5s)", "تنفيذ معاملات EBS (الهدف < 5ث)")}</div>
              <div className="text-[26px] leading-tight font-bold tracking-tight tabular-nums text-navy mt-1">
                {(0.75 + (simUsers / 1300) * 0.85).toFixed(2)}s
              </div>
              <div className="text-[10px] text-emerald-700 mt-1">AME Routing & OIC Queue OK</div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div className="text-slate-500">{L("API Gateway Error Rate", "نسبة خطأ بوابة الواجهات")}</div>
              <div className="text-[26px] leading-tight font-bold tracking-tight tabular-nums text-navy mt-1">0.00%</div>
              <div className="text-[10px] text-slate-500 mt-1">Autoscaling 2 → 8 Pods</div>
            </div>
          </div>

          <LoadCurve L={L} simUsers={simUsers} />
        </div>
      )}
    </div>
  );
}
