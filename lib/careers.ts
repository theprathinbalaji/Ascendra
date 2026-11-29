import { CareerAppState, CareerTrackId } from "@/types/career";
import { calibrateWeekRanges } from "@/lib/engine";

export interface CareerTrackMeta {
  id: CareerTrackId;
  title: string;
  tagline: string;
  accentColor: string;
  badgeColor: string;
  coreSkills: string[];
  description: string;
}

export const CAREER_TRACKS: CareerTrackMeta[] = [
  {
    id: "fullstack",
    title: "Full-Stack Developer",
    tagline: "Architect end-to-end web products from pixel to database",
    accentColor: "#FACC15",
    badgeColor: "bg-[#FEF08A]",
    coreSkills: ["TypeScript", "React / Next.js", "REST APIs", "PostgreSQL", "Git"],
    description:
      "Build complete user-facing applications, scalable backend APIs, authentication, and database schemas.",
  },
  {
    id: "aiml",
    title: "AI / ML Engineer",
    tagline: "Train, fine-tune, and deploy intelligent models into production",
    accentColor: "#38BDF8",
    badgeColor: "bg-[#BAE6FD]",
    coreSkills: ["Python", "Linear Algebra", "PyTorch", "LLMs & RAG", "MLOps"],
    description:
      "Design machine learning pipelines, embeddings, retrieval systems, and production inference APIs.",
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity Analyst",
    tagline: "Defend systems, hunt vulnerabilities, and harden infrastructure",
    accentColor: "#FB7185",
    badgeColor: "bg-[#FECDD3]",
    coreSkills: ["Networking", "Linux", "OWASP Top 10", "SIEM", "Threat Modeling"],
    description:
      "Audit web apps and networks, analyze security telemetry, and remediate real-world attack vectors.",
  },
  {
    id: "datascience",
    title: "Data Scientist",
    tagline: "Turn raw messy datasets into predictive business decisions",
    accentColor: "#34D399",
    badgeColor: "bg-[#A7F3D0]",
    coreSkills: ["Python", "SQL", "Statistics", "Pandas", "Data Visualization"],
    description:
      "Run statistical experiments, build forecasting models, and communicate actionable product insights.",
  },
  {
    id: "cloud-devops",
    title: "Cloud / DevOps Engineer",
    tagline: "Automate deployments, containers, and resilient cloud infra",
    accentColor: "#C084FC",
    badgeColor: "bg-[#E9D5FF]",
    coreSkills: ["Docker", "Kubernetes", "CI/CD", "AWS / GCP", "Terraform"],
    description:
      "Streamline build pipelines, orchestrate containers, monitor uptime, and manage infrastructure as code.",
  },
  {
    id: "sde",
    title: "Software Engineer (SDE)",
    tagline: "Master data structures, algorithms, and clean system design",
    accentColor: "#FB923C",
    badgeColor: "bg-[#FED7AA]",
    coreSkills: ["DSA", "OOP", "System Design", "C++ / Java / Python", "Testing"],
    description:
      "Solve algorithmic bottlenecks, design maintainable software modules, and ace technical interviews.",
  },
];

export const BUILDER_QUOTES: string[] = [
  "Your degree gives you a starting point. Your skills, projects, and decisions shape your career.",
  "Clarity comes from shipping real projects, not collecting forty half-watched playlists.",
  "Master one end-to-end stack deeply before chasing ten resume buzzwords.",
  "Small weekly consistency beats last-minute cramming every single time.",
  "Proof of work on GitHub speaks louder than self-rated skill bars.",
];

/** Fresh demo workspace (new timestamps every time it is loaded). */
export function createDemoState(): CareerAppState {
  const now = new Date().toISOString();
  const state: CareerAppState = {
  profile: {
    name: "Alex Rivera",
    degreeYear: "B.Tech CSE • 2nd Year",
    existingSkills: ["Python", "HTML/CSS", "Git"],
    interests: ["Web Products", "AI Integration", "Problem Solving"],
    weeklyHours: 10,
    targetRole: "fullstack",
  },
  activeSlot: "primary",
  primaryCareer: {
    trackId: "fullstack",
    roleTitle: "Full-Stack Developer",
    pinnedAt: now,
    latestAssessment: {
      takenAt: now,
      proficiencyScore: 60,
      stage: "Foundation Builder",
      skills: [
        {
          skill: "HTML, CSS & Responsive Layouts",
          tier: "existing",
          whyItMatters:
            "Essential baseline for structuring web layouts and collaborating cleanly via version control.",
          targetLevel: "Comfortable with responsive layouts and feature branching",
          priority: 3,
        },
        {
          skill: "REST APIs & Server Logic",
          tier: "needs_improvement",
          whyItMatters:
            "Full-stack roles require designing validated endpoints, handling auth, and managing async errors.",
          targetLevel: "Build authenticated CRUD APIs with proper HTTP status handling",
          priority: 1,
        },
        {
          skill: "Relational Databases & SQL",
          tier: "missing",
          whyItMatters:
            "Production apps depend on normalized data modeling, joins, and indexed queries.",
          targetLevel: "Design multi-table PostgreSQL schemas and write indexed queries",
          priority: 2,
        },
      ],
      reviews: [
        {
          questionId: "q1",
          question:
            "Which HTTP status code best indicates that a request succeeded and created a new resource?",
          selectedIndex: 1,
          correctIndex: 1,
          isCorrect: true,
          tutorNote: "Spot on — 201 Created is standard for successful POST resource creation.",
        },
        {
          questionId: "q2",
          question:
            "An endpoint takes 4 seconds because a WHERE filter runs on an unindexed email column. Fastest fix?",
          selectedIndex: 2,
          correctIndex: 1,
          isCorrect: false,
          tutorNote:
            "Adding a B-tree index on frequently queried lookup columns eliminates slow full-table scans.",
        },
      ],
    },
    assessmentHistory: [{ takenAt: now, score: 60 }],
    roadmap: [
      {
        id: "block-1",
        weekRange: "Weeks 1–2",
        milestoneTitle: "Modern TypeScript & Component State",
        focusSkill: "Frontend Architecture",
        tasks: [
          {
            id: "fs-t1",
            title: "Build typed React components with persistent client state",
            objective:
              "Structure reusable UI cards and manage state cleanly with TypeScript interfaces.",
            estimatedHours: 5,
            completionCriteria:
              "Create a multi-step interactive form with zero TypeScript errors.",
            resources: [
              { title: "React Learn Docs", url: "https://react.dev/learn", type: "docs" },
              {
                title: "TypeScript Handbook",
                url: "https://www.typescriptlang.org/docs/handbook/",
                type: "docs",
              },
            ],
            completed: true,
          },
          {
            id: "fs-t2",
            title: "Master Git branching & environment secret hygiene",
            objective:
              "Use feature branches and .gitignore rules to protect API keys in public repos.",
            estimatedHours: 3,
            completionCriteria:
              "Push a clean repo with .env.example and documented setup steps.",
            resources: [
              { title: "GitHub Skills", url: "https://skills.github.com/", type: "practice" },
            ],
            completed: false,
          },
        ],
      },
      {
        id: "block-2",
        weekRange: "Weeks 3–4",
        milestoneTitle: "Backend APIs & Server Validation",
        focusSkill: "REST APIs & Server Logic",
        tasks: [
          {
            id: "fs-t3",
            title: "Build validated REST endpoints with structured JSON errors",
            objective:
              "Create server routes that validate payloads and return clean 200/201/400 status codes.",
            estimatedHours: 6,
            completionCriteria:
              "Implement 4 CRUD routes and test edge cases with invalid inputs.",
            resources: [
              {
                title: "Next.js Route Handlers",
                url: "https://nextjs.org/docs/app/building-your-application/routing/route-handlers",
                type: "docs",
              },
            ],
            completed: false,
          },
        ],
      },
      {
        id: "block-3",
        weekRange: "Weeks 5–6",
        milestoneTitle: "Databases, Indexing & Persistence",
        focusSkill: "Relational Databases & SQL",
        tasks: [
          {
            id: "fs-t4",
            title: "Model relational tables and add query indexes",
            objective:
              "Design one-to-many schemas and eliminate slow lookup queries.",
            estimatedHours: 7,
            completionCriteria:
              "Connect PostgreSQL via Prisma/Drizzle with indexed lookup queries.",
            resources: [
              {
                title: "PostgreSQL Tutorial",
                url: "https://www.postgresqltutorial.com/",
                type: "tutorial",
              },
            ],
            completed: false,
          },
        ],
      },
      {
        id: "block-4",
        weekRange: "Weeks 7–8",
        milestoneTitle: "Full-Stack Capstone & Deployment",
        focusSkill: "Production Delivery",
        tasks: [
          {
            id: "fs-t5",
            title: "Deploy an AI-integrated full-stack capstone project",
            objective:
              "Combine frontend UX, secure backend API routes, and persistent storage on a live URL.",
            estimatedHours: 8,
            completionCriteria:
              "Live deployed link + documented README and resume impact bullet.",
            resources: [
              { title: "Vercel Docs", url: "https://vercel.com/docs", type: "docs" },
            ],
            completed: false,
          },
        ],
      },
    ],
    projects: [
      {
        id: "proj-fs-1",
        difficulty: "Beginner",
        title: "DevVault — Tagged Resource & Snippet Manager",
        description:
          "A fast developer bookmarking tool with tag filtering, search, and persistent storage.",
        techStack: ["TypeScript", "Next.js", "Tailwind CSS"],
        objectives: [
          "Build instant multi-tag search and filtering",
          "Persist user collections reliably across sessions",
        ],
        expectedOutcome: "A polished utility app demonstrating clean state and UI architecture.",
        resumeBullet:
          "Built DevVault, a full-stack developer resource manager in Next.js and TypeScript featuring multi-tag filtering and persistent storage.",
        built: false,
      },
      {
        id: "proj-fs-2",
        difficulty: "Intermediate",
        title: "API Pulse — Endpoint Health & Latency Monitor",
        description:
          "A full-stack service monitor that pings REST endpoints, logs status codes, and alerts on slow responses.",
        techStack: ["Next.js", "PostgreSQL", "REST APIs", "Prisma"],
        objectives: [
          "Design indexed SQL tables for historical latency logs",
          "Expose validated API routes for check configuration",
        ],
        expectedOutcome: "Demonstrates real backend API design and database indexing skills.",
        resumeBullet:
          "Engineered API Pulse using Next.js and PostgreSQL with indexed telemetry logs to monitor endpoint uptime and response latency.",
        built: false,
      },
      {
        id: "proj-fs-3",
        difficulty: "Advanced",
        title: "CollabBoard — Real-Time Sprint & Issue Tracker",
        description:
          "A role-based Kanban workspace with optimistic UI updates, audit logs, and AI task breakdown.",
        techStack: ["Next.js", "TypeScript", "PostgreSQL", "Gemini API"],
        objectives: [
          "Implement role-based permissions and optimistic state updates",
          "Integrate structured AI task generation on server routes",
        ],
        expectedOutcome: "Production-grade capstone ready for software engineering interviews.",
        resumeBullet:
          "Architected CollabBoard, a full-stack sprint tracker with PostgreSQL persistence, optimistic UI updates, and AI-assisted task decomposition.",
        built: false,
      },
    ],
  },
  secondaryCareer: {
    trackId: "aiml",
    roleTitle: "AI / ML Engineer",
    pinnedAt: now,
    latestAssessment: {
      takenAt: now,
      proficiencyScore: 40,
      stage: "Foundation Builder",
      skills: [
        {
          skill: "Python & NumPy/Pandas Data Handling",
          tier: "existing",
          whyItMatters: "Primary language for data manipulation, model training, and AI pipelines.",
          targetLevel: "Write clean vectorized NumPy/Pandas data pipelines",
          priority: 3,
        },
        {
          skill: "Applied ML & Model Evaluation",
          tier: "missing",
          whyItMatters: "Employers expect proper train/validation splits, metric selection, and overfitting control.",
          targetLevel: "Train and evaluate tabular and NLP baselines with scikit-learn",
          priority: 1,
        },
      ],
      reviews: [],
    },
    assessmentHistory: [{ takenAt: now, score: 40 }],
    roadmap: [
      {
        id: "ai-block-1",
        weekRange: "Weeks 1–3",
        milestoneTitle: "NumPy, Pandas & Exploratory Data Analysis",
        focusSkill: "Data Manipulation",
        tasks: [
          {
            id: "ai-t1",
            title: "Clean and analyze a real-world tabular dataset in Pandas",
            objective: "Handle missing values, feature distributions, and correlations.",
            estimatedHours: 6,
            completionCriteria: "Publish an annotated Jupyter notebook with 5 key visual findings.",
            resources: [
              { title: "Pandas User Guide", url: "https://pandas.pydata.org/docs/user_guide/", type: "docs" },
            ],
            completed: false,
          },
        ],
      },
      {
        id: "ai-block-2",
        weekRange: "Weeks 4–6",
        milestoneTitle: "Core ML Models & Evaluation Metrics",
        focusSkill: "Scikit-Learn & Validation",
        tasks: [
          {
            id: "ai-t2",
            title: "Train classification & regression baselines with cross-validation",
            objective: "Compare precision, recall, F1, and ROC-AUC across models.",
            estimatedHours: 8,
            completionCriteria: "Build an end-to-end scikit-learn Pipeline preventing data leakage.",
            resources: [
              { title: "Scikit-Learn Tutorials", url: "https://scikit-learn.org/stable/tutorial/", type: "docs" },
            ],
            completed: false,
          },
        ],
      },
    ],
    projects: [
      {
        id: "proj-ai-1",
        difficulty: "Beginner",
        title: "Placement & Skill Trend Explorer",
        description: "Interactive EDA dashboard uncovering skill demand across tech roles.",
        techStack: ["Python", "Pandas", "Streamlit"],
        objectives: ["Clean multi-source job datasets", "Visualize top skill correlations"],
        expectedOutcome: "Clean data storytelling portfolio piece.",
        resumeBullet:
          "Analyzed 5,000+ tech role postings in Python and Pandas to identify high-growth skill combinations.",
        built: false,
      },
    ],
  },
};

  // label week ranges from real task hours and the demo student's 10 hrs/week
  const hours = state.profile!.weeklyHours;
  state.primaryCareer!.roadmap = calibrateWeekRanges(state.primaryCareer!.roadmap, hours);
  state.secondaryCareer!.roadmap = calibrateWeekRanges(state.secondaryCareer!.roadmap, hours);
  return state;
}
