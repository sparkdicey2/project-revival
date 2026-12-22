import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Home, Baselines } from '@/components/fitflow';
const { store, navigate } = vi.hoisted(() => ({ store: { current: {} as any }, navigate: vi.fn() }));
vi.mock('@/store/useFitFlowStore', () => ({ useFitFlowStore: () => store.current }));
vi.mock('@tanstack/react-router', () => ({ Link: ({ children, to, onClick }: any) => <a href={to} onClick={(event) => { event.preventDefault(); onClick?.(event); }}>{children}</a>, useNavigate: () => navigate, useRouterState: () => '/home' }));
vi.mock('@/hooks/useFullscreen', () => ({ useFullscreen: () => ({ enter: vi.fn() }) }));
vi.mock('@/components/exercise-media', () => ({ ExerciseDemo: () => null, ExercisePoster: () => null }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {} }));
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
