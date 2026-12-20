import {expect,it} from 'vitest';
import {project,sliderAt,handle,needleAngle,orbit} from './bench3d';
import {demoMeters,NO_FAULTS,AMMETER_MAX,VOLTMETER_MAX} from './demo';

it('tracks the rheostat handle even after rotating the board',()=>{
  for(const yaw of [-.45,0,.45]) for(const pitch of [.42,.8]){
    const view={yaw,pitch};
    for(const value of [0,.13,.5,.82,1]){
      // Keep the original grab offset when a finger travels beyond either stop.
      expect(sliderAt(project(handle(value + 1),view),view)).toBeCloseTo(value + 1);
      const pixel=project(handle(value),view);
      expect(sliderAt(pixel,view)).toBeCloseTo(value,5);
    }
  }
});
it('uses the same needle readings as the two flat meters',()=>{
  for(const slider of [0,.5,1]){
    const {i,v}=demoMeters(slider,NO_FAULTS);
    for(const [x,max] of [[i,AMMETER_MAX],[v,VOLTMETER_MAX]] as const)
      expect(needleAngle(x,max)).toBeCloseTo((-70+140*x/max)*Math.PI/180);
  }
});
it('bounds rotation to keep the board readable and the slider draggable',()=>{
  expect(orbit({yaw:0,pitch:.5},10000,-10000)).toEqual({yaw:.48,pitch:.38});
  expect(orbit({yaw:0,pitch:.5},-10000,10000)).toEqual({yaw:-.48,pitch:.92});
});
