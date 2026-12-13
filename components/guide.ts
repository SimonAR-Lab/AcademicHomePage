import * as T from 'three';

export function makeGuide(scene:T.Scene) {
  const bot=new T.Group();
  scene.add(bot);
  bot.userData.action='guide';
  const porcelain=new T.MeshStandardMaterial({color:0xf7f7f2,roughness:.27,metalness:.12});
  const joint=new T.MeshStandardMaterial({color:0x26364c,roughness:.29,metalness:.51});
  const visor=new T.MeshPhysicalMaterial({color:0x03131f,roughness:.19,clearcoat:.55,envMapIntensity:.22});
  const copper=new T.MeshStandardMaterial({color:0xfd8438,roughness:.29,metalness:.19});
  const led=new T.MeshBasicMaterial({color:0x71f9ff});
  const shape=new T.SphereGeometry(1,40,24);
  function oval(parent:T.Object3D,mat:T.Material,x:number,y:number,z:number,w:number,h:number,d:number){
    const m=new T.Mesh(shape,mat);
    m.scale.set(w,h,d);
    m.position.set(x,y,z);
    m.castShadow=true;
    parent.add(m);
    return m;
  }
  const head=new T.Group();
  bot.add(head);
  head.position.y=.27;
  oval(head,porcelain,0,0,0,.548,.437,.451);
  oval(head,joint,0,-.012,.211,.495,.365,.311);
  oval(head,visor,0,-.012,.235,.473,.345,.307);
  oval(head,joint,0,.46,0,.021,.128,.021);
  oval(head,copper,0,.598,0,.064,.064,.064);
  const eyes:T.Mesh[]=[];
  const hands:T.Group[]=[];
  for(const sign of [-1,1]){
    oval(head,joint,.51*sign,0,0,.115,.187,.168);
    oval(head,copper,.555*sign,0,0,.105,.151,.143);
    oval(head,porcelain,.603*sign,0,0,.07,.112,.11);
    const eye=oval(head,led,.162*sign,.012,.52,.039,.084,.026);
    eyes.push(eye);
    const arm=new T.Group();
    bot.add(arm);hands.push(arm);arm.position.set(.33*sign,-.26,0);
    oval(arm,porcelain,0,-.168,0,.11,.211,.115);
    oval(arm,copper,0,-.29,.005,.087,.098,.091);
  }
  const arc=new T.QuadraticBezierCurve3(new T.Vector3(-.079,-.092,.53),new T.Vector3(0,-.168,.54),new T.Vector3(.079,-.092,.53));
  const smile=new T.Mesh(new T.TubeGeometry(arc,12,.012,8),led);
  head.add(smile);
  const mouth=oval(head,led,0,-.11,.538,.066,.04,.012);
  oval(bot,joint,0,-.18,0,.17,.21,.15);
  oval(bot,porcelain,0,-.384,0,.319,.302,.256);
  oval(bot,joint,0,-.37,.23,.101,.101,.035);
  oval(bot,led,0,-.37,.259,.06,.06,.011);
  oval(bot,joint,0,-.655,0,.185,.062,.15);
  oval(bot,led,0,-.689,0,.147,.049,.12);
  let time=0;
  return {
    bot,
    update(dt:number,still:boolean,hover:boolean,yaw:number,speaking:boolean){
      if(!still) time+=dt;
      mouth.visible=speaking&&!still;
      smile.visible=!mouth.visible;
      mouth.scale.y=.012+.036*Math.abs(Math.sin(time*14)*Math.cos(time*4));
      const wave=hover || time%9<2.1;
      head.rotation.set(-.09+.055*Math.sin(time*1.6),.11*Math.sin(time*1.1),.075*Math.sin(time*1.32));
      bot.rotation.y=yaw;
      hands[0].rotation.z=-.37-.18*Math.sin(time*2.5);
      hands[1].rotation.z=T.MathUtils.damp(hands[1].rotation.z,wave?2.15+.45*Math.sin(time*9):.53,still?500:8,dt);
      eyes.forEach(eye=>eye.scale.y=time%4.9>4.76?.013:.084);
      return Math.sin(time*2)*.062;
    }
  };
}
