"use client";
import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Code2,
  Languages,
  Maximize,
  Mic,
  MicOff,
  Send,
  ShieldCheck,
  Sparkles,
  UserRound,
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
  inviteName?: string;
  inviteRole?: string;
  inviteEmail?: string;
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

export default function LiveInterviewRoom({
  token,
  inviteName,
  inviteRole,
  inviteEmail,
  onClose,
  onCompleted,
}: Props) {
  const { lang: portalLang, applications, jobs, settings, saveInterview, jump } = useStore();

  const candidate: CandidateApplication | undefined = applications.find(
    (a) => a.interviewToken === token
  );
  const job: JobPosting | undefined = jobs.find(
    (j) => j.id === candidate?.jobId || (inviteRole && j.title.toLowerCase() === inviteRole.toLowerCase())
  );

  const displayName = inviteName || candidate?.fullName || "Candidate";
  const displayRole = inviteRole || job?.title || candidate?.jobTitle || "NEDC Role";
  const displayEmail = inviteEmail || candidate?.email || "candidate@example.om";

  const [interviewLang, setInterviewLang] = useState<"en" | "ar">(portalLang || "en");
  const [micGranted, setMicGranted] = useState(false);
  const [micError, setMicError] = useState("");
  const [consent, setConsent] = useState(false);
  const [started, setStarted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [proctorStopped, setProctorStopped] = useState(false);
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
  const fsArmedRef = useRef(false);

  const T = (en: string, ar: string) => (interviewLang === "ar" ? ar : en);

  const showCodingCanvas =
    started &&
    !completedRecord &&
    !proctorStopped &&
    isDeveloper &&
    (activeIdx >= Math.max(0, questions.length - 2) || questions[activeIdx]?.category === "coding");

  const showUtilityScenarioCheck =
    started &&
    !completedRecord &&
    !proctorStopped &&
    !isDeveloper &&
    activeIdx === Math.max(0, questions.length - 1);

  const requestMicrophone = async () => {
    setMicError("");
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setMicError(T("Microphone API unavailable in this browser.", "واجهة الميكروفون غير متاحة في هذا المتصفح."));
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((tr) => tr.stop());
      setMicGranted(true);
    } catch {
      setMicGranted(false);
      setMicError(
        T(
          "Microphone permission was denied. Please allow microphone access in your browser to proceed.",
          "تم رفض إذن الميكروفون. يرجى السماح بالوصول للميكروفون للمتابعة."
        )
      );
    }
  };

  const startMic = () => {
    if (typeof window === "undefined" || recording || proctorStopped) return;
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) return;
    try {
      const r = new SpeechRec();
      r.lang = interviewLang === "ar" ? "ar-OM" : "en-US";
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
      const targetLang = interviewLang === "ar" ? "ar-SA" : "en-US";
      u.lang = targetLang;
      const voices = window.speechSynthesis.getVoices?.() || [];
      const match =
        voices.find((v) => v.lang.toLowerCase().startsWith(interviewLang)) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(interviewLang === "ar" ? "ar" : "en"));
      if (match) u.voice = match;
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

  // Fullscreen proctoring guard: if user exits fullscreen during active interview, stop immediately
  useEffect(() => {
    const onFsChange = () => {
      const activeFs = Boolean(document.fullscreenElement);
      setIsFullscreen(activeFs);
      if (fsArmedRef.current && !activeFs && started && !completedRecord) {
        fsArmedRef.current = false;
        stopMic();
        if (typeof window !== "undefined" && "speechSynthesis" in window) {
          window.speechSynthesis.cancel();
        }
        setProctorStopped(true);
      }
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, completedRecord]);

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
      // Enter fullscreen proctored mode first
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen().catch(() => {});
      }
      if (document.fullscreenElement) {
        fsArmedRef.current = true;
        setIsFullscreen(true);
      }

      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "start",
          geminiApiKey: settings.geminiApiKey || undefined,
          jobTitle: displayRole,
          requiredSkills: job?.requiredSkills || candidate?.skills || [],
          candidateName: displayName,
          lang: interviewLang,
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
    if (typeof window === "undefined" || proctorStopped) return;
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setError(
        T(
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
    if ((!answerDraft.trim() && !codeDraft.trim()) || busy || !questions[activeIdx] || proctorStopped) return;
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
          jobTitle: displayRole,
          requiredSkills: job?.requiredSkills || candidate?.skills || [],
          question: currentQ.prompt,
          answer: ans,
          code: showCodingCanvas ? `${codeLanguage}:\n${codeDraft}` : "",
          nextQuestion: nextQ?.prompt || null,
          lang: interviewLang,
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
    fsArmedRef.current = false;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen().catch(() => {});
      }
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "complete",
          geminiApiKey: settings.geminiApiKey || undefined,
          jobTitle: displayRole,
          requiredSkills: job?.requiredSkills || [],
          candidateName: displayName,
          lang: interviewLang,
          transcript: finalTurns,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to evaluate interview");
      const rec: InterviewRecord = {
        id: `INT-${Date.now().toString(36).toUpperCase()}`,
        token,
        candidateId: candidate?.id || "APP-LIVE",
        candidateName: displayName,
        candidateEmail: displayEmail,
        jobId: job?.id || "JOB-NEDC-LIVE",
        jobTitle: displayRole,
        status: "Completed",
        provider: "NAMA Live AI",
        overallScore: data.overallScore ?? 0,
        recommendation: data.recommendation || "insufficient_evidence",
        criteria: data.criteria || {
          experience_evidence: 0,
          technical_depth: 0,
          job_requirements_alignment: 0,
          problem_solving: 0,
        },
        summary: data.summary || "",
        strengths: Array.isArray(data.strengths) ? data.strengths : undefined,
        improvements: Array.isArray(data.improvements) ? data.improvements : undefined,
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
    <div dir={interviewLang === "ar" ? "rtl" : "ltr"} className="panel bg-white overflow-hidden border border-slate-200 shadow-lg max-w-4xl mx-auto">
      {/* Top Bar showing Candidate Name & Proctoring Status */}
      <div className="px-5 py-4 bg-gradient-to-r from-navy to-slate-900 text-white flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center shadow-brand shrink-0">
            <Radio size={20} className={started && !completedRecord && !proctorStopped ? "animate-pulse" : ""} />
          </div>
          <div className="min-w-0">
            <div className="font-bold text-sm flex flex-wrap items-center gap-2">
              <span>{T("NAMA Live AI Interview", "مقابلة نماء الذكية المباشرة")}</span>
              {started && !completedRecord && !proctorStopped && (
                <span className="chip bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 text-[10px]">
                  <Maximize size={10} /> {isFullscreen ? T("Fullscreen Proctored", "وضع ملء الشاشة المراقب") : T("Active Screening", "جلسة نشطة")}
                </span>
              )}
            </div>
            <div className="text-xs text-white/80 flex items-center gap-1.5 truncate mt-0.5">
              <UserRound size={12} />
              <span className="font-semibold text-white">{displayName}</span>
              <span>·</span>
              <span className="truncate">{displayRole}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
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
      <div className="p-5 sm:p-6 space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {error}
          </div>
        )}

        {/* PROCTOR TERMINATED SCREEN (Fullscreen exited mid-interview) */}
        {proctorStopped && (
          <div className="p-6 rounded-2xl bg-rose-50 border-2 border-rose-300 text-center space-y-3">
            <AlertTriangle size={36} className="mx-auto text-rose-600" />
            <h2 className="text-lg font-bold text-rose-900">
              {T("Interview Stopped — Fullscreen Mode Exited", "تم إيقاف المقابلة — الخروج من وضع ملء الشاشة")}
            </h2>
            <p className="text-xs text-rose-800 max-w-lg mx-auto leading-relaxed">
              {T(
                `Hello ${displayName}, exiting fullscreen mode during an active proctored interview automatically ends the session. Please contact the NEDC recruitment team for a new interview link.`,
                `مرحباً ${displayName}، يؤدي الخروج من وضع ملء الشاشة أثناء المقابلة المراقبة إلى إنهاء الجلسة تلقائياً. يرجى التواصل مع فريق التوظيف للحصول على رابط جديد.`
              )}
            </p>
          </div>
        )}

        {/* STEP 1: Welcome Specific Candidate + Language + Mic Permission + Fullscreen Gate */}
        {!started && !completedRecord && !proctorStopped && (
          <div className="space-y-4 py-1">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-brand-600">
                {T("Candidate Screening Welcome", "ترحيب جلسة التقييم")}
              </div>
              <h2 className="text-xl font-bold text-navy">
                {T(`Welcome, ${displayName}`, `مرحباً بك، ${displayName}`)}
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                {T(
                  `You are invited to complete a structured NAMA Live AI screening interview for "${displayRole}". Please select your preferred language, grant microphone permission, and enter fullscreen mode to begin.`,
                  `أنت مدعو لإجراء مقابلة تقييم ذكية لوظيفة "${displayRole}". يرجى اختيار لغتك المفضلة، وتفعيل إذن الميكروفون، والدخول لوضع ملء الشاشة للبدء.`
                )}
              </p>
            </div>

            {/* 1. Preferred Language */}
            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2.5">
              <div className="text-xs font-bold text-navy flex items-center gap-2">
                <Languages size={15} className="text-brand-600" />
                {T("1. Choose Preferred Interview Language", "١. اختر لغة المقابلة المفضلة")}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setInterviewLang("en")}
                  className={`p-3 rounded-xl border text-xs font-semibold transition ${
                    interviewLang === "en"
                      ? "bg-brand-50 border-brand-500 text-brand-700 ring-1 ring-brand-500"
                      : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  English (en-US)
                </button>
                <button
                  type="button"
                  onClick={() => setInterviewLang("ar")}
                  className={`p-3 rounded-xl border text-xs font-semibold transition ${
                    interviewLang === "ar"
                      ? "bg-brand-50 border-brand-500 text-brand-700 ring-1 ring-brand-500"
                      : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  العربية (Arabic)
                </button>
              </div>
            </div>

            {/* 2. Microphone Permission */}
            <div className="p-4 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-navy flex items-center gap-2">
                  <Mic size={15} className="text-brand-600" />
                  {T("2. Microphone Permission Required", "٢. تفعيل إذن الميكروفون")}
                </div>
                <div className="text-[11px] text-slate-500">
                  {micGranted
                    ? T("Microphone permission granted and ready.", "تم منح إذن الميكروفون وهو جاهز.")
                    : T("Click Allow Microphone before starting your voice interview.", "اضغط السماح بالميكروفون قبل بدء المقابلة الصوتية.")}
                </div>
                {micError && <div className="text-[11px] text-rose-600 font-medium">{micError}</div>}
              </div>

              {micGranted ? (
                <span className="chip bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1.5 text-xs font-semibold shrink-0">
                  <CheckCircle2 size={14} /> {T("Microphone On", "الميكروفون مفعّل")}
                </span>
              ) : (
                <button type="button" onClick={requestMicrophone} className="btn-primary text-xs shrink-0">
                  <Mic size={14} /> {T("Allow Microphone", "السماح بالميكروفون")}
                </button>
              )}
            </div>

            {/* 3. Consent & Proctoring Rule */}
            <label className="flex items-start gap-2.5 text-xs font-medium text-slate-700 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                {T(
                  "I understand this interview runs in Fullscreen Proctored Mode (exiting fullscreen immediately stops the interview) and consent to sharing my transcript with NEDC HR.",
                  "أفهم أن المقابلة تعمل في وضع ملء الشاشة المراقب (والخروج منه يوقف المقابلة فوراً) وأوافق على مشاركة النص مع الموارد البشرية."
                )}
              </span>
            </label>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={!consent || !micGranted || busy}
                onClick={startInterview}
                className="btn-primary text-xs"
              >
                <Maximize size={14} />
                {busy
                  ? T("Starting Fullscreen Interview...", "جاري بدء المقابلة...")
                  : T("Enter Fullscreen & Start Interview", "الدخول لملء الشاشة وبدء المقابلة")}
              </button>
            </div>
          </div>
        )}

        {/* Phase 2: Active Proctored Interview */}
        {started && !completedRecord && !proctorStopped && (
          <div className="space-y-4">
            {/* Progress + Voice State */}
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-navy">
                {T(`Question ${activeIdx + 1} of ${questions.length}`, `السؤال ${activeIdx + 1} من ${questions.length}`)} ·{" "}
                <span className="text-brand-600">{CAT_LABELS[questions[activeIdx]?.category || "experience"]}</span>
              </span>
              <div className="flex items-center gap-3">
                <span
                  className={`chip text-[10px] ${
                    aiSpeaking
                      ? "bg-brand-50 text-brand-700 animate-pulse"
                      : recording
                      ? "bg-rose-50 text-rose-700 animate-pulse"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {aiSpeaking
                    ? T("NAMA AI Speaking...", "يتحدث NAMA AI...")
                    : recording
                    ? T("Listening to you...", "جاري الاستماع...")
                    : T("Voice Ready", "الصوت جاهز")}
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
                <Sparkles size={13} /> {T("NAMA Live AI Interviewer", "محاور نماء الذكي المباشر")}
              </div>
              <div className="text-sm text-navy font-medium whitespace-pre-line leading-relaxed">
                {assistantText}
              </div>
            </div>

            {/* Coding Canvas (Developer roles on last 2 questions) */}
            {showCodingCanvas && (
              <div className="rounded-2xl border border-slate-300 bg-slate-900 text-slate-100 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Code2 size={15} className="text-brand-400" />
                    {T("Interactive Coding Canvas", "لوحة البرمجة التفاعلية")}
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

            {/* 10% Interactive Safety/Scenario Check for Utility roles */}
            {showUtilityScenarioCheck && (
              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-950 cursor-pointer">
                <input
                  type="checkbox"
                  checked={safetyConfirm}
                  onChange={(e) => setSafetyConfirm(e.target.checked)}
                />
                <span>
                  {T(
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
                placeholder={T(
                  "Speak into your microphone (live transcript appears here) or type...",
                  "تحدث عبر الميكروفون ليظهر النص هنا أو اكتب إجابتك..."
                )}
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
                  {recording ? T("Stop Mic", "إيقاف الميكروفون") : T("Speak Answer", "تحدث بالإجابة")}
                </button>

                <button
                  type="submit"
                  disabled={busy || (!answerDraft.trim() && !codeDraft.trim())}
                  className="btn-primary text-xs"
                >
                  <Send size={14} />
                  {busy
                    ? T("Evaluating...", "جاري التقييم...")
                    : activeIdx + 1 === questions.length
                    ? T("Finish & Generate Scorecard", "إنهاء وإصدار التقرير")
                    : T("Submit Answer", "إرسال الإجابة")}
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
                    {T("Interview Completed & Saved to Interview Intelligence", "اكتملت المقابلة وتم حفظ التقرير")}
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
                  {T("Close", "إغلاق")}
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
                {T("View Scorecard in Interview Intelligence", "عرض التقرير في ذكاء المقابلات")}
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
