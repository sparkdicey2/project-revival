import {describe,it,expect} from 'vitest';
import {generateTrainingWeek,defaultPlan,normalizePlan,weekStart,localDay} from '@/lib/trainingSchedule';
import {availableExercises,eligibleExerciseIds} from '@/data/exercises';
import {profileName} from '@/lib/profileName';
import {mediaUrl} from '@/lib/mediaUrl';
const monday = new Date(2027,0,4);
describe('Weekly workout schedule',()=>{
 it.each([1,2,3,4,5,6,7])('generates exactly %i days',days=>{const result=generateTrainingWeek({...defaultPlan,days},monday);expect(new Set(result.slots.map(s=>s.date)).size).toBe(days);});
 it('honors exception weekdays',()=>{const result=generateTrainingWeek({...defaultPlan,excluded:[0,4]},monday);expect(result.slots.every(s=>![1,5].includes(new Date(s.at).getDay()))).toBe(true);});
 it('never chains all three days when recovery spacing is possible',()=>{for(let week=0;week<52;week++){const date=new Date(monday);date.setDate(date.getDate()+7*week);const result=generateTrainingWeek(defaultPlan,date);const days=result.slots.map(s=>(new Date(s.at).getDay()+6)%7);expect(days.every(d=>!(days.includes(d+1)&&days.includes(d+2)))).toBe(true);expect(result.consecutiveWarning).toBe(false);}});
 it('warns when exceptions force three consecutive days',()=>{expect(generateTrainingWeek({...defaultPlan,excluded:[3,4,5,6]},monday).consecutiveWarning).toBe(true);});
 it('allows higher frequency and removes exceptions for seven days',()=>{const plan=normalizePlan({...defaultPlan,days:7,excluded:[0,1]});expect(plan.excluded).toEqual([]);expect(generateTrainingWeek(plan,monday).slots).toHaveLength(7);});
 it.each(['morning','evening'] as const)('once daily uses only %s',timing=>{const result=generateTrainingWeek({...defaultPlan,timing},monday);expect(result.slots).toHaveLength(3);expect(result.slots.every(s=>s.period===timing)).toBe(true);expect(result.slots.every(s=>{const h=new Date(s.at).getHours();return timing==='morning'?h>=6&&h<10:h>=17&&h<21;})).toBe(true);});
 it('flexible means one session, either morning or evening',()=>{expect(generateTrainingWeek(defaultPlan,monday).slots).toHaveLength(3);});
 it('twice daily creates one morning and one evening session for each day',()=>{const slots=generateTrainingWeek({...defaultPlan,timing:'both'},monday).slots;expect(slots).toHaveLength(6);for(const day of new Set(slots.map(s=>s.date)))expect(slots.filter(s=>s.date===day).map(s=>s.period)).toEqual(['morning','evening']);});
 it('keeps a week stable across reloads but varies future weeks',()=>{expect(generateTrainingWeek(defaultPlan,monday)).toEqual(generateTrainingWeek(defaultPlan,new Date(2027,0,6)));const schedules=new Set(Array.from({length:12},(_,i)=>generateTrainingWeek(defaultPlan,new Date(2027,0,4+i*7)).slots.map(s=>s.date.slice(-2)+s.time).join()));expect(schedules.size).toBeGreaterThan(1);});
 it('uses Monday through Sunday calendar weeks',()=>{expect(localDay(weekStart(new Date(2027,0,10)))).toBe('2027-01-04');});
});
describe('Workout preference eligibility',()=>{
 it('defaults to Neutral and includes the full library',()=>expect(availableExercises()).toHaveLength(7));
 it('uses the agreed provisional Female shared list',()=>expect(availableExercises('both','female').map(e=>e.id)).toEqual(['skull','extension','row','pushup']));
 it('includes all current workouts for Male',()=>expect(availableExercises('both','male')).toHaveLength(7));
 it('combines preference with Home/Gym eligibility',()=>{expect(availableExercises('home','female').map(e=>e.id)).toEqual(['pushup']);expect(eligibleExerciseIds(['press','row','pushup'],'gym','female')).toEqual(['row']);});
});
describe('Signed-in display names',()=>{
 it('uses Google given name when no name was chosen',()=>expect(profileName('','',{given_name:'Ada',full_name:'Ada Lovelace'})).toBe('Ada'));
 it('falls back to the first part of a full name',()=>expect(profileName('','',{full_name:'Godwin Archibong'})).toBe('Godwin'));
 it('preserves chosen and existing names',()=>{expect(profileName('Coach','',{given_name:'Ada'})).toBe('Coach');expect(profileName('','Sparky',{given_name:'Ada'})).toBe('Sparky');});
});
describe('Portable media',()=>{
 it('resolves Lovable paths to a standalone origin',()=>expect(mediaUrl('/__l5e/assets-v1/id/image.gif')).toBe('https://sparky-fitflow.lovable.app/__l5e/assets-v1/id/image.gif'));
 it('preserves other media sources',()=>expect(mediaUrl('https://example.org/image.png')).toBe('https://example.org/image.png'));
});
