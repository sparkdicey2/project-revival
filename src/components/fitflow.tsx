import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState, useRef, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Dumbbell,
  House,
  ChartNoAxesColumn,
  Settings2,
  UserRound,
  Maximize,
  Minimize,
  Flame,
  Timer,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Lightbulb,
  Plus,
  Minus,
  Sun,
  Moon,
  LogOut,
  Smartphone,
  X,
  CheckCircle2,
  Mail,
  LockKeyhole,
  Trophy,
  RotateCcw,
  Weight,
} from "lucide-react";
import { useFitFlowStore } from "@/store/useFitFlowStore";
import { getExercise, exercises, availableExercises, workoutEnvironments, type Equipment } from "@/data/exercises";
import {
  completeSet,
  formatTime,
  calculateKcal,
  workoutVolume,
  setsPerLevel,
  strengthPresets,
  type Strength,
} from "@/lib/workoutEngine";
import { ExerciseDemo, ExercisePoster } from "@/components/exercise-media";
import { useFullscreen } from "@/hooks/useFullscreen";

import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { saveGuestPreferences } from "@/lib/guestStorage";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { mediaUrl } from "@/lib/mediaUrl";
import { workoutSound, unlockWorkoutAudio } from "@/lib/workoutSound";
import { WorkoutCalendar } from "@/components/workout-calendar";
import { SessionConfetti } from "@/components/session-confetti";
import athlete from "@/assets/athlete.asset.json";
export function Brand() {
  return (
    <div className="brand">
      <svg viewBox="0 0 50 50" aria-hidden="true">
        <path d="M14 5h33L34 18H1zM15 22h20L24 33H15v13L5 37V32z" fill="currentColor" />
      </svg>
      <div>
        <div className="wordmark">
          Fit<span>Flow</span>
        </div>
        <p>Train. Track. Thrive.</p>
      </div>
    </div>
  );
}
export function Page({ children, nav = false }: { children: ReactNode; nav?: boolean }) {
  const store = useFitFlowStore();
  return (
    <main className={`app-shell ${nav ? "with-nav" : ""}`}>
      <div className="mint-wave" />
      <div className="page-content">{children}</div>
      {nav && <BottomNav />}
      {!store.hydrated && (
        <div className="loading-screen">
          <Brand />
        </div>
      )}
    </main>
  );
}
function BottomNav() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {(
        [
          { to: "/home", label: "Home", Icon: House },
          { to: "/workouts", label: "Workouts", Icon: Dumbbell },
          { to: "/progress", label: "Progress", Icon: ChartNoAxesColumn },
          { to: "/settings", label: "Settings", Icon: Settings2 },
        ] as const
      ).map(({ to, label, Icon }) => (
        <Link key={to} to={to} className={path === to ? "active" : ""}>
          <Icon size={21} />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}
export function Heading({
  title,
  subtitle,
  back,
}: {
  title: string;
  subtitle: string;
  back: "/" | "/select" | "/home" | "/settings" | "/environment" | "/baseline";
}) {
  return (
    <header className="screen-heading">
      <Link to={back} className="back-button" aria-label="Go back">
        <ArrowLeft size={23} />
      </Link>
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </header>
  );
}
export function Welcome() {
  const { prefs, hydrated } = useFitFlowStore();
  const navigate = useNavigate();
  const fullscreen = useFullscreen();
  useEffect(() => {
    if (hydrated && prefs.onboarded) void navigate({ to: "/home", replace: true });
  }, [hydrated, prefs.onboarded, navigate]);
  return (
    <Page>
      <div className="welcome">
        <Brand />
        <div className="welcome-art">
          <div className="welcome-orbit" />
          <img src={mediaUrl(athlete.url)} width={260} height={209} alt="" fetchPriority="high" />
        </div>
        <div className="welcome-copy">
          <h1>Welcome</h1>
          <p>Let’s get you started</p>
          <button
            className="primary welcome-start"
            onClick={() => {
              void fullscreen.enter();
              void navigate({ to: "/environment" });
            }}
          >
            Start <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </Page>
  );
}
export function WorkoutEnvironment() {
  const { prefs, update, editing, editReturnTo } = useFitFlowStore();
  const navigate = useNavigate();
  return (
    <Page>
      <Heading title="Where do you train?" subtitle="Choose home, gym, or both. You can change this anytime." back={editing ? editReturnTo : "/"} />
      <div className="environment-options">
        {workoutEnvironments.map((option) => {
          const Icon = option.id === "home" ? House : option.id === "gym" ? Dumbbell : Plus;
          return (
            <button key={option.id} className="primary environment-choice" onClick={() => {
              update({ environment: option.id });
              void navigate({ to: "/select" });
            }}>
              <Icon size={28} />
              <span><strong>{option.label}</strong><small>{option.detail}</small></span>
              <ArrowRight size={20} />
            </button>
          );
        })}
      </div>
      <p className="environment-note">Both includes every exercise in FitFlow. Your current choice: {workoutEnvironments.find((o) => o.id === (prefs.environment ?? "both"))?.label}.</p>
    </Page>
  );
}
function EnvironmentFilters() {
  const { prefs, update } = useFitFlowStore();
  return (
    <div className="environment-filter">
      <span className="section-label">WHERE YOU TRAIN</span>
      <div className="segments" role="group" aria-label="Workout environment">
        {workoutEnvironments.map((option) => (
          <button key={option.id} aria-pressed={(prefs.environment ?? "both") === option.id} className={(prefs.environment ?? "both") === option.id ? "active" : ""} onClick={() => update({ environment: option.id })}>
            {option.id === "home" ? "Home" : option.id === "gym" ? "Gym" : "Both"}
          </button>
        ))}
      </div>
      <p>Changing this removes selected exercises that don’t match.</p>
    </div>
  );
}
function WorkoutPreferenceFilter() {
  const {prefs,update} = useFitFlowStore();
  return <div className="environment-filter"><span className="section-label">WORKOUT PREFERENCE</span><div className="segments" role="group" aria-label="Workout preference">{(['male','female','neutral'] as const).map(value=><button key={value} aria-pressed={(prefs.workoutPreference??'neutral')===value} className={(prefs.workoutPreference??'neutral')===value?'active':''} onClick={()=>update({workoutPreference:value})}>{value[0]?.toUpperCase()}{value.slice(1)}</button>)}</div><p>Preference groups, not ability limits. Neutral shows every exercise. Changing this removes selections outside the group.</p></div>;
}
export function SelectWorkouts() {
  const { prefs, update, editing, editReturnTo } = useFitFlowStore();
  const navigate = useNavigate();
  const available = availableExercises(prefs.environment, prefs.workoutPreference);
  const selectedCount = available.filter((e) => prefs.selected.includes(e.id)).length;
  return (
    <Page>
      <Heading
        title="Select Your Workouts"
        subtitle="Choose the exercises you can do"
        back={editing ? editReturnTo : "/environment"}
      />
      <EnvironmentFilters />
      {editing && <WorkoutPreferenceFilter />}
      <div className="selection-meta">
        <label className="select-all">
          <Checkbox className="select-all-circle" aria-label="Select all available workouts"
            checked={selectedCount === available.length ? true : selectedCount > 0 ? "indeterminate" : false}
            onCheckedChange={() => update({ selected: selectedCount === available.length ? [] : available.map((e) => e.id) })} />
          <span>Select all</span>
        </label>
        <span>{prefs.selected.length} selected</span>
      </div>
      <div className="exercise-grid">
        {availableExercises(prefs.environment, prefs.workoutPreference).map((e) => {
          const selected = prefs.selected.includes(e.id);
          return (
            <button
              key={e.id}
              aria-pressed={selected}
              className={`exercise-choice ${selected ? "selected" : ""}`}
              onClick={() =>
                update({
                  selected: selected
                    ? prefs.selected.filter((id) => id !== e.id)
                    : [...prefs.selected, e.id],
                })
              }
            >
              <ExercisePoster key={e.id} exercise={e} />
              {selected && (
                <span className="choice-check">
                  <Check size={14} />
                </span>
              )}
              <strong>{e.name}</strong>
              <span className="equipment-label">
                {e.equipment === "bodyweight"
                  ? "No equipment"
                  : e.equipment === "landmine"
                    ? "Landmine"
                    : e.equipment}
              </span>
            </button>
          );
        })}
      </div>
      <div className="sticky-action">
        <button
          className="primary"
          disabled={!prefs.selected.length}
          onClick={() => void navigate({ to: "/baseline" })}
        >
          Continue <ArrowRight size={19} />
        </button>
      </div>
    </Page>
  );
}
const groups: Record<Equipment, string> = {
  barbell: "BARBELL EXERCISES",
  dumbbell: "DUMBBELL EXERCISES",
  landmine: "LANDMINE / T-BAR EXERCISES",
  bodyweight: "BODYWEIGHT EXERCISES",
};
export function Baselines() {
  const { prefs, update, editing, setEditing, setQueue, editReturnTo, begin } = useFitFlowStore();
  const navigate = useNavigate();
  const setBaseline = (id: string, key: "reps" | "weight", value: number) =>
    update({
      baselines: {
        ...prefs.baselines,
        [id]: {
          ...(prefs.baselines[id] ?? { reps: 15, weight: 0 }),
          [key]: Math.max(
            0,
            Math.min(key === "reps" ? 100 : 1000, Number.isFinite(value) ? value : 0),
          ),
        },
      },
    });
  return (
    <Page>
      <Heading
        title="Set Reps & Weights"
        subtitle="Adjust your baseline reps and weights"
        back="/select"
      />
      <div className="level-section">
        <span className="section-label">YOUR STRENGTH LEVEL</span>
        <div className="segments">
          {(["Beginner", "Intermediate", "Advanced"] as Strength[]).map((level) => (
            <button
              key={level}
              className={prefs.level === level ? "active" : ""}
                onClick={() => update({ level, baselines: { ...prefs.baselines, ...strengthPresets(level) } })}
            >
              {level}
              <small>{setsPerLevel[level]} sets</small>
            </button>
          ))}
        </div>
      </div>
      <p className="helper">Level presets are starting suggestions, not a strength assessment. Choose a comfortable weight and adjust any value below.</p>
      {(Object.keys(groups) as Equipment[]).map((group) => {
        const list = exercises.filter(
          (e) => e.equipment === group && prefs.selected.includes(e.id),
        );
        if (!list.length) return null;
        return (
          <section className="baseline-group" key={group}>
            <h2>{groups[group]}</h2>
            {group === "barbell" && <p className="helper">Total weight: bar + plates</p>}
            {list.map((e) => {
              const base = prefs.baselines[e.id] ?? { reps: e.reps, weight: e.weight };
              return (
                <div className="baseline-card" key={e.id}>
                  <img src={e.image} alt="" />
                  <div className="baseline-details">
                    <h3>{e.name}</h3>
                    <label className="reps-label">
                      Reps:{" "}
                      <input
                        aria-label={`${e.name} baseline reps`}
                        type="number"
                        min="0"
                        max="100"
                        value={base.reps}
                        onChange={(ev) => setBaseline(e.id, "reps", +ev.target.value)}
                      />
                    </label>
                    <div className="slider-row">
                      <span>0</span>
                      <input
                        aria-label={`${e.name} reps slider`}
                        type="range"
                        min="0"
                        max="100"
                        value={base.reps}
                        onChange={(ev) => setBaseline(e.id, "reps", +ev.target.value)}
                      />
                      <span>100</span>
                    </div>
                    {group === "bodyweight" ? (
                      <p className="bodyweight">
                        <Weight size={15} />
                        Bodyweight (No added weight)
                      </p>
                    ) : (
                      <div className="weight-row">
                        <span>
                          Weight <strong>{base.weight} kg</strong>
                        </span>
                        <div className="stepper">
                          <button
                            aria-label={`Decrease ${e.name} weight`}
                            onClick={() => setBaseline(e.id, "weight", base.weight - 1)}
                          >
                            <Minus size={15} />
                          </button>
                          <label>
                            <input
                              type="number"
                              min="0"
                              step="0.5"
                              aria-label={`${e.name} weight`}
                              value={base.weight}
                              onChange={(ev) => setBaseline(e.id, "weight", +ev.target.value)}
                            />{" "}
                            kg
                          </label>
                          <button
                            aria-label={`Increase ${e.name} weight`}
                            onClick={() => setBaseline(e.id, "weight", base.weight + 1)}
                          >
                            <Plus size={15} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        );
      })}
      <div className="sticky-action">
        <button
          className="primary"
          disabled={!prefs.selected.length}
          onClick={() => {
            if (editing) {
              setEditing(false);
              if (editReturnTo === "/home") begin();
              else setQueue([]);
              toast.success("Workout preferences updated");
              void navigate({ to: editReturnTo });
            } else void navigate({ to: "/schedule" });
          }}
        >
          {editing && editReturnTo === "/home" ? "Start new session" : "Save & Continue"} <ArrowRight size={19} />
        </button>
      </div>
    </Page>
  );
}
export function SaveProfile() {
  const { prefs, update, user } = useFitFlowStore();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signup" | "signin">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmation, setConfirmation] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (user) {
      update({ onboarded: true });
      void navigate({ to: "/home" });
    }
  }, [user, navigate]);
  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setBusy(true);
    setError("");
    try { await saveGuestPreferences({ ...prefs, onboarded: true }); }
    catch { setBusy(false); setError("Could not preserve your device progress. Please try again."); return; }
    const result =
      mode === "signup"
        ? await supabase.auth.signUp({
            email,
            password,
            options: {
              emailRedirectTo: window.location.origin,
              data: { display_name: prefs.displayName },
            },
          })
        : await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (result.error) {
      setError(result.error.message);
      return;
    }
    if (mode === "signup" && !result.data.session) {
      setConfirmation(true);
      toast.success("Check your email to confirm your account.");
    } else {
      update({ onboarded: true });
      void navigate({ to: "/home" });
    }
  };
  return (
    <Page>
      <div className="save-profile">
        <Brand />
        <div className="save-symbol">
          <UserRound size={34} />
          <span>
            <Check size={13} />
          </span>
        </div>
        <h1>Save Your Progress</h1>
        <p>Sign in so you won’t have to set up your workouts again.</p>
        {confirmation ? (
          <div className="card confirmation">
            <Mail size={32} />
            <h2>Check your inbox</h2>
            <p>Confirm your email to activate your FitFlow account, then return here to sign in.</p>
            <button
              className="primary"
              onClick={() => {
                setConfirmation(false);
                setMode("signin");
              }}
            >
              Back to sign in
            </button>
          </div>
        ) : (
          <form onSubmit={submit}>
            <div className="segments auth-segments">
              <button
                type="button"
                className={mode === "signup" ? "active" : ""}
                onClick={() => setMode("signup")}
              >
                Create account
              </button>
              <button
                type="button"
                className={mode === "signin" ? "active" : ""}
                onClick={() => setMode("signin")}
              >
                Sign in
              </button>
            </div>
            {mode === "signup" && (
              <label>
                Display name
                <input
                  placeholder="What should we call you?"
                  value={prefs.displayName}
                  onChange={(e) => update({ displayName: e.target.value })}
                />
              </label>
            )}
            <label>
              Email address
              <div className="input-icon">
                <Mail size={18} />
                <input
                  required
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </label>
            <label>
              Password
              <div className="input-icon">
                <LockKeyhole size={18} />
                <input
                  required
                  minLength={8}
                  type="password"
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </label>
            {error && (
              <p role="alert" className="form-error">
                {error}
              </p>
            )}
            <button className="primary" disabled={busy}>
              {busy ? "Please wait…" : mode === "signup" ? "Create my account" : "Sign in"}{" "}
              <ArrowRight size={18} />
            </button>
          </form>
        )}
        <button className="secondary-button google-signin" disabled={busy} onClick={async () => {
          setBusy(true);
          setError("");
          try {
            await saveGuestPreferences({ ...prefs, onboarded: true });
            const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
            if (result.error) setError(result.error.message);
          } catch { setError("Could not start Google sign-in. Your device progress is unchanged; please try again."); }
          finally { setBusy(false); }
        }}><svg className="google-logo" viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M43.61 24.46c0-1.36-.12-2.66-.35-3.92H24v7.42h11a9.4 9.4 0 0 1-4.08 6.18v5.14h6.61c3.87-3.56 6.08-8.81 6.08-14.82Z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.82 13.53-4.72l-6.61-5.14c-1.83 1.23-4.18 1.97-6.92 1.97-5.32 0-9.84-3.59-11.46-8.42H5.71v5.3A20 20 0 0 0 24 44Z"/><path fill="#FBBC05" d="M12.54 27.69A12 12 0 0 1 12 24c0-1.28.18-2.52.54-3.69v-5.3H5.71A20 20 0 0 0 4 24c0 3.23.77 6.29 1.71 8.99l6.83-5.3Z"/><path fill="#EA4335" d="M24 11.89c3 0 5.68 1.03 7.8 3.06l5.85-5.85A19.56 19.56 0 0 0 24 4 20 20 0 0 0 5.71 15.01l6.83 5.3C14.16 15.48 18.68 11.89 24 11.89Z"/></svg>Continue with Google</button>
        <div className="guest-divider"><span>or start without an account</span></div>
        <button
          className="secondary-button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await saveGuestPreferences({ ...prefs, onboarded: true });
              update({ onboarded: true });
              void navigate({ to: "/home" });
            } catch { setError("Could not save your setup. Please try again."); }
            finally { setBusy(false); }
          }}
        >
          Save on this device <ChevronRight size={18} />
        </button>
        <p className="privacy-note">Your workouts, your pace. You can sign in anytime.</p>
      </div>
    </Page>
  );
}
function AppHeader({hideProfile = false}: {hideProfile?: boolean}) {
  const { prefs } = useFitFlowStore();
  const full = useFullscreen();
  return (
    <header className="app-header">
      <Brand />
      <div className="header-actions">
        <button
          className="icon-button fullscreen-button"
          aria-label={full.isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          onClick={() => void full.toggle()}
        >
          {full.isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
        </button>
        {!hideProfile && <Link to="/settings" className="profile-button" aria-label="Your profile">
          {prefs.avatar.startsWith("https://") ? (
            <img src={prefs.avatar} alt="Your avatar" />
          ) : prefs.avatar === "💪" ? (
            <UserRound size={22} />
          ) : (
            <span>{prefs.avatar}</span>
          )}
        </Link>}
      </div>
    </header>
  );
}
export function Home() {
  const store = useFitFlowStore();
  const { prefs, queue, index, begin, setQueue, setIndex, saveHistory } = store;
  const navigate = useNavigate();
  const timer = store.timer;
  const full = useFullscreen();
  const [prompt, setPrompt] = useState(false);
  const [no, setNo] = useState(false);
  const [actual, setActual] = useState("");
  const [expanded, setExpanded] = useState(false);
  const finished = store.sessionEnded || (queue.length > 0 && queue.every((set) => set.completedReps !== null));
  const [exhausted,setExhausted] = useState(false);
  const [celebrating,setCelebrating] = useState(false);
  const [retryEntry,setRetryEntry] = useState<import('@/store/useFitFlowStore').History>();
  const scrollOnStart = useRef(false);
  const demoRef = useRef<HTMLDivElement>(null);
  const readyPrevious = useRef<number | null>(null);
  useEffect(()=>{
    if(scrollOnStart.current && queue.length && !finished){
      scrollOnStart.current=false;
      const frame = requestAnimationFrame(()=>demoRef.current?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'}));
      return ()=>cancelAnimationFrame(frame);
    }
    return undefined;
  },[queue,finished]);
  useEffect(()=>{
    if(prefs.soundEnabled !== false && timer.running && timer.ready !== readyPrevious.current){
      if(timer.ready !== null && timer.ready <= 3) workoutSound('countdown');
      else if(timer.ready === null && readyPrevious.current === 1) workoutSound('go');
    }
    readyPrevious.current=timer.ready;
  },[timer.ready,timer.running,prefs.soundEnabled]);
  const celebrate = () => {setCelebrating(true); if(prefs.soundEnabled !== false) workoutSound('complete');};
  const [saving, setSaving] = useState(false);
  const current = queue[index];
  const exercise = getExercise(current?.exerciseId ?? "pushup");
  const completed = queue.filter((s) => s.completedReps !== null).length;
  const playbackStarted = timer.hasStarted || completed > 0;
  const duration = queue.reduce((sum, s) => sum + s.seconds, 0) + timer.seconds;
  const kcal =
    queue.reduce(
      (sum, s) => sum + calculateKcal(s.seconds, getExercise(s.exerciseId).met, prefs.bodyMass),
      0,
    ) + calculateKcal(timer.seconds, exercise.met, prefs.bodyMass);
  const progress = queue.length ? Math.round((completed / queue.length) * 100) : 0;
  const finish = async (reps: number, early = false) => {
    if (!current || saving) return;
    if(prefs.soundEnabled !== false) unlockWorkoutAudio();
    setSaving(true);
    const next = completeSet(queue, index, reps, timer.seconds);
    setQueue(next);
    setPrompt(false);
    setExhausted(false);
    setNo(false);
    setActual("");
    timer.reset();
    if (
      reps < current.targetReps &&
      next.some((s, i) => i > index && s.exerciseId === current.exerciseId)
    ) {
      toast.success(
        `Updated next ${exercise.name} set to ${next.find((s, i) => i > index && s.exerciseId === current.exerciseId)?.targetReps} reps`,
      );
    }
    if (!early && index + 1 < queue.length) {
      setIndex(index + 1);
      setTimeout(() => timer.play(), 0);
    } else {
      store.setSessionEnded(true);
      const entry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        queue: next,
        duration,
        kcal,
        volume: workoutVolume(next),
      };
      if (await saveHistory(entry)) { celebrate(); toast.success(early ? "Workout saved. Rest and recover." : "Workout complete. You showed up!"); }
      else setRetryEntry(entry);
    }
    setSaving(false);
  };
  const hour = new Date().getHours();
  return (
    <Page nav>
      <AppHeader />
      <section className="greeting">
        <img src={mediaUrl(athlete.url)} alt="" />
        <h1>
          Good {hour < 12 ? "Morning" : hour < 17 ? "Afternoon" : "Evening"}
          {prefs.displayName ? `, ${prefs.displayName.split(" ")[0]}` : ","}
        </h1>
        <p>Let’s crush today’s workout.</p>
        <div className="accent-stroke" />
      </section>
      <div className="stats-bar">
        <div>
          <Flame className="flame" size={25} />
          <span>
            <strong>
              {Math.round(kcal)} <small>kcal</small>
            </strong>
            <em>Est. Burn</em>
          </span>
        </div>
        <div>
          <Timer size={24} />
          <span>
            <strong>{formatTime(duration)}</strong>
            <em>Session</em>
          </span>
        </div>
        <div>
          <ChartNoAxesColumn className="green" size={25} />
          <span>
            <strong>{progress}%</strong>
            <em>Goal Progress</em>
          </span>
        </div>
      </div>
      {!prefs.selected.length ? (
        <div className="card empty-state">
          <Dumbbell size={40} />
          <h2>Your journey starts here</h2>
          <p>Choose your exercises to create a workout that fits you.</p>
          <Link className="primary" to="/select">
            Choose workouts <ArrowRight size={18} />
          </Link>
        </div>
      ) : !queue.length ? (
        <div className="card empty-state">
          <Dumbbell size={40} />
          <h2>Your journey starts here</h2>
          <p>Your exercises, reps, and weights are ready. Start when you’re ready.</p>
          <button className="primary" onClick={()=>{scrollOnStart.current=true;setCelebrating(false);begin();}}>Begin Workout <ArrowRight size={18} /></button>
        </div>
      ) : finished ? (
        <div className="card finish-card">
          {celebrating && <SessionConfetti />}
          {retryEntry && <><p role="alert">Your session has not been saved yet. Keep this page open and retry.</p><button className="primary" disabled={saving} onClick={async()=>{setSaving(true);if(await saveHistory(retryEntry)){setRetryEntry(undefined);celebrate();}setSaving(false);}}>Retry saving workout</button></>}
          <Trophy size={52} />
          <span className="eyebrow">SESSION COMPLETE</span>
          <h2>Stronger than yesterday.</h2>
          <p>
            {completed} sets · {Math.round(kcal)} kcal · {workoutVolume(queue)} kg lifted
          </p>
          <button
            className="primary"
            disabled={!!retryEntry || saving}
            onClick={() => {
              setCelebrating(false);
              scrollOnStart.current=true;
              begin();
              timer.reset();
            }}
          >
            Start a new workout <RotateCcw size={18} />
          </button>
          <Link to="/select" className="secondary-action" onClick={() => {
            store.setEditing(true);
            store.setEditReturnTo("/home");
          }}>
            <Plus size={18} /> Add more workouts
          </Link>
          <Link to="/progress" className="text-link">
            View your progress
          </Link>
        </div>
      ) : (
        <>
          <article className="active-exercise">
            <div className="exercise-top">
              <div>
                <span className="mint-pill">
                  Exercise {new Set(queue.slice(0, index + 1).map((s) => s.exerciseId)).size} /{" "}
                  {prefs.selected.length}
                </span>
                <h2>{exercise.name}</h2>
                <p>{exercise.cue}</p>
                <span className="set-caption">
                  Set {current?.setNumber ?? 1} of {setsPerLevel[prefs.level]} · {completed} /{" "}
                  {queue.length} sets complete
                </span>
              </div>
              <div className={`timer-ring ${timer.ready !== null ? "getting-ready" : ""}`}>
                <svg viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="43" className="ring-track" />
                  <circle
                    cx="50"
                    cy="50"
                    r="43"
                    className="ring-progress"
                    style={{
                      strokeDasharray: 270,
                      strokeDashoffset:
                        270 *
                        (1 -
                          (timer.ready !== null
                            ? (5 - timer.ready) / 5
                            : Math.min(1, timer.seconds / 60))),
                    }}
                  />
                </svg>
                <strong>{timer.ready !== null ? timer.ready : formatTime(timer.seconds)}</strong>
                <small>
                  {timer.ready !== null ? "GET READY" : timer.running ? "ACTIVE" : "READY"}
                </small>
              </div>
            </div>
            <div className="demo-media" ref={demoRef}>
              <ExerciseDemo
                key={exercise.id}
                exercise={exercise}
                mode={
                  expanded
                    ? "paused"
                    : timer.ready !== null
                      ? "ready"
                      : timer.running
                        ? "playing"
                        : "paused"
                }
              />
              {timer.ready !== null && (
                <div className="ready-overlay">
                  <span>GET READY</span>
                  <strong>{timer.ready}</strong>
                </div>
              )}
              <div className="reps-badge">
                <RotateCcw size={19} />
                <strong>
                  {current?.completedReps ?? 0} / {current?.targetReps ?? 15} <span>Reps</span>
                </strong>
                {exercise.equipment !== "bodyweight" && <small>{current?.weight} kg</small>}
              </div>
              <button
                className="media-expand"
                aria-label="Expand exercise demonstration"
                onClick={() => {
                  timer.pause();
                  setExpanded(true);
                }}
              >
                <Maximize size={20} />
              </button>
            </div>
          </article>
          <div className={`playback ${playbackStarted ? "set-started" : ""}`}>
            <button
              disabled={index === 0}
              onClick={() => {
                timer.pause();
                timer.reset();
                setIndex(Math.max(0, index - 1));
              }}
            >
              <span>
                <SkipBack size={23} fill="currentColor" />
                <small>Previous</small>
              </span>
            </button>
            <button
              className="play-control"
              disabled={current?.completedReps !== null}
              aria-label={timer.running ? "Pause workout" : playbackStarted ? "Resume workout" : "Start workout"}
              onClick={() => {
                if (timer.running) timer.pause();
                else {
                  if(prefs.soundEnabled !== false) unlockWorkoutAudio();
                  void full.enter();
                  timer.play();
                }
              }}
            >
              {!playbackStarted ? <strong>Start</strong> : timer.running ? (
                <Pause size={29} fill="currentColor" />
              ) : (
                <Play size={29} fill="currentColor" />
              )}
            </button>
            <button
              className="completion-control"
              disabled={!current}
              onClick={() => {
                timer.pause();
                if (current?.completedReps !== null) {
                  timer.reset();
                  setIndex(Math.min(queue.length - 1, index + 1));
                  return;
                }
                setNo(false);
                setPrompt(true);
              }}
            >
              <span>
                {playbackStarted ? (
                  <>
                    <strong>{index === queue.length - 1 ? "Finish" : "Done"}</strong>
                    <small>Next</small>
                  </>
                ) : (
                  <>
                    <SkipForward size={23} fill="currentColor" />
                    <small>Next</small>
                  </>
                )}
              </span>
            </button>
          </div>
          <div className="pro-tip">
            <Lightbulb size={31} />
            <div>
              <h3>Pro Tip</h3>
              <p>{exercise.tip}</p>
            </div>
          </div>
          <p className="workout-footnote">One set at a time. You’ve got this.</p>
        </>
      )}
      <Dialog open={prompt} onOpenChange={setPrompt}>
        <DialogContent className="fit-dialog" onInteractOutside={(e) => e.preventDefault()}>
          <div className="modal-symbol">
            <CheckCircle2 size={32} />
          </div>
          <DialogTitle>
            {no
              ? "How many reps did you do?"
              : `Did you complete ${current?.targetReps ?? 0} reps?`}
          </DialogTitle>
          <DialogDescription>
            {no
              ? "Every rep counts. We’ll adjust your remaining sets to your pace."
              : "Take a breath. Let us know how that set went."}
          </DialogDescription>
          {no ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void finish(Math.max(0, Math.min(100, Number(actual))));
              }}
            >
              <label className="actual-reps-label">
                Completed reps
                <input
                  autoFocus
                  type="number"
                  required
                  min="0"
                  max="100"
                  value={actual}
                  onChange={(e) => setActual(e.target.value)}
                />
              </label>
              <button className="primary" disabled={saving}>
                Submit & Continue <ArrowRight size={18} />
              </button>
            </form>
          ) : (
            <>
              <button
                className="primary"
                disabled={saving}
                onClick={() => void finish(current?.targetReps ?? 0)}
              >
                Yes, I did <Check size={19} />
              </button>
              <button className="no-button" onClick={() => setNo(true)}>
                <strong>No</strong>
                <span>If no, click to enter amount done</span>
              </button>
            </>
          )}
          <button className="danger-button" disabled={saving} onClick={()=>{setPrompt(false);setActual(actual||'0');setExhausted(true);}}>I’m exhausted. Finish and save workout here.</button>
        </DialogContent>
      </Dialog>
      <Dialog open={exhausted} onOpenChange={setExhausted}><DialogContent className="fit-dialog"><DialogTitle>Finish and save your workout here?</DialogTitle><DialogDescription>Your completed sets will be saved. Enter the reps you managed in this set; remaining sets stay marked not attempted.</DialogDescription><label className="actual-reps-label">Completed reps in this set<input aria-label="Completed reps in this set" type="number" min="0" max="100" value={actual} onChange={e=>setActual(e.target.value)} /></label><button className="primary" disabled={saving || !actual.trim() || !Number.isFinite(Number(actual)) || Number(actual)<0 || Number(actual)>100} onClick={()=>void finish(Number(actual),true)}>Yes, finish and save</button><button className="secondary-button confirm-no" disabled={saving} onClick={()=>{setExhausted(false);setPrompt(true);}}>No, keep going</button></DialogContent></Dialog>
      <Dialog open={expanded} onOpenChange={setExpanded}>
        <DialogContent className="fit-dialog expanded-demo">
          <DialogTitle>{exercise.name}</DialogTitle>
          <DialogDescription>{exercise.cue}</DialogDescription>
          <ExerciseDemo key={exercise.id} exercise={exercise} mode="expanded" />
          <div className="pro-tip compact">
            <Lightbulb size={24} />
            <p>{exercise.tip}</p>
          </div>
        </DialogContent>
      </Dialog>
    </Page>
  );
}
export function Workouts() {
  const { queue, prefs, begin } = useFitFlowStore();
  const navigate = useNavigate();
  const done = queue.filter((s) => s.completedReps !== null).length;
  return (
    <Page nav>
      <AppHeader />
      <div className="tab-heading">
        <span className="eyebrow">YOUR DAILY TRAINING</span>
        <h1>Today’s Workout</h1>
        <p>A little variety. A lot of progress.</p>
      </div>
      <div className="queue-summary card">
        <div>
          <strong>{queue.length}</strong>
          <span>Total sets</span>
        </div>
        <div>
          <strong>{done}</strong>
          <span>Completed</span>
        </div>
        <div>
          <strong>{queue.length - done}</strong>
          <span>To go</span>
        </div>
      </div>
      <div className="section-title">
        <h2>Your workout queue</h2>
        <span>{prefs.level}</span>
      </div>
      {queue.length ? (
        <div className="queue-list">
          {queue.map((s, i) => {
            const e = getExercise(s.exerciseId);
            return (
              <div
                className={`queue-card ${s.completedReps !== null ? "complete" : ""}`}
                key={s.id}
              >
                <span className="queue-number">
                  {s.completedReps !== null ? <Check size={16} /> : String(i + 1).padStart(2, "0")}
                </span>
                <img src={e.image} alt="" />
                <div>
                  <h3>{e.name}</h3>
                  <p>
                    Set {s.setNumber} · {s.completedReps ?? s.targetReps} reps{" "}
                    {s.weight ? `· ${s.weight} kg` : ""}
                  </p>
                </div>
                {s.completedReps !== null && <CheckCircle2 className="green" size={18} />}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card empty-state">
          <Dumbbell size={40} />
          <h2>Your next great workout</h2>
          <p>
            {prefs.selected.length
              ? "Generate a fresh, interleaved workout queue."
              : "Select a few exercises to get started."}
          </p>
          <button
            className="primary"
            onClick={() => {
              if (prefs.selected.length) {
                begin();
                void navigate({ to: "/home" });
              } else void navigate({ to: "/select" });
            }}
          >
            Create workout <ArrowRight size={18} />
          </button>
        </div>
      )}
      <div className="pro-tip compact">
        <Lightbulb size={24} />
        <p>Exercises are mixed to give each muscle group a breather.</p>
      </div>
    </Page>
  );
}
export function Progress() {
  const { history } = useFitFlowStore();
  return (
    <Page nav>
      <AppHeader />
      <div className="tab-heading">
        <span className="eyebrow">EVERY REP ADDS UP</span>
        <h1>Your Progress</h1>
        <p>Celebrate how far you’ve come.</p>
      </div>
      <div className="progress-grid">
        <div className="card">
          <Trophy size={25} />
          <strong>{history.length}</strong>
          <span>Workouts completed</span>
        </div>
        <div className="card">
          <Flame size={25} />
          <strong>{Math.round(history.reduce((a, h) => a + h.kcal, 0))}</strong>
          <span>Estimated kcal burned</span>
        </div>
        <div className="card">
          <Dumbbell size={25} />
          <strong>
            {history.reduce((a, h) => a + h.volume, 0).toLocaleString()}
            <small> kg</small>
          </strong>
          <span>Total training volume</span>
        </div>
        <div className="card">
          <Timer size={25} />
          <strong>
            {Math.round(history.reduce((a, h) => a + h.duration, 0) / 60)}
            <small> min</small>
          </strong>
          <span>Time invested</span>
        </div>
      </div>
      <WorkoutCalendar history={history} />
      <div className="section-title">
        <h2>Workout history</h2>
        <span>Recent sessions</span>
      </div>
      {history.length ? (
        history.map((h) => (
          <div className="card history-card" key={h.id}>
            <span className="history-icon">
              <CheckCircle2 size={22} />
            </span>
            <div>
              <h3>
                {new Date(h.date).toLocaleDateString("en", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </h3>
              <p>{new Date(h.date).toLocaleTimeString('en',{hour:'numeric',minute:'2-digit'})}</p>
              <p>
                {h.queue.filter((s) => s.completedReps !== null).length} sets ·{" "}
                {formatTime(h.duration)} · {Math.round(h.kcal)} kcal
              </p>
            </div>
            <span className="mint-pill">{h.queue.some(s=>s.completedReps===null)?"Finished early":"Complete"}</span>
          </div>
        ))
      ) : (
        <div className="card empty-state">
          <ChartNoAxesColumn size={42} />
          <h2>A fresh start looks good on you</h2>
          <p>Finish your first session and your progress will appear here.</p>
          <Link to="/home" className="primary">
            Let’s train <ArrowRight size={18} />
          </Link>
        </div>
      )}
      <p className="workout-footnote">
        Calories are MET-based estimates, not a medical measurement.
      </p>
    </Page>
  );
}
export function Settings() {
  const { prefs, update, user, setEditing, setEditReturnTo, signOut, setQueue, resetDevice } = useFitFlowStore();
  const navigate = useNavigate();
  const full = useFullscreen();
  const [resetOpen, setResetOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  return (
    <Page nav>
      <AppHeader hideProfile />
      <div className="tab-heading">
        <span className="eyebrow">MAKE FITFLOW YOURS</span>
        <h1>Settings</h1>
        <p>Your goals. Your preferences. Your pace.</p>
      </div>
      <section className="settings-section">
        <h2>YOUR PROFILE</h2>
        <div className="card profile-settings">
          <div className="profile-preview">
            {prefs.avatar.startsWith("https://") ? (
              <img src={prefs.avatar} alt="Profile avatar" />
            ) : (
              prefs.avatar
            )}
          </div>
          <div>
            <label>
              Display name
              <input
                aria-label="Display name"
                placeholder="Your name"
                value={prefs.displayName}
                onChange={(e) => update({ displayName: e.target.value })}
              />
            </label>
            <p>{user?.email ?? "Training on this device"}</p>
          </div>
        </div>
        <div className="avatar-options" aria-label="Choose avatar">
          {["💪", "🌿", "⚡", "🏃", "🧘"].map((a) => (
            <button
              key={a}
              className={prefs.avatar === a ? "selected" : ""}
              aria-label={`Choose ${a} avatar`}
              onClick={() => update({ avatar: a })}
            >
              {a}
            </button>
          ))}
        </div>
      </section>
      <section className="settings-section">
        <h2>WORKOUT PREFERENCES</h2>
        <WorkoutPreferenceFilter />
        <div className="card settings-card">
          <button
            className="settings-row"
            onClick={() => {
              setEditing(true);
              setEditReturnTo("/settings");
              void navigate({ to: "/select" });
            }}
          >
            <Dumbbell size={22} />
            <span>
              <strong>Edit available workouts</strong>
              <small>{prefs.selected.length} exercises · Reps & weights</small>
            </span>
            <ChevronRight size={18} />
          </button>
          <div className="settings-divider" />
          <Link className="settings-row" to="/environment" onClick={() => {
            setEditing(true);
            setEditReturnTo("/settings");
          }}>
            <House size={22} />
            <span><strong>Where you train</strong><small>{workoutEnvironments.find((o) => o.id === (prefs.environment ?? "both"))?.label} · Home, gym or both</small></span>
            <ChevronRight size={18} />
          </Link>
          <div className="settings-divider" />
          <Link className="settings-row" to="/schedule" onClick={()=>{setEditing(true);setEditReturnTo('/settings');}}><Timer size={22}/><span><strong>Workout days & reminders</strong><small>{prefs.trainingPlan?.days??3} days per week · Plan your rhythm</small></span><ChevronRight size={18}/></Link>
          <div className="settings-divider" />
          <div className="strength-setting">
            <strong>Strength level</strong>
            <div className="segments">
              {(["Beginner", "Intermediate", "Advanced"] as Strength[]).map((l) => (
                <button
                  key={l}
                  className={prefs.level === l ? "active" : ""}
                  onClick={() => {
                    update({ level: l });
                    setQueue([]);
                    toast.success(`Next workout: ${setsPerLevel[l]} sets per exercise`);
                  }}
                >
                  {l}
                  <small>{setsPerLevel[l]} sets</small>
                </button>
              ))}
            </div>
          </div>
          <div className="settings-divider" />
          <label className="settings-row">
            <Weight size={21} />
            <span>
              <strong>Body weight</strong>
              <small>For your calorie estimates</small>
            </span>
            <input
              className="body-mass"
              aria-label="Body weight in kilograms"
              type="number"
              min="20"
              max="300"
              value={prefs.bodyMass}
              onChange={(e) => update({ bodyMass: Math.max(20, Math.min(300, +e.target.value)) })}
            />
            <small>kg</small>
          </label>
        </div>
      </section>
      <section className="settings-section">
        <h2>DISPLAY & APP EXPERIENCE</h2>
        <div className="card settings-card">
          <div className="settings-row">
            {prefs.theme === "dark" ? <Moon size={22} /> : <Sun size={22} />}
            <span>
              <strong>Dark mode</strong>
              <small>{prefs.theme === "dark" ? "Easy on the eyes" : "Light, airy and fresh"}</small>
            </span>
            <Switch
              aria-label="Dark mode"
              checked={prefs.theme === "dark"}
              onCheckedChange={(checked) => update({ theme: checked ? "dark" : "light" })}
            />
          </div>
          <div className="settings-divider" />
          <label className="settings-row"><Timer size={22}/><span><strong>Workout sounds</strong><small>Countdown and session completion</small></span><Switch aria-label="Workout sounds" checked={prefs.soundEnabled!==false} onCheckedChange={checked=>{if(checked)unlockWorkoutAudio();update({soundEnabled:checked});}}/></label>
          <div className="settings-divider" />
          <button className="settings-row" onClick={() => void full.toggle()}>
            <Maximize size={21} />
            <span>
              <strong>{full.isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}</strong>
              <small>More focus. Fewer distractions.</small>
            </span>
            <ChevronRight size={18} />
          </button>
        </div>
        {!prefs.installDismissed && (
          <div className="install-tip">
            <Smartphone size={25} />
            <div>
              <h3>Add to Home Screen</h3>
              <p>
                For full-screen mode on iPhone, tap Share → Add to Home Screen. On Android, open the
                browser menu → Install app.
              </p>
            </div>
            <button
              aria-label="Dismiss install tip"
              onClick={() => update({ installDismissed: true })}
            >
              <X size={16} />
            </button>
          </div>
        )}
      </section>
      <section className="settings-section">
        <h2>ACCOUNT</h2>
        <div className="card settings-card">
          {user ? (
            <button
              className="settings-row"
              onClick={async () => {
                if (await signOut()) void navigate({ to: "/", replace: true });
              }}
            >
              <LogOut size={21} />
              <span>
                <strong>Sign out</strong>
                <small>{user.email}</small>
              </span>
              <ChevronRight size={18} />
            </button>
          ) : (
            <>
            <Link className="settings-row" to="/save">
              <UserRound size={22} />
              <span>
                <strong>Save your progress</strong>
                <small>Sign in to sync your workouts</small>
              </span>
              <ChevronRight size={18} />
            </Link>
            <div className="settings-divider" />
            <button className="settings-row" onClick={() => setResetOpen(true)}>
              <LogOut size={21} /><span><strong>Log out / Reset device</strong><small>Permanently delete this device’s progress</small></span><ChevronRight size={18} />
            </button>
            </>
          )}
        </div>
      </section>
      <Dialog open={resetOpen} onOpenChange={(open) => { if (!deleting) setResetOpen(open); }}>
        <DialogContent className="fit-dialog" onInteractOutside={(event) => { if (deleting) event.preventDefault(); }}>
          <DialogTitle>Delete your device progress?</DialogTitle>
          <DialogDescription>Your progress is currently saved for this device. Logging out will permanently delete your workout history and preferences. You will not be able to recover them. You can then start fresh or sign in with Google.</DialogDescription>
          <button className="primary" disabled={deleting} onClick={() => setResetOpen(false)}>Keep my progress</button>
          <button className="secondary-button" disabled={deleting} onClick={async () => {
            setDeleting(true);
            if (await resetDevice()) { setResetOpen(false); void navigate({ to: "/", replace: true }); }
            setDeleting(false);
          }}>{deleting ? "Deleting…" : "Yes, delete my progress"}</button>
        </DialogContent>
      </Dialog>
      <div className="settings-footer">
        <Brand />
        <span>Version 1.1 · Made for your momentum</span>
      </div>
    </Page>
  );
}
