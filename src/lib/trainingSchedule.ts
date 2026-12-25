export type DailyTiming = 'morning' | 'evening' | 'flexible' | 'both';
export interface TrainingPlan { days: number; excluded: number[]; timing: DailyTiming; seed: number }
export const defaultPlan: TrainingPlan = { days: 3, excluded: [], timing: 'flexible', seed: 1 };
export const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export function normalizePlan(plan: TrainingPlan): TrainingPlan {
  const days = Math.max(1, Math.min(7, Math.round(plan.days)));
  const excluded = days === 7 ? [] : [...new Set(plan.excluded)].filter(d => d >= 0 && d < 7).slice(0, 7 - days);
  return { ...plan, days, excluded };
}
export function localDay(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}
export function weekStart(date: Date): Date {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  start.setDate(start.getDate() - (start.getDay() + 6) % 7);
  return start;
}
export function seededRandom(seed: string): () => number {
  let n = 2166136261;
  for (const c of seed) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
  return () => { n += 0x6d2b79f5; let t = Math.imul(n ^ n >>> 15, 1 | n); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export interface TrainingSlot { id: string; date: string; time: string; at: string; period: 'morning' | 'evening' }
export function generateTrainingWeek(input: TrainingPlan, date: Date): { slots: TrainingSlot[]; consecutiveWarning: boolean } {
  const plan = normalizePlan(input);
  const start = weekStart(date);
  const random = seededRandom(`${plan.seed}:${localDay(start)}`);
  const available = [0,1,2,3,4,5,6].filter(d => !plan.excluded.includes(d));
  const candidates: { days: number[]; penalty: number }[] = [];
  for (let mask = 0; mask < 128; mask++) {
    const days = available.filter(d => mask & (1 << d));
    if (days.length !== plan.days || days.reduce((m,d) => m | (1<<d),0) !== mask) continue;
    let run = 0, penalty = 0;
    for (let d=0; d<7; d++) { run = days.includes(d) ? run + 1 : 0; if (run >= 3) penalty++; }
    candidates.push({days,penalty});
  }
  const minimum = Math.min(...candidates.map(c => c.penalty));
  const best = candidates.filter(c => c.penalty === minimum);
  const picked = best[Math.floor(random() * best.length)];
  const slots: TrainingSlot[] = [];
  for (const day of picked?.days ?? []) {
    const periods: ('morning'|'evening')[] = plan.timing === 'both' ? ['morning','evening'] : [plan.timing === 'flexible' ? (random() < .5 ? 'morning':'evening') : plan.timing];
    for (const period of periods) {
      const at = new Date(start);
      at.setDate(at.getDate()+day);
      at.setHours((period === 'morning' ? 6 : 17) + Math.floor(random()*4), Math.floor(random()*4)*15, 0, 0);
      const date = localDay(at), time = `${String(at.getHours()).padStart(2,'0')}:${String(at.getMinutes()).padStart(2,'0')}`;
      slots.push({id:`${date}-${period}`, date, time, at:at.toISOString(), period});
    }
  }
  return {slots,consecutiveWarning: minimum > 0};
}