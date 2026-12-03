export interface Course {
  id: string;
  code: string;
  titleEn: string;
  titleAr: string;
  category: "Technical Grid" | "Health & Safety" | "Regulatory & PDPL" | "Leadership";
  categoryAr: string;
  duration: string;
  durationAr: string;
  mandatoryFor: string[];
  credits: number;
  provider: "Oracle Learning Management (OLM)";
  descEn: string;
  descAr: string;
}

export interface LMSQuiz {
  questionEn: string;
  questionAr: string;
  optionsEn: string[];
  optionsAr: string[];
  correctIndex: number;
}

export interface LMSLesson {
  id: string;
  chapterEn: string;
  chapterAr: string;
  titleEn: string;
  titleAr: string;
  minutes: number;
  bodyEn: string;
  bodyAr: string;
  takeawaysEn: string[];
  takeawaysAr: string[];
  scenarioEn: string;
  scenarioAr: string;
  quiz: LMSQuiz;
}

export const COURSES: Course[] = [
  {
    id: "CRS-HV-01",
    code: "NEDC-OLM-HV-401",
    titleEn: "High-Voltage Substation Safety Certification (HV-401)",
    titleAr: "شهادة سلامة محطات الجهد العالي (HV-401)",
    category: "Health & Safety",
    categoryAr: "الصحة والسلامة",
    duration: "16 hours (2 days)",
    durationAr: "١٦ ساعة (يومان)",
    mandatoryFor: ["NEDC-G08 (Operations)", "NEDC-G09 (Engineering)", "NEDC-M03 (Management)"],
    credits: 15,
    provider: "Oracle Learning Management (OLM)",
    descEn: "Mandatory qualification for field engineers operating 132/33kV distribution substations in Oman.",
    descAr: "تأهيل إلزامي لكافة المهندسين الميدانيين المشرفين على محطات التوزيع 132/33 ك.ف بالسلطنة.",
  },
  {
    id: "CRS-PDPL-02",
    code: "NEDC-OLM-LAW-102",
    titleEn: "Oman PDPL Data Privacy & Security Governance (Royal Decree 6/2022)",
    titleAr: "حوكمة خصوصية البيانات وقانون حماية البيانات العُماني (المرسوم 6/2022)",
    category: "Regulatory & PDPL",
    categoryAr: "الامتثال والتشريعات",
    duration: "8 hours (1 day)",
    durationAr: "٨ ساعات (يوم واحد)",
    mandatoryFor: ["All Grades"],
    credits: 10,
    provider: "Oracle Learning Management (OLM)",
    descEn: "Data classification, cross-border restrictions, employee privacy rights and SIEM audit duties.",
    descAr: "تصنيف البيانات، ضوابط النقل الحدودي، حقوق خصوصية الموظفين والتزامات التدقيق في سجلات SIEM.",
  },
  {
    id: "CRS-SCADA-03",
    code: "NEDC-OLM-TECH-305",
    titleEn: "Advanced Smart Grid SCADA & DMS Automation",
    titleAr: "أنظمة التحكم المتقدمة للشبكات الذكية SCADA و DMS",
    category: "Technical Grid",
    categoryAr: "الشبكات الفنية",
    duration: "24 hours (3 days)",
    durationAr: "٢٤ ساعة (٣ أيام)",
    mandatoryFor: ["NEDC-G08 (Operations)", "NEDC-G09 (Engineering)"],
    credits: 20,
    provider: "Oracle Learning Management (OLM)",
    descEn: "Distribution management systems, automated fault detection and feeder reconfiguration.",
    descAr: "إدارة شبكات التوزيع ورصد الأعطال الآلي وإعادة توزيع الأحمال الكهربائية.",
  },
  {
    id: "CRS-LEAD-04",
    code: "NEDC-OLM-MGT-201",
    titleEn: "Leadership & Incident Command for Grid Operations Supervisors",
    titleAr: "القيادة وإدارة حوادث الطوارئ لمشرفي عمليات الشبكة",
    category: "Leadership",
    categoryAr: "القيادة والإدارة",
    duration: "12 hours (1.5 days)",
    durationAr: "١٢ ساعة (يوم ونصف)",
    mandatoryFor: ["NEDC-M03 (Management)", "NEDC-E01 (Executive)"],
    credits: 12,
    provider: "Oracle Learning Management (OLM)",
    descEn: "Crisis management, emergency storm response, crew dispatching and communication protocols.",
    descAr: "إدارة الأزمات والاستجابة لطوارئ الأنواء المناخية وبروتوكولات توجيه الفرق الميدانية.",
  },
];

export const LMS_CURRICULUM: Record<string, LMSLesson[]> = {
  "CRS-HV-01": [
    {
      id: "hv-1",
      chapterEn: "Chapter 1: Substation Isolation & LOTO",
      chapterAr: "الفصل الأول: عزل المحطات وإجراءات الإغلاق",
      titleEn: "132/33kV Arc-Flash Boundaries & PPE Matrix",
      titleAr: "حدود القوس الكهربائي ومعدات الوقاية 132/33 ك.ف",
      minutes: 15,
      bodyEn: "Before entering any live 132/33kV switchgear bay, verify the calculated arc-flash incident energy rating and don Category 4 flame-resistant PPE, insulated gloves, and face shield.",
      bodyAr: "قبل دخول أي خلية توزيع بجهد 132/33 ك.ف، يجب التحقق من حدود طاقة القوس الكهربائي وارتداء معدات الوقاية الفئة الرابعة والقفازات العازلة.",
      takeawaysEn: ["Confirm bay energy rating on panel nameplate", "Inspect Category 4 FR suit & Class 4 insulated gloves", "Maintain 1.5m restricted approach boundary"],
      takeawaysAr: ["التحقق من لوحة تصنيف طاقة القوس", "فحص بدلة الحماية الفئة الرابعة والقفازات العازلة", "الالتزام بمسافة الأمان المحددة 1.5 متر"],
      scenarioEn: "Field Check: At Muscat 132kV Bay-04, relay maintenance is scheduled. Always inspect glove air-tightness before approaching the rack.",
      scenarioAr: "مثال ميداني: في محطة مسقط 132 ك.ف الخلية 04، يجب فحص سلامة القفازات العازلة قبل الاقتراب من القاطع.",
      quiz: {
        questionEn: "Which PPE category is mandatory before racking out a 33kV switchgear breaker?",
        questionAr: "ما هي فئة معدات الوقاية الإلزامية قبل سحب قاطع 33 ك.ف؟",
        optionsEn: ["Category 1 cotton uniform", "Category 4 arc-rated PPE + Class 4 gloves", "Standard safety vest only"],
        optionsAr: ["الزي القطني الفئة الأولى", "معدات الوقاية الفئة الرابعة مع القفازات العازلة", "سترة السلامة الاعتيادية فقط"],
        correctIndex: 1,
      },
    },
    {
      id: "hv-2",
      chapterEn: "Chapter 1: Substation Isolation & LOTO",
      chapterAr: "الفصل الأول: عزل المحطات وإجراءات الإغلاق",
      titleEn: "6-Step Lockout / Tagout & Earthing Protocol",
      titleAr: "بروتوكول العزل والتأريض ذو الست خطوات",
      minutes: 20,
      bodyEn: "Every switching sequence requires: (1) Dispatch authorization, (2) Open breaker & isolator, (3) Apply personal padlock & LOTO tag, (4) Test dead with calibrated HV voltage detector, (5) Apply primary safety earths, (6) Issue Permit-to-Work.",
      bodyAr: "يتطلب كل إجراء فصل: (1) تصريح مركز التحكم، (2) فتح القاطع والسكينة، (3) تثبيت القفل وبطاقة التحذير، (4) فحص انعدام الجهد، (5) توصيل التأريض الوقائي، (6) إصدار تصريح العمل.",
      takeawaysEn: ["Never rely on SCADA indication alone — always test dead locally", "Each crew member places an individual padlock", "Record earth switch serial numbers in PTW log"],
      takeawaysAr: ["عدم الاعتماد على قراءة SCADA وحدها — افحص الجهد ميدانياً", "يضع كل فني قفله الشخصي", "توثيق أرقام مفاتيح التأريض في تصريح العمل"],
      scenarioEn: "Control Room Sync: Sohar Dispatch issues Switching Sheet #SW-409 before isolating Feeder-B.",
      scenarioAr: "تنسيق مركز التحكم: يصدر مركز تحكم صحار ورقة الفصل #SW-409 قبل عزل المغذي B.",
      quiz: {
        questionEn: "What must be performed immediately before applying primary safety earths?",
        questionAr: "ما الإجراء الواجب تنفيذه مباشرة قبل توصيل التأريض الوقائي؟",
        optionsEn: ["Test for dead using a calibrated HV detector", "Close the transformer tap changer", "Remove LOTO tags"],
        optionsAr: ["فحص انعدام الجهد بجهاز معاير", "تعديل مغير الجهد للمحول", "إزالة بطاقات الإغلاق"],
        correctIndex: 0,
      },
    },
    {
      id: "hv-3",
      chapterEn: "Chapter 2: SF6 & Transformer Safety",
      chapterAr: "الفصل الثاني: سلامة غاز SF6 والمحولات",
      titleEn: "SF6 Gas Handling & Enclosed Bay Ventilation",
      titleAr: "التعامل مع غاز SF6 وتهوية الغرف المغلقة",
      minutes: 15,
      bodyEn: "Sulfur hexafluoride (SF6) is heavier than air and can displace oxygen in cable basements. Check oxygen sensors (minimum 19.5% O2) and SF6 pressure gauges before entry.",
      bodyAr: "غاز SF6 أثقل من الهواء وقد يحل محل الأكسجين في أقبية الكابلات. يجب فحص مستشعر الأكسجين (19.5% كحد أدنى) ومؤشر الضغط قبل الدخول.",
      takeawaysEn: ["Verify O2 level >= 19.5% before entering GIS basement", "Never vent SF6 into the atmosphere", "Use certified recovery cart for cylinder refilling"],
      takeawaysAr: ["التحقق من نسبة الأكسجين 19.5% فأكثر", "عدم تفريغ غاز SF6 في الهواء مطلقاً", "استخدام وحدة الاسترجاع المعتمدة عند التعبئة"],
      scenarioEn: "GIS Inspection: Al Ghubrah GIS Room alarm triggers low SF6 pressure Stage-1 warning.",
      scenarioAr: "فحص GIS: ظهور تنبيه انخفاض ضغط غاز SF6 المرحلة الأولى في محطة الغبرة.",
      quiz: {
        questionEn: "What is the minimum safe oxygen concentration required before entering a GIS cable basement?",
        questionAr: "ما هي أقل نسبة أكسجين آمنة قبل دخول قبو الكابلات في محطة GIS؟",
        optionsEn: ["14.0%", "19.5%", "10.0%"],
        optionsAr: ["14.0%", "19.5%", "10.0%"],
        correctIndex: 1,
      },
    },
    {
      id: "hv-4",
      chapterEn: "Chapter 3: Emergency Rescue & PTW Sign-Off",
      chapterAr: "الفصل الثالث: الإنقاذ الطارئ وإغلاق تصاريح العمل",
      titleEn: "Electric Shock Rescue & Insulated Hook Usage",
      titleAr: "الإنقاذ من الصعق الكهربائي واستخدام خطاف الإنقاذ",
      minutes: 15,
      bodyEn: "Never touch a casualty still in contact with energized equipment. De-energize the circuit first or use a rated insulated rescue hook while standing on an insulated mat, then initiate CPR and alert NEDC HSE.",
      bodyAr: "لا تلمس المصاب أبداً وهو ملامس لمعدة حية. افصل المصدر أولاً أو استخدم خطاف الإنقاذ المعزول مع الوقوف على بساط عازل ثم ابدأ الإنعاش وأبلغ السلامة.",
      takeawaysEn: ["Isolate power source before physical contact", "Use rated insulated rescue hook from safe distance", "Report incident immediately to NEDC Control & HSE"],
      takeawaysAr: ["فصل مصدر الطاقة قبل لمس المصاب", "استخدام خطاف الإنقاذ المعزول من مسافة آمنة", "الإبلاغ الفوري لمركز التحكم وإدارة السلامة"],
      scenarioEn: "Drill: Monthly substation rescue drill at Nizwa 33kV yard.",
      scenarioAr: "تدريب: تمرين الإنقاذ الشهري في محطة نزوى 33 ك.ف.",
      quiz: {
        questionEn: "What is the first priority when discovering a colleague near an energized conductor?",
        questionAr: "ما هي الأولوية الأولى عند اكتشاف زميل بالقرب من موصل كهربائي حي؟",
        optionsEn: ["Grab their shoulders immediately", "De-energize / isolate the source or use an insulated rescue hook", "Pour water to cool the arc"],
        optionsAr: ["سحبه مباشرة باليد", "فصل مصدر التيار أو استخدام خطاف الإنقاذ المعزول", "استخدام الماء لتبريد القوس"],
        correctIndex: 1,
      },
    },
  ],
  "CRS-PDPL-02": [
    {
      id: "pdpl-1",
      chapterEn: "Chapter 1: Oman PDPL Foundations",
      chapterAr: "الفصل الأول: أسس قانون حماية البيانات العُماني",
      titleEn: "Royal Decree 6/2022 Core Principles & Consent",
      titleAr: "مبادئ المرسوم السلطاني 6/2022 والموافقة الصريحة",
      minutes: 12,
      bodyEn: "Oman's Personal Data Protection Law (Royal Decree 6/2022) mandates explicit consent, purpose limitation, data minimization, and strict protection of sensitive personal data.",
      bodyAr: "يلزم قانون حماية البيانات الشخصية العُماني (المرسوم السلطاني 6/2022) بالحصول على الموافقة الصريحة وتحديد الغرض وتقليل البيانات وحماية البيانات الحساسة.",
      takeawaysEn: ["Collect only minimum required fields", "Sensitive data requires explicit written/digital consent", "Employees hold rights to access, rectify, and erase"],
      takeawaysAr: ["جمع الحد الأدنى فقط من البيانات المطلوبة", "تتطلب البيانات الحساسة موافقة صريحة", "يحق للموظف الاطلاع والتصحيح وطلب الحذف"],
      scenarioEn: "HR Review: An employee requests a Salary Certificate — Nama AI masks Civil ID & IBAN before processing.",
      scenarioAr: "مراجعة HR: طلب شهادة راتب — يقوم نماء الذكي بإخفاء الرقم المدني والآيبان تلقائياً.",
      quiz: {
        questionEn: "Which principle requires collecting only the data strictly needed for the HR task?",
        questionAr: "أي مبدأ يلزم بجمع الحد الأدنى فقط من البيانات اللازمة للمعاملة؟",
        optionsEn: ["Data Maximization", "Data Minimization", "Unrestricted Archiving"],
        optionsAr: ["تعظيم البيانات", "تقليل البيانات (Data Minimization)", "الأرشفة المفتوحة"],
        correctIndex: 1,
      },
    },
    {
      id: "pdpl-2",
      chapterEn: "Chapter 2: AI Guardrails & PII Masking",
      chapterAr: "الفصل الثاني: حوكمة الذكاء الاصطناعي وإخفاء البيانات",
      titleEn: "Pre-Inference PII Redaction & In-Country Sovereignty",
      titleAr: "حجب البيانات الحساسة والسيادة الرقمية داخل عُمان",
      minutes: 15,
      bodyEn: "All NEDC employee records remain hosted in-country within Oman. Before any prompt reaches the AI layer, Civil IDs, bank IBANs, and phone numbers are masked, and every query receives an immutable Correlation ID.",
      bodyAr: "تبقى كافة سجلات موظفي نماء مستضافة داخل سلطنة عُمان، ويتم إخفاء الرقم المدني والآيبان وأرقام الهواتف قبل المعالجة الذكية مع توثيق كل عملية برقم مرجعي.",
      takeawaysEn: ["Zero raw PII leaves Oman sovereign boundary", "RBAC/ABAC blocks cross-employee salary lookups", "Every AI read/write is logged to SIEM"],
      takeawaysAr: ["عدم خروج أي بيانات شخصية خارج نطاق السيادة العُمانية", "منع الاستعلام عن رواتب الآخرين عبر RBAC", "توثيق كافة العمليات في سجل SIEM"],
      scenarioEn: "Security Test: An employee asks for a colleague's salary — RBAC guardrail blocks access immediately.",
      scenarioAr: "اختبار أمني: موظف يستعلم عن راتب زميل — يمنع حاجز الصلاحيات الوصول فوراً.",
      quiz: {
        questionEn: "What happens when a non-HR employee queries another employee's salary in Nama AI?",
        questionAr: "ماذا يحدث عندما يستعلم موظف عن راتب زميل له عبر المساعد الذكي؟",
        optionsEn: ["It returns the gross salary", "RBAC Guardrail blocks it and logs a SIEM audit event", "It emails HR"],
        optionsAr: ["يعرض الراتب الإجمالي", "يمنعه حاجز الصلاحيات ويوثق الحدث في SIEM", "يرسل بريداً للموارد"],
        correctIndex: 1,
      },
    },
    {
      id: "pdpl-3",
      chapterEn: "Chapter 3: Incident Response & Retention",
      chapterAr: "الفصل الثالث: الاستجابة للحوادث والاحتفاظ بالبيانات",
      titleEn: "24-Hour Breach Notification & 7-Year Statutory Retention",
      titleAr: "الإبلاغ خلال 24 ساعة وجدولة الاحتفاظ القانوني",
      minutes: 12,
      bodyEn: "Any suspected personal data incident must be escalated to Information Security within 24 hours. Statutory payroll records are retained for 7 years while non-statutory PII is purged on schedule.",
      bodyAr: "يجب تصعيد أي اشتباه بتسرب بيانات خلال 24 ساعة لأمن المعلومات. تُحفظ السجلات المالية القانونية 7 سنوات وتُحذف البيانات غير الإلزامية وفق الجدول.",
      takeawaysEn: ["Report anomalies within 24h", "Never tamper with immutable audit logs", "Follow 7-year statutory retention schedule"],
      takeawaysAr: ["الإبلاغ عن الحوادث خلال 24 ساعة", "حظر تعديل سجلات التدقيق", "الالتزام بجدول الحفظ 7 سنوات للسجلات المالية"],
      scenarioEn: "Exit Workflow: Upon retirement, non-statutory biometrics are scheduled for purge in 90 days.",
      scenarioAr: "نهاية الخدمة: جدولة حذف البيانات الحيوية غير الإلزامية خلال 90 يوماً.",
      quiz: {
        questionEn: "Within what timeframe must a suspected cybersecurity/data incident be reported?",
        questionAr: "ما هي المدة القصوى للإبلاغ عن حادث أمني أو تسرب بيانات؟",
        optionsEn: ["24 hours", "30 days", "Next annual audit"],
        optionsAr: ["24 ساعة", "30 يوماً", "المراجعة السنوية القادمة"],
        correctIndex: 0,
      },
    },
  ],
  "CRS-SCADA-03": [
    {
      id: "scada-1",
      chapterEn: "Chapter 1: Real-Time Telemetry & RTUs",
      chapterAr: "الفصل الأول: القياس عن بُعد ووحدات RTU",
      titleEn: "IEC 61850 & DNP3 Telemetry Architecture",
      titleAr: "معمارية بروتوكولات IEC 61850 و DNP3",
      minutes: 18,
      bodyEn: "Modern NEDC 132/33kV substations transmit breaker states, busbar voltages, and fault recorder events over redundant fiber rings using IEC 61850 MMS/GOOSE and DNP3.",
      bodyAr: "تنقل محطات نماء 132/33 ك.ف حالات القواطع والجهود وأحداث الأعطال عبر شبكات ألياف ضوئية مزدوجة باستخدام بروتوكولي IEC 61850 و DNP3.",
      takeawaysEn: ["Sub-4ms GOOSE protection trip signaling", "Dual-homed fiber ring telemetry redundancy", "Time-synchronized SOE logs via PTP/GPS"],
      takeawaysAr: ["إشارات حماية GOOSE بأقل من 4 مللي ثانية", "ازدواجية الألياف الضوئية لضمان الاستمرارية", "مزامنة زمنية دقيقة عبر GPS"],
      scenarioEn: "Telemetry Check: Verify time-drift < 1ms across Muscat and Sohar RTUs.",
      scenarioAr: "فحص القياس: التحقق من دقة المزامنة الزمنية بين محطات مسقط وصحار.",
      quiz: {
        questionEn: "Which IEC 61850 message type delivers high-speed peer-to-peer protection tripping?",
        questionAr: "أي رسالة في IEC 61850 تُستخدم لإشارات الفصل السريعة بين المرحلات؟",
        optionsEn: ["GOOSE", "SMTP", "FTP"],
        optionsAr: ["GOOSE", "SMTP", "FTP"],
        correctIndex: 0,
      },
    },
    {
      id: "scada-2",
      chapterEn: "Chapter 2: FLISR & Feeder Reconfiguration",
      chapterAr: "الفصل الثاني: عزل الأعطال واستعادة التغذية الآلية",
      titleEn: "Automated Fault Location, Isolation & Service Restoration",
      titleAr: "تحديد الأعطال وعزلها وإعادة التغذية الآلية (FLISR)",
      minutes: 20,
      bodyEn: "When a 33kV feeder fault occurs, DMS FLISR isolates the faulted cable section using motorized RMUs and restores healthy downstream customers via normally-open tie switches in under 60 seconds.",
      bodyAr: "عند حدوث عطل في مغذي 33 ك.ف، يعزل نظام FLISR المقطع المتضرر آلياً ويعيد التغذية للمشتركين السليمين عبر مفاتيح الربط خلال أقل من 60 ثانية.",
      takeawaysEn: ["FLISR cuts SAIDI outage duration dramatically", "Verify thermal capacity of adjacent feeder before tie close", "Confirm zero back-feed hazard for field crews"],
      takeawaysAr: ["يخفض FLISR مدة الانقطاع SAIDI بشكل كبير", "التحقق من السعة الحرارية للمغذي البديل قبل الربط", "التأكد من عدم وجود تغذية عكسية"],
      scenarioEn: "Outage Event: Feeder-12 trips in Seeb — FLISR restores 82% of customers automatically.",
      scenarioAr: "حدث انقطاع: فصل المغذي 12 في السيب — إعادة التغذية لـ 82% من المشتركين آلياً.",
      quiz: {
        questionEn: "What must DMS verify on the adjacent feeder before closing a normally-open tie switch?",
        questionAr: "ما الذي يجب أن يتحقق منه DMS في المغذي البديل قبل إغلاق مفتاح الربط؟",
        optionsEn: ["Sufficient spare ampacity / thermal margin", "Employee leave balance", "Office printer status"],
        optionsAr: ["توفر سعة تيار واحتياطي حراري كافٍ", "رصيد إجازات الموظف", "حالة طابعة المكتب"],
        correctIndex: 0,
      },
    },
    {
      id: "scada-3",
      chapterEn: "Chapter 3: OT Cybersecurity",
      chapterAr: "الفصل الثالث: الأمن السيبراني للتشغيل الشبكي",
      titleEn: "Network Segmentation & Read-Only DMZ Replication",
      titleAr: "عزل الشبكات التشغيلية ونسخ البيانات الآمن",
      minutes: 15,
      bodyEn: "Operational Technology (OT) SCADA networks are isolated from corporate IT via unidirectional security gateways and DMZ historians, preventing unauthorized remote switching.",
      bodyAr: "تُعزل شبكات SCADA التشغيلية عن شبكة المكاتب عبر بوابات أمنية وأجهزة DMZ لمنع أي أوامر فصل غير مصرح بها.",
      takeawaysEn: ["Strict air-gap / DMZ between IT and OT", "Multi-factor authentication for engineering workstations", "Continuous anomaly monitoring on DNP3 traffic"],
      takeawaysAr: ["عزل صارم بين شبكة المكاتب وشبكة التشغيل", "مصادقة متعددة العوامل لمحطات الهندسة", "مراقبة مستمرة لحركة DNP3"],
      scenarioEn: "Audit: Quarterly OT firewall rule review for Muscat Dispatch Center.",
      scenarioAr: "تدقيق: المراجعة الربع سنوية لجدران الحماية في مركز تحكم مسقط.",
      quiz: {
        questionEn: "Why are OT historians placed in a DMZ between SCADA and corporate IT?",
        questionAr: "لماذا تُوضع خوادم البيانات التاريخية في منطقة DMZ بين SCADA والشبكة المكتبية؟",
        optionsEn: ["To allow IT analytics without exposing live SCADA control", "To speed up Wi-Fi", "To disable firewalls"],
        optionsAr: ["لإتاحة التحليلات دون تعريض التحكم المباشر بالشبكة", "لتسريع الواي فاي", "لتعطيل جدران الحماية"],
        correctIndex: 0,
      },
    },
  ],
  "CRS-LEAD-04": [
    {
      id: "lead-1",
      chapterEn: "Chapter 1: Grid Emergency Command",
      chapterAr: "الفصل الأول: قيادة طوارئ الشبكة",
      titleEn: "ICS Roles & Storm Mobilization Readiness",
      titleAr: "أدوار نظام قيادة الحوادث وجاهزية الأنواء المناخية",
      minutes: 15,
      bodyEn: "During severe weather alerts in Oman, NEDC activates the Incident Command System (ICS): Incident Commander, Grid Operations Chief, Safety Officer, and Logistics/Fleet Lead.",
      bodyAr: "خلال تنبيهات الأنواء المناخية بالسلطنة، تفعّل نماء نظام قيادة الحوادث: قائد الحدث، رئيس عمليات الشبكة، ضابط السلامة، ومسؤول اللوجستيات والأسطول.",
      takeawaysEn: ["Clear single-point command eliminates conflicting switching orders", "Pre-stage mobile generators and 4x4 crews", "Maintain 30-minute situation report cadence"],
      takeawaysAr: ["وحدة القيادة تمنع تضارب أوامر التشغيل", "تجهيز المولدات المتنقلة وفرق الدفع الرباعي مسبقاً", "إصدار تقارير الموقف كل 30 دقيقة"],
      scenarioEn: "Cyclone Readiness: Pre-staging 12 emergency restoration crews across Al Batinah.",
      scenarioAr: "جاهزية الأنواء: تمركز 12 فرقة طوارئ في محافظات الباطنة.",
      quiz: {
        questionEn: "What is the primary benefit of establishing a single Incident Commander during grid emergencies?",
        questionAr: "ما الفائدة الرئيسية من تعيين قائد واحد للحدث أثناء طوارئ الشبكة؟",
        optionsEn: ["Prevents conflicting switching and dispatch instructions", "Eliminates safety checks", "Increases paperwork"],
        optionsAr: ["يمنع تضارب تعليمات الفصل وتوجيه الفرق", "يلغي فحوصات السلامة", "يزيد الأعمال الورقية"],
        correctIndex: 0,
      },
    },
    {
      id: "lead-2",
      chapterEn: "Chapter 2: Crew Fatigue & Burnout Prevention",
      chapterAr: "الفصل الثاني: إدارة إجهاد الفرق الميدانية",
      titleEn: "Shift Rotation & AI Burnout Risk Governance",
      titleAr: "تدوير المناوبات وحوكمة مؤشر الإرهاق",
      minutes: 15,
      bodyEn: "Extended storm restoration increases human error risk. Supervisors monitor overtime hours and Nama AI burnout indicators to enforce mandatory rest windows and safe crew handovers.",
      bodyAr: "تزيد ساعات الطوارئ الطويلة من مخاطر الأخطاء البشرية. يراقب المشرفون مؤشرات الإرهاق لضمان فترات الراحة الإلزامية والتسليم الآمن للمناوبات.",
      takeawaysEn: ["Cap continuous field restoration shifts safely", "Use structured verbal + written handover briefings", "Monitor Nama AI wellbeing alerts for high-overtime crews"],
      takeawaysAr: ["تحديد سقف آمن لساعات العمل الميداني المتواصل", "إجراء تسليم مناوبة موثق شفهياً وكتابياً", "متابعة تنبيهات الإرهاق للفرق ذات الساعات الإضافية العالية"],
      scenarioEn: "Roster Alert: Crew-B hits 3 consecutive night callouts — supervisor rotates standby team.",
      scenarioAr: "تنبيه المناوبة: إتمام الفرقة B لثلاث استدعاءات ليلية متتالية وتدوير الفريق الاحتياطي.",
      quiz: {
        questionEn: "When a field crew reaches high consecutive emergency callouts, what should the supervisor do?",
        questionAr: "عند وصول فرقة ميدانية لحد مرتفع من الاستدعاءات الطارئة المتتالية، ما الإجراء الصحيح؟",
        optionsEn: ["Rotate in a rested standby crew and enforce rest window", "Skip safety briefings to finish faster", "Double shift length"],
        optionsAr: ["تدوير فريق احتياطي مرتاح ومنح فترة راحة إلزامية", "تجاوز إجراءات السلامة للسرعة", "مضاعفة ساعات المناوبة"],
        correctIndex: 0,
      },
    },
  ],
};
