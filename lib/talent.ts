// Serverless Talent Acquisition, ATS Scoring & Gemini Live Interview Intelligence Data Layer
export type JobStatus = "Published" | "Draft" | "Closed";
export type ApplicationStage =
  | "Applied"
  | "Reviewing"
  | "Shortlisted"
  | "Interview"
  | "Offer"
  | "Hired"
  | "Rejected";

export const APPLICATION_STAGES: ApplicationStage[] = [
  "Applied",
  "Reviewing",
  "Shortlisted",
  "Interview",
  "Offer",
  "Hired",
  "Rejected",
];

export interface JobPosting {
  id: string;
  slug: string;
  title: string;
  titleAr: string;
  department: string;
  location: string;
  employmentType: "Full time" | "Part time" | "Contract" | "Internship";
  experienceMin: number;
  domain: string;
  requiredSkills: string[];
  preferredSkills: string[];
  description: string;
  requirements: string;
  status: JobStatus;
  createdAt: string;
}

import type { AtsComponent } from "./ats";

export interface CandidateApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  fullName: string;
  email: string;
  phone: string;
  location: string;
  experienceYears: number;
  skills: string[];
  domains?: string[];
  resumeFilename?: string;
  resumeText?: string;
  summary: string;
  stage: ApplicationStage;
  atsScore: number;
  atsComponents?: AtsComponent[];
  matchedSkills: string[];
  missingSkills: string[];
  interviewToken: string;
  appliedAt: string;
  source: string;
}

export type RecommendationKey =
  | "advance_to_human_review"
  | "review_further"
  | "insufficient_evidence";

export interface InterviewTurn {
  qIndex: number;
  category: "experience" | "technical" | "role" | "problem_solving";
  question: string;
  answer: string;
  score: number;
  feedback: string;
}

export interface InterviewRecord {
  id: string;
  token: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  jobId: string;
  jobTitle: string;
  status: "Completed" | "Scheduled" | "In Progress";
  provider: "NAMA Live AI";
  overallScore: number;
  recommendation: RecommendationKey;
  criteria: {
    experience_evidence: number;
    technical_depth: number;
    job_requirements_alignment: number;
    problem_solving: number;
  };
  summary: string;
  strengths?: string[];
  improvements?: string[];
  transcript: InterviewTurn[];
  completedAt: string;
  decision?: "Shortlisted" | "Rejected";
}

export const SUGGESTED_SKILLS = [
  "SCADA",
  "DMS",
  "132/33kV Substations",
  "High-Voltage Protection",
  "Oracle EBS HRMS",
  "Oracle Integration Cloud (OIC)",
  "Oracle ISG / REST",
  "FastFormula",
  "SQL / PL-SQL",
  "Python",
  "TypeScript",
  "Next.js",
  "NAMA AI / LLM",
  "Oman PDPL Compliance",
  "Grid Operations",
  "Power Systems Analysis",
  "HSE / Electrical Safety",
  "Project Management",
  "Arabic / English Bilingual",
];

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}

export function computeAtsScore(
  job: Pick<JobPosting, "requiredSkills" | "preferredSkills" | "experienceMin">,
  candidate: { skills: string[]; experienceYears: number }
) {
  const norm = (s: string) => s.trim().toLowerCase();
  const candSet = new Set(candidate.skills.map(norm));

  const matchedRequired = job.requiredSkills.filter((sk) =>
    Array.from(candSet).some((cs) => cs.includes(norm(sk)) || norm(sk).includes(cs))
  );
  const missingSkills = job.requiredSkills.filter((sk) => !matchedRequired.includes(sk));
  const matchedPreferred = job.preferredSkills.filter((sk) =>
    Array.from(candSet).some((cs) => cs.includes(norm(sk)) || norm(sk).includes(cs))
  );

  const reqRatio = job.requiredSkills.length ? matchedRequired.length / job.requiredSkills.length : 1;
  const prefRatio = job.preferredSkills.length ? matchedPreferred.length / job.preferredSkills.length : 1;
  const expRatio =
    job.experienceMin > 0
      ? Math.min(1, candidate.experienceYears / job.experienceMin)
      : 1;

  const atsScore = Math.round(reqRatio * 60 + prefRatio * 20 + expRatio * 20);
  return {
    atsScore: Math.max(15, Math.min(99, atsScore)),
    matchedSkills: [...matchedRequired, ...matchedPreferred],
    missingSkills,
  };
}

export const INITIAL_JOBS: JobPosting[] = [
  {
    id: "JOB-NEDC-101",
    slug: "senior-substation-protection-engineer-muscat",
    title: "Senior Substation Protection Engineer",
    titleAr: "مهندس أول حماية محطات التوزيع",
    department: "Grid Engineering & Protection",
    location: "Muscat Grid HQ · Full-time",
    employmentType: "Full time",
    experienceMin: 5,
    domain: "Power Systems & Grid",
    requiredSkills: ["132/33kV Substations", "High-Voltage Protection", "SCADA", "HSE / Electrical Safety"],
    preferredSkills: ["Power Systems Analysis", "DMS", "Arabic / English Bilingual"],
    description:
      "Lead relay protection schemes, fault analysis, and commissioning for 132/33kV primary substations across the Muscat distribution network.",
    requirements:
      "B.Sc. in Electrical Engineering, 5+ years utility protection experience, valid HV switching authorization.",
    status: "Published",
    createdAt: "2026-11-12",
  },
  {
    id: "JOB-NEDC-102",
    slug: "oracle-ebs-oic-integration-specialist",
    title: "Oracle EBS & OIC Integration Specialist",
    titleAr: "أخصائي تكامل Oracle EBS و OIC",
    department: "Enterprise Digital & HRIS",
    location: "Muscat Head Office · Hybrid",
    employmentType: "Full time",
    experienceMin: 4,
    domain: "Enterprise IT & HRMS",
    requiredSkills: ["Oracle EBS HRMS", "Oracle Integration Cloud (OIC)", "Oracle ISG / REST", "SQL / PL-SQL"],
    preferredSkills: ["FastFormula", "Oman PDPL Compliance", "TypeScript"],
    description:
      "Design and maintain zero-core-modification REST/SOAP integrations between Oracle EBS R12.2 HRMS, OIC, and NEDC's AI self-service overlay.",
    requirements:
      "4+ years with Oracle EBS R12.2 HRMS APIs, ISG, AME workflows, and OIC adapters.",
    status: "Published",
    createdAt: "2026-11-18",
  },
  {
    id: "JOB-NEDC-103",
    slug: "scada-dms-automation-engineer-sohar",
    title: "SCADA & DMS Automation Engineer",
    titleAr: "مهندس أتمتة أنظمة التحكم SCADA و DMS",
    department: "Grid Operations — North Al Batinah",
    location: "Sohar Control Centre · On-site",
    employmentType: "Full time",
    experienceMin: 3,
    domain: "Grid Automation",
    requiredSkills: ["SCADA", "DMS", "Grid Operations", "HSE / Electrical Safety"],
    preferredSkills: ["Python", "132/33kV Substations", "Project Management"],
    description:
      "Configure RTUs, automated feeder reconfiguration, and real-time telemetry dashboards for Sohar industrial and residential distribution networks.",
    requirements:
      "3+ years SCADA/DMS engineering in electricity distribution utilities.",
    status: "Published",
    createdAt: "2026-11-24",
  },
  {
    id: "JOB-NEDC-104",
    slug: "ai-talent-hr-operations-analyst",
    title: "AI & HR Operations Specialist",
    titleAr: "أخصائي عمليات الموارد البشرية والذكاء الاصطناعي",
    department: "Human Capital Directorate",
    location: "Muscat Head Office",
    employmentType: "Full time",
    experienceMin: 2,
    domain: "HR Technology",
    requiredSkills: ["Oracle EBS HRMS", "Arabic / English Bilingual", "Oman PDPL Compliance"],
    preferredSkills: ["Gemini AI / LLM", "Project Management"],
    description:
      "Manage bilingual AI HR knowledge governance, employee onboarding workflows, and continuous intent quality across NEDC.",
    requirements:
      "2+ years HR operations with strong Arabic/English communication and Oracle HRMS familiarity.",
    status: "Draft",
    createdAt: "2026-11-28",
  },
];

export const INITIAL_APPLICATIONS: CandidateApplication[] = [
  {
    id: "APP-9001",
    jobId: "JOB-NEDC-101",
    jobTitle: "Senior Substation Protection Engineer",
    fullName: "Eng. Tariq Al-Riyami",
    email: "tariq.riyami@example.om",
    phone: "+968 9244 8810",
    location: "Muscat, Oman",
    experienceYears: 7,
    skills: ["132/33kV Substations", "High-Voltage Protection", "SCADA", "Power Systems Analysis", "HSE / Electrical Safety", "Arabic / English Bilingual"],
    summary: "7 years leading IEC 61850 relay coordination, distance protection, and 132kV substation commissioning across Oman.",
    stage: "Interview",
    atsScore: 96,
    matchedSkills: ["132/33kV Substations", "High-Voltage Protection", "SCADA", "HSE / Electrical Safety", "Power Systems Analysis", "Arabic / English Bilingual"],
    missingSkills: [],
    interviewToken: "int-tariq-101",
    appliedAt: "2026-11-20",
    source: "NEDC Careers Portal",
  },
  {
    id: "APP-9002",
    jobId: "JOB-NEDC-102",
    jobTitle: "Oracle EBS & OIC Integration Specialist",
    fullName: "Maha Al-Lawati",
    email: "maha.lawati@example.om",
    phone: "+968 9512 3309",
    location: "Muscat, Oman",
    experienceYears: 5,
    skills: ["Oracle EBS HRMS", "Oracle Integration Cloud (OIC)", "Oracle ISG / REST", "SQL / PL-SQL", "FastFormula", "Oman PDPL Compliance"],
    summary: "Oracle EBS R12.2 HRMS & OIC developer specializing in SSHR, AME approval rules, and ISG REST services.",
    stage: "Shortlisted",
    atsScore: 94,
    matchedSkills: ["Oracle EBS HRMS", "Oracle Integration Cloud (OIC)", "Oracle ISG / REST", "SQL / PL-SQL", "FastFormula", "Oman PDPL Compliance"],
    missingSkills: [],
    interviewToken: "int-maha-102",
    appliedAt: "2026-11-22",
    source: "LinkedIn Share",
  },
  {
    id: "APP-9003",
    jobId: "JOB-NEDC-103",
    jobTitle: "SCADA & DMS Automation Engineer",
    fullName: "Yousuf Al-Maskari",
    email: "yousuf.maskari@example.om",
    phone: "+968 9821 7742",
    location: "Sohar, Oman",
    experienceYears: 4,
    skills: ["SCADA", "DMS", "Grid Operations", "Python"],
    summary: "4 years in distribution SCADA RTU integration and automated fault isolation in North Al Batinah.",
    stage: "Reviewing",
    atsScore: 81,
    matchedSkills: ["SCADA", "DMS", "Grid Operations", "Python"],
    missingSkills: ["HSE / Electrical Safety"],
    interviewToken: "int-yousuf-103",
    appliedAt: "2026-11-26",
    source: "NEDC Careers Portal",
  },
  {
    id: "APP-9004",
    jobId: "JOB-NEDC-101",
    jobTitle: "Senior Substation Protection Engineer",
    fullName: "Nasser Al-Zadjali",
    email: "nasser.zadjali@example.om",
    phone: "+968 9310 5541",
    location: "Nizwa, Oman",
    experienceYears: 3,
    skills: ["132/33kV Substations", "HSE / Electrical Safety", "Arabic / English Bilingual"],
    summary: "Field maintenance engineer transitioning into primary substation protection engineering.",
    stage: "Applied",
    atsScore: 54,
    matchedSkills: ["132/33kV Substations", "HSE / Electrical Safety", "Arabic / English Bilingual"],
    missingSkills: ["High-Voltage Protection", "SCADA"],
    interviewToken: "int-nasser-104",
    appliedAt: "2026-11-29",
    source: "NEDC Careers Portal",
  },
];

export const INITIAL_INTERVIEWS: InterviewRecord[] = [
  {
    id: "INT-2026-01",
    token: "int-tariq-101",
    candidateId: "APP-9001",
    candidateName: "Eng. Tariq Al-Riyami",
    candidateEmail: "tariq.riyami@example.om",
    jobId: "JOB-NEDC-101",
    jobTitle: "Senior Substation Protection Engineer",
    status: "Completed",
    provider: "NAMA Live AI",
    overallScore: 91,
    recommendation: "advance_to_human_review",
    criteria: {
      experience_evidence: 94,
      technical_depth: 92,
      job_requirements_alignment: 90,
      problem_solving: 88,
    },
    summary:
      "Demonstrated deep hands-on mastery of 132/33kV differential & distance protection schemes, IEC 61850 GOOSE messaging, and Omani grid HSE isolation protocols.",
    completedAt: "2026-11-27 10:42",
    transcript: [
      {
        qIndex: 1,
        category: "experience",
        question: "Walk us through a complex 132/33kV substation protection commissioning project you led recently.",
        answer: "I led the Al Khuwair 132/33kV primary substation protection upgrade, coordinating 87T transformer differential and 21 distance relays with zero unplanned feeder trips.",
        score: 94,
        feedback: "Specific project ownership, zero-trip safety outcome, clear relay standards cited.",
      },
      {
        qIndex: 2,
        category: "technical",
        question: "How do you prevent sympathetic tripping during parallel transformer energization on a distribution bus?",
        answer: "We enable second-harmonic inrush restraint (typically 15–20% threshold) on the 87T relay and verify CT saturation curves and polarity prior to energization.",
        score: 92,
        feedback: "Accurate protection engineering explanation with exact harmonic restraint parameters.",
      },
      {
        qIndex: 3,
        category: "problem_solving",
        question: "A 33kV feeder experiences intermittent earth-fault trips during peak summer load. How do you isolate the root cause?",
        answer: "First pull COMTRADE disturbance records from the numeric relay, correlate zero-sequence current spikes with SCADA load curves, and inspect cable terminations for thermal/moisture tracking.",
        score: 88,
        feedback: "Structured diagnostic workflow combining COMTRADE analysis and field inspection.",
      },
    ],
  },
  {
    id: "INT-2026-02",
    token: "int-maha-102",
    candidateId: "APP-9002",
    candidateName: "Maha Al-Lawati",
    candidateEmail: "maha.lawati@example.om",
    jobId: "JOB-NEDC-102",
    jobTitle: "Oracle EBS & OIC Integration Specialist",
    status: "Completed",
    provider: "NAMA Live AI",
    overallScore: 87,
    recommendation: "advance_to_human_review",
    criteria: {
      experience_evidence: 89,
      technical_depth: 88,
      job_requirements_alignment: 91,
      problem_solving: 82,
    },
    summary:
      "Strong command of Oracle EBS R12.2 ISG REST services, `p_validate` pre-validation patterns, and AME workflow routing without core DB modifications.",
    completedAt: "2026-11-28 14:15",
    decision: "Shortlisted",
    transcript: [
      {
        qIndex: 1,
        category: "technical",
        question: "How do you expose an Oracle EBS HRMS absence creation API safely without modifying core EBS tables?",
        answer: "We wrap HR_PERSON_ABSENCE_API via Oracle Integrated SOA Gateway (ISG) and OIC REST adapters, passing p_validate=TRUE first and routing commits through SSHR and AME.",
        score: 92,
        feedback: "Exact match to NEDC's zero-core-modification architecture.",
      },
      {
        qIndex: 2,
        category: "problem_solving",
        question: "How would you handle an OIC adapter timeout during peak morning self-service traffic?",
        answer: "Implement idempotency keys via X-Correlation-ID, circuit-breaker retries with exponential backoff, and return a clear pending-sync status to the user.",
        score: 84,
        feedback: "Solid resilience and idempotency design.",
      },
    ],
  },
  {
    id: "INT-2026-03",
    token: "int-yousuf-103",
    candidateId: "APP-9003",
    candidateName: "Yousuf Al-Maskari",
    candidateEmail: "yousuf.maskari@example.om",
    jobId: "JOB-NEDC-103",
    jobTitle: "SCADA & DMS Automation Engineer",
    status: "Completed",
    provider: "NAMA Live AI",
    overallScore: 76,
    recommendation: "review_further",
    criteria: {
      experience_evidence: 78,
      technical_depth: 80,
      job_requirements_alignment: 74,
      problem_solving: 72,
    },
    summary:
      "Solid experience in Sohar distribution RTU polling and IEC 60870-5-104 telemetry, though automated FLISR fault-isolation scenarios need further panel probing.",
    completedAt: "2026-11-29 11:20",
    transcript: [
      {
        qIndex: 1,
        category: "experience",
        question: "Describe your hands-on experience integrating field RTUs into a central SCADA/DMS control room.",
        answer: "I commissioned 18 feeder RTUs in North Al Batinah over IEC 104, mapping digital breaker statuses and analog MW/MVAr measurements to the Sohar control centre.",
        score: 80,
        feedback: "Strong practical RTU commissioning background.",
      },
      {
        qIndex: 2,
        category: "technical",
        question: "How do you validate telemetry accuracy and alarm suppression during scheduled feeder maintenance?",
        answer: "We place the bay in maintenance tag mode in DMS so nuisance breaker-open alarms are suppressed while keeping SCADA point-to-point loop checks active.",
        score: 74,
        feedback: "Good operational awareness; could elaborate on tag-out audit logging.",
      },
    ],
  },
  {
    id: "INT-2026-04",
    token: "int-nasser-104",
    candidateId: "APP-9004",
    candidateName: "Nasser Al-Zadjali",
    candidateEmail: "nasser.zadjali@example.om",
    jobId: "JOB-NEDC-101",
    jobTitle: "Senior Substation Protection Engineer",
    status: "Completed",
    provider: "NAMA Live AI",
    overallScore: 62,
    recommendation: "insufficient_evidence",
    criteria: {
      experience_evidence: 65,
      technical_depth: 58,
      job_requirements_alignment: 60,
      problem_solving: 64,
    },
    summary:
      "Good field maintenance background on 11kV/33kV switchgear, but limited direct experience with 132kV numeric differential protection schemes.",
    completedAt: "2026-11-30 09:50",
    transcript: [
      {
        qIndex: 1,
        category: "experience",
        question: "Walk us through a complex 132/33kV substation protection commissioning project you led recently.",
        answer: "My work has mainly been preventive maintenance on 33kV ring main units and assisting senior engineers during annual relay testing.",
        score: 62,
        feedback: "Honest scope; lacks independent 132kV protection commissioning leadership.",
      },
    ],
  },
];
