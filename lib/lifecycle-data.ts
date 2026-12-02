export interface LifecycleScenario {
  id: string;
  employeeId: string;
  employeeNameEn: string;
  employeeNameAr: string;
  grade: string;
  locationEn: string;
  locationAr: string;
  salaryOmr: string;
  promptEn: string;
  promptAr: string;
  requiresApproval: boolean;
}

export interface LifecycleStepTemplate {
  id: number;
  titleEn: string;
  titleAr: string;
  actor: string;
  oracleApi: string;
  policyRefEn: string;
  policyRefAr: string;
  piiMaskedFields: string[];
  aiReasoningEn: string;
  aiReasoningAr: string;
  requestPayload: Record<string, unknown>;
  responsePayload: Record<string, unknown>;
}

export interface LifecycleStage {
  id: number;
  nameEn: string;
  nameAr: string;
  descEn: string;
  descAr: string;
  score: number;
  volume: "High" | "Medium" | "Low";
  manualEffort: "85%" | "70%" | "60%" | "75%" | "80%" | "90%";
  ebsApiReadiness: "100% ISG Ready" | "FastFormula Ready" | "AME Workflow Ready";
  oraclePackage: string;
  scenarios: [LifecycleScenario, LifecycleScenario];
  steps: LifecycleStepTemplate[];
  operationalDelta: {
    enrolledCourses?: number;
    approvedLeaves?: number;
    processedClearances?: number;
    hoursSavedToday: number;
    txProcessed: number;
  };
}

export const LIFECYCLE_STAGES: LifecycleStage[] = [
  {
    id: 1,
    nameEn: "Recruitment & Applicant Intake",
    nameAr: "التوظيف واستقبال الطلبات",
    descEn: "AI CV screening for Substation/Grid Engineers, Omanization compliance & interview booking",
    descAr: "فرز السير الذاتية لمهندسي المحطات والتحقق من التعمين وجدولة المقابلات",
    score: 84,
    volume: "High",
    manualEffort: "85%",
    ebsApiReadiness: "100% ISG Ready",
    oraclePackage: "IRC_VACANCY_API",
    operationalDelta: { hoursSavedToday: 1.4, txProcessed: 1 },
    scenarios: [
      {
        id: "S1-A",
        employeeId: "CAND-8841",
        employeeNameEn: "Tariq Al-Lawati",
        employeeNameAr: "طارق اللواتي",
        grade: "G11 · Senior Grid Engineer",
        locationEn: "Muscat Grid Station 132kV",
        locationAr: "محطة مسقط 132 ك.ف",
        salaryOmr: "OMR 2,150.000",
        promptEn: "Screen candidate CV for Senior 132kV Substation Protection Engineer, verify 60% Omanization threshold, and book technical interview slot.",
        promptAr: "فرز السيرة الذاتية لوظيفة مهندس حماية محطات 132 ك.ف والتحقق من نسبة التعمين 60% وحجز موعد المقابلة الفنية.",
        requiresApproval: true,
      },
      {
        id: "S1-B",
        employeeId: "CAND-8849",
        employeeNameEn: "Muna Al-Balushi",
        employeeNameAr: "منى البلوشية",
        grade: "G09 · SCADA Analyst",
        locationEn: "Sohar Dispatch Center",
        locationAr: "مركز تحكم صحار",
        salaryOmr: "OMR 1,540.000",
        promptEn: "Evaluate SCADA Telemetry Analyst application against 30% project Omanization quota and stage applicant into Oracle iRecruitment.",
        promptAr: "تقييم طلب محللة أنظمة SCADA مقابل حصة التعمين 30% وتسجيل المرشحة في نظام التوظيف.",
        requiresApproval: false,
      },
    ],
    steps: [
      {
        id: 1,
        titleEn: "AI CV Screening & Competency Extraction",
        titleAr: "فرز السيرة الذاتية واستخلاص الكفاءات",
        actor: "Nama AI Screener",
        oracleApi: "IRC_VACANCY_API.GET_VACANCY",
        policyRefEn: "NEDC Talent Policy §2.1",
        policyRefAr: "سياسة الاستقطاب §2.1",
        piiMaskedFields: ["national_id", "phone_number"],
        aiReasoningEn: "Matched 8.5 years 132kV protection relay experience (IEC 61850) against requisition IRC-2026-104 with 94% competency fit.",
        aiReasoningAr: "تطابق خبرة 8.5 سنوات في أنظمة حماية المحطات 132 ك.ف بنسبة 94% مع متطلبات الوظيفة.",
        requestPayload: { vacancyId: "IRC-2026-104", applicantName: "Tariq Al-Lawati", lang: "bilingual" },
        responsePayload: { status: "200 OK", matchScore: 94, matchedSkills: ["IEC 61850", "132kV Protection", "SCADA"] },
      },
      {
        id: 2,
        titleEn: "Omanization Threshold Compliance Check",
        titleAr: "التحقق من الامتثال لنسب التعمين",
        actor: "Omanization Guardrail",
        oracleApi: "PER_ORGANIZATION_STRUCTURES",
        policyRefEn: "Ministry of Labour Quota (60% Co / 30% Project)",
        policyRefAr: "نسبة التعمين المعتمدة (60% شركة / 30% مشروع)",
        piiMaskedFields: ["civil_id"],
        aiReasoningEn: "Department Omanization stands at 64.2% (above 60% corporate threshold) and project ratio at 34.0% (above 30% threshold).",
        aiReasoningAr: "نسبة التعمين في الإدارة 64.2% (أعلى من حد 60%) ونسبة المشروع 34.0% (أعلى من حد 30%).",
        requestPayload: { orgId: "NEDC-GRID-OPS", checkThresholds: { company: 60, project: 30 } },
        responsePayload: { status: "COMPLIANT", companyPct: 64.2, projectPct: 34.0 },
      },
      {
        id: 3,
        titleEn: "Stage Applicant in Oracle iRecruitment",
        titleAr: "تسجيل المتقدم في نظام التوظيف",
        actor: "Oracle ISG Adapter",
        oracleApi: "IRC_VACANCY_API.CREATE_APPLICANT",
        policyRefEn: "Zero Core EBS Modification",
        policyRefAr: "تكامل بدون تعديل النواة",
        piiMaskedFields: ["email", "dob"],
        aiReasoningEn: "Created applicant record via REST ISG endpoint without modifying underlying Oracle EBS tables.",
        aiReasoningAr: "تم إنشاء سجل المتقدم عبر واجهة ISG دون أي تعديل على جداول Oracle الأساسية.",
        requestPayload: { personPartyId: "PTY-8841", vacancyId: "IRC-2026-104", stage: "TECHNICAL_SHORTLIST" },
        responsePayload: { status: "200 OK", assignmentId: "ASG-IRC-9012", latencyMs: 138 },
      },
      {
        id: 4,
        titleEn: "Interview Slot Booking & Panel Dispatch",
        titleAr: "حجز موعد المقابلة وإشعار اللجنة",
        actor: "Nama AI Scheduler",
        oracleApi: "IRC_INTERVIEW_API.SCHEDULE",
        policyRefEn: "AME Panel Routing",
        policyRefAr: "توجيه لجنة المقابلات",
        piiMaskedFields: ["mobile"],
        aiReasoningEn: "Reserved panel calendar slot (Muscat HQ · Tuesday 10:00 GST) and dispatched bilingual invite.",
        aiReasoningAr: "تم حجز موعد اللجنة (المقر الرئيسي مسقط · الثلاثاء 10:00 صباحاً) وإرسال الدعوة.",
        requestPayload: { interviewMode: "NAMA_LIVE_AI", slotGst: "2026-12-08T10:00:00+04:00" },
        responsePayload: { status: "BOOKED", inviteId: "INV-2026-441", calendarSync: true },
      },
    ],
  },
  {
    id: 2,
    nameEn: "New Hire Onboarding",
    nameAr: "تهيئة الموظفين الجدد",
    descEn: "Oman Civil ID extraction, Oracle EBS employee creation, Fleet pass & HSE safety kit",
    descAr: "استخلاص البطاقة المدنية وإنشاء سجل الموظف وتصريح المركبة وحقيبة السلامة",
    score: 92,
    volume: "High",
    manualEffort: "90%",
    ebsApiReadiness: "100% ISG Ready",
    oraclePackage: "HR_EMPLOYEE_API.CREATE_EMPLOYEE",
    operationalDelta: { enrolledCourses: 1, hoursSavedToday: 1.8, txProcessed: 1 },
    scenarios: [
      {
        id: "S2-A",
        employeeId: "E10942",
        employeeNameEn: "Rashid Al-Kindi",
        employeeNameAr: "راشد الكندي",
        grade: "G08 · Field Operations Engineer",
        locationEn: "Nizwa 33kV Substation",
        locationAr: "محطة نزوى 33 ك.ف",
        salaryOmr: "OMR 1,380.000",
        promptEn: "Onboard new Field Engineer Rashid Al-Kindi: extract Oman Civil ID, create EBS employee record, provision AD account, and issue Fleet pass + HSE kit.",
        promptAr: "تهيئة المهندس الميداني الجديد راشد الكندي: استخلاص البطاقة المدنية، إنشاء سجل الموظف، تفعيل البريد وتصريح المركبة وحقيبة السلامة.",
        requiresApproval: true,
      },
      {
        id: "S2-B",
        employeeId: "E10955",
        employeeNameEn: "Fatma Al-Zadjali",
        employeeNameAr: "فاطمة الزدجالية",
        grade: "G07 · Asset Data Specialist",
        locationEn: "Muscat HQ · Al Ghubrah",
        locationAr: "المقر الرئيسي · الغبرة",
        salaryOmr: "OMR 1,190.500",
        promptEn: "Complete digital onboarding for Fatma Al-Zadjali including degree verification, Oracle FND_USER creation, and IT laptop provisioning.",
        promptAr: "إتمام التهيئة الرقمية لفاطمة الزدجالية شاملة توثيق الشهادة وحساب Oracle وتجهيز الحاسب المحمول.",
        requiresApproval: false,
      },
    ],
    steps: [
      {
        id: 1,
        titleEn: "Oman Civil ID & Certificate OCR Extraction",
        titleAr: "استخلاص بيانات البطاقة المدنية والشهادات",
        actor: "Nama AI Vision",
        oracleApi: "PER_DOCUMENT_EXTRA_INFO",
        policyRefEn: "Oman Civil ID Verification",
        policyRefAr: "توثيق الهوية المدنية العُمانية",
        piiMaskedFields: ["civil_id_number", "passport_no"],
        aiReasoningEn: "Extracted Civil ID expiry (2029-08-14), degree attestation, and Omani nationality status with 99.2% confidence.",
        aiReasoningAr: "تم استخلاص بيانات البطاقة المدنية وتوثيق الشهادة الجامعية بدقة 99.2%.",
        requestPayload: { documentType: "OMAN_CIVIL_ID", applicantId: "E10942" },
        responsePayload: { status: "VERIFIED", nationality: "Omani", idMasked: "****8421" },
      },
      {
        id: 2,
        titleEn: "Create Oracle EBS Employee & FND User",
        titleAr: "إنشاء سجل الموظف وحساب Oracle EBS",
        actor: "Oracle ISG Adapter",
        oracleApi: "HR_EMPLOYEE_API.CREATE_EMPLOYEE",
        policyRefEn: "EBS HRMS Core Standard API",
        policyRefAr: "واجهة Oracle القياسية",
        piiMaskedFields: ["bank_iban", "national_identifier"],
        aiReasoningEn: "Invoked HR_EMPLOYEE_API.CREATE_EMPLOYEE via OIC REST wrapper; assigned employee number E10942.",
        aiReasoningAr: "تم تنفيذ HR_EMPLOYEE_API.CREATE_EMPLOYEE وتخصيص الرقم الوظيفي E10942.",
        requestPayload: { businessGroupId: 81, personTypeId: "EMP", hireDate: "2026-12-15" },
        responsePayload: { status: "200 OK", employeeNumber: "E10942", assignmentId: 44812 },
      },
      {
        id: 3,
        titleEn: "Identity AD Provisioning & Fleet Vehicle Pass",
        titleAr: "تفعيل الهوية الرقمية وتصريح مركبة الأسطول",
        actor: "IAM & Fleet Bridge",
        oracleApi: "NEDC_FLEET_TRAVEL_API.ISSUE_PASS",
        policyRefEn: "NEDC Fleet & Travel Policy §4.2",
        policyRefAr: "سياسة الأسطول والسفر §4.2",
        piiMaskedFields: ["driving_license"],
        aiReasoningEn: "Provisioned corporate SSO (rashid.kindi@nedc.om) and requested 4x4 Substation Fleet Pool pass for Nizwa.",
        aiReasoningAr: "تم تفعيل الدخول الموحد وطلب تصريح مركبة الدفع الرباعي لمحطة نزوى.",
        requestPayload: { ssoProvision: true, fleetRegion: "NIZWA_33KV", vehicleClass: "FIELD_4X4" },
        responsePayload: { status: "PROVISIONED", fleetPassId: "FLT-NZW-309", adStatus: "ACTIVE" },
      },
      {
        id: 4,
        titleEn: "Dispatch HSE Safety Kit & OLM Briefing",
        titleAr: "صرف حقيبة السلامة HSE والتسجيل في التدريب",
        actor: "HSE & OLM Connector",
        oracleApi: "OTA_DELEGATE_BOOKING_API",
        policyRefEn: "Mandatory High-Voltage HSE §1.4",
        policyRefAr: "السلامة الإلزامية للجهد العالي",
        piiMaskedFields: [],
        aiReasoningEn: "Issued arc-flash PPE kit requisition #HSE-774 and auto-enrolled in High-Voltage Substation Safety.",
        aiReasoningAr: "تم إصدار طلب معدات الوقاية الكهربائية والتسجيل في دورة سلامة المحطات.",
        requestPayload: { kitType: "HV_ARC_FLASH_PPE", courseId: "HSE-HV-101" },
        responsePayload: { status: "DISPATCHED", kitOrder: "HSE-774", olmEnrolled: true },
      },
    ],
  },
  {
    id: 3,
    nameEn: "Employee Administration",
    nameAr: "إدارة شؤون الموظفين",
    descEn: "Bank IBAN/dependent updates, bilingual Salary Certificate & NOC with Oman PDPL masking",
    descAr: "تحديث الآيبان والمعالين وإصدار شهادات الراتب وعدم الممانعة مع حماية البيانات",
    score: 96,
    volume: "High",
    manualEffort: "85%",
    ebsApiReadiness: "AME Workflow Ready",
    oraclePackage: "HR_PERSON_API.UPDATE_PERSON",
    operationalDelta: { hoursSavedToday: 0.9, txProcessed: 1 },
    scenarios: [
      {
        id: "S3-A",
        employeeId: "E10231",
        employeeNameEn: "Eng. Salim Al-Harthy",
        employeeNameAr: "م. سالم الحارثي",
        grade: "G10 · Senior Distribution Engineer",
        locationEn: "Muscat · Al Khuwair",
        locationAr: "مسقط · الخوير",
        salaryOmr: "OMR 1,845.500",
        promptEn: "Issue an official bilingual Salary Certificate addressed to Bank Muscat and update my emergency contact phone number.",
        promptAr: "أصدر شهادة راتب رسمية باللغتين موجهة إلى بنك مسقط وحدّث رقم هاتف الطوارئ الخاص بي.",
        requiresApproval: false,
      },
      {
        id: "S3-B",
        employeeId: "E10514",
        employeeNameEn: "Nasser Al-Shukaili",
        employeeNameAr: "ناصر الشكيلي",
        grade: "G09 · Protection Technician",
        locationEn: "Sohar Industrial Grid",
        locationAr: "شبكة صحار الصناعية",
        salaryOmr: "OMR 1,410.000",
        promptEn: "Update my primary Bank IBAN to Bank Dhofar and add newborn dependent to my employee profile.",
        promptAr: "تحديث رقم الآيبان البنكي إلى بنك ظفار وإضافة مولود جديد إلى ملف الموظف.",
        requiresApproval: true,
      },
    ],
    steps: [
      {
        id: 1,
        titleEn: "Intent & Entity Extraction (EN / AR)",
        titleAr: "فهم الطلب واستخلاص الحقول المطلوبة",
        actor: "Nama AI NLU",
        oracleApi: "PER_PEOPLE_F.LOOKUP",
        policyRefEn: "Self-Scope RBAC Check",
        policyRefAr: "التحقق من صلاحية الموظف",
        piiMaskedFields: ["national_id", "iban"],
        aiReasoningEn: "Detected bilingual Salary Certificate request (recipient: Bank Muscat) + emergency contact update for E10231.",
        aiReasoningAr: "تم تحديد طلب شهادة راتب لبنك مسقط وتحديث جهة اتصال الطوارئ للموظف E10231.",
        requestPayload: { employeeId: "E10231", intent: "SALARY_CERT_AND_CONTACT" },
        responsePayload: { status: "VERIFIED", scope: "SELF_ONLY", activeAssignment: true },
      },
      {
        id: 2,
        titleEn: "Oman PDPL PII Masking & Policy Guardrail",
        titleAr: "إخفاء البيانات الحساسة وفق قانون PDPL",
        actor: "PDPL Privacy Shield",
        oracleApi: "NEDC_PDPL_MASK_ENGINE",
        policyRefEn: "Oman Royal Decree 6/2022 (PDPL)",
        policyRefAr: "المرسوم السلطاني 6/2022 لحماية البيانات",
        piiMaskedFields: ["civil_id", "iban", "home_address"],
        aiReasoningEn: "Masked Civil ID (****3109) and full IBAN prior to AI document synthesis; only authorized gross OMR 1,845.500 included.",
        aiReasoningAr: "تم إخفاء الرقم المدني والآيبان قبل المعالجة الذكية وإدراج الراتب المصرح به فقط.",
        requestPayload: { maskFields: ["civil_id", "iban"], targetDoc: "SALARY_CERT_BILINGUAL" },
        responsePayload: { status: "PDPL_SAFE", maskedCount: 3 },
      },
      {
        id: 3,
        titleEn: "Execute HR_PERSON_API.UPDATE_PERSON",
        titleAr: "تحديث السجل عبر HR_PERSON_API",
        actor: "Oracle ISG Adapter",
        oracleApi: "HR_PERSON_API.UPDATE_PERSON",
        policyRefEn: "EBS SSHR Standard API",
        policyRefAr: "واجهة الخدمة الذاتية القياسية",
        piiMaskedFields: ["emergency_phone"],
        aiReasoningEn: "Updated emergency contact record in Oracle EBS via bi-directional ISG service (142ms).",
        aiReasoningAr: "تم تحديث بيانات الطوارئ في Oracle EBS عبر التكامل الثنائي خلال 142 مللي ثانية.",
        requestPayload: { personId: 10231, action: "UPDATE_CONTACT", effectiveDate: "2026-12-02" },
        responsePayload: { status: "200 OK", objectVersionNumber: 14, latencyMs: 142 },
      },
      {
        id: 4,
        titleEn: "Generate Bilingual QR-Verified Certificate",
        titleAr: "إصدار الشهادة ثنائية اللغة برمز التحقق",
        actor: "Nama AI Doc Engine",
        oracleApi: "NEDC_DOC_ARCHIVE.STORE",
        policyRefEn: "Digital Stamp & QR Audit",
        policyRefAr: "الختم الرقمي ورمز التدقيق",
        piiMaskedFields: [],
        aiReasoningEn: "Generated watermarked Arabic/English Salary Certificate (OMR 1,845.500) with QR verification #CERT-2026-991.",
        aiReasoningAr: "تم إصدار شهادة الراتب الرسمية باللغتين مع رمز التحقق الرقمي #CERT-2026-991.",
        requestPayload: { template: "SALARY_CERT_AR_EN", addressee: "Bank Muscat" },
        responsePayload: { status: "ISSUED", qrCode: "CERT-2026-991", format: "PDF/A" },
      },
    ],
  },
  {
    id: 4,
    nameEn: "Leave & Attendance Management",
    nameAr: "إدارة الإجازات والدوام",
    descEn: "Oman Labour Law eligibility, substation shift conflict check & multi-level AME approval",
    descAr: "أهلية الإجازات وفق قانون العمل العُماني وفحص تعارض مناوبات المحطات وموافقات AME",
    score: 98,
    volume: "High",
    manualEffort: "90%",
    ebsApiReadiness: "100% ISG Ready",
    oraclePackage: "HR_PERSON_ABSENCE_API.CREATE_PERSON_ABSENCE",
    operationalDelta: { approvedLeaves: 1, hoursSavedToday: 1.2, txProcessed: 1 },
    scenarios: [
      {
        id: "S4-A",
        employeeId: "E10231",
        employeeNameEn: "Eng. Salim Al-Harthy",
        employeeNameAr: "م. سالم الحارثي",
        grade: "G10 · Senior Distribution Engineer",
        locationEn: "Muscat Grid Ops",
        locationAr: "عمليات شبكة مسقط",
        salaryOmr: "OMR 1,845.500",
        promptEn: "Apply for 5 days Annual Leave from Dec 14 to Dec 18, check substation crew shift coverage, and route to Line Manager.",
        promptAr: "تقديم طلب إجازة سنوية لمدة 5 أيام من 14 إلى 18 ديسمبر مع فحص تغطية مناوبة المحطة وتحويلها للمدير.",
        requiresApproval: true,
      },
      {
        id: "S4-B",
        employeeId: "E10672",
        employeeNameEn: "Huda Al-Riyami",
        employeeNameAr: "هدى الريامية",
        grade: "G08 · Customer Billing Lead",
        locationEn: "Salalah Regional Office",
        locationAr: "مكتب صلالة الإقليمي",
        salaryOmr: "OMR 1,260.000",
        promptEn: "Request 2 days Emergency Leave due to family medical situation under Oman Labour Law eligibility.",
        promptAr: "طلب إجازة طارئة لمدة يومين لظرف عائلي طارئ وفق ضوابط قانون العمل العُماني.",
        requiresApproval: true,
      },
    ],
    steps: [
      {
        id: 1,
        titleEn: "Oman Labour Law & Accrual Balance Check",
        titleAr: "فحص رصيد الإجازة وقانون العمل العُماني",
        actor: "Nama AI Leave Engine",
        oracleApi: "PER_ACCRUAL_CALC_FUNCTIONS",
        policyRefEn: "Oman Labour Law Art. 61",
        policyRefAr: "قانون العمل العُماني المادة 61",
        piiMaskedFields: ["national_id"],
        aiReasoningEn: "Verified 24.5 days net annual accrual balance available; 5-day request leaves 19.5 days remaining.",
        aiReasoningAr: "الرصيد الصافي المتاح 24.5 يوماً، وبعد خصم 5 أيام يتبقى 19.5 يوماً.",
        requestPayload: { employeeId: "E10231", absenceType: "ANNUAL_LEAVE", days: 5 },
        responsePayload: { status: "ELIGIBLE", netBalance: 24.5, postLeaveBalance: 19.5 },
      },
      {
        id: 2,
        titleEn: "Substation Crew Shift-Coverage Conflict Check",
        titleAr: "فحص تعارض مناوبات فريق المحطة",
        actor: "Grid Shift Guardrail",
        oracleApi: "HXT_TIMECARDS_API.CHECK_COVERAGE",
        policyRefEn: "NEDC Grid Continuity Rule",
        policyRefAr: "قاعدة استمرارية الشبكة",
        piiMaskedFields: [],
        aiReasoningEn: "Checked Muscat 132kV crew roster: 3 certified protection engineers remain on duty (100% shift coverage).",
        aiReasoningAr: "تم فحص جدول مناوبات مسقط 132 ك.ف: يتوفر 3 مهندسين مناوبين دون أي تعارض.",
        requestPayload: { crewId: "MUSCAT-132KV-A", from: "2026-12-14", to: "2026-12-18" },
        responsePayload: { status: "NO_CONFLICT", standbyBackup: "Eng. Majid Al-Kharusi" },
      },
      {
        id: 3,
        titleEn: "Stage Absence via HR_PERSON_ABSENCE_API",
        titleAr: "تسجيل الطلب عبر HR_PERSON_ABSENCE_API",
        actor: "Oracle ISG Adapter",
        oracleApi: "HR_PERSON_ABSENCE_API.CREATE_PERSON_ABSENCE",
        policyRefEn: "Bi-Directional ISG Sync",
        policyRefAr: "مزامنة ثنائية الاتجاه",
        piiMaskedFields: [],
        aiReasoningEn: "Staged pending absence transaction #ABS-7721 in Oracle EBS with zero core table edits.",
        aiReasoningAr: "تم تسجيل معاملة الإجازة المعلقة #ABS-7721 في Oracle EBS.",
        requestPayload: { personId: 10231, dateStart: "2026-12-14", dateEnd: "2026-12-18" },
        responsePayload: { status: "200 OK", absenceAttendanceId: "ABS-7721", latencyMs: 131 },
      },
      {
        id: 4,
        titleEn: "Multi-Level AME Approval Routing",
        titleAr: "التوجيه عبر مسار موافقات AME",
        actor: "Oracle AME",
        oracleApi: "AME_API2.GET_NEXT_APPROVERS",
        policyRefEn: "AME Chain: Line Manager → Dept Head",
        policyRefAr: "سلسلة الموافقات: المدير المباشر ← رئيس القسم",
        piiMaskedFields: [],
        aiReasoningEn: "Routed to Line Manager (Khalid Al-Hinai) for one-click approval; awaiting manager confirmation.",
        aiReasoningAr: "تم تحويل الطلب للمدير المباشر (خالد الهنائي) وبانتظار الاعتماد.",
        requestPayload: { transactionId: "ABS-7721", approverChain: ["Khalid Al-Hinai", "Dept Head"] },
        responsePayload: { status: "AWAITING_APPROVAL", currentApprover: "Khalid Al-Hinai" },
      },
    ],
  },
  {
    id: 5,
    nameEn: "Payroll & Compensation",
    nameAr: "الرواتب والمستحقات",
    descEn: "Field-allowance & overtime check, OMR variance explanation & Financial Systems sync",
    descAr: "تدقيق بدلات المواقع والعمل الإضافي وتفسير فروقات الراتب بالريال العُماني والمزامنة المالية",
    score: 95,
    volume: "High",
    manualEffort: "70%",
    ebsApiReadiness: "FastFormula Ready",
    oraclePackage: "PAY_ELEMENT_ENTRY_API",
    operationalDelta: { hoursSavedToday: 1.5, txProcessed: 1 },
    scenarios: [
      {
        id: "S5-A",
        employeeId: "E10231",
        employeeNameEn: "Eng. Salim Al-Harthy",
        employeeNameAr: "م. سالم الحارثي",
        grade: "G10 · Senior Distribution Engineer",
        locationEn: "Muscat Grid Ops",
        locationAr: "عمليات شبكة مسقط",
        salaryOmr: "OMR 1,845.500",
        promptEn: "Explain my November payslip variance of +OMR 145.500 and verify my 12 hours substation emergency overtime entry.",
        promptAr: "اشرح سبب الزيادة في راتب نوفمبر بمقدار 145.500 ر.ع وتأكد من احتساب 12 ساعة عمل إضافي في المحطة.",
        requiresApproval: false,
      },
      {
        id: "S5-B",
        employeeId: "E10811",
        employeeNameEn: "Bader Al-Maamari",
        employeeNameAr: "بدر المعمري",
        grade: "G08 · Overhead Line Supervisor",
        locationEn: "Ibri Transmission Corridor",
        locationAr: "مسار نقل عبري",
        salaryOmr: "OMR 1,520.250",
        promptEn: "Verify remote desert field-allowance calculation and sync approved overtime element to NEDC Financial Systems.",
        promptAr: "التحقق من احتساب بدل المواقع النائية ومزامنة عنصر العمل الإضافي مع النظام المالي.",
        requiresApproval: true,
      },
    ],
    steps: [
      {
        id: 1,
        titleEn: "Query Oracle Payroll FastFormula & Elements",
        titleAr: "استعلام عناصر الراتب ومعادلات FastFormula",
        actor: "Oracle Payroll Adapter",
        oracleApi: "PAY_ACTION_INFORMATION",
        policyRefEn: "NEDC Compensation Policy §5.2",
        policyRefAr: "سياسة الرواتب والبدلات §5.2",
        piiMaskedFields: ["bank_iban", "civil_id"],
        aiReasoningEn: "Retrieved November run: Basic OMR 1,150.000, Housing OMR 350.000, Field Allowance OMR 200.000, Overtime OMR 145.500.",
        aiReasoningAr: "تم جلب تفاصيل نوفمبر: الأساسي 1,150.000، السكن 350.000، بدل الميدان 200.000، الإضافي 145.500 ر.ع.",
        requestPayload: { employeeId: "E10231", period: "2026-11" },
        responsePayload: { status: "200 OK", netOmr: "1,845.500", varianceOmr: "+145.500" },
      },
      {
        id: 2,
        titleEn: "Automated Overtime & Field Allowance Audit",
        titleAr: "تدقيق ساعات العمل الإضافي وبدل الميدان",
        actor: "Nama AI Payroll Auditor",
        oracleApi: "PAY_ELEMENT_ENTRY_API.GET_ENTRIES",
        policyRefEn: "Oman Labour Law Overtime 1.25x/1.50x",
        policyRefAr: "معامل العمل الإضافي القانوني",
        piiMaskedFields: [],
        aiReasoningEn: "Matched 12 approved emergency callout hours (night rate 1.50x) from Muscat Grid log = OMR 145.500.",
        aiReasoningAr: "تطابقت 12 ساعة طوارئ ليلية (بمعامل 1.50x) مع سجل المحطة بمبلغ 145.500 ر.ع.",
        requestPayload: { overtimeHours: 12, rateMultiplier: 1.5 },
        responsePayload: { status: "RECONCILED", calculatedOmr: "145.500" },
      },
      {
        id: 3,
        titleEn: "Sync Element Entry with Financial Systems",
        titleAr: "مزامنة القيد مع الأنظمة المالية لنماء",
        actor: "NEDC Finance Bridge",
        oracleApi: "PAY_ELEMENT_ENTRY_API.UPDATE_ELEMENT",
        policyRefEn: "GL Cost Center Reconciliation",
        policyRefAr: "مطابقة مراكز التكلفة المالية",
        piiMaskedFields: ["account_no"],
        aiReasoningEn: "Posted verified GL accrual batch #GL-NOV-409 to NEDC Financial Systems with zero discrepancies.",
        aiReasoningAr: "تم ترحيل دفعة القيد المالي #GL-NOV-409 للنظام المالي بدون أي فروقات.",
        requestPayload: { costCenter: "CC-GRID-MCT", amountOmr: "1845.500" },
        responsePayload: { status: "SYNCED", glBatchId: "GL-NOV-409", latencyMs: 148 },
      },
      {
        id: 4,
        titleEn: "Generate Plain-Language OMR Explanation",
        titleAr: "صياغة الشرح الواضح لكشف الراتب",
        actor: "Nama AI Advisor",
        oracleApi: "NEDC_PAYSLIP_EXPLAINER",
        policyRefEn: "PDPL Financial Privacy",
        policyRefAr: "خصوصية البيانات المالية",
        piiMaskedFields: ["iban"],
        aiReasoningEn: "Prepared clear OMR breakdown showing exact +OMR 145.500 emergency callout addition and SPF deduction.",
        aiReasoningAr: "تم إعداد شرح واضح بالريال العُماني يوضح إضافة 145.500 ر.ع واستقطاع صندوق الحماية الاجتماعية.",
        requestPayload: { format: "OMR_3DP", lang: "bilingual" },
        responsePayload: { status: "DELIVERED", currency: "OMR" },
      },
    ],
  },
  {
    id: 6,
    nameEn: "Benefits & Insurance (OAB)",
    nameAr: "المزايا والتأمين الصحي",
    descEn: "Family medical tier enrollment, housing/education allowance & Oman SPF contribution check",
    descAr: "تسجيل التأمين الطبي العائلي وبدل السكن والتعليم والتحقق من صندوق الحماية الاجتماعية",
    score: 88,
    volume: "Medium",
    manualEffort: "75%",
    ebsApiReadiness: "100% ISG Ready",
    oraclePackage: "BEN_ELECTION_INFORMATION",
    operationalDelta: { hoursSavedToday: 0.8, txProcessed: 1 },
    scenarios: [
      {
        id: "S6-A",
        employeeId: "E10402",
        employeeNameEn: "Laila Al-Siyabi",
        employeeNameAr: "ليلى السيابية",
        grade: "G09 · Procurement Specialist",
        locationEn: "Muscat HQ",
        locationAr: "المقر الرئيسي مسقط",
        salaryOmr: "OMR 1,490.000",
        promptEn: "Enroll my spouse and two children into VIP Family Medical Insurance tier and verify my Oman Social Protection Fund (SPF) deduction.",
        promptAr: "تسجيل الزوج والأبناء في باقة التأمين الطبي العائلي والتحقق من استقطاع صندوق الحماية الاجتماعية.",
        requiresApproval: true,
      },
      {
        id: "S6-B",
        employeeId: "E10319",
        employeeNameEn: "Yousuf Al-Amri",
        employeeNameAr: "يوسف العامري",
        grade: "G11 · Regional Grid Manager",
        locationEn: "Sohar Regional Office",
        locationAr: "مكتب صحار الإقليمي",
        salaryOmr: "OMR 2,280.000",
        promptEn: "Submit annual child education allowance reimbursement (OMR 900.000) and check housing benefit cap.",
        promptAr: "تقديم طلب بدل تعليم الأبناء السنوي (900.000 ر.ع) والتحقق من سقف بدل السكن.",
        requiresApproval: true,
      },
    ],
    steps: [
      {
        id: 1,
        titleEn: "Verify Dependent Eligibility in Oracle OAB",
        titleAr: "التحقق من أهلية المعالين في Oracle OAB",
        actor: "Oracle Benefits Engine",
        oracleApi: "BEN_ELIG_PER_ELCTBL_CHC",
        policyRefEn: "NEDC Medical Policy §6.1",
        policyRefAr: "سياسة التأمين الطبي §6.1",
        piiMaskedFields: ["dependent_civil_id"],
        aiReasoningEn: "Confirmed 3 eligible family dependents under Grade G09 policy cap with zero waiting period.",
        aiReasoningAr: "تم تأكيد أهلية 3 معالين ضمن باقة الدرجة G09 بدون فترة انتظار.",
        requestPayload: { employeeId: "E10402", planCode: "NEDC-MED-FAMILY-VIP" },
        responsePayload: { status: "ELIGIBLE", dependentsCount: 3 },
      },
      {
        id: 2,
        titleEn: "Oman Social Protection Fund (SPF) Contribution Audit",
        titleAr: "تدقيق اشتراك صندوق الحماية الاجتماعية",
        actor: "SPF Compliance Check",
        oracleApi: "PAY_SPF_OMAN_CONTRIBUTION",
        policyRefEn: "Oman SPF Law (Royal Decree 52/2023)",
        policyRefAr: "قانون الحماية الاجتماعية العُماني",
        piiMaskedFields: ["civil_id"],
        aiReasoningEn: "Verified employee 7.5% (OMR 111.750) + employer 11.5% (OMR 171.350) SPF contribution accurately computed.",
        aiReasoningAr: "تم التحقق من احتساب حصة الموظف 7.5% وحصة الشركة 11.5% لصندوق الحماية الاجتماعية بدقة.",
        requestPayload: { grossOmr: "1490.000", spfRates: { emp: 0.075, org: 0.115 } },
        responsePayload: { status: "COMPLIANT", empOmr: "111.750", orgOmr: "171.350" },
      },
      {
        id: 3,
        titleEn: "Push Election via BEN_ELECTION_INFORMATION",
        titleAr: "تسجيل الاختيار عبر BEN_ELECTION_INFORMATION",
        actor: "Oracle ISG Adapter",
        oracleApi: "BEN_ELECTION_INFORMATION.PROCESS",
        policyRefEn: "OAB Standard API",
        policyRefAr: "واجهة المزايا القياسية",
        piiMaskedFields: ["policy_member_id"],
        aiReasoningEn: "Committed family medical tier election into Oracle Advanced Benefits via REST ISG.",
        aiReasoningAr: "تم اعتماد تسجيل الباقة الطبية في نظام المزايا المتقدمة عبر ISG.",
        requestPayload: { lifeEvent: "DEPENDENT_ENROLMENT", option: "VIP_FAMILY" },
        responsePayload: { status: "200 OK", enrollmentId: "BEN-88412", latencyMs: 136 },
      },
      {
        id: 4,
        titleEn: "Dispatch Digital Insurance Card & HR Confirmation",
        titleAr: "إصدار بطاقة التأمين الرقمية وإشعار الموارد",
        actor: "Nama AI Benefits Bot",
        oracleApi: "NEDC_INSURANCE_CARRIER_API",
        policyRefEn: "Carrier SLA < 2h",
        policyRefAr: "اتفاقية مزود التأمين",
        piiMaskedFields: [],
        aiReasoningEn: "Generated digital e-cards for all 3 dependents and queued HR Benefits final sign-off.",
        aiReasoningAr: "تم تجهيز بطاقات التأمين الرقمية للمعالين وإرسالها للاعتماد النهائي.",
        requestPayload: { issueDigitalCards: true, dependents: 3 },
        responsePayload: { status: "AWAITING_APPROVAL", cardPreviewId: "MED-OM-5521" },
      },
    ],
  },
  {
    id: 7,
    nameEn: "Learning & Development (OLM)",
    nameAr: "التعلم والتطوير",
    descEn: "Competency gap analysis, NEDC HSE & High-Voltage renewal alert & 1-click OLM booking",
    descAr: "تحليل فجوات الكفاءة وتنبيهات تجديد شهادة السلامة الكهربائية والحجز الفوري",
    score: 90,
    volume: "Medium",
    manualEffort: "60%",
    ebsApiReadiness: "100% ISG Ready",
    oraclePackage: "OTA_DELEGATE_BOOKING_API",
    operationalDelta: { enrolledCourses: 1, hoursSavedToday: 1.0, txProcessed: 1 },
    scenarios: [
      {
        id: "S7-A",
        employeeId: "E10231",
        employeeNameEn: "Eng. Salim Al-Harthy",
        employeeNameAr: "م. سالم الحارثي",
        grade: "G10 · Senior Distribution Engineer",
        locationEn: "Muscat Grid Ops",
        locationAr: "عمليات شبكة مسقط",
        salaryOmr: "OMR 1,845.500",
        promptEn: "My High-Voltage Electrical Safety certification expires in 18 days. Recommend the Arabic/English refresher course and book my seat in Oracle OLM.",
        promptAr: "تنتهي شهادة السلامة الكهربائية للجهد العالي خلال 18 يوماً. رشّح لي الدورة المناسبة واحجز مقعدي في OLM.",
        requiresApproval: false,
      },
      {
        id: "S7-B",
        employeeId: "E10722",
        employeeNameEn: "Zainab Al-Kindi",
        employeeNameAr: "زينب الكندية",
        grade: "G08 · Grid Reliability Analyst",
        locationEn: "Muscat HQ",
        locationAr: "المقر الرئيسي مسقط",
        salaryOmr: "OMR 1,310.000",
        promptEn: "Run AI competency gap analysis on my profile and enroll me in the upcoming Oman PDPL & Cybersecurity workshop.",
        promptAr: "تحليل فجوات الكفاءة لملفي وتسجيلي في ورشة عمل حماية البيانات والأمن السيبراني القادمة.",
        requiresApproval: false,
      },
    ],
    steps: [
      {
        id: 1,
        titleEn: "AI Competency & Expiry Gap Scan",
        titleAr: "فحص فجوات الكفاءة وصلاحية الشهادات",
        actor: "Nama AI Skill Radar",
        oracleApi: "PER_COMPETENCE_ELEMENTS",
        policyRefEn: "NEDC HSE Mandatory Matrix",
        policyRefAr: "مصفوفة السلامة الإلزامية",
        piiMaskedFields: [],
        aiReasoningEn: "Detected High-Voltage Safety cert #HSE-HV-2024 expiring in 18 days; flagged mandatory renewal before Dec 20.",
        aiReasoningAr: "تم رصد قرب انتهاء شهادة السلامة الكهربائية خلال 18 يوماً وتحديد أولوية التجديد.",
        requestPayload: { employeeId: "E10231", checkExpiringDays: 30 },
        responsePayload: { status: "EXPIRING_SOON", cert: "NEDC HSE High-Voltage", daysLeft: 18 },
      },
      {
        id: 2,
        titleEn: "Match Arabic/English OLM Course Offering",
        titleAr: "مطابقة الدورة المتاحة باللغتين في OLM",
        actor: "Oracle OLM Matcher",
        oracleApi: "OTA_OFFERINGS_API.SEARCH",
        policyRefEn: "Bilingual Training Standard",
        policyRefAr: "معيار التدريب ثنائي اللغة",
        piiMaskedFields: [],
        aiReasoningEn: "Found open cohort 'HV Substation Safety Refresher (AR/EN)' at Muscat Training Institute on Dec 10.",
        aiReasoningAr: "تتوفر دفعة 'تحديث سلامة المحطات ذات الجهد العالي' في معهد مسقط بتاريخ 10 ديسمبر.",
        requestPayload: { competency: "HV_SAFETY", language: "AR_EN" },
        responsePayload: { status: "AVAILABLE", classId: "OLM-CLS-904", seatsLeft: 4 },
      },
      {
        id: 3,
        titleEn: "1-Click Booking via OTA_DELEGATE_BOOKING_API",
        titleAr: "الحجز الفوري عبر OTA_DELEGATE_BOOKING_API",
        actor: "Oracle ISG Adapter",
        oracleApi: "OTA_DELEGATE_BOOKING_API.CREATE",
        policyRefEn: "Zero Core EBS Modification",
        policyRefAr: "تكامل بدون تعديل النواة",
        piiMaskedFields: ["national_id"],
        aiReasoningEn: "Confirmed delegate enrollment #DLG-5510 in Oracle Learning Management (129ms).",
        aiReasoningAr: "تم تأكيد التسجيل في نظام التعلم OLM برقم #DLG-5510.",
        requestPayload: { delegatePersonId: 10231, eventId: "OLM-CLS-904" },
        responsePayload: { status: "200 OK", bookingId: "DLG-5510", latencyMs: 129 },
      },
      {
        id: 4,
        titleEn: "Issue QR Attendance Pass & Calendar Sync",
        titleAr: "إصدار بطاقة الحضور QR ومزامنة التقويم",
        actor: "Nama AI LMS Pass",
        oracleApi: "NEDC_QR_TICKET.GENERATE",
        policyRefEn: "Automated Attendance Tracking",
        policyRefAr: "تتبع الحضور الآلي",
        piiMaskedFields: [],
        aiReasoningEn: "Issued scannable QR ticket #QR-OLM-5510 and blocked training hours on shift schedule.",
        aiReasoningAr: "تم إصدار تذكرة الحضور QR وتحديث جدول المناوبات.",
        requestPayload: { bookingId: "DLG-5510", format: "QR_PASS" },
        responsePayload: { status: "ISSUED", qrToken: "QR-OLM-5510" },
      },
    ],
  },
  {
    id: 8,
    nameEn: "Performance Management",
    nameAr: "إدارة الأداء",
    descEn: "KPI goal alignment, AI Sentiment & Burnout Risk indicator & reward insights",
    descAr: "مواءمة مؤشرات الأداء ومؤشر الإرهاق والمشاعر التنبؤي وتوصيات المكافآت",
    score: 82,
    volume: "Medium",
    manualEffort: "80%",
    ebsApiReadiness: "AME Workflow Ready",
    oraclePackage: "HR_APPRAISAL_API",
    operationalDelta: { hoursSavedToday: 1.3, txProcessed: 1 },
    scenarios: [
      {
        id: "S8-A",
        employeeId: "E10231",
        employeeNameEn: "Eng. Salim Al-Harthy",
        employeeNameAr: "م. سالم الحارثي",
        grade: "G10 · Senior Distribution Engineer",
        locationEn: "Muscat Grid Ops",
        locationAr: "عمليات شبكة مسقط",
        salaryOmr: "OMR 1,845.500",
        promptEn: "Align Q4 departmental grid-uptime KPIs with corporate targets, run AI burnout & sentiment scan, and suggest performance reward tier.",
        promptAr: "مواءمة مؤشرات أداء موثوقية الشبكة للربع الرابع، فحص مؤشر الإرهاق، واقتراح فئة المكافأة.",
        requiresApproval: true,
      },
      {
        id: "S8-B",
        employeeId: "E20015",
        employeeNameEn: "Khalid Al-Hinai",
        employeeNameAr: "خالد الهنائي",
        grade: "G12 · Line Manager",
        locationEn: "Distribution Operations",
        locationAr: "عمليات التوزيع",
        salaryOmr: "OMR 2,640.000",
        promptEn: "Review team appraisal calibration across 14 field engineers and flag high-overtime burnout risks.",
        promptAr: "مراجعة معايرة تقييم الأداء لـ 14 مهندساً ميدانياً وتحديد مخاطر الإرهاق الوظيفي.",
        requiresApproval: true,
      },
    ],
    steps: [
      {
        id: 1,
        titleEn: "Corporate & Departmental KPI Goal Alignment",
        titleAr: "مواءمة أهداف الإدارة مع مؤشرات الشركة",
        actor: "Nama AI KPI Engine",
        oracleApi: "PER_OBJECTIVES_API.GET_GOALS",
        policyRefEn: "NEDC Balanced Scorecard",
        policyRefAr: "بطاقة الأداء المتوازن لنماء",
        piiMaskedFields: [],
        aiReasoningEn: "Aligned SAIDI/SAIFI grid reliability target (99.94% achieved vs 99.90% target) with 104% KPI attainment.",
        aiReasoningAr: "تحقيق موثوقية شبكة 99.94% مقابل المستهدف 99.90% بنسبة إنجاز 104%.",
        requestPayload: { employeeId: "E10231", appraisalPeriod: "2026-Q4" },
        responsePayload: { status: "ALIGNED", kpiAttainmentPct: 104 },
      },
      {
        id: 2,
        titleEn: "AI Sentiment & Burnout Risk Indicator",
        titleAr: "مؤشر المشاعر وخطر الإرهاق التنبؤي",
        actor: "Nama AI Wellbeing",
        oracleApi: "NEDC_SENTIMENT_TELEMETRY",
        policyRefEn: "Governed Human-in-the-Loop",
        policyRefAr: "تحليلات محكومة بإشراف بشري",
        piiMaskedFields: ["employee_notes"],
        aiReasoningEn: "Burnout Risk: Moderate (38/100) due to 3 consecutive emergency callouts; recommends 2-day comp-off rotation.",
        aiReasoningAr: "مؤشر الإرهاق: متوسط (38/100) بسبب 3 استدعاءات طارئة متتالية؛ يُوصى بتدوير المناوبة.",
        requestPayload: { overtimeTrend30d: 26, shiftRecoveries: 1 },
        responsePayload: { status: "ANALYZED", burnoutScore: 38, sentiment: "Positive-Strained" },
      },
      {
        id: 3,
        titleEn: "Predictive Trajectory & Reward Insight",
        titleAr: "التنبؤ بمسار الأداء وتوصية المكافأة",
        actor: "Nama AI Advisor",
        oracleApi: "HR_APPRAISAL_API.UPDATE_SCORE",
        policyRefEn: "Reward Governance Matrix",
        policyRefAr: "مصفوفة حوكمة المكافآت",
        piiMaskedFields: [],
        aiReasoningEn: "Projected rating: Exceeds Expectations (4.4 / 5.0); recommended 8% merit bonus insight (OMR 1,104.000) pending calibration.",
        aiReasoningAr: "التقييم المتوقع: يفوق التوقعات (4.4 / 5.0) مع توصية بمكافأة تميز خاضعة لاعتماد الإدارة.",
        requestPayload: { appraisalId: "APR-2026-10231", suggestedRating: 4.4 },
        responsePayload: { status: "200 OK", rewardTier: "TIER_A_EXCEEDS", latencyMs: 144 },
      },
      {
        id: 4,
        titleEn: "Submit to HR & Manager Calibration",
        titleAr: "رفع التوصية لمعايرة المدير والموارد البشرية",
        actor: "Oracle AME",
        oracleApi: "AME_API2.START_APPRAISAL_FLOW",
        policyRefEn: "Human-in-the-Loop Sign-off",
        policyRefAr: "الاعتماد البشري الإلزامي",
        piiMaskedFields: [],
        aiReasoningEn: "Queued appraisal & reward recommendation for Line Manager and HR calibration approval.",
        aiReasoningAr: "تم إدراج توصية التقييم والمكافأة في صندوق موافقات المدير والموارد البشرية.",
        requestPayload: { appraisalId: "APR-2026-10231", requiresCalibration: true },
        responsePayload: { status: "AWAITING_APPROVAL", approver: "Khalid Al-Hinai" },
      },
    ],
  },
  {
    id: 9,
    nameEn: "Career Movement & Promotions",
    nameAr: "الحراك الوظيفي والترقيات",
    descEn: "Internal mobility matching, salary-band validation & lean workforce optimization score",
    descAr: "مطابقة الشواغر الداخلية والتحقق من سلم الدرجات ومؤشر كفاءة القوى العاملة",
    score: 79,
    volume: "Low",
    manualEffort: "85%",
    ebsApiReadiness: "100% ISG Ready",
    oraclePackage: "HR_ASSIGNMENT_API.UPDATE_EMP_ASG",
    operationalDelta: { hoursSavedToday: 1.1, txProcessed: 1 },
    scenarios: [
      {
        id: "S9-A",
        employeeId: "E10231",
        employeeNameEn: "Eng. Salim Al-Harthy",
        employeeNameAr: "م. سالم الحارثي",
        grade: "G10 → G11 Promotion",
        locationEn: "Muscat Grid Ops",
        locationAr: "عمليات شبكة مسقط",
        salaryOmr: "OMR 1,845.500 → OMR 2,120.000",
        promptEn: "Validate Grade G10 to G11 promotion salary band, calculate lean workforce optimization impact, and prepare assignment update.",
        promptAr: "التحقق من سلم الرواتب للترقية من الدرجة G10 إلى G11 وحساب أثر كفاءة القوى العاملة وتجهيز التعيين.",
        requiresApproval: true,
      },
      {
        id: "S9-B",
        employeeId: "E10588",
        employeeNameEn: "Said Al-Maskari",
        employeeNameAr: "سعيد المسكري",
        grade: "G09 · Lateral Transfer",
        locationEn: "Sur → Muscat Dispatch",
        locationAr: "صور ← مركز تحكم مسقط",
        salaryOmr: "OMR 1,590.000",
        promptEn: "Match Said Al-Maskari for internal lateral transfer to Muscat Central Dispatch and check succession readiness.",
        promptAr: "مطابقة سعيد المسكري للنقل الداخلي إلى مركز تحكم مسقط والتحقق من جاهزية الإحلال.",
        requiresApproval: true,
      },
    ],
    steps: [
      {
        id: 1,
        titleEn: "Internal Mobility & Succession Fit Scan",
        titleAr: "مطابقة الكفاءات وخطط الإحلال الداخلي",
        actor: "Nama AI Mobility",
        oracleApi: "PER_SUCCESSION_PLANS",
        policyRefEn: "NEDC Succession Policy §9.1",
        policyRefAr: "سياسة الإحلال الوظيفي §9.1",
        piiMaskedFields: [],
        aiReasoningEn: "Succession readiness 93% for Lead Protection Engineer (G11); 4-year tenure and zero disciplinary flags.",
        aiReasoningAr: "جاهزية الإحلال 93% لوظيفة مهندس حماية أول (G11) بسجل وظيفي متميز.",
        requestPayload: { employeeId: "E10231", targetGrade: "G11" },
        responsePayload: { status: "MATCHED", readinessPct: 93 },
      },
      {
        id: 2,
        titleEn: "Grade Salary-Band & Lean Workforce Validation",
        titleAr: "التحقق من النطاق المالي وكفاءة القوى العاملة",
        actor: "Compensation Guardrail",
        oracleApi: "PAY_GRADE_RULES_F",
        policyRefEn: "NEDC Lean Workforce Index",
        policyRefAr: "مؤشر الكفاءة التشغيلية",
        piiMaskedFields: ["civil_id"],
        aiReasoningEn: "Proposed OMR 2,120.000 falls within G11 mid-band (OMR 1,950.000–2,350.000); Lean Workforce Optimization Score: 91/100.",
        aiReasoningAr: "الراتب المقترح 2,120.000 ر.ع ضمن نطاق الدرجة G11، ومؤشر كفاءة القوى العاملة 91/100.",
        requestPayload: { proposedOmr: "2120.000", grade: "G11" },
        responsePayload: { status: "WITHIN_BAND", leanOptimizationScore: 91 },
      },
      {
        id: 3,
        titleEn: "Stage Assignment via HR_ASSIGNMENT_API",
        titleAr: "تجهيز التعيين عبر HR_ASSIGNMENT_API",
        actor: "Oracle ISG Adapter",
        oracleApi: "HR_ASSIGNMENT_API.UPDATE_EMP_ASG",
        policyRefEn: "Zero Core EBS Modification",
        policyRefAr: "تكامل بدون تعديل النواة",
        piiMaskedFields: [],
        aiReasoningEn: "Prepared datetracked assignment change (effective 2027-01-01) in Oracle EBS pending executive sign-off.",
        aiReasoningAr: "تم تجهيز تحديث التعيين الوظيفي بتاريخ سريان 2027-01-01 بانتظار الاعتماد.",
        requestPayload: { assignmentId: 20411, newGrade: "G11", effectiveDate: "2027-01-01" },
        responsePayload: { status: "200 OK", stagedChangeId: "ASG-PROM-302", latencyMs: 139 },
      },
      {
        id: 4,
        titleEn: "Route to HR & Executive Compensation Committee",
        titleAr: "تحويل الطلب للجنة الموارد البشرية",
        actor: "Oracle AME",
        oracleApi: "AME_API2.START_PROMOTION_FLOW",
        policyRefEn: "AME Grade Change Matrix",
        policyRefAr: "مصفوفة اعتماد الترقيات",
        piiMaskedFields: [],
        aiReasoningEn: "Routed promotion package to Department Head and HR Operations for final approval.",
        aiReasoningAr: "تم إرسال ملف الترقية لرئيس القسم والموارد البشرية للاعتماد النهائي.",
        requestPayload: { changeId: "ASG-PROM-302" },
        responsePayload: { status: "AWAITING_APPROVAL", approver: "HR Operations" },
      },
    ],
  },
  {
    id: 10,
    nameEn: "Separation, Clearance & Retirement",
    nameAr: "إنهاء الخدمة وإخلاء الطرف والتقاعد",
    descEn: "Multi-department clearance (IT, Finance, Fleet, HSE), Oman EOSB gratuity & PDPL retention",
    descAr: "إخلاء الطرف متعدد الإدارات ومكافأة نهاية الخدمة العُمانية وجدول الاحتفاظ بالبيانات",
    score: 87,
    volume: "Low",
    manualEffort: "90%",
    ebsApiReadiness: "100% ISG Ready",
    oraclePackage: "HR_EX_EMPLOYEE_API.ACTUAL_TERMINATION_EMP",
    operationalDelta: { processedClearances: 1, hoursSavedToday: 2.0, txProcessed: 1 },
    scenarios: [
      {
        id: "S10-A",
        employeeId: "E10084",
        employeeNameEn: "Sulaiman Al-Jabri",
        employeeNameAr: "سليمان الجابري",
        grade: "G11 · Senior Substation Inspector",
        locationEn: "Muscat HQ",
        locationAr: "المقر الرئيسي مسقط",
        salaryOmr: "OMR 2,180.000",
        promptEn: "Initiate retirement clearance for Sulaiman Al-Jabri (14 years service): track IT/Finance/Fleet/HSE clearance, compute Oman EOSB gratuity in OMR, and schedule PDPL retention.",
        promptAr: "بدء إخلاء طرف التقاعد لسليمان الجابري (14 سنة خدمة): متابعة تقنية المعلومات والمالية والأسطول والسلامة وحساب مكافأة نهاية الخدمة.",
        requiresApproval: true,
      },
      {
        id: "S10-B",
        employeeId: "E10790",
        employeeNameEn: "Hamad Al-Badi",
        employeeNameAr: "حمد البادي",
        grade: "G08 · Meter Operations Specialist",
        locationEn: "Sohar Office",
        locationAr: "مكتب صحار",
        salaryOmr: "OMR 1,320.000",
        promptEn: "Process voluntary resignation clearance, verify zero Fleet vehicle fines, and compute pro-rata leave encashment + EOSB.",
        promptAr: "إتمام إخلاء طرف الاستقالة والتحقق من خلو ذمة مركبة الأسطول واحتساب رصيد الإجازات ومكافأة نهاية الخدمة.",
        requiresApproval: true,
      },
    ],
    steps: [
      {
        id: 1,
        titleEn: "Multi-Department Clearance Tracker (IT, Finance, Fleet, HSE)",
        titleAr: "متابعة إخلاء الطرف (تقنية المعلومات، المالية، الأسطول، السلامة)",
        actor: "Nama AI Clearance Hub",
        oracleApi: "NEDC_CLEARANCE_API.CHECK_ALL",
        policyRefEn: "NEDC Exit Policy §10.1",
        policyRefAr: "سياسة إخلاء الطرف §10.1",
        piiMaskedFields: ["bank_iban"],
        aiReasoningEn: "IT Laptop returned, Finance zero loan balance, Fleet 4x4 pass cleared, HSE PPE locker verified (4/4 cleared).",
        aiReasoningAr: "تم استلام الجهاز من تقنية المعلومات، تصفير المالية، إخلاء مركبة الأسطول، ومعدات السلامة (4/4 مكتمل).",
        requestPayload: { employeeId: "E10084", departments: ["IT", "FINANCE", "FLEET", "HSE"] },
        responsePayload: { status: "4/4 CLEARED", pendingItems: 0 },
      },
      {
        id: 2,
        titleEn: "Oman Labour Law End-of-Service Gratuity (EOSB)",
        titleAr: "احتساب مكافأة نهاية الخدمة وفق قانون العمل العُماني",
        actor: "EOSB FastFormula",
        oracleApi: "PAY_OMAN_EOSB_CALC",
        policyRefEn: "Oman Labour Law Art. 39 / SPF Rules",
        policyRefAr: "قانون العمل العُماني المادة 39",
        piiMaskedFields: ["civil_id", "iban"],
        aiReasoningEn: "14 years service on basic OMR 1,380.000 + 18.5 unused leave days encashment = Total Settlement OMR 19,842.500.",
        aiReasoningAr: "خدمة 14 سنة مع رصيد 18.5 يوم إجازة = إجمالي المستحقات 19,842.500 ر.ع.",
        requestPayload: { serviceYears: 14, basicOmr: "1380.000", unusedLeaveDays: 18.5 },
        responsePayload: { status: "COMPUTED", totalSettlementOmr: "19,842.500" },
      },
      {
        id: 3,
        titleEn: "Execute HR_EX_EMPLOYEE_API.ACTUAL_TERMINATION_EMP",
        titleAr: "توثيق إنهاء الخدمة عبر HR_EX_EMPLOYEE_API",
        actor: "Oracle ISG Adapter",
        oracleApi: "HR_EX_EMPLOYEE_API.ACTUAL_TERMINATION_EMP",
        policyRefEn: "Zero Core EBS Modification",
        policyRefAr: "تكامل بدون تعديل النواة",
        piiMaskedFields: ["national_id"],
        aiReasoningEn: "Staged final separation date (2026-12-31) via Oracle ISG REST endpoint awaiting HR Specialist confirmation.",
        aiReasoningAr: "تم تجهيز تاريخ نهاية الخدمة 2026-12-31 عبر واجهة ISG بانتظار الاعتماد النهائي.",
        requestPayload: { periodOfServiceId: 8821, actualTerminationDate: "2026-12-31" },
        responsePayload: { status: "200 OK", settlementRef: "EOSB-2026-104", latencyMs: 146 },
      },
      {
        id: 4,
        titleEn: "Oman PDPL Data Retention & Secure Deletion Schedule",
        titleAr: "جدولة الاحتفاظ بالبيانات والحذف الآمن وفق PDPL",
        actor: "PDPL Governance Vault",
        oracleApi: "NEDC_PDPL_RETENTION.SCHEDULE",
        policyRefEn: "Oman PDPL Retention Standard (7 Years Statutory)",
        policyRefAr: "معيار الاحتفاظ القانوني بالبيانات (7 سنوات)",
        piiMaskedFields: ["civil_id", "medical_records"],
        aiReasoningEn: "Archived statutory payroll/EOSB records for 7 years; scheduled biometric & non-statutory PII purge in 90 days.",
        aiReasoningAr: "أرشفة السجلات المالية لمدة 7 سنوات وجدولة حذف البيانات غير الإلزامية خلال 90 يوماً.",
        requestPayload: { employeeId: "E10084", statutoryYears: 7, purgeNonStatutoryDays: 90 },
        responsePayload: { status: "SCHEDULED", purgeDate: "2027-03-31" },
      },
    ],
  },
];

export interface LifecycleExecutionResult {
  engine: string;
  region: string;
  compliance: string;
  summary: { en: string; ar: string };
  steps: {
    id: number;
    title: string;
    titleAr: string;
    actor: string;
    status: "COMPLETED" | "AWAITING_APPROVAL" | "APPROVED" | "ESCALATED";
    durationMs: number;
    aiReasoning: string;
    aiReasoningAr: string;
    policyRef: string;
    policyRefAr: string;
    oracleApi: string;
    requestPayload: Record<string, unknown>;
    responsePayload: Record<string, unknown>;
    piiMaskedFields: string[];
  }[];
  requiresApproval: boolean;
  approvalChain: string[];
  escalationReason?: { en: string; ar: string };
  auditEntry: {
    txId: string;
    timestamp: string;
    actorRole: string;
    rbacScope: string;
    pdplStatus: string;
    oracleSyncStatus: string;
    coreDbMods: number;
    maskedFields: string[];
  };
  operationalDelta: {
    enrolledCourses?: number;
    approvedLeaves?: number;
    processedClearances?: number;
    hoursSavedToday: number;
    txProcessed: number;
  };
}

export function buildDeterministicLifecycleResult(params: {
  stageId: number;
  employeeId?: string;
  scenarioText?: string;
  language?: "en" | "ar";
  action?: "run" | "approve" | "escalate";
}): LifecycleExecutionResult {
  const stage = LIFECYCLE_STAGES.find((s) => s.id === params.stageId) || LIFECYCLE_STAGES[0];
  const scenario =
    stage.scenarios.find((sc) => sc.employeeId === params.employeeId) || stage.scenarios[0];
  const action = params.action || "run";
  const reqApproval = action === "run" ? scenario.requiresApproval : false;
  const finalStepStatus: "COMPLETED" | "AWAITING_APPROVAL" | "APPROVED" | "ESCALATED" =
    action === "approve"
      ? "APPROVED"
      : action === "escalate"
      ? "ESCALATED"
      : reqApproval
      ? "AWAITING_APPROVAL"
      : "COMPLETED";

  const maskedAll = Array.from(new Set(stage.steps.flatMap((s) => s.piiMaskedFields)));
  const txId = `NAMA-${stage.id}-${Date.now().toString(36).toUpperCase()}`;

  const summaryEn =
    action === "approve"
      ? `Approved by Line Manager for ${scenario.employeeNameEn} (${scenario.employeeId}). ${stage.oraclePackage} committed in Muscat DC-01 with zero core EBS modifications.`
      : action === "escalate"
      ? `Escalated to HR Operations Specialist for ${scenario.employeeNameEn} (${scenario.employeeId}) with full PDPL-masked context and AME audit trail.`
      : `Nama AI executed ${stage.nameEn} for ${scenario.employeeNameEn} (${scenario.employeeId} · ${scenario.locationEn}). ${
          reqApproval
            ? "All automated checks passed; awaiting Human-in-the-Loop AME approval."
            : "Completed end-to-end bi-directional Oracle ISG sync."
        }`;

  const summaryAr =
    action === "approve"
      ? `تم الاعتماد من المدير المباشر للموظف ${scenario.employeeNameAr} (${scenario.employeeId}) وتنفيذ ${stage.oraclePackage} دون أي تعديل على قاعدة البيانات.`
      : action === "escalate"
      ? `تم تصعيد المعاملة إلى أخصائي الموارد البشرية للموظف ${scenario.employeeNameAr} (${scenario.employeeId}) مع إرفاق سجل التدقيق الكامل.`
      : `نفّذ نظام نماء الذكي مرحلة ${stage.nameAr} للموظف ${scenario.employeeNameAr} (${scenario.employeeId} · ${scenario.locationAr}). ${
          reqApproval
            ? "اكتملت كافة الفحوصات الآلية وبانتظار الاعتماد البشري عبر AME."
            : "اكتملت المزامنة ثنائية الاتجاه مع Oracle ISG بنجاح."
        }`;

  return {
    engine: "Nama AI Sovereign Core v2.4",
    region: "Muscat DC-01 (Oman In-Country)",
    compliance: "Oman PDPL Verified",
    summary: { en: summaryEn, ar: summaryAr },
    steps: stage.steps.map((st, idx) => ({
      id: st.id,
      title: st.titleEn,
      titleAr: st.titleAr,
      actor: st.actor,
      status: idx === stage.steps.length - 1 ? finalStepStatus : "COMPLETED",
      durationMs: 118 + idx * 14,
      aiReasoning: st.aiReasoningEn,
      aiReasoningAr: st.aiReasoningAr,
      policyRef: st.policyRefEn,
      policyRefAr: st.policyRefAr,
      oracleApi: st.oracleApi,
      requestPayload: st.requestPayload,
      responsePayload: st.responsePayload,
      piiMaskedFields: st.piiMaskedFields,
    })),
    requiresApproval: reqApproval,
    approvalChain: ["Line Manager", "Department Head", "HR Operations"],
    escalationReason: reqApproval
      ? {
          en: "Policy governance requires Human-in-the-Loop sign-off before committing final Oracle EBS transaction.",
          ar: "تتطلب حوكمة السياسات اعتماداً بشرياً قبل الترحيل النهائي للمعاملة في Oracle EBS.",
        }
      : undefined,
    auditEntry: {
      txId,
      timestamp: new Date().toISOString(),
      actorRole: action === "approve" ? "Line Manager (AME)" : action === "escalate" ? "HR Specialist" : "Nama AI",
      rbacScope: `Oman · ${scenario.locationEn}`,
      pdplStatus: "PDPL Masked · Zero PII Leak",
      oracleSyncStatus: "200 OK · Bi-Directional ISG",
      coreDbMods: 0,
      maskedFields: maskedAll,
    },
    operationalDelta: stage.operationalDelta,
  };
}
