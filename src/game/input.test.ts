import {describe,it,expect} from 'vitest';
import {InputController} from './input';
describe('repetição controlada',()=>{
 it('respeita DAS e ARR e ignora keydowns repetidos',()=>{const a:string[]=[]; const i=new InputController(x=>a.push(x),150,40);i.press('left');i.press('left');i.update(149);expect(a).toHaveLength(1);i.update(1);expect(a).toHaveLength(2);i.update(80);expect(a).toHaveLength(4);i.release('left');i.update(1000);expect(a).toHaveLength(4);});
 it('prioriza última direção pressionada e limpa ao pausar',()=>{const a:string[]=[];const i=new InputController(x=>a.push(x));i.press('left');i.press('right');i.update(150);expect(a).toEqual(['left','right','right']);i.clear();i.update(1000);expect(a).toHaveLength(3);});
});
