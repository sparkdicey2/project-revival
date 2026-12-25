import { profileName } from "@/lib/profileName";
import { defaultPlan, generateTrainingWeek, seededRandom, type TrainingPlan } from "@/lib/trainingSchedule";
import { createContext, useContext, useEffect, useState, useRef, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { exercises, eligibleExerciseIds, type WorkoutPreference, type WorkoutEnvironment } from "@/data/exercises";
import {
  generateWorkout,
  type Baseline,
  type Strength,
  type WorkoutSet,
} from "@/lib/workoutEngine";
import { toast } from "sonner";
import { useWorkoutTimer } from "@/hooks/useWorkoutTimer";
import { loadGuest, saveGuestPreferences, saveGuestHistory, clearGuestCredential, deleteGuestProgress, transferGuestProgress } from "@/lib/guestStorage";
export interface Preferences {
  selected: string[];
  environment?: WorkoutEnvironment;
  workoutPreference?: WorkoutPreference;
  trainingPlan?: TrainingPlan;
  soundEnabled?: boolean;
  remindersEnabled?: boolean;
  remindedSlots?: string[];
  level: Strength;
  baselines: Record<string, Baseline>;
  theme: "light" | "dark";
  displayName: string;
  avatar: string;
  bodyMass: number;
  onboarded: boolean;
  installDismissed: boolean;
}
export interface History {
  id: string;
  date: string;
  queue: WorkoutSet[];
  duration: number;
  kcal: number;
  volume: number;
}
const defaults: Preferences = {
  selected: [],
  environment: "both",
  workoutPreference: "neutral",
  trainingPlan: defaultPlan,
  soundEnabled: true,
  remindersEnabled: false,
  remindedSlots: [],
  level: "Intermediate",
  baselines: Object.fromEntries(exercises.map((e) => [e.id, { reps: e.reps, weight: e.weight }])),
  theme: "light",
  displayName: "",
  avatar: "💪",
  bodyMass: 70,
  onboarded: false,
  installDismissed: false,
};
function useStore() {
  const timer = useWorkoutTimer();
  const identity = useRef<string | null>(null);
  const resetting = useRef(false);
  const [prefs, setPrefs] = useState<Preferences>(defaults);
  const [hydrated, setHydrated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [history, setHistory] = useState<History[]>([]);
  const [queue, setQueue] = useState<WorkoutSet[]>([]);
  const [index, setIndex] = useState(0);
  const [sessionEnded, setSessionEnded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editReturnTo, setEditReturnTo] = useState<"/settings" | "/home">("/settings");
  const [syncReady, setSyncReady] = useState(false);
  useEffect(() => {
    let cancelled = false;
    const load = async (next: User | null) => {
      if (cancelled) return;
      if (next?.id && identity.current === next.id) return;
      identity.current = next?.id ?? null;
      setUser(next);
      setSyncReady(false);
      if (next) {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session) await transferGuestProgress(session.access_token);
        } catch {
          identity.current = null;
          toast.error("Signed in, but your device progress could not be transferred. It is still preserved; refresh to retry.");
          setHydrated(true);
          return;
        }
        const { data, error } = await supabase
          .from("profiles")
          .select("preferences,display_name,avatar_url")
          .eq("id", next.id)
          .maybeSingle();
        if (error) toast.error("Could not load your saved profile. Please try again.");
        if (data) {
          const restored = {
            ...defaults,
            ...(data.preferences as unknown as Partial<Preferences>),
            displayName: profileName(data.display_name ?? "", prefs.displayName, next.user_metadata),
            avatar: data.avatar_url || "💪",
          };
          setPrefs((previous) =>
            Object.keys(data.preferences ?? {}).length
              ? { ...restored, onboarded: true }
              : {
                  ...previous,
                  displayName: profileName(data.display_name ?? "", previous.displayName, next.user_metadata),
                  avatar: data.avatar_url || previous.avatar,
                  onboarded: true,
                },
          );
          setQueue([]);
          setIndex(0);
        }
        const loadedHistory: History[] = [];
        let offset = 0;
        while (true) {
          const result = await supabase
            .from("workout_sessions")
            .select("*")
            .eq("user_id", next.id)
            .order("created_at", { ascending: false })
            .order("id", { ascending: false })
            .range(offset, offset + 199);
          if (result.error) {
            toast.error("Could not load your workout history. Please try again.");
            break;
          }
          if (!result.data.length) break;
          loadedHistory.push(...result.data.map((s) => ({
              id: s.id,
              date: s.created_at,
              queue: s.completed_sets as unknown as WorkoutSet[],
              duration: s.duration_seconds,
              kcal: s.kcal,
              volume: s.volume_kg,
            })));
          offset += result.data.length;
        }
        setHistory(loadedHistory);
        setSyncReady(!error);
      } else {
        try {
          const guest = await loadGuest();
          if (cancelled || identity.current !== null) return;
          setPrefs({ ...defaults, ...guest.prefs });
          setHistory(guest.history);
          setSyncReady(true);
        } catch {
          toast.error("Could not load your device progress. Please refresh to try again.");
        }
      }
      setHydrated(true);
    };
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT") return;
      window.setTimeout(() => void load(session?.user ?? null), 0);
    });
    void supabase.auth.getUser().then(({ data }) => load(data.user));
    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);
  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.classList.toggle("dark", prefs.theme === "dark");
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", prefs.theme === "dark" ? "#141c27" : "#f5f9fd");
    if (syncReady && !resetting.current) {
      const timer = setTimeout(() => {
        if (resetting.current) return;
        if (!user) {
          void saveGuestPreferences(prefs).catch(() => toast.error("Your profile changes could not be saved."));
          return;
        }
        void supabase
          .from("profiles")
          .update({
            preferences: JSON.parse(JSON.stringify(prefs)) as NonNullable<Json>,
            display_name: prefs.displayName,
            avatar_url: prefs.avatar,
          })
          .eq("id", user.id)
          .then(({ error }) => {
            if (error) toast.error("Your profile changes could not be saved.");
          });
      }, 500);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [prefs, hydrated, user, syncReady, history]);
  useEffect(() => {
    if (!hydrated || !syncReady || !prefs.onboarded || !prefs.remindersEnabled) return;
    const tick = () => {
      const now = Date.now();
      const slots = generateTrainingWeek(prefs.trainingPlan ?? defaultPlan, new Date(now)).slots;
      for (const slot of slots) {
        const delta = now - new Date(slot.at).getTime();
        if (delta < 0 || delta > 60000 || prefs.remindedSlots?.includes(slot.id)) continue;
        setPrefs(p => ({...p, remindedSlots: [...(p.remindedSlots ?? []),slot.id].slice(-30)}));
        toast('Time for your workout', {description: `Your ${slot.period} session is ready. Open Home to begin.`});
        if ('Notification' in window && Notification.permission === 'granted') {
          try { const note = new Notification('FitFlow — time to train', {body:'Your scheduled workout is ready.',tag:slot.id}); note.onclick=()=>{window.focus();window.location.assign('/home');}; } catch { /* The visible reminder remains available. */ }
        }
      }
    };
    tick(); const interval = window.setInterval(tick, 15000);
    return () => window.clearInterval(interval);
  }, [hydrated, syncReady, prefs.onboarded, prefs.remindersEnabled, prefs.trainingPlan, prefs.remindedSlots]);
  const update = (patch: Partial<Preferences>) => {
    if (resetting.current) { resetting.current = false; setSyncReady(true); }
    setPrefs((p) => {
      const next = { ...p, ...patch };
      return { ...next, selected: eligibleExerciseIds(next.selected, next.environment, next.workoutPreference) };
    });
  };
  const begin = (scheduledId?: string) => {
    setQueue(generateWorkout(eligibleExerciseIds(prefs.selected, prefs.environment, prefs.workoutPreference), prefs.level, prefs.baselines, scheduledId ? seededRandom(scheduledId + (prefs.trainingPlan?.seed ?? 1)) : Math.random, history));
    setIndex(0);
    setSessionEnded(false);
    timer.reset();
  };
  const saveHistory = async (entry: History) => {
    if (user) {
      const { error } = await supabase
        .from("workout_sessions")
        .upsert({
          id: entry.id,
          user_id: user.id,
          completed_sets: JSON.parse(JSON.stringify(entry.queue)) as NonNullable<Json>,
          duration_seconds: Math.round(entry.duration),
          kcal: entry.kcal,
          volume_kg: entry.volume,
          created_at: entry.date,
        });
      if (error) { toast.error("Workout finished, but saving failed. Keep this screen open and try again."); return false; }
    } else {
      try {
        await saveGuestHistory(entry, prefs);
      } catch {
        toast.error("Workout finished, but saving failed. Keep this screen open and try again.");
        return false;
      }
    }
    setHistory(h => [entry, ...h.filter(existing=>existing.id!==entry.id)]);
    return true;
  };
  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error("Could not sign out. Please try again.");
      return false;
    }
    setPrefs(defaults);
    setHistory([]);
    setQueue([]);
    setIndex(0);
    setSessionEnded(false);
    timer.reset();
    clearGuestCredential();
    toast.success("Signed out");
    return true;
  };
  const resetDevice = async () => {
    if (user || resetting.current) return false;
    resetting.current = true;
    setSyncReady(false);
    try {
      await deleteGuestProgress();
      setPrefs(defaults);
      setHistory([]);
      setQueue([]);
      setSessionEnded(false);
      setIndex(0);
      setEditing(false);
      setEditReturnTo("/settings");
      timer.reset();
      toast.success("Device progress permanently deleted");
      return true;
    } catch {
      resetting.current = false;
      setSyncReady(true);
      toast.error("Could not delete your progress. Nothing has been reset; please try again.");
      return false;
    }
  };
  return {
    timer,
    prefs,
    update,
    hydrated,
    user,
    history,
    queue,
    setQueue,
    sessionEnded,
    setSessionEnded,
    index,
    setIndex,
    begin,
    saveHistory,
    editing,
    setEditing,
    editReturnTo,
    setEditReturnTo,
    signOut,
    resetDevice,
  };
}
const StoreContext = createContext<ReturnType<typeof useStore> | null>(null);
export function FitFlowProvider({ children }: { children: ReactNode }) {
  const store = useStore();
  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}
export function useFitFlowStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("FitFlowProvider required");
  return ctx;
}
