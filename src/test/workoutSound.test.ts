import {it,expect,vi,afterEach} from 'vitest';
afterEach(()=>{vi.unstubAllGlobals();vi.resetModules();});
it('plays a countdown beep, start cue and three-note completion sound only after unlocking',async()=>{
 const oscillator = {frequency:{value:0},connect:vi.fn(),start:vi.fn(),stop:vi.fn()};
 const gain={gain:{setValueAtTime:vi.fn(),exponentialRampToValueAtTime:vi.fn()},connect:vi.fn()};
 const create = vi.fn(()=>oscillator);
 vi.stubGlobal('AudioContext',class { state='running';currentTime=0;destination={};resume=vi.fn().mockResolvedValue(undefined);createOscillator=create;createGain=()=>gain; });
 const {unlockWorkoutAudio,workoutSound}=await import('@/lib/workoutSound');
 workoutSound('countdown');expect(create).not.toHaveBeenCalled();
 unlockWorkoutAudio();workoutSound('countdown');expect(create).toHaveBeenCalledTimes(1);
 workoutSound('go');expect(create).toHaveBeenCalledTimes(2);
 workoutSound('complete');expect(create).toHaveBeenCalledTimes(5);
});
