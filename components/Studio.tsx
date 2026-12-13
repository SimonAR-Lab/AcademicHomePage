import {useEffect, useRef, useState} from 'react';
import { Volume2, VolumeX, RotateCw, Bot, ChevronRight, ChevronLeft, Moon, Sun, RotateCcw, X, Minus, Plus, Pause, Play, Maximize2, Minimize2 } from 'lucide-react';
import {stations} from './Navigation';
import {Section} from '../types';
import './studio.css';

const notes: Record<Section,string> = {
  "about": "Hi, I'm Pip! Welcome to Yunqiang Pei's studio. He studies how smart glasses can help us at just the right moment.",
  "publications": "See these two papers? One helps people teach robots. The other asks when a warning deserves your attention.",
  "cv": "Here's the story behind the work, including a year of visiting research at KAIST and a doctorate at UESTC.",
  "hardware": "What can smart glasses sense? Pair them with wearable sensors, and even tiny changes in your skin can offer clues.",
  "gallery": "Time for a few snapshots! Let's follow Yunqiang from the lab to conferences across Asia and Europe.",
  "recommendations": "Our last stop! Here are a few ways to practice speaking a new language. Thanks for exploring with me!"
};

interface Props {active: Section | null; dark: boolean; toggleTheme: () => void}

export default function Studio({active,dark,toggleTheme}: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [status,setStatus] = useState<'loading'|'ready'|'fallback'>('loading');
  const [paused, setPaused] = useState(false);
  const [wide,setWide] = useState(false);
  const [touring,setTouring] = useState(false);
  const step=stations.findIndex(s=>s.id===active);
  const audio=useRef<HTMLAudioElement>(null);
  const [muted,setMuted]=useState(false);
  const [speaking,setSpeaking]=useState(false);
  const [blocked,setBlocked]=useState(false);
  function narrate(stop:Section){
    const player=audio.current!;
    player.dataset.stop=stop;
    player.src='audio/pip/'+stop+'.mp3';
    setBlocked(false);
    player.play().catch(error=>{
      if(error.name!=='AbortError' && player.dataset.stop===stop) setBlocked(true);
    });
  }
  function stopVoice(){
    audio.current?.pause();
    if(audio.current) delete audio.current.dataset.stop;
    setSpeaking(false);
    setBlocked(false);
  }
  function go(index:number){
    const stop=stations[index];
    if(stop&&!muted) narrate(stop.id);
    else stopVoice();
    setTouring(!!stop);
    window.location.hash=stop?.id??'studio';
  }
  const input = useRef({active, dark, paused, touring, speaking, startTour:()=>go(0), zoom:1, yaw:0, pitch:0, hover:null as Section|'guide'|null});
  Object.assign(input.current,{active,dark,paused,touring:touring&&!wide,speaking});
  useEffect(()=>{
    if(!active || !touring || muted || wide) stopVoice();
    else if(audio.current?.dataset.stop!==active) narrate(active);
  },[active,touring,muted,wide]);
  useEffect(()=>{
    let cancelled=false;
    let dispose: (()=>void) | undefined;
    import('./studioScene').then(({mountStudio})=>{
      if(cancelled) return;
      dispose=mountStudio(host.current!,input.current,setStatus);
    }).catch(error=>{console.warn(error);setStatus('fallback')});
    return ()=>{cancelled=true; dispose?.()};
  },[]);
  useEffect(()=>{
    if(!active) setTouring(false);
    setWide(false);
    Object.assign(input.current,{yaw:0,pitch:0,zoom:1,hover:null});
  },[active]);
  function zoom(delta:number) {
    input.current.zoom=Math.max(.78,Math.min(1.65,input.current.zoom+delta));
  }
  const title=stations.find(s=>s.id===active)?.label;
  return <>
    <audio ref={audio} preload="none" onPlaying={()=>setSpeaking(true)}
      onPause={()=>setSpeaking(false)} onEnded={()=>setSpeaking(false)}/>
    <div className="studio" ref={host} data-status={status}>
      <canvas aria-label="Interactive AR research studio" />
      <button className="guide-link" hidden={!!active||status!=='ready'} onClick={()=>go(0)} onPointerEnter={()=>input.current.hover='guide'} onPointerLeave={()=>input.current.hover=null}><Bot size={16}/> Guided tour <ChevronRight size={14}/></button>
      {stations.map(({id,label,icon:Icon})=><a key={id} className="pin" href={'#'+id} data-station={id}
        onPointerEnter={()=>input.current.hover=id} onPointerLeave={()=>input.current.hover=null}
        hidden={!!active || status!=='ready'} aria-label={label} title={label}><i/><span><Icon size={15}/><b>{label}</b></span></a>)}
    </div>
    <header className="studio-heading">
      <a href={active?'#studio':'#about'} className="display">{active ? title : 'Yunqiang Pei'}<span>.</span></a>
      {!active && <p>AR × AI Researcher</p>}
    </header>
    <div className="studio-actions">
      <button title={dark?'Light mode':'Dark mode'} onClick={toggleTheme}>{dark?<Sun/>:<Moon/>}</button>
      {active && <>
        <button className="expand" title={wide?'Restore':'Expand'} onClick={()=>setWide(!wide)}>{wide?<Minimize2/>:<Maximize2/>}</button>
        <a href="#studio" title="Back to studio"><X/></a>
      </>}
    </div>
    {status==='loading' && <div className="loading-room" role="status" aria-label="Loading studio"/>}
    {status==='fallback' && !active && <div className="flat-menu">
      <img src="imgs/profilephoto260616.avif" alt="Yunqiang Pei"/>
      {stations.map(({label,id,icon:Icon})=><a key={id} href={'#'+id}><Icon/>{label}</a>)}
    </div>}
    {status==='ready' && <div className="camera-tools">
      <button title="Zoom in" onClick={()=>zoom(.14)}><Plus/></button>
      <button title="Zoom out" onClick={()=>zoom(-.14)}><Minus/></button>
      <button title="Reset camera" onClick={()=>Object.assign(input.current,{yaw:0,pitch:0,zoom:1})}><RotateCcw/></button>
      <button title={paused?'Resume motion':'Pause motion'} onClick={()=>setPaused(!paused)}>{paused?<Play/>:<Pause/>}</button>
    </div>}
    {active && touring && !wide && <aside className="tour" aria-label="Guided tour">
      <div aria-live="polite">
        <strong><Bot size={18}/> Pip <span>{step+1} / {stations.length}</span></strong>
        <p>{notes[active]}</p>
      </div>
      <div className="tour-actions">
        <button onClick={()=>setTouring(false)} title="End tour">End tour</button>
        <button title={muted?'Enable narration':'Mute narration'} onClick={()=>{
          if(muted) narrate(active);
          setMuted(!muted);
        }}>{muted?<VolumeX size={17}/>:<Volume2 size={17}/>}</button>
        <button title={blocked?'Play narration':'Replay narration'} onClick={()=>{
          setMuted(false);narrate(active);
        }}>{blocked?<Play size={16}/>:<RotateCw size={16}/>}</button>
        <button disabled={!step} onClick={()=>go(step-1)} title="Previous stop"><ChevronLeft size={17}/></button>
        <button onClick={()=>go(step+1)} title={step===stations.length-1?'Finish':'Next stop'}>{step===stations.length-1?'Finish':'Next'} <ChevronRight size={15}/></button>
      </div>
    </aside>}
    {wide && <span className="wide-reader" hidden />}
  </>;
}
