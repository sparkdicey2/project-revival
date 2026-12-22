import { render, screen, cleanup } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Home } from '@/components/fitflow';
const { store } = vi.hoisted(() => ({ store: { current: {} as any } }));
vi.mock('@/store/useFitFlowStore', () => ({ useFitFlowStore: () => store.current }));
vi.mock('@tanstack/react-router', () => ({ Link: ({ children }: any) => <a>{children}</a>, useNavigate: () => vi.fn(), useRouterState: () => '/home' }));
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
