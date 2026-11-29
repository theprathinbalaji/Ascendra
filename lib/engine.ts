/**
 * Ascendra deterministic engine.
 *
 * Pure functions (no React, no network) shared by the API route and the
 * browser. They:
 *  - generate every AI action offline for all 6 tracks (used when Gemini is
 *    unavailable, rate-limited, or returns malformed JSON), and
 *  - validate / repair AI output so the UI never receives broken data.
 */
import {
  AssessmentReport,
  CareerRecommendation,
  CareerTrackId,
  DevelopmentStage,
  DiscoveryAnswers,
  PortfolioProject,
  QuestionReview,
  QuizQuestion,
  ResourcePill,
  RoadmapBlock,
  RoadmapTask,
  SkillGapItem,
  SkillTier,
  StudentProfile,
} from "@/types/career";
import { BankQuestion, TrackSkill, TRACK_CONTENT, getTrackContent } from "@/lib/trackContent";

export const TRACK_IDS = Object.keys(TRACK_CONTENT) as CareerTrackId[];

export function isTrackId(value: unknown): value is CareerTrackId {
  return typeof value === "string" && (TRACK_IDS as string[]).includes(value);
}

export function stageFromScore(score: number): DevelopmentStage {
  if (score >= 75) return "Developing Professional";
  if (score >= 40) return "Foundation Builder";
  return "Explorer";
}

export function clampHours(h: unknown, fallback = 10): number {
  const n = typeof h === "number" ? h : Number(h);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.min(60, Math.max(1, Math.round(n)));
}

// ---------------------------------------------------------------------------
// text matching helpers
// ---------------------------------------------------------------------------
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** true if `keyword` occurs in `text`; short keywords (≤3 chars) need word boundaries */
export function containsKeyword(text: string, keyword: string): boolean {
  const t = text.toLowerCase();
  const k = keyword.toLowerCase().trim();
  if (!k) return false;
  if (k.length <= 3) {
    return new RegExp(`(^|[^a-z0-9+#])${escapeRe(k)}($|[^a-z0-9+#])`).test(t);
  }
  return t.includes(k);
}

const STOP = new Set(["and", "the", "for", "with", "more", "into", "basics", "fundamentals", "skills", "skill", "of", "to", "on", "in", "a", "an", "&", "my", "me", "i"]);

function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9+#.]+/)
    .map((w) => w.replace(/^\.+|\.+$/g, ""))
    .filter((w) => w.length > 1 && !STOP.has(w));
}

/** Map any free-text skill name onto the track's taxonomy. */
export function matchTrackSkill(trackId: string, name: string): TrackSkill | null {
  if (!name) return null;
  const content = getTrackContent(trackId);
  const lower = name.toLowerCase().trim();
  const exact = content.skills.find((s) => s.name.toLowerCase() === lower);
  if (exact) return exact;

  let best: TrackSkill | null = null;
  let bestScore = 0;
  const nameTokens = new Set(tokens(name));
  for (const skill of content.skills) {
    let score = 0;
    for (const kw of skill.keywords) if (containsKeyword(lower, kw)) score += 2;
    for (const tk of tokens(skill.name)) if (nameTokens.has(tk)) score += 1;
    if (score > bestScore) {
      bestScore = score;
      best = skill;
    }
  }
  return bestScore >= 2 ? best : null;
}

function profileClaimsSkill(skill: TrackSkill, existingSkills: string[]): boolean {
  return existingSkills.some((s) => skill.keywords.some((kw) => containsKeyword(s, kw)));
}

// seeded RNG so a quiz is stable for one attempt but varies between attempts
function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function rng(seed: string) {
  let a = hashString(seed) || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle<T>(arr: T[], seed: string): T[] {
  const out = [...arr];
  const r = rng(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// ---------------------------------------------------------------------------
// 1. Career recommendation
// ---------------------------------------------------------------------------
const WORK_STYLE_MAP: Record<string, CareerTrackId> = {
  "building interactive user-facing products": "fullstack",
  "training ai models & intelligent assistants": "aiml",
  "finding security flaws & defending systems": "cybersecurity",
  "analyzing data & predicting trends": "datascience",
  "automating cloud servers & deployments": "cloud-devops",
  "solving core algorithmic & system puzzles": "sde",
};
const SUBJECT_MAP: Record<string, Partial<Record<CareerTrackId, number>>> = {
  "programming & web technologies": { fullstack: 1, sde: 0.5 },
  "python, math & statistics": { aiml: 1, datascience: 1 },
  "networking, linux & os internals": { cybersecurity: 1, "cloud-devops": 1 },
  "data structures & algorithms": { sde: 1, aiml: 0.25 },
};
const GOAL_MAP: Record<string, Partial<Record<CareerTrackId, number>>> = {
  "shipping real products fast": { fullstack: 1, sde: 0.25 },
  "research & intelligent automation": { aiml: 1, datascience: 0.75 },
  "high-reliability backend & cloud infra": { "cloud-devops": 1, sde: 0.75 },
  "security audits & system hardening": { cybersecurity: 1, "cloud-devops": 0.25 },
};

const TRACK_TITLES: Record<CareerTrackId, string> = {
  fullstack: "Full-Stack Development",
  aiml: "AI / ML Engineering",
  cybersecurity: "Cybersecurity",
  datascience: "Data Science",
  "cloud-devops": "Cloud / DevOps",
  sde: "Software Engineering",
};

export function recommendCareers(
  profile: Partial<StudentProfile> | null | undefined,
  answers?: Partial<DiscoveryAnswers> | null
): CareerRecommendation[] {
  const interests = (profile?.interests || []).map((s) => String(s));
  const skills = (profile?.existingSkills || []).map((s) => String(s));
  const target = profile?.targetRole;

  const scored = TRACK_IDS.map((trackId) => {
    const content = TRACK_CONTENT[trackId];
    let score = 0;
    const evidence: string[] = [];

    // discovery answers (strongest signal: what the student says excites them)
    const ws = answers?.workStyle?.toLowerCase().trim();
    if (ws && WORK_STYLE_MAP[ws] === trackId) {
      score += 30;
      evidence.push(`you're most excited by ${answers!.workStyle!.toLowerCase()}`);
    }
    const subj = answers?.favoriteSubject?.toLowerCase().trim();
    const subjW = subj ? SUBJECT_MAP[subj]?.[trackId] || 0 : 0;
    if (subjW) {
      score += 15 * subjW;
      if (subjW >= 1) evidence.push(`your comfort zone is ${answers!.favoriteSubject}`);
    }
    const goal = answers?.goalPriority?.toLowerCase().trim();
    const goalW = goal ? GOAL_MAP[goal]?.[trackId] || 0 : 0;
    if (goalW) {
      score += 15 * goalW;
      if (goalW >= 1) evidence.push(`you want to focus on ${answers!.goalPriority!.toLowerCase()}`);
    }

    // free-text interests
    const matchedInterests = interests.filter((i) =>
      content.interestKeywords.some((kw) => containsKeyword(i, kw) || containsKeyword(kw, i))
    );
    if (matchedInterests.length) {
      score += Math.min(24, matchedInterests.length * 9);
      evidence.push(`your interests (${matchedInterests.slice(0, 3).join(", ")}) line up`);
    }

    // existing skills that transfer
    const matchedSkills = skills.filter((s) =>
      content.skills.some((sk) => sk.keywords.some((kw) => containsKeyword(s, kw)))
    );
    if (matchedSkills.length) {
      score += Math.min(15, matchedSkills.length * 5);
      evidence.push(`you already have ${matchedSkills.slice(0, 3).join(", ")}`);
    }

    // stated target role
    if (target && target !== "not_sure" && target === trackId) {
      score += 12;
      evidence.push("it's the role you're targeting");
    }

    return { trackId, score, evidence };
  });

  scored.sort((a, b) => b.score - a.score || TRACK_IDS.indexOf(a.trackId) - TRACK_IDS.indexOf(b.trackId));
  const maxPossible = 30 + 15 + 15 + 24 + 15 + 12;
  const top = scored.slice(0, 2);

  const pcts = top.map((t) => Math.min(98, Math.max(50, Math.round(52 + (t.score / maxPossible) * 46))));
  if (pcts.length === 2 && pcts[1] >= pcts[0]) pcts[1] = Math.max(48, pcts[0] - 2);

  return top.map((t, idx) => {
    const pct = pcts[idx];
    const reason = t.evidence.length
      ? `${TRACK_TITLES[t.trackId]} fits because ${t.evidence.slice(0, 3).join(", ")}.`
      : `${TRACK_TITLES[t.trackId]} is a solid, broadly useful path to explore while you clarify your interests.`;
    return { trackId: t.trackId, matchScore: pct, reason };
  });
}

export function normalizeRecommendations(raw: unknown): CareerRecommendation[] | null {
  const list = (raw as { recommendations?: unknown })?.recommendations;
  if (!Array.isArray(list)) return null;
  const out: CareerRecommendation[] = [];
  for (const r of list) {
    const rec = r as Partial<CareerRecommendation>;
    if (!isTrackId(rec?.trackId) || out.some((o) => o.trackId === rec.trackId)) continue;
    const score = Math.round(Number(rec.matchScore));
    out.push({
      trackId: rec.trackId,
      matchScore: Number.isFinite(score) ? Math.min(99, Math.max(1, score)) : 75,
      reason: typeof rec.reason === "string" && rec.reason.trim() ? rec.reason.trim() : "Strong alignment with your profile.",
    });
  }
  if (out.length < 2) return null;
  return out.sort((a, b) => b.matchScore - a.matchScore).slice(0, 2);
}

// ---------------------------------------------------------------------------
// 2. Quizzes
// ---------------------------------------------------------------------------
function bankToQuestion(q: BankQuestion, trackId: string, seed: string, idx: number): QuizQuestion {
  const skill = getTrackContent(trackId).skills.find((s) => s.id === q.skillId);
  const order = shuffle([0, 1, 2, 3], `${seed}:${q.id}`);
  const options = order.map((i) => q.options[i]) as [string, string, string, string];
  return {
    id: `q${idx + 1}`,
    type: q.type,
    skillTested: skill?.name || q.skillId,
    question: q.question,
    options,
    correctIndex: order.indexOf(q.correctIndex),
    explanation: q.explanation,
  };
}

/** 5 diagnostic questions: one per skill, 3 conceptual + 2 scenario. */
export function buildDiagnosticQuiz(trackId: string, nonce = "0"): QuizQuestion[] {
  const content = getTrackContent(trackId);
  const scenarioSkills = new Set(shuffle(content.skills.map((s) => s.id), `scen:${nonce}`).slice(0, 2));
  return content.skills.map((skill, idx) => {
    const wantType = scenarioSkills.has(skill.id) ? "scenario" : "concept";
    const q =
      content.questions.find((x) => x.skillId === skill.id && x.type === wantType) ||
      content.questions.find((x) => x.skillId === skill.id)!;
    return bankToQuestion(q, trackId, nonce, idx);
  });
}

/** 5 questions targeting weak skills, preferring ones the student hasn't seen. */
export function buildReassessmentQuiz(
  trackId: string,
  weakSkillNames: string[],
  excludeQuestions: string[] = [],
  nonce = "0"
): QuizQuestion[] {
  const content = getTrackContent(trackId);
  const seen = new Set(excludeQuestions.map((q) => q.trim().toLowerCase()));
  const targetIds: string[] = [];
  for (const name of weakSkillNames) {
    const sk = matchTrackSkill(trackId, name);
    if (sk && !targetIds.includes(sk.id)) targetIds.push(sk.id);
  }
  if (targetIds.length === 0) targetIds.push(...content.skills.map((s) => s.id));

  const picked: BankQuestion[] = [];
  const take = (q: BankQuestion | undefined) => {
    if (q && !picked.includes(q) && picked.length < 5) picked.push(q);
  };
  const isFresh = (q: BankQuestion) => !seen.has(q.question.trim().toLowerCase());

  // pass 1: fresh questions round-robin over weak skills
  for (let round = 0; round < 3 && picked.length < 5; round++) {
    for (const id of targetIds) {
      const pool = shuffle(content.questions.filter((q) => q.skillId === id && isFresh(q) && !picked.includes(q)), `${nonce}:${id}:${round}`);
      take(pool[0]);
    }
  }
  // pass 2: any remaining weak-skill questions (even if seen before)
  for (const id of targetIds) {
    for (const q of shuffle(content.questions.filter((x) => x.skillId === id), `${nonce}:b:${id}`)) take(q);
  }
  // pass 3: fresh questions from other skills, then anything
  for (const q of shuffle(content.questions.filter(isFresh), `${nonce}:c`)) take(q);
  for (const q of shuffle(content.questions, `${nonce}:d`)) take(q);

  return picked.slice(0, 5).map((q, idx) => bankToQuestion(q, trackId, nonce, idx));
}

/** Validate + repair AI-generated questions; tops up from the bank to exactly 5. */
export function normalizeQuestions(raw: unknown, trackId: string, topUp: QuizQuestion[]): QuizQuestion[] | null {
  const list = (raw as { questions?: unknown })?.questions;
  if (!Array.isArray(list)) return null;
  const out: QuizQuestion[] = [];
  const texts = new Set<string>();
  for (const item of list) {
    const q = item as Partial<QuizQuestion>;
    if (typeof q?.question !== "string" || !q.question.trim()) continue;
    if (!Array.isArray(q.options) || q.options.length !== 4) continue;
    const options = q.options.map((o) => String(o ?? "").trim());
    if (options.some((o) => !o) || new Set(options).size !== 4) continue;
    const ci = Number(q.correctIndex);
    if (!Number.isInteger(ci) || ci < 0 || ci > 3) continue;
    const key = q.question.trim().toLowerCase();
    if (texts.has(key)) continue;
    texts.add(key);
    const rawSkill = typeof q.skillTested === "string" ? q.skillTested : "";
    const mapped = matchTrackSkill(trackId, rawSkill);
    out.push({
      id: "",
      type: q.type === "scenario" ? "scenario" : "concept",
      skillTested: mapped?.name || rawSkill || "Core Skills",
      question: q.question.trim(),
      options: options as [string, string, string, string],
      correctIndex: ci,
      explanation: typeof q.explanation === "string" && q.explanation.trim() ? q.explanation.trim() : `The correct answer is "${options[ci]}".`,
    });
    if (out.length === 5) break;
  }
  if (out.length < 3) return null; // too broken — let caller fall back entirely
  for (const q of topUp) {
    if (out.length >= 5) break;
    if (!texts.has(q.question.trim().toLowerCase())) out.push({ ...q });
  }
  return out.slice(0, 5).map((q, i) => ({ ...q, id: `q${i + 1}` }));
}

// ---------------------------------------------------------------------------
// 3. Evaluation (deterministic: tiers come strictly from quiz answers)
// ---------------------------------------------------------------------------
function reviewsForSkill(trackId: string, skill: TrackSkill, reviews: QuestionReview[]): QuestionReview[] {
  return reviews.filter((r) => {
    if (!r.skillTested) return false;
    const m = matchTrackSkill(trackId, r.skillTested);
    return m?.id === skill.id;
  });
}

function priorityFor(tier: SkillTier): 1 | 2 | 3 {
  return tier === "missing" ? 1 : tier === "needs_improvement" ? 2 : 3;
}

export function evaluateDiagnostic(
  trackId: string,
  reviews: QuestionReview[],
  existingSkills: string[],
  score: number
): AssessmentReport {
  const content = getTrackContent(trackId);
  const skills: SkillGapItem[] = content.skills.map((skill) => {
    const related = reviewsForSkill(trackId, skill, reviews);
    const claimed = profileClaimsSkill(skill, existingSkills);
    let tier: SkillTier;
    if (related.length === 0) {
      tier = claimed ? "needs_improvement" : "missing";
    } else {
      const correct = related.filter((r) => r.isCorrect).length;
      if (correct === related.length) tier = "existing";
      else if (correct > 0 || claimed) tier = "needs_improvement";
      else tier = "missing";
    }
    return {
      skill: skill.name,
      tier,
      whyItMatters: skill.whyItMatters,
      targetLevel: skill.targetLevel,
      priority: priorityFor(tier),
    };
  });
  const s = Math.max(0, Math.min(100, Math.round(score)));
  return {
    takenAt: new Date().toISOString(),
    proficiencyScore: s,
    stage: stageFromScore(s),
    skills,
    reviews,
  };
}

const PROMOTE: Record<SkillTier, SkillTier> = { missing: "needs_improvement", needs_improvement: "existing", existing: "existing" };

/** Update the previous report's tiers using only the skills the reassessment probed. */
export function mergeReassessment(
  trackId: string,
  previous: AssessmentReport,
  reviews: QuestionReview[],
  score: number
): AssessmentReport {
  const content = getTrackContent(trackId);
  const skills = previous.skills.map((item) => {
    const mapped = matchTrackSkill(trackId, item.skill);
    const related = reviews.filter((r) => {
      if (!r.skillTested) return false;
      if (r.skillTested.toLowerCase() === item.skill.toLowerCase()) return true;
      const m = matchTrackSkill(trackId, r.skillTested);
      return !!mapped && m?.id === mapped.id;
    });
    if (related.length === 0) return item;
    const correct = related.filter((r) => r.isCorrect).length;
    let tier: SkillTier = item.tier;
    if (correct === related.length) tier = PROMOTE[item.tier];
    else if (correct > 0) tier = item.tier === "missing" ? "needs_improvement" : item.tier;
    else tier = item.tier === "existing" ? "needs_improvement" : item.tier;
    return { ...item, tier, priority: priorityFor(tier) };
  });

  // a skill probed in the quiz that wasn't in the old report gets added
  for (const skill of content.skills) {
    const already = skills.some((s) => matchTrackSkill(trackId, s.skill)?.id === skill.id);
    if (already) continue;
    const related = reviewsForSkill(trackId, skill, reviews);
    if (!related.length) continue;
    const correct = related.filter((r) => r.isCorrect).length;
    const tier: SkillTier = correct === related.length ? "existing" : correct > 0 ? "needs_improvement" : "missing";
    skills.push({ skill: skill.name, tier, whyItMatters: skill.whyItMatters, targetLevel: skill.targetLevel, priority: priorityFor(tier) });
  }

  const s = Math.max(0, Math.min(100, Math.round(score)));
  return { takenAt: new Date().toISOString(), proficiencyScore: s, stage: stageFromScore(s), skills, reviews };
}

export function scoreQuiz(questions: QuizQuestion[], answers: Record<string, number>) {
  let correct = 0;
  const reviews: QuestionReview[] = questions.map((q) => {
    const selected = answers[q.id] ?? -1;
    const isCorrect = selected === q.correctIndex;
    if (isCorrect) correct += 1;
    return {
      questionId: q.id,
      question: q.question,
      selectedIndex: selected,
      correctIndex: q.correctIndex,
      isCorrect,
      tutorNote: isCorrect ? `Correct — ${q.explanation}` : `Correct answer: "${q.options[q.correctIndex]}". ${q.explanation}`,
      skillTested: q.skillTested,
    };
  });
  const score = questions.length ? Math.round((correct / questions.length) * 100) : 0;
  return { score, reviews };
}

// ---------------------------------------------------------------------------
// 4. Roadmaps
// ---------------------------------------------------------------------------
function blockHours(b: RoadmapBlock) {
  return b.tasks.reduce((sum, t) => sum + (t.estimatedHours > 0 ? t.estimatedHours : 1), 0);
}

/**
 * Re-label every block's week range from real task hours and the student's
 * weekly study budget. `pendingHoursPerWeek` lets compressed/relaxed plans
 * schedule the not-yet-finished part at a different pace.
 */
export function calibrateWeekRanges(blocks: RoadmapBlock[], weeklyHours: number, pendingHoursPerWeek?: number): RoadmapBlock[] {
  const base = clampHours(weeklyHours);
  const pendingRate = pendingHoursPerWeek ? clampHours(pendingHoursPerWeek, base) : base;
  let cursor = 0; // in weeks
  return blocks.map((b) => {
    const done = b.tasks.length > 0 && b.tasks.every((t) => t.completed);
    const rate = done ? base : pendingRate;
    const start = Math.floor(cursor + 1e-9) + 1;
    cursor += Math.max(0.25, blockHours(b)) / rate;
    const end = Math.max(start, Math.ceil(cursor - 1e-9));
    return { ...b, weekRange: start === end ? `Week ${start}` : `Weeks ${start}–${end}` };
  });
}

function makeTask(id: string, t: { title: string; objective: string; estimatedHours: number; completionCriteria: string; resources: ResourcePill[] }, hoursScale = 1): RoadmapTask {
  return {
    id,
    title: t.title,
    objective: t.objective,
    estimatedHours: Math.max(1, Math.round(t.estimatedHours * hoursScale)),
    completionCriteria: t.completionCriteria,
    resources: t.resources.map((r) => ({ ...r })),
    completed: false,
  };
}

export function buildRoadmap(trackId: string, skills: SkillGapItem[], weeklyHours: number): RoadmapBlock[] {
  const content = getTrackContent(trackId);
  const tierBySkill = new Map<string, SkillTier>();
  for (const item of skills || []) {
    const sk = matchTrackSkill(trackId, item.skill);
    if (!sk) continue;
    const prev = tierBySkill.get(sk.id);
    // keep the weakest tier if several report items map to one skill
    const rank = { missing: 0, needs_improvement: 1, existing: 2 } as const;
    if (!prev || rank[item.tier] < rank[prev]) tierBySkill.set(sk.id, item.tier);
  }

  const blocks: RoadmapBlock[] = [];
  const hasGaps = content.skills.some((s) => (tierBySkill.get(s.id) ?? "missing") !== "existing");

  for (const skill of content.skills) {
    const tier = tierBySkill.get(skill.id) ?? (tierBySkill.size ? "existing" : "missing");
    if (hasGaps && tier === "existing") continue;
    const mod = content.modules.find((m) => m.skillId === skill.id);
    if (!mod) continue;
    let tasks: RoadmapTask[];
    if (!hasGaps) {
      tasks = mod.tasks.filter((t) => t.kind === "build").map((t) => makeTask(`${trackId}-${skill.id}-${t.kind}`, t));
    } else if (tier === "missing") {
      tasks = mod.tasks.map((t) => makeTask(`${trackId}-${skill.id}-${t.kind}`, t));
    } else {
      // needs improvement: lighter refresher + the applied build
      tasks = mod.tasks.map((t) => makeTask(`${trackId}-${skill.id}-${t.kind}`, t, t.kind === "learn" ? 0.6 : 1));
    }
    blocks.push({ id: `${trackId}-${skill.id}`, weekRange: "", milestoneTitle: mod.milestoneTitle, focusSkill: skill.name, tasks });
  }

  if (!hasGaps) {
    blocks.push({
      id: `${trackId}-stretch`,
      weekRange: "",
      milestoneTitle: "Advanced Stretch Goals",
      focusSkill: "Advanced Practice",
      tasks: [makeTask(`${trackId}-stretch-task`, content.stretch)],
    });
  }

  blocks.push({
    id: `${trackId}-capstone`,
    weekRange: "",
    milestoneTitle: content.capstone.milestoneTitle,
    focusSkill: content.capstone.focusSkill,
    tasks: [makeTask(`${trackId}-capstone-task`, content.capstone.task)],
  });

  return calibrateWeekRanges(blocks, weeklyHours);
}

const RESOURCE_TYPES = new Set(["docs", "tutorial", "practice"]);

function normalizeResource(raw: unknown): ResourcePill | null {
  const r = raw as Partial<ResourcePill>;
  if (!r || typeof r.url !== "string" || !/^https?:\/\/[^\s]+\.[^\s]+/.test(r.url.trim())) return null;
  return {
    title: typeof r.title === "string" && r.title.trim() ? r.title.trim() : "Learning resource",
    url: r.url.trim(),
    type: RESOURCE_TYPES.has(String(r.type)) ? (r.type as ResourcePill["type"]) : "docs",
  };
}

/** Validate + repair an AI roadmap. Every task becomes pending with a fresh unique id. */
export function normalizeRoadmap(raw: unknown, idPrefix: string): RoadmapBlock[] | null {
  const list = (raw as { roadmap?: unknown })?.roadmap;
  if (!Array.isArray(list)) return null;
  const blocks: RoadmapBlock[] = [];
  let n = 0;
  list.forEach((rawBlock, bIdx) => {
    const b = rawBlock as Partial<RoadmapBlock>;
    if (!b || !Array.isArray(b.tasks)) return;
    const tasks: RoadmapTask[] = [];
    for (const rawTask of b.tasks) {
      const t = rawTask as Partial<RoadmapTask>;
      if (!t || typeof t.title !== "string" || !t.title.trim()) continue;
      n += 1;
      tasks.push({
        id: `${idPrefix}-${n}`,
        title: t.title.trim(),
        objective: typeof t.objective === "string" ? t.objective.trim() : "",
        estimatedHours: clampHours(t.estimatedHours, 4),
        completionCriteria: typeof t.completionCriteria === "string" && t.completionCriteria.trim() ? t.completionCriteria.trim() : "Demonstrate the outcome in a small project or notes.",
        resources: Array.isArray(t.resources) ? (t.resources.map(normalizeResource).filter(Boolean) as ResourcePill[]).slice(0, 4) : [],
        completed: false,
      });
    }
    if (!tasks.length) return;
    blocks.push({
      id: `${idPrefix}-b${bIdx + 1}`,
      weekRange: typeof b.weekRange === "string" ? b.weekRange : "",
      milestoneTitle: typeof b.milestoneTitle === "string" && b.milestoneTitle.trim() ? b.milestoneTitle.trim() : `Milestone ${blocks.length + 1}`,
      focusSkill: typeof b.focusSkill === "string" && b.focusSkill.trim() ? b.focusSkill.trim() : "Core Skills",
      tasks,
    });
  });
  return blocks.length ? blocks : null;
}

/** Split a roadmap into locked (completed) work and pending work, keeping block context. */
export function splitRoadmap(roadmap: RoadmapBlock[]) {
  const preserved: RoadmapBlock[] = [];
  const pending: RoadmapBlock[] = [];
  for (const b of roadmap) {
    const done = b.tasks.filter((t) => t.completed);
    const todo = b.tasks.filter((t) => !t.completed);
    if (done.length) preserved.push({ ...b, tasks: done });
    if (todo.length) pending.push({ ...b, tasks: todo });
  }
  return { preserved, pending };
}

/**
 * Merge an adapted pending plan into the current roadmap: completed tasks are
 * kept exactly as they were (same ids, same blocks), only pending work is
 * replaced, and week ranges are recalibrated.
 */
export function mergeAdaptedRoadmap(
  current: RoadmapBlock[],
  revisedPending: RoadmapBlock[],
  weeklyHours: number,
  pendingHoursPerWeek?: number
): RoadmapBlock[] {
  const { preserved } = splitRoadmap(current);
  const used = new Set<string>();
  preserved.forEach((b) => {
    used.add(b.id);
    b.tasks.forEach((t) => used.add(t.id));
  });
  const stamp = Date.now().toString(36);
  let n = 0;
  const unique = (base: string) => {
    let id = base;
    while (used.has(id)) id = `${base}-${stamp}-${++n}`;
    used.add(id);
    return id;
  };
  const fresh = revisedPending
    .map((b) => ({
      ...b,
      id: unique(b.id || `block-${stamp}`),
      tasks: b.tasks
        .filter((t) => t && t.title)
        .map((t) => ({ ...t, id: unique(t.id || `task-${stamp}`), completed: false })),
    }))
    .filter((b) => b.tasks.length > 0);
  return calibrateWeekRanges([...preserved, ...fresh], weeklyHours, pendingHoursPerWeek);
}

export interface AdaptationIntent {
  easier: boolean;
  advanced: boolean;
  fewerHours: boolean;
  moreHours: boolean;
  morePractice: boolean;
  targetWeeks?: number;
  explicitHours?: number;
  focusText?: string;
  removeText?: string;
  hoursPerWeek?: number;
}

export function parseAdaptationIntent(instruction: string, weeklyHours: number): AdaptationIntent {
  const text = (instruction || "").toLowerCase();
  const intent: AdaptationIntent = {
    easier: /(difficult|too hard|hard for me|struggl|confus|easier|slow(er)? down|step[- ]by[- ]step|beginner|stuck|overwhelm)/.test(text),
    advanced: /(already know|advanced|harder|more challeng|challenge me|skip (the )?(basics|fundamentals)|know (these|the) (basics|fundamentals)|level up|too easy)/.test(text),
    fewerHours: /(fewer|less time|less hours|fell behind|behind|busy|exam|no time|reduce|cut down|lighter)/.test(text),
    moreHours: /(more time|more hours|extra hours|free time|holiday|vacation)/.test(text),
    morePractice: /(project|practice|hands[- ]on|exercise|build more)/.test(text),
  };
  const weeks = text.match(/(\d{1,2})\s*(weeks?|wks?)\b/);
  if (weeks) intent.targetWeeks = Math.max(1, Math.min(52, Number(weeks[1])));
  const hours = text.match(/(\d{1,2})\s*(hours?|hrs?|h)\b/);
  if (hours) intent.explicitHours = Math.max(1, Math.min(60, Number(hours[1])));

  const focus = instruction.match(/(?:focus(?:\s+more)?\s+on|more\s+(?:on|about)|prioriti[sz]e|emphasi[sz]e|add(?:\s+more)?|include|deep[- ]dive(?:\s+into)?)\s+([^.;!?]+)/i);
  if (focus) intent.focusText = focus[1].replace(/\b(please|instead|too|as well|first)\b/gi, "").trim();
  const remove = instruction.match(/(?:skip|remove|drop|exclude|no more|without|don'?t want)\s+([^.;!?]+)/i);
  if (remove) {
    const r = remove[1].trim();
    if (/^(the\s+)?(basics|fundamentals)/i.test(r)) intent.advanced = true;
    else intent.removeText = r;
  }

  if (intent.explicitHours && !intent.targetWeeks) intent.hoursPerWeek = intent.explicitHours;
  else if (intent.fewerHours) intent.hoursPerWeek = Math.max(2, Math.round(clampHours(weeklyHours) * 0.6));
  else if (intent.moreHours) intent.hoursPerWeek = Math.round(clampHours(weeklyHours) * 1.5);
  return intent;
}

function textMatchScore(haystack: string, needle: string): number {
  const hs = haystack.toLowerCase();
  return tokens(needle).filter((t) => t.length > 2 && hs.includes(t)).length;
}

function titleCase(s: string) {
  return s.replace(/\s+/g, " ").trim().replace(/\b\w/g, (c) => c.toUpperCase());
}

/** Offline adaptation that genuinely responds to the student's request. */
export function adaptRoadmapLocally(
  trackId: string,
  pending: RoadmapBlock[],
  instruction: string,
  weeklyHours: number
): { roadmap: RoadmapBlock[]; adaptationSummary: string; hoursPerWeek?: number } {
  const content = getTrackContent(trackId);
  const intent = parseAdaptationIntent(instruction, weeklyHours);
  let blocks: RoadmapBlock[] = pending.map((b) => ({ ...b, tasks: b.tasks.map((t) => ({ ...t, resources: [...(t.resources || [])] })) }));
  const notes: string[] = [];
  let tmp = 0;
  const tid = () => `${trackId}-adapt-${++tmp}`;
  const blockText = (b: RoadmapBlock) => `${b.milestoneTitle} ${b.focusSkill} ${b.tasks.map((t) => `${t.title} ${t.objective}`).join(" ")}`;

  // remove topics
  if (intent.removeText) {
    const before = blocks.reduce((s, b) => s + b.tasks.length, 0);
    const kept = blocks
      .map((b) => (textMatchScore(`${b.milestoneTitle} ${b.focusSkill}`, intent.removeText!) > 0 ? { ...b, tasks: [] } : { ...b, tasks: b.tasks.filter((t) => textMatchScore(t.title, intent.removeText!) === 0) }))
      .filter((b) => b.tasks.length);
    if (kept.length) {
      const removed = before - kept.reduce((s, b) => s + b.tasks.length, 0);
      if (removed > 0) {
        blocks = kept;
        notes.push(`removed ${removed} task${removed > 1 ? "s" : ""} about "${intent.removeText}"`);
      }
    }
  }

  // focus on a topic
  if (intent.focusText && intent.focusText.length >= 2) {
    const ranked = blocks.map((b, i) => ({ b, i, s: textMatchScore(blockText(b), intent.focusText!) })).filter((x) => x.s > 0);
    if (ranked.length) {
      ranked.sort((a, b) => b.s - a.s || a.i - b.i);
      const top = ranked[0].b;
      const deepDive: RoadmapTask = {
        id: tid(),
        title: `Deep-dive: ${titleCase(intent.focusText)}`,
        objective: `Extra focused practice on ${intent.focusText} as you requested.`,
        estimatedHours: 3,
        completionCriteria: `Build a small exercise that applies ${intent.focusText} and write down 3 takeaways.`,
        resources: (top.tasks[0]?.resources || []).slice(0, 2),
        completed: false,
      };
      const focused = ranked.map((x) => x.b);
      focused[0] = { ...top, tasks: [deepDive, ...top.tasks] };
      blocks = [...focused, ...blocks.filter((b) => !ranked.some((x) => x.b === b))];
      notes.push(`moved ${ranked.length} milestone${ranked.length > 1 ? "s" : ""} on "${intent.focusText}" to the front with an extra deep-dive`);
    } else {
      const sk = matchTrackSkill(trackId, intent.focusText);
      const mod = sk ? content.modules.find((m) => m.skillId === sk.id) : undefined;
      if (sk && mod) {
        blocks = [{ id: `${trackId}-${sk.id}-focus`, weekRange: "", milestoneTitle: mod.milestoneTitle, focusSkill: sk.name, tasks: mod.tasks.map((t) => makeTask(tid(), t)) }, ...blocks];
        notes.push(`added a "${mod.milestoneTitle}" milestone up front`);
      } else {
        const q = encodeURIComponent(intent.focusText);
        blocks = [
          {
            id: `${trackId}-focus-sprint`,
            weekRange: "",
            milestoneTitle: `Focus Sprint: ${titleCase(intent.focusText)}`,
            focusSkill: titleCase(intent.focusText),
            tasks: [
              {
                id: tid(),
                title: `Learn and apply ${intent.focusText}`,
                objective: `Build working knowledge of ${intent.focusText} in the context of your track.`,
                estimatedHours: 4,
                completionCriteria: `A small demo or notebook using ${intent.focusText}, pushed to GitHub.`,
                resources: [
                  { title: "roadmap.sh", url: "https://roadmap.sh/", type: "docs" },
                  { title: `${titleCase(intent.focusText)} tutorials`, url: `https://www.youtube.com/results?search_query=${q}+tutorial`, type: "tutorial" },
                ],
                completed: false,
              },
            ],
          },
          ...blocks,
        ];
        notes.push(`added a focus sprint on "${intent.focusText}"`);
      }
    }
  }

  // too difficult → warm-ups + more realistic hours
  if (intent.easier) {
    blocks = blocks.map((b, i) => {
      const scaled = b.tasks.map((t) => ({ ...t, estimatedHours: Math.ceil(t.estimatedHours * 1.25) }));
      if (i > 1) return { ...b, tasks: scaled };
      const warm: RoadmapTask = {
        id: tid(),
        title: `Guided warm-up: ${b.focusSkill} fundamentals`,
        objective: `Rebuild the basics of ${b.focusSkill} with a beginner-friendly walkthrough before the main task.`,
        estimatedHours: 2,
        completionCriteria: "Follow one guided tutorial end to end and explain it back in your own words.",
        resources: (b.tasks[0]?.resources || []).slice(0, 2),
        completed: false,
      };
      return { ...b, tasks: [warm, ...scaled] };
    });
    notes.push("added guided warm-ups to your next milestones and gave tasks 25% more time");
  }

  // already know it → drop intro tasks, add stretch work
  if (intent.advanced) {
    let dropped = 0;
    blocks = blocks.map((b) => {
      const advancedTasks = b.tasks.filter((t) => !(/-learn$/.test(t.id) || /^(learn|study|watch|read|understand|guided warm-up|deepen)/i.test(t.title)));
      if (advancedTasks.length && advancedTasks.length < b.tasks.length) {
        dropped += b.tasks.length - advancedTasks.length;
        return { ...b, tasks: advancedTasks };
      }
      return b;
    });
    const stretchBlock: RoadmapBlock = {
      id: `${trackId}-stretch`,
      weekRange: "",
      milestoneTitle: "Advanced Stretch Goals",
      focusSkill: "Advanced Practice",
      tasks: [makeTask(tid(), content.stretch)],
    };
    const capIdx = blocks.findIndex((b) => /capstone/i.test(b.milestoneTitle));
    if (!blocks.some((b) => b.milestoneTitle === stretchBlock.milestoneTitle)) {
      if (capIdx >= 0) blocks.splice(capIdx, 0, stretchBlock);
      else blocks.push(stretchBlock);
    }
    notes.push(`skipped ${dropped} introductory task${dropped === 1 ? "" : "s"} and added advanced stretch goals`);
  }

  if (intent.morePractice && !intent.advanced && blocks[0]) {
    const b = blocks[0];
    blocks[0] = {
      ...b,
      tasks: [
        ...b.tasks,
        {
          id: tid(),
          title: `Hands-on practice sprint: ${b.focusSkill}`,
          objective: `Solidify ${b.focusSkill} with a small self-directed build.`,
          estimatedHours: 3,
          completionCriteria: "Push a working mini-project with a short README.",
          resources: (b.tasks.find((t) => t.resources.some((r) => r.type === "practice"))?.resources || b.tasks[0]?.resources || []).slice(0, 2),
          completed: false,
        },
      ],
    };
    notes.push(`added a hands-on practice sprint to "${b.milestoneTitle}"`);
  }

  // pacing
  let hoursPerWeek = intent.hoursPerWeek;
  const totalHours = blocks.reduce((s, b) => s + blockHours(b), 0);
  if (intent.targetWeeks) {
    hoursPerWeek = Math.max(1, Math.ceil(totalHours / intent.targetWeeks));
    notes.push(`compressed your remaining ${totalHours} hours into ${intent.targetWeeks} week${intent.targetWeeks > 1 ? "s" : ""} (~${hoursPerWeek} hrs/week needed)`);
  } else if (hoursPerWeek) {
    notes.push(`re-paced remaining work for ~${hoursPerWeek} hrs/week`);
  }

  if (notes.length === 0) {
    // nothing recognised: prioritise the weakest-looking remaining milestone order as-is
    notes.push("re-ordered nothing major, but recalibrated your remaining weeks to your study budget");
  }

  const summary = `Updated your plan: ${notes.join("; ")}. Completed tasks stayed locked.`;
  return { roadmap: blocks, adaptationSummary: summary.charAt(0).toUpperCase() + summary.slice(1), hoursPerWeek };
}

// ---------------------------------------------------------------------------
// 5. Projects
// ---------------------------------------------------------------------------
export function buildProjects(trackId: string): PortfolioProject[] {
  return getTrackContent(trackId).projects.map((p) => ({ ...p, techStack: [...p.techStack], objectives: [...p.objectives], built: false }));
}

const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"] as const;

export function normalizeProjects(raw: unknown, trackId: string): PortfolioProject[] | null {
  const list = (raw as { projects?: unknown })?.projects;
  if (!Array.isArray(list)) return null;
  const local = buildProjects(trackId);
  const out: PortfolioProject[] = [];
  list.forEach((rawP, i) => {
    const p = rawP as Partial<PortfolioProject>;
    if (!p || typeof p.title !== "string" || !p.title.trim()) return;
    const diff = DIFFICULTIES.find((d) => d.toLowerCase() === String(p.difficulty || "").toLowerCase()) || DIFFICULTIES[Math.min(i, 2)];
    out.push({
      id: `${trackId}-ai-proj-${i + 1}`,
      difficulty: diff,
      title: p.title.trim(),
      description: typeof p.description === "string" ? p.description.trim() : "",
      techStack: Array.isArray(p.techStack) ? p.techStack.map(String).filter(Boolean).slice(0, 6) : [],
      objectives: Array.isArray(p.objectives) ? p.objectives.map(String).filter(Boolean).slice(0, 4) : [],
      expectedOutcome: typeof p.expectedOutcome === "string" ? p.expectedOutcome.trim() : "",
      resumeBullet: typeof p.resumeBullet === "string" && p.resumeBullet.trim() ? p.resumeBullet.trim() : `Built ${p.title.trim()}.`,
      built: false,
    });
  });
  if (!out.length) return null;
  for (const d of DIFFICULTIES) {
    if (!out.some((p) => p.difficulty === d)) {
      const fill = local.find((p) => p.difficulty === d);
      if (fill) out.push(fill);
    }
  }
  const order = (d: PortfolioProject["difficulty"]) => DIFFICULTIES.indexOf(d);
  return out.sort((a, b) => order(a.difficulty) - order(b.difficulty)).slice(0, 6);
}
