import { useState } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import type { History } from '@/store/useFitFlowStore';
import { getExercise } from '@/data/exercises';
import { localDay } from '@/lib/trainingSchedule';
import { formatTime } from '@/lib/workoutEngine';
export function WorkoutCalendar({history}: {history: History[]}) {
  const [selected,setSelected] = useState<Date>();
  const sessions = selected ? history.filter(h => localDay(new Date(h.date)) === localDay(selected)) : [];
  return <section className="card workout-calendar">
    <h2>Workout calendar</h2><p>Marked days have saved sessions. Select a day to see every set.</p>
    <Calendar mode="single" selected={selected} onSelect={setSelected} defaultMonth={history[0] ? new Date(history[0].date) : undefined}
      modifiers={{trained: history.map(h=>new Date(h.date))}} modifiersClassNames={{trained:'trained-day'}} />
    <Dialog open={!!selected} onOpenChange={open=>{if(!open)setSelected(undefined);}}>
      <DialogContent className="fit-dialog session-detail">
        <DialogTitle>{selected?.toLocaleDateString('en',{weekday:'long',month:'long',day:'numeric',year:'numeric'}) ?? 'Workout details'}</DialogTitle>
        <DialogDescription>{sessions.length ? 'Your saved workout records. Targets and actual reps are shown separately.' : 'No workouts saved on this day.'}</DialogDescription>
        {sessions.map(h=><section key={h.id} className="session-record">
          <h3>{new Date(h.date).toLocaleTimeString('en',{hour:'numeric',minute:'2-digit'})} · {h.queue.some(s=>s.completedReps===null)?'Finished early':'Complete'}</h3>
          <p>{formatTime(h.duration)} · {Math.round(h.kcal)} kcal · {h.volume} kg volume</p>
          {h.queue.map(s=><div key={s.id} className="set-record"><strong>{getExercise(s.exerciseId).name} · Set {s.setNumber}</strong><span>Target: {s.targetReps} reps · {s.weight} kg</span><span>{s.completedReps===null ? 'Not attempted' : `Completed: ${s.completedReps} reps · ${formatTime(s.seconds)}`}</span></div>)}
        </section>)}
      </DialogContent>
    </Dialog>
  </section>;
}