# Ascendra

## Demo Video

- **[Watch Working Demo Video on Google Drive](https://drive.google.com/file/d/1AhCaptCD01wZxcJ7rtjlrfVaPOG7smD7/view?usp=sharing)**

## Vercel app link
- **[https://ascendra-career.vercel.app/]**

**Discover where you stand. Build what you need. Own what comes next.**

Ascendra is an AI-assisted career development workspace for university students. It diagnoses real skill gaps with a short role-specific quiz, turns them into a roadmap paced to the student's real weekly study hours, adapts that plan when the student gets stuck, and tracks two separate signals:

- **Learning Progress**, from completed roadmap tasks
- **Demonstrated Proficiency**, from quiz scores only

---

## Core Features

- **1-Click Demo Student & Custom Onboarding:** Instant workspace preview (`Alex Rivera`) or personalized setup calibrated to your real weekly study hours (`3–25 hrs/week`).
- **AI Career Matchmaker ("Not Sure" Mode):** Recommends your Top 2 best-fit tech tracks across 6 illustrated roles (*Full-Stack, AI/ML, Cybersecurity, Data Science, Cloud/DevOps, SDE*).
- **5-Question Diagnostic & Explainable Skill Gaps:** Categorizes competencies into *Existing*, *Needs Improvement*, and *Missing*—explaining **why** each gap matters and what target level to reach.
- **Time-Calibrated Interactive Roadmap:** `roadmap.sh`-inspired weekly milestones packed with curated docs, tutorials, and practice links.
- **Portfolio Projects & Opportunity Launchpad:** Difficulty-tiered projects (*Beginner, Intermediate, Advanced*) with 1-click **ATS Resume Bullet** unlocks and pre-filtered search links for **Unstop, LinkedIn, Internshala, GitHub, and YouTube**.

---

## What Makes Ascendra Unique

1. **Dual Evidence-Based Telemetry:** Strictly separates **Learning Progress (%)** (completed roadmap tasks) from **Demonstrated Proficiency (%)** (verified diagnostic & reassessment quiz scores) so checking boxes alone never fakes mastery.
2. **Deterministic Task Locking During AI Recalibration:** When using the **Natural-Language Customizer** or **"I'm Stuck / Recalibrate"** mode, completed green milestones are locked in code while AI restructures only upcoming pending tasks.
3. **Continuous Adaptive Reassessment:** *"Assess Me Again"* generates fresh quizzes targeting your weakest gaps and updates your demonstrated proficiency and dashboard priorities dynamically.

---

## Tech Stack & AI Disclosure

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, Lucide React
- **AI Integration:** Google Gemini API (`@google/genai` SDK) with structured JSON outputs (`GEMINI_PRIMARY_MODEL` + automatic retry fallback to `GEMINI_FALLBACK_MODEL` and deterministic offline fallbacks)
- **AI Coding Assistance:** Used during architecture planning, TypeScript scaffolding, and UI prototyping

---

## Quick Local Setup

```bash
git clone <YOUR_PUBLIC_REPO_URL>
cd ascendra
npm install
cp .env.example .env.local
# Add your GEMINI_API_KEY inside .env.local
npm run dev
