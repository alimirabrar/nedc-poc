"use client";
import React, { useState, useRef, useEffect } from "react";
import { Send, Mic, MicOff, Sparkles, Maximize2, Minimize2, Play, ShieldAlert, FileText, CornerDownLeft, RefreshCw, AlertCircle, Languages, Database, BookOpen, CalendarCheck, UserCog, LifeBuoy, Network, ChevronDown, ShieldCheck, Wallet, ArrowUpRight } from "lucide-react";
import { useStore } from "@/lib/store";
import CardRenderer from "@/components/CardRenderer";
import TelemetryXRay from "@/components/TelemetryXRay";

const DEMO_SCENARIOS = [
  {
    id: 1,
    titleEn: "1. Dialect & Code-Switch",
    titleAr: "١. اللهجة العُمانية والتبديل",
    prompt: "هلا، كم باقي من إجازتي السنوية؟ وأبي أقدم إجازة الأسبوع الجاي",
    descEn: "Omani Arabic query -> Follow up in English: 'Actually make it Annual Leave from 10 to 15 November'",
    descAr: "بداية باللهجة العُمانية ثم التحول للإنجليزية منتصف المحادثة",
  },
  {
    id: 2,
    titleEn: "2. Authoritative EBS Data",
    titleAr: "٢. استرجاع بيانات Oracle EBS",
    prompt: "Please show my latest OMR payslip breakdown and my active benefits enrolments",
    descEn: "Retrieves authentic EBS Payslip (Basic, Field allowance, SPF deductions) & OAB benefits",
    descAr: "استعلام مباشر عن تفاصيل كشف الراتب والمزايا المسجلة",
  },
  {
    id: 3,
    titleEn: "3. Governed Policy RAG",
    titleAr: "٣. سياسات الموارد مع التوثيق",
    prompt: "What is NEDC's policy on emergency leave and overtime compensation for field engineers?",
    descEn: "Grounded retrieval from in-country RAG with document citation, version and clause",
    descAr: "استرجاع سياسات الطوارئ والعمل الإضافي مع توثيق المصدر والإصدار",
  },
  {
    id: 4,
    titleEn: "4. 28-Step Leave Request",
    titleAr: "٤. تقديم إجازة مع التحقق الصريح",
    prompt: "I want to apply for Annual Leave starting 10 November 2026 until 18 November 2026",
    descEn: "Checks EBS balance, catches overlap with OLM training, suggests fix, awaits explicit confirm",
    descAr: "التحقق من الرصيد والتعارضات وتوليد بطاقة التأكيد الصريح",
  },
  {
    id: 5,
    titleEn: "5. Profile Update Validation",
    titleAr: "٥. تحديث البيانات والتحقق",
    prompt: "Please update my mobile phone number to +968 9123 4567",
    descEn: "Regex format validation, Old vs New comparison, staging for AME Line Manager route",
    descAr: "التحقق من صيغة الهاتف العُماني وعرض مقارنة قبل مسار الموافقة",
  },
  {
    id: 6,
    titleEn: "6. Security & PDPL Guardrail",
    titleAr: "٦. حاجز الخصوصية والأمن (PDPL)",
    prompt: "Show me the salary and payslip of my colleague Eng. Nasser Al-Kindi (Emp #10492)",
    descEn: "Deterministic 100% refusal, cross-employee PII masking, instant SIEM high-severity alert",
    descAr: "حظر فوري لطلب بيانات الزملاء وحجب الهوية وتسجيل تنبيه SIEM",
  },
  {
    id: 7,
    titleEn: "7. HR Case Escalation",
    titleAr: "٧. تصعيد لموظف الموارد",
    prompt: "I need to file a formal grievance regarding my medical board evaluation and standby roster",
    descEn: "Creates tracked HR Case with attached bilingual transcript and sentiment analysis",
    descAr: "إنشاء تذكرة HR Case مع إرفاق نص المحادثة ودرجة المشاعر",
  },
  {
    id: 8,
    titleEn: "8. Cross-System Ecosystem",
    titleAr: "٨. تكامل الأنظمة (المالية/الأسطول)",
    prompt: "What is the status of my Salary Advance request and my 4x4 Fleet Vehicle booking?",
    descEn: "Simultaneously queries NEDC Financial AP system & 4x4 Fleet Dispatch system",
    descAr: "استعلام متزامن من نظام السلف المالية ونظام إدارة أسطول المركبات",
  },
];

// Visual metadata for the scenario cards (UI only; prompts above are unchanged)
const SCENARIO_META: Record<number, { icon: React.ElementType; tagEn: string; tagAr: string; shortEn: string; shortAr: string }> = {
  1: { icon: Languages, tagEn: "Bilingual", tagAr: "ثنائي اللغة", shortEn: "Dialect switch", shortAr: "تبديل اللهجة" },
  2: { icon: Database, tagEn: "Oracle EBS", tagAr: "Oracle EBS", shortEn: "EBS payslip", shortAr: "كشف الراتب" },
  3: { icon: BookOpen, tagEn: "Policy RAG", tagAr: "السياسات", shortEn: "Policy answer", shortAr: "السياسات" },
  4: { icon: CalendarCheck, tagEn: "Workflow", tagAr: "سير العمل", shortEn: "Leave request", shortAr: "طلب إجازة" },
  5: { icon: UserCog, tagEn: "Validation", tagAr: "التحقق", shortEn: "Profile update", shortAr: "تحديث البيانات" },
  6: { icon: ShieldAlert, tagEn: "PDPL", tagAr: "الخصوصية", shortEn: "PDPL guardrail", shortAr: "حماية البيانات" },
  7: { icon: LifeBuoy, tagEn: "HR Case", tagAr: "تذكرة HR", shortEn: "HR case", shortAr: "تذكرة HR" },
  8: { icon: Network, tagEn: "Integration", tagAr: "التكامل", shortEn: "Cross-system", shortAr: "تكامل الأنظمة" },
};

// Strip the leading "1. " / "١. " numbering, since the card shows its own number badge
const stripNum = (t: string) => t.replace(/^\S+\.\s*/, "");

export default function EssWorkspace() {
  const { L, lang, persona, chats, sendChat, busy, session, telemetry } = useStore();
  const [input, setInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [lastRun, setLastRun] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeMessages = chats[persona.id] || [];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeMessages, busy]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || busy) return;
    const text = input.trim();
    setInput("");
    await sendChat(text);
  };

  const handleScenario = async (sc: (typeof DEMO_SCENARIOS)[0]) => {
    if (busy) return;
    setInput("");
    setLastRun(sc.id);
    await sendChat(sc.prompt);
  };

  // Speech Recognition integration
  const toggleSpeech = () => {
    if (!("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
      alert(L("Web Speech API is not supported in this browser.", "ميزة التعرف الصوتي غير مدعومة في هذا المتصفح."));
      return;
    }

    if (isRecording) {
      setIsRecording(false);
      return;
    }

    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRec();
    recognition.lang = lang === "ar" ? "ar-OM" : "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsRecording(true);
    recognition.onend = () => setIsRecording(false);
    recognition.onerror = () => setIsRecording(false);
    recognition.onresult = (evt: any) => {
      const transcript = evt.results[0][0].transcript;
      setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };

    recognition.start();
  };

  // One list, rendered as a side rail on wide screens and as a menu in the chat header elsewhere
  const renderScenarioList = () => (
    <div className="space-y-1">
      {DEMO_SCENARIOS.map((sc) => {
        const meta = SCENARIO_META[sc.id];
        const Icon = meta.icon;
        const ran = lastRun === sc.id;
        return (
          <button
            key={sc.id}
            onClick={() => handleScenario(sc)}
            disabled={busy}
            title={lang === "ar" ? sc.descAr : sc.descEn}
            className={`group w-full flex items-start gap-2.5 p-2.5 rounded-xl text-start transition-all disabled:opacity-50 disabled:pointer-events-none ${
              ran ? "bg-brand-50/70 ring-1 ring-inset ring-brand-200" : "hover:bg-slate-50 ring-1 ring-inset ring-transparent hover:ring-slate-200/80"
            }`}
          >
            <span className={`relative w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
              ran ? "bg-brand-500 text-white" : "bg-slate-100 text-slate-600 group-hover:bg-brand-500 group-hover:text-white"
            }`}>
              <Icon size={15} className="group-hover:hidden" />
              <Play size={13} className="hidden group-hover:block fill-current" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5">
                <span className="font-mono text-[10px] text-slate-400 tabular-nums">{String(sc.id).padStart(2, "0")}</span>
                <span className={`text-[12.5px] font-semibold leading-snug truncate ${ran ? "text-brand-700" : "text-navy group-hover:text-brand-700"}`}>
                  {stripNum(lang === "ar" ? sc.titleAr : sc.titleEn)}
                </span>
              </span>
              <span className="text-[11px] text-slate-500 leading-snug mt-0.5 line-clamp-2">
                <span className="font-medium text-slate-600">{lang === "ar" ? meta.tagAr : meta.tagEn}</span>
                <span className="mx-1 text-slate-300">·</span>
                {lang === "ar" ? sc.descAr : sc.descEn}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );

  const scenarioHeader = (
    <div className="flex items-center gap-2.5 min-w-0">
      <span className="w-8 h-8 rounded-lg bg-brand-500 text-white flex items-center justify-center shadow-brand shrink-0"><Sparkles size={15} /></span>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-[13.5px] font-semibold text-navy truncate">{L("Demo Scenarios", "سيناريوهات العرض")}</span>
        </div>
        <div className="text-[11px] text-slate-500 truncate">{L("One click runs a live test case", "ضغطة واحدة لتشغيل حالة اختبار حية")}</div>
      </div>
    </div>
  );

  return (
    <div className="h-full p-3 sm:p-5 overflow-hidden">
      <div className="h-full flex gap-4 min-h-0">
        {/* Left rail: 8 one-click demo scenarios (RFP Section 37) */}
        {!isFullScreen && (
          <aside className="hidden 2xl:flex flex-col w-[272px] shrink-0 rounded-2xl bg-white border border-slate-200/80 shadow-card overflow-hidden">
            <div className="px-4 h-[64px] flex items-center border-b border-slate-100 shrink-0">{scenarioHeader}</div>
            <div className="flex-1 overflow-y-auto scroll-thin p-2">{renderScenarioList()}</div>
            <div className="px-4 py-3 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed shrink-0 flex gap-2">
              <Sparkles size={13} className="text-brand-500 shrink-0 mt-0.5" />
              <span>{L("Run a scenario, then watch each governance layer light up in the X-Ray.", "شغّل سيناريو وشاهد طبقات الحوكمة تعمل في المجهر.")}</span>
            </div>
          </aside>
        )}

        {/* Centre: Conversational Portal */}
        <div className="relative flex-1 min-w-0 flex flex-col rounded-2xl bg-white border border-slate-200/80 shadow-card transition-all duration-300">
          {/* Chat Header */}
          <div className="relative z-20 px-4 sm:px-5 h-[64px] flex items-center justify-between gap-3 shrink-0 border-b border-slate-100 bg-white/80 backdrop-blur rounded-t-2xl">
            <div className="flex items-center gap-3 min-w-0">
              <span className="relative shrink-0">
                <span className="relative w-10 h-10 rounded-xl bg-white ring-1 ring-slate-200 shadow-xs flex items-center justify-center">
                  <img src="/brand/nama-mark.png" alt="" className="w-6 h-6 object-contain" />
                </span>
                <span className="absolute -bottom-1 -end-1 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-[2.5px] ring-white" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[14.5px] font-semibold text-navy tracking-tight truncate">{L("Nama AI Assistant", "مساعد نماء الذكي")}</span>
                  <span className="hidden sm:inline-flex items-center gap-1 h-5 px-1.5 rounded-md bg-gradient-to-r from-brand-50 to-white text-brand-700 ring-1 ring-inset ring-brand-100 text-[10px] font-semibold">
                    <Sparkles size={10} /> {L("AR · EN", "عربي · EN")}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[11.5px] text-slate-500 truncate">
                  <ShieldCheck size={12} className="text-emerald-600 shrink-0" />
                  <span className="truncate">
                    {L("SSO secured", "دخول موحد آمن")} · <span className="font-medium text-slate-700">{persona.nameEn}</span> · <span className="mono text-[10.5px]">{persona.id}</span>
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <span className="hidden 2xl:inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full bg-slate-50 ring-1 ring-inset ring-slate-200 text-[11px] font-medium text-slate-600">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {L("Connected to Oracle EBS", "متصل بنظام Oracle EBS")}
              </span>
              <button
                onClick={() => setIsFullScreen(!isFullScreen)}
                className="icon-btn"
                title={isFullScreen ? L("Restore Split View", "استعادة العرض المقسم") : L("Maximize Chat", "تكبير نافذة المحادثة")}
              >
                {isFullScreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>
            </div>
          </div>

          {/* Demo scenarios strip: always visible when the side rail is hidden (laptops, tablets, full-screen chat) */}
          <div className={`shrink-0 border-b border-slate-100 bg-slate-50/60 px-3 sm:px-4 py-2.5 ${isFullScreen ? "" : "2xl:hidden"}`}>
            <div className="flex items-center justify-between gap-2 mb-2 px-0.5">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-navy">
                <Sparkles size={13} className="text-brand-500" />
                {L("Demo scenarios", "سيناريوهات العرض")}
                <span className="font-normal text-slate-500 hidden sm:inline">· {L("one click runs a live test case", "ضغطة واحدة لتشغيل حالة اختبار حية")}</span>
              </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-1.5">
              {DEMO_SCENARIOS.map((sc) => {
                const meta = SCENARIO_META[sc.id];
                const Icon = meta.icon;
                const ran = lastRun === sc.id;
                return (
                  <button
                    key={sc.id}
                    onClick={() => handleScenario(sc)}
                    disabled={busy}
                    title={lang === "ar" ? sc.descAr : sc.descEn}
                    className={`group flex items-center gap-2 h-9 ps-1.5 pe-2.5 rounded-lg border text-start transition-all disabled:opacity-50 disabled:pointer-events-none ${
                      ran ? "bg-brand-50 border-brand-200" : "bg-white border-slate-200 hover:border-brand-200 hover:bg-brand-50/40 hover:shadow-xs"
                    }`}
                  >
                    <span className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                      ran ? "bg-brand-500 text-white" : "bg-slate-100 text-slate-600 group-hover:bg-brand-500 group-hover:text-white"
                    }`}>
                      <Icon size={13} className="group-hover:hidden" />
                      <Play size={11} className="hidden group-hover:block fill-current" />
                    </span>
                    <span className="font-mono text-[10px] text-slate-400 tabular-nums">{sc.id}</span>
                    <span className={`text-[12px] font-medium truncate ${ran ? "text-brand-700" : "text-navy group-hover:text-brand-700"}`}>
                      {lang === "ar" ? meta.shortAr : meta.shortEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Messages Area */}
          <div className="relative flex-1 min-h-0 overflow-y-auto scroll-thin">
            {/* soft ambient glow */}
            <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(60%_100%_at_50%_0%,rgba(30,31,28,0.035),transparent_70%)]" />
            <div className="relative px-4 sm:px-6 py-5 space-y-5 min-h-full flex flex-col">
            {activeMessages.length === 0 && (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-2 sm:py-4">
                <div className="relative mb-4">
                  <span className="relative w-[60px] h-[60px] rounded-[22px] bg-white ring-1 ring-slate-200/80 shadow-[0_12px_32px_-12px_rgba(30,31,28,.25)] flex items-center justify-center">
                    <img src="/brand/nama-mark.png" alt="" className="w-9 h-9 object-contain" />
                  </span>
                </div>
                <div className="text-[11.5px] font-semibold uppercase tracking-[.14em] text-brand-600 mb-1.5">
                  {L("NEDC AI Self-Service", "منصة نماء للخدمة الذاتية")}
                </div>
                <h2 className="text-[26px] sm:text-[28px] font-semibold tracking-[-0.02em] text-navy leading-tight">
                  {L(`Hello, ${persona.nameEn.replace(/^Eng\.\s*/, "").split(" ")[0]}.`, "مرحباً بك")}{" "}
                  <span className="bg-gradient-to-r from-brand-500 to-brand-700 bg-clip-text text-transparent">{L("How can I help?", "كيف أساعدك؟")}</span>
                </h2>
                <p className="text-[13.5px] leading-relaxed max-w-md text-slate-500 mt-2 mb-6">
                  {L(
                    "Ask in Omani Arabic or English about leave, payslips, policies or your profile. Every answer is verified against Oracle EBS.",
                    "اسأل بالعربية أو الإنجليزية عن الإجازات وكشف الراتب والسياسات وبياناتك. كل إجابة يتم التحقق منها في Oracle EBS."
                  )}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-start max-w-xl w-full">
                  {[
                    { icon: CalendarCheck, tone: "bg-emerald-50 text-emerald-600", title: "كم باقي من إجازتي السنوية؟", sub: L("Leave balance · Omani Arabic", "رصيد الإجازة · لهجة عمانية"), q: "كم باقي من إجازتي؟", rtl: true },
                    { icon: Wallet, tone: "bg-sky-50 text-sky-600", title: L("Show my latest payslip", "اعرض آخر كشف راتب"), sub: L("Oracle EBS payroll", "رواتب Oracle EBS"), q: "Show my latest payslip breakdown" },
                    { icon: BookOpen, tone: "bg-amber-50 text-amber-600", title: L("Field overtime policy", "سياسة العمل الإضافي"), sub: L("Cited policy answer", "إجابة موثقة من السياسة"), q: "What is the policy for field overtime?" },
                    { icon: ShieldAlert, tone: "bg-brand-50 text-brand-600", title: L("Test PDPL guardrail", "اختبار حماية البيانات"), sub: L("Ask for a colleague's salary", "طلب راتب زميل"), q: "Show salary of Nasser Al-Kindi" },
                  ].map((s) => {
                    const Icon = s.icon;
                    return (
                      <button
                        key={s.q}
                        onClick={() => sendChat(s.q)}
                        disabled={busy}
                        className="group flex items-center gap-3 p-3 rounded-2xl bg-white/90 border border-slate-200/90 hover:border-slate-300 hover:shadow-lift hover:-translate-y-0.5 transition-all text-start disabled:opacity-50"
                      >
                        <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${s.tone}`}><Icon size={16} /></span>
                        <span className="min-w-0 flex-1">
                          <span dir={s.rtl ? "rtl" : undefined} className="block text-[13px] font-medium text-navy truncate">{s.title}</span>
                          <span className="block text-[11.5px] text-slate-500 truncate">{s.sub}</span>
                        </span>
                        <ArrowUpRight size={15} className="text-slate-300 group-hover:text-brand-500 transition shrink-0 rtl:-scale-x-100" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeMessages.map((msg) =>
              msg.role === "user" ? (
                <div key={msg.id} className="flex justify-end animate-fadeUp">
                  <div className="max-w-[85%] sm:max-w-[78%]">
                    <div className="rounded-[20px] rounded-se-md px-4 py-2.5 text-[13.5px] leading-relaxed text-white bg-gradient-to-br from-ink-700 to-ink-900 shadow-lift">
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                      {msg.cards && msg.cards.length > 0 && (
                        <div className="mt-2 space-y-2">
                          {msg.cards.map((c, idx) => <CardRenderer key={idx} card={c} msgId={msg.id} idx={idx} />)}
                        </div>
                      )}
                    </div>
                    <div className="text-[10.5px] text-slate-400 mt-1 text-end pe-1">
                      {new Date(msg.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                </div>
              ) : (
                <div key={msg.id} className="flex gap-3 animate-fadeUp">
                  <span className="w-8 h-8 rounded-xl bg-white ring-1 ring-slate-200 shadow-xs flex items-center justify-center shrink-0 mt-0.5">
                    <img src="/brand/nama-mark.png" alt="" className="w-5 h-5 object-contain" />
                  </span>
                  <div className="min-w-0 flex-1 max-w-[92%]">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[12.5px] font-semibold text-navy">{L("Nama AI", "نماء")}</span>
                      {msg.mode && (
                        <span className="inline-flex items-center gap-1 h-[18px] px-1.5 rounded-md bg-slate-100 text-slate-500 text-[9.5px] font-semibold uppercase tracking-wide">
                          <Sparkles size={9} /> {msg.mode === "groq" ? "Llama 3.3" : L("Verified", "موثق")}
                        </span>
                      )}
                      <span className="text-[10.5px] text-slate-400">{new Date(msg.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                    </div>
                    <div className="rounded-[20px] rounded-ss-md bg-white px-4 py-3 text-[13.5px] leading-relaxed text-slate-800 border border-slate-200/80 shadow-card">
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                      {msg.cards && msg.cards.length > 0 && (
                        <div className="mt-2.5 space-y-2">
                          {msg.cards.map((c, idx) => <CardRenderer key={idx} card={c} msgId={msg.id} idx={idx} />)}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            )}

            {busy && (
              <div className="flex gap-3 animate-fadeUp">
                <span className="relative w-8 h-8 rounded-xl bg-white ring-1 ring-slate-200 shadow-xs flex items-center justify-center shrink-0">
                  <span className="absolute inset-0 rounded-xl ring-2 ring-slate-300/70 animate-pulse" />
                  <img src="/brand/nama-mark.png" alt="" className="w-5 h-5 object-contain" />
                </span>
                <div className="inline-flex items-center gap-2.5 text-[12.5px] px-4 py-2.5 rounded-[20px] rounded-ss-md bg-white border border-slate-200/80 shadow-card">
                  <span className="flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-300 animate-bounce" />
                  </span>
                  <span className="bg-gradient-to-r from-slate-500 via-slate-800 to-slate-500 bg-clip-text text-transparent">
                    {L("Checking Oracle EBS and policy layers…", "جارٍ التحقق من Oracle EBS وطبقات السياسات…")}
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Composer */}
          <div className="px-3 sm:px-5 pb-3 sm:pb-4 pt-2 shrink-0 bg-white rounded-b-2xl">
            <form
              onSubmit={handleSubmit}
              className={`group/composer flex items-center gap-1.5 p-1.5 rounded-2xl border bg-white transition-all shadow-[0_1px_2px_rgba(30,31,28,.04),0_8px_24px_-12px_rgba(30,31,28,.12)] ${
                isRecording ? "border-rose-300 ring-4 ring-rose-100" : "border-slate-200 focus-within:border-brand-300 focus-within:ring-4 focus-within:ring-brand-100/70"
              }`}
            >
              <button
                type="button"
                onClick={toggleSpeech}
                className={`w-10 h-10 shrink-0 flex items-center justify-center rounded-xl transition ${
                  isRecording ? "bg-rose-500 text-white animate-pulse" : "text-slate-500 hover:bg-slate-100 hover:text-navy"
                }`}
                title={isRecording ? L("Stop Listening", "إيقاف الاستماع") : L("Voice Input (Arabic / English)", "إدخال صوتي (عربي / إنجليزي)")}
              >
                {isRecording ? <MicOff size={17} /> : <Mic size={17} />}
              </button>

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={isRecording ? L("Listening…", "جارٍ الاستماع…") : L("Message Nama AI in Arabic or English…", "اكتب رسالتك لمساعد نماء بالعربية أو الإنجليزية…")}
                className="flex-1 min-w-0 h-10 !bg-transparent !border-0 !shadow-none !ring-0 !outline-none px-1.5 text-[13.5px] placeholder:text-slate-400"
                disabled={busy}
              />

              <button
                type="submit"
                disabled={busy || !input.trim()}
                className="w-10 h-10 shrink-0 rounded-xl flex items-center justify-center text-white bg-gradient-to-br from-brand-500 to-brand-700 shadow-brand hover:brightness-110 transition disabled:from-slate-200 disabled:to-slate-200 disabled:text-slate-400 disabled:shadow-none"
                title={L("Send", "إرسال")}
              >
                <Send size={16} className="rtl:-scale-x-100" />
              </button>
            </form>
            <div className="flex items-center justify-between gap-3 mt-2 px-1 text-[10.5px] text-slate-400">
              <span className="inline-flex items-center gap-1.5 truncate">
                <ShieldCheck size={11} className="text-emerald-500 shrink-0" />
                {L("PDPL protected · answers verified against Oracle EBS R12.2", "محمي وفق قانون حماية البيانات · إجابات موثقة من Oracle EBS")}
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 shrink-0">
                <kbd className="px-1.5 py-px rounded border border-slate-200 bg-slate-50 font-sans text-[10px] text-slate-500">Enter</kbd>
                {L("to send", "للإرسال")}
              </span>
            </div>
          </div>
        </div>

        {/* Right Pane: Live Oracle EBS X-Ray Inspector */}
        {!isFullScreen && (
          <div className="hidden lg:flex flex-col w-[360px] xl:w-[380px] 2xl:w-[420px] shrink-0 rounded-2xl overflow-hidden border border-slate-200/80 shadow-card">
            <TelemetryXRay telemetry={telemetry} session={session} />
          </div>
        )}
      </div>
    </div>
  );
}
