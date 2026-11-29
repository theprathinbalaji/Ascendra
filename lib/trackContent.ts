/**
 * Ascendra — per-track content library.
 *
 * Every one of the 6 career tracks has its own:
 *  - skill taxonomy (5 skills, ordered foundation → advanced)
 *  - diagnostic question bank (1 concept + 1 scenario question per skill)
 *  - roadmap modules (a "learn" and a "build" task per skill)
 *  - capstone + stretch task
 *  - three portfolio projects (Beginner / Intermediate / Advanced)
 *
 * This content powers the offline engine (lib/engine.ts) and is also used to
 * repair or top-up AI responses, so every track works with or without Gemini.
 *
 * To add a new track: add its id to `CareerTrackId` (types/career.ts), its
 * metadata to `CAREER_TRACKS` (lib/careers.ts), an avatar config in
 * components/RoleAvatar.tsx, and a `TrackContent` entry to `TRACK_CONTENT` below.
 */
import { CareerTrackId, PortfolioProject, ResourcePill } from "@/types/career";

export interface TrackSkill {
  id: string;
  name: string;
  /** lower-case tokens used to match profile skills / AI skill names */
  keywords: string[];
  whyItMatters: string;
  targetLevel: string;
}

export interface BankQuestion {
  id: string;
  type: "concept" | "scenario";
  skillId: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface ModuleTaskTemplate {
  kind: "learn" | "build";
  title: string;
  objective: string;
  estimatedHours: number;
  completionCriteria: string;
  resources: ResourcePill[];
}

export interface TrackModule {
  skillId: string;
  milestoneTitle: string;
  tasks: ModuleTaskTemplate[];
}

export interface TrackContent {
  trackId: CareerTrackId;
  /** words in a student's free-text interests that point to this track */
  interestKeywords: string[];
  skills: TrackSkill[];
  questions: BankQuestion[];
  modules: TrackModule[];
  capstone: { milestoneTitle: string; focusSkill: string; task: Omit<ModuleTaskTemplate, "kind"> };
  stretch: Omit<ModuleTaskTemplate, "kind">;
  projects: Omit<PortfolioProject, "built">[];
}

const docs = (title: string, url: string): ResourcePill => ({ title, url, type: "docs" });
const tut = (title: string, url: string): ResourcePill => ({ title, url, type: "tutorial" });
const prac = (title: string, url: string): ResourcePill => ({ title, url, type: "practice" });

// ---------------------------------------------------------------------------
// FULL-STACK
// ---------------------------------------------------------------------------
const FULLSTACK: TrackContent = {
  trackId: "fullstack",
  interestKeywords: ["web", "website", "app", "apps", "product", "frontend", "backend", "full stack", "fullstack", "ui", "ux", "design", "startup", "react", "javascript"],
  skills: [
    {
      id: "fs-web",
      name: "HTML, CSS & Responsive Layouts",
      keywords: ["html", "css", "tailwind", "responsive", "layout", "bootstrap", "sass"],
      whyItMatters: "Every product starts with accessible, responsive UI that works on phones and desktops alike.",
      targetLevel: "Build responsive Flexbox/Grid layouts that adapt cleanly from mobile to desktop",
    },
    {
      id: "fs-js",
      name: "JavaScript & TypeScript",
      keywords: ["javascript", "typescript", "js", "ts", "es6", "async"],
      whyItMatters: "Async JavaScript and strict TypeScript power both the browser and Node.js servers.",
      targetLevel: "Write typed, async/await-based modules with zero strict-mode errors",
    },
    {
      id: "fs-react",
      name: "React / Next.js Components & State",
      keywords: ["react", "next", "nextjs", "next.js", "vue", "angular", "component", "frontend", "state"],
      whyItMatters: "Modern product teams ship UIs as composable components with predictable state.",
      targetLevel: "Build multi-page Next.js apps with reusable components, hooks and persisted state",
    },
    {
      id: "fs-api",
      name: "REST APIs & Server Logic",
      keywords: ["node", "express", "api", "apis", "rest", "backend", "server", "http", "auth"],
      whyItMatters: "Full-stack roles require validated endpoints, authentication and clean error handling.",
      targetLevel: "Build authenticated CRUD APIs with correct HTTP status codes and validation",
    },
    {
      id: "fs-db",
      name: "Relational Databases & SQL",
      keywords: ["sql", "postgres", "postgresql", "mysql", "database", "databases", "prisma", "mongodb", "db"],
      whyItMatters: "Production apps depend on normalized data models, joins and indexed queries.",
      targetLevel: "Design multi-table PostgreSQL schemas and write indexed, joined queries",
    },
  ],
  questions: [
    {
      id: "fs-web-c", type: "concept", skillId: "fs-web",
      question: "Which CSS layout model is designed for arranging items along a single axis (a row OR a column)?",
      options: ["CSS Grid", "Flexbox", "Floats", "Table layout"],
      correctIndex: 1,
      explanation: "Flexbox is a one-dimensional layout model; CSS Grid handles rows and columns together.",
    },
    {
      id: "fs-web-s", type: "scenario", skillId: "fs-web",
      question: "A card grid looks fine on desktop but scrolls sideways on phones. What is the best first fix?",
      options: [
        "Set overflow: hidden on the body",
        "Hardcode the container to width: 1200px",
        "Use fluid widths (max-width: 100%) and a media query so cards wrap on small screens",
        "Zoom the viewport to 50% with a meta tag",
      ],
      correctIndex: 2,
      explanation: "Fluid sizing plus breakpoints lets the layout reflow instead of hiding or shrinking content.",
    },
    {
      id: "fs-js-c", type: "concept", skillId: "fs-js",
      question: "What does `await` do inside an async JavaScript function?",
      options: [
        "Blocks the entire browser thread until the promise settles",
        "Pauses only that async function until the promise settles, without blocking the event loop",
        "Turns the promise into a synchronous return value everywhere",
        "Runs the promise on a separate CPU thread",
      ],
      correctIndex: 1,
      explanation: "await suspends the current async function; other work on the event loop keeps running.",
    },
    {
      id: "fs-js-s", type: "scenario", skillId: "fs-js",
      question: "TypeScript reports `Object is possibly 'undefined'` on `user.profile.name`. What is the safest fix?",
      options: [
        "Cast user to any",
        "Turn off strict mode in tsconfig.json",
        "Wrap the line in try/catch",
        "Use optional chaining with a fallback: user.profile?.name ?? \"Guest\"",
      ],
      correctIndex: 3,
      explanation: "Optional chaining plus nullish coalescing handles the missing value explicitly and stays type-safe.",
    },
    {
      id: "fs-react-c", type: "concept", skillId: "fs-react",
      question: "Why does React need a stable `key` prop when rendering a list?",
      options: [
        "So React can match items between renders and update only what changed",
        "Keys make list items load faster from the network",
        "Keys are required for CSS styling of list items",
        "Keys encrypt list data in the DOM",
      ],
      correctIndex: 0,
      explanation: "Stable keys let React's reconciliation identify which items moved, changed or were removed.",
    },
    {
      id: "fs-react-s", type: "scenario", skillId: "fs-react",
      question: "A component calls setState inside useEffect with NO dependency array and the page freezes. Why?",
      options: [
        "useEffect cannot call setState",
        "The effect runs after every render, the state update causes another render — an infinite loop",
        "React batches the updates and drops them",
        "The browser blocks state updates in effects",
      ],
      correctIndex: 1,
      explanation: "Without a dependency array the effect re-runs on every render; updating state there re-renders forever.",
    },
    {
      id: "fs-api-c", type: "concept", skillId: "fs-api",
      question: "Which HTTP status code best indicates that a request succeeded and created a new resource?",
      options: ["200 OK", "201 Created", "204 No Content", "400 Bad Request"],
      correctIndex: 1,
      explanation: "201 Created signals that a new resource was created, typically after a POST.",
    },
    {
      id: "fs-api-s", type: "scenario", skillId: "fs-api",
      question: "Your API returns `200 OK` with `{ \"error\": \"not found\" }` when a record doesn't exist. What should it return?",
      options: [
        "500 Internal Server Error",
        "302 Found redirect to the homepage",
        "404 Not Found with a JSON error body",
        "200 OK is correct because the server responded",
      ],
      correctIndex: 2,
      explanation: "Status codes are part of the API contract; clients and monitoring rely on 404 for missing resources.",
    },
    {
      id: "fs-db-c", type: "concept", skillId: "fs-db",
      question: "Which SQL clause combines rows from two tables based on a related column?",
      options: ["GROUP BY", "UNION", "ORDER BY", "JOIN"],
      correctIndex: 3,
      explanation: "JOIN matches rows across tables using a related key such as orders.user_id = users.id.",
    },
    {
      id: "fs-db-s", type: "scenario", skillId: "fs-db",
      question: "A dashboard query takes 4 seconds because a WHERE filter runs on an unindexed email column across 2M rows. Fastest first fix?",
      options: [
        "Switch the API from JSON to XML",
        "Add a B-tree index on the email column",
        "Increase the frontend timeout to 10s",
        "Store all users in browser localStorage",
      ],
      correctIndex: 1,
      explanation: "Indexing frequently filtered columns avoids full-table scans and cuts query latency dramatically.",
    },
  ],
  modules: [
    {
      skillId: "fs-web",
      milestoneTitle: "Responsive Layout Foundations",
      tasks: [
        {
          kind: "learn",
          title: "Learn Flexbox, Grid and mobile-first breakpoints",
          objective: "Understand one- vs two-dimensional layout and how media queries reflow content.",
          estimatedHours: 4,
          completionCriteria: "Finish Flexbox Froggy and rebuild one landing section with Grid.",
          resources: [
            docs("MDN — Flexbox", "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_flexible_box_layout"),
            tut("web.dev — Learn Responsive Design", "https://web.dev/learn/design"),
            prac("Flexbox Froggy", "https://flexboxfroggy.com/"),
          ],
        },
        {
          kind: "build",
          title: "Ship a responsive, accessible portfolio page",
          objective: "Apply semantic HTML, fluid layout and accessible colour contrast on a real page.",
          estimatedHours: 5,
          completionCriteria: "Deployed page scores 90+ on Lighthouse accessibility and works at 360px width.",
          resources: [
            docs("MDN — Semantic HTML", "https://developer.mozilla.org/en-US/docs/Glossary/Semantics"),
            docs("Tailwind CSS Docs", "https://tailwindcss.com/docs"),
          ],
        },
      ],
    },
    {
      skillId: "fs-js",
      milestoneTitle: "Modern JavaScript & TypeScript",
      tasks: [
        {
          kind: "learn",
          title: "Master async/await, modules and core TypeScript types",
          objective: "Get comfortable with promises, destructuring, generics and strict null checks.",
          estimatedHours: 5,
          completionCriteria: "Complete the javascript.info async chapter and 5 TypeScript Exercism exercises.",
          resources: [
            tut("javascript.info — Promises & async", "https://javascript.info/async"),
            docs("TypeScript Handbook", "https://www.typescriptlang.org/docs/handbook/intro.html"),
            prac("Exercism — TypeScript", "https://exercism.org/tracks/typescript"),
          ],
        },
        {
          kind: "build",
          title: "Build a typed data-fetching utility with error handling",
          objective: "Wrap fetch in a typed helper that handles loading, errors and retries.",
          estimatedHours: 4,
          completionCriteria: "Utility used in a small app with zero `any` and strict mode enabled.",
          resources: [
            docs("MDN — Using Fetch", "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch"),
          ],
        },
      ],
    },
    {
      skillId: "fs-react",
      milestoneTitle: "Component Architecture & State",
      tasks: [
        {
          kind: "learn",
          title: "Learn React components, hooks and the Next.js App Router",
          objective: "Understand props, state, effects, and server vs client components.",
          estimatedHours: 5,
          completionCriteria: "Finish the react.dev 'Describing the UI' and 'Adding Interactivity' sections.",
          resources: [
            docs("React — Learn", "https://react.dev/learn"),
            tut("Next.js Learn Course", "https://nextjs.org/learn"),
          ],
        },
        {
          kind: "build",
          title: "Build typed React components with persistent client state",
          objective: "Structure reusable UI cards and keep state across reloads with localStorage.",
          estimatedHours: 5,
          completionCriteria: "A multi-step form whose progress survives a page refresh, with zero TS errors.",
          resources: [
            docs("React — Managing State", "https://react.dev/learn/managing-state"),
            docs("TypeScript Handbook", "https://www.typescriptlang.org/docs/handbook/intro.html"),
          ],
        },
      ],
    },
    {
      skillId: "fs-api",
      milestoneTitle: "Backend APIs & Server Validation",
      tasks: [
        {
          kind: "learn",
          title: "Learn HTTP semantics, routing and input validation",
          objective: "Understand methods, status codes, auth headers and schema validation.",
          estimatedHours: 4,
          completionCriteria: "Write a one-page cheat sheet of status codes you will use and why.",
          resources: [
            docs("MDN — HTTP Status Codes", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Status"),
            docs("Express — Routing", "https://expressjs.com/en/guide/routing.html"),
          ],
        },
        {
          kind: "build",
          title: "Build validated REST endpoints with structured JSON errors",
          objective: "Create server routes that validate payloads and return clean 200/201/400/404 codes.",
          estimatedHours: 6,
          completionCriteria: "4 CRUD routes tested with invalid inputs in Postman or Thunder Client.",
          resources: [
            docs("Next.js Route Handlers", "https://nextjs.org/docs/app/building-your-application/routing/route-handlers"),
            docs("Zod Validation", "https://zod.dev/"),
          ],
        },
      ],
    },
    {
      skillId: "fs-db",
      milestoneTitle: "Databases, Indexing & Persistence",
      tasks: [
        {
          kind: "learn",
          title: "Learn SQL joins, constraints and indexing",
          objective: "Practice SELECT/JOIN/GROUP BY and understand when an index helps.",
          estimatedHours: 4,
          completionCriteria: "Complete all SQLBolt lessons.",
          resources: [
            prac("SQLBolt", "https://sqlbolt.com/"),
            tut("PostgreSQL Tutorial", "https://www.postgresqltutorial.com/"),
            docs("Use The Index, Luke", "https://use-the-index-luke.com/"),
          ],
        },
        {
          kind: "build",
          title: "Model relational tables and add query indexes",
          objective: "Design one-to-many schemas and eliminate slow lookup queries.",
          estimatedHours: 6,
          completionCriteria: "PostgreSQL connected via Prisma/Drizzle with an indexed lookup query.",
          resources: [
            docs("Prisma Docs", "https://www.prisma.io/docs"),
          ],
        },
      ],
    },
  ],
  capstone: {
    milestoneTitle: "Full-Stack Capstone & Deployment",
    focusSkill: "Production Delivery",
    task: {
      title: "Deploy a full-stack capstone with auth, database and a live URL",
      objective: "Combine frontend UX, validated API routes and persistent storage in one deployed app.",
      estimatedHours: 8,
      completionCriteria: "Live deployed link, documented README and a measurable resume bullet.",
      resources: [docs("Vercel Docs", "https://vercel.com/docs"), prac("GitHub Skills", "https://skills.github.com/")],
    },
  },
  stretch: {
    title: "Add real-time updates and end-to-end tests to your app",
    objective: "Push beyond CRUD with optimistic UI, websockets/SSE and Playwright tests.",
    estimatedHours: 6,
    completionCriteria: "One real-time feature plus 5 passing Playwright tests in CI.",
    resources: [docs("Playwright Docs", "https://playwright.dev/docs/intro")],
  },
  projects: [
    {
      id: "fs-proj-1", difficulty: "Beginner",
      title: "DevVault — Tagged Resource & Snippet Manager",
      description: "A fast developer bookmarking tool with tag filtering, search and persistent storage.",
      techStack: ["TypeScript", "Next.js", "Tailwind CSS"],
      objectives: ["Build instant multi-tag search and filtering", "Persist user collections reliably across sessions"],
      expectedOutcome: "A polished utility app demonstrating clean state and UI architecture.",
      resumeBullet: "Built DevVault, a Next.js + TypeScript resource manager with multi-tag filtering and persistent storage used to organise 200+ snippets.",
    },
    {
      id: "fs-proj-2", difficulty: "Intermediate",
      title: "API Pulse — Endpoint Health & Latency Monitor",
      description: "A full-stack monitor that pings REST endpoints, logs status codes and flags slow responses.",
      techStack: ["Next.js", "PostgreSQL", "Prisma", "REST APIs"],
      objectives: ["Design indexed SQL tables for latency history", "Expose validated API routes for check configuration"],
      expectedOutcome: "Demonstrates real backend API design and database indexing skills.",
      resumeBullet: "Engineered API Pulse with Next.js and PostgreSQL, using indexed telemetry tables to track uptime and p95 latency across 25+ endpoints.",
    },
    {
      id: "fs-proj-3", difficulty: "Advanced",
      title: "CollabBoard — Real-Time Sprint & Issue Tracker",
      description: "A role-based Kanban workspace with optimistic updates, audit logs and AI task breakdown.",
      techStack: ["Next.js", "TypeScript", "PostgreSQL", "WebSockets"],
      objectives: ["Implement role-based permissions and optimistic UI", "Stream board updates to all collaborators in real time"],
      expectedOutcome: "A production-grade capstone ready for software engineering interviews.",
      resumeBullet: "Architected CollabBoard, a real-time sprint tracker with RBAC, optimistic UI and PostgreSQL audit logs, cutting update latency to under 100ms.",
    },
  ],
};

// ---------------------------------------------------------------------------
// AI / ML
// ---------------------------------------------------------------------------
const AIML: TrackContent = {
  trackId: "aiml",
  interestKeywords: ["ai", "artificial intelligence", "machine learning", "ml", "deep learning", "llm", "chatbot", "nlp", "computer vision", "neural", "genai", "automation", "research", "robotics"],
  skills: [
    {
      id: "ai-python",
      name: "Python & NumPy/Pandas Data Handling",
      keywords: ["python", "numpy", "pandas", "jupyter", "scripting"],
      whyItMatters: "Python is the language of model training, data pipelines and AI tooling.",
      targetLevel: "Write clean, vectorized NumPy/Pandas pipelines for real datasets",
    },
    {
      id: "ai-math",
      name: "Linear Algebra & Probability for ML",
      keywords: ["math", "maths", "linear algebra", "statistics", "probability", "calculus", "stats"],
      whyItMatters: "Vectors, gradients and probability explain why models learn — and why they fail.",
      targetLevel: "Reason about vectors, matrix ops, gradients and Bayes' rule in ML contexts",
    },
    {
      id: "ai-ml",
      name: "Applied ML & Model Evaluation",
      keywords: ["machine learning", "ml", "scikit", "sklearn", "scikit-learn", "model", "evaluation", "classification", "regression"],
      whyItMatters: "Employers expect proper validation splits, metric choice and overfitting control.",
      targetLevel: "Train and evaluate baselines with cross-validation and the right metrics",
    },
    {
      id: "ai-dl",
      name: "Deep Learning with PyTorch",
      keywords: ["pytorch", "tensorflow", "deep learning", "neural", "keras", "cnn", "transformer"],
      whyItMatters: "Most modern AI systems are neural networks trained with frameworks like PyTorch.",
      targetLevel: "Write and debug a full PyTorch training loop on GPU",
    },
    {
      id: "ai-llm",
      name: "LLMs, Embeddings & RAG",
      keywords: ["llm", "llms", "rag", "langchain", "nlp", "gpt", "gemini", "embeddings", "genai", "prompt", "vector"],
      whyItMatters: "Industry AI roles now centre on grounding LLMs with retrieval and evaluation.",
      targetLevel: "Ship a RAG app with chunking, embeddings, retrieval and answer evaluation",
    },
  ],
  questions: [
    {
      id: "ai-python-c", type: "concept", skillId: "ai-python",
      question: "In Pandas, what does `df.isna().sum()` return?",
      options: [
        "The total number of rows in the DataFrame",
        "The count of missing values in each column",
        "The sum of all numeric values",
        "A DataFrame with missing rows removed",
      ],
      correctIndex: 1,
      explanation: "isna() marks missing cells as True; sum() counts the Trues per column.",
    },
    {
      id: "ai-python-s", type: "scenario", skillId: "ai-python",
      question: "A Python for-loop over 1 million NumPy array elements is painfully slow. Best fix?",
      options: [
        "Convert the array to a Python list first",
        "Add more print statements to find the slow line",
        "Use vectorized NumPy operations on the whole array",
        "Run the loop inside a try/except block",
      ],
      correctIndex: 2,
      explanation: "Vectorized operations run in optimized C, typically 10–100× faster than Python loops.",
    },
    {
      id: "ai-math-c", type: "concept", skillId: "ai-math",
      question: "The dot product of two non-zero vectors is 0. What does that mean geometrically?",
      options: ["They point in the same direction", "They are orthogonal (perpendicular)", "They have equal length", "One is the negative of the other"],
      correctIndex: 1,
      explanation: "a·b = |a||b|cosθ, so a zero dot product with non-zero vectors means θ = 90°.",
    },
    {
      id: "ai-math-s", type: "scenario", skillId: "ai-math",
      question: "A test is 99% accurate, but the disease affects only 1 in 10,000 people. Someone tests positive. What is most likely?",
      options: [
        "They almost certainly have the disease",
        "There is exactly a 99% chance they are sick",
        "It is still most likely a false positive because the base rate is so low",
        "The test result carries no information",
      ],
      correctIndex: 2,
      explanation: "By Bayes' rule, false positives from the huge healthy population outnumber true positives.",
    },
    {
      id: "ai-ml-c", type: "concept", skillId: "ai-ml",
      question: "Training accuracy is 99% but validation accuracy is 70%. What does this indicate?",
      options: ["Underfitting", "Overfitting", "Perfect generalization", "A data-loading bug only"],
      correctIndex: 1,
      explanation: "A large train/validation gap means the model memorised training data instead of generalizing.",
    },
    {
      id: "ai-ml-s", type: "scenario", skillId: "ai-ml",
      question: "Only 0.5% of transactions in your fraud dataset are fraud. Which metric is most informative?",
      options: ["Plain accuracy", "Precision and recall (or PR-AUC) for the fraud class", "Training loss", "Number of epochs"],
      correctIndex: 1,
      explanation: "A model predicting 'never fraud' scores 99.5% accuracy; precision/recall expose that failure.",
    },
    {
      id: "ai-dl-c", type: "concept", skillId: "ai-dl",
      question: "In a PyTorch training loop, why do you call `optimizer.zero_grad()` every step?",
      options: [
        "It resets the model weights to zero",
        "Gradients accumulate by default, so they must be cleared before the next backward pass",
        "It lowers the learning rate",
        "It moves the model to the GPU",
      ],
      correctIndex: 1,
      explanation: "PyTorch adds new gradients to existing .grad values; without zeroing, updates are wrong.",
    },
    {
      id: "ai-dl-s", type: "scenario", skillId: "ai-dl",
      question: "Your training loss becomes NaN after a few iterations. What should you try first?",
      options: [
        "Train for more epochs",
        "Lower the learning rate and check for exploding gradients",
        "Remove the validation set",
        "Increase the batch size to the full dataset",
      ],
      correctIndex: 1,
      explanation: "NaNs usually come from too-large updates; a smaller LR or gradient clipping stabilises training.",
    },
    {
      id: "ai-llm-c", type: "concept", skillId: "ai-llm",
      question: "What is the main purpose of embeddings in a RAG system?",
      options: [
        "To compress the LLM so it runs faster",
        "To represent text as vectors so semantically similar chunks can be retrieved",
        "To encrypt user prompts",
        "To translate prompts into English",
      ],
      correctIndex: 1,
      explanation: "Embeddings map meaning into vector space so a query can find the most relevant documents.",
    },
    {
      id: "ai-llm-s", type: "scenario", skillId: "ai-llm",
      question: "Your support chatbot confidently invents facts about company policies. Best fix?",
      options: [
        "Raise the temperature for more creativity",
        "Ground answers with RAG over the policy documents and require citing retrieved context",
        "Make the system prompt longer",
        "Switch to a smaller model",
      ],
      correctIndex: 1,
      explanation: "Retrieval grounding plus citations reduces hallucination and makes answers verifiable.",
    },
  ],
  modules: [
    {
      skillId: "ai-python",
      milestoneTitle: "NumPy, Pandas & Exploratory Data Analysis",
      tasks: [
        {
          kind: "learn",
          title: "Learn NumPy arrays, broadcasting and Pandas basics",
          objective: "Practice vectorized operations, indexing, groupby and handling missing values.",
          estimatedHours: 4,
          completionCriteria: "Complete Kaggle Learn: Pandas (all lessons).",
          resources: [
            docs("NumPy — Absolute Beginners", "https://numpy.org/doc/stable/user/absolute_beginners.html"),
            prac("Kaggle Learn — Pandas", "https://www.kaggle.com/learn/pandas"),
          ],
        },
        {
          kind: "build",
          title: "Clean and analyze a real-world tabular dataset in Pandas",
          objective: "Handle missing values, feature distributions and correlations end to end.",
          estimatedHours: 5,
          completionCriteria: "Publish an annotated notebook with 5 key visual findings.",
          resources: [docs("Pandas User Guide", "https://pandas.pydata.org/docs/user_guide/index.html")],
        },
      ],
    },
    {
      skillId: "ai-math",
      milestoneTitle: "Math Intuition for Machine Learning",
      tasks: [
        {
          kind: "learn",
          title: "Build intuition for vectors, matrices and gradients",
          objective: "Understand dot products, matrix multiplication and what a gradient means.",
          estimatedHours: 4,
          completionCriteria: "Watch the Essence of Linear Algebra series and summarise each chapter in 3 lines.",
          resources: [
            tut("3Blue1Brown — Linear Algebra", "https://www.3blue1brown.com/topics/linear-algebra"),
            tut("Khan Academy — Statistics & Probability", "https://www.khanacademy.org/math/statistics-probability"),
          ],
        },
        {
          kind: "build",
          title: "Implement linear regression with gradient descent from scratch",
          objective: "Translate the math into NumPy code and plot the loss curve.",
          estimatedHours: 4,
          completionCriteria: "From-scratch model matches scikit-learn's coefficients within 1%.",
          resources: [docs("Google ML Crash Course", "https://developers.google.com/machine-learning/crash-course")],
        },
      ],
    },
    {
      skillId: "ai-ml",
      milestoneTitle: "Core ML Models & Evaluation Metrics",
      tasks: [
        {
          kind: "learn",
          title: "Learn train/validation splits, cross-validation and metrics",
          objective: "Know when to use accuracy, precision, recall, F1, ROC-AUC and RMSE.",
          estimatedHours: 4,
          completionCriteria: "Finish Kaggle Learn: Intro to Machine Learning.",
          resources: [
            prac("Kaggle — Intro to ML", "https://www.kaggle.com/learn/intro-to-machine-learning"),
            docs("scikit-learn User Guide", "https://scikit-learn.org/stable/user_guide.html"),
          ],
        },
        {
          kind: "build",
          title: "Train classification baselines with a leak-free Pipeline",
          objective: "Compare models with cross-validation and report precision/recall/F1.",
          estimatedHours: 6,
          completionCriteria: "End-to-end scikit-learn Pipeline with a metrics comparison table.",
          resources: [docs("scikit-learn — Pipelines", "https://scikit-learn.org/stable/modules/compose.html")],
        },
      ],
    },
    {
      skillId: "ai-dl",
      milestoneTitle: "Neural Networks with PyTorch",
      tasks: [
        {
          kind: "learn",
          title: "Learn tensors, autograd and the PyTorch training loop",
          objective: "Understand forward pass, loss, backward pass and optimizer steps.",
          estimatedHours: 5,
          completionCriteria: "Complete the official 'Learn the Basics' PyTorch tutorial.",
          resources: [
            tut("PyTorch — Learn the Basics", "https://pytorch.org/tutorials/beginner/basics/intro.html"),
            tut("fast.ai Practical Deep Learning", "https://course.fast.ai/"),
          ],
        },
        {
          kind: "build",
          title: "Train and tune an image classifier on GPU",
          objective: "Use a pretrained CNN, data augmentation and early stopping.",
          estimatedHours: 6,
          completionCriteria: "Model beats a baseline by 10%+ with training curves in the README.",
          resources: [docs("Google Colab", "https://colab.research.google.com/")],
        },
      ],
    },
    {
      skillId: "ai-llm",
      milestoneTitle: "LLM Apps, Embeddings & RAG",
      tasks: [
        {
          kind: "learn",
          title: "Learn transformers, embeddings and retrieval-augmented generation",
          objective: "Understand tokenization, context windows, chunking and vector search.",
          estimatedHours: 4,
          completionCriteria: "Finish the first 3 chapters of the Hugging Face LLM course.",
          resources: [
            tut("Hugging Face LLM Course", "https://huggingface.co/learn/llm-course"),
            docs("Gemini API Docs", "https://ai.google.dev/gemini-api/docs"),
          ],
        },
        {
          kind: "build",
          title: "Build a RAG Q&A app over your own documents",
          objective: "Chunk, embed, retrieve and answer with citations, then evaluate answer quality.",
          estimatedHours: 6,
          completionCriteria: "App answers 10 test questions with cited sources and a measured hit rate.",
          resources: [docs("LangChain — RAG Tutorial", "https://python.langchain.com/docs/tutorials/rag/")],
        },
      ],
    },
  ],
  capstone: {
    milestoneTitle: "MLOps Capstone & Deployment",
    focusSkill: "Production ML",
    task: {
      title: "Deploy a model behind an API with monitoring",
      objective: "Serve your best model with FastAPI in Docker and log predictions for drift checks.",
      estimatedHours: 8,
      completionCriteria: "Public endpoint, Dockerfile, README with latency and accuracy numbers.",
      resources: [docs("FastAPI Docs", "https://fastapi.tiangolo.com/"), docs("Docker — Get Started", "https://docs.docker.com/get-started/")],
    },
  },
  stretch: {
    title: "Fine-tune a small open model and compare it with prompting",
    objective: "Run a LoRA fine-tune and benchmark it against a prompted baseline.",
    estimatedHours: 7,
    completionCriteria: "Evaluation table comparing fine-tuned vs prompted performance.",
    resources: [docs("Hugging Face PEFT", "https://huggingface.co/docs/peft/index")],
  },
  projects: [
    {
      id: "ai-proj-1", difficulty: "Beginner",
      title: "Placement & Skill Trend Explorer",
      description: "An interactive EDA dashboard uncovering skill demand across tech roles.",
      techStack: ["Python", "Pandas", "Streamlit"],
      objectives: ["Clean multi-source job datasets", "Visualize top skill correlations"],
      expectedOutcome: "A clean data-storytelling portfolio piece.",
      resumeBullet: "Analyzed 5,000+ tech job postings with Python and Pandas to surface high-growth skill combinations in an interactive Streamlit dashboard.",
    },
    {
      id: "ai-proj-2", difficulty: "Intermediate",
      title: "Resume–Job Match Scorer",
      description: "A model that scores how well a resume fits a job description using embeddings.",
      techStack: ["Python", "scikit-learn", "Sentence Transformers", "FastAPI"],
      objectives: ["Compare TF-IDF and embedding similarity baselines", "Serve predictions through a REST API"],
      expectedOutcome: "Demonstrates applied NLP, evaluation and model serving.",
      resumeBullet: "Built a resume–job matching API using sentence embeddings, improving top-5 match precision by 30% over a TF-IDF baseline.",
    },
    {
      id: "ai-proj-3", difficulty: "Advanced",
      title: "Campus Policy RAG Assistant",
      description: "A retrieval-augmented chatbot answering questions from university documents with citations.",
      techStack: ["Python", "PyTorch", "Vector DB", "Gemini API", "Docker"],
      objectives: ["Build chunking, embedding and retrieval pipeline", "Evaluate groundedness and deploy with monitoring"],
      expectedOutcome: "A production-style GenAI system ready for AI engineering interviews.",
      resumeBullet: "Shipped a RAG assistant over 300+ policy PDFs with cited answers, reaching 85% answer groundedness on a 50-question eval set.",
    },
  ],
};

// ---------------------------------------------------------------------------
// CYBERSECURITY
// ---------------------------------------------------------------------------
const CYBER: TrackContent = {
  trackId: "cybersecurity",
  interestKeywords: ["security", "cyber", "cybersecurity", "hacking", "ethical hacking", "pentest", "ctf", "privacy", "defense", "forensics", "network", "networking", "linux"],
  skills: [
    {
      id: "sec-net",
      name: "Networking Fundamentals (TCP/IP, DNS, Ports)",
      keywords: ["networking", "network", "tcp", "ip", "dns", "ccna", "ports", "osi"],
      whyItMatters: "You cannot defend traffic you don't understand — every attack travels over a network.",
      targetLevel: "Explain the TCP/IP stack and read a packet capture confidently",
    },
    {
      id: "sec-linux",
      name: "Linux & Command Line",
      keywords: ["linux", "bash", "shell", "unix", "command line", "terminal", "ubuntu", "kali"],
      whyItMatters: "Servers, security tools and incident evidence mostly live on Linux.",
      targetLevel: "Navigate, manage permissions and investigate processes from the terminal",
    },
    {
      id: "sec-web",
      name: "Web Security & OWASP Top 10",
      keywords: ["owasp", "web security", "burp", "xss", "sql injection", "pentest", "pentesting", "bug bounty", "web"],
      whyItMatters: "Web apps are the most common attack surface for real-world breaches.",
      targetLevel: "Find and remediate injection, XSS and broken access control in a lab app",
    },
    {
      id: "sec-ops",
      name: "SIEM, Logs & Incident Response",
      keywords: ["siem", "splunk", "soc", "logs", "incident", "wireshark", "monitoring", "blue team", "elk"],
      whyItMatters: "Analyst roles are about detecting, triaging and containing attacks from telemetry.",
      targetLevel: "Write detection searches and run an incident through the NIST response lifecycle",
    },
    {
      id: "sec-threat",
      name: "Threat Modeling & Cryptography Basics",
      keywords: ["threat", "threat modeling", "crypto", "cryptography", "risk", "encryption", "stride", "security"],
      whyItMatters: "Good security starts at design time with the right threats and correct crypto choices.",
      targetLevel: "Produce a STRIDE threat model and choose correct hashing/encryption primitives",
    },
  ],
  questions: [
    {
      id: "sec-net-c", type: "concept", skillId: "sec-net",
      question: "Which TCP port does HTTPS use by default?",
      options: ["21", "80", "443", "3389"],
      correctIndex: 2,
      explanation: "HTTPS defaults to 443; 80 is plain HTTP, 21 is FTP and 3389 is RDP.",
    },
    {
      id: "sec-net-s", type: "scenario", skillId: "sec-net",
      question: "Users can reach a website by its IP address but not by its domain name. Which service is most likely failing?",
      options: ["DHCP", "DNS", "TLS", "ARP"],
      correctIndex: 1,
      explanation: "DNS resolves names to IPs; if IP access works but names fail, resolution is broken.",
    },
    {
      id: "sec-linux-c", type: "concept", skillId: "sec-linux",
      question: "What does `chmod 600 secrets.txt` do?",
      options: [
        "Makes the file readable by everyone",
        "Gives the owner read/write access and nobody else any access",
        "Deletes the file after 600 seconds",
        "Makes the file executable by the group",
      ],
      correctIndex: 1,
      explanation: "6 = read+write for the owner; 0 and 0 remove all access for group and others.",
    },
    {
      id: "sec-linux-s", type: "scenario", skillId: "sec-linux",
      question: "You need to find which process is listening on port 8080 on a Linux server. Which command helps most?",
      options: ["ls -la /var", "ss -tulpn | grep 8080", "chmod 8080", "ping localhost:8080"],
      correctIndex: 1,
      explanation: "ss -tulpn lists listening sockets with the owning process; grep narrows to port 8080.",
    },
    {
      id: "sec-web-c", type: "concept", skillId: "sec-web",
      question: "Which practice primarily prevents SQL injection?",
      options: [
        "Hiding error messages",
        "Using HTTPS",
        "Parameterized queries / prepared statements",
        "Minifying JavaScript",
      ],
      correctIndex: 2,
      explanation: "Parameterized queries keep user input as data so it can never change the SQL structure.",
    },
    {
      id: "sec-web-s", type: "scenario", skillId: "sec-web",
      question: "A comment field renders user input as raw HTML, and an injected script runs in other users' browsers. What is this?",
      options: ["CSRF", "Stored XSS", "SSRF", "Clickjacking"],
      correctIndex: 1,
      explanation: "Saved input executing as script for other visitors is stored cross-site scripting.",
    },
    {
      id: "sec-ops-c", type: "concept", skillId: "sec-ops",
      question: "What is the primary job of a SIEM?",
      options: [
        "Encrypt all company traffic",
        "Collect and correlate logs from many sources to detect and alert on suspicious activity",
        "Replace the firewall",
        "Patch operating systems automatically",
      ],
      correctIndex: 1,
      explanation: "A SIEM centralises telemetry and correlates events into detections analysts can triage.",
    },
    {
      id: "sec-ops-s", type: "scenario", skillId: "sec-ops",
      question: "The SIEM shows 500 failed SSH logins in 2 minutes from one IP, then a successful login. Best first response?",
      options: [
        "Ignore it — the login eventually succeeded",
        "Treat it as a likely brute-force compromise: contain the host, block the IP and investigate the session",
        "Reboot the server and close the ticket",
        "Email the attacker",
      ],
      correctIndex: 1,
      explanation: "A success after a burst of failures suggests a compromised credential — contain first, then investigate.",
    },
    {
      id: "sec-threat-c", type: "concept", skillId: "sec-threat",
      question: "What is the correct way to store user passwords?",
      options: [
        "Encrypted with AES using a key in the code",
        "Plain text in a restricted table",
        "A salted, deliberately slow hash such as bcrypt or Argon2",
        "MD5 hash without salt",
      ],
      correctIndex: 2,
      explanation: "Slow salted hashes resist offline cracking; encryption is reversible and MD5 is far too fast.",
    },
    {
      id: "sec-threat-s", type: "scenario", skillId: "sec-threat",
      question: "In the STRIDE model, an attacker modifying API requests in transit falls under which category?",
      options: ["Spoofing", "Tampering", "Repudiation", "Denial of Service"],
      correctIndex: 1,
      explanation: "Unauthorised modification of data is Tampering; TLS and message integrity checks mitigate it.",
    },
  ],
  modules: [
    {
      skillId: "sec-net",
      milestoneTitle: "Networking for Defenders",
      tasks: [
        {
          kind: "learn",
          title: "Learn the TCP/IP model, DNS, HTTP and common ports",
          objective: "Understand how packets move and which protocols attackers abuse.",
          estimatedHours: 4,
          completionCriteria: "Explain the 3-way handshake and DNS resolution in your own notes.",
          resources: [
            tut("Cloudflare Learning Center", "https://www.cloudflare.com/learning/"),
            prac("TryHackMe — Pre-Security path", "https://tryhackme.com/"),
          ],
        },
        {
          kind: "build",
          title: "Capture and analyze traffic with Wireshark",
          objective: "Identify DNS, TCP handshakes and plaintext credentials in a capture.",
          estimatedHours: 4,
          completionCriteria: "A short write-up of 5 findings from a packet capture.",
          resources: [docs("Wireshark User's Guide", "https://www.wireshark.org/docs/wsug_html_chunked/")],
        },
      ],
    },
    {
      skillId: "sec-linux",
      milestoneTitle: "Linux Command Line & Permissions",
      tasks: [
        {
          kind: "learn",
          title: "Learn Linux filesystem, permissions, processes and logs",
          objective: "Get fluent with chmod, ps, ss, grep, journalctl and log locations.",
          estimatedHours: 4,
          completionCriteria: "Complete Linux Journey's Command Line and Permissions sections.",
          resources: [tut("Linux Journey", "https://linuxjourney.com/")],
        },
        {
          kind: "build",
          title: "Clear OverTheWire Bandit levels 0–15",
          objective: "Practice real terminal problem solving under constraints.",
          estimatedHours: 5,
          completionCriteria: "Bandit level 15 reached with notes on each technique used.",
          resources: [prac("OverTheWire — Bandit", "https://overthewire.org/wargames/bandit/")],
        },
      ],
    },
    {
      skillId: "sec-web",
      milestoneTitle: "Web App Security & OWASP Top 10",
      tasks: [
        {
          kind: "learn",
          title: "Study the OWASP Top 10 with real examples",
          objective: "Understand injection, XSS, broken access control and SSRF.",
          estimatedHours: 4,
          completionCriteria: "One-page summary of each Top 10 risk with a mitigation.",
          resources: [docs("OWASP Top 10", "https://owasp.org/www-project-top-ten/")],
        },
        {
          kind: "build",
          title: "Exploit and patch vulnerabilities in PortSwigger labs",
          objective: "Solve SQLi, XSS and access-control labs using Burp Suite.",
          estimatedHours: 6,
          completionCriteria: "10 apprentice-level labs solved with remediation notes.",
          resources: [prac("PortSwigger Web Security Academy", "https://portswigger.net/web-security")],
        },
      ],
    },
    {
      skillId: "sec-ops",
      milestoneTitle: "Detection, SIEM & Incident Response",
      tasks: [
        {
          kind: "learn",
          title: "Learn log sources, SIEM searches and the IR lifecycle",
          objective: "Understand preparation, detection, containment, eradication and recovery.",
          estimatedHours: 4,
          completionCriteria: "Complete a free Splunk fundamentals course.",
          resources: [
            tut("Splunk Free Training", "https://www.splunk.com/en_us/training/free-courses/overview.html"),
            docs("NIST SP 800-61 Incident Handling", "https://csrc.nist.gov/pubs/sp/800/61/r2/final"),
          ],
        },
        {
          kind: "build",
          title: "Investigate a simulated breach and write an incident report",
          objective: "Triage alerts, build a timeline and recommend containment steps.",
          estimatedHours: 5,
          completionCriteria: "Incident report with timeline, IOCs and lessons learned.",
          resources: [prac("Blue Team Labs Online", "https://blueteamlabs.online/")],
        },
      ],
    },
    {
      skillId: "sec-threat",
      milestoneTitle: "Threat Modeling & Applied Crypto",
      tasks: [
        {
          kind: "learn",
          title: "Learn STRIDE threat modeling and crypto building blocks",
          objective: "Know hashing vs encryption, TLS basics and how to enumerate threats.",
          estimatedHours: 3,
          completionCriteria: "Explain when to use bcrypt, AES-GCM and TLS in your notes.",
          resources: [
            docs("OWASP Threat Modeling", "https://owasp.org/www-community/Threat_Modeling"),
            docs("OWASP Password Storage Cheat Sheet", "https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html"),
          ],
        },
        {
          kind: "build",
          title: "Threat-model a real app and propose mitigations",
          objective: "Draw a data-flow diagram and list STRIDE threats with fixes.",
          estimatedHours: 4,
          completionCriteria: "Threat model document with at least 10 prioritised threats.",
          resources: [docs("OWASP Threat Dragon", "https://owasp.org/www-project-threat-dragon/")],
        },
      ],
    },
  ],
  capstone: {
    milestoneTitle: "Security Capstone & Portfolio",
    focusSkill: "End-to-End Security Assessment",
    task: {
      title: "Run a full security assessment on a lab environment",
      objective: "Scan, exploit, detect and report on an intentionally vulnerable target.",
      estimatedHours: 8,
      completionCriteria: "Professional pentest-style report published on GitHub.",
      resources: [prac("TryHackMe", "https://tryhackme.com/"), docs("OWASP Juice Shop", "https://owasp.org/www-project-juice-shop/")],
    },
  },
  stretch: {
    title: "Compete in a CTF and publish write-ups",
    objective: "Sharpen offensive and forensic skills under time pressure.",
    estimatedHours: 6,
    completionCriteria: "Write-ups for 5 solved CTF challenges.",
    resources: [prac("picoCTF", "https://picoctf.org/")],
  },
  projects: [
    {
      id: "sec-proj-1", difficulty: "Beginner",
      title: "Home Lab Network Scanner & Port Auditor",
      description: "A Python tool that scans a lab network, lists open ports and flags risky services.",
      techStack: ["Python", "Nmap", "Linux"],
      objectives: ["Automate Nmap scans and parse results", "Flag insecure services with remediation advice"],
      expectedOutcome: "Shows networking fundamentals and practical scripting.",
      resumeBullet: "Built a Python network auditor wrapping Nmap that flagged 12 risky services across a 20-host lab with remediation guidance.",
    },
    {
      id: "sec-proj-2", difficulty: "Intermediate",
      title: "SSH Brute-Force Detector with SIEM Dashboards",
      description: "Ship Linux auth logs into a SIEM and build detections for brute-force attempts.",
      techStack: ["ELK / Splunk", "Linux", "Python"],
      objectives: ["Ingest and parse auth logs", "Write detection rules and an alert dashboard"],
      expectedOutcome: "Demonstrates SOC analyst workflow end to end.",
      resumeBullet: "Engineered SIEM detections for SSH brute-force attacks, cutting simulated time-to-detect from hours to under 2 minutes.",
    },
    {
      id: "sec-proj-3", difficulty: "Advanced",
      title: "Secure-by-Design Web App with Threat Model",
      description: "Build a small web app, threat-model it, pentest it and fix every finding.",
      techStack: ["Node.js", "PostgreSQL", "Burp Suite", "OWASP ZAP"],
      objectives: ["Produce a STRIDE threat model", "Run automated + manual testing and remediate findings"],
      expectedOutcome: "A strong application-security portfolio piece.",
      resumeBullet: "Threat-modeled and pentested a Node.js app, remediating 9 OWASP Top 10 findings and adding CI security scans.",
    },
  ],
};

// ---------------------------------------------------------------------------
// DATA SCIENCE
// ---------------------------------------------------------------------------
const DATASCI: TrackContent = {
  trackId: "datascience",
  interestKeywords: ["data", "analytics", "analysis", "statistics", "stats", "insights", "business", "visualization", "dashboard", "excel", "sql", "math", "finance", "predict", "trends"],
  skills: [
    {
      id: "ds-python",
      name: "Python & Pandas Wrangling",
      keywords: ["python", "pandas", "numpy", "jupyter"],
      whyItMatters: "Most of a data scientist's time is spent cleaning and reshaping messy data.",
      targetLevel: "Clean, merge and reshape multi-table datasets reliably in Pandas",
    },
    {
      id: "ds-sql",
      name: "SQL for Analytics",
      keywords: ["sql", "mysql", "postgres", "postgresql", "database", "query", "bigquery"],
      whyItMatters: "Company data lives in warehouses; SQL is the first interview filter for data roles.",
      targetLevel: "Write joins, aggregations, CTEs and window functions fluently",
    },
    {
      id: "ds-stats",
      name: "Statistics & Experimentation",
      keywords: ["statistics", "stats", "probability", "math", "a/b", "hypothesis", "experiment"],
      whyItMatters: "Decisions need confidence intervals and well-run experiments, not lucky noise.",
      targetLevel: "Design and analyze an A/B test with correct sample size and interpretation",
    },
    {
      id: "ds-viz",
      name: "Data Visualization & Storytelling",
      keywords: ["visualization", "viz", "tableau", "power bi", "powerbi", "matplotlib", "seaborn", "excel", "dashboard", "plotly"],
      whyItMatters: "Insights only matter if stakeholders understand and act on them.",
      targetLevel: "Build honest, clear charts and a dashboard that drives a decision",
    },
    {
      id: "ds-model",
      name: "Predictive Modeling",
      keywords: ["machine learning", "ml", "scikit", "sklearn", "regression", "model", "forecasting", "classification"],
      whyItMatters: "Forecasting and classification models turn historical data into future decisions.",
      targetLevel: "Train, validate and explain a leak-free predictive model",
    },
  ],
  questions: [
    {
      id: "ds-python-c", type: "concept", skillId: "ds-python",
      question: "Which Pandas pattern groups rows and computes an aggregate for each group?",
      options: ["df.sort_values()", "df.groupby(...).agg(...)", "df.dropna()", "df.astype()"],
      correctIndex: 1,
      explanation: "groupby splits rows into groups and agg applies functions like sum or mean per group.",
    },
    {
      id: "ds-python-s", type: "scenario", skillId: "ds-python",
      question: "After merging orders with customers, the row count unexpectedly doubles. Most likely cause?",
      options: [
        "Pandas has a memory bug",
        "Duplicate keys in the customers table created a one-to-many join",
        "The CSV file was compressed",
        "Merges always double rows",
      ],
      correctIndex: 1,
      explanation: "If a customer_id appears twice in customers, every matching order is duplicated.",
    },
    {
      id: "ds-sql-c", type: "concept", skillId: "ds-sql",
      question: "What is the difference between WHERE and HAVING?",
      options: [
        "They are identical",
        "WHERE filters rows before grouping; HAVING filters groups after aggregation",
        "HAVING is faster than WHERE",
        "WHERE only works on text columns",
      ],
      correctIndex: 1,
      explanation: "WHERE runs before GROUP BY; HAVING filters on aggregated results such as COUNT(*) > 5.",
    },
    {
      id: "ds-sql-s", type: "scenario", skillId: "ds-sql",
      question: "You need each user's most recent order. Which approach is cleanest?",
      options: [
        "SELECT * FROM orders LIMIT 1",
        "ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC) and keep row 1",
        "ORDER BY user_id only",
        "Export to Excel and sort manually",
      ],
      correctIndex: 1,
      explanation: "Window functions rank rows per user so you can keep only the latest one.",
    },
    {
      id: "ds-stats-c", type: "concept", skillId: "ds-stats",
      question: "What does a p-value of 0.03 mean?",
      options: [
        "There is a 3% chance the null hypothesis is true",
        "If the null hypothesis were true, results at least this extreme would occur about 3% of the time",
        "The effect size is 3%",
        "The result is 97% likely to replicate",
      ],
      correctIndex: 1,
      explanation: "A p-value measures how surprising the data is under the null, not the probability the null is true.",
    },
    {
      id: "ds-stats-s", type: "scenario", skillId: "ds-stats",
      question: "An A/B test is stopped the moment it first hits p < 0.05 on day 2. What's the problem?",
      options: [
        "Nothing — significance is significance",
        "Repeated peeking inflates false positives; sample size and duration should be fixed in advance",
        "Two days is always enough",
        "p < 0.05 is too strict",
      ],
      correctIndex: 1,
      explanation: "Checking until significant greatly raises the false-positive rate; pre-register the stopping rule.",
    },
    {
      id: "ds-viz-c", type: "concept", skillId: "ds-viz",
      question: "Which chart best shows how a metric changes over 12 months?",
      options: ["Pie chart", "Line chart", "Scatter of random samples", "Word cloud"],
      correctIndex: 1,
      explanation: "Line charts make trends over ordered time easy to read.",
    },
    {
      id: "ds-viz-s", type: "scenario", skillId: "ds-viz",
      question: "A bar chart's y-axis starts at 95, making a 2% difference look enormous. What's the fix?",
      options: [
        "Add more colours",
        "Start the bar chart's axis at zero",
        "Switch to 3D bars",
        "Remove the axis labels",
      ],
      correctIndex: 1,
      explanation: "Bar length encodes value, so truncated bar axes exaggerate differences.",
    },
    {
      id: "ds-model-c", type: "concept", skillId: "ds-model",
      question: "Why do we split data into training and test sets?",
      options: [
        "To make training faster",
        "To estimate how the model performs on unseen data",
        "Because scikit-learn requires it",
        "To double the dataset size",
      ],
      correctIndex: 1,
      explanation: "A held-out test set gives an honest estimate of real-world performance.",
    },
    {
      id: "ds-model-s", type: "scenario", skillId: "ds-model",
      question: "A churn model uses a feature called `cancellation_date` and scores 99% accuracy. What's wrong?",
      options: [
        "Nothing, it's a great model",
        "Target leakage — the feature is only known after the customer churns",
        "The model needs more epochs",
        "Dates can't be features",
      ],
      correctIndex: 1,
      explanation: "Features that encode the outcome leak the answer and collapse in production.",
    },
  ],
  modules: [
    {
      skillId: "ds-python",
      milestoneTitle: "Data Wrangling with Pandas",
      tasks: [
        {
          kind: "learn",
          title: "Learn Pandas indexing, merges, groupby and reshaping",
          objective: "Handle joins, missing values, pivots and date parsing.",
          estimatedHours: 4,
          completionCriteria: "Complete Kaggle Learn: Pandas.",
          resources: [
            prac("Kaggle Learn — Pandas", "https://www.kaggle.com/learn/pandas"),
            docs("Pandas User Guide", "https://pandas.pydata.org/docs/user_guide/index.html"),
          ],
        },
        {
          kind: "build",
          title: "Clean a messy multi-file dataset into an analysis-ready table",
          objective: "Merge sources, fix types, deduplicate and document every assumption.",
          estimatedHours: 5,
          completionCriteria: "Notebook producing one tidy table with a data-quality report.",
          resources: [prac("Kaggle Datasets", "https://www.kaggle.com/datasets")],
        },
      ],
    },
    {
      skillId: "ds-sql",
      milestoneTitle: "Analytical SQL",
      tasks: [
        {
          kind: "learn",
          title: "Learn joins, aggregations, CTEs and window functions",
          objective: "Write readable queries that answer business questions.",
          estimatedHours: 4,
          completionCriteria: "Finish the Mode SQL tutorial through window functions.",
          resources: [tut("Mode SQL Tutorial", "https://mode.com/sql-tutorial/"), prac("SQLBolt", "https://sqlbolt.com/")],
        },
        {
          kind: "build",
          title: "Answer 15 business questions on a sample warehouse",
          objective: "Practice retention, funnel and cohort queries.",
          estimatedHours: 5,
          completionCriteria: "A repo of 15 documented queries with results.",
          resources: [prac("LeetCode — Database", "https://leetcode.com/problemset/database/")],
        },
      ],
    },
    {
      skillId: "ds-stats",
      milestoneTitle: "Statistics & A/B Testing",
      tasks: [
        {
          kind: "learn",
          title: "Learn distributions, confidence intervals and hypothesis tests",
          objective: "Understand sampling, p-values, power and effect size.",
          estimatedHours: 5,
          completionCriteria: "Complete the OpenIntro chapters on inference.",
          resources: [
            tut("OpenIntro Statistics (free)", "https://www.openintro.org/book/os/"),
            tut("Khan Academy — Statistics", "https://www.khanacademy.org/math/statistics-probability"),
          ],
        },
        {
          kind: "build",
          title: "Design and analyze a simulated A/B test",
          objective: "Compute sample size, run the test and write a decision memo.",
          estimatedHours: 4,
          completionCriteria: "Notebook with power analysis, result and recommendation.",
          resources: [docs("SciPy Stats", "https://docs.scipy.org/doc/scipy/reference/stats.html")],
        },
      ],
    },
    {
      skillId: "ds-viz",
      milestoneTitle: "Visualization & Data Storytelling",
      tasks: [
        {
          kind: "learn",
          title: "Learn chart selection and honest visual encoding",
          objective: "Match chart types to questions and avoid misleading visuals.",
          estimatedHours: 3,
          completionCriteria: "Complete Kaggle Learn: Data Visualization.",
          resources: [
            prac("Kaggle — Data Visualization", "https://www.kaggle.com/learn/data-visualization"),
            docs("Seaborn Tutorial", "https://seaborn.pydata.org/tutorial.html"),
          ],
        },
        {
          kind: "build",
          title: "Build an interactive insights dashboard",
          objective: "Turn your cleaned dataset into a dashboard that answers one business question.",
          estimatedHours: 5,
          completionCriteria: "Deployed Streamlit/Power BI dashboard with a 3-insight summary.",
          resources: [docs("Streamlit Docs", "https://docs.streamlit.io/")],
        },
      ],
    },
    {
      skillId: "ds-model",
      milestoneTitle: "Predictive Modeling",
      tasks: [
        {
          kind: "learn",
          title: "Learn regression, classification and validation",
          objective: "Understand train/test splits, cross-validation and leakage.",
          estimatedHours: 4,
          completionCriteria: "Complete Kaggle Learn: Intro to Machine Learning.",
          resources: [
            prac("Kaggle — Intro to ML", "https://www.kaggle.com/learn/intro-to-machine-learning"),
            docs("scikit-learn User Guide", "https://scikit-learn.org/stable/user_guide.html"),
          ],
        },
        {
          kind: "build",
          title: "Build a churn or demand forecasting model",
          objective: "Engineer features, compare models and explain the top drivers.",
          estimatedHours: 6,
          completionCriteria: "Model card with metrics, feature importance and limitations.",
          resources: [docs("scikit-learn — Model Evaluation", "https://scikit-learn.org/stable/modules/model_evaluation.html")],
        },
      ],
    },
  ],
  capstone: {
    milestoneTitle: "Data Science Capstone",
    focusSkill: "End-to-End Analysis",
    task: {
      title: "Publish an end-to-end analysis with a business recommendation",
      objective: "Go from raw data to SQL, analysis, model and a stakeholder-ready story.",
      estimatedHours: 8,
      completionCriteria: "Public notebook + dashboard + 1-page executive summary.",
      resources: [docs("Streamlit Docs", "https://docs.streamlit.io/"), prac("Kaggle Competitions", "https://www.kaggle.com/competitions")],
    },
  },
  stretch: {
    title: "Enter a Kaggle competition and iterate on feature engineering",
    objective: "Benchmark yourself against other practitioners.",
    estimatedHours: 6,
    completionCriteria: "Submission in the top 50% with documented experiments.",
    resources: [prac("Kaggle Competitions", "https://www.kaggle.com/competitions")],
  },
  projects: [
    {
      id: "ds-proj-1", difficulty: "Beginner",
      title: "Campus Food Spend Analyzer",
      description: "Clean and visualize spending data to reveal patterns and savings opportunities.",
      techStack: ["Python", "Pandas", "Matplotlib"],
      objectives: ["Clean and categorize raw transaction data", "Visualize trends and top spending categories"],
      expectedOutcome: "A clear data-cleaning and visualization portfolio piece.",
      resumeBullet: "Analyzed 6 months of transaction data in Pandas, surfacing 3 spending patterns that cut monthly costs by 18%.",
    },
    {
      id: "ds-proj-2", difficulty: "Intermediate",
      title: "E-commerce Funnel & Cohort Dashboard",
      description: "SQL-driven funnel, retention and cohort analysis with an interactive dashboard.",
      techStack: ["SQL", "PostgreSQL", "Streamlit", "Plotly"],
      objectives: ["Write cohort and funnel queries with window functions", "Ship a filterable dashboard"],
      expectedOutcome: "Demonstrates analytics engineering and storytelling.",
      resumeBullet: "Built a SQL + Streamlit cohort dashboard over 100K orders, identifying a checkout drop-off worth 12% of revenue.",
    },
    {
      id: "ds-proj-3", difficulty: "Advanced",
      title: "Customer Churn Prediction & Experiment Simulator",
      description: "A leak-free churn model plus an A/B test simulator for retention offers.",
      techStack: ["Python", "scikit-learn", "SciPy", "Streamlit"],
      objectives: ["Train and explain a churn model", "Simulate retention experiments with power analysis"],
      expectedOutcome: "An interview-ready end-to-end data science project.",
      resumeBullet: "Developed a churn model (ROC-AUC 0.86) and an experiment simulator to size retention offers, projecting a 9% churn reduction.",
    },
  ],
};

// ---------------------------------------------------------------------------
// CLOUD / DEVOPS
// ---------------------------------------------------------------------------
const DEVOPS: TrackContent = {
  trackId: "cloud-devops",
  interestKeywords: ["cloud", "devops", "aws", "azure", "gcp", "docker", "kubernetes", "infrastructure", "automation", "servers", "deployment", "sre", "linux", "reliability"],
  skills: [
    {
      id: "ops-linux",
      name: "Linux, Networking & Shell Scripting",
      keywords: ["linux", "bash", "shell", "scripting", "networking", "unix", "terminal"],
      whyItMatters: "Every container, VM and pipeline ultimately runs on Linux.",
      targetLevel: "Automate server tasks with robust bash scripts and debug networking issues",
    },
    {
      id: "ops-docker",
      name: "Docker & Containers",
      keywords: ["docker", "container", "containers", "podman", "dockerfile"],
      whyItMatters: "Containers are the standard unit of deployment across modern teams.",
      targetLevel: "Write small, cache-friendly multi-stage Dockerfiles and compose stacks",
    },
    {
      id: "ops-cicd",
      name: "CI/CD Pipelines",
      keywords: ["ci", "cd", "ci/cd", "github actions", "jenkins", "gitlab", "git", "pipeline"],
      whyItMatters: "Automated build, test and deploy pipelines let teams ship safely many times a day.",
      targetLevel: "Build a pipeline that tests, builds an image and deploys on merge",
    },
    {
      id: "ops-cloud",
      name: "Cloud Platforms (AWS / GCP)",
      keywords: ["aws", "gcp", "azure", "cloud", "ec2", "s3", "lambda"],
      whyItMatters: "Employers run production on hyperscalers and expect core service fluency.",
      targetLevel: "Deploy a highly available app using compute, storage, IAM and load balancing",
    },
    {
      id: "ops-iac",
      name: "Kubernetes & Infrastructure as Code",
      keywords: ["kubernetes", "k8s", "terraform", "ansible", "helm", "iac"],
      whyItMatters: "Reproducible infrastructure and orchestration are core DevOps responsibilities.",
      targetLevel: "Provision infra with Terraform and run services on Kubernetes",
    },
  ],
  questions: [
    {
      id: "ops-linux-c", type: "concept", skillId: "ops-linux",
      question: "What does `set -e` do at the top of a bash script?",
      options: [
        "Enables colour output",
        "Makes the script exit immediately when a command fails",
        "Encrypts environment variables",
        "Runs the script as root",
      ],
      correctIndex: 1,
      explanation: "set -e stops execution on the first failing command, preventing silent cascading errors.",
    },
    {
      id: "ops-linux-s", type: "scenario", skillId: "ops-linux",
      question: "A server's disk is 100% full and the app crashed. What's the best first step?",
      options: [
        "Reinstall the operating system",
        "Run df -h, then du -sh on large directories (often logs) to find the culprit",
        "Restart the app repeatedly",
        "Delete /usr/bin",
      ],
      correctIndex: 1,
      explanation: "df shows which filesystem is full; du narrows down which directories are consuming space.",
    },
    {
      id: "ops-docker-c", type: "concept", skillId: "ops-docker",
      question: "What is the difference between a Docker image and a container?",
      options: [
        "They are the same thing",
        "An image is a read-only template; a container is a running instance of it",
        "A container is the template; an image is the running process",
        "Images only exist in the cloud",
      ],
      correctIndex: 1,
      explanation: "Images are built layers; containers add a writable layer and run the process.",
    },
    {
      id: "ops-docker-s", type: "scenario", skillId: "ops-docker",
      question: "Every small code change re-runs the full `npm install` in your Docker build. How do you fix it?",
      options: [
        "Use a bigger build machine",
        "Copy package*.json and run npm install BEFORE copying the rest of the source",
        "Delete the Docker cache before each build",
        "Install packages at container start-up",
      ],
      correctIndex: 1,
      explanation: "Ordering layers so dependencies come first lets Docker reuse the cached install layer.",
    },
    {
      id: "ops-cicd-c", type: "concept", skillId: "ops-cicd",
      question: "What is the main goal of Continuous Integration?",
      options: [
        "Deploy straight to production without tests",
        "Automatically build and test every change merged into a shared branch",
        "Replace code review",
        "Back up the repository nightly",
      ],
      correctIndex: 1,
      explanation: "CI catches integration bugs early by building and testing every change automatically.",
    },
    {
      id: "ops-cicd-s", type: "scenario", skillId: "ops-cicd",
      question: "Your deploy pipeline needs a cloud API key. Where should it be stored?",
      options: [
        "Committed in the repo's config file",
        "In the CI platform's encrypted secrets, injected as environment variables at runtime",
        "In the README for the team",
        "Hardcoded in the Dockerfile",
      ],
      correctIndex: 1,
      explanation: "Encrypted CI secrets keep credentials out of source control and logs.",
    },
    {
      id: "ops-cloud-c", type: "concept", skillId: "ops-cloud",
      question: "Which AWS service provides object storage?",
      options: ["EC2", "S3", "RDS", "Route 53"],
      correctIndex: 1,
      explanation: "S3 stores objects; EC2 is compute, RDS is managed databases and Route 53 is DNS.",
    },
    {
      id: "ops-cloud-s", type: "scenario", skillId: "ops-cloud",
      question: "Your web app runs on one VM and goes down whenever that zone has an outage. Most resilient fix?",
      options: [
        "Buy a bigger VM",
        "Run instances across multiple availability zones behind a load balancer with auto-scaling",
        "Take daily snapshots",
        "Move the VM to a different region manually during outages",
      ],
      correctIndex: 1,
      explanation: "Multi-AZ instances behind a load balancer remove the single point of failure.",
    },
    {
      id: "ops-iac-c", type: "concept", skillId: "ops-iac",
      question: "What does `terraform plan` do?",
      options: [
        "Applies changes immediately",
        "Shows the changes Terraform would make without applying them",
        "Deletes all infrastructure",
        "Installs Terraform providers only",
      ],
      correctIndex: 1,
      explanation: "plan computes a diff between desired and real state so you can review before apply.",
    },
    {
      id: "ops-iac-s", type: "scenario", skillId: "ops-iac",
      question: "A Kubernetes pod is stuck in CrashLoopBackOff. What's the best first diagnostic step?",
      options: [
        "Delete the cluster",
        "Check `kubectl logs <pod> --previous` and `kubectl describe pod <pod>`",
        "Scale replicas to 100",
        "Upgrade Kubernetes",
      ],
      correctIndex: 1,
      explanation: "Logs from the crashed container and pod events usually reveal the failing command or config.",
    },
  ],
  modules: [
    {
      skillId: "ops-linux",
      milestoneTitle: "Linux & Shell Automation",
      tasks: [
        {
          kind: "learn",
          title: "Learn Linux processes, services, networking and bash",
          objective: "Get fluent with systemctl, ss, curl, cron and bash scripting basics.",
          estimatedHours: 4,
          completionCriteria: "Complete Linux Journey and write 3 small automation scripts.",
          resources: [tut("Linux Journey", "https://linuxjourney.com/"), docs("GNU Bash Manual", "https://www.gnu.org/software/bash/manual/")],
        },
        {
          kind: "build",
          title: "Write a server health-check and log-rotation script",
          objective: "Automate disk, memory and service checks with alerts.",
          estimatedHours: 4,
          completionCriteria: "Script runs from cron, exits non-zero on failure and is documented.",
          resources: [prac("OverTheWire — Bandit", "https://overthewire.org/wargames/bandit/")],
        },
      ],
    },
    {
      skillId: "ops-docker",
      milestoneTitle: "Containers with Docker",
      tasks: [
        {
          kind: "learn",
          title: "Learn images, layers, volumes and Docker Compose",
          objective: "Understand build caching, networking and persistent volumes.",
          estimatedHours: 4,
          completionCriteria: "Finish Docker's official Get Started guide.",
          resources: [docs("Docker — Get Started", "https://docs.docker.com/get-started/"), docs("Docker Build Cache", "https://docs.docker.com/build/cache/")],
        },
        {
          kind: "build",
          title: "Containerize a web app + database with Compose",
          objective: "Write a multi-stage Dockerfile and a compose file with healthchecks.",
          estimatedHours: 5,
          completionCriteria: "`docker compose up` starts the full stack; image under 200MB.",
          resources: [docs("Docker Compose Docs", "https://docs.docker.com/compose/")],
        },
      ],
    },
    {
      skillId: "ops-cicd",
      milestoneTitle: "CI/CD Pipelines",
      tasks: [
        {
          kind: "learn",
          title: "Learn GitHub Actions workflows, jobs and secrets",
          objective: "Understand triggers, caching, matrices and environment secrets.",
          estimatedHours: 3,
          completionCriteria: "Read the Actions quickstart and build a lint+test workflow.",
          resources: [
            docs("GitHub Actions Docs", "https://docs.github.com/en/actions"),
            docs("Using Secrets in Actions", "https://docs.github.com/en/actions/security-guides/using-secrets-in-github-actions"),
          ],
        },
        {
          kind: "build",
          title: "Build a test → build → deploy pipeline",
          objective: "Run tests, build and push an image, then deploy on merge to main.",
          estimatedHours: 5,
          completionCriteria: "Green pipeline badge and an automatic deploy on every merge.",
          resources: [prac("GitHub Skills", "https://skills.github.com/")],
        },
      ],
    },
    {
      skillId: "ops-cloud",
      milestoneTitle: "Cloud Fundamentals",
      tasks: [
        {
          kind: "learn",
          title: "Learn compute, storage, IAM and networking on AWS or GCP",
          objective: "Understand VPCs, security groups, IAM roles and managed services.",
          estimatedHours: 5,
          completionCriteria: "Complete an official cloud fundamentals learning path.",
          resources: [
            tut("AWS Skill Builder", "https://skillbuilder.aws/"),
            docs("Google Cloud — Get Started", "https://cloud.google.com/docs/get-started"),
          ],
        },
        {
          kind: "build",
          title: "Deploy a highly available app behind a load balancer",
          objective: "Run two instances across zones with least-privilege IAM.",
          estimatedHours: 5,
          completionCriteria: "App survives stopping one instance; architecture diagram in README.",
          resources: [docs("AWS Getting Started", "https://aws.amazon.com/getting-started/")],
        },
      ],
    },
    {
      skillId: "ops-iac",
      milestoneTitle: "Kubernetes & Infrastructure as Code",
      tasks: [
        {
          kind: "learn",
          title: "Learn Terraform state/modules and Kubernetes objects",
          objective: "Understand plan/apply, Deployments, Services and ConfigMaps.",
          estimatedHours: 5,
          completionCriteria: "Finish Terraform's Get Started and Kubernetes Basics tutorials.",
          resources: [
            tut("Terraform Tutorials", "https://developer.hashicorp.com/terraform/tutorials"),
            tut("Kubernetes Basics", "https://kubernetes.io/docs/tutorials/kubernetes-basics/"),
          ],
        },
        {
          kind: "build",
          title: "Provision a cluster with Terraform and deploy your app",
          objective: "Codify infra, deploy with manifests/Helm and debug a failing pod.",
          estimatedHours: 6,
          completionCriteria: "`terraform apply` + `kubectl apply` reproduce the environment from scratch.",
          resources: [docs("Debug Running Pods", "https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/")],
        },
      ],
    },
  ],
  capstone: {
    milestoneTitle: "DevOps Capstone & Observability",
    focusSkill: "Production Operations",
    task: {
      title: "Run a production-style stack with monitoring and alerts",
      objective: "Combine IaC, CI/CD, containers and Prometheus/Grafana monitoring.",
      estimatedHours: 8,
      completionCriteria: "Public repo, architecture diagram, dashboards and an alert runbook.",
      resources: [docs("Prometheus Overview", "https://prometheus.io/docs/introduction/overview/"), docs("Grafana Docs", "https://grafana.com/docs/")],
    },
  },
  stretch: {
    title: "Add GitOps deployments and chaos testing",
    objective: "Deploy via Argo CD and verify resilience with fault injection.",
    estimatedHours: 6,
    completionCriteria: "GitOps-managed app that recovers from a killed pod automatically.",
    resources: [docs("Argo CD Docs", "https://argo-cd.readthedocs.io/en/stable/")],
  },
  projects: [
    {
      id: "ops-proj-1", difficulty: "Beginner",
      title: "Dockerized Portfolio with Automated Deploys",
      description: "Containerize a personal site and deploy it automatically with GitHub Actions.",
      techStack: ["Docker", "GitHub Actions", "Nginx"],
      objectives: ["Write a multi-stage Dockerfile", "Deploy on every push to main"],
      expectedOutcome: "Demonstrates containers and CI/CD basics.",
      resumeBullet: "Containerized and auto-deployed a portfolio site via GitHub Actions, cutting release time from 20 minutes to under 2.",
    },
    {
      id: "ops-proj-2", difficulty: "Intermediate",
      title: "Highly Available Cloud App with Terraform",
      description: "Provision a load-balanced, multi-AZ web app entirely with Terraform.",
      techStack: ["Terraform", "AWS", "Docker"],
      objectives: ["Codify VPC, compute and load balancer", "Prove failover by stopping an instance"],
      expectedOutcome: "Shows real infrastructure-as-code and cloud architecture skills.",
      resumeBullet: "Provisioned a multi-AZ AWS stack with Terraform modules, achieving zero-downtime failover in resilience tests.",
    },
    {
      id: "ops-proj-3", difficulty: "Advanced",
      title: "Kubernetes Platform with GitOps & Observability",
      description: "A microservice platform on Kubernetes with Argo CD, Prometheus and Grafana.",
      techStack: ["Kubernetes", "Helm", "Argo CD", "Prometheus", "Grafana"],
      objectives: ["Deploy services through GitOps", "Build SLO dashboards and alerting"],
      expectedOutcome: "A production-grade platform engineering showcase.",
      resumeBullet: "Built a GitOps-driven Kubernetes platform with Prometheus SLO alerting, reducing mean time to recovery by 60% in drills.",
    },
  ],
};

// ---------------------------------------------------------------------------
// SDE
// ---------------------------------------------------------------------------
const SDE: TrackContent = {
  trackId: "sde",
  interestKeywords: ["problem solving", "algorithms", "dsa", "coding", "competitive programming", "interviews", "software", "systems", "logic", "puzzles", "c++", "java", "faang", "placements"],
  skills: [
    {
      id: "sde-lang",
      name: "Programming Fundamentals (C++ / Java / Python)",
      keywords: ["c++", "cpp", "java", "python", "c", "programming", "coding", "basic programming"],
      whyItMatters: "Strong command of one language lets you focus on the problem, not the syntax.",
      targetLevel: "Write clean, idiomatic code with correct memory/reference semantics",
    },
    {
      id: "sde-dsa",
      name: "Data Structures",
      keywords: ["dsa", "data structures", "arrays", "linked list", "trees", "graphs", "hashing", "heap"],
      whyItMatters: "Choosing the right structure is the difference between O(n) and O(n²) solutions.",
      targetLevel: "Select and implement arrays, hash maps, heaps, trees and graphs appropriately",
    },
    {
      id: "sde-algo",
      name: "Algorithms & Complexity",
      keywords: ["algorithms", "algorithm", "leetcode", "competitive", "codeforces", "problem solving", "complexity", "big o"],
      whyItMatters: "Technical interviews and performance-critical code rely on algorithmic thinking.",
      targetLevel: "Solve medium-level problems with optimal time/space complexity",
    },
    {
      id: "sde-oop",
      name: "OOP, Clean Code & Testing",
      keywords: ["oop", "object oriented", "testing", "design patterns", "clean code", "junit", "pytest", "solid"],
      whyItMatters: "Teams need maintainable, tested modules — not just code that passes once.",
      targetLevel: "Design SOLID classes with unit tests and dependency injection",
    },
    {
      id: "sde-sysd",
      name: "System Design Basics",
      keywords: ["system design", "scalability", "distributed", "caching", "backend", "architecture", "microservices"],
      whyItMatters: "Growing engineers must reason about scale, caching and trade-offs.",
      targetLevel: "Sketch a scalable design with load balancing, caching and data partitioning",
    },
  ],
  questions: [
    {
      id: "sde-lang-c", type: "concept", skillId: "sde-lang",
      question: "In Java or Python, a function appends an item to a list it received as an argument. What does the caller see?",
      options: [
        "Nothing changes — a full copy was passed",
        "The caller's list now contains the new item, since both refer to the same object",
        "A compile-time error",
        "The list becomes immutable",
      ],
      correctIndex: 1,
      explanation: "The reference is passed by value, so both variables point to the same mutable list.",
    },
    {
      id: "sde-lang-s", type: "scenario", skillId: "sde-lang",
      question: "A recursive function crashes with a stack overflow on large inputs. What is the most reliable fix?",
      options: [
        "Add more print statements",
        "Rewrite it iteratively (explicit stack/loop) or reduce recursion depth",
        "Catch the error and ignore it",
        "Use global variables instead of parameters",
      ],
      correctIndex: 1,
      explanation: "Iteration or bounded recursion depth avoids exhausting the call stack.",
    },
    {
      id: "sde-dsa-c", type: "concept", skillId: "sde-dsa",
      question: "Which data structure provides average O(1) lookup by key?",
      options: ["Linked list", "Hash map", "Sorted array", "Binary search tree"],
      correctIndex: 1,
      explanation: "Hash maps compute the bucket directly from the key's hash; BSTs and sorted arrays are O(log n).",
    },
    {
      id: "sde-dsa-s", type: "scenario", skillId: "sde-dsa",
      question: "You must repeatedly pick the task with the smallest deadline while new tasks keep arriving. Best structure?",
      options: ["Unsorted array", "Min-heap (priority queue)", "Stack", "Queue"],
      correctIndex: 1,
      explanation: "A min-heap gives O(log n) insert and O(log n) extract-min.",
    },
    {
      id: "sde-algo-c", type: "concept", skillId: "sde-algo",
      question: "What is the time complexity of binary search on a sorted array of n elements?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
      correctIndex: 1,
      explanation: "Each step halves the search space, giving logarithmic time.",
    },
    {
      id: "sde-algo-s", type: "scenario", skillId: "sde-algo",
      question: "Checking every pair to find two numbers that sum to a target is O(n²) and times out. Better approach?",
      options: [
        "Use three nested loops",
        "Store seen numbers in a hash set and check for (target − x) in one pass — O(n)",
        "Sort descending and return the first two",
        "Use recursion over all subsets",
      ],
      correctIndex: 1,
      explanation: "A hash set lookup per element finds the complement in linear time.",
    },
    {
      id: "sde-oop-c", type: "concept", skillId: "sde-oop",
      question: "Which principle says a class should have only one reason to change?",
      options: ["Open/Closed", "Single Responsibility", "Liskov Substitution", "Dependency Inversion"],
      correctIndex: 1,
      explanation: "The Single Responsibility Principle keeps classes focused and easier to change safely.",
    },
    {
      id: "sde-oop-s", type: "scenario", skillId: "sde-oop",
      question: "A function calls a live payment API, making unit tests slow and flaky. Best fix?",
      options: [
        "Delete the tests",
        "Inject the payment client as a dependency and use a mock/fake in tests",
        "Run tests only on Fridays",
        "Increase the test timeout",
      ],
      correctIndex: 1,
      explanation: "Dependency injection lets tests substitute a deterministic fake for external services.",
    },
    {
      id: "sde-sysd-c", type: "concept", skillId: "sde-sysd",
      question: "What is the main purpose of putting a cache like Redis in front of a database?",
      options: [
        "To permanently replace the database",
        "To serve frequently read data faster and reduce database load",
        "To encrypt database traffic",
        "To enforce foreign keys",
      ],
      correctIndex: 1,
      explanation: "Caches keep hot data in memory, cutting latency and protecting the database.",
    },
    {
      id: "sde-sysd-s", type: "scenario", skillId: "sde-sysd",
      question: "A URL shortener on a single server can't handle traffic spikes. What's the best first scaling step?",
      options: [
        "Rewrite it in another language",
        "Run multiple stateless app servers behind a load balancer and cache hot redirects",
        "Restart the server every hour",
        "Store URLs in text files",
      ],
      correctIndex: 1,
      explanation: "Horizontal scaling of stateless servers plus caching handles read-heavy spikes.",
    },
  ],
  modules: [
    {
      skillId: "sde-lang",
      milestoneTitle: "Language Mastery",
      tasks: [
        {
          kind: "learn",
          title: "Deepen your core language: references, memory and the standard library",
          objective: "Master collections, references/pointers, error handling and idioms.",
          estimatedHours: 4,
          completionCriteria: "Finish the core chapters of your language's official tutorial.",
          resources: [
            tut("LearnCpp", "https://www.learncpp.com/"),
            docs("dev.java — Learn Java", "https://dev.java/learn/"),
            docs("Python Tutorial", "https://docs.python.org/3/tutorial/"),
          ],
        },
        {
          kind: "build",
          title: "Solve 20 easy problems focusing on clean, idiomatic code",
          objective: "Build fluency with loops, strings, collections and edge cases.",
          estimatedHours: 5,
          completionCriteria: "20 accepted solutions with notes on edge cases.",
          resources: [prac("LeetCode Problem Set", "https://leetcode.com/problemset/")],
        },
      ],
    },
    {
      skillId: "sde-dsa",
      milestoneTitle: "Core Data Structures",
      tasks: [
        {
          kind: "learn",
          title: "Learn arrays, hash maps, stacks, queues, heaps, trees and graphs",
          objective: "Understand operations and complexity for each structure.",
          estimatedHours: 5,
          completionCriteria: "Implement each structure once from scratch.",
          resources: [
            tut("GeeksforGeeks — Data Structures", "https://www.geeksforgeeks.org/data-structures/"),
            docs("Big-O Cheat Sheet", "https://www.bigocheatsheet.com/"),
          ],
        },
        {
          kind: "build",
          title: "Work through the NeetCode roadmap's data-structure sections",
          objective: "Apply structures to pattern-based interview problems.",
          estimatedHours: 6,
          completionCriteria: "30 problems solved across arrays, hashing, stacks, trees and heaps.",
          resources: [prac("NeetCode Roadmap", "https://neetcode.io/roadmap")],
        },
      ],
    },
    {
      skillId: "sde-algo",
      milestoneTitle: "Algorithms & Problem-Solving Patterns",
      tasks: [
        {
          kind: "learn",
          title: "Learn two pointers, sliding window, BFS/DFS, binary search and DP",
          objective: "Recognise patterns and reason about time/space complexity.",
          estimatedHours: 5,
          completionCriteria: "Pattern notes with one solved example each.",
          resources: [tut("CP-Algorithms", "https://cp-algorithms.com/"), prac("NeetCode Roadmap", "https://neetcode.io/roadmap")],
        },
        {
          kind: "build",
          title: "Solve 25 medium problems under timed conditions",
          objective: "Practice explaining approach, complexity and trade-offs aloud.",
          estimatedHours: 6,
          completionCriteria: "25 mediums solved, average under 35 minutes each.",
          resources: [prac("LeetCode Problem Set", "https://leetcode.com/problemset/")],
        },
      ],
    },
    {
      skillId: "sde-oop",
      milestoneTitle: "OOP, Clean Code & Testing",
      tasks: [
        {
          kind: "learn",
          title: "Learn SOLID principles and common design patterns",
          objective: "Understand Strategy, Factory, Observer and dependency injection.",
          estimatedHours: 3,
          completionCriteria: "Notes with a code example for 5 patterns.",
          resources: [docs("Refactoring.Guru — Design Patterns", "https://refactoring.guru/design-patterns")],
        },
        {
          kind: "build",
          title: "Build a tested library-management module",
          objective: "Design classes with SOLID principles and 80%+ unit test coverage.",
          estimatedHours: 5,
          completionCriteria: "Repo with class diagram and passing tests in CI.",
          resources: [docs("JUnit 5 User Guide", "https://junit.org/junit5/docs/current/user-guide/"), docs("pytest Docs", "https://docs.pytest.org/")],
        },
      ],
    },
    {
      skillId: "sde-sysd",
      milestoneTitle: "System Design Basics",
      tasks: [
        {
          kind: "learn",
          title: "Learn load balancing, caching, databases and partitioning",
          objective: "Understand CAP trade-offs, replication and horizontal scaling.",
          estimatedHours: 4,
          completionCriteria: "Read the System Design Primer core sections.",
          resources: [
            docs("System Design Primer", "https://github.com/donnemartin/system-design-primer"),
            tut("roadmap.sh — System Design", "https://roadmap.sh/system-design"),
          ],
        },
        {
          kind: "build",
          title: "Design and document a URL shortener end to end",
          objective: "Produce an API spec, data model, scaling plan and bottleneck analysis.",
          estimatedHours: 4,
          completionCriteria: "Design doc with diagram and capacity estimates.",
          resources: [docs("System Design Primer", "https://github.com/donnemartin/system-design-primer")],
        },
      ],
    },
  ],
  capstone: {
    milestoneTitle: "SDE Capstone & Interview Readiness",
    focusSkill: "Interview Readiness",
    task: {
      title: "Ship a well-tested backend service and run mock interviews",
      objective: "Combine clean code, data structures and design in one deployed project.",
      estimatedHours: 8,
      completionCriteria: "Deployed service with tests + 3 recorded mock interviews.",
      resources: [prac("Pramp — Mock Interviews", "https://www.pramp.com/"), prac("LeetCode Problem Set", "https://leetcode.com/problemset/")],
    },
  },
  stretch: {
    title: "Tackle hard problems and contest rounds",
    objective: "Push algorithmic depth with timed contests.",
    estimatedHours: 6,
    completionCriteria: "Participate in 3 contests and upsolve every problem.",
    resources: [prac("Codeforces", "https://codeforces.com/")],
  },
  projects: [
    {
      id: "sde-proj-1", difficulty: "Beginner",
      title: "CLI Task Manager with Persistent Storage",
      description: "A command-line task manager with priorities, due dates and file persistence.",
      techStack: ["Python / Java", "JSON", "Unit Tests"],
      objectives: ["Model tasks with clean classes", "Persist data and cover logic with tests"],
      expectedOutcome: "Demonstrates fundamentals, OOP and testing.",
      resumeBullet: "Built a tested CLI task manager in Python with priority scheduling and file persistence, reaching 90% unit-test coverage.",
    },
    {
      id: "sde-proj-2", difficulty: "Intermediate",
      title: "Pathfinding & Algorithm Visualizer",
      description: "Interactive visualizer for BFS, DFS, Dijkstra and A* on grids.",
      techStack: ["TypeScript", "React", "Algorithms"],
      objectives: ["Implement graph algorithms with complexity notes", "Animate each step for learners"],
      expectedOutcome: "Shows algorithmic depth with a polished interface.",
      resumeBullet: "Created an algorithm visualizer for 4 graph-search algorithms used by 300+ students to study for interviews.",
    },
    {
      id: "sde-proj-3", difficulty: "Advanced",
      title: "Scalable URL Shortener Service",
      description: "A production-style shortener with caching, rate limiting and analytics.",
      techStack: ["Go / Java", "Redis", "PostgreSQL", "Docker"],
      objectives: ["Design for horizontal scale and caching", "Add rate limiting and load-test results"],
      expectedOutcome: "An interview-ready system design + implementation project.",
      resumeBullet: "Engineered a URL shortener with Redis caching and rate limiting that sustained 5K req/s in load tests at p99 < 40ms.",
    },
  ],
};

export const TRACK_CONTENT: Record<CareerTrackId, TrackContent> = {
  fullstack: FULLSTACK,
  aiml: AIML,
  cybersecurity: CYBER,
  datascience: DATASCI,
  "cloud-devops": DEVOPS,
  sde: SDE,
};

export function getTrackContent(trackId: string): TrackContent {
  return TRACK_CONTENT[trackId as CareerTrackId] || TRACK_CONTENT.fullstack;
}
