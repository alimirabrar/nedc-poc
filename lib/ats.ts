// Real, non-AI deterministic engineering ATS scoring logic (ported from D360-HRMS recruitmentScoring.js)
export interface AtsComponent {
  criterion: "Required skills" | "Preferred skills" | "Relevant experience" | "Industry/domain evidence";
  weight: number;
  score: number;
  matched?: string[];
  missing?: string[];
  candidateYears?: number;
  requestedYears?: number;
}

export interface AtsResult {
  score: number;
  components: AtsComponent[];
  matchedSkills: string[];
  missingSkills: string[];
  decisionSupportOnly: true;
  evaluatedAt: string;
  notice: string;
}

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function containsTerm(text: string, term: string): boolean {
  if (!text || !term) return false;
  const expression = new RegExp(`(^|[^a-z0-9])${escapeRegex(term)}($|[^a-z0-9])`, "i");
  return expression.test(text);
}

export function scoreCandidate(
  job: {
    requiredSkills?: string[];
    preferredSkills?: string[];
    experienceMin?: number;
    domain?: string;
  },
  candidate: {
    skills?: string[];
    domains?: string[];
    experienceYears?: number;
  },
  resumeText = ""
): AtsResult {
  const evidence = [
    resumeText,
    ...(candidate.skills || []),
    ...(candidate.domains || []),
  ].join("\n");

  const components: AtsComponent[] = [];
  const requiredSkills = job.requiredSkills || [];
  const preferredSkills = job.preferredSkills || [];

  const matchedRequired = requiredSkills.filter((skill) => containsTerm(evidence, skill));
  const missingRequired = requiredSkills.filter((skill) => !matchedRequired.includes(skill));
  const matchedPreferred = preferredSkills.filter((skill) => containsTerm(evidence, skill));
  const missingPreferred = preferredSkills.filter((skill) => !matchedPreferred.includes(skill));

  if (requiredSkills.length) {
    components.push({
      criterion: "Required skills",
      weight: 60,
      score: Math.round((matchedRequired.length / requiredSkills.length) * 100),
      matched: matchedRequired,
      missing: missingRequired,
    });
  }

  if (preferredSkills.length) {
    components.push({
      criterion: "Preferred skills",
      weight: 10,
      score: Math.round((matchedPreferred.length / preferredSkills.length) * 100),
      matched: matchedPreferred,
      missing: missingPreferred,
    });
  }

  const minimumExperience = Number(job.experienceMin) || 0;
  if (minimumExperience > 0) {
    const years = Number(candidate.experienceYears) || 0;
    components.push({
      criterion: "Relevant experience",
      weight: 20,
      score: Math.min(100, Math.round((years / minimumExperience) * 100)),
      candidateYears: years,
      requestedYears: minimumExperience,
    });
  }

  if (job.domain) {
    const domainMatched =
      (candidate.domains || []).some(
        (d) => containsTerm(job.domain || "", d) || containsTerm(d, job.domain || "")
      ) || containsTerm(evidence, job.domain);
    components.push({
      criterion: "Industry/domain evidence",
      weight: 10,
      score: domainMatched ? 100 : 0,
      matched: domainMatched ? [job.domain] : [],
      missing: domainMatched ? [] : [job.domain],
    });
  }

  const totalWeight = components.reduce((total, item) => total + item.weight, 0);
  const score = totalWeight
    ? Math.round(
        components.reduce((total, item) => total + item.score * item.weight, 0) / totalWeight
      )
    : 0;

  return {
    score,
    components,
    matchedSkills: [...matchedRequired, ...matchedPreferred],
    missingSkills: missingRequired,
    decisionSupportOnly: true,
    evaluatedAt: new Date().toISOString(),
    notice:
      "Deterministic job-related ATS evidence only. Not an automated decision or rejection. Name, contact details, nationality, age, and protected traits are never scored.",
  };
}
