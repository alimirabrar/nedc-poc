"use client";
import React, { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Briefcase,
  Check,
  Clipboard,
  ExternalLink,
  Plus,
  Radio,
  Search,
  Send,
  Share2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import {
  APPLICATION_STAGES,
  ApplicationStage,
  CandidateApplication,
  JobPosting,
  JobStatus,
} from "@/lib/talent";
import SkillTagInput from "@/components/SkillTagInput";
import LiveInterviewRoom from "@/components/LiveInterviewRoom";

export default function TalentAcquisition() {
  const {
    L,
    lang,
    jobs,
    createJob,
    toggleJobStatus,
    applications,
    applyToJob,
    moveApplicationStage,
  } = useStore();

  const [tab, setTab] = useState<"jobs" | "pipeline">("jobs");
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState<"ALL" | ApplicationStage>("ALL");
  const [jobModalOpen, setJobModalOpen] = useState(false);
  const [shareJob, setShareJob] = useState<JobPosting | null>(null);
  const [applyJob, setApplyJob] = useState<JobPosting | null>(null);
  const [selectedAppId, setSelectedAppId] = useState<string>(applications[0]?.id || "");
  const [liveToken, setLiveToken] = useState<string | null>(null);

  const filteredJobs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobs.filter(
      (j) =>
        !q ||
        j.title.toLowerCase().includes(q) ||
        j.department.toLowerCase().includes(q) ||
        j.requiredSkills.some((s) => s.toLowerCase().includes(q))
    );
  }, [jobs, search]);

  const filteredApps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((a) => {
      const stageOk = stageFilter === "ALL" || a.stage === stageFilter;
      const textOk =
        !q ||
        a.fullName.toLowerCase().includes(q) ||
        a.jobTitle.toLowerCase().includes(q) ||
        a.skills.some((s) => s.toLowerCase().includes(q));
      return stageOk && textOk;
    });
  }, [applications, stageFilter, search]);

  const selectedApp =
    applications.find((a) => a.id === selectedAppId) || filteredApps[0] || null;

  const publishedCount = jobs.filter((j) => j.status === "Published").length;
  const interviewCount = applications.filter(
    (a) => a.stage === "Interview" || a.stage === "Shortlisted"
  ).length;
  const avgAts = applications.length
    ? Math.round(applications.reduce((s, a) => s + a.atsScore, 0) / applications.length)
    : 0;

  return (
    <div className="p-3 sm:p-5 space-y-5">
      {/* Hero Banner */}
      <div className="hero p-5 sm:p-7 text-white flex flex-col xl:flex-row justify-between items-start xl:items-center gap-5">
        <div>
          <div className="text-lg sm:text-[22px] leading-tight font-semibold tracking-tight flex items-center gap-3">
            <span className="w-11 h-11 shrink-0 rounded-xl bg-brand-500 text-white flex items-center justify-center shadow-brand">
              <Briefcase size={21} />
            </span>
            {L("Talent Acquisition, Job Postings & Hiring Pipeline", "استقطاب المواهب، نشر الوظائف ومسار التوظيف")}
          </div>
          <div className="text-[13px] text-white/60 mt-2 sm:ps-14 max-w-3xl">
            {L(
              "Create & publish NEDC requisitions, share public career links, run transparent ATS skill matching, and launch NAMA Live AI interviews.",
              "إنشاء ونشر الشواغر الوظيفية، مشاركة روابط التقديم، مطابقة المهارات بشفافية، وإطلاق مقابلات نماء المباشرة."
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="segmented text-xs">
            <button
              onClick={() => setTab("jobs")}
              className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                tab === "jobs" ? "bg-white text-navy shadow-sm" : "text-white/75 hover:text-white"
              }`}
            >
              {L("Jobs & Postings", "الوظائف والشواغر")} ({jobs.length})
            </button>
            <button
              onClick={() => setTab("pipeline")}
              className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                tab === "pipeline" ? "bg-white text-navy shadow-sm" : "text-white/75 hover:text-white"
              }`}
            >
              {L("Hiring Pipeline (CRM)", "مسار المرشحين")} ({applications.length})
            </button>
          </div>
          <a href="/careers" target="_blank" rel="noreferrer" className="btn-ghost text-xs bg-white/10 text-white border-white/20 hover:bg-white/20">
            <ExternalLink size={14} /> {L("Open /careers", "صفحة الوظائف")}
          </a>
          <button onClick={() => setJobModalOpen(true)} className="btn-primary text-xs">
            <Plus size={14} /> {L("Create Job Posting", "إنشاء وظيفة جديدة")}
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="panel p-4">
          <div className="kpi-label">{L("Published Requisitions", "الوظائف المنشورة")}</div>
          <div className="text-[26px] font-bold text-navy mt-1 tabular-nums">{publishedCount}</div>
          <div className="text-[11px] text-slate-500">{jobs.length} {L("total roles", "إجمالي الأدوار")}</div>
        </div>
        <div className="panel p-4">
          <div className="kpi-label">{L("Active Candidates", "المرشحون النشطون")}</div>
          <div className="text-[26px] font-bold text-navy mt-1 tabular-nums">{applications.length}</div>
          <div className="text-[11px] text-slate-500">{L("Across all stages", "عبر جميع المراحل")}</div>
        </div>
        <div className="panel p-4">
          <div className="kpi-label">{L("Shortlisted & Interview", "القائمة القصيرة والمقابلات")}</div>
          <div className="text-[26px] font-bold text-brand-600 mt-1 tabular-nums">{interviewCount}</div>
          <div className="text-[11px] text-slate-500">{L("Ready for NAMA Live AI", "جاهز لمقابلة نماء")}</div>
        </div>
        <div className="panel p-4">
          <div className="kpi-label">{L("Avg ATS Skill Match", "متوسط تطابق المهارات")}</div>
          <div className="text-[26px] font-bold text-emerald-600 mt-1 tabular-nums">{avgAts}%</div>
          <div className="text-[11px] text-slate-500">{L("Transparent rule-based ATS", "تقييم شفاف للمهارات")}</div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="panel p-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute start-3 top-2.5 text-slate-400" size={15} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              tab === "jobs"
                ? L("Search jobs by title, department or skill...", "ابحث عن وظيفة أو قسم أو مهارة...")
                : L("Search candidates by name, role or skill...", "ابحث عن مرشح أو وظيفة أو مهارة...")
            }
            className="w-full ps-9 pe-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
        </div>

        {tab === "pipeline" && (
          <div className="flex flex-wrap gap-1.5">
            {(["ALL", ...APPLICATION_STAGES] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStageFilter(st)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                  stageFilter === st
                    ? "bg-brand-500 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* TAB 1: JOBS & POSTINGS */}
      {tab === "jobs" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredJobs.map((job) => {
            const count = applications.filter((a) => a.jobId === job.id).length;
            return (
              <div key={job.id} className="panel p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="chip bg-navy text-white mono text-[10px]">{job.id}</span>
                        <span
                          className={`chip text-[10px] ${
                            job.status === "Published"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : job.status === "Draft"
                              ? "bg-amber-50 text-amber-800 border border-amber-200"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {job.status}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-navy mt-1.5">
                        {lang === "ar" ? job.titleAr : job.title}
                      </h3>
                      <div className="text-xs text-slate-500">
                        {job.department} · {job.location} · {job.experienceMin}+ yrs
                      </div>
                    </div>
                    <div className="text-end shrink-0">
                      <div className="text-lg font-bold text-navy tabular-nums">{count}</div>
                      <div className="text-[10px] text-slate-500">{L("applicants", "متقدم")}</div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">{job.description}</p>

                  <div className="flex flex-wrap gap-1.5">
                    {job.requiredSkills.map((sk) => (
                      <span key={sk} className="chip bg-brand-50 text-brand-700 border border-brand-200 text-[10px]">
                        {sk}
                      </span>
                    ))}
                    {job.preferredSkills.map((sk) => (
                      <span key={sk} className="chip bg-slate-100 text-slate-600 text-[10px]">
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {job.status !== "Published" ? (
                      <button
                        onClick={() => toggleJobStatus(job.id, "Published")}
                        className="btn-primary !py-1.5 !px-3 text-xs"
                      >
                        <Send size={13} /> {L("Publish Role", "نشر الوظيفة")}
                      </button>
                    ) : (
                      <button
                        onClick={() => toggleJobStatus(job.id, "Closed")}
                        className="btn-ghost !py-1.5 !px-3 text-xs"
                      >
                        {L("Close Role", "إغلاق")}
                      </button>
                    )}
                    <button
                      onClick={() => setShareJob(job)}
                      className="btn-ghost !py-1.5 !px-3 text-xs"
                    >
                      <Share2 size={13} /> {L("Share / Careers Link", "مشاركة الرابط")}
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setApplyJob(job)}
                      className="btn-ghost !py-1.5 !px-3 text-xs text-brand-700 border-brand-200 bg-brand-50/60 hover:bg-brand-50"
                    >
                      <UserPlus size={13} /> {L("Add Candidate", "إضافة مرشح")}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: HIRING PIPELINE (CRM) */}
      {tab === "pipeline" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Candidate List */}
          <div className="lg:col-span-5 panel p-3 space-y-2 max-h-[620px] overflow-y-auto scroll-thin">
            {filteredApps.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                {L("No candidates match this filter.", "لا يوجد مرشحون مطابقون.")}
              </div>
            ) : (
              filteredApps.map((app) => {
                const active = selectedApp?.id === app.id;
                return (
                  <button
                    key={app.id}
                    onClick={() => setSelectedAppId(app.id)}
                    className={`w-full text-start p-3.5 rounded-xl border transition flex items-start justify-between gap-3 ${
                      active
                        ? "bg-brand-50/50 border-brand-400 shadow-sm"
                        : "bg-white border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-navy truncate">{app.fullName}</span>
                        <span className="chip bg-slate-100 text-slate-700 text-[10px]">{app.stage}</span>
                      </div>
                      <div className="text-xs text-slate-500 truncate mt-0.5">{app.jobTitle}</div>
                      <div className="text-[11px] text-slate-400 mt-1">
                        {app.experienceYears} yrs · {app.location} · {app.source}
                      </div>
                    </div>

                    <div className="text-end shrink-0">
                      <div
                        className={`text-base font-extrabold tabular-nums ${
                          app.atsScore >= 80
                            ? "text-emerald-600"
                            : app.atsScore >= 60
                            ? "text-amber-600"
                            : "text-rose-600"
                        }`}
                      >
                        {app.atsScore}%
                      </div>
                      <div className="text-[10px] text-slate-400">ATS</div>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Candidate Detail Drawer */}
          <div className="lg:col-span-7 panel p-5 space-y-4">
            {!selectedApp ? (
              <div className="p-10 text-center text-xs text-slate-400">
                {L("Select a candidate to inspect ATS matching and launch Gemini Live interviews.", "اختر مرشحاً لعرض مطابقة المهارات وإطلاق مقابلة Gemini.")}
              </div>
            ) : (
              <>
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-slate-200">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="chip bg-navy text-white mono text-[10px]">{selectedApp.id}</span>
                      <span className="chip bg-brand-50 text-brand-700 border border-brand-200 text-[10px]">
                        {selectedApp.stage}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-navy mt-1">{selectedApp.fullName}</h3>
                    <div className="text-xs text-slate-500">
                      {selectedApp.jobTitle} · {selectedApp.email} · {selectedApp.phone}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setLiveToken(selectedApp.interviewToken)}
                      className="btn-primary text-xs"
                    >
                      <Radio size={14} /> {L("Launch NAMA Live AI Interview", "إطلاق مقابلة نماء المباشرة")}
                    </button>
                    <a
                      href={`/interview/${encodeURIComponent(selectedApp.interviewToken)}?name=${encodeURIComponent(selectedApp.fullName)}&role=${encodeURIComponent(selectedApp.jobTitle)}&email=${encodeURIComponent(selectedApp.email)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-ghost text-xs"
                    >
                      <ExternalLink size={13} /> {L("Open Candidate Link", "فتح رابط المرشح")}
                    </a>
                  </div>
                </div>

                {/* Stage Pipeline Selector */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {L("Move Pipeline Stage", "تغيير مرحلة المرشح")}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {APPLICATION_STAGES.map((st) => (
                      <button
                        key={st}
                        onClick={() => moveApplicationStage(selectedApp.id, st)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                          selectedApp.stage === st
                            ? "bg-navy text-white border-navy"
                            : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Summary */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                  {selectedApp.summary}
                </div>

                {/* Transparent Deterministic ATS Breakdown */}
                {selectedApp.atsComponents && selectedApp.atsComponents.length > 0 && (
                  <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      {L("Engineering ATS Score Breakdown (Non-AI)", "تفصيل درجة تطابق المهارات (خوارزمية حتمية)")}
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {selectedApp.atsComponents.map((comp) => (
                        <div key={comp.criterion} className="p-2 rounded-lg bg-white border border-slate-200 flex items-center justify-between">
                          <span className="text-slate-600">{comp.criterion} <span className="text-[10px] text-slate-400">({comp.weight}%)</span></span>
                          <span className="font-bold text-navy tabular-nums">{comp.score}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Transparent ATS Breakdown */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl border border-emerald-200 bg-emerald-50/40 space-y-1.5">
                    <div className="font-bold text-emerald-800">
                      {L("Matched Skills", "المهارات المتطابقة")} ({selectedApp.matchedSkills.length})
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {selectedApp.matchedSkills.map((sk) => (
                        <span key={sk} className="chip bg-white text-emerald-700 border border-emerald-200 text-[10px]">
                          ✓ {sk}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl border border-amber-200 bg-amber-50/40 space-y-1.5">
                    <div className="font-bold text-amber-800">
                      {L("Skill Gaps / To Probe", "فجوات للمقابلة")} ({selectedApp.missingSkills.length})
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {selectedApp.missingSkills.length === 0 ? (
                        <span className="text-[11px] text-emerald-700 font-medium">
                          {L("100% of must-have skills matched", "تطابق كامل للمهارات المطلوبة")}
                        </span>
                      ) : (
                        selectedApp.missingSkills.map((sk) => (
                          <span key={sk} className="chip bg-white text-amber-800 border border-amber-200 text-[10px]">
                            • {sk}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* CREATE JOB MODAL */}
      {jobModalOpen && (
        <CreateJobModal
          L={L}
          onClose={() => setJobModalOpen(false)}
          onCreate={(payload) => {
            createJob(payload);
            setJobModalOpen(false);
          }}
        />
      )}

      {/* SHARE JOB MODAL */}
      {shareJob && <ShareJobModal job={shareJob} L={L} onClose={() => setShareJob(null)} />}

      {/* ADD / APPLY CANDIDATE MODAL */}
      {applyJob && (
        <AddCandidateModal
          job={applyJob}
          L={L}
          onClose={() => setApplyJob(null)}
          onSubmit={(payload) => {
            const app = applyToJob(payload);
            setApplyJob(null);
            if (app) {
              setTab("pipeline");
              setSelectedAppId(app.id);
            }
          }}
        />
      )}

      {/* INLINE GEMINI LIVE INTERVIEW MODAL */}
      {liveToken && (
        <div className="modal-backdrop p-4" onClick={() => setLiveToken(null)}>
          <div className="w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <LiveInterviewRoom token={liveToken} onClose={() => setLiveToken(null)} />
          </div>
        </div>
      )}
    </div>
  );
}

function CreateJobModal({
  L,
  onClose,
  onCreate,
}: {
  L: (en: string, ar: string) => string;
  onClose: () => void;
  onCreate: (j: any) => void;
}) {
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("Grid Engineering");
  const [location, setLocation] = useState("Muscat Grid HQ · Full-time");
  const [employmentType, setEmploymentType] = useState<"Full time" | "Part time" | "Contract" | "Internship">("Full time");
  const [experienceMin, setExperienceMin] = useState(3);
  const [domain, setDomain] = useState("Utility Operations");
  const [requiredSkills, setRequiredSkills] = useState<string[]>(["SCADA", "HSE / Electrical Safety"]);
  const [preferredSkills, setPreferredSkills] = useState<string[]>(["Arabic / English Bilingual"]);
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [status, setStatus] = useState<JobStatus>("Published");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !requiredSkills.length) return;
    onCreate({
      title: title.trim(),
      titleAr: title.trim(),
      department,
      location,
      employmentType,
      experienceMin: Number(experienceMin),
      domain,
      requiredSkills,
      preferredSkills,
      description: description.trim() || `Role within ${department} at Nama Electricity Distribution Company.`,
      requirements: requirements.trim() || `${experienceMin}+ years relevant experience.`,
      status,
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal w-full max-w-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto scroll-thin" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b pb-3">
          <div>
            <div className="text-[11px] font-bold uppercase text-brand-600">{L("New Requisition", "طلب توظيف جديد")}</div>
            <h3 className="text-base font-bold text-navy">{L("Create a Job Posting", "إنشاء وظيفة جديدة")}</h3>
          </div>
          <button onClick={onClose} className="icon-btn"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="font-semibold text-slate-700 block mb-1">{L("Job Title *", "المسمى الوظيفي *")}</label>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Substation Maintenance Lead" className="w-full border rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">{L("Department *", "القسم *")}</label>
            <input required value={department} onChange={(e) => setDepartment(e.target.value)} className="w-full border rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">{L("Location *", "الموقع *")}</label>
            <input required value={location} onChange={(e) => setLocation(e.target.value)} className="w-full border rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">{L("Employment Type", "نوع التوظيف")}</label>
            <select value={employmentType} onChange={(e) => setEmploymentType(e.target.value as any)} className="w-full border rounded-lg px-3 py-2">
              <option>Full time</option><option>Part time</option><option>Contract</option><option>Internship</option>
            </select>
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">{L("Min Experience (Years)", "الحد الأدنى للخبرة")}</label>
            <input type="number" min={0} max={40} value={experienceMin} onChange={(e) => setExperienceMin(Number(e.target.value))} className="w-full border rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">{L("Initial Status", "الحالة")}</label>
            <select value={status} onChange={(e) => setStatus(e.target.value as JobStatus)} className="w-full border rounded-lg px-3 py-2">
              <option value="Published">Published (Live on Careers)</option>
              <option value="Draft">Draft</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <SkillTagInput label={L("Must-Have Skills (for ATS Matching)", "المهارات الأساسية")} value={requiredSkills} onChange={setRequiredSkills} required />
          </div>
          <div className="sm:col-span-2">
            <SkillTagInput label={L("Preferred Skills", "المهارات المفضلة")} value={preferredSkills} onChange={setPreferredSkills} />
          </div>
          <div className="sm:col-span-2">
            <label className="font-semibold text-slate-700 block mb-1">{L("Job Description", "وصف الوظيفة")}</label>
            <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe responsibilities and grid impact..." className="w-full border rounded-lg px-3 py-2" />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2 border-t">
            <button type="button" onClick={onClose} className="btn-ghost">{L("Cancel", "إلغاء")}</button>
            <button type="submit" className="btn-primary"><Plus size={14} /> {L("Save Job Posting", "حفظ الوظيفة")}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ShareJobModal({
  job,
  L,
  onClose,
}: {
  job: JobPosting;
  L: (en: string, ar: string) => string;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
  const careersUrl = `${origin}/careers/${job.slug}`;
  const postText = [
    `We're hiring at Nama Electricity Distribution Company (NEDC): ${job.title}`,
    "",
    job.description,
    "",
    `Experience: ${job.experienceMin}+ years · ${job.location}`,
    `Key skills: ${job.requiredSkills.join(", ")}`,
    "",
    `Apply now: ${careersUrl}`,
    "#Hiring #NEDC #OmanCareers",
  ].join("\n");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(postText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal w-full max-w-xl p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b pb-3">
          <div>
            <div className="text-[11px] font-bold uppercase text-brand-600">{L("LinkedIn & Careers Share", "مشاركة الوظيفة")}</div>
            <h3 className="text-base font-bold text-navy">{job.title}</h3>
          </div>
          <button onClick={onClose} className="icon-btn"><X size={18} /></button>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2 text-xs">
          <div className="font-bold text-navy">{job.department} · {job.employmentType}</div>
          <p className="text-slate-600">{job.description}</p>
          <a href={`/careers/${job.slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-brand-600 font-semibold hover:underline">
            {L("Open Public Careers Application Page", "فتح صفحة التقديم العامة")} <ArrowUpRight size={13} />
          </a>
        </div>

        <div className="space-y-1 text-xs">
          <label className="font-semibold text-slate-700 block">{L("Suggested Social Post", "نص المنشور المقترح")}</label>
          <textarea readOnly rows={6} value={postText} className="w-full border rounded-lg p-2.5 text-xs bg-white" />
        </div>

        <div className="flex justify-end gap-2">
          <button onClick={copy} className="btn-ghost text-xs">
            {copied ? <Check size={14} /> : <Clipboard size={14} />}
            {copied ? L("Copied!", "تم النسخ") : L("Copy Post Text", "نسخ النص")}
          </button>
          <a
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(careersUrl)}`}
            target="_blank"
            rel="noreferrer"
            className="btn-primary text-xs"
          >
            <ExternalLink size={14} /> {L("Share on LinkedIn", "نشر على لينكدإن")}
          </a>
        </div>
      </div>
    </div>
  );
}

function AddCandidateModal({
  job,
  L,
  onClose,
  onSubmit,
}: {
  job: JobPosting;
  L: (en: string, ar: string) => string;
  onClose: () => void;
  onSubmit: (p: any) => void;
}) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("+968 9");
  const [location, setLocation] = useState("Muscat, Oman");
  const [experienceYears, setExperienceYears] = useState(4);
  const [skills, setSkills] = useState<string[]>(job.requiredSkills.slice(0, 2));
  const [summary, setSummary] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) return;
    onSubmit({
      jobId: job.id,
      fullName: fullName.trim(),
      email: email.trim(),
      phone,
      location,
      experienceYears: Number(experienceYears),
      skills,
      summary: summary.trim() || `Candidate applying for ${job.title} with ${experienceYears} years experience.`,
      source: "Recruiter Direct Entry",
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal w-full max-w-lg p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b pb-3">
          <div>
            <div className="text-[11px] font-bold uppercase text-brand-600">{job.title}</div>
            <h3 className="text-base font-bold text-navy">{L("Add / Apply Candidate", "إضافة مرشح للوظيفة")}</h3>
          </div>
          <button onClick={onClose} className="icon-btn"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">{L("Full Name *", "الاسم الكامل *")}</label>
              <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Eng. Khalid Al-Kindi" className="w-full border rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">{L("Email *", "البريد *")}</label>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="khalid@example.om" className="w-full border rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">{L("Phone", "الهاتف")}</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full border rounded-lg px-3 py-2" />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">{L("Experience (Years)", "سنوات الخبرة")}</label>
              <input type="number" min={0} max={40} value={experienceYears} onChange={(e) => setExperienceYears(Number(e.target.value))} className="w-full border rounded-lg px-3 py-2" />
            </div>
          </div>
          <SkillTagInput label={L("Candidate Skills", "مهارات المرشح")} value={skills} onChange={setSkills} />
          <div>
            <label className="font-semibold text-slate-700 block mb-1">{L("Profile Summary", "نبذة عن المرشح")}</label>
            <textarea rows={2} value={summary} onChange={(e) => setSummary(e.target.value)} className="w-full border rounded-lg px-3 py-2" />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t">
            <button type="button" onClick={onClose} className="btn-ghost">{L("Cancel", "إلغاء")}</button>
            <button type="submit" className="btn-primary"><UserPlus size={14} /> {L("Score & Add to Pipeline", "تقييم وإضافة للمسار")}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
