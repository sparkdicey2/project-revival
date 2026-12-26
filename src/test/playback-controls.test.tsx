import { render, screen, cleanup, fireEvent, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Home, Baselines, SelectWorkouts, Settings, SaveProfile, Progress } from '@/components/fitflow';
const { store, navigate, google, savePrefs } = vi.hoisted(() => ({ store: { current: {} as any }, navigate: vi.fn(), google: vi.fn(), savePrefs: vi.fn() }));
vi.mock('@/store/useFitFlowStore', () => ({ useFitFlowStore: () => store.current }));
vi.mock('@tanstack/react-router', () => ({ Link: ({ children, to, onClick }: any) => <a href={to} onClick={(event) => { event.preventDefault(); onClick?.(event); }}>{children}</a>, useNavigate: () => navigate, useRouterState: () => '/home' }));
vi.mock('@/hooks/useFullscreen', () => ({ useFullscreen: () => ({ enter: vi.fn() }) }));
vi.mock('@/components/exercise-media', () => ({ ExerciseDemo: () => null, ExercisePoster: () => null }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {} }));
vi.mock('@/integrations/lovable', () => ({lovable:{auth:{signInWithOAuth:google}}}));
vi.mock('@/lib/guestStorage', () => ({saveGuestPreferences:savePrefs}));
afterEach(cleanup);
function setup(started: boolean, completed = false, index = 0) {
 store.current = {
  prefs: { selected: ['pushup'], level: 'Beginner', displayName: '', avatar: '💪', bodyMass: 70 },
  hydrated: true,
  queue: [1,2].map(n => ({ id: String(n), exerciseId: 'pushup', setNumber: n, targetReps: 15, weight: 0, seconds: 0, completedReps: n === 1 && completed ? 15 : null })),
  index, timer: { hasStarted: started, running: false, seconds: 0, ready: null },
 };
 render(<Home />);
}
describe('Workout completion control', () => {
 it('shows Next before the first Play', () => { setup(false); expect(screen.getByRole('button', { name: 'Next' })).toBeDefined(); });
 it('shows Done after Play, even while paused', () => { setup(true); expect(screen.getByRole('button', { name: 'Done Next' })).toBeDefined(); });
 it('keeps Done after returning to a completed set', () => { setup(false, true); expect(screen.getByRole('button', { name: 'Done Next' })).toBeDefined(); });
 it('shows Finish on the final set after playback starts', () => { setup(true, true, 1); expect(screen.getByRole('button', { name: 'Finish Next' })).toBeDefined(); });
});
describe('Quick editing after session completion', () => {
 it('links to exercise selection and returns the edited session to Home', () => {
  store.current = {
   prefs: { selected: ['pushup'], level: 'Beginner', displayName: '', avatar: '💪', bodyMass: 70 },
   hydrated: true, queue: [{ exerciseId: 'pushup', completedReps: 15, seconds: 0, weight: 0 }],
   index: 0, timer: { seconds: 0 }, setEditing: vi.fn(), setEditReturnTo: vi.fn(),
  };
  render(<Home />);
  const link = screen.getByRole('link', { name: 'Add more workouts' });
  expect(link).toHaveAttribute('href', '/select');
  fireEvent.click(link);
  expect(store.current.setEditing).toHaveBeenCalledWith(true);
  expect(store.current.setEditReturnTo).toHaveBeenCalledWith('/home');
 });
 it('starts the updated session directly instead of sending the user to Settings or signup', () => {
  navigate.mockClear();
  store.current = {
   prefs: { selected: ['pushup'], level: 'Beginner', baselines: {} }, hydrated: true,
   editing: true, editReturnTo: '/home', setEditing: vi.fn(), begin: vi.fn(), setQueue: vi.fn(),
  };
  render(<Baselines />);
  fireEvent.click(screen.getByRole('button', { name: 'Start new session' }));
  expect(store.current.begin).toHaveBeenCalledOnce();
  expect(navigate).toHaveBeenCalledWith({ to: '/home' });
  expect(store.current.setQueue).not.toHaveBeenCalled();
 });
});

describe('Setup launch and selection', () => {
 it('waits for Begin Workout before revealing a routine', () => {
  store.current = {prefs: {selected:['pushup'],displayName:'',avatar:'💪',bodyMass:70},queue:[],index:0,timer:{seconds:0},begin:vi.fn(),hydrated:true};
  render(<Home />);
  expect(store.current.begin).not.toHaveBeenCalled();
  expect(screen.queryByRole('button',{name:'Play'})).toBeNull();
  fireEvent.click(screen.getByRole('button',{name:'Begin Workout'}));
  expect(store.current.begin).toHaveBeenCalledOnce();
 });
 it.each([['home',1],['gym',6],['both',7]])('selects all only in %s', (environment,count) => {
  store.current = {prefs:{selected:[],environment},update:vi.fn()};
  const {rerender} = render(<SelectWorkouts />);
  fireEvent.click(screen.getByRole('checkbox',{name:'Select all available workouts'}));
  const ids = store.current.update.mock.calls[0][0].selected;
  expect(ids).toHaveLength(count);
  if(environment==='home') expect(ids).toEqual(['pushup']);
  if(environment==='gym') expect(ids).not.toContain('pushup');
  store.current.prefs.selected=ids;
  rerender(<SelectWorkouts />);
  fireEvent.click(screen.getByRole('checkbox',{name:'Select all available workouts'}));
  expect(store.current.update).toHaveBeenLastCalledWith({selected:[]});
 });
 it('applies level presets while keeping manual changes available', () => {
  store.current = {prefs:{selected:['press'],level:'Intermediate',baselines:{press:{reps:12,weight:30}}},update:vi.fn()};
  render(<Baselines />);
  fireEvent.click(screen.getByRole('button',{name:'Beginner 2 sets'}));
  expect(store.current.update.mock.calls[0][0].baselines.press).toEqual({reps:10,weight:15});
  fireEvent.change(screen.getByLabelText('Barbell Overhead Press weight'),{target:{value:'17'}});
  expect(store.current.update).toHaveBeenLastCalledWith({baselines:{press:{reps:12,weight:17}}});
 });
 it('cancelling the reset does not delete progress', () => {
  store.current={prefs:{selected:[],displayName:'',avatar:'💪',bodyMass:70,theme:'light',installDismissed:true},resetDevice:vi.fn()};
  render(<Settings />);
  fireEvent.click(screen.getByRole('button',{name:/Log out \/ Reset device/}));
  expect(screen.getByRole('dialog')).toBeDefined();
  fireEvent.click(screen.getByRole('button',{name:'Keep my progress'}));
  expect(store.current.resetDevice).not.toHaveBeenCalled();
 });
});

describe('Google sign-in', () => {
 it.each(['Create account','Sign in'])('preserves setup before Google from %s', async (mode) => {
  google.mockClear();savePrefs.mockClear();google.mockResolvedValue({redirected:true});savePrefs.mockResolvedValue(undefined);
  store.current={prefs:{selected:['pushup'],displayName:'Test'},update:vi.fn()};
  render(<SaveProfile />);
  fireEvent.click(screen.getByRole('button',{name:new RegExp(`^${mode}$`)}));
  fireEvent.click(screen.getByRole('button',{name:'Continue with Google'}));
  await waitFor(() => expect(google).toHaveBeenCalledWith('google',{redirect_uri:window.location.origin}));
  expect(savePrefs).toHaveBeenCalledWith({...store.current.prefs,onboarded:true});
  expect(savePrefs.mock.invocationCallOrder[0]).toBeLessThan(google.mock.invocationCallOrder[0]!);
 });
});

describe('Early finish and actual rep logs', () => {
 it('asks for actual reps and saves remaining sets as unattempted', async () => {
  store.current = {
   prefs:{selected:['pushup'],level:'Intermediate',displayName:'',avatar:'💪',bodyMass:70,soundEnabled:false},
   hydrated:true,queue:[1,2,3].map(n=>({id:String(n),exerciseId:'pushup',setNumber:n,targetReps:15,weight:0,seconds:0,completedReps:null})),
   index:0,timer:{hasStarted:true,running:false,seconds:12,ready:null,pause:vi.fn(),reset:vi.fn()},setQueue:vi.fn(),setIndex:vi.fn(),saveHistory:vi.fn().mockResolvedValue(true),setSessionEnded:vi.fn(),
  };
  render(<Home />);
  fireEvent.click(screen.getByRole('button',{name:'Done Next'}));
  fireEvent.click(screen.getByRole('button',{name:'I’m exhausted. Finish and save workout here.'}));
  fireEvent.change(screen.getByLabelText('Completed reps in this set'),{target:{value:'7'}});
  fireEvent.click(screen.getByRole('button',{name:'Yes, finish and save'}));
  await waitFor(()=>expect(store.current.saveHistory).toHaveBeenCalledOnce());
  const saved = store.current.saveHistory.mock.calls[0][0];
  expect(saved.queue[0].completedReps).toBe(7);
  expect(saved.queue[1].completedReps).toBeNull();
  expect(saved.duration).toBe(12);
  expect(store.current.setSessionEnded).toHaveBeenCalledWith(true);
 });
 it('cancelling early finish leaves workout data unchanged', () => {
  store.current = {prefs:{selected:['pushup'],displayName:'',avatar:'💪',bodyMass:70},hydrated:true,queue:[{id:'1',exerciseId:'pushup',setNumber:1,targetReps:15,completedReps:null,weight:0,seconds:0}],index:0,timer:{hasStarted:true,seconds:0,ready:null,pause:vi.fn()},setQueue:vi.fn(),saveHistory:vi.fn()};
  render(<Home />);
  fireEvent.click(screen.getByRole('button',{name:'Finish Next'}));
  fireEvent.click(screen.getByRole('button',{name:'I’m exhausted. Finish and save workout here.'}));
  fireEvent.click(screen.getByRole('button',{name:'No, keep going'}));
  expect(store.current.setQueue).not.toHaveBeenCalled();expect(store.current.saveHistory).not.toHaveBeenCalled();
 });
});
