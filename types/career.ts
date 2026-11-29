export type CareerTrackId =
  | "fullstack"
  | "aiml"
  | "cybersecurity"
  | "datascience"
  | "cloud-devops"
  | "sde";

export type DevelopmentStage =
  | "Explorer"
  | "Foundation Builder"
  | "Developing Professional";

export type SkillTier = "existing" | "needs_improvement" | "missing";

export interface StudentProfile {
  name: string;
  degreeYear: string;
  existingSkills: string[];
  interests: string[];
  weeklyHours: number;
  targetRole: CareerTrackId | "not_sure";
}

export interface QuizQuestion {
  id: string;
  type: "concept" | "scenario";
  skillTested: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface SkillGapItem {
  skill: string;
  tier: SkillTier;
  whyItMatters: string;
  targetLevel: string;
  priority: 1 | 2 | 3;
}

export interface QuestionReview {
  questionId: string;
  question: string;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  tutorNote: string;
  /** skill the question probed — used to update skill tiers on reassessment */
  skillTested?: string;
}

export interface DiscoveryAnswers {
  workStyle: string;
  favoriteSubject: string;
  goalPriority: string;
}

export interface CareerRecommendation {
  trackId: CareerTrackId;
  matchScore: number;
  reason: string;
}

export interface AssessmentReport {
  takenAt: string;
  proficiencyScore: number; // 0-100 strictly from quiz performance
  stage: DevelopmentStage;
  skills: SkillGapItem[];
  reviews: QuestionReview[];
}

export interface ResourcePill {
  title: string;
  url: string;
  type: "docs" | "tutorial" | "practice";
}

export interface RoadmapTask {
  id: string;
  title: string;
  objective: string;
  estimatedHours: number;
  completionCriteria: string;
  resources: ResourcePill[];
  completed: boolean;
}

export interface RoadmapBlock {
  id: string;
  weekRange: string; // e.g., "Weeks 1–2"
  milestoneTitle: string;
  focusSkill: string;
  tasks: RoadmapTask[];
}

export interface PortfolioProject {
  id: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  title: string;
  description: string;
  techStack: string[];
  objectives: string[];
  expectedOutcome: string;
  resumeBullet: string;
  built: boolean;
}

export interface CareerPathState {
  trackId: CareerTrackId;
  roleTitle: string;
  pinnedAt: string;
  latestAssessment: AssessmentReport;
  assessmentHistory: { takenAt: string; score: number }[];
  roadmap: RoadmapBlock[];
  projects: PortfolioProject[];
}

export interface CareerAppState {
  profile: StudentProfile | null;
  primaryCareer: CareerPathState | null;
  secondaryCareer: CareerPathState | null;
  activeSlot: "primary" | "secondary";
}