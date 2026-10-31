import {useCallback,useEffect,useRef,useState} from 'react';
import {Game} from './game/engine';
import {InputController,KEY_ACTIONS} from './game/input';
import {renderBoard} from './game/renderer';
import type {Action} from './game/types';
import {AudioManager} from './services/audio';
import {loadData,saveData} from './services/storage';

export function useGame(){
 const [game]=useState(()=>new Game());
 const [audio]=useState(()=>new AudioManager());
 const [data,setData]=useState(loadData);
 const dataRef=useRef(data);dataRef.current=data;
 const [state,setState]=useState(()=>({...game.state}));
 const canvasRef=useRef<HTMLCanvasElement>(null);
 const finalized=useRef(false);
 const sync=useCallback(()=>{
  for(const event of game.drainEvents())audio.play(event);
  setState({...game.state});
  if(canvasRef.current)renderBoard(canvasRef.current,game.state,game.ghostY(),dataRef.current.settings.theme==='light');
 },[game,audio]);
 const [input]=useState(()=>new InputController(a=>game.act(a),data.settings.das,data.settings.arr));
 const saveProgress=useCallback((finish:boolean)=>{
  const s=game.state;
  const old=dataRef.current;
  const totals={...old.totals,best:Math.max(old.totals.best,s.score)};
  if(finish&&!finalized.current&&s.status!=='ready'){
   totals.games++;totals.lines+=s.lines;totals.pieces+=s.pieces;totals.time+=s.elapsed;finalized.current=true;
  }
  if(JSON.stringify(totals)!==JSON.stringify(old.totals)){
   const next={...old,totals};dataRef.current=next;setData(next);saveData(next);
  }
 },[game]);
 const start=useCallback(()=>{audio.unlock();audio.setEnabled(dataRef.current.settings.sound);input.clear();game.start();finalized.current=false;sync();},[audio,game,input,sync]);
 const pause=useCallback(()=>{audio.unlock();input.clear();game.pause();sync();},[audio,game,input,sync]);
 const restart=useCallback(()=>{
  if((game.state.status==='playing'||game.state.status==='paused')&&!window.confirm('Reiniciar a partida? Seu progresso nesta partida será encerrado.'))return;
  saveProgress(true);start();
 },[game,saveProgress,start]);
 const action=useCallback((a:Action)=>{audio.unlock();game.act(a);saveProgress(game.state.status==='over');sync();},[audio,game,sync,saveProgress]);
 const press=useCallback((a:Action)=>{audio.unlock();input.press(a);saveProgress(game.state.status==='over');sync();},[audio,input,sync,saveProgress,game]);
 const release=useCallback((a:Action)=>input.release(a),[input]);
 useEffect(()=>{
  audio.setEnabled(data.settings.sound);document.documentElement.dataset.theme=data.settings.theme;
  if(canvasRef.current)renderBoard(canvasRef.current,game.state,game.ghostY(),data.settings.theme==='light');
 },[audio,data.settings,game]);
 useEffect(()=>{
  let id=0,last=0;
  const tick=(now:number)=>{
   const delta=last?Math.min(now-last,100):0;last=now;
   if(game.state.status==='playing'){input.update(delta);game.update(delta);saveProgress(game.state.status as string==='over');sync();}
   id=requestAnimationFrame(tick);
  };
  id=requestAnimationFrame(tick);
  const down=(e:KeyboardEvent)=>{
   if((e.target as HTMLElement)?.matches('input,textarea,select')||e.ctrlKey||e.metaKey||e.altKey)return;
   const a=KEY_ACTIONS[e.code];
   if(a||['KeyP','Escape','KeyR','Enter'].includes(e.code)){
    e.preventDefault();if(e.repeat)return;
    if(a)press(a);
    else if(e.code==='KeyR')restart();
    else if(e.code==='Enter'&&(game.state.status==='ready'||game.state.status==='over'))start();
    else if(e.code==='KeyP'||e.code==='Escape')pause();
   }
  };
  const up=(e:KeyboardEvent)=>{const a=KEY_ACTIONS[e.code];if(a){e.preventDefault();release(a);}};
  const blur=()=>{input.clear();if(game.state.status==='playing'){game.pause();sync();}};
  const visibility=()=>{if(document.hidden)blur();};
  const leave=()=>saveProgress(true);
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',blur);document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',leave);
  sync();
  return()=>{cancelAnimationFrame(id);input.clear();window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',leave);};
 },[game,input,press,release,pause,restart,start,saveProgress,sync]);
 const toggleSound=()=>{audio.unlock();setData(old=>{const next={...old,settings:{...old.settings,sound:!old.settings.sound}};dataRef.current=next;saveData(next);return next;});};
 const toggleTheme=()=>setData(old=>{const next={...old,settings:{...old.settings,theme:old.settings.theme==='dark'?'light' as const:'dark' as const}};dataRef.current=next;saveData(next);return next;});
 return {state,canvasRef,start,pause,restart,action,press,release,settings:data.settings,toggleSound,toggleTheme,best:data.totals.best,totals:data.totals};
}
