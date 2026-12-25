import { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { ArrowRight, Bell, CalendarDays } from 'lucide-react';
import { useFitFlowStore } from '@/store/useFitFlowStore';
import { defaultPlan, normalizePlan, weekdays, generateTrainingWeek, weekStart, seededRandom, type TrainingPlan as Plan } from '@/lib/trainingSchedule';
import { eligibleExerciseIds, getExercise } from '@/data/exercises';
import { generateWorkout } from '@/lib/workoutEngine';
import { Page, Heading } from '@/components/fitflow';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { toast } from 'sonner';
export function TrainingPlan() {
  const store = useFitFlowStore();
  const {prefs,update,editing,editReturnTo} = store;
  const plan = prefs.trainingPlan ?? defaultPlan;
  const navigate = useNavigate();
  const [today,setToday] = useState<Date>();
  const [week,setWeek] = useState(0);
  const [detail,setDetail] = useState<string>();
  useEffect(()=>setToday(new Date()),[]);
  const save = (patch: Partial<Plan>) => update({trainingPlan:normalizePlan({...plan,...patch})});
  const date = today ? weekStart(today) : undefined;
  if(date) date.setDate(date.getDate()+7*week);
  const generated = date ? generateTrainingWeek(plan,date) : {slots:[],consecutiveWarning:false};
  const chosen = generated.slots.find(s=>s.id===detail);
  const routine = chosen ? generateWorkout(eligibleExerciseIds(prefs.selected,prefs.environment,prefs.workoutPreference),prefs.level,prefs.baselines,seededRandom(chosen.id+plan.seed),store.history) : [];
  return <Page nav={editing}>
    <Heading title="Workout Days" subtitle="A weekly rhythm that fits your life" back={editing?editReturnTo:'/baseline'} />
    <section className="card plan-card">
      <h2><CalendarDays size={22}/> Days per week</h2><p>We recommend 3–4 days with time to recover.</p>
      <div className="day-count" role="group" aria-label="Workout days per week">{[1,2,3,4,5,6,7].map(n=><button key={n} aria-pressed={plan.days===n} className={plan.days===n?'active':''} onClick={()=>save({days:n})}>{n}</button>)}</div>
      {plan.days<7&&<><h3>Unavailable days (exceptions)</h3><p>Choose up to {7-plan.days} days. We’ll never schedule a workout on them.</p><div className="exception-days">{weekdays.map((day,i)=><label key={day}><input type="checkbox" checked={plan.excluded.includes(i)} disabled={!plan.excluded.includes(i)&&plan.excluded.length>=7-plan.days} onChange={()=>save({excluded:plan.excluded.includes(i)?plan.excluded.filter(d=>d!==i):[...plan.excluded,i]})}/>{day}</label>)}</div></>}
    </section>
    <section className="card plan-card"><h2>How often each day?</h2><div className="frequency-options">
      <button className={plan.timing!=='both'?'active':''} aria-pressed={plan.timing!=='both'} onClick={()=>save({timing:'flexible'})}><strong>Once a day</strong><small>One session, your preferred time</small></button>
      <button className={plan.timing==='both'?'active':''} aria-pressed={plan.timing==='both'} onClick={()=>save({timing:'both'})}><strong>Twice a day</strong><small>Strictly morning and evening</small></button></div>
      {plan.timing!=='both'&&<><label className="timing-label">Preferred time<select value={plan.timing} onChange={e=>save({timing:e.target.value as Plan['timing']})}><option value="morning">Morning only</option><option value="evening">Evening only</option><option value="flexible">Flexible</option></select></label>{plan.timing==='flexible'&&<p>Both morning or evening — one session, not two.</p>}</>}
      <p className="helper">Morning sessions: 6–10 am. Evening: 5–9 pm, in your local time. Two sessions are optional; recovery comes first.</p>
    </section>
    <section className="card plan-card"><h2><Bell size={21}/> Workout reminders</h2><label className="settings-row"><span><strong>Reminders while the app is open</strong><small>Allow browser notifications to get a workout alert.</small></span><Switch aria-label="Workout reminders" checked={prefs.remindersEnabled??false} onCheckedChange={async enabled=>{
      if(!enabled){update({remindersEnabled:false});return;}
      if(window.top!==window.self){toast.error('Open the app in its own tab to allow notifications.');return;}
      if(!('Notification' in window)){toast.error('This browser does not support notifications.');return;}
      try {const permission=await Notification.requestPermission();if(permission==='granted')update({remindersEnabled:true});else toast.error('Allow notifications in your browser’s site settings first.');}catch{toast.error('Could not enable notifications. Open the app in its own tab.');}
    }}/></label><p>Closed-app push reminders require messaging setup. These reminders work while FitFlow is open; browser delivery may be delayed.</p></section>
    <section className="card plan-card"><div className="schedule-title"><button aria-label="Previous schedule week" disabled={!week} onClick={()=>setWeek(week-1)}>←</button><h2>Week of {date?.toLocaleDateString('en',{month:'short',day:'numeric'})??'…'}</h2><button aria-label="Next schedule week" disabled={week>=11} onClick={()=>setWeek(week+1)}>→</button></div>
      {generated.consecutiveWarning&&<p className="helper">Your frequency and exception days require some consecutive workouts. Adjust them for more recovery time.</p>}
      <div className="schedule-list">{generated.slots.map(slot=><button key={slot.id} onClick={()=>setDetail(slot.id)}><strong>{new Date(slot.at).toLocaleDateString('en',{weekday:'long',month:'short',day:'numeric'})}</strong><span>{new Date(slot.at).toLocaleTimeString('en',{hour:'numeric',minute:'2-digit'})} · {slot.period}</span><small>{prefs.selected.length} exercises · View routine</small></button>)}</div>
    </section>
    <div className="sticky-action"><button className="primary" disabled={!prefs.selected.length} onClick={()=>{if(editing){store.setEditing(false);void navigate({to:editReturnTo});}else void navigate({to:'/save'});}}>{editing?'Save schedule':'Save & Continue'} <ArrowRight size={19}/></button></div>
    <Dialog open={!!chosen} onOpenChange={open=>{if(!open)setDetail(undefined);}}><DialogContent className="fit-dialog session-detail"><DialogTitle>Scheduled workout</DialogTitle><DialogDescription>{chosen?new Date(chosen.at).toLocaleString('en'):''}. Targets adapt to your completed history when you start.</DialogDescription>{routine.map(s=><div className="set-record" key={s.id}><strong>{getExercise(s.exerciseId).name} · Set {s.setNumber}</strong><span>{s.targetReps} reps · {s.weight} kg</span></div>)}<button className="primary" disabled={!routine.length} onClick={()=>{store.begin(chosen?.id);void navigate({to:'/home'});}}>Begin Workout <ArrowRight size={18}/></button></DialogContent></Dialog>
  </Page>;
}
