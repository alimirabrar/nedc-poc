"use client";
import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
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
  category: "experience" | "technical" | "role" | "problem_solving";
  prompt: string;
}

const CAT_LABELS: Record<string, string> = {
  experience: "Previous Experience",
  technical: "Technical Depth",
  role: "Role & Safety Alignment",
  problem_solving: "Applied Problem-Solving",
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
  const [recording, setRecording] = useState(false);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [assistantText, setAssistantText] = useState("");
  const [answerDraft, setAnswerDraft] = useState("");
  const [turns, setTurns] = useState<InterviewTurn[]>([]);
  const [engineLabel, setEngineLabel] = useState("Gemini Live");
  const [completedRecord, setCompletedRecord] = useState<InterviewRecord | null>(null);
  const [error, setError] = useState("");
  const recRef = useRef<any>(null);

  const speak = (text: string) => {
    if (!voiceEnabled || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang === "ar" ? "ar-OM" : "en-US";
      u.rate = 1.02;
      window.speechSynthesis.speak(u);
    } catch {}
  };

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      try { recRef.current?.stop(); } catch {}
    };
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
      setEngineLabel(data.mode === "gemini" ? `Gemini Live (${data.model})` : "Gemini Live (Structured)");
      const firstQ = data.questions?.[0]?.prompt || "";
      const intro = `${data.greeting}\n\n${firstQ}`;
      setAssistantText(intro);
      setStarted(true);
      setActiveIdx(0);
      speak(intro);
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
      setError(L("Voice recognition is not supported in this browser — please type your answer below.", "التعرف الصوتي غير مدعوم في هذا المتصفح — يرجى كتابة إجابتك أدناه."));
      return;
    }
    if (recording) {
      try { recRef.current?.stop(); } catch {}
      setRecording(false);
      return;
    }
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
  };

  const submitAnswer = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!answerDraft.trim() || busy || !questions[activeIdx]) return;
    if (recording) {
      try { recRef.current?.stop(); } catch {}
      setRecording(false);
    }
    setBusy(true);
    setError("");
    const currentQ = questions[activeIdx];
    const nextQ = questions[activeIdx + 1] || null;
    const ans = answerDraft.trim();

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
          nextQuestion: nextQ?.prompt || null,
          lang,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to evaluate answer");

      const newTurn: InterviewTurn = {
        qIndex: activeIdx + 1,
        category: currentQ.category,
        question: currentQ.prompt,
        answer: ans,
        score: data.score ?? 75,
        feedback: data.feedback || "",
      };
      const updatedTurns = [...turns, newTurn];
      setTurns(updatedTurns);
      setAnswerDraft("");

      if (nextQ) {
        setActiveIdx(activeIdx + 1);
        setAssistantText(data.spokenReply);
        speak(data.spokenReply);
      } else {
        setAssistantText(data.spokenReply);
        speak(data.spokenReply);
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
        provider: data.mode === "gemini" ? "Gemini Live" : "Gemini 2.0 Flash",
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
              {L("NEDC Gemini Live AI Interview", "مقابلة نماء المباشرة عبر Gemini Live")}
              <span className="chip bg-white/10 text-white text-[10px]">{engineLabel}</span>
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
                {L("Candidate Consent & Interview Structure", "موافقة المرشح وهيكل المقابلة")}
              </div>
              <p>
                {L(
                  "This live AI interview consists of 4 structured questions covering experience, technical depth, role alignment, and problem-solving. You can speak using your microphone or type your answers. All AI scores are advisory only; final hiring decisions are made by human HR & engineering reviewers.",
                  "تتكون هذه المقابلة المباشرة من 4 أسئلة منظمة تغطي الخبرة والعمق الفني وملاءمة الوظيفة وحل المشكلات. يمكنك التحدث عبر الميكروفون أو الكتابة. جميع درجات الذكاء الاصطناعي استشارية فقط والقرار النهائي للموارد البشرية."
                )}
              </p>
            </div>

            <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              {L("I consent to participate in this structured Gemini Live interview and have my transcript reviewed by the NEDC hiring team.", "أوافق على المشاركة في المقابلة المباشرة ومراجعة النص من قبل فريق التوظيف في نماء.")}
            </label>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={!consent || busy}
                onClick={startInterview}
                className="btn-primary text-xs"
              >
                <Sparkles size={14} />
                {busy ? L("Connecting Gemini Live...", "جاري الاتصال بـ Gemini Live...") : L("Start Live Interview", "بدء المقابلة المباشرة")}
              </button>
            </div>
          </div>
        )}

        {/* Phase 2: Active Live Interview */}
        {started && !completedRecord && (
          <div className="space-y-4">
            {/* Progress */}
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-navy">
                {L(`Question ${activeIdx + 1} of ${questions.length}`, `السؤال ${activeIdx + 1} من ${questions.length}`)} ·{" "}
                <span className="text-brand-600">{CAT_LABELS[questions[activeIdx]?.category || "experience"]}</span>
              </span>
              <div className="w-40 h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand-500 transition-all duration-300"
                  style={{ width: `${((activeIdx + 1) / Math.max(1, questions.length)) * 100}%` }}
                />
              </div>
            </div>

            {/* AI Interviewer Prompt Card */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-brand-600">
                <Sparkles size={13} /> {L("Gemini Live Interviewer", "محاور Gemini المباشر")}
              </div>
              <div className="text-sm text-navy font-medium whitespace-pre-line leading-relaxed">
                {assistantText}
              </div>
            </div>

            {/* Completed Turns Preview */}
            {turns.length > 0 && (
              <div className="space-y-2 max-h-40 overflow-y-auto scroll-thin">
                {turns.map((t) => (
                  <div key={t.qIndex} className="p-2.5 rounded-xl border border-slate-200/80 bg-white text-xs flex justify-between items-start gap-3">
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-700 truncate">Q{t.qIndex}: {t.question}</div>
                      <div className="text-slate-500 truncate mt-0.5">{t.answer}</div>
                    </div>
                    <span className="chip bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0 font-bold">
                      {t.score}/100
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Candidate Answer Box + Voice Mic */}
            <form onSubmit={submitAnswer} className="space-y-2">
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>{L("Speak via microphone or type your response below:", "تحدث عبر الميكروفون أو اكتب إجابتك أدناه:")}</span>
                {recording && (
                  <span className="text-rose-600 font-semibold flex items-center gap-1 animate-pulse">
                    ● {L("Listening...", "جاري الاستماع...")}
                  </span>
                )}
              </div>
              <textarea
                rows={4}
                value={answerDraft}
                onChange={(e) => setAnswerDraft(e.target.value)}
                placeholder={L("Your spoken or typed answer appears here...", "ستظهر إجابتك الصوتية أو المكتوبة هنا...")}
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
                  disabled={busy || !answerDraft.trim()}
                  className="btn-primary text-xs"
                >
                  <Send size={14} />
                  {busy
                    ? L("Evaluating...", "جاري التقييم...")
                    : activeIdx + 1 === questions.length
                    ? L("Submit Final Answer & Generate Scorecard", "إرسال الإجابة النهائية وإصدار التقرير")
                    : L("Submit Answer & Next Question", "إرسال والانتقال للسؤال التالي")}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Phase 3: Completed Scorecard */}
        {completedRecord && (
          <div className="space-y-4 py-2">
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="text-emerald-600 shrink-0" size={24} />
                <div>
                  <div className="font-bold text-sm text-emerald-950">
                    {L("Interview Completed & Saved to Interview Intelligence", "اكتملت المقابلة وتم حفظ التقرير في ذكاء المقابلات")}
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
                {L("View Full Scorecard in Interview Intelligence", "عرض التقرير الكامل في ذكاء المقابلات")}
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
