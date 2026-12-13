import * as T from 'three';
import { Section as S } from '../types';
import { makeRoom } from './room';

interface Input {
  active:S|null; dark:boolean; paused:boolean; zoom:number; yaw:number; pitch:number; hover:S|'guide'|null; touring:boolean; speaking:boolean; startTour:()=>void;
}
// [focus point x,y,z; yaw; pitch; framed width; camera distance]
const views = {
  studio: [0,2.63,-2.5,0,.166,18.7,13.5],
  [S.ABOUT]: [-2.06,2.47,-2.8,-.1,.17,3.72,5.4],
  [S.PUBLICATIONS]: [-7.36,3.85,-3.83,.05,.04,4.32,6],
  [S.GALLERY]: [7.36,3.85,-3.83,-.06,.05,4.54,6],
  [S.CV]: [-.13,2,-2.42,.29,.23,2.15,3.42],
  [S.HARDWARE]: [3.43,1.86,-.37,-.34,.28,3.84,5.36],
  [S.RECOMMENDATIONS]: [6.87,1.97,-3.78,-.14,.21,3.27,4.5]
};
export function mountStudio(host:HTMLDivElement,input:Input,status:(s:'ready'|'fallback')=>void) {
  const canvas=host.querySelector('canvas')!;
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  let density=Math.min(devicePixelRatio,1.6);
  renderer.setPixelRatio(density);
  let slowFrames=0;
  renderer.shadowMap.autoUpdate=false;
  let lastShadow=-Infinity;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.04;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(46,1,.09,110);
  const sky=new T.HemisphereLight(0xffffff,0xe7e2ed,1.66);
  const sun=new T.DirectionalLight(0xffdfb5,2.35);
  sun.position.set(-6.9,6.7,-11);
  Object.assign(sun.shadow.camera,{top:11,bottom:-11,left:-12,right:12,near:.5,far:30});
  const mapSize=host.clientWidth<850?1024:1536;
  sun.shadow.mapSize.set(mapSize,mapSize);
  sun.shadow.normalBias=.012;
  sun.shadow.bias=-.00018;
  sun.castShadow=true;
  scene.add(sun,sky);
  const fill=new T.PointLight(0x54dfff,0,6);
  fill.position.set(3.45,2.38,.12);
  scene.add(fill);
  const room=makeRoom(scene);
  const pins=[...host.querySelectorAll<HTMLElement>('.pin')];
  const ray=new T.Raycaster();
  const mouse=new T.Vector2();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const events=new AbortController();
  const options={signal:events.signal};
  let w=1,h=1;
  const resize=new ResizeObserver(()=>{
    w=host.clientWidth;h=host.clientHeight;
    renderer.setSize(w,h,false);
  });
  resize.observe(host);
  let drag=false,sx=0,sy=0,yaw=0,pitch=0;
  type Action=Parameters<typeof room.interact>[0];
  let hovered:Action|null=null;
  function hit(e:PointerEvent) {
    mouse.set(e.clientX/w*2-1,1-e.clientY/h*2);
    ray.setFromCamera(mouse,camera);
    let obj:T.Object3D|undefined|null=ray.intersectObjects(scene.children.filter(obj=>obj.visible),true)[0]?.object;
    while(obj && !obj.userData.action) obj=obj.parent;
    return (obj?.userData.action??null) as Action|null;
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0) return;
    sx=e.clientX;sy=e.clientY;yaw=input.yaw;pitch=input.pitch;
    drag=true;canvas.setPointerCapture(e.pointerId);
  },options);
  canvas.addEventListener('pointermove',e=>{
    if(drag){
      input.yaw=T.MathUtils.clamp(yaw+(sx-e.clientX)*.004,-.58,.58);
      input.pitch=T.MathUtils.clamp(pitch+(e.clientY-sy)*.004,-.22,.37);
      hovered=null;
    }else hovered=hit(e);
    canvas.style.cursor=drag?'grabbing':hovered?'pointer':'grab';
    canvas.title=hovered==='guide'&&!input.active?'Guided tour':hovered==='lamp'?'Toggle lamp':hovered==='chair'?'Spin chair':hovered==='arm'?'Move robot arm':'';
  },options);
  canvas.addEventListener('pointerup',e=>{
    if(drag&&Math.hypot(e.clientX-sx,e.clientY-sy)<6){
      const action=hit(e);
      if(action==='guide' && !input.active) input.startTour();
      else if(action==='guide') hovered=null;
      else if((action===S.HARDWARE&&input.active===action)||action==='lamp'||action==='arm'||action==='chair') room.interact(action);
      else if(action && input.active===action) {
        const reader=document.querySelector<HTMLElement>('.reader');
        if(action===S.ABOUT) reader?.querySelector<HTMLButtonElement>('.email-btn')?.click();
        if(action===S.PUBLICATIONS) reader?.querySelector<HTMLButtonElement>('.paper-open')?.click();
        if(action===S.GALLERY) reader?.querySelector<HTMLButtonElement>('button:has(img)')?.click();
        if(action===S.CV) reader?.querySelector('summary')?.click();
      } else if(action) window.location.hash=action;
    }
    drag=false;hovered=null;canvas.style.cursor='grab';
  },options);
  canvas.addEventListener('lostpointercapture',()=>drag=false,options);
  canvas.addEventListener('pointerleave',()=>{hovered=null;mouse.set(0,0)},options);
  canvas.addEventListener('wheel',e=>{
    if(e.ctrlKey) return;
    e.preventDefault();
    input.zoom=T.MathUtils.clamp(input.zoom*Math.exp(-e.deltaY*.001),.78,1.65);
  },{...options,passive:false});
  canvas.addEventListener('webglcontextlost',()=>status('fallback'),options);
  canvas.addEventListener('webglcontextrestored',()=>status('ready'),options);

  const pose=views.studio.slice();
  let frame=0,last=0,night=0,offset=0,lift=0;
  const direction=new T.Vector3(),aim=new T.Vector3();
  const guideLink=host.querySelector<HTMLElement>('.guide-link')!;
  const {bot}=room.guide;
  const anchors = {
    [S.PUBLICATIONS]:[-7.36,3.85,-4.75], [S.GALLERY]:[7.36,3.85,-4.85],
    [S.RECOMMENDATIONS]:[6.87,1.96,-4.15], [S.ABOUT]:[-2.06,3.43,-2.78],
    [S.CV]:[-.13,2.73,-2.4], [S.HARDWARE]:[3.43,2.88,-.43]
  };
  function draw(now:number) {
    frame=requestAnimationFrame(draw);
    if(now-last<(drag?14:30)||w<2||h<2) return;
    // Reduce fill rate on slow GPUs after the initial shader compilation.
    if(last && now-last>75 && now-last<1200) slowFrames++;
    else slowFrames=Math.max(0,slowFrames-1);
    if(slowFrames>=12 && density>1){
      density=Math.max(1,density*.77);
      renderer.setPixelRatio(density);
      slowFrames=0;
    }
    const dt=Math.min(.14,(now-last)/1000);
    last=now;
    const ease=(a:number,b:number)=>reduced.matches?b:T.MathUtils.damp(a,b,drag?18:6.6,dt);
    const active=input.active;
    const mobile=w<=800;
    const target=views[active||'studio'];
    const parallax=reduced.matches||input.paused||drag ? 0 : .024;
    const side=active&&!mobile;
    const wide=w/h;
    // Focus distances keep the subject in the unobscured portion of the viewport.
    const span=active? Math.max(target[5]/(side ? .414 : .9),target[5]*.84*wide/(side ? .73 : .25))
      : Math.max(12.05,Math.min(23,11.06*wide),Math.min(20.55,15.8*wide));
    const landscapeTour=side && input.touring;
    const compact=w<801 && h>w;
    const end=[...target.slice(0,3),target[3]+input.yaw+mouse.x*parallax,
      T.MathUtils.clamp(target[4]+input.pitch+mouse.y*parallax,-.12,.49),span/input.zoom,target[6]];
    if(landscapeTour) end[5]*=1.12;
    pose.forEach((n,i)=>pose[i]=ease(n,end[i]));
    offset=ease(offset,side ? (landscapeTour ? .265 : .29) : 0);
    lift=ease(lift,active&&mobile ? .33 : landscapeTour ? .083 : 0);
    night=ease(night,input.dark?1:0);
    sky.intensity=.73-night*.54;
    sky.color.set(0xcddfff).lerp(new T.Color(0x93bdff),night);
    sun.intensity=4.32-night*4.08;
    fill.intensity=.55+night*2.6;
    const [x,y,z,a,b,spanX,distance]=pose;
    const spanY=spanX/wide;
    aim.set(x,y,z);
    direction.set(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b));
    camera.position.copy(aim).addScaledVector(direction,distance);
    camera.position.y=T.MathUtils.clamp(camera.position.y,.75,6.61);
    camera.lookAt(aim);
    camera.fov=T.MathUtils.radToDeg(2*Math.atan(spanY/(2*distance)));
    camera.setViewOffset(w,h,w*offset,h*lift,w,h);
    camera.updateMatrixWorld();
    const over=input.hover||hovered;
    room.animate(dt,input.dark,over,active,input.paused,reduced.matches);
    const bob=room.guide.update(dt,input.paused||reduced.matches,over==='guide',a,input.speaking);
    // The guide flies to the next stop without obscuring the reader or the exhibits.
    const scale=active ? Math.min(spanX*.053,spanY*(mobile ? .064 : .077)) : .92;
    const destination=new T.Vector3(.63,1.84,1.54);
    if(active){
      destination.set(mobile ? -.79 : -.892,mobile ? .824 : .08,0).unproject(camera);
      destination.sub(camera.position).multiplyScalar(distance*.73/camera.near*.5).add(camera.position);
    }
    destination.y+=bob*scale;
    if(!bot.userData.placed){bot.position.copy(destination);bot.userData.placed=true}
    bot.position.lerp(destination, ease(0,1));
    bot.scale.setScalar(ease(bot.scale.x,scale));
    bot.visible=!active || input.touring;
    if(now-lastShadow>95){
      renderer.shadowMap.needsUpdate=true;
      lastShadow=now;
    }
    renderer.render(scene,camera);
    if(active) return;
    function project(link:HTMLElement,p:T.Vector3) {
      const ndc=p.project(camera);
      const left=(ndc.x+1)*.5*w,top=(1-ndc.y)*.5*h;
      link.style.visibility=left<18||left>w-18||top<54||top>h-80||ndc.z>1?'hidden':'';
      link.style.left=left+'px';
      link.style.top=top+'px';
    }
    project(guideLink,aim.set(.63,compact ? .25 : .67,1.54));
    pins.forEach(pin=>{
      const key=pin.dataset.station as S;
      project(pin,aim.fromArray(anchors[key]));
      pin.classList.toggle('over',key===over);
      pin.classList.toggle('left-edge',parseFloat(pin.style.left)<95);
      pin.classList.toggle('right-edge',parseFloat(pin.style.left)>w-95);
    });
  }
  frame=requestAnimationFrame(draw);
  status('ready');
  return ()=>{
    cancelAnimationFrame(frame);
    resize.disconnect();events.abort();
    room.dispose();sun.shadow.dispose();renderer.dispose();
  };
}
