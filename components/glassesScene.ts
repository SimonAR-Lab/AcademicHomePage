import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';


export function buildFrame(root: T.Group) {
  const black = new T.MeshStandardMaterial({color:0x171a23, metalness:.42, roughness:.26});
  const rubber = new T.MeshStandardMaterial({color:0x10131a, roughness:.59});
  const silver = new T.MeshStandardMaterial({color:0xbac4da, metalness:.86, roughness:.23});
  const cobalt = new T.MeshBasicMaterial({color:0x4daaff});
  const wire = new T.MeshBasicMaterial({color:0x2878dc,wireframe:true,transparent:true,opacity:.32});
  const lens = new T.ShaderMaterial({
    side:T.DoubleSide,
    vertexShader:`
      varying vec3 pos, v;
      void main(){
        pos=position;
        vec4 eye=modelViewMatrix*vec4(position,1.);
        v=reflect(normalize(eye.xyz),normalize(normalMatrix*normal));
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec3 pos, v;
      void main(){
        float t=pos.y + pos.x*.23 + v.y*.24;
        vec3 ink=vec3(.008,.021,.056);
        vec3 col=mix(ink,vec3(.027,.12,.29),smoothstep(-.55,.67,t));
        col+=vec3(.02,.19,.32)*exp(-pow(abs(t+.52)*3.9,2.));
        col+=vec3(.17,.065,.22)*smoothstep(.08,.68,t+v.x*.16);
        float window=pos.x-pos.y*.54+v.x*1.6;
        col+=vec3(.13,.19,.25)*smoothstep(-.6,.43,pos.y)*
          (smoothstep(-.35,-.32,window)-smoothstep(-.3,.32,window));
        col+=vec3(.045,.08,.13)*smoothstep(.53,.56,window)*smoothstep(-.7,.3,pos.y);
        col+=vec3(.22,.34,.39)*pow(1.-abs(v.z),5.);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  });
  const pieces: {mesh:T.Mesh; material:T.Material; origin:T.Vector3; offset:T.Vector3}[]=[];
  function add(parent:T.Group, geometry:T.BufferGeometry, material:T.Material,
    x:number,y:number,z:number, offset=new T.Vector3()) {
    const mesh=new T.Mesh(geometry,material);
    mesh.position.set(x,y,z);
    parent.add(mesh);
    pieces.push({mesh,material,origin:mesh.position.clone(),offset});
    return mesh;
  }
  const box=(w:number,h:number,d:number,r=.04)=>new RoundedBoxGeometry(w,h,d,2,r);
  const move=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
  const bridge=new T.CatmullRomCurve3([move(-.38,.3,0),move(-.31,.39,0),move(0,.42,0),move(.31,.39,0),move(.38,.3,0)]);
  add(root,new T.TubeGeometry(bridge,20,.126,12),black,0,0,1.19);
  const anchors: T.Mesh[]=[];
  for(const side of [-1,1]) {
    const half=new T.Group();
    root.add(half);
    half.position.set(side*1.37,.02,1.13);
    half.rotation.y=side*.13;
    half.scale.x=side;
    // A tapered aperture and a continuous bevel around the glass.
    const contour = (k:number) => {
      const s=new T.Shape();
      s.moveTo(-1.07*k,.55*k);
      s.bezierCurveTo(-1.05*k,.84*k,.78*k,.8*k,1.04*k,.69*k);
      s.bezierCurveTo(1.23*k,.59*k,1.03*k,-.36*k,.83*k,-.55*k);
      s.bezierCurveTo(.59*k,-.83*k,-.39*k,-.85*k,-.69*k,-.61*k);
      s.bezierCurveTo(-.91*k,-.44*k,-1.09*k,.24*k,-1.07*k,.55*k);
      return s;
    };
    const outer=contour(1.075);
    outer.holes.push(contour(.963));
    add(half,new T.ExtrudeGeometry(outer,{depth:.18,bevelThickness:.045,bevelSize:.044,bevelSegments:4,curveSegments:14}),black,0,0,-.1);
    const glass=add(half,new T.ExtrudeGeometry(contour(1.008),{depth:.025,bevelThickness:.023,bevelSize:.02,bevelSegments:3,curveSegments:16}),lens,0,0,.063,move(0,-.1,.96));
    if (side === 1) {
      const hud = new T.Group();
      glass.add(hud);
      hud.position.set(.02,.04,.05);
      const light=new T.MeshBasicMaterial({color:0xb9ffff,transparent:true,opacity:.83});
      for (const dx of [-1,1]) for (const dy of [-1,1]) {
        add(hud,box(.123,.013,.008),light,dx*.28,dy*.238,0);
        add(hud,box(.013,.09,.008),light,dx*.335,dy*.193,0);
      }
      add(hud,new T.RingGeometry(.064,.074,30),light,0,0,0);
      add(hud,new T.CircleGeometry(.022,16),light,0,0,.01);
      add(hud,box(.12,.008,.008),light,.177,0,0);
      add(hud,box(.12,.008,.008),light,-.177,0,0);
    }
    const inner=contour(.94);
    inner.holes.push(contour(.889));
    add(half,new T.ExtrudeGeometry(inner,{depth:.05,bevelEnabled:false}),silver,0,0,-.08,move(0,0,.42));
    add(half,box(.19,.48,.23,.085),rubber,-.98,-.2,-.21,move(0,-.3,0)).rotation.z=.28;
    add(half,box(.4,.43,.42,.1),black,1.09,.53,-.058);
    const camera = add(half,new T.CylinderGeometry(.121,.121,.06,36),silver,1.11,.55,.157,move(.08,.31,.22));
    camera.rotation.x=Math.PI/2;
    add(half,new T.CylinderGeometry(.103,.103,.063,40),black,1.11,.55,.164,move(.08,.31,.23)).rotation.x=Math.PI/2;
    add(half,new T.SphereGeometry(.073,22,12),lens,1.11,.55,.167,move(.08,.31,.25));
    add(half,new T.SphereGeometry(.019,10,8),cobalt,1.095,.573,.233,move(.08,.31,.25));
    if(side===1) anchors.unshift(camera);
    else anchors.push(glass);
    const arm = new T.Group();
    arm.position.set(side*2.45,.47,.96);
    arm.scale.x=side;
    root.add(arm);
    const out=move(.32,.46,-.52);
    add(arm,box(.29,.51,2.61,.108),black,0,0,-1.39,out);
    add(arm,box(.24,.3,1.35,.09),black,0,.09,-2.94,out);
    const tail=new T.CatmullRomCurve3([move(0,.09,-3.42),move(-.02,.06,-3.74),move(-.11,-.09,-4.11),move(-.19,-.53,-4.72)]);
    add(arm,new T.TubeGeometry(tail,20,.119,14),rubber,0,0,0,out);
    add(arm,new T.SphereGeometry(.119,14,12),rubber,-.19,-.53,-4.72,out);
    add(arm,box(.32,.48,.135),silver,0,0,-.32,out);
    add(arm,box(.03,.051,.52,.014),silver,.147,0,-.89,out);
    add(arm,box(.03,.055,.11,.014),cobalt,.148,0,-.65,out);
    for(let i=0;i<6;i++) add(arm,box(.018,.16,.027,.008),rubber,.146,-.01,-2.04-i*.06,out);
    add(arm,box(.115,.045,.55),silver,0,.25,-1.31,out);
  }
  return {
    anchors,
    update(amount:number, outline:boolean){
      for(const p of pieces) {
        p.mesh.material=outline ? wire : p.material;
        p.mesh.position.copy(p.origin).addScaledVector(p.offset,amount);
      }
    },
    dispose(){
      pieces.forEach(p=>p.mesh.geometry.dispose());
      new Set([...pieces.map(p=>p.material),wire]).forEach(m=>m.dispose());
    }
  };
}

