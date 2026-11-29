"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  AssessmentReport,
  CareerAppState,
  CareerPathState,
  CareerTrackId,
  PortfolioProject,
  RoadmapBlock,
  StudentProfile,
} from "@/types/career";
import { CAREER_TRACKS, createDemoState } from "@/lib/careers";
import { calibrateWeekRanges, clampHours, isTrackId, mergeAdaptedRoadmap } from "@/lib/engine";

/**
 * Persistence model
 * -----------------
 * localStorage["ascendra_store_v1"] = {
 *   currentUser: "<user key>" | null,
 *   users: { "<user key>": CareerAppState, ... }
 * }
 * A user key is the normalised student name, so entering the same name on the
 * landing page later restores that student's profile, pinned paths, roadmap
 * progress and quiz history. The demo student lives under its own key and
 * never overwrites a real student's workspace.
 */
const STORE_KEY = "ascendra_store_v1";
const LEGACY_KEY = "careercraft_state_v1";
export const DEMO_USER_KEY = "__demo_student__";

type Slot = "primary" | "secondary";

interface StoreShape {
  currentUser: string | null;
  users: Record<string, CareerAppState>;
}

const EMPTY_STATE: CareerAppState = {
  profile: null,
  primaryCareer: null,
  secondaryCareer: null,
  activeSlot: "primary",
};

const EMPTY_STORE: StoreShape = { currentUser: null, users: {} };

export function userKeyFor(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

// ---------------------------------------------------------------------------
// sanitising (protects against corrupted / older localStorage data)
// ---------------------------------------------------------------------------
function sanitizeCareer(raw: unknown): CareerPathState | null {
  const c = raw as Partial<CareerPathState> | null;
  if (!c || !isTrackId(c.trackId) || !c.latestAssessment) return null;
  const a = c.latestAssessment as Partial<AssessmentReport>;
  const score = Number(a.proficiencyScore);
  return {
    trackId: c.trackId,
    roleTitle: c.roleTitle || CAREER_TRACKS.find((t) => t.id === c.trackId)?.title || c.trackId,
    pinnedAt: c.pinnedAt || new Date().toISOString(),
    latestAssessment: {
      takenAt: a.takenAt || new Date().toISOString(),
      proficiencyScore: Number.isFinite(score) ? Math.max(0, Math.min(100, score)) : 0,
      stage: a.stage || "Explorer",
      skills: Array.isArray(a.skills) ? a.skills : [],
      reviews: Array.isArray(a.reviews) ? a.reviews : [],
    },
    assessmentHistory: Array.isArray(c.assessmentHistory) ? c.assessmentHistory : [],
    roadmap: Array.isArray(c.roadmap)
      ? c.roadmap
          .filter((b) => b && Array.isArray(b.tasks))
          .map((b) => ({ ...b, tasks: b.tasks.map((t) => ({ ...t, completed: !!t.completed, resources: Array.isArray(t.resources) ? t.resources : [] })) }))
      : [],
    projects: Array.isArray(c.projects) ? c.projects : [],
  };
}

/** Enforce slot invariants: primary is filled first; activeSlot always points at a real path. */
function normalizeState(s: CareerAppState): CareerAppState {
  let primaryCareer = s.primaryCareer;
  let secondaryCareer = s.secondaryCareer;
  let activeSlot: Slot = s.activeSlot === "secondary" ? "secondary" : "primary";
  if (!primaryCareer && secondaryCareer) {
    primaryCareer = secondaryCareer;
    secondaryCareer = null;
    activeSlot = "primary";
  }
  if (activeSlot === "secondary" && !secondaryCareer) activeSlot = "primary";
  return { ...s, primaryCareer, secondaryCareer, activeSlot };
}

function sanitizeState(raw: unknown): CareerAppState {
  const s = raw as Partial<CareerAppState> | null;
  if (!s || typeof s !== "object") return EMPTY_STATE;
  const p = s.profile as Partial<StudentProfile> | null | undefined;
  const profile: StudentProfile | null =
    p && typeof p.name === "string" && p.name.trim()
      ? {
          name: p.name.trim(),
          degreeYear: p.degreeYear || "Undergraduate Student",
          existingSkills: Array.isArray(p.existingSkills) ? p.existingSkills.map(String) : [],
          interests: Array.isArray(p.interests) ? p.interests.map(String) : [],
          weeklyHours: clampHours(p.weeklyHours),
          targetRole: isTrackId(p.targetRole) ? p.targetRole : "not_sure",
        }
      : null;
  return normalizeState({
    profile,
    primaryCareer: sanitizeCareer(s.primaryCareer),
    secondaryCareer: sanitizeCareer(s.secondaryCareer),
    activeSlot: s.activeSlot === "secondary" ? "secondary" : "primary",
  });
}

function readStore(): StoreShape {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoreShape>;
      const users: Record<string, CareerAppState> = {};
      for (const [k, v] of Object.entries(parsed.users || {})) users[k] = sanitizeState(v);
      const currentUser = parsed.currentUser && users[parsed.currentUser] ? parsed.currentUser : null;
      return { currentUser, users };
    }
    // one-time migration from the old single-workspace CareerCraft key
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const st = sanitizeState(JSON.parse(legacy));
      if (st.profile) {
        const key = st.profile.name === "Alex Rivera" ? DEMO_USER_KEY : userKeyFor(st.profile.name);
        return { currentUser: key, users: { [key]: st } };
      }
    }
  } catch (err) {
    console.error("Failed to read Ascendra workspace:", err);
  }
  return EMPTY_STORE;
}

function recalibrateCareer(c: CareerPathState | null, hours: number): CareerPathState | null {
  return c ? { ...c, roadmap: calibrateWeekRanges(c.roadmap, hours) } : null;
}

// ---------------------------------------------------------------------------
interface CareerContextValue {
  state: CareerAppState;
  isHydrated: boolean;
  activeCareer: CareerPathState | null;
  learningProgress: number;
  demonstratedProficiency: number;
  savedUsers: { key: string; name: string; paths: number }[];
  findSavedProfile: (name: string) => StudentProfile | null;
  loadDemoStudent: () => void;
  /** Save/"log in" a profile. Restores the saved workspace if the name exists. */
  saveProfile: (profile: StudentProfile) => { restored: boolean; state: CareerAppState };
  setActiveSlot: (slot: Slot) => void;
  pinCareerPath: (
    slot: Slot,
    trackId: CareerTrackId,
    assessment: AssessmentReport,
    roadmap: RoadmapBlock[],
    projects: PortfolioProject[]
  ) => void;
  deleteCareerPath: (slot: Slot) => void;
  toggleRoadmapTask: (taskId: string) => void;
  updateAdaptedRoadmap: (revisedPending: RoadmapBlock[], pendingHoursPerWeek?: number) => void;
  applyReassessment: (newReport: AssessmentReport) => void;
  toggleProjectBuilt: (projectId: string) => void;
  logout: () => void;
  resetAll: () => void;
}

const CareerContext = createContext<CareerContextValue | undefined>(undefined);

export function CareerProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<StoreShape>(EMPTY_STORE);
  const [isHydrated, setIsHydrated] = useState(false);
  const storeRef = useRef(store);
  useEffect(() => {
    storeRef.current = store;
  }, [store]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from localStorage
    setStore(readStore());
    setIsHydrated(true);

    // keep multiple tabs in sync
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORE_KEY) setStore(readStore());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(store));
      localStorage.removeItem(LEGACY_KEY);
    } catch (err) {
      console.error("Failed to persist Ascendra workspace:", err);
    }
  }, [store, isHydrated]);

  const state: CareerAppState = useMemo(
    () => (store.currentUser && store.users[store.currentUser]) || EMPTY_STATE,
    [store]
  );

  /** Update the current user's workspace (no-op when nobody is logged in). */
  const setState = useCallback((updater: (prev: CareerAppState) => CareerAppState) => {
    setStore((prev) => {
      if (!prev.currentUser) return prev;
      const current = prev.users[prev.currentUser] || EMPTY_STATE;
      const next = normalizeState(updater(current));
      if (next === current) return prev;
      return { ...prev, users: { ...prev.users, [prev.currentUser]: next } };
    });
  }, []);

  const activeCareer = state.activeSlot === "secondary" ? state.secondaryCareer : state.primaryCareer;

  // Learning Progress (%) — strictly from completed roadmap tasks of the active path
  const learningProgress = useMemo(() => {
    const allTasks = activeCareer?.roadmap.flatMap((b) => b.tasks) || [];
    if (allTasks.length === 0) return 0;
    return Math.round((allTasks.filter((t) => t.completed).length / allTasks.length) * 100);
  }, [activeCareer]);

  // Demonstrated Proficiency (%) — strictly from the latest quiz/reassessment score
  const demonstratedProficiency = activeCareer ? activeCareer.latestAssessment.proficiencyScore : 0;

  const updateActiveCareer = useCallback(
    (updater: (career: CareerPathState) => CareerPathState) => {
      setState((prev) => {
        const slot: Slot = prev.activeSlot === "secondary" && prev.secondaryCareer ? "secondary" : "primary";
        const current = slot === "primary" ? prev.primaryCareer : prev.secondaryCareer;
        if (!current) return prev;
        const updated = updater(current);
        return slot === "primary" ? { ...prev, primaryCareer: updated } : { ...prev, secondaryCareer: updated };
      });
    },
    [setState]
  );

  const savedUsers = useMemo(
    () =>
      Object.entries(store.users)
        .filter(([k, v]) => k !== DEMO_USER_KEY && v.profile)
        .map(([key, v]) => ({ key, name: v.profile!.name, paths: [v.primaryCareer, v.secondaryCareer].filter(Boolean).length })),
    [store.users]
  );

  const findSavedProfile = (name: string) => {
    const key = userKeyFor(name);
    if (!key || key === DEMO_USER_KEY) return null;
    return storeRef.current.users[key]?.profile || null;
  };

  const loadDemoStudent = () => {
    setStore((prev) => ({ currentUser: DEMO_USER_KEY, users: { ...prev.users, [DEMO_USER_KEY]: createDemoState() } }));
  };

  const saveProfile = (profile: StudentProfile) => {
    const key = userKeyFor(profile.name);
    const existing = storeRef.current.users[key];
    const hours = clampHours(profile.weeklyHours);
    const cleanProfile = { ...profile, weeklyHours: hours };
    let next: CareerAppState;
    if (existing) {
      const hoursChanged = existing.profile?.weeklyHours !== hours;
      next = normalizeState({
        ...existing,
        profile: cleanProfile,
        // a new weekly study budget re-labels every roadmap's week ranges
        primaryCareer: hoursChanged ? recalibrateCareer(existing.primaryCareer, hours) : existing.primaryCareer,
        secondaryCareer: hoursChanged ? recalibrateCareer(existing.secondaryCareer, hours) : existing.secondaryCareer,
      });
    } else {
      next = { ...EMPTY_STATE, profile: cleanProfile };
    }
    setStore((prev) => ({ currentUser: key, users: { ...prev.users, [key]: next } }));
    return { restored: !!existing, state: next };
  };

  const setActiveSlot = (slot: Slot) => setState((prev) => ({ ...prev, activeSlot: slot }));

  const pinCareerPath = (
    slot: Slot,
    trackId: CareerTrackId,
    assessment: AssessmentReport,
    roadmap: RoadmapBlock[],
    projects: PortfolioProject[]
  ) => {
    const meta = CAREER_TRACKS.find((t) => t.id === trackId);
    setState((prev) => {
      const hours = clampHours(prev.profile?.weeklyHours);
      const newPath: CareerPathState = {
        trackId,
        roleTitle: meta?.title || trackId,
        pinnedAt: new Date().toISOString(),
        latestAssessment: assessment,
        assessmentHistory: [{ takenAt: assessment.takenAt, score: assessment.proficiencyScore }],
        roadmap: calibrateWeekRanges(
          roadmap.map((b) => ({ ...b, tasks: b.tasks.map((t) => ({ ...t, completed: false })) })),
          hours
        ),
        projects: projects.map((p) => ({ ...p, built: false })),
      };
      // primary is always filled first
      const target: Slot = slot === "secondary" && !prev.primaryCareer ? "primary" : slot;
      let primaryCareer = target === "primary" ? newPath : prev.primaryCareer;
      let secondaryCareer = target === "secondary" ? newPath : prev.secondaryCareer;
      // never keep the same track pinned twice
      if (target === "primary" && secondaryCareer?.trackId === trackId) secondaryCareer = null;
      if (target === "secondary" && primaryCareer?.trackId === trackId) {
        primaryCareer = secondaryCareer;
        secondaryCareer = null;
        return { ...prev, primaryCareer, secondaryCareer, activeSlot: "primary" };
      }
      return { ...prev, primaryCareer, secondaryCareer, activeSlot: target };
    });
  };

  const deleteCareerPath = (slot: Slot) => {
    setState((prev) => {
      if (slot === "primary") {
        return { ...prev, primaryCareer: prev.secondaryCareer, secondaryCareer: null, activeSlot: "primary" };
      }
      return { ...prev, secondaryCareer: null, activeSlot: "primary" };
    });
  };

  const toggleRoadmapTask = (taskId: string) => {
    updateActiveCareer((career) => ({
      ...career,
      roadmap: career.roadmap.map((block) => ({
        ...block,
        tasks: block.tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)),
      })),
    }));
  };

  // Completed tasks stay exactly where they are; only pending work is replaced.
  const updateAdaptedRoadmap = (revisedPending: RoadmapBlock[], pendingHoursPerWeek?: number) => {
    setState((prev) => {
      const slot: Slot = prev.activeSlot === "secondary" && prev.secondaryCareer ? "secondary" : "primary";
      const career = slot === "primary" ? prev.primaryCareer : prev.secondaryCareer;
      if (!career) return prev;
      const roadmap = mergeAdaptedRoadmap(career.roadmap, revisedPending, clampHours(prev.profile?.weeklyHours), pendingHoursPerWeek);
      const updated = { ...career, roadmap };
      return slot === "primary" ? { ...prev, primaryCareer: updated } : { ...prev, secondaryCareer: updated };
    });
  };

  // Updates proficiency, stage, history and skill tiers — roadmap untouched.
  const applyReassessment = (newReport: AssessmentReport) => {
    updateActiveCareer((career) => ({
      ...career,
      latestAssessment: newReport,
      assessmentHistory: [...career.assessmentHistory, { takenAt: newReport.takenAt, score: newReport.proficiencyScore }],
    }));
  };

  const toggleProjectBuilt = (projectId: string) => {
    updateActiveCareer((career) => ({
      ...career,
      projects: career.projects.map((p) => (p.id === projectId ? { ...p, built: !p.built } : p)),
    }));
  };

  const logout = () => setStore((prev) => ({ ...prev, currentUser: null }));

  /** Erase the current user's workspace only. */
  const resetAll = () =>
    setStore((prev) => {
      if (!prev.currentUser) return prev;
      const users = { ...prev.users };
      delete users[prev.currentUser];
      return { currentUser: null, users };
    });

  return (
    <CareerContext.Provider
      value={{
        state,
        isHydrated,
        activeCareer,
        learningProgress,
        demonstratedProficiency,
        savedUsers,
        findSavedProfile,
        loadDemoStudent,
        saveProfile,
        setActiveSlot,
        pinCareerPath,
        deleteCareerPath,
        toggleRoadmapTask,
        updateAdaptedRoadmap,
        applyReassessment,
        toggleProjectBuilt,
        logout,
        resetAll,
      }}
    >
      {children}
    </CareerContext.Provider>
  );
}

export function useCareer() {
  const ctx = useContext(CareerContext);
  if (!ctx) throw new Error("useCareer must be used inside CareerProvider");
  return ctx;
}
