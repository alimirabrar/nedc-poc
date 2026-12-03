"use client";
import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft, Award, BookOpen, CheckCircle2, ChevronRight, Circle, Clock,
  GraduationCap, HelpCircle, Languages, Printer, ShieldCheck, Sparkles, X,
} from "lucide-react";
import { StoreProvider, useStore } from "@/lib/store";
import { COURSES, LMS_CURRICULUM, type LMSLesson } from "@/lib/lms-data";

function LmsWorkspace() {
  const params = useParams<{ courseId: string }>();
  const courseId = params?.courseId || "";
  const { L, lang, setLang, persona, authUser, enroll, enrolled } = useStore();
  const ar = lang === "ar";

  const course = COURSES.find((c) => c.id === courseId) || COURSES[0];
  const lessons = useMemo(() => LMS_CURRICULUM[course.id] || [], [course.id]);

  const [completed, setCompleted] = useState<string[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [quizChecked, setQuizChecked] = useState(false);
  const [showCert, setShowCert] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("nedc.lms.progress");
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, string[]>;
        if (Array.isArray(parsed[course.id])) {
          setCompleted(parsed[course.id]);
        }
      }
    } catch {}
    if (!enrolled.includes(course.id)) {
      enroll(course.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course.id]);

  const current: LMSLesson | undefined = lessons[activeIdx] || lessons[0];
  const pct = lessons.length ? Math.round((completed.length / lessons.length) * 100) : 0;
  const isFinished = lessons.length > 0 && completed.length >= lessons.length;

  const chapters = useMemo(() => {
    const map = new Map<string, { titleEn: string; titleAr: string; items: { lesson: LMSLesson; idx: number }[] }>();
    lessons.forEach((lesson, idx) => {
      const key = lesson.chapterEn;
      if (!map.has(key)) {
        map.set(key, { titleEn: lesson.chapterEn, titleAr: lesson.chapterAr, items: [] });
      }
      map.get(key)!.items.push({ lesson, idx });
    });
    return Array.from(map.values());
  }, [lessons]);

  const selectLesson = (idx: number) => {
    setActiveIdx(idx);
    setSelectedOpt(null);
    setQuizChecked(false);
  };

  const markCompleteAndNext = () => {
    if (!current) return;
    const nextDone = completed.includes(current.id) ? completed : [...completed, current.id];
    setCompleted(nextDone);
    try {
      const raw = localStorage.getItem("nedc.lms.progress");
      const all = raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
      all[course.id] = nextDone;
      localStorage.setItem("nedc.lms.progress", JSON.stringify(all));
    } catch {}

    if (activeIdx + 1 < lessons.length) {
      selectLesson(activeIdx + 1);
    } else if (nextDone.length >= lessons.length) {
      setShowCert(true);
    }
  };

  const learnerName = ar ? (authUser?.nameAr ?? persona.nameAr) : (authUser?.nameEn ?? persona.nameEn);

  return (
    <div dir={ar ? "rtl" : "ltr"} className={`min-h-screen bg-[rgb(var(--canvas))] ${ar ? "font-arabic" : ""}`}>
      {/* Top LMS Bar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200 px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="btn-ghost !py-1.5 !px-3 text-xs border border-slate-200 shrink-0">
              <ArrowLeft size={14} className="rtl:rotate-180" /> {L("Back to Portal", "العودة للبوابة")}
            </Link>
            <img src="/brand/nama-mark.png" alt="Nama" className="w-7 h-7 object-contain hidden sm:block" />
            <div className="min-w-0">
              <div className="text-[10.5px] mono text-slate-400">{course.code} · {course.credits} CPD</div>
              <div className="text-sm font-bold text-navy truncate">{ar ? course.titleAr : course.titleEn}</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs">
              <span className="text-slate-500">{L("Progress", "التقدم")}</span>
              <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden">
                <div className={`h-full transition-all ${isFinished ? "bg-emerald-500" : "bg-brand-500"}`} style={{ width: `${pct}%` }} />
              </div>
              <b className="text-navy tabular-nums">{pct}%</b>
            </div>

            {isFinished && (
              <button onClick={() => setShowCert(true)} className="btn-primary !bg-emerald-600 hover:!bg-emerald-700 !py-1.5 text-xs">
                <Award size={14} /> {L("Certificate", "الشهادة")}
              </button>
            )}

            <button onClick={() => setLang(lang === "en" ? "ar" : "en")} className="btn-ghost !py-1.5 !px-3 text-xs border border-slate-200">
              <Languages size={14} /> {lang === "en" ? "عربي" : "EN"}
            </button>
          </div>
        </div>
      </header>

      {/* Main LMS Body */}
      <main className="max-w-7xl mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Chapters & Lessons Sidebar */}
        <aside className="lg:col-span-4 panel p-4 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="text-xs font-bold text-navy flex items-center gap-1.5">
              <BookOpen size={14} className="text-brand-500" /> {L("Course Curriculum", "منهج الدورة")}
            </div>
            <span className="text-[11px] text-slate-500 tabular-nums">
              {completed.length}/{lessons.length} {L("completed", "مكتمل")}
            </span>
          </div>

          <div className="space-y-4">
            {chapters.map((ch) => (
              <div key={ch.titleEn} className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1">
                  {ar ? ch.titleAr : ch.titleEn}
                </div>
                <div className="space-y-1">
                  {ch.items.map(({ lesson, idx }) => {
                    const done = completed.includes(lesson.id);
                    const active = idx === activeIdx;
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => selectLesson(idx)}
                        className={`w-full text-start p-2.5 rounded-xl border transition flex items-start gap-2.5 ${
                          active
                            ? "bg-brand-50 border-brand-400 text-navy"
                            : "bg-white border-slate-200/80 hover:border-slate-300 text-slate-700"
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <Circle size={16} className={`shrink-0 mt-0.5 ${active ? "text-brand-500" : "text-slate-300"}`} />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold leading-snug">{ar ? lesson.titleAr : lesson.titleEn}</div>
                          <div className="text-[10.5px] text-slate-400 mt-0.5 flex items-center gap-1 tabular-nums">
                            <Clock size={10} /> {lesson.minutes} {L("min", "دقيقة")}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Active Lesson Interactive Stage */}
        {current && (
          <section className="lg:col-span-8 panel p-5 sm:p-7 space-y-6">
            <div className="space-y-2 pb-4 border-b border-slate-200">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="chip bg-brand-50 text-brand-700 border border-brand-200 text-[11px]">
                  <GraduationCap size={12} /> {ar ? current.chapterAr : current.chapterEn}
                </span>
                <span className="text-xs text-slate-500 tabular-nums">
                  {L("Lesson", "الدرس")} {activeIdx + 1} / {lessons.length} · {current.minutes} {L("min", "دقيقة")}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-navy">
                {ar ? current.titleAr : current.titleEn}
              </h1>
            </div>

            {/* Core Explanation */}
            <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5">
              {ar ? current.bodyAr : current.bodyEn}
            </p>

            {/* Key Takeaways + Field Scenario */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-slate-200 p-4 space-y-2.5 bg-white">
                <div className="text-xs font-bold text-navy flex items-center gap-1.5">
                  <ShieldCheck size={14} className="text-emerald-600" /> {L("Key Operational Takeaways", "النقاط التشغيلية الرئيسية")}
                </div>
                <ul className="space-y-2 text-xs text-slate-700">
                  {(ar ? current.takeawaysAr : current.takeawaysEn).map((tk, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 size={13} className="text-emerald-600 shrink-0 mt-0.5" />
                      <span>{tk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-brand-200 bg-brand-50/40 p-4 space-y-2">
                <div className="text-xs font-bold text-brand-800 flex items-center gap-1.5">
                  <Sparkles size={14} className="text-brand-600" /> {L("NEDC Field Application", "التطبيق الميداني في نماء")}
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {ar ? current.scenarioAr : current.scenarioEn}
                </p>
              </div>
            </div>

            {/* Interactive Knowledge Check Quiz */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-3">
              <div className="text-xs font-bold text-navy flex items-center gap-1.5">
                <HelpCircle size={14} className="text-brand-500" /> {L("Interactive Knowledge Check", "اختبار الفهم التفاعلي")}
              </div>
              <div className="text-sm font-semibold text-slate-800">
                {ar ? current.quiz.questionAr : current.quiz.questionEn}
              </div>
              <div className="space-y-2">
                {(ar ? current.quiz.optionsAr : current.quiz.optionsEn).map((opt, idx) => {
                  const chosen = selectedOpt === idx;
                  const isCorrect = idx === current.quiz.correctIndex;
                  let cls = "bg-white border-slate-200 hover:border-slate-300";
                  if (quizChecked && chosen) {
                    cls = isCorrect
                      ? "bg-emerald-50 border-emerald-400 text-emerald-900"
                      : "bg-rose-50 border-rose-400 text-rose-900";
                  } else if (chosen) {
                    cls = "bg-brand-50 border-brand-400 text-navy";
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSelectedOpt(idx);
                        setQuizChecked(true);
                      }}
                      className={`w-full text-start px-3.5 py-2.5 rounded-xl border text-xs font-medium transition flex items-center justify-between ${cls}`}
                    >
                      <span>{opt}</span>
                      {quizChecked && chosen && (
                        <span className="text-[11px] font-bold">
                          {isCorrect ? L("Correct", "إجابة صحيحة") : L("Try again", "حاول مرة أخرى")}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Footer Controls */}
            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-500">
                {L("Learner", "المتدرب")}: <b className="text-navy">{learnerName}</b>
              </div>
              <div className="flex gap-2">
                {activeIdx > 0 && (
                  <button type="button" onClick={() => selectLesson(activeIdx - 1)} className="btn-ghost !py-2 text-xs border border-slate-200">
                    {L("Previous", "السابق")}
                  </button>
                )}
                <button type="button" onClick={markCompleteAndNext} className="btn-primary !py-2 text-xs">
                  {activeIdx + 1 < lessons.length
                    ? L("Complete & Next Lesson", "إكمال والانتقال للتالي")
                    : L("Finish Course & Claim Certificate", "إنهاء الدورة وإصدار الشهادة")}
                  <ChevronRight size={14} className="rtl:rotate-180" />
                </button>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Certificate of Completion Modal */}
      {showCert && (
        <div className="modal-backdrop" onClick={() => setShowCert(false)}>
          <div className="modal w-full max-w-2xl p-6 sm:p-8 bg-white" onClick={(e) => e.stopPropagation()}>
            <div className="border-4 border-double border-brand-500/40 rounded-2xl p-6 sm:p-8 text-center space-y-4">
              <div className="flex justify-between items-start">
                <img src="/brand/nama-logo.png" alt="NEDC" className="h-10 object-contain" />
                <button onClick={() => setShowCert(false)} className="p-1 rounded-lg hover:bg-slate-100 print:hidden"><X size={18} /></button>
              </div>
              <div className="text-xs font-bold uppercase tracking-widest text-brand-600">
                {L("Certificate of Completion", "شهادة إتمام تدريب")}
              </div>
              <div className="text-2xl font-bold text-navy">{learnerName}</div>
              <p className="text-xs text-slate-500">
                {L("has successfully completed all chapters and assessments for", "قد أتم بنجاح كافة فصول وتقييمات الدورة التدريبية")}
              </p>
              <div className="text-lg font-bold text-brand-700">{ar ? course.titleAr : course.titleEn}</div>
              <div className="flex justify-center gap-6 pt-3 text-xs text-slate-600 border-t border-slate-200">
                <span>{course.code}</span>
                <span>·</span>
                <span>{course.credits} CPD</span>
                <span>·</span>
                <span>CERT-{course.id}-{persona.id}</span>
              </div>
              <div className="pt-2 print:hidden flex justify-center gap-2">
                <button onClick={() => window.print()} className="btn-primary text-xs">
                  <Printer size={14} /> {L("Print / Save PDF", "طباعة / حفظ PDF")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function LmsCoursePage() {
  return (
    <StoreProvider>
      <LmsWorkspace />
    </StoreProvider>
  );
}
