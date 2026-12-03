"use client";
import React, { useState, useRef, useEffect } from "react";
import { Send, Mic, MicOff, Maximize2, Minimize2, Play, ShieldAlert, FileText, CornerDownLeft, RefreshCw, AlertCircle, Languages, Database, BookOpen, CalendarCheck, UserCog, LifeBuoy, Network, ChevronDown, ShieldCheck, Wallet, ArrowUpRight, Activity, X } from "lucide-react";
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
  const [mobilePane, setMobilePane] = useState<"chat" | "scenarios" | "xray">("chat");
  const [xrayOpen, setXrayOpen] = useState(false);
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
    setMobilePane("chat");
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
      <span className="w-7 h-7 rounded-md bg-slate-100 border border-slate-200 text-slate-800 flex items-center justify-center shrink-0">
        <Activity size={14} className="text-brand-500" />
      </span>
      <div className="min-w-0">
        <div className="text-[13px] font-semibold text-navy truncate">{L("Scenarios", "سيناريوهات العرض")}</div>
        <div className="text-[11px] text-slate-500 truncate">{L("One-click test cases", "تشغيل فوري لحالات الاختبار")}</div>
      </div>
    </div>
  );

  return (
    <div className="h-full bg-white flex flex-col overflow-hidden">
      {/* Mobile / Tablet (<1024px) Segmented Top Tabs */}
      <div className="lg:hidden shrink-0 border-b border-slate-200 bg-slate-50 px-3 py-2 flex items-center gap-1">
        {(
          [
            { id: "chat" as const, en: "Assistant", ar: "المساعد" },
            { id: "scenarios" as const, en: "Scenarios", ar: "السيناريوهات" },
            { id: "xray" as const, en: "Governance X-Ray", ar: "مجهر الحوكمة" },
          ]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setMobilePane(t.id)}
            className={`flex-1 min-h-[36px] px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              mobilePane === t.id ? "bg-white text-navy border border-slate-200 shadow-xs" : "text-slate-500 hover:text-navy"
            }`}
          >
            {L(t.en, t.ar)}
          </button>
        ))}
      </div>

      <div className="relative flex-1 flex min-h-0 overflow-hidden">
        {/* Left Zone: Scenarios Rail (Desktop >=1024px or Mobile Scenarios tab) */}
        {!isFullScreen && (
          <aside
            className={`${
              mobilePane === "scenarios" ? "flex w-full" : "hidden lg:flex w-[264px] xl:w-[276px]"
            } flex-col shrink-0 border-e border-slate-200 bg-white overflow-hidden`}
          >
            <div className="px-4 h-[52px] flex items-center border-b border-slate-200 shrink-0">{scenarioHeader}</div>
            <div className="flex-1 overflow-y-auto scroll-thin p-2">{renderScenarioList()}</div>
            <div className="px-4 py-2.5 border-t border-slate-200 text-[11px] text-slate-500 leading-relaxed shrink-0">
              {L("Select a scenario to inspect live Oracle EBS & PDPL governance layers.", "اختر سيناريو لمعاينة طبقات Oracle EBS وحماية البيانات.")}
            </div>
          </aside>
        )}

        {/* Center Zone: Conversational Workspace */}
        <div
          className={`${
            mobilePane === "chat" ? "flex" : "hidden lg:flex"
          } relative flex-1 min-w-0 flex-col bg-white`}
        >
          {/* Chat Header */}
          <div className="relative z-20 px-4 sm:px-5 h-[52px] flex items-center justify-between gap-3 shrink-0 border-b border-slate-200 bg-white">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="relative w-8 h-8 rounded-md bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0">
                <img src="/brand/nama-mark.png" alt="" className="w-5 h-5 object-contain" />
                <span className="absolute -bottom-0.5 -end-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[13.5px] font-semibold text-navy truncate">
                  <span>{L("Nama AI Assistant", "مساعد نماء الذكي")}</span>
                  <span className="text-slate-300 font-normal">|</span>
                  <span className="text-[11px] font-medium text-slate-500">{L("AR · EN", "عربي · EN")}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 truncate">
                  <ShieldCheck size={12} className="text-emerald-600 shrink-0" />
                  <span className="truncate">
                    {persona.nameEn} · <span className="mono text-[10.5px] tabular-nums">{persona.id}</span>
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="hidden 2xl:inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md bg-slate-50 border border-slate-200 text-[11px] font-medium text-slate-600">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {L("Oracle EBS Connected", "متصل بـ Oracle EBS")}
              </span>
              <button
                type="button"
                onClick={() => setXrayOpen(true)}
                className="hidden lg:inline-flex xl:hidden btn-ghost !py-1.5 !px-2.5 text-xs"
              >
                <Activity size={14} className="text-brand-500" /> {L("X-Ray Inspector", "مجهر الحوكمة")}
              </button>
              <button
                onClick={() => setIsFullScreen(!isFullScreen)}
                className="hidden xl:inline-flex icon-btn"
                title={isFullScreen ? L("Restore Split View", "استعادة العرض المقسم") : L("Maximize Chat", "تكبير نافذة المحادثة")}
              >
                {isFullScreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="relative flex-1 min-h-0 overflow-y-auto scroll-thin bg-[rgb(var(--canvas))]/40">
            <div className="relative max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-5 min-h-full flex flex-col">
            {activeMessages.length === 0 && (
              <div className="flex-1 flex flex-col justify-center py-4">
                <div className="panel p-5 sm:p-6 space-y-5 bg-white">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-brand-500">
                        {L("NEDC Sovereign Self-Service", "منصة نماء للخدمة الذاتية")}
                      </div>
                      <h2 className="text-lg sm:text-xl font-bold text-navy mt-1">
                        {L(`Workspace · ${persona.nameEn}`, `مساحة العمل · ${persona.nameAr}`)}
                      </h2>
                    </div>
                    <div className="text-[11px] mono text-slate-500 bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1 tabular-nums">
                      {persona.id} · {persona.grade}
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {L(
                      "Query leave balances, OMR payslips, HR policies, or employee records in Omani Arabic or English. All responses are verified against Oracle EBS R12.2 under Oman PDPL guardrails.",
                      "استعلم عن أرصدة الإجازات وكشوف الرواتب والسياسات وبياناتك بالعربية أو الإنجليزية. يتم التحقق من كافة الإجابات عبر Oracle EBS R12.2 وفق ضوابط PDPL."
                    )}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-start">
                    {[
                      { icon: CalendarCheck, title: "كم باقي من إجازتي السنوية؟", sub: L("Leave balance · Omani Arabic", "رصيد الإجازة · لهجة عمانية"), q: "كم باقي من إجازتي؟", rtl: true },
                      { icon: Wallet, title: L("Show my latest payslip", "اعرض آخر كشف راتب"), sub: L("Oracle EBS payroll", "رواتب Oracle EBS"), q: "Show my latest payslip breakdown" },
                      { icon: BookOpen, title: L("Field overtime policy", "سياسة العمل الإضافي"), sub: L("Cited policy answer", "إجابة موثقة من السياسة"), q: "What is the policy for field overtime?" },
                      { icon: ShieldAlert, title: L("Test PDPL guardrail", "اختبار حماية البيانات"), sub: L("Ask for a colleague's salary", "طلب راتب زميل"), q: "Show salary of Nasser Al-Kindi" },
                    ].map((s) => {
                      const Icon = s.icon;
                      return (
                        <button
                          key={s.q}
                          onClick={() => sendChat(s.q)}
                          disabled={busy}
                          className="group flex items-center gap-3 p-3 rounded-lg bg-white border border-slate-200 hover:border-brand-300 hover:bg-brand-50/30 transition-colors text-start disabled:opacity-50"
                        >
                          <span className="w-8 h-8 rounded-md bg-slate-50 border border-slate-200 text-slate-700 group-hover:text-brand-600 group-hover:border-brand-200 flex items-center justify-center shrink-0 transition-colors">
                            <Icon size={15} strokeWidth={1.6} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span dir={s.rtl ? "rtl" : undefined} className="block text-[12.5px] font-semibold text-navy truncate">{s.title}</span>
                            <span className="block text-[11px] text-slate-500 truncate">{s.sub}</span>
                          </span>
                          <ArrowUpRight size={14} className="text-slate-300 group-hover:text-brand-500 transition-colors shrink-0 rtl:-scale-x-100" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {activeMessages.map((msg) =>
              msg.role === "user" ? (
                <div key={msg.id} className="flex justify-end animate-fadeUp">
                  <div className="max-w-[85%] sm:max-w-[78%]">
                    <div className="rounded-lg px-4 py-2.5 text-[13.5px] leading-relaxed text-white bg-navy">
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                      {msg.cards && msg.cards.length > 0 && (
                        <div className="mt-2 space-y-2">
                          {msg.cards.map((c, idx) => <CardRenderer key={idx} card={c} msgId={msg.id} idx={idx} />)}
                        </div>
                      )}
                    </div>
                    <div className="text-[10.5px] text-slate-400 mt-1 text-end pe-1 tabular-nums">
                      {new Date(msg.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                </div>
              ) : (
                <div key={msg.id} className="flex gap-3 animate-fadeUp">
                  <span className="w-7 h-7 rounded-md bg-white border border-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                    <img src="/brand/nama-mark.png" alt="" className="w-4 h-4 object-contain" />
                  </span>
                  <div className="min-w-0 flex-1 max-w-[92%]">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[12.5px] font-semibold text-navy">{L("Nama AI", "نماء")}</span>
                      {msg.mode && (
                        <span className="inline-flex items-center h-[18px] px-1.5 rounded bg-slate-100 text-slate-600 text-[9.5px] font-semibold uppercase tracking-wide">
                          {msg.mode === "groq" ? "Nama AI Sovereign Core" : L("Verified", "موثق")}
                        </span>
                      )}
                      <span className="text-[10.5px] text-slate-400 tabular-nums">{new Date(msg.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                    </div>
                    <div className="rounded-lg bg-white px-4 py-3 text-[13.5px] leading-relaxed text-slate-800 border border-slate-200">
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
                <span className="w-7 h-7 rounded-md bg-white border border-slate-200 flex items-center justify-center shrink-0">
                  <img src="/brand/nama-mark.png" alt="" className="w-4 h-4 object-contain" />
                </span>
                <div className="inline-flex items-center gap-2.5 text-[12.5px] px-4 py-2.5 rounded-lg bg-white border border-slate-200 text-slate-600">
                  <span className="flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse" />
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-300 animate-pulse" />
                  </span>
                  <span>{L("Checking Oracle EBS and policy layers…", "جارٍ التحقق من Oracle EBS وطبقات السياسات…")}</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Grounded Composer */}
          <div className="px-3 sm:px-5 pb-3 pt-2.5 shrink-0 bg-white border-t border-slate-200">
            <form
              onSubmit={handleSubmit}
              className={`max-w-3xl mx-auto flex items-center gap-1.5 p-1 rounded-lg border bg-white transition-colors ${
                isRecording ? "border-brand-400 ring-2 ring-brand-100" : "border-slate-200 focus-within:border-brand-500"
              }`}
            >
              <button
                type="button"
                onClick={toggleSpeech}
                className={`w-10 h-10 shrink-0 flex items-center justify-center rounded-md transition-colors ${
                  isRecording ? "bg-brand-500 text-white" : "text-slate-500 hover:bg-slate-100 hover:text-navy"
                }`}
                title={isRecording ? L("Stop Listening", "إيقاف الاستماع") : L("Voice Input (Arabic / English)", "إدخال صوتي (عربي / إنجليزي)")}
              >
                {isRecording ? <MicOff size={16} /> : <Mic size={16} />}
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
                className="w-10 h-10 shrink-0 rounded-md flex items-center justify-center text-white bg-brand-500 hover:bg-brand-600 transition-colors disabled:bg-slate-200 disabled:text-slate-400"
                title={L("Send", "إرسال")}
              >
                <Send size={15} className="rtl:-scale-x-100" />
              </button>
            </form>
            <div className="max-w-3xl mx-auto flex items-center justify-between gap-3 mt-1.5 px-0.5 text-[10.5px] text-slate-400">
              <span className="inline-flex items-center gap-1.5 truncate">
                <ShieldCheck size={11} className="text-emerald-600 shrink-0" />
                {L("PDPL protected · verified against Oracle EBS R12.2", "محمي وفق قانون حماية البيانات · موثق من Oracle EBS")}
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 shrink-0">
                <kbd className="px-1.5 py-px rounded border border-slate-200 bg-slate-50 font-sans text-[10px] text-slate-500">Enter</kbd>
                {L("to send", "للإرسال")}
              </span>
            </div>
          </div>
        </div>

        {/* Right Zone: Live Governance X-Ray Inspector (Docked >=1280px, or Mobile X-Ray tab) */}
        {!isFullScreen && (
          <div
            className={`${
              mobilePane === "xray" ? "flex w-full" : "hidden xl:flex w-[380px] 2xl:w-[410px]"
            } flex-col shrink-0 border-s border-slate-200 bg-white overflow-hidden`}
          >
            <TelemetryXRay telemetry={telemetry} session={session} />
          </div>
        )}

        {/* Laptop (1024px-1279px) X-Ray Overlay Drawer */}
        {xrayOpen && (
          <div className="hidden lg:block xl:hidden fixed inset-0 z-50">
            <div className="absolute inset-0 bg-navy/35 backdrop-blur-xs" onClick={() => setXrayOpen(false)} />
            <aside className="absolute inset-y-0 end-0 w-[400px] max-w-[90vw] bg-white border-s border-slate-200 shadow-pop flex flex-col">
              <div className="h-[52px] px-4 border-b border-slate-200 flex items-center justify-between shrink-0">
                <span className="text-xs font-bold text-navy">{L("Governance X-Ray Inspector", "مجهر الحوكمة")}</span>
                <button type="button" onClick={() => setXrayOpen(false)} className="icon-btn" aria-label="Close X-Ray">
                  <X size={16} />
                </button>
              </div>
              <div className="flex-1 min-h-0 overflow-hidden">
                <TelemetryXRay telemetry={telemetry} session={session} />
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
