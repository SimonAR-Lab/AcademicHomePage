import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { makeWeather } from './weather';
import { makeGuide } from './guide';
import { buildFrame } from './glassesScene';
import { PUBLICATIONS } from '../constants';
import { Section as S } from '../types';

type Action = 'guide' | S | 'lamp' | 'arm' | 'chair';
const vec = (x:number,y:number,z:number)=>new T.Vector3(x,y,z);
const ink=0x25262a, white=0xe8e4db, teal=0x304845, orange=0xb86e39;

export function makeRoom(scene:T.Scene) {
  const materials = new Map<number,T.MeshStandardMaterial>();
  const geometries = new Map<string,T.BufferGeometry>();
  const loader = new T.TextureLoader();
  const groups = new Map<Action,T.Group>();
  function group(parent:T.Object3D,x:number,y:number,z:number,action?:Action) {
    const g=new T.Group();
    parent.add(g);
    g.position.set(x,y,z);
    if(action){g.userData.action=action;groups.set(action,g)}
    return g;
  }
  function mesh<M extends number|T.Material>(parent:T.Object3D,geometry:T.BufferGeometry,color:M,x:number,y:number,z:number) {
    if(typeof color==='number'&&!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({color,roughness:.68}));
    const m=new T.Mesh(geometry,typeof color==='number'?materials.get(color)!:color);
    m.position.set(x,y,z);
    m.castShadow=m.receiveShadow=true;
    parent.add(m);
    return m as T.Mesh<T.BufferGeometry,M extends number ? T.MeshStandardMaterial : M>;
  }
  function box(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number|T.Material,r=0) {
    const key=[w,h,d,r].join();
    if(!geometries.has(key)) geometries.set(key,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d));
    return mesh(p,geometries.get(key)!,c,x,y,z);
  }
  function cyl(p:T.Object3D,x:number,y:number,z:number,r:number,h:number,c:number|T.Material,top=r) {
    return mesh(p,new T.CylinderGeometry(top,r,h,40),c,x,y,z);
  }
  function rod(p:T.Object3D,a:T.Vector3,b:T.Vector3,r:number,c:number|T.Material) {
    const mid=a.clone().lerp(b,.5);
    const m=cyl(p,mid.x,mid.y,mid.z,r,a.distanceTo(b),c);
    m.quaternion.setFromUnitVectors(vec(0,1,0),b.clone().sub(a).normalize());
    return m;
  }
  function picture(p:T.Object3D,url:string,x:number,y:number,z:number,w:number,h:number) {
    const map=loader.load(url,tex=>{
      const ratio=tex.image.width/tex.image.height;
      const fit=Math.min(w/ratio,h);
      panel.scale.set(fit*ratio,fit,1);
    });
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=4;
    const panel=mesh(p,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map}),x,y,z);
    panel.scale.set(w,h,1);
    panel.castShadow=false;
  }
  function print(p:T.Object3D,text:string,x:number,y:number,z:number,w:number,h:number,color='#173349') {
    const sheet=document.createElement('canvas');
    sheet.width=768;sheet.height=Math.round(768*h/w);
    const ctx=sheet.getContext('2d')!;
    ctx.font='bold '+sheet.height*.83+'px Arial';
    ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(text,384,sheet.height*.53,750);
    const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;
    mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true}),x,y,z).castShadow=false;
  }

  // Contact shadows at the base of furniture supplement the window light.
  const floor=group(scene,0,0,0);
  const shade=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`
    varying vec2 v; void main(){ v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`varying vec2 v; void main(){gl_FragColor=vec4(.09,.12,.16,.67*pow(max(0.,1.-length(v-.5)*2.),1.6));}`});
  function shadow(p:T.Object3D,x:number,y:number,z:number,w:number,d:number){
    const m=mesh(p,new T.PlaneGeometry(w,d),shade,x,y,z);m.rotation.x=-Math.PI/2;m.castShadow=false;m.raycast=()=>{};return m;
  }
  const grain=loader.load('imgs/studio-oak.webp',()=>{
    [ash,blonde,walnut].forEach(m=>m.map!.needsUpdate=true);
  });
  grain.wrapS=grain.wrapT=T.RepeatWrapping;
  grain.colorSpace=T.SRGBColorSpace;
  grain.anisotropy=8;
  function wood(color:number,u=1,v=.23){
    const map=grain.clone();
    map.repeat.set(u,v);
    return new T.MeshStandardMaterial({color,map,bumpMap:map,bumpScale:.008,roughness:.51});
  }
  const walnut=wood(0x846653);
  const blonde=wood(0xb19079);
  const ash=wood(0xeadcd3,3,4);
  const stone=0xe2dacd, bronze=0x362f2b;
  const brass=new T.MeshStandardMaterial({color:0xd9ae76,metalness:.78,roughness:.32,envMapIntensity:1.9});
  const iron=new T.MeshStandardMaterial({color:0x302f30,metalness:.62,roughness:.37});
  const silver=new T.MeshStandardMaterial({color:0xc0bdb6,metalness:.84,roughness:.24,envMapIntensity:1.5});
  const ceramic=new T.MeshPhysicalMaterial({color:0xb4b6a6,clearcoat:.43,roughness:.41});
  const outdoor=loader.load('imgs/alpine-lake.webp');
  outdoor.colorSpace=T.SRGBColorSpace;
  const weather=makeWeather(outdoor);
  // The shader centers the skybox on the camera and draws it at the far plane.
  const skybox=mesh(scene,new T.BoxGeometry(2,2,2),weather.view,0,0,0);
  skybox.castShadow=skybox.receiveShadow=skybox.frustumCulled=false;
  skybox.raycast=()=>{};
  skybox.renderOrder=1;
  const environment=outdoor.clone();
  environment.mapping=T.EquirectangularReflectionMapping;
  outdoor.onUpdate=()=>{environment.image=outdoor.image;environment.needsUpdate=true;outdoor.onUpdate=null};
  scene.environment=environment;
  box(floor,0,-.104,3,23,.2,21,weather.receive(ash));
  weather.receive(blonde);
  weather.receive(walnut);
  const back=-5.46;
  const ceiling=box(floor,0,7.4,3,23,.24,18,0xded5c8);
  ceiling.castShadow=false;
  ceiling.material=new T.MeshStandardMaterial({color:0xb5ada4,side:T.FrontSide});
  box(floor,0,7.17,-4.65,22.4,.23,.36,walnut);
  box(floor,0,7.04,-4.49,22.4,.026,.053,new T.MeshBasicMaterial({color:0xffe8c3}));
  // Soft indirect occlusion at the ceiling, inside corners and behind framed art.
  const plaster=document.createElement('canvas');
  plaster.width=512;plaster.height=640;
  const paint=plaster.getContext('2d')!;
  const pixels=paint.createImageData(512,640);
  for(let y=0;y<640;y++)for(let x=0;x<512;x++){
    const u=x/512,v=y/640;
    const corners=Math.exp(-Math.min(u,1-u)*14);
    const trim=.47*Math.exp(-v*13)+.62*Math.exp(-(1-v)*8);
    const c=244*(1-trim-.22*corners)+Math.random()*12;
    pixels.data.set([c,c*.97,c*.91,255],(y*512+x)*4);
  }
  paint.putImageData(pixels,0,0);
  const finish=new T.CanvasTexture(plaster);finish.colorSpace=T.SRGBColorSpace;
  const lime=new T.MeshStandardMaterial({map:finish,bumpMap:finish,bumpScale:.006,roughness:.93});
  function frameShade(frame:T.Group,w:number,h:number){
    const map=document.createElement('canvas');
    map.width=map.height=256;
    const ctx=map.getContext('2d')!;
    ctx.filter='blur(10px)';
    ctx.fillRect(23,23,210,210);
    const contact=mesh(frame,new T.PlaneGeometry(w*1.24,h*1.24),
      new T.MeshBasicMaterial({map:new T.CanvasTexture(map),transparent:true,opacity:.64,depthWrite:false}),.025,-.046,-.107);
    contact.castShadow=false;contact.raycast=()=>{};
    return contact;
  }
  const sconces:T.PointLight[]=[];
  for(const side of [-1,1]){
    const lamp=new T.PointLight(0xffdaaa,6,6,1.45);
    lamp.position.set(side*7.67,6.12,-4.09);
    sconces.push(lamp);
    scene.add(lamp);
    box(floor,side*11.26,3.6,3,.24,7.5,18,lime);
    box(floor,side*8.4,3.6,back,5.8,7.5,.48,lime);
    shadow(scene,side*9.6,.002,-3.15,3.6,3.1);
    box(floor,side*8.4,.115,back+.26,5.8,.23,.045,bronze);
    for(let i=0;i<25;i++){
      box(floor,side*(9.24+i*.079),3.66,back+.29,.055,7.3,.11,walnut);
    }
    box(floor,side*5.51,3.6,back,.24,7.3,.64,walnut);
    box(floor,side*5.32,3.6,back,.12,7.3,.33,bronze);
    box(floor,side*3.32,3.6,back,.067,7.3,.18,bronze);
    box(floor,side*8.38,6.89,back+.47,5.72,.24,.59,walnut);
    const strip =new T.MeshBasicMaterial({color:0xffefc2});
    box(floor,side*8.38,6.75,back+.6,5.54,.045,.20,strip);
  }
  box(floor,0,.19,back,11,.38,.53,stone);
  box(floor,0,.39,back,11,.095,.68,walnut);
  box(floor,0,.47,back,11,.09,.22,bronze);
  box(floor,0,6.87,back,11,1,.46,walnut);
  box(floor,0,6.33,back,11,.14,.35,bronze);
  // A separate terrace and glass balustrade give parallax against the distant shore.
  box(floor,0,-.2,-7.38,25,.15,4.2,blonde);
  for(let i=-4;i<=4;i++)box(floor,i*3,.58,-9.31,.04,1.4,.054,bronze);
  box(floor,0,1.28,-9.31,25,.046,.058,bronze);
  const glass=new T.MeshPhysicalMaterial({color:0xb2edfa,roughness:.18,transparent:true,opacity:.09});
  box(floor,0,.55,-9.31,25,1.4,.03,glass).castShadow=false;
  // Wide wool rug and a fine bound edge.
  box(floor,-2.02,.015,-1.01,6.68,.032,5.15,0x3d403e,.015);
  box(floor,-2.02,.033,-1.01,6.55,.008,5.02,0xaaa391);
  const weave=document.createElement('canvas');
  weave.width=weave.height=256;
  const weaveCtx=weave.getContext('2d')!;
  const yarn=weaveCtx.createImageData(256,256);
  for(let i=0;i<256*256;i++){
    const tone=178+Math.random()*58+(i%2)*20;
    yarn.data.set([tone,tone,tone,255],i*4);
  }
  weaveCtx.putImageData(yarn,0,0);
  const fabric=new T.CanvasTexture(weave);
  fabric.wrapS=fabric.wrapT=T.RepeatWrapping;
  fabric.repeat.set(3,2);
  fabric.colorSpace=T.SRGBColorSpace;
  const cloth=(color:number)=>new T.MeshStandardMaterial({color,map:fabric,bumpMap:fabric,bumpScale:.014,roughness:.91});
  box(floor,-2.02,.038,-1.01,6.51,.008,4.98,weather.receive(cloth(0x838783)));
  for(const side of [-1,1]){
    // Pleated linen at the edges of the light well.
    const curtain=new T.PlaneGeometry(1,1,72,18);
    const pos=curtain.attributes.position;
    for(let i=0;i<pos.count;i++){
      const u=pos.getX(i)+.5, v=pos.getY(i)+.5;
      const phase=u*24+.4*Math.sin(v*3.6+u*4);
      pos.setXYZ(i,side*4.9+u*(.86-.18*v)-.39,v*6.62+.04*Math.sin(phase)+.1,.13*Math.sin(phase)+.04*Math.sin(phase*2)+.07*(1-v));
    }
    curtain.computeVertexNormals();
    const linen=cloth(0xffecd1);
    linen.side=T.DoubleSide;
    mesh(floor,curtain,linen,0,0,-4.86);
  }
  shadow(scene,-2.1,.044,-2.65,7,4.3);
  shadow(scene,3.5,.008,-.26,4.6,4.1);
  for(const i of [-1,1]){
    shadow(scene,7.46*i,.006,-4.73,6,3.7);
    const sideboard=group(scene,i*7.45,0,-4.49);
    box(sideboard,0,.16,0,3.66,.31,.92,bronze);
    box(sideboard,0,.84,0,4,1.27,1.19,walnut,.035);
    box(sideboard,0,1.49,0,4.08,.08,1.22,stone,.025);
    for(let j=-1;j<=1;j++){
      for(let k=0;k<2;k++){
        const y=.545+.597*k;
        box(sideboard,1.32*j,y,.608,1.292,.578,.048,blonde,.011);
        box(sideboard,1.32*j,y+.162,.66,.42,.027,.046,brass,.009);
      }
    }
  }

  const wall=group(scene,-7.36,3.85,-5.05,S.PUBLICATIONS);
  wall.scale.setScalar(1.17);
  box(wall,0,0,0,2.64,2.65,.14,walnut,.02);
  box(wall,0,0,.08,2.52,2.54,.05,white);
  print(wall,'AR   ×   AI',0,1,.12,1.88,.32);
  PUBLICATIONS.slice(0,2).forEach((paper,i)=>{
    picture(wall,paper.image!,0,.34-i*1.02,.128,2.29,.88);
    box(wall,0,.81-i*1.02,.136,2.32,.02,.01,teal);
  });

  const gallery=group(scene,7.36,3.85,-5.05,S.GALLERY);
  box(gallery,0,0,0,3.27,2.32,.13,blonde,.045);
  box(gallery,0,0,.07,3.14,2.19,.04,cloth(0xb59a7c));
  const frames=[frameShade(wall,2.64,2.65),frameShade(gallery,3.27,2.32)];
  const photos=['2025_10_Dublin_MM2025/20251029_170546','2025_09_Pusan_UIST2025/UIST2025_presentation','2025_04_Yokohama_CHI2025/20250429_175811','2025_03_Daejeon_KAIST_start/20250404_180021','2025_10_Daejeon_ISMAR2025/20251007_164407','2025_10_Dublin_MM2025/20251031_120519'];
  photos.forEach((url,i)=>{
    const pic=group(gallery,(i%3-1)*1.01,i<3?.49:-.49,.13);
    pic.rotation.z=Math.sin(i*5+2)*.08;
    box(pic,0,0,0,.925,.86,.035,white);
    picture(pic,'imgs/optimized/visit-thumbnails/'+url+'.jpg',0,.025,.021,.86,.72);
    cyl(pic,0,.382,.034,.042,.05,i%2?teal:orange).rotation.x=Math.PI/2;
  });

  const desk=group(scene,-2.12,.044,-2.66);
  box(desk,0,1.4,0,5.52,.12,1.94,walnut,.018);
  box(desk,0,1.47,0,5.55,.055,1.97,blonde,.02);
  for(const side of [-1,1]) {
    for(const z of [-.76,.76])box(desk,side*2.53,.68,z,.09,1.34,.115,iron,.012);
    box(desk,side*2.53,.048,0,.09,.084,1.63,iron,.014);
    box(desk,side*2.53,1.31,0,.13,.1,1.7,iron,.014);
    box(desk,side*1.38,1.23,.82,1.43,.21,.23,walnut,.02);
    box(desk,side*1.38,1.245,.94,.36,.022,.034,brass,.008);
  }
  for(const side of [-1,1]){
    for(const z of [-.76,.76])shadow(desk,side*2.53,.003,z,.9,.8);
  }
  shadow(desk,.06,1.503,-.22,2,.91);
  shadow(desk,1.99,1.504,-.12,1.9,1.4);
  shadow(desk,-1.61,1.504,.45,.72,.6);
  const pad=cloth(0x454741);
  box(desk,.17,1.504,.55,2.68,.011,.85,pad,.005);
  const pc=group(desk,.06,1.51,-.22,S.ABOUT);
  box(pc,0,.022,0,.83,.044,.48,silver,.018);
  box(pc,0,.37,0,.235,.7,.09,silver);
  box(pc,0,.95,0,2.34,1.36,.15,iron,.038);
  box(pc,0,.96,.08,2.21,1.22,.014,new T.MeshBasicMaterial({color:0x152129}));
  print(pc,'Yunqiang Pei',.42,1.09,.098,1.13,.185,'#ffffff');
  print(pc,'AR × AI',.42,.83,.099,.88,.19,'#8ffff4');
  picture(pc,'imgs/profilephoto260616.avif',-.59,.96,.11,.79,.97);
  box(pc,.01,.035,.794,1.45,.06,.44,ink,.03);
  for(let j=0;j<4;j++)for(let i=0;i<13;i++)
    box(pc,(i-6)*.106,.078,.65+j*.098,.091,.035,.078,i===0&&j===0?orange:white,.01);
  const mouse=mesh(pc,new T.SphereGeometry(1,24,16),iron,1.03,.026,.79);
  mouse.scale.set(.107,.075,.169);
  box(pc,1.03,.091,.722,.016,.023,.057,silver,.006);
  const lamp=group(desk,-2.36,1.5,-.22,'lamp');
  cyl(lamp,0,.023,0,.278,.046,iron,.264);
  cyl(lamp,0,.056,0,.203,.025,brass,.057);
  const pivots=[vec(0,.078,0),vec(-.26,.826,0),vec(.41,1.44,0)];
  for(const [i,p] of pivots.entries()){
    if(i>0)for(const dz of [-.04,.04]){
      const delta=vec(0,0,dz);
      rod(lamp,pivots[i-1].clone().add(delta),p.clone().add(delta),.019,iron);
    }
    cyl(lamp,p.x,p.y,0,.058,.14,iron).rotation.x=Math.PI/2;
    cyl(lamp,p.x,p.y,.074,.034,.019,brass).rotation.x=Math.PI/2;
  }
  const flex=new T.CatmullRomCurve3([vec(.3,.01,-.54),vec(-.08,.034,-.12),vec(-.35,.74,-.055),vec(-.24,.92,-.04),vec(.4,1.47,-.05)]);
  mesh(lamp,new T.TubeGeometry(flex,42,.011,7),ink,0,0,0);
  const hood=group(lamp,.41,1.44,0);
  hood.rotation.z=.55;
  const shadeShape=[[.02,.06],[.081,.054],[.087,-.067],[.13,-.093],[.186,-.169],[.245,-.319],[.252,-.34]];
  const shadeMetal=brass.clone();
  shadeMetal.side=T.DoubleSide;
  mesh(hood,new T.LatheGeometry(shadeShape.map(([x,y])=>new T.Vector2(x,y)),48),shadeMetal,0,0,0);
  cyl(hood,0,-.343,0,.254,.019,brass);
  const bulb=new T.MeshBasicMaterial({color:0xffeda3});
  cyl(hood,0,-.354,0,.241,.008,bulb);
  const light=new T.SpotLight(0xffc582,4.1,4,.75,.68);
  light.position.set(.61,1.08,.05);
  light.target.position.set(1.17,0,.31);
  lamp.add(light,light.target);
  const warm=new T.PointLight(0xffc680,1.1,1.75);
  warm.position.set(.81,.69,.18);lamp.add(warm);
  const cup=group(desk,-1.6,1.5,.45);
  cyl(cup,0,.169,0,.126,.326,ceramic,.162);
  cyl(cup,0,.335,0,.148,.006,0x301a12);
  mesh(cup,new T.TorusGeometry(.155,.009,10,42),ceramic,0,.337,0).rotation.x=Math.PI/2;
  mesh(cup,new T.TorusGeometry(.096,.022,12,28),ceramic,-.16,.18,0);
  const cv=group(desk,1.99,1.51,-.12,S.CV);
  const bindings=[0x344750,0x955746,0x31574f,0xd5c29f,0x4c5062];
  let base=0;
  for(const [i,height] of [.142,.179,.119,.144,.175].entries()){
    const book=group(cv,.028*Math.sin(i*9),base+height*.5,0);
    base+=height;
    const width=1.08+Math.sin(i*4.3)*.097;
    book.rotation.y=.132*Math.sin(i*4+1);
    const cover=cloth(bindings[i]);
    box(book,0,0,0,width-.044,height-.023,.704,0xd5c8ab,.007);
    for(const sign of [-1,1]){
      box(book,0,sign*(height/2-.006),0,width,.012,.74,cover,.005);
      box(book,sign*(width/2-.074),0,.378,.007,height-.036,.003,brass);
    }
    box(book,0,0,.346,width,height,.061,cover,.021);
    print(book,['B.Sc.','M.Sc.','UESTC','KAIST','Ph.D.'][i],0,0,.38,.57,.093,i===3?'#28251e':'#f9deb0');
  }
  const seat=group(scene,-2.48,.047,-.77,'chair');
  const hide=cloth(0x86543e);
  hide.roughness=.59;
  cyl(seat,0,.348,0,.061,.42,iron);
  cyl(seat,0,.566,0,.044,.36,silver);
  for(let i=0;i<5;i++){
    const spoke=group(seat,0,.134,0);
    spoke.rotation.y=i*2*Math.PI/5;
    rod(spoke,vec(0,.147,0),vec(0,.032,.642),.04,silver);
    cyl(spoke,0,-.026,.638,.089,.118,iron).rotation.z=Math.PI/2;
    cyl(spoke,0,-.026,.638,.036,.127,silver).rotation.z=Math.PI/2;
  }
  box(seat,0,.721,0,1.13,.139,.991,iron,.064);
  box(seat,0,.84,0,1.24,.19,1.07,hide,.092);
  const backrest=group(seat,0,1.55,.482);
  backrest.rotation.x=.145;
  // Bow the upholstery and supporting shell around the sitter.
  function cushion(y:number,z:number,w:number,h:number,d:number,mat:T.Material){
    const geo=new RoundedBoxGeometry(w,h,d,5,Math.min(.066,d*.48));
    const pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++) pos.setZ(i,pos.getZ(i)-.35*pos.getX(i)**2);
    geo.computeVertexNormals();
    mesh(backrest,geo,mat,0,y,z);
  }
  cushion(0,.031,1.204,1.14,.094,walnut);
  for(let i=-3;i<=3;i++)cushion(i*.156,-.056,1.16,.161,.128,hide);
  for(const i of [-1,1]){
    const arm=[vec(i*.43,.715,.16),vec(i*.615,.841,.15),vec(i*.648,1.19,.105),vec(i*.615,1.231,-.18)];
    mesh(seat,new T.TubeGeometry(new T.CatmullRomCurve3(arm),22,.029,10),silver,0,0,0);
    box(seat,i*.627,1.251,0,.123,.068,.561,hide,.031);
    rod(seat,vec(i*.41,.72,.28),vec(i*.43,1.32,.49),.032,silver);
    cyl(backrest,i*.42,-.205,.029,.029,.019,brass).rotation.x=Math.PI/2;
  }
  shadow(scene,-2.48,.047,-.77,2.5,2.11);

  const leafGeo=new T.PlaneGeometry(1,1,8,14);
  const vertices=leafGeo.attributes.position;
  for(let i=0;i<vertices.count;i++){
    const t=vertices.getY(i)+.5, x=vertices.getX(i);
    vertices.setXYZ(i,x*.42*Math.sin(Math.PI*t),t-.52*t*t,.77*t+.12*Math.abs(x)*Math.sin(Math.PI*t));
  }
  leafGeo.computeVertexNormals();
  const leafPaint=document.createElement('canvas');
  leafPaint.width=128;leafPaint.height=256;
  const ctx=leafPaint.getContext('2d')!;
  const grad=ctx.createLinearGradient(0,0,128,0);
  ['#56682d','#92a550','#cedf73','#698542','#415728'].forEach((c,i)=>grad.addColorStop(i*.25,c));
  ctx.fillStyle=grad;ctx.fillRect(0,0,128,256);
  ctx.strokeStyle='#cecf8c80';
  for(let i=0;i<23;i++){
    ctx.beginPath();ctx.moveTo(0,i*12-31);ctx.lineTo(64,i*12);
    ctx.lineTo(128,i*12-31);ctx.stroke();
  }
  const leaves=new T.CanvasTexture(leafPaint);leaves.colorSpace=T.SRGBColorSpace;
  function plant(x:number,z:number,scale:number){
    const pot=group(scene,x,0,z);
    pot.scale.setScalar(scale);
    const stoneware=cloth(0xc7b9a7);
    cyl(pot,0,.43,0,.39,.84,stoneware,.46);
    cyl(pot,0,.845,0,.43,.019,0x3b3021);
    mesh(pot,new T.TorusGeometry(.447,.023,10,42),stoneware,0,.85,0).rotation.x=Math.PI/2;
    const foliage=new T.InstancedMesh(leafGeo,new T.MeshStandardMaterial({
      map:leaves,side:T.DoubleSide,roughness:.56
    }),60);
    const leaf=new T.Object3D();
    const tint=new T.Color();
    for(let b=0;b<5;b++){
      const angle=b*2.4;
      const top=vec(.69*Math.sin(angle),2.62+.42*Math.sin(b*3.7),.57*Math.cos(angle));
      const origin=vec(.066*Math.sin(angle),.84,0);
      rod(pot,origin,top,.017,0x5f4b35);
      for(let i=0;i<12;i++){
        const n=b*12+i;
        leaf.position.copy(origin).lerp(top,.32+.68*i/11);
        leaf.rotation.set(-.31+.5*Math.cos(n*2.88),angle+2.4*i,.39*Math.sin(n),'YXZ');
        leaf.scale.setScalar(.52+.17*Math.cos(34*n));
        leaf.updateMatrix();
        foliage.setMatrixAt(n,leaf.matrix);
        foliage.setColorAt(n,tint.setScalar(.42+.22*Math.sin(n*9.23)));
      }
    }
    foliage.castShadow=foliage.receiveShadow=true;
    pot.add(foliage);
    shadow(pot,0,.012,0,2,1.86);
  }
  plant(-9.58,-3.21,1.24);
  plant(9.64,-3.24,1.35);

  const cabinet=group(scene,7.42,.03,-4.48,S.RECOMMENDATIONS);
  shadow(cabinet,-.55,1.504,0,2.8,1.4);
  const audio=group(cabinet,-.55,1.5,0);
  box(audio,0,.43,0,1.71,.78,.55,walnut,.043);
  box(audio,0,.43,.277,1.65,.716,.043,cloth(0x242526),.02);
  for(const i of [-1,1]){
    cyl(audio,i*.49,.428,.31,.269,.061,iron).rotation.x=Math.PI/2;
    mesh(audio,new T.TorusGeometry(.261,.01,10,54),brass,i*.49,.428,.337);
    mesh(audio,new T.TorusGeometry(.202,.023,12,54),0x151719,i*.49,.428,.343);
    cyl(audio,i*.49,.428,.355,.184,.031,cloth(0x414344),.093).rotation.x=Math.PI/2;
    const cap=mesh(audio,new T.SphereGeometry(.084,24,14),iron,i*.49,.428,.37);
    cap.scale.z=.47;
    cyl(audio,i*.129,.245,.321,.055,.093,silver).rotation.x=Math.PI/2;
    cyl(audio,i*.59,.023,0,.08,.065,iron);
  }
  const led=new T.MeshBasicMaterial({color:0xffdaa1});
  const bars=Array.from({length:7},(_,i)=>box(audio,(i-3)*.042,.482,.311,.015,.093,.012,led));
  print(audio,'STEREO',0,.642,.31,.293,.056,'#edd9ba');
  for(let i=0;i<4;i++){
    const sleeve=group(cabinet,.79+.025*i,1.98,.16+i*.076);
    sleeve.rotation.z=.055*i;
    box(sleeve,0,0,0,.838,.858,.061,cloth(bindings[i]),.008);
    if(i===3){
      cyl(sleeve,0,0,.032,.243,.016,iron).rotation.x=Math.PI/2;
      cyl(sleeve,0,0,.044,.063,.016,brass).rotation.x=Math.PI/2;
      print(sleeve,'SOUND',0,.315,.034,.51,.098);
    }
  }
  const table=group(scene,3.43,0,-.43,S.HARDWARE);
  cyl(table,0,.136,0,1.22,.23,ink);
  cyl(table,0,.686,0,1.07,.98,walnut);
  for(let i=0;i<68;i++){
    const a=i*Math.PI/34;
    const slat=box(table,1.067*Math.sin(a),.686,1.067*Math.cos(a),.082,.965,.034,blonde);
    slat.rotation.y=a;
  }
  cyl(table,0,1.22,0,1.27,.156,ink);
  cyl(table,0,1.313,0,1.2,.035,iron);
  const scan=new T.MeshBasicMaterial({color:0x8dd4d1});
  for(let i=1;i<3;i++) {
    const ring=mesh(table,new T.TorusGeometry(.67+i*.178,.005,6,68),scan,0,1.35,0);
    ring.rotation.x=Math.PI/2;
  }
  const glasses=group(table,0,2.02,.39);
  glasses.scale.setScalar(.382);
  const frame=buildFrame(glasses);

  shadow(scene,3.43,.009,-.43,3.59,3.47);

  const robot=group(scene,-6.99,1.482,-4.47,'arm');
  robot.scale.setScalar(.72);
  cyl(robot,0,.16,0,.59,.18,ink);
  cyl(robot,0,.37,0,.48,.29,white,.35);
  cyl(robot,0,.545,0,.355,.082,orange);
  const axis=group(robot,0,.59,0);
  const elbow=vec(.51,1.22,0);
  rod(axis,vec(0,0,0),elbow,.178,white);
  rod(axis,vec(0,0,.17),vec(.51,1.22,.17),.061,teal);
  const forearm=group(axis,elbow.x,elbow.y,0);
  rod(forearm,vec(0,0,0),vec(-1.09,.26,0),.152,white);
  for(const [p,x,y,r] of [[axis,0,0,.274],[forearm,0,0,.253],[forearm,-1.09,.26,.186]] as const){
    cyl(p,x,y,0,r,.43,ink).rotation.x=Math.PI/2;
    cyl(p,x,y,.227,r*.73,.044,orange).rotation.x=Math.PI/2;
    cyl(p,x,y,.26,r*.35,.03,white).rotation.x=Math.PI/2;
  }
  box(forearm,-1.09,-.055,0,.26,.38,.26,white,.055);
  for(const i of [-1,1])box(forearm,-1.09+i*.144,-.335,0,.07,.24,.122,ink,.02).rotation.z=-i*.185;
  const target=group(robot,-1.09,.67,0);
  const cube = new T.BoxGeometry(.42,.42,.42);
  mesh(target,cube,new T.MeshBasicMaterial({color:0x87ffff,opacity:.28,transparent:true}),0,0,0);
  target.add(new T.LineSegments(new T.EdgesGeometry(cube),new T.LineBasicMaterial({color:0x90ffff})));
  target.userData.action='arm';
  shadow(robot,0,.074,0,1.96,1.81);
  const guide=makeGuide(scene);
  const guideShadow=shadow(scene,.63,.048,1.48,1.84,1.32);
  let mode=0, spread=0;
  const focusDepth=new Map([[wall,1.08],[gallery,1.08],[audio,.54]]);
  for(const [object] of focusDepth) object.userData.baseZ=object.position.z;
  let lightOn=true, wave=0, spin=0,clock=0,night=0;
  return {
    groups,guide,
    interact(action:Action){
      if(action===S.HARDWARE) mode=(mode+1)%3;
      if(action==='arm') wave=1;
      if(action==='chair') spin=1;
      if(action==='lamp') lightOn=!lightOn;
    },
    animate(dt:number,dark:boolean,hover:Action|null,focus:S|null,paused:boolean,reduced:boolean){
      if(!paused&&!reduced) clock+=dt;
      wave=Math.max(0,wave-dt*.46);spin=Math.max(0,spin-dt*.65);
      night=T.MathUtils.damp(night,Number(dark),6,dt);
      guideShadow.visible=!focus;
      scene.environmentIntensity=.34-night*.24;
      sconces.forEach(lamp=>lamp.intensity=2.2+night*1.6);
      weather.setTime(clock,night);
      warm.intensity=lightOn ? .91+night*1.23 : 0;
      light.intensity=lightOn ? 6+night*3 : 0;
      bulb.color.set(lightOn?0xfff1ca:0x857669);
      glasses.position.y=2.02+.052*Math.sin(clock*1.7);
      glasses.rotation.y=.22*Math.sin(clock*.76)+.18;
      glasses.rotation.x=.09;
      if (focus!==S.HARDWARE) mode=0;
      spread=T.MathUtils.damp(spread,Number(mode===1),reduced?500:9,dt);
      frame.update(spread,mode===2);
      for(const [object,distance] of focusDepth){
        const selected=object===audio ? focus===S.RECOMMENDATIONS : object.userData.action===focus;
        object.position.z=T.MathUtils.damp(object.position.z,object.userData.baseZ+(selected?distance:0),reduced?500:7,dt);
      }
      frames.forEach(contact=>{
        const parent=contact.parent!;
        contact.material.opacity=.64*Math.exp(-6*(parent.position.z-parent.userData.baseZ));
      });
      cv.children.forEach((book,i)=>{
        book.position.z=T.MathUtils.damp(book.position.z,focus===S.CV?i*.077:0,reduced?500:8,dt);
      });
      axis.rotation.y=.24*Math.sin(clock*.8)+(reduced?0:Math.sin(wave*6.28)*.93);
      forearm.rotation.z=.19*Math.sin(clock*1.3)+(reduced?0:Math.sin(wave*3.14)*.74);
      seat.rotation.y=-.65+(reduced?0:spin*spin*(3-2*spin)*Math.PI*2);
      target.rotation.y=clock*.87;
      bars.forEach((b,i)=>b.scale.y=1+.64*Math.sin(clock*3+i*4));
      groups.forEach((g,key)=>{
        if(g===table) return;
        if(g.userData.baseY===undefined) g.userData.baseY=g.position.y;
        g.position.y=T.MathUtils.damp(g.position.y,g.userData.baseY+(!reduced&&hover===key&&key!==focus ? .095 : 0),11,dt);
      });
    },
    dispose(){
      environment.dispose();grain.dispose();weather.dispose();
      const mats=new Set<T.Material>();
      scene.traverse(o=>{
        if(o instanceof T.Mesh || o instanceof T.LineSegments) {
          if(o instanceof T.InstancedMesh) o.dispose();
          o.geometry.dispose();
          mats.add(o.material);
        }
      });
      mats.forEach(mat=>{if('map' in mat && mat.map instanceof T.Texture) mat.map.dispose();mat.dispose()});
      frame.dispose();
    }
  }
}
