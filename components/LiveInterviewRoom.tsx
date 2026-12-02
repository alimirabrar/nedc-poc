"use client";
import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Code2,
  Mic,
  MicOff,
  Send,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  ArrowRight,
  Radio,
} from "lucide-react";
import { useStore } from "@/lib/store";
import type { CandidateApplication, InterviewRecord, InterviewTurn, JobPosting } from "@/lib/talent";

interface Props {
  token: string;
  onClose?: () => void;
  onCompleted?: (record: InterviewRecord) => void;
}

interface QuestionItem {
  category: "experience" | "technical" | "role" | "problem_solving" | "coding";
  prompt: string;
}

const CAT_LABELS: Record<string, string> = {
  experience: "Previous Experience",
  technical: "Technical Depth",
  role: "Role & Safety Alignment",
  problem_solving: "Applied Problem-Solving",
  coding: "Live Coding Assessment",
};

export default function LiveInterviewRoom({ token, onClose, onCompleted }: Props) {
  const { L, lang, applications, jobs, settings, saveInterview, jump } = useStore();

  const candidate: CandidateApplication | undefined = applications.find(
    (a) => a.interviewToken === token
  );
  const job: JobPosting | undefined = jobs.find((j) => j.id === candidate?.jobId);

  const [consent, setConsent] = useState(false);
  const [started, setStarted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [aiSpeaking, setAiSpeaking] = useState(false);
  const [recording, setRecording] = useState(false);
  const [isDeveloper, setIsDeveloper] = useState(false);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [assistantText, setAssistantText] = useState("");
  const [answerDraft, setAnswerDraft] = useState("");
  const [codeLanguage, setCodeLanguage] = useState("TypeScript");
  const [codeDraft, setCodeDraft] = useState("");
  const [safetyConfirm, setSafetyConfirm] = useState(false);
  const [turns, setTurns] = useState<InterviewTurn[]>([]);
  const [completedRecord, setCompletedRecord] = useState<InterviewRecord | null>(null);
  const [error, setError] = useState("");
  const recRef = useRef<any>(null);

  const showCodingCanvas =
    started &&
    !completedRecord &&
    isDeveloper &&
    (activeIdx >= Math.max(0, questions.length - 2) || questions[activeIdx]?.category === "coding");

  const showUtilityScenarioCheck =
    started &&
    !completedRecord &&
    !isDeveloper &&
    activeIdx === Math.max(0, questions.length - 1);

  const startMic = () => {
    if (typeof window === "undefined" || recording) return;
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) return;
    try {
      const r = new SpeechRec();
      r.lang = lang === "ar" ? "ar-OM" : "en-US";
      r.interimResults = true;
      r.continuous = true;
      r.onstart = () => setRecording(true);
      r.onend = () => setRecording(false);
      r.onerror = () => setRecording(false);
      r.onresult = (evt: any) => {
        let full = "";
        for (let i = 0; i < evt.results.length; i++) {
          full += evt.results[i][0].transcript + " ";
        }
        setAnswerDraft(full.trim());
      };
      recRef.current = r;
      r.start();
    } catch {}
  };

  const stopMic = () => {
    try { recRef.current?.stop(); } catch {}
    setRecording(false);
  };

  const speak = (text: string, autoListenAfter = false) => {
    if (!voiceEnabled || typeof window === "undefined" || !("speechSynthesis" in window)) {
      if (autoListenAfter) startMic();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang === "ar" ? "ar-OM" : "en-US";
      u.rate = 1.02;
      u.onstart = () => setAiSpeaking(true);
      u.onend = () => {
        setAiSpeaking(false);
        if (autoListenAfter) startMic();
      };
      u.onerror = () => setAiSpeaking(false);
      window.speechSynthesis.speak(u);
    } catch {
      setAiSpeaking(false);
    }
  };

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      stopMic();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startInterview = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "start",
          geminiApiKey: settings.geminiApiKey || undefined,
          jobTitle: job?.title || candidate?.jobTitle || "Utility Engineer",
          requiredSkills: job?.requiredSkills || candidate?.skills || [],
          candidateName: candidate?.fullName || "Candidate",
          lang,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to initialize interview");
      setQuestions(data.questions || []);
      setIsDeveloper(Boolean(data.isDeveloper));
      const firstQ = data.questions?.[0]?.prompt || "";
      const intro = `${data.greeting}\n\n${firstQ}`;
      setAssistantText(intro);
      setStarted(true);
      setActiveIdx(0);
      speak(intro, !data.isDeveloper);
    } catch (e: any) {
      setError(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  };

  const toggleMic = () => {
    if (typeof window === "undefined") return;
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setError(
        L(
          "Voice recognition is not supported in this browser — please type your answer below.",
          "التعرف الصوتي غير مدعوم في هذا المتصفح — يرجى كتابة إجابتك أدناه."
        )
      );
      return;
    }
    if (recording) stopMic();
    else startMic();
  };

  const submitAnswer = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if ((!answerDraft.trim() && !codeDraft.trim()) || busy || !questions[activeIdx]) return;
    stopMic();
    setBusy(true);
    setError("");
    const currentQ = questions[activeIdx];
    const nextQ = questions[activeIdx + 1] || null;
    const ans = answerDraft.trim() || "(Submitted via Coding Canvas)";

    try {
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "turn",
          geminiApiKey: settings.geminiApiKey || undefined,
          jobTitle: job?.title || candidate?.jobTitle || "Utility Engineer",
          requiredSkills: job?.requiredSkills || candidate?.skills || [],
          question: currentQ.prompt,
          answer: ans,
          code: showCodingCanvas ? `${codeLanguage}:\n${codeDraft}` : "",
          nextQuestion: nextQ?.prompt || null,
          lang,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to evaluate answer");

      const newTurn: InterviewTurn = {
        qIndex: activeIdx + 1,
        category: currentQ.category === "coding" ? "technical" : currentQ.category,
        question: currentQ.prompt,
        answer: showCodingCanvas && codeDraft.trim() ? `${ans}\n\n[${codeLanguage}]\n${codeDraft.trim()}` : ans,
        score: data.score ?? 75,
        feedback: data.feedback || "",
      };
      const updatedTurns = [...turns, newTurn];
      setTurns(updatedTurns);
      setAnswerDraft("");
      setCodeDraft("");

      if (nextQ) {
        setActiveIdx(activeIdx + 1);
        setAssistantText(data.spokenReply);
        speak(data.spokenReply, !isDeveloper);
      } else {
        setAssistantText(data.spokenReply);
        speak(data.spokenReply, false);
        await finishInterview(updatedTurns);
      }
    } catch (e: any) {
      setError(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  };

  const finishInterview = async (finalTurns: InterviewTurn[]) => {
    setBusy(true);
    try {
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "complete",
          geminiApiKey: settings.geminiApiKey || undefined,
          jobTitle: job?.title || candidate?.jobTitle || "Utility Engineer",
          candidateName: candidate?.fullName || "Candidate",
          transcript: finalTurns,
        }),
      });
      const data = await res.json();
      const rec: InterviewRecord = {
        id: `INT-${Date.now().toString(36).toUpperCase()}`,
        token,
        candidateId: candidate?.id || "APP-LIVE",
        candidateName: candidate?.fullName || "Live Candidate",
        candidateEmail: candidate?.email || "candidate@example.om",
        jobId: job?.id || "JOB-NEDC-LIVE",
        jobTitle: job?.title || candidate?.jobTitle || "NEDC Role",
        status: "Completed",
        provider: "NAMA Live AI",
        overallScore: data.overallScore || 80,
        recommendation: data.recommendation || "review_further",
        criteria: data.criteria || {
          experience_evidence: 80,
          technical_depth: 80,
          job_requirements_alignment: 80,
          problem_solving: 80,
        },
        summary: data.summary || "Completed live structured interview.",
        transcript: finalTurns,
        completedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
      };
      saveInterview(rec);
      setCompletedRecord(rec);
      onCompleted?.(rec);
    } catch (e: any) {
      setError(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="panel bg-white overflow-hidden border border-slate-200 shadow-lg max-w-4xl mx-auto">
      {/* Top Bar */}
      <div className="px-5 py-4 bg-gradient-to-r from-navy to-slate-900 text-white flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center shadow-brand">
            <Radio size={20} className={started && !completedRecord ? "animate-pulse" : ""} />
          </div>
          <div>
            <div className="font-bold text-sm flex items-center gap-2">
              {L("NAMA Live AI Interview", "مقابلة نماء الذكية المباشرة")}
              <span className="chip bg-white/10 text-white text-[10px]">
                {isDeveloper ? L("Voice + Coding Canvas", "صوت + لوحة برمجة") : L("90% Voice-to-Voice", "محادثة صوتية تفاعلية")}
              </span>
            </div>
            <div className="text-xs text-white/70">
              {candidate ? `${candidate.fullName} · ${candidate.jobTitle}` : L("Live Structured Assessment", "تقييم مقابلة مباشر")}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setVoiceEnabled((v) => !v)}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition"
            title={voiceEnabled ? "Mute AI voice" : "Unmute AI voice"}
          >
            {voiceEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition"
              aria-label="Close interview"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-5 space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {error}
          </div>
        )}

        {/* Phase 1: Consent Gate */}
        {!started && !completedRecord && (
          <div className="space-y-4 py-2">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs text-slate-600">
              <div className="font-bold text-sm text-navy flex items-center gap-2">
                <ShieldCheck className="text-brand-600" size={18} />
                {L("Candidate Consent & NAMA AI Voice Interview", "موافقة المرشح والمقابلة الصوتية المباشرة")}
              </div>
              <p>
                {L(
                  "This live NAMA AI interview conducts a natural voice-to-voice conversation covering your experience, technical depth, and problem-solving. For software & integration roles, an interactive Coding Canvas appears for the final two questions.",
                  "تجري مقابلة نماء الذكية حواراً صوتياً مباشراً يغطي الخبرة والعمق الفني وحل المشكلات. وللوظائف البرمجية تظهر لوحة برمجة تفاعلية في آخر سؤالين."
                )}
              </p>
            </div>

            <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              {L(
                "I consent to use my microphone for this NAMA AI voice interview and share the transcript with the hiring team.",
                "أوافق على استخدام الميكروفون للمقابلة الصوتية ومشاركة النص مع فريق التوظيف."
              )}
            </label>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={!consent || busy}
                onClick={startInterview}
                className="btn-primary text-xs"
              >
                <Mic size={14} />
                {busy ? L("Connecting NAMA Live AI...", "جاري الاتصال بـ NAMA AI...") : L("Start Voice Interview", "بدء المقابلة الصوتية")}
              </button>
            </div>
          </div>
        )}

        {/* Phase 2: Active Live Interview */}
        {started && !completedRecord && (
          <div className="space-y-4">
            {/* Progress + Voice State */}
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-navy">
                {L(`Question ${activeIdx + 1} of ${questions.length}`, `السؤال ${activeIdx + 1} من ${questions.length}`)} ·{" "}
                <span className="text-brand-600">{CAT_LABELS[questions[activeIdx]?.category || "experience"]}</span>
              </span>
              <div className="flex items-center gap-3">
                <span className={`chip text-[10px] ${aiSpeaking ? "bg-brand-50 text-brand-700 animate-pulse" : recording ? "bg-rose-50 text-rose-700 animate-pulse" : "bg-slate-100 text-slate-600"}`}>
                  {aiSpeaking ? L("NAMA AI Speaking...", "يتحدث NAMA AI...") : recording ? L("Listening to you...", "جاري الاستماع...") : L("Voice Ready", "الصوت جاهز")}
                </span>
                <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand-500 transition-all duration-300"
                    style={{ width: `${((activeIdx + 1) / Math.max(1, questions.length)) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* AI Interviewer Prompt Card */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-brand-600">
                <Sparkles size={13} /> {L("NAMA Live AI Interviewer", "محاور نماء الذكي المباشر")}
              </div>
              <div className="text-sm text-navy font-medium whitespace-pre-line leading-relaxed">
                {assistantText}
              </div>
            </div>

            {/* Coding Canvas (ONLY for Developer roles on last 2 questions) */}
            {showCodingCanvas && (
              <div className="rounded-2xl border border-slate-300 bg-slate-900 text-slate-100 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Code2 size={15} className="text-brand-400" />
                    {L("Interactive Coding Canvas (Developer Assessment)", "لوحة البرمجة التفاعلية")}
                  </div>
                  <select
                    value={codeLanguage}
                    onChange={(e) => setCodeLanguage(e.target.value)}
                    className="bg-slate-800 text-white text-xs rounded-lg px-2.5 py-1 border border-slate-700"
                  >
                    <option>TypeScript</option>
                    <option>Python</option>
                    <option>SQL / PL-SQL</option>
                    <option>JavaScript</option>
                  </select>
                </div>
                <textarea
                  rows={7}
                  value={codeDraft}
                  onChange={(e) => setCodeDraft(e.target.value)}
                  placeholder={`// Write your ${codeLanguage} solution here...`}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3 text-xs mono text-emerald-300 focus:outline-none focus:border-brand-500"
                />
              </div>
            )}

            {/* 10% Interactive Safety/Scenario Check for Electricity/Grid roles on final question */}
            {showUtilityScenarioCheck && (
              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-950 cursor-pointer">
                <input
                  type="checkbox"
                  checked={safetyConfirm}
                  onChange={(e) => setSafetyConfirm(e.target.checked)}
                />
                <span>
                  {L(
                    "Interactive Safety Check: I confirm Lockout/Tagout (LOTO) & permit-to-work isolation precedes any field fault diagnostic.",
                    "تحقق السلامة التفاعلي: أؤكد تطبيق إجراءات العزل الآمن وتصريح العمل قبل أي فحص ميداني للأعطال."
                  )}
                </span>
              </label>
            )}

            {/* Candidate Voice/Text Response */}
            <form onSubmit={submitAnswer} className="space-y-2">
              <textarea
                rows={3}
                value={answerDraft}
                onChange={(e) => setAnswerDraft(e.target.value)}
                placeholder={L("Speak into your microphone (live transcript appears here) or type...", "تحدث عبر الميكروفون ليظهر النص هنا أو اكتب إجابتك...")}
                className="w-full rounded-xl border border-slate-300 p-3 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                disabled={busy}
              />
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={toggleMic}
                  className={`btn text-xs border ${
                    recording
                      ? "bg-rose-50 border-rose-400 text-rose-700"
                      : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {recording ? <MicOff size={15} /> : <Mic size={15} />}
                  {recording ? L("Stop Mic", "إيقاف الميكروفون") : L("Speak Answer", "تحدث بالإجابة")}
                </button>

                <button
                  type="submit"
                  disabled={busy || (!answerDraft.trim() && !codeDraft.trim())}
                  className="btn-primary text-xs"
                >
                  <Send size={14} />
                  {busy
                    ? L("Evaluating...", "جاري التقييم...")
                    : activeIdx + 1 === questions.length
                    ? L("Finish & Generate Scorecard", "إنهاء وإصدار التقرير")
                    : L("Submit Answer", "إرسال الإجابة")}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Phase 3: Completed */}
        {completedRecord && (
          <div className="space-y-4 py-2">
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="text-emerald-600 shrink-0" size={24} />
                <div>
                  <div className="font-bold text-sm text-emerald-950">
                    {L("Interview Completed & Saved to Interview Intelligence", "اكتملت المقابلة وتم حفظ التقرير")}
                  </div>
                  <div className="text-xs text-emerald-800 mt-0.5">{completedRecord.summary}</div>
                </div>
              </div>
              <div className="text-center shrink-0 px-3">
                <div className="text-2xl font-black text-emerald-700">{completedRecord.overallScore}</div>
                <div className="text-[10px] text-emerald-700 uppercase font-bold">/ 100</div>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              {onClose && (
                <button type="button" onClick={onClose} className="btn-ghost text-xs">
                  {L("Close", "إغلاق")}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onClose?.();
                  jump("interviews");
                }}
                className="btn-primary text-xs"
              >
                {L("View Scorecard in Interview Intelligence", "عرض التقرير في ذكاء المقابلات")}
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
