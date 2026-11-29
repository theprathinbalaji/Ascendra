# Ascendra

**Discover where you stand. Build what you need. Own what comes next.**

Ascendra (formerly *CareerCraft*) is an AI-assisted career development workspace for university students. It diagnoses real skill gaps with a short role-specific quiz, turns them into a roadmap paced to the student's real weekly study hours, adapts that plan when the student gets stuck, and tracks two separate signals:

- **Learning Progress**, from completed roadmap tasks
- **Demonstrated Proficiency**, from quiz scores only

All six career tracks are fully supported, with or without a Gemini API key:

| Track | id |
|---|---|
| Full-Stack Developer | `fullstack` |
| AI / ML Engineer | `aiml` |
| Cybersecurity Analyst | `cybersecurity` |
| Data Scientist | `datascience` |
| Cloud / DevOps Engineer | `cloud-devops` |
| Software Engineer (SDE) | `sde` |

---

## Quick start

```bash
npm install
cp .env.example .env.local      # optional: add GEMINI_API_KEY for AI-generated content
npm run dev                     # http://localhost:3000
```

| Script | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build. `next/font` downloads Google Fonts here, so it needs internet access. |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |

**Environment variables** (all optional):

| Variable | Default | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | – | Turns on Gemini for quizzes, roadmaps, adaptation, projects and recommendations |
| `GEMINI_PRIMARY_MODEL` | `gemini-2.5-flash-lite` | First model tried |
| `GEMINI_FALLBACK_MODEL` | `gemini-2.5-flash` | Retried if the primary model fails or returns invalid output |

> If there is no key, or the model fails, times out (25 s) or returns malformed JSON, Ascendra quietly uses its built-in **offline engine** (`lib/engine.ts` + `lib/trackContent.ts`). Every feature keeps working for every track.

---

## User and data flow

### 1. Entry and profile (`/`)
- **Explore as Demo Student** loads *Alex Rivera*: a `fullstack` primary path, an `aiml` secondary path, one completed task and a baseline quiz score. The demo lives in its own saved workspace, so it never overwrites a real student.
- **Create Student Profile** asks for name, education/year, existing skills, interests, real weekly study hours, and a target role (or `not_sure`).
- **Saved logins.** Each student's workspace is stored under their name. Entering the same name again restores their profile, pinned paths, roadmap progress and quiz history. Leaving the name field pre-fills the rest of the form from their saved profile.
- **Routing after submit:**
  - `not_sure`: new students go to `/discover`; returning students go to `/dashboard`.
  - A target role: goes to `/assess?track=<id>`. If that track is already pinned, it opens on the dashboard instead.
- Changing weekly hours on a returning profile re-labels the week ranges of all saved roadmaps.

### 2. Career discovery (`/discover`)
- Shows all 6 illustrated career tracks; **Start Skill Diagnostic** goes to `/assess?track=<id>`.
- **AI matchmaker** (3 questions) ranks the **Top 2** tracks with a fit percentage and a reason that cites the student's actual answers, interests and skills.
  - The answers start from the student's profile instead of always defaulting to web development.
  - "Not sure" students get their Top 2 suggested automatically when the page opens.
  - Scoring weighs matchmaker answers, then free-text interests, then transferable skills, then the stated target role.

### 3. Diagnostic and skill-gap report (`/assess`)
- **5 role-specific MCQs**: 3 conceptual and 2 scenario questions, one per core skill of the track. Answer order is shuffled each attempt.
- Each track/URL gets a fresh quiz: questions, answers, report and slot choice reset whenever the track changes.
- Scoring is **deterministic**:
  - Proficiency (0–100%) is the share of correct answers.
  - Stage: `Explorer` (<40), `Foundation Builder` (40–74), `Developing Professional` (≥75).
  - Each skill is tiered **Existing / Needs Improvement / Missing** from the answers (self-reported skills soften "missing" to "needs improvement").
  - Every skill shows *why it matters* and a *target level*; each question gets a tutor review note.
- **Choosing a slot:** Primary or Secondary. The default is the slot that already holds this track, otherwise the first free slot. Replacing an occupied slot needs confirmation. **Pin & Open Dashboard** generates the roadmap and projects.

### 4. Dashboard (`/dashboard`)
- **Header:** name, degree/year, weekly study budget, current stage, and a rotating builder quote with a refresh button.
- **Slot controls:**
  - Primary/Secondary switcher.
  - **Explore / Add Path** (goes to `/discover`).
  - **Delete Current Path**, with a confirmation modal.
- **Two separate progress bars:**
  - Learning Progress = completed tasks ÷ all tasks.
  - Demonstrated Proficiency = latest quiz score. Ticking tasks never changes it.
- **This Week's Focus** shows the first block that still has pending tasks, and tasks can be ticked right there.
- **Priority Skill Gaps** lists up to 3 Missing / Needs Improvement skills (missing first), with shortcuts to `/roadmap`, `/reassess` and `/opportunities`.

### 5. Roadmap (`/roadmap`)
- **Vertical milestone blocks:**
  - Each block has a week range, milestone title and focus skill.
  - Each task card shows its objective, completion criteria, estimated hours, resource links (docs / tutorial / practice) and a completion toggle.
- **Real pacing.** Week ranges come from task hours and the student's weekly hours. For example, 40 hours of work at 5 hrs/week ends around week 8; at 20 hrs/week it ends around week 2.
- **AI Roadmap Customizer** accepts free text. The offline engine understands:
  - `Focus more on <topic>`: moves matching milestones to the front with a deep-dive task, or adds a module or focus sprint.
  - `Compress … into N weeks`: re-paces the remaining hours.
  - `I only have N hours` / `fewer hours`: re-paces at the new budget.
  - `skip <topic>`: removes matching tasks.
  - `harder` / `already know …`: drops intro tasks and adds stretch goals.
  - `more practice` / `projects`: adds a practice sprint.
- **I'm Stuck / Recalibrate** offers presets (too difficult, fewer hours, already know the fundamentals) plus optional notes.
- **Task locking.** Completed tasks keep their ids, blocks and green state. Only pending work goes to the AI, and only pending work is replaced.

### 6. Reassessment (`/reassess`)
- **Assess Me Again** builds 5 new questions on the active career's weak or missing skills, avoiding questions the student has already seen.
- **On submit:**
  - `proficiencyScore` and `stage` are recalculated from the new quiz.
  - A new entry is added to `assessmentHistory`.
  - Only the probed skills move tier:
    - All correct promotes one level (`missing` → `needs_improvement` → `existing`).
    - Partly correct lifts `missing` to `needs_improvement`.
    - All wrong drops `existing` to `needs_improvement`.
  - **Roadmap progress is never touched.**
- Switching the active path discards a half-finished quiz.

### 7. Projects and jobs (`/opportunities`)
- Three difficulty-tiered portfolio projects per track (Beginner / Intermediate / Advanced).
- Marking a project as built unlocks an ATS-ready resume bullet with a copy button.
- Job portal links (Unstop, LinkedIn, Internshala, GitHub, YouTube) are pre-filtered by role.

### Adding, switching and deleting paths
| Action | Result |
|---|---|
| Pin to an empty slot | Creates an independent `CareerPathState` (its own `latestAssessment`, `assessmentHistory`, `roadmap`, `projects`). `activeSlot` switches to it. |
| Pin to Secondary while Primary is empty | Goes to Primary (Primary is always filled first). |
| Pin to an occupied slot | Asks for confirmation, then replaces only that slot. |
| Pin a track already pinned in the other slot | That copy is replaced, so a track is never pinned twice. |
| Delete Primary while Secondary exists | Secondary is promoted to Primary; Secondary becomes `null`. |
| Delete the last path | The dashboard shows its empty state with links to Discover and the Demo Student. |

---

## Architecture

```
app/
  page.tsx                 Landing, profile and saved-login restore
  discover/page.tsx        Track cards and AI matchmaker
  assess/page.tsx          Diagnostic quiz, skill-gap report, pin to slot
  dashboard/page.tsx       Active-path workspace
  roadmap/page.tsx         Milestones, customizer, I'm Stuck
  reassess/page.tsx        Gap matrix and targeted reassessment
  opportunities/page.tsx   Projects and job portals
  api/ai/route.ts          Gemini gateway: prompts, validation/repair, fallback
components/                Navbar, RoleAvatar
context/CareerContext.tsx  App state, per-user persistence, slot logic
lib/
  careers.ts               Track metadata, quotes, demo workspace factory
  trackContent.ts          Per-track skills, question bank, modules, projects
  engine.ts                Deterministic engine and AI output normalisers
  fallbacks.ts             Action → offline generator dispatcher
  aiClient.ts              Browser helper: calls /api/ai, falls back locally
types/career.ts            Shared types
```

### How AI is used safely
1. The browser calls `callAI(action, payload)`, which POSTs to `/api/ai`.
2. The route validates the action, sends a track-aware prompt to Gemini (primary model, then fallback model), and **validates and repairs** the output:
   - Exactly 5 questions with 4 distinct options and a valid answer index; topped up from the bank if short.
   - Roadmap tasks forced to `completed: false`, given unique ids, hours clamped, and non-http URLs dropped.
   - Projects normalised to Beginner / Intermediate / Advanced.
3. Anything unusable falls back to the offline engine. If the route itself is unreachable, the browser runs the same engine locally.
4. `evaluate_assessment` is **always** deterministic, so proficiency and skill tiers come only from the student's answers.

### Persistence
Data is stored in `localStorage["ascendra_store_v1"]`:

```json
{ "currentUser": "priya nair",
  "users": { "priya nair": { "profile": {}, "primaryCareer": {}, "secondaryCareer": null, "activeSlot": "primary" },
             "__demo_student__": { } } }
```

- Data is sanitised on load, so corrupted or old data can't crash the app.
- Data from the old `careercraft_state_v1` key is migrated automatically.
- Open tabs stay in sync.

### Adding a new career track
1. Add the id to `CareerTrackId` in `types/career.ts`.
2. Add its card metadata to `CAREER_TRACKS` in `lib/careers.ts`.
3. Add an avatar config in `components/RoleAvatar.tsx`.
4. Add a `TrackContent` entry to `TRACK_CONTENT` in `lib/trackContent.ts`: 5 skills, 2 questions per skill, 5 modules, a capstone, a stretch task and 3 projects.
5. Optionally add matchmaker mappings in `lib/engine.ts` (`WORK_STYLE_MAP`, `SUBJECT_MAP`, `GOAL_MAP`) and `ANSWER_PRESETS` in `app/discover/page.tsx`.

Discovery, quizzes, scoring, roadmap, adaptation, reassessment, projects and the API prompts all pick up the new track automatically.

---

## Changelog: bug fixes in this release

**Routing and discovery**
- **`/assess` returned 404.** The page lived at `/discover/assess`, while every link pointed to `/assess`. That's why nothing could be added from Discover. The page has moved to `app/assess/page.tsx`.
- **Recommendations were always Full-Stack + AI/ML.** The fallback returned that pair regardless of input, and AI output was never validated. There's now a real scoring recommender, and AI picks are validated (valid, distinct track ids).
- **Matchmaker defaults were biased toward web development.** They now start from the student's profile.

**Diagnostic**
- **The quiz flickered or reset.** It refetched when hydration replaced the skills array reference, which could swap questions mid-answer. It now fetches once per track after hydration, and the component is keyed by track.
- **Same answer letter every time.** Answer order is now shuffled for each attempt.
- **Silent failures.** Evaluation or roadmap generation errors used to fail silently or pin an empty roadmap. They now fall back locally.
- **Hard-coded Full-Stack content.** All offline content (quiz, report, roadmap, projects, reassessment) used to be Full-Stack regardless of track. All 6 tracks now have complete content.
- **Stage could disagree with the score.** Stage is now always derived from the score.

**Roadmap adaptation**
- **Duplicates, lost tasks, ignored requests.** Adaptation returned the same static roadmap whatever the request, duplicated completed tasks under new ids, lost tasks whose AI ids collided with completed ones, and squashed finished work into an artificial "Completed" block. Now only pending work is adapted, ids are unique, completed tasks stay in place, and the offline adapter actually follows the request.
- **Plans weren't calibrated to weekly hours.** Week ranges were fixed labels. They now come from task hours and the weekly budget, and are recalibrated after changes.
- **No feedback.** There was no message on failure or when everything was already complete, and the buttons could be double-triggered. Both are fixed.

**Reassessment**
- **Skill tiers were overwritten with generic Full-Stack skills.** Now only the probed skills move tier, deterministically.
- **Repeated questions.** The same 5 questions were reused on every attempt; seen questions are now avoided.
- **Stale quizzes.** A quiz in progress survived a switch of the active path; it's now discarded.

**State, slots and persistence**
- **No per-user saves.** The demo overwrote real students, and a new name inherited the previous person's paths. There are now saved workspaces per student, restored by name.
- **Broken slot states.** `activeSlot` could point to an empty slot (wrong highlight, deleting the wrong path), and a secondary-only state was possible. Slot rules are now enforced.
- **Deleting a path redirected away.** It now follows the spec: Secondary is promoted, or the empty state is shown.
- **Empty-state flash on refresh.** Roadmap, Reassess and Projects showed "No career path" before hydration; they now wait.
- **Fragile API route.** Unknown actions or missing payloads crashed it, and malformed model JSON reached the UI. These are now validated and repaired, with a 25 s timeout.

**Smaller fixes**
- Broken Internshala link slug.
- Unhandled clipboard errors.
- Unused imports removed.
- Font variables fixed so the intended Plus Jakarta Sans / JetBrains Mono fonts actually apply.

**Rename**
- CareerCraft is now **Ascendra**: package, titles, navbar, landing copy and storage keys. Old CareerCraft data is migrated.

---

## Notes and limitations
- "Login" is name-based and stored only in this browser's `localStorage`. It is a convenience for restoring a workspace, not real authentication; anyone using the same browser can open a workspace by typing its name. Real accounts would need a backend database.
- The offline question bank has 10 questions per track. With Gemini turned on, reassessments get freshly generated questions every time.
- Never commit `.env.local`. It's already in `.gitignore`.
