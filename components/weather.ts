import * as T from 'three';

// Shared, tileable noise for drifting cumulus, dappled sunlight and water normals.
function windMap() {
  const n=256, bytes=new Uint8Array(n*n);
  let seed=37;
  for(let i=0;i<bytes.length;i++){
    seed=(1664525*seed+1013904223)>>>0;
    bytes[i]=seed>>>24;
  }
  const map=new T.DataTexture(bytes,n,n,T.RedFormat);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipMapLinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  return map;
}

export function makeWeather(lake:T.Texture) {
  const uniforms={
    panorama:{value:lake},noiseMap:{value:windMap()},
    windTime:{value:0},nightfall:{value:0}
  };
  const clouds=`
    uniform sampler2D noiseMap;
    uniform float windTime, nightfall;
    float noiseAt(vec2 p){return texture2D(noiseMap,p/256.).r;}
    float cloud(vec2 uv){
      vec2 p=vec2(uv.x*19.-windTime*.061,uv.y*24.+4.);
      float field=noiseAt(p)*.52 + noiseAt(p*2.13)*.27
        + noiseAt(p*4.47)*.13 + noiseAt(p*9.8)*.06 + noiseAt(p*19.5)*.02;
      return smoothstep(.45,.72,field);
    }
  `;
  const view=new T.ShaderMaterial({
    uniforms,
    vertexShader:`varying vec2 vUv;
      void main(){
        vUv=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:clouds+`
      varying vec2 vUv;
      uniform sampler2D panorama;
      void main(){
        vec2 uv=vUv;
        float t=windTime;
        float depth=1.-smoothstep(.04,.345,uv.y);
        float shore=1.-smoothstep(.323,.344,uv.y);
        vec2 waves=uv*vec2(150.,575.);
        float chop=noiseAt(waves+vec2(.72*t,-1.38*t));
        float swell=noiseAt(waves*.43+vec2(-.46*t,.77*t));
        float slope=chop*.63+swell*.37;
        vec2 distort=vec2(chop-.5,slope-.5)*vec2(.005,.023);
        vec3 col=texture2D(panorama,uv+distort*shore*(.35+depth)).rgb;
        float cloudHeight=.575+abs(uv.y-.34)*.46;
        float shade=cloud(vec2(uv.x,cloudHeight));
        float sky=smoothstep(.558,.604,uv.y);
        col*=1.-.27*shade*(1.-sky);
        if(uv.y>.55){
          float cover=cloud(uv);
          float edge=cloud(uv+vec2(-.002,.009));
          vec3 vapor=mix(vec3(.64,.70,.79),vec3(1.,.97,.88),smoothstep(-.23,.25,cover-edge));
          col=mix(col,vapor,cover*.89*sky);
        }
        if(shore>0.){
          float beam=exp(-pow(abs(uv.x-.446+.015*depth)*10.,2.));
          float sparkle=smoothstep(.73,.92,slope);
          float trail=pow(slope,5.)*.88+sparkle*1.68;
          vec3 gleam=vec3(1.,.83,.54)*(.07+trail)*beam+vec3(.47,.53,.62)*sparkle*.45;
          col+=gleam*shore*(1.-.62*shade)*(1.-nightfall*.88);
        }
        col*=mix(vec3(1.12,1.08,1.03),vec3(.058,.105,.235),nightfall);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  });
  // Project the same wind field through the window, attenuating only direct light.
  function receive(mat:T.MeshStandardMaterial){
    mat.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,uniforms);
      shader.vertexShader='varying vec3 roomPosition;\n'+shader.vertexShader.replace('#include <worldpos_vertex>',
        '#include <worldpos_vertex>\n roomPosition=(modelMatrix*vec4(transformed,1.)).xyz;');
      shader.fragmentShader=clouds+'varying vec3 roomPosition;\n'+shader.fragmentShader.replace('#include <lights_fragment_end>',
        `#include <lights_fragment_end>
         vec2 spot=vec2(.5,.66)+roomPosition.xz*vec2(.027,.014)-roomPosition.y*vec2(.02,.016);
         reflectedLight.directDiffuse*=1.-.43*cloud(spot)*(1.-nightfall);`);
    };
    return mat;
  }
  return {
    view,receive,
    setTime(t:number,dark:number){
      uniforms.windTime.value=t;
      uniforms.nightfall.value=dark;
    },
    dispose(){lake.dispose();uniforms.noiseMap.value.dispose();}
  };
}
