"use client";
import React, { useMemo, useState } from "react";
import {
  Check,
  Clipboard,
  ExternalLink,
  Link2,
  MessageSquareText,
  Radio,
  Search,
  ShieldCheck,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  UserRound,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import type { InterviewRecord, RecommendationKey } from "@/lib/talent";
import LiveInterviewRoom from "@/components/LiveInterviewRoom";

const REC_LABELS: Record<RecommendationKey, { en: string; ar: string; tone: string }> = {
  advance_to_human_review: {
    en: "Strong evidence · review next stage",
    ar: "أدلة قوية · يوصى بالمراجعة للمرحلة التالية",
    tone: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  review_further: {
    en: "Mixed evidence · review carefully",
    ar: "أدلة متوسطة · تتطلب مراجعة دقيقة",
    tone: "bg-amber-50 text-amber-800 border-amber-200",
  },
  insufficient_evidence: {
    en: "Limited evidence · human review required",
    ar: "أدلة محدودة · مراجعة بشرية مطلوبة",
    tone: "bg-rose-50 text-rose-700 border-rose-200",
  },
};

const CRITERION_LABELS: Record<string, { en: string; ar: string }> = {
  experience_evidence: { en: "Relevant Experience", ar: "الخبرة العملية" },
  technical_depth: { en: "Technical Depth", ar: "العمق الفني" },
  job_requirements_alignment: { en: "Role Requirements", ar: "تطابق متطلبات الوظيفة" },
  problem_solving: { en: "Problem Solving", ar: "حل المشكلات" },
};

export default function InterviewIntelligence() {
  const { L, interviews, applications, jobs, applyToJob, decideInterview } = useStore();
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>(interviews[0]?.id || "");
  const [decisionModal, setDecisionModal] = useState<"Shortlisted" | "Rejected" | null>(null);
  const [liveToken, setLiveToken] = useState<string | null>(null);
  const [linkModalOpen, setLinkModalOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return interviews.filter(
      (i) =>
        !q ||
        i.candidateName.toLowerCase().includes(q) ||
        i.jobTitle.toLowerCase().includes(q) ||
        i.summary.toLowerCase().includes(q)
    );
  }, [interviews, query]);

  const selected: InterviewRecord | null =
    interviews.find((i) => i.id === selectedId) || filtered[0] || null;

  const avgScore = interviews.length
    ? Math.round(interviews.reduce((s, i) => s + i.overallScore, 0) / interviews.length)
    : 0;

  return (
    <div className="p-3 sm:p-5 space-y-5">
      {/* Hero */}
      <div className="hero p-5 sm:p-7 text-white flex flex-col xl:flex-row justify-between items-start xl:items-center gap-5">
        <div>
          <div className="text-lg sm:text-[22px] leading-tight font-semibold tracking-tight flex items-center gap-3">
            <span className="w-11 h-11 shrink-0 rounded-xl bg-brand-500 text-white flex items-center justify-center shadow-brand">
              <Sparkles size={21} />
            </span>
            {L("AI Interview Intelligence (NAMA Live)", "ذكاء المقابلات (NAMA Live)")}
          </div>
          <div className="text-[13px] text-white/60 mt-2 sm:ps-14 max-w-3xl">
            {L(
              "Structured NAMA Live AI voice & coding interviews, 4-criterion rubric evidence, full Q&A transcripts, and human-in-the-loop hiring decisions.",
              "مقابلات صوتية وبرمجية منظمة عبر نماء، تقييم وفق 4 معايير، تفريغ كامل للحوار، وقرارات توظيف بإشراف بشري."
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => setLinkModalOpen(true)}
            className="btn-primary text-xs"
          >
            <Link2 size={14} /> {L("Create Interview Link", "إنشاء رابط مقابلة")}
          </button>
        </div>
      </div>

      {/* Advisory Banner */}
      <div className="panel p-4 bg-amber-50/70 border-amber-200 flex items-center gap-3 text-xs text-amber-900">
        <ShieldCheck className="text-amber-700 shrink-0" size={18} />
        <div>
          <span className="font-bold">{L("Advisory AI Governance:", "حوكمة الذكاء الاصطناعي الاستشاري:")}</span>{" "}
          {L(
            "NAMA Live AI scores and recommendations are advisory only. No candidate is shortlisted or rejected automatically — HR & Engineering managers record the final decision.",
            "درجات وتوصيات NAMA AI استشارية فقط. لا يتم قبول أو رفض أي مرشح تلقائياً، والقرار النهائي بيد فريق الموارد البشرية والمديرين."
          )}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="panel p-4">
          <div className="kpi-label">{L("Completed Interviews", "المقابلات المكتملة")}</div>
          <div className="text-[26px] font-bold text-navy mt-1 tabular-nums">{interviews.length}</div>
          <div className="text-[11px] text-slate-500">{L("Powered by NAMA Live AI", "مدعوم بـ NAMA Live AI")}</div>
        </div>
        <div className="panel p-4">
          <div className="kpi-label">{L("Average Interview Score", "متوسط درجة المقابلات")}</div>
          <div className="text-[26px] font-bold text-emerald-600 mt-1 tabular-nums">{avgScore}/100</div>
          <div className="text-[11px] text-slate-500">{L("4-criterion rubric", "تقييم رباعي المعايير")}</div>
        </div>
        <div className="panel p-4">
          <div className="kpi-label">{L("Recommended for Review", "مرشحون للمراجعة")}</div>
          <div className="text-[26px] font-bold text-brand-600 mt-1 tabular-nums">
            {interviews.filter((i) => i.recommendation === "advance_to_human_review").length}
          </div>
          <div className="text-[11px] text-slate-500">{L("Score ≥ 82 threshold", "الدرجة ≥ 82")}</div>
        </div>
        <div className="panel p-4">
          <div className="kpi-label">{L("Human Decisions Recorded", "القرارات البشرية المسجلة")}</div>
          <div className="text-[26px] font-bold text-navy mt-1 tabular-nums">
            {interviews.filter((i) => Boolean(i.decision)).length}
          </div>
          <div className="text-[11px] text-slate-500">{L("Synced to Recruitment CRM", "متزامنة مع مسار المرشحين")}</div>
        </div>
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left List */}
        <div className="lg:col-span-4 panel p-3 space-y-3">
          <div className="relative">
            <Search className="absolute start-3 top-2.5 text-slate-400" size={14} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={L("Search interviews...", "ابحث في المقابلات...")}
              className="w-full ps-9 pe-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>

          <div className="space-y-2 max-h-[560px] overflow-y-auto scroll-thin">
            {filtered.map((iv) => {
              const active = selected?.id === iv.id;
              return (
                <button
                  key={iv.id}
                  onClick={() => setSelectedId(iv.id)}
                  className={`w-full text-start p-3.5 rounded-xl border transition flex items-start justify-between gap-2 ${
                    active
                      ? "bg-brand-50/50 border-brand-400 shadow-sm"
                      : "bg-white border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-navy truncate">{iv.candidateName}</div>
                    <div className="text-xs text-slate-500 truncate">{iv.jobTitle}</div>
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <span className="chip bg-slate-100 text-slate-600 text-[10px]">{iv.provider}</span>
                      {iv.decision && (
                        <span
                          className={`chip text-[10px] ${
                            iv.decision === "Shortlisted"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {iv.decision}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-end shrink-0">
                    <div className="text-lg font-extrabold text-navy tabular-nums">{iv.overallScore}</div>
                    <div className="text-[10px] text-slate-400">/ 100</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Detail */}
        <div className="lg:col-span-8 panel p-5 space-y-5">
          {!selected ? (
            <div className="p-10 text-center text-xs text-slate-400">
              {L("Select an interview to inspect scores and transcript.", "اختر مقابلة لعرض التقييم والنص.")}
            </div>
          ) : (
            <>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-slate-200">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="chip bg-navy text-white mono text-[10px]">{selected.id}</span>
                    <span className={`chip border text-[10px] ${REC_LABELS[selected.recommendation].tone}`}>
                      {L(REC_LABELS[selected.recommendation].en, REC_LABELS[selected.recommendation].ar)}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-navy mt-1.5 flex items-center gap-2">
                    <UserRound size={18} className="text-brand-500" />
                    {selected.candidateName}
                  </h3>
                  <div className="text-xs text-slate-500">
                    {selected.jobTitle} · {selected.candidateEmail} · {selected.completedAt}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  <button
                    onClick={() => setDecisionModal("Rejected")}
                    className="btn-danger !py-1.5 text-xs"
                  >
                    <ThumbsDown size={13} /> {L("Reject", "رفض")}
                  </button>
                  <button
                    onClick={() => setDecisionModal("Shortlisted")}
                    className="btn-primary !py-1.5 text-xs !bg-emerald-600 hover:!bg-emerald-700"
                  >
                    <ThumbsUp size={13} /> {L("Shortlist Candidate", "تأهيل للقائمة القصيرة")}
                  </button>
                </div>
              </div>

              {/* Executive Summary */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed space-y-2">
                <div>
                  <b className="text-navy">{L("NAMA AI Evaluation Summary:", "ملخص تقييم NAMA AI:")}</b>{" "}
                  {selected.summary}
                </div>
                {(selected.strengths?.length || selected.improvements?.length) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-slate-200">
                    {selected.strengths && selected.strengths.length > 0 && (
                      <div className="bg-emerald-50/70 border border-emerald-200 rounded-lg p-2.5">
                        <div className="font-bold text-emerald-800 text-[11px] mb-1">{L("Key Strengths", "نقاط القوة")}</div>
                        <ul className="list-disc ps-4 space-y-0.5 text-[11px] text-emerald-900">
                          {selected.strengths.map((s, i) => <li key={i}>{s}</li>)}
                        </ul>
                      </div>
                    )}
                    {selected.improvements && selected.improvements.length > 0 && (
                      <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-2.5">
                        <div className="font-bold text-amber-800 text-[11px] mb-1">{L("Areas to Probe", "نقاط تحتاج متابعة")}</div>
                        <ul className="list-disc ps-4 space-y-0.5 text-[11px] text-amber-900">
                          {selected.improvements.map((s, i) => <li key={i}>{s}</li>)}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* 4-Criterion Rubric Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(selected.criteria).map(([key, val]) => {
                  const lbl = CRITERION_LABELS[key] || { en: key, ar: key };
                  return (
                    <div key={key} className="p-3 rounded-xl border border-slate-200 bg-white space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-semibold text-slate-700">{L(lbl.en, lbl.ar)}</span>
                        <span className="font-bold text-navy tabular-nums">{val}/100</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            val >= 85 ? "bg-emerald-500" : val >= 70 ? "bg-amber-500" : "bg-rose-500"
                          }`}
                          style={{ width: `${val}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Transcript */}
              <div className="space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <MessageSquareText size={14} /> {L("Interview Transcript & Per-Question Scoring", "نص المقابلة وتقييم كل سؤال")}
                </div>
                <div className="space-y-2.5 max-h-[360px] overflow-y-auto scroll-thin">
                  {selected.transcript.map((t) => (
                    <div key={t.qIndex} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-bold text-navy">
                          Q{t.qIndex}. {t.question}
                        </div>
                        <span className="chip bg-white border border-slate-200 text-navy font-bold shrink-0">
                          {t.score}/100
                        </span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-white border border-slate-200/80 text-slate-700">
                        {t.answer}
                      </div>
                      {t.feedback && (
                        <div className="text-[11px] text-emerald-700 font-medium">
                          ✓ {t.feedback}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Human Decision Dialog */}
      {decisionModal && selected && (
        <div className="modal-backdrop" onClick={() => setDecisionModal(null)}>
          <div className="modal w-full max-w-md p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <div className="text-[11px] font-bold uppercase text-brand-600">{L("Human Review Required", "قرار بشري مطلوب")}</div>
                <h3 className="text-base font-bold text-navy">
                  {decisionModal === "Shortlisted"
                    ? L("Proceed to Shortlisted?", "نقل المرشح للقائمة القصيرة؟")
                    : L("Record Rejection Decision?", "تسجيل قرار الرفض؟")}
                </h3>
              </div>
              <button onClick={() => setDecisionModal(null)} className="icon-btn"><X size={18} /></button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {decisionModal === "Shortlisted"
                ? `You reviewed ${selected.candidateName}'s NAMA Live AI interview evidence (${selected.overallScore}/100). Confirming will update the candidate's stage to Shortlisted in Hiring Pipeline.`
                : `Confirming will mark ${selected.candidateName} as Rejected in Hiring Pipeline.`}
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setDecisionModal(null)} className="btn-ghost text-xs">{L("Cancel", "إلغاء")}</button>
              <button
                onClick={() => {
                  decideInterview(selected.id, decisionModal);
                  setDecisionModal(null);
                }}
                className={`text-xs ${decisionModal === "Shortlisted" ? "btn-primary !bg-emerald-600" : "btn-danger"}`}
              >
                <Check size={14} /> {L("Confirm Decision", "تأكيد القرار")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inline NAMA Live AI Interview Room */}
      {liveToken && (
        <div className="modal-backdrop p-4" onClick={() => setLiveToken(null)}>
          <div className="w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <LiveInterviewRoom token={liveToken} onClose={() => setLiveToken(null)} />
          </div>
        </div>
      )}

      {/* Create Interview Link Modal */}
      {linkModalOpen && (
        <CreateInterviewLinkModal
          L={L}
          jobs={jobs}
          applications={applications}
          onCreateCandidate={(payload) => applyToJob(payload)}
          onClose={() => setLinkModalOpen(false)}
        />
      )}
    </div>
  );
}

function CreateInterviewLinkModal({
  L,
  jobs,
  applications,
  onCreateCandidate,
  onClose,
}: {
  L: (en: string, ar: string) => string;
  jobs: any[];
  applications: any[];
  onCreateCandidate: (p: any) => any;
  onClose: () => void;
}) {
  const [mode, setMode] = useState<"existing" | "new">("new");
  const [selectedAppId, setSelectedAppId] = useState(applications[0]?.id || "");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [jobId, setJobId] = useState(jobs[0]?.id || "");
  const [generatedUrl, setGeneratedUrl] = useState("");
  const [copied, setCopied] = useState(false);

  const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    let token = "";
    let name = "";
    let role = "";
    let mail = "";

    if (mode === "existing") {
      const app = applications.find((a) => a.id === selectedAppId);
      if (!app) return;
      token = app.interviewToken;
      name = app.fullName;
      role = app.jobTitle;
      mail = app.email;
    } else {
      const job = jobs.find((j) => j.id === jobId) || jobs[0];
      const created = onCreateCandidate({
        jobId: job.id,
        fullName: fullName.trim(),
        email: email.trim() || "candidate@example.om",
        phone: "+968 9000 0000",
        location: "Muscat, Oman",
        experienceYears: job.experienceMin || 3,
        skills: job.requiredSkills || [],
        summary: `Invited directly for ${job.title} interview.`,
        source: "Direct Interview Invite",
      });
      if (!created) return;
      token = created.interviewToken;
      name = created.fullName;
      role = created.jobTitle;
      mail = created.email;
    }

    const url = `${origin}/interview/${encodeURIComponent(token)}?name=${encodeURIComponent(name)}&role=${encodeURIComponent(role)}&email=${encodeURIComponent(mail)}`;
    setGeneratedUrl(url);
  };

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(generatedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal w-full max-w-lg p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b pb-3">
          <div>
            <div className="text-[11px] font-bold uppercase text-brand-600">{L("Candidate Invitation", "دعوة مرشح للمقابلة")}</div>
            <h3 className="text-base font-bold text-navy">{L("Create Personalized Interview Link", "إنشاء رابط مقابلة مخصص")}</h3>
          </div>
          <button onClick={onClose} className="icon-btn"><X size={18} /></button>
        </div>

        <div className="flex gap-2 text-xs">
          <button
            type="button"
            onClick={() => { setMode("new"); setGeneratedUrl(""); }}
            className={`px-3 py-1.5 rounded-lg font-semibold border ${mode === "new" ? "bg-navy text-white border-navy" : "bg-slate-50 text-slate-600 border-slate-200"}`}
          >
            {L("New Candidate", "مرشح جديد")}
          </button>
          <button
            type="button"
            onClick={() => { setMode("existing"); setGeneratedUrl(""); }}
            className={`px-3 py-1.5 rounded-lg font-semibold border ${mode === "existing" ? "bg-navy text-white border-navy" : "bg-slate-50 text-slate-600 border-slate-200"}`}
          >
            {L("Existing Candidate", "مرشح حالي")}
          </button>
        </div>

        <form onSubmit={handleGenerate} className="space-y-3 text-xs">
          {mode === "existing" ? (
            <div>
              <label className="font-semibold text-slate-700 block mb-1">{L("Select Candidate", "اختر المرشح")}</label>
              <select value={selectedAppId} onChange={(e) => setSelectedAppId(e.target.value)} className="w-full border rounded-lg px-3 py-2">
                {applications.map((a) => (
                  <option key={a.id} value={a.id}>{a.fullName} — {a.jobTitle}</option>
                ))}
              </select>
            </div>
          ) : (
            <>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">{L("Candidate Full Name *", "اسم المرشح الكامل *")}</label>
                <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="e.g. Eng. Ahmed Al-Balushi" className="w-full border rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">{L("Candidate Email *", "البريد الإلكتروني *")}</label>
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ahmed@example.om" className="w-full border rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">{L("Job Role *", "الوظيفة *")}</label>
                <select value={jobId} onChange={(e) => setJobId(e.target.value)} className="w-full border rounded-lg px-3 py-2">
                  {jobs.map((j) => (
                    <option key={j.id} value={j.id}>{j.title} ({j.department})</option>
                  ))}
                </select>
              </div>
            </>
          )}

          <div className="flex justify-end pt-1">
            <button type="submit" className="btn-primary text-xs">
              <Link2 size={14} /> {L("Generate Interview Link", "توليد رابط المقابلة")}
            </button>
          </div>
        </form>

        {generatedUrl && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2.5 text-xs">
            <div className="font-bold text-emerald-900">
              {L("Personalized Interview Link Ready:", "رابط المقابلة المخصص جاهز:")}
            </div>
            <input readOnly value={generatedUrl} onFocus={(e) => e.target.select()} className="w-full bg-white border border-emerald-200 rounded-lg px-2.5 py-1.5 mono text-[11px]" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={copyUrl} className="btn-ghost text-xs bg-white">
                {copied ? <Check size={13} /> : <Clipboard size={13} />}
                {copied ? L("Copied!", "تم النسخ") : L("Copy Link", "نسخ الرابط")}
              </button>
              <a href={generatedUrl} target="_blank" rel="noreferrer" className="btn-primary text-xs">
                <ExternalLink size={13} /> {L("Open Interview", "فتح المقابلة")}
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
