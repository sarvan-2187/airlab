import {expect,it} from 'vitest';
import {cameraFault,frameRate,connection} from './errors';
it('explains blocked, busy and missing cameras',()=>{
  expect(cameraFault('NotAllowedError')).toBe('blocked');
  expect(cameraFault('NotFoundError')).toBe('missing');
  expect(cameraFault('NotReadableError')).toBe('busy');
});
it('distinguishes slow video from startup jitter',()=>{
  expect(frameRate(2,1)).toBeNull();
  expect(frameRate(10,2)).toBe('slowVideo');
  expect(frameRate(50,2)).toBeNull();
});
it('allows offline work and explains that recording is local',()=>{
  expect(connection(false)).toBe('offline');
  expect(connection(true)).toBeNull();
});
