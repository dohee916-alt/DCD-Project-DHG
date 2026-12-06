/* Landmark-driven organza with a continuous feathered surface. */
(()=>{'use strict';
// Pre-expanded original 64x64 textile alpha map, 4096 raw bytes.
// Base64 is only byte transport, NOT deflate compression.
const HEIGHT_BYTES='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';
const WORDS={first:["THAT’S CHEATING.","YOU DIDN’T EARN THAT BODY.","IS THAT EVEN THE REAL YOU?","DID YOU REALLY NEED MEDICATION?","YOU’LL JUST GAIN IT ALL BACK."],replacement:["WHY DON’T YOU JUST TAKE GLP-1?","WHAT’S YOUR EXCUSE NOW?","EVERYONE IS LOSING WEIGHT EXCEPT YOU.","DON’T YOU CARE ABOUT YOUR HEALTH?","YOU’RE NOT EVEN TRYING."]};
const FIGMA_MASK_TEXT={first:[{"text":"THAT’S\nCHEATING.","x":92.9706116,"y":380.9452515,"w":86,"r":2.56086785,"fs":[18,18],"lh":[20,20]},{"text":"YOU DIDN’T\nEARN\nTHAT BODY.","x":152.9406738,"y":322.0475159,"w":93,"r":8.83248771,"fs":[18,18,18],"lh":[20,20,20]},{"text":"IS THAT EVEN\nTHE REAL YOU?","x":224.5595703,"y":422,"w":122,"r":-5.48380546,"fs":[18,18],"lh":[20,20]},{"text":"DID YOU\nREALLY NEED\nMEDICATION?","x":119.9868164,"y":481.8559875,"w":128,"r":3.78941459,"fs":[18,18,18],"lh":[20,20,20]},{"text":"YOU’LL\nJUST GAIN IT\nALL BACK.","x":171.458252,"y":566.708313,"w":103,"r":-6.77999273,"fs":[18,18,18],"lh":[20,20,20]}],replacement:[{"text":"WHY DON’T YOU\nJUST TAKE GLP-1?","x":142,"y":316,"w":144,"r":0,"fs":[18,18],"lh":[20,20]},{"text":"WHAT’S YOUR\nEXCUSE NOW?","x":211.7207794,"y":505.0860901,"w":113,"r":-7.26322978,"fs":[18,18],"lh":[20,20]},{"text":"EVERYONE IS\nLOSING WEIGHT\nEXCEPT YOU.","x":143.9927979,"y":561.5820313,"w":146,"r":2.43377355,"fs":[18,18,18],"lh":[20,20,20]},{"text":"DON’T YOU\nCARE ABOUT\nYOUR HEALTH?","x":88.2729492,"y":444.2741699,"w":124,"r":-3.93080351,"fs":[18,18,18],"lh":[20,20,20]},{"text":"YOU’RE\nNOT EVEN\nTRYING.","x":221.9506836,"y":398.5280762,"w":80,"r":9.00960469,"fs":[18,18,18],"lh":[20,20,20]}]};

const W=428,H=926,TEXTURE_SIZE=1024,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const mix=(a,b,t)=>a+(b-a)*t;
// Approximate 2 mm clearance in tracked head-relative coordinates, not device pixels.
// Approximate an extra 2 mm of ease relative to the tracked 145 mm face-width reference.
const scalpClearance=fw=>Math.max(2,fw*2/145)+fw*2/145;
const ease=t=>t*t*(3-2*t);
// MediaPipe eye landmark numbering changes left/right after the selfie
// mirror. atan2(leftEye-rightEye) may point toward PI and rotate the entire
// cloth and its writing 180 degrees. Keep the horizontal face axis upright.
function uprightFaceAngle(a,b){
 let angle=Math.atan2(a.y-b.y,a.x-b.x);
 if(Math.cos(angle)<0)angle+=angle>0?-Math.PI:Math.PI;
 return angle;
}
const VERT=String.raw`
attribute vec3 position;
attribute vec2 uv;
attribute float lighting;
attribute float fringe;
attribute float travel;
attribute vec3 surfaceNormal;
varying vec3 vNormal;
uniform vec2 projectionCenter;
varying vec2 vUV;
varying float vLight;
varying float vFringe;
void main(){
  // Canvas textures otherwise land upside-down on the WebGL face UVs.
  // Flip only the sampled atlas, not the geometry or head tracking.
  vUV=uv;vLight=lighting;vFringe=fringe;vNormal=surfaceNormal;
  // Homogeneous perspective during approach/peel; w=1 at contact keeps
  // the calibrated screen-space face and its depth occluder registered.
  float w=max(0.28,1.0+travel);
  gl_Position=vec4(projectionCenter*w+(position.xy-projectionCenter),
    clamp(position.z,-0.8,0.8)*w,w);
}`;
const FRAG=`
precision highp float;
uniform sampler2D fabric;
uniform sampler2D embroideryMask;
uniform float opacity;
uniform float embroideryPass;
varying vec3 vNormal;
varying vec2 vUV;
varying float vLight;
varying float vFringe;
float smoothVeilSilhouette(vec2 uv){
  // Head-covering sculpted veil. Unlike the old screen-size rectangular
  // mesh, this has a domed crown, soft side falloff and rounded lower hem.
  float v=1.0-uv.y; // UVs are vertically flipped at the vertex shader.
  float x=abs(uv.x-.5)*2.0;
  float upper=1.0-smoothstep(0.0,0.21,v);
  float lower=smoothstep(0.74,1.0,v);
  float crown=pow(clamp((.22-v)/.22,0.0,1.0),1.55);
  float hem=pow(clamp((v-.78)/.22,0.0,1.0),1.65);
  float width=1.0-.12*crown-.11*hem;
  // The crown is arched: each side starts lower than the center.
  float topCurve=.038*pow(x,1.8);
  float bottomCurve=.045*pow(x,1.55);
  float sideMask=1.0-smoothstep(width-.075,width+.012,x);
  float topMask=smoothstep(topCurve-.018,topCurve+.035,v);
  float bottomMask=1.0-smoothstep(1.0-bottomCurve-.045,1.0-bottomCurve+.005,v);
  return sideMask*topMask*bottomMask;
}
void main(){
  // Crepe Satin source: roughness ~0.49, metallic ~0.93, sheen roughness 0.5.
  // Reflect a broad studio softbox plus two narrower strip lights in the
  // deformed surface. Environment reflection is evaluated from normals,
  // rather than baking a flat bright orange color into the cloth.
  vec4 cloth=texture2D(fabric,vUV);
  vec2 pixel=vec2(1.0/1010.0);
  vec3 N=normalize(vNormal);
  vec3 tx=normalize(vec3(max(.001,N.z),0.0,-N.x));
  vec3 ty=normalize(cross(N,tx));
  vec2 bump=cloth.rg*2.0-1.0;
  vec3 sn=normalize(N+tx*bump.x*.48+ty*bump.y*.48);
  vec3 V=vec3(0.0,0.0,1.0);
  float nv=clamp(dot(sn,V),.025,1.0);
  float rough=clamp(cloth.b,.30,.70);
  float metal=.933;
  vec3 L=normalize(vec3(-.64,.46,.72));
  vec3 H=normalize(L+V);
  float nl=max(.0,dot(sn,L));
  float nh=max(.0,dot(sn,H));
  float a=rough*rough,a2=a*a;
  float den=nh*nh*(a2-1.0)+1.0;
  float ggx=a2/(3.14159265*den*den);
  float vis=.5/max(.001,nl*sqrt(a2+(1.0-a2)*nv*nv)+nv*sqrt(a2+(1.0-a2)*nl*nl));
  vec3 tint=vec3(.86,.72,.60);
  vec3 f0=mix(vec3(.04*cloth.a),tint,metal);
  vec3 F=f0+(vec3(1.0)-f0)*pow(1.0-clamp(dot(V,H),0.0,1.0),5.0);
  vec3 spec=ggx*vis*F*nl;
  // Broad and narrow reflection bands model a photographed studio setup.
  // Narrow axis across the fabric and wide axis along its hanging folds.
  vec3 refl=reflect(-V,sn);
  float spread=.15+rough*.17;
  float band1=exp(-pow(abs((refl.x+.52)/spread),2.0)-pow(abs((refl.y-.18)/.83),2.0));
  float band2=exp(-pow(abs((refl.x-.43)/(spread*.72)),2.0)-pow(abs((refl.y+.02)/.72),2.0));
  float topbox=exp(-pow(abs((refl.y-.58)/.29),2.0)-pow(abs(refl.x/.75),2.0));
  float env=clamp(band1*.96+band2*.75+topbox*.38,0.0,1.0);
  vec3 R=normalize(vec3(.78,.32,.48));
  float nr=max(.0,dot(sn,R));
  float nh2=max(.0,dot(sn,normalize(R+V)));
  float charlie=6.0*pow(max(.0078125,1.0-nh2*nh2),2.0)/6.2831853;
  float neubelt=clamp(1.0/max(.001,4.0*(nr+nv-nr*nv)),0.0,1.0);
  float sheen=charlie*neubelt*nr;
  float edge=pow(1.0-nv,2.0);
  float highlight=clamp(env*.74+max(max(spec.r,spec.g),spec.b)*.39+sheen*.8+edge*.18,0.0,1.0);
  // A muted peach undertone, neutral ivory highlights and transparent valleys.
  vec3 whiteNet=mix(vec3(.70,.57,.48),vec3(1.0,.98,.94),highlight);
  float netAlpha=.19+.29*highlight+.045*edge;
  // A separate embroidery coverage map prevents fibers from turning black.
  float stitch=texture2D(embroideryMask,vUV).a;
  float eLeft=texture2D(embroideryMask,vUV-vec2(pixel.x,0.0)).a;
  float eRight=texture2D(embroideryMask,vUV+vec2(pixel.x,0.0)).a;
  float eUp=texture2D(embroideryMask,vUV-vec2(0.0,pixel.y)).a;
  float eDown=texture2D(embroideryMask,vUV+vec2(0.0,pixel.y)).a;
  // RGB carries raised satin stitches, alpha carries the exact glyph.
  // Sample the actual relief instead of a subpixel sine that vanishes
  // when the 1024 atlas is reduced to face size.
  float h=texture2D(embroideryMask,vUV).r;
  vec2 stepUV=pixel*1.5;
  float hx=texture2D(embroideryMask,vUV+vec2(stepUV.x,0.0)).r
    -texture2D(embroideryMask,vUV-vec2(stepUV.x,0.0)).r;
  float hy=texture2D(embroideryMask,vUV+vec2(0.0,stepUV.y)).r
    -texture2D(embroideryMask,vUV-vec2(0.0,stepUV.y)).r;
  vec3 T=normalize(vec3(N.z,0.,-N.x));
  vec3 B=normalize(cross(N,T));
  vec3 threadNormal=normalize(N+T*(-hx*1.65)+B*(-hy*1.65));
  vec3 lamp=normalize(vec3(-.55,.65,1.0));
  float diffuse=max(0.0,dot(threadNormal,lamp));
  float shine=pow(max(0.0,dot(threadNormal,normalize(lamp+vec3(0.,0.,1.)))),10.0);
  float rim=clamp((eLeft-eRight+eUp-eDown)*.16,-.10,.10);
  vec3 threadColor=vec3(.055,.049,.043)
    +vec3(.15,.135,.12)*diffuse*(.35+.65*h)
    +vec3(.16,.145,.13)*shine+rim*.45;
  threadColor*=clamp(vLight,.75,1.15);
  float contact=clamp(max(max(eLeft,eRight),max(eUp,eDown))-stitch,0.0,1.0);
  float shade=contact*0.13;
  // Fabric and embroidery have independent draw passes. In particular the
  // last fabric layer must not erase the letters from earlier layers.
  // The fabric is real and semi-transparent through the center. The hems
  // fade fully away instead of retaining 15% alpha as square border rails.
  // Geometry itself is the tracked face plus feathered outside margin.
  // Do not impose an additional screen-space oval clip on these vertices.
  float silhouette=1.0;
  float edgeFade=1.0;
  if(embroideryPass>0.5){
    // Stitch texture is fixed to the same UVs as the deforming fabric.
    // Only the forward falling panel carries text.
    float frontPanel=1.0-smoothstep(.46,.50,vUV.y);
    gl_FragColor=vec4(threadColor,stitch*opacity*edgeFade*frontPanel);
  }else{
    gl_FragColor=vec4(whiteNet*(1.0-shade),
      clamp(netAlpha*opacity*edgeFade*silhouette,0.0,1.0));
  }
}`;
function shader(gl,type,code){
  const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));
  return s;
}
function getHeight(){
  const data=Uint8Array.from(atob(HEIGHT_BYTES),c=>c.charCodeAt(0));
  if(data.length!==4096)throw new Error('Invalid tulle height map: '+data.length);
  return data;
}
// 16x16 original-pixel crop from the uploaded CC0 1k normal/ARM/spec maps.
// Packed as normal R,G, roughness G, specular gray. No synthetic mesh pattern.
const SATIN_SAMPLE='d3Z904WGdst8gHbSfoJ1w4GAedd9fHnYg4KE0H5/f895en3XgoN45oKAf9F8e37TgIRyzn2Bd9d9eo68hoN7zXt6iNl8fXzqgoaGwXyActx6eYLJhYR82oCChuJ/gYa+goF70Hh3duCFhIO/fn176XZ6etuDh37ShYKO1nh2kNB4doq/hIF1zn+AgOiAgYHEgoFy035+htGDhXrLgYOA4Hx7gNGDgnLRgYCD2oCBiL9+gnjUfoB05oJ9gsCCgIDahIKFznd0euCCgXvEf4B+5IWEf8B+fnbVe3106YGDhcWAfnvTfXt75oGCg8V/gIrNgYJ00X5+btSBfIXNeniEyIB+icB7eobRgIF85Ht8c9mCgYrQf36O1nt8g9mCgn/dhH9/u3t5gdWCg4PTfn+Gzn58htmGgYDegH6B2nt7ecKGhILGfX6Bznh5etqFhnXVgIGBxn6AjL2AgX/Lf3595YN+jMOCgH3TfX575IGCh8KDfnzef3qD0oeFgruCgoDWgoSB4H6Chrp8f3/WfH2E5omLgLqAgnjpfH580oSDfNCFgIDSgX+FwoCEdNiAhIXtgIB/x399hdSBgXzYgYGKsoKGg8x/hYTReXqLx3t8dOOFh3vsgYN2u39/f85+fHblfnuFw359g7l/g3TugoZ04IKDgdyAgoa9fH5/x4eGhNB8fX7jfICDzYKBhtV/fn7Sf35zzX18hdOEgnvUfXt61oOCfs98fYPEenl12oCBfN1+f3HGfX6E0oCBhdR9fILfentv2oSFeNWAf3XaenmByoSDedJ7envZgoB+y4GBhNeAgYLdf4CDvIKBcdF4d3fmg4SAznyAdNh5eobOhoV/04KDdM57fH3lgYKFvYKDf9p2d3nuh4iJu4CChuN/gYvGgYV+4IOEg89+fYjAgYB40Xp+g+d9gX2/goN62n+Bf+2BgHXXgoN9xX6Cgd1/g468fH1334CBfOaEhYXCgIF733x9gemBgozEgYB923t6gN56fn3Men6H24SDgcmCgnrefHl4zYKBeON6gHvUf4WGynp5htJ9e3nfhIKBzYGAgtJ6eXjHg4J/6oOBd8h+fYDLg4R52np7gth/enzThYB+3oF8fdJ7eHrghIh23HyAgtx+fITBgn153IB+g9d5eHvFgn9zz317dtqHhYTPgoJ+zHt8euKCg4K/gn160H94e8h7eYXDgX552H1+eueFhobEhoSG4Hl3d9OChIrAf4F0zn18fsuEgm/Ufn191X5/jc6BhXzlfX+E4X14f8eDfnTPgH99039+gcmCf3nWfXt94oSCjMKAgHTafYF92ICEib1/fnnSgH545oSDg7N9fnfMfn9514GDf9KEgoTOgoCAtA==';
function satinPackedTile(){
 const tile=document.createElement('canvas');tile.width=tile.height=16;
 const ctx=tile.getContext('2d'),data=ctx.createImageData(16,16);
 const raw=atob(SATIN_SAMPLE);
 if(raw.length!==1024)throw Error('Invalid satin sample');
 for(let i=0;i<raw.length;i++)data.data[i]=raw.charCodeAt(i);
 ctx.putImageData(data,0,0);return tile;
}
function paintedFabric(height,index){
 const c=document.createElement('canvas');c.width=c.height=TEXTURE_SIZE;
 const ctx=c.getContext('2d'),tile=satinPackedTile();
 ctx.fillStyle=ctx.createPattern(tile,'repeat');ctx.fillRect(0,0,c.width,c.height);
 return c;
}
// Load the same original Poly Haven 1K maps, with bundled crop as offline fallback.
async function fullSatinAtlas(){
 const base='https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/crepe_satin/crepe_satin_';
 function load(name){return new Promise((resolve,reject)=>{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>resolve(im);im.onerror=reject;im.src=base+name+'_1k.jpg';});}
 const images=await Promise.all(['nor_gl','arm','spec_ior'].map(load));
 const c=document.createElement('canvas');c.width=c.height=TEXTURE_SIZE;
 const ctx=c.getContext('2d',{willReadFrequently:true});
 const channels=images.map(im=>{ctx.clearRect(0,0,c.width,c.height);ctx.drawImage(im,0,0,c.width,c.height);return ctx.getImageData(0,0,c.width,c.height).data;});
 const packed=ctx.createImageData(c.width,c.height);
 for(let i=0;i<packed.data.length;i+=4){
  packed.data[i]=channels[0][i];packed.data[i+1]=channels[0][i+1];
  packed.data[i+2]=channels[1][i+1];packed.data[i+3]=channels[2][i];
 }
 ctx.putImageData(packed,0,0);return c;
}
// Keep embroidered phrases in stable cloth regions. Facial features are
// still tracked by the full mesh, but the text must NOT cross eyelids or
// fold over the nose. Five separated labels remain legible as layers stack.
// Reference layout from the approved Figma 428×926 portrait frame.
 // Bind word centers to the canonical face UV atlas, not guessed upper/lower
 // slots. The local face guide is x=69.5..358.5, y=267..643.
// Figma label coordinates relative to a larger rectangular cloth.
const CLOTH_REF={left:76,right:352,top:297,bottom:693};
function embroiderySlot(c){
 const h=c.text.split('\n').reduce((a,_,i)=>a+(c.lh[i]||20),0);
 const centerY=c.y+h/2;
 // The front panel is the camera-facing half of the physical 3D cloth.
 // Move Figma's label centers onto that panel in the SAME physical UV space.
 // The y=0.5 center is the crown; smaller V descends toward the front hem.
 return {
  u:clamp(.5+(c.x+c.w/2-214)/360,.22,.78),
  v:clamp(.39-(centerY-345)*.00118,.105,.39),
  max:clamp(c.w/276,.13,.48)
 };
}
function embroideredLetters(variant,index){
 const c=document.createElement('canvas');c.width=c.height=TEXTURE_SIZE;
 const ctx=c.getContext('2d'),config=FIGMA_MASK_TEXT[variant]?.[index];
 if(!config)return c;
 const slot=embroiderySlot(config),lines=config.text.split('\n');
 ctx.save();
 // No horizontal mirror: the camera position is mirrored once in update().
 ctx.translate(slot.u*TEXTURE_SIZE,(1-slot.v)*TEXTURE_SIZE);
 // The live webcam is mirrored on screen, which reverses the printed
 // embroidery. Counter-mirror the letter glyphs within their local region
 // without moving each Figma text anchor or flipping the textile itself.
 // Mesh U is already left-to-right; the previous counter-mirror reversed
 // the glyphs. Keep all text upright in the single shared canvas/UV axis.
 ctx.rotate(config.r*Math.PI/180);
 ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='top';
 const fs=lines.map((_,i)=>config.fs[i]||18),lh=lines.map((_,i)=>config.lh[i]||20);
 const total=lh.reduce((a,b)=>a+b,0);
 let widest=1;
 lines.forEach((line,i)=>{ctx.font='700 '+fs[i]+'px "Turret Road",sans-serif';widest=Math.max(widest,ctx.measureText(line).width)});
 // The 3.15x atlas cap enlarged 18px Figma letters across the actual
 // face mesh. Limit glyph growth and preserve the authored 18px/20px
 // proportions and label anchors without flattening the tracked fabric.
 const atlasScale=Math.min(2.05,slot.max*TEXTURE_SIZE*.83/widest);
 ctx.scale(atlasScale,atlasScale);
 let y=-total/2;
 lines.forEach((line,i)=>{
   ctx.font='700 '+fs[i]+'px "Turret Road",sans-serif';
   ctx.lineJoin='round';ctx.lineWidth=.62;ctx.strokeStyle='rgba(255,255,255,.9)';
   ctx.strokeText(line,0,y);ctx.fillText(line,0,y);y+=lh[i];
 });
 ctx.restore();
 const ink=ctx.getImageData(0,0,TEXTURE_SIZE,TEXTURE_SIZE);
 const src=new Uint8ClampedArray(ink.data),n=TEXTURE_SIZE;
 const coverage=(x,y)=>x<0||y<0||x>=n||y>=n?0:src[(y*n+x)*4+3]/255;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const k=(y*n+x)*4,a=src[k+3]/255;
   if(!a){ink.data[k]=ink.data[k+1]=ink.data[k+2]=0;continue;}
   // Five atlas pixels per stitch remain visible at face scale. Rounded
   // ridges plus a darker valley create distinct threads within each glyph.
   const dx=coverage(x+2,y)-coverage(x-2,y);
   const dy=coverage(x,y+2)-coverage(x,y-2);
   const horizontal=Math.abs(dy)>Math.abs(dx);
   const along=horizontal?x:y;
   const across=horizontal?y:x;
   const phase=(along+Math.floor(across/8)*.7)*Math.PI*2/4.8;
   const ridge=Math.pow(.5+.5*Math.cos(phase),.65);
   const edge=Math.min(coverage(x-1,y),coverage(x+1,y),
     coverage(x,y-1),coverage(x,y+1));
   const filaments=.85+.15*Math.cos(across*Math.PI*2/1.7);
   const height=a*(.08+.92*ridge)*(.65+.35*edge)*filaments;
   ink.data[k]=ink.data[k+1]=ink.data[k+2]=Math.round(height*255);
   ink.data[k+3]=Math.round(src[k+3]*(.72+.28*ridge));
 }
 ctx.putImageData(ink,0,0);
 return c;
}
function faceOutline(connections){
  if(!connections?.length)return [];
  const around=new Map();
  for(const {start,end} of connections){
    if(!around.has(start))around.set(start,new Set());
    if(!around.has(end))around.set(end,new Set());
    around.get(start).add(end);around.get(end).add(start);
  }
  const oval=[],start=10;let previous=-1,current=start;
  while(oval.length<50){
    oval.push(current);
    const next=[...(around.get(current)||[])].find(i=>i!==previous);
    if(next===undefined||next===start)break;
    previous=current;current=next;
  }
  return oval;
}
// Preserve the actual 64x64 photographic threads on browsers where a
// WebGL context or shader cannot draw. The fallback follows tracked facial
// landmarks and NEVER draws the old static CSS oval.
const FACE_RIM=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109];
// Stable, independently shaped cloths for each stack. No frame-to-frame
// randomization: each sheet retains its folds and its own exit identity.
const CLOTH_PROFILES=[
 {width:1,length:1,shift:-.035,depth:.025,skew:.045,phase:.4,speed:1.42,fold:.1,front:.025,side:-.055,asym:-.085,approach:-31},
 {width:.94,length:1.13,shift:.065,depth:-.085,skew:-.11,phase:2.7,speed:1.17,fold:1.2,front:.14,side:.025,asym:.13,approach:36},
 {width:1.055,length:.92,shift:-.085,depth:.07,skew:.12,phase:4.9,speed:1.65,fold:-.8,front:-.09,side:.085,asym:-.16,approach:-45},
 {width:.97,length:1.06,shift:.09,depth:-.045,skew:-.075,phase:7.4,speed:1.31,fold:.65,front:.08,side:-.12,asym:.09,approach:22},
 {width:1.025,length:.96,shift:-.015,depth:.095,skew:.055,phase:10.1,speed:1.81,fold:-.35,front:-.04,side:.13,asym:-.04,approach:42}
];
function clothProfile(layer){
 return CLOTH_PROFILES[(layer.index+(layer.variant==='replacement'?2:0))%5];
}
function canvasCloth(root){
  const canvas=document.createElement('canvas');
  canvas.className='ar-tulle-2d';canvas.width=W;canvas.height=H;
  canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:4;pointer-events:none';
  root.appendChild(canvas);
  const ctx=canvas.getContext('2d',{alpha:true});
  let positions=null,lastSeen=0,live=true;
  function update(points,width,height){
    if(!points?.length||points.length<468||!width||!height){
      if(performance.now()-lastSeen>1600)positions=null;
      return;
    }
    const fit=Math.max(W/width,H/height),dw=width*fit,dh=height*fit;
    positions=points.map(p=>({x:(W-dw)/2+(1-p.x)*dw,y:(H-dh)/2+p.y*dh}));
    lastSeen=performance.now();
  }
  function draw(layers,now){
    if(!live||!ctx)return;
    ctx.clearRect(0,0,W,H);
    if(!positions||!layers.length)return;
    const center=positions[1],head=positions[10],jaw=positions[152];
    const left=positions[234],right=positions[454];
    const eyeL=positions[33],eyeR=positions[263];
    const fw=Math.max(65,Math.hypot(right.x-left.x,right.y-left.y));
    const fh=Math.max(90,Math.hypot(head.x-jaw.x,head.y-jaw.y));
    // Fallback also uses a larger head-covering sheet.
    const cw=fw*1.82;
    const ch=fh*1.92;
    const cx=(left.x+right.x)/2;
    const measured=root.parentElement?.__dcdHairCrown;
    const crownY=measured&&performance.now()-measured.at<2200
      ?measured.y*H:head.y-fh*.37;
    const cy=crownY+ch*.44-scalpClearance(fw);
    const angle=uprightFaceAngle(eyeL,eyeR);
    // Render the translucent yarn in one pass, then all embroidered words
    // in a separate final pass; later nets must not erase earlier words.
    for(let pass=0;pass<2;pass++)for(const layer of layers){
      const age=(now-layer.start)/1000;
      const progress=clamp(age/1.65,0,1);
      const fly=1-progress*progress*progress;
      const profile=clothProfile(layer);
      const shiftX=profile.approach*fly,shiftY=-55*fly;
      const layerWidth=cw*profile.width+2*scalpClearance(fw),layerHeight=ch*profile.length;
      const exit=layer.removing?clamp((now-layer.exit)/1150,0,1):0;
      const alpha=layer.removing?1-ease(clamp((exit-.32)/.68,0,1)):clamp(age/.14,0,1);
      if(alpha<=0)continue;
      ctx.save();ctx.globalAlpha=alpha;
      const peelTravel=1-Math.pow(1-exit,2);
      ctx.translate(cx+shiftX+peelTravel*(cw*.35+W*.75)+profile.shift*fw,cy+shiftY-peelTravel*(ch*.23+H*.20));
      ctx.rotate(angle);
      // Keep crown contact fixed while varying the lower panel's dimensions.
      ctx.translate(0,-ch*.44);ctx.scale(layerWidth/cw,layerHeight/ch);ctx.translate(0,ch*.44);
      ctx.transform(1,profile.asym*.12,profile.skew*.08,1,0,0);
      const l=-cw/2,r=cw/2,t=-ch*.50,b=ch*.50;
      ctx.beginPath();
      ctx.moveTo(0,-ch*.5);
       ctx.bezierCurveTo(cw*.23,-ch*.58,cw*.43,-ch*.47,cw*.49,-ch*.25);
       ctx.bezierCurveTo(cw*.61,-ch*.04,cw*.59,ch*.33,cw*.51,ch*.58);
       ctx.bezierCurveTo(cw*.49,ch*.76,cw*.33,ch*.82,0,ch*.80);
       ctx.bezierCurveTo(-cw*.33,ch*.82,-cw*.49,ch*.76,-cw*.51,ch*.58);
       ctx.bezierCurveTo(-cw*.59,ch*.33,-cw*.61,-ch*.04,-cw*.49,-ch*.25);
       ctx.bezierCurveTo(-cw*.43,-ch*.47,-cw*.23,-ch*.58,0,-ch*.5);
       ctx.closePath();ctx.clip();
      if(pass===0){
      const satin=ctx.createLinearGradient(l,t,r,t);
      satin.addColorStop(0,'rgba(225,190,163,.24)');
      satin.addColorStop(.24,'rgba(255,232,209,.38)');
      satin.addColorStop(.45,'rgba(194,157,130,.21)');
      satin.addColorStop(.74,'rgba(255,228,202,.32)');
      satin.addColorStop(1,'rgba(215,177,149,.24)');
      ctx.fillStyle=satin;ctx.fillRect(l,t,cw,ch+fh*.06);
      // Soft fold shadow follows the tucked hem, without painting a hard line.
      ctx.globalAlpha=alpha*.26;
      const fold=ctx.createLinearGradient(0,b-ch*.23,0,b);
      fold.addColorStop(0,'rgba(100,91,84,0)');
      fold.addColorStop(.65,'rgba(86,81,77,.16)');
      fold.addColorStop(1,'rgba(253,249,243,.22)');
      ctx.fillStyle=fold;ctx.fillRect(l,b-ch*.23,cw,ch*.23);
      }
      const config=null; // Stigma messages are now presented above the live face.
      if(pass===1&&config){
        const slot=embroiderySlot(config);
        const x=l+slot.u*cw,y=t+(1-slot.v)*ch;
        ctx.globalAlpha=alpha;
        ctx.translate(x,y);ctx.rotate(config.r*Math.PI/180);
        ctx.fillStyle='#29251f';ctx.textBaseline='top';ctx.textAlign='center';
        const lines=config.text.split('\n');
        const scale=Math.min(1.35,Math.max(.94,cw/276));
        ctx.scale(scale,scale);
        const total=lines.reduce((z,_,i)=>z+(config.lh[i]||20),0);
        let yy=-total/2;
        for(let i=0;i<lines.length;i++){
          ctx.font='700 '+(config.fs[i]||18)+'px "Turret Road",sans-serif';
          ctx.fillText(lines[i],0,yy);yy+=config.lh[i]||20;
        }
      }
      ctx.restore();
    }
  }
  return {update,draw,destroy(){live=false;canvas.remove();}};
}
function create(root){
  if(!root)return null;
  const canvas=document.createElement('canvas');
  canvas.className='ar-tulle-webgl';
  const pixelRatio=Math.min(1.5,window.devicePixelRatio||1);
  canvas.width=Math.round(W*pixelRatio);canvas.height=Math.round(H*pixelRatio);root.prepend(canvas);
  let gl,program;
  try{
    gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,stencil:true,premultipliedAlpha:true});
    if(!gl)throw Error('WebGL not supported');
    program=gl.createProgram();
    gl.attachShader(program,shader(gl,gl.VERTEX_SHADER,VERT));
    gl.attachShader(program,shader(gl,gl.FRAGMENT_SHADER,FRAG));
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  }catch(error){
    console.warn('[DCD] Cloth WebGL unavailable; using tracked canvas cloth:',error);
    canvas.remove();
    root.classList.add('ar-tulle-fallback');
    const backup=canvasCloth(root),layers=[];
    let frameId=0,live=true;
    let lastFallback=0;
    function tick(now){if(!live)return;if(now-lastFallback>=41){lastFallback=now;backup.draw(layers,now);}frameId=requestAnimationFrame(tick);}
    frameId=requestAnimationFrame(tick);
    return {
      setConnections(){return true},
      update:backup.update,
      add(variant,index){const layer={variant,index,start:performance.now(),removing:false,exit:0};layers.push(layer);return layer;},
      remove(layer){if(layer){layer.removing=true;layer.exit=performance.now();}},
      clear(){layers.length=0;},
      destroy(){live=false;cancelAnimationFrame(frameId);backup.destroy();}
    };
  }
  // Suppress the old flat CSS oval when the tracked 3D cloth is available.
  root.classList.add('ar-tulle-gpu');
  const vb=gl.createBuffer(),ib=gl.createBuffer();
  const stride=11,positionAttr=gl.getAttribLocation(program,'position');
  const uvAttr=gl.getAttribLocation(program,'uv'),lightAttr=gl.getAttribLocation(program,'lighting');
  const fringeAttr=gl.getAttribLocation(program,'fringe');
  const travelAttr=gl.getAttribLocation(program,'travel');
  const normalAttr=gl.getAttribLocation(program,'surfaceNormal');
  const projectionUniform=gl.getUniformLocation(program,'projectionCenter');
  const opacityUniform=gl.getUniformLocation(program,'opacity'),texUniform=gl.getUniformLocation(program,'fabric');
  const stitchUniform=gl.getUniformLocation(program,'embroideryMask');
  const passUniform=gl.getUniformLocation(program,'embroideryPass');
  let outline=[],mesh=null,vertices=null,indexCount=0,faceCenter=null;
  let facePixels=null,faceDepth=null,faceBounds=null,frameLast=0;
  let triangleBins=null;
  const BIN_W=20,BIN_H=32;
  function faceSurfaceAt(x,y){
    if(!triangleBins||!facePixels)return null;
    const gx=clamp(Math.floor(x/W*BIN_W),0,BIN_W-1);
    const gy=clamp(Math.floor(y/H*BIN_H),0,BIN_H-1);
    for(const t of triangleBins[gy*BIN_W+gx]){
      const a=faceData.triangles[t*3],b=faceData.triangles[t*3+1],c=faceData.triangles[t*3+2];
      const ax=facePixels[a*2],ay=facePixels[a*2+1];
      const bx=facePixels[b*2],by=facePixels[b*2+1];
      const cx=facePixels[c*2],cy=facePixels[c*2+1];
      const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
      if(Math.abs(det)<1e-7)continue;
      const u=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/det;
      const v=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/det;
      const w=1-u-v;
      if(u>=-1e-5&&v>=-1e-5&&w>=-1e-5)
        return u*faceDepth[a]+v*faceDepth[b]+w*faceDepth[c];
    }
    return null;
  }
  const faceData=window.DCD_FACE_CANONICAL;
  // Render the real MediaPipe face triangles invisibly to the depth buffer.
  // It is not another visible mask; it only hides portions of cloth that
  // have curled behind the user's forehead, cheeks, or jaw.
  let occProgram=null,occBuffer=null,occIndex=null,occIndices=0;
  let occPosition=-1;
  let live=true,frameId=0,lastRendered=0,renderErrorReported=false;
  let activeRenderer=null;
  let setupStatus='pending',lastDiagnostic='',lastDiagnosticAt=0,lastFaceSeenAt=0;
  function reportState(state,now=performance.now()){
    root.dataset.tulleState=state;
    if(state!==lastDiagnostic&&now-lastDiagnosticAt>500){
      console.info('[DCD AR] Organza state:',state,{
        faceTracked:!!faceCenter,
        geometry:setupStatus,
        meshIndices:indexCount,
        fabricReady:!!textures.first,
        layers:layers.length
      });
      lastDiagnostic=state;lastDiagnosticAt=now;
    }
  }
  const textures={},layers=[];
  const canvasBackup=canvasCloth(root);
  // Cloth uses only the observed facial mesh and its canonical material UVs.
  const oval=FACE_RIM;
  const GRID_COLS=32,GRID_ROWS=32;
  const faceVertexCount=(GRID_COLS+1)*(GRID_ROWS+1);
  // Face and tulle share the same 428x926 screen projection and relative
  // MediaPipe depth. An occluder cannot work if they use different spaces.
  function initOccluder(){
    if(!faceData?.triangles?.length)return false;
    const vertexShader=String.raw`attribute vec3 position;
      void main(){gl_Position=vec4(position,1.0);}`;
    const fragmentShader=String.raw`precision mediump float;
      void main(){gl_FragColor=vec4(0.0);}`;
    occProgram=gl.createProgram();
    gl.attachShader(occProgram,shader(gl,gl.VERTEX_SHADER,vertexShader));
    gl.attachShader(occProgram,shader(gl,gl.FRAGMENT_SHADER,fragmentShader));
    gl.linkProgram(occProgram);
    if(!gl.getProgramParameter(occProgram,gl.LINK_STATUS))
      throw new Error('Face depth shader: '+gl.getProgramInfoLog(occProgram));
    occPosition=gl.getAttribLocation(occProgram,'position');
    occBuffer=gl.createBuffer();occIndex=gl.createBuffer();
    occIndices=faceData.triangles.length;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,occIndex);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(faceData.triangles),gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER,occBuffer);
    gl.bufferData(gl.ARRAY_BUFFER,468*3*4,gl.DYNAMIC_DRAW);
    return true;
  }
  function setConnections(){
    if(!faceData?.triangles?.length)throw Error('Face geometry unavailable');
    // A separate fabric mesh, independent of the tracked skin triangles.
    const indices=[];
    for(let r=0;r<GRID_ROWS;r++)for(let c=0;c<GRID_COLS;c++){
      const a=r*(GRID_COLS+1)+c,b=a+1,d=a+GRID_COLS+1,e=d+1;
      indices.push(a,d,b,b,d,e);
    }
    indexCount=indices.length;
    mesh=new Float32Array(faceVertexCount*stride);
    vertices=new Float32Array(mesh.length);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER,vb);
    gl.bufferData(gl.ARRAY_BUFFER,vertices.byteLength,gl.DYNAMIC_DRAW);
    setupStatus='ready';root.dataset.tulleSetup='ready';
    return true;
  }
  function makeTexture(source){
    const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
    gl.generateMipmap(gl.TEXTURE_2D);
    const aniso=gl.getExtension('EXT_texture_filter_anisotropic');
    if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,
      Math.min(8,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
    return tex;
  }
  // Canonical geometry is a bundled static asset. Initialize it now, not
  // behind the asynchronous FaceLandmarker SDK / model loading sequence.
  // Previously a model-loader interruption left indexCount=0 permanently.
  try{
    if(!setConnections())throw new Error('Textile grid missing or invalid');
    if(!initOccluder())throw new Error('Official face triangles unavailable');
  }catch(error){
    setupStatus='error';
    root.dataset.tulleSetup='error';
    console.error('[DCD AR] Organza mesh initialization:',error);
  }
  (async()=>{
    try{
      // A failed font request must not prevent the actual cloth from loading.
      // Keep native fabric preparation independent of optional font loading.
      const height=getHeight();
      if(!live)return;
      await Promise.race([
        document.fonts?.load('700 18px "Turret Road"').catch(()=>{})||Promise.resolve(),
        new Promise(resolve=>setTimeout(resolve,800))
      ]);
      if(!live)return;
      const fiberTextures=Array.from({length:5},(_,i)=>makeTexture(paintedFabric(height,i)));
      for(const variant of ['first','replacement']){
        textures[variant]=WORDS[variant].map((phrase,i)=>({
          fabric:fiberTextures[i],
          thread:makeTexture(embroideredLetters(variant,i))
        }));
      }
      root.dataset.tulleTexture='ready';
      root.dataset.satinSource='bundled-original-crop';
      fullSatinAtlas().then(atlas=>{
        if(!live||gl.isContextLost())return;
        gl.activeTexture(gl.TEXTURE0);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
        for(const tex of fiberTextures){
          gl.bindTexture(gl.TEXTURE_2D,tex);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
          gl.generateMipmap(gl.TEXTURE_2D);
        }
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
        root.dataset.satinSource='polyhaven-original-1k';
      }).catch(()=>{if(live)root.dataset.satinSource='bundled-original-crop';});
    }catch(error){root.dataset.tulleTexture='error';console.error('[DCD] Cloth texture preparation:',error);}
  })();
  function update(points,width,height){
    if(!mesh||!points?.length||points.length<468||!width||!height){
      if(performance.now()-lastFaceSeenAt>1600)faceCenter=null;
      canvasBackup.update(null,width,height);return;
    }
    lastFaceSeenAt=performance.now();canvasBackup.update(points,width,height);
    const factor=Math.max(W/width,H/height),dw=width*factor,dh=height*factor;
    const ox=(W-dw)/2,oy=(H-dh)/2;
    const p=i=>({x:ox+(1-points[i].x)*dw,y:oy+points[i].y*dh});
    const forehead=p(10),chin=p(152),left=p(234),right=p(454),eyeA=p(33),eyeB=p(263);
    // MediaPipe landmark Z is relative to face width (negative toward the
    // camera). Compute a bounded nose/cheek relief from measured depth;
    // this remains a relative depth field, NOT a metric camera calibration.
    const rawNose=points[1].z,rawCheek=(points[205].z+points[425].z)*.5;
    const noseRelief=clamp((rawCheek-rawNose)*1.8,.015,.18);
    const fw=Math.max(65,Math.hypot(right.x-left.x,right.y-left.y));
    const fh=Math.max(90,Math.hypot(forehead.x-chin.x,forehead.y-chin.y));
    const angle=uprightFaceAngle(eyeA,eyeB),co=Math.cos(angle),si=Math.sin(angle);
    const cx=(left.x+right.x)/2,cy=(forehead.y+chin.y)/2+fh*.035;
    // Track the rigid head using the face, but NEVER sculpt cloth from skin.
    // Estimated skull volume includes the crown above landmark 10.
    const measured=root.parentElement?.__dcdHairCrown||root.closest('.ar-immersive')?.__dcdHairCrown;
    // Crown from the portrait alpha is already in MIRRORED, CROPPED design
    // coordinates. Never apply the video crop twice.
    const crown=measured&&performance.now()-measured.at<2300
      ?measured.y*H:null;
    const centerY=forehead.y+fh*.48;
    const yaw=clamp(((points[1].x-(points[234].x+points[454].x)*.5)/
      Math.max(.08,Math.abs(points[454].x-points[234].x)))*1.1,-.52,.52);
    const pitch=clamp((points[1].z-(points[10].z+points[152].z)*.5)*2,-.32,.32);
    const cw=fw*2.17,ch=fh*1.76;
    // Stabilize tracking without independently spinning the fitted veil.
    const prev=faceCenter,alpha=.90;
    const fx=prev?mix(prev.x,cx,alpha):cx;
    const fy=prev?mix(prev.y,centerY,alpha):centerY;
    const fwidth=prev?mix(prev.fw,fw,.88):fw;
    const fheight=prev?mix(prev.fh,fh,.88):fh;
    const roll=prev?mix(prev.roll||0,clamp(angle,-.14,.14),.67):clamp(angle,-.085,.085);
    faceCenter={x:fx,y:fy,cw:fwidth*2.17,ch:fheight*1.76,
      // When expensive hair segmentation is late, move the LAST measured
      // crown with the newest face landmarks instead of freezing it at the
      // old screen position. This is essential for motion responsiveness.
      hairCrownY:Number.isFinite(crown)
        ?(prev?.hairCrownY!=null?mix(prev.hairCrownY+(fy-prev.y),crown,.72):crown)
        :(prev?.hairCrownY!=null?prev.hairCrownY+(fy-prev.y):null),
      hairOutline:measured&&performance.now()-measured.at<2300?measured.outline||null:null,
      crownCurve:(()=>{
        const fresh=!!measured&&performance.now()-measured.at<1500;
        const raw=fresh?measured.curve||null:null;
        // Do not follow a frozen cutout outline when the camera moves.
        const prior=prev?.crownCurve||null;
        const shifted=prior?.map(point=>({
          x:point.x+(fx-prev.x)/W,
          y:point.y+(fy-prev.y)/H
        }))||null;
        if(!raw?.length)return shifted;
        if(!shifted?.length)return raw;
        return raw.map(point=>{
          let nearest=shifted[0],distance=Infinity;
          for(const p of shifted){const d=Math.abs(p.x-point.x);if(d<distance){distance=d;nearest=p;}}
          const limitedY=clamp(point.y,nearest.y-.065,nearest.y+.065);
          return {x:mix(nearest.x,point.x,.7),y:mix(nearest.y,limitedY,.68)};
        });
      })(),
      co:Math.cos(roll),si:Math.sin(roll),roll,fw:fwidth,fh:fheight,
      yaw:0,pitch:0,
      radiusX:fwidth*.59,radiusY:fheight*.52,radiusZ:fwidth*.59};
    // Build the real tracked face surface in the same mirrored screen space.
    facePixels=new Float32Array(468*2);
    faceDepth=new Float32Array(468);
    const depthVerts=new Float32Array(468*3);
    for(let i=0;i<468;i++){
      const pt=points[i],xx=ox+(1-pt.x)*dw,yy=oy+pt.y*dh;
      const zz=clamp(.12+(pt.z-rawCheek)*1.8,-.7,.7);
      facePixels[i*2]=xx;facePixels[i*2+1]=yy;faceDepth[i]=zz;
      depthVerts[i*3]=xx/W*2-1;
      depthVerts[i*3+1]=1-yy/H*2;
      depthVerts[i*3+2]=zz;
    }
    if(occBuffer){
      gl.bindBuffer(gl.ARRAY_BUFFER,occBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER,0,depthVerts);
    }
    // Geometry is generated by a 3D fabric solver in drapedCloth().
    // No 468-point face surface is ever copied into a cloth vertex.
  }

  // Verlet cloth sheet: gravity, structural/shear links and a moving
  // ellipsoid collider. A single crown contact prevents the fabric sliding
  // off while the rest of the material falls and folds freely.
  function makeDrape(layer){
    const profile=clothProfile(layer);
    const N=GRID_COLS+1,side=3.34,step=side/GRID_COLS;
    const sx=side*profile.width,sz=side*profile.length;
    const nodes=[],links=[];
    for(let r=0;r<=GRID_ROWS;r++)for(let c=0;c<=GRID_COLS;c++){
      const u=c/GRID_COLS-.5,v=r/GRID_ROWS-.5;
      const x=u*sx+profile.shift+v*profile.skew;
      const z=v*sz+profile.depth;
      const y=-.98+.055*Math.sin(c*.65+r*.43+profile.phase)+.026*Math.cos(r*.53-c*.24+profile.phase*1.7);
      nodes.push({x,y,z,ox:x,oy:y,oz:z,baseX:x,baseZ:z,pin: Math.abs(r-GRID_ROWS/2)<=2&&Math.abs(c-GRID_COLS/2)<=GRID_COLS*.25});
    }
    const add=(a,b,rest,stiffness)=>{
      const p=nodes[a],q=nodes[b];
      links.push({a,b,rest:Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z),stiffness});
    };
    for(let r=0;r<=GRID_ROWS;r++)for(let c=0;c<=GRID_COLS;c++){
      const a=r*N+c;
      if(c<GRID_COLS)add(a,a+1,step,.82);
      if(r<GRID_ROWS)add(a,a+N,step,.82);
      if(c<GRID_COLS&&r<GRID_ROWS){
        add(a,a+N+1,step*Math.SQRT2,.63);
        add(a+1,a+N,step*Math.SQRT2,.63);
      }
      if(c+2<=GRID_COLS)add(a,a+2,step*2,.25);
      if(r+2<=GRID_ROWS)add(a,a+N*2,step*2,.25);
    }
    const sim={nodes,links,last:0,settled:0,profile};
    layer.drape=sim;
    return sim;
  }
  function drapedCloth(layer,now){
    const sim=layer.drape||makeDrape(layer);
    // Solve once per layer/frame, not once for both fabric and embroidery.
    const elapsed=sim.last?clamp((now-sim.last)/1000,0,.045):1/60;
    sim.last=now;
    const frameStep=Math.min(2.1,elapsed*60);
    const radiusY=faceCenter.radiusY/faceCenter.fw;
    const radiusX=faceCenter.radiusX/faceCenter.fw;
    const radiusZ=faceCenter.radiusZ/faceCenter.fw;
    const anchorY=-radiusY-.025,headY=0;
    const rawHairLine=faceCenter.crownCurve?.length>=8
      ?[...faceCenter.crownCurve].sort((a,b)=>a.x-b.x):null;
    // Suppress single-column matte spikes, not whole sections of the scalp.
    const hairLine=rawHairLine?.map((p,i,a)=>{
      if(!i||i===a.length-1)return p;
      const before=a[i-1],after=a[i+1];
      const t=clamp((p.x-before.x)/Math.max(1e-6,after.x-before.x),0,1);
      const expected=mix(before.y,after.y,t);
      const maxCorrection=faceCenter.fw*.025/H;
      return {x:p.x,y:p.y+clamp((expected-p.y)*.35,-maxCorrection,maxCorrection)};
    })||null;
    function foreheadFallbackY(head,localX){
      const foreheadY=head.y-head.fh*.48;
      const lateral=Math.min(1,Math.abs(localX)/Math.max(.6,head.radiusX/head.fw));
      return foreheadY-head.fh*(.43-.13*lateral*lateral);
    }
    function measuredCrownY(x){
      if(!hairLine)return null;
      const pos=x/W,first=hairLine[0],last=hairLine[hairLine.length-1];
      // Extend the measured crown tangentially into the hanging side.
      // Constant-height extrapolation creates a flat overhanging pin shelf.
      if(pos<=first.x||pos>=last.x){
        const left=pos<=first.x,edge=left?first:last;
        const neighbor=left?hairLine[1]:hairLine[hairLine.length-2];
        const gap=Math.abs(pos-edge.x)*W;
        const dx=Math.max(.001,Math.abs(edge.x-neighbor.x)*W);
        const outwardSlope=clamp((edge.y-neighbor.y)*H/dx,0,1.25);
        const reach=Math.max(1,faceCenter.fw*.24);
        const t=clamp(gap/reach,0,1);
        return edge.y*H+Math.min(faceCenter.fw*.22,
          gap*outwardSlope*.55+reach*.36*t*t);
      }
      // Shape-preserving cubic interpolation: no overshoot at the sample
      // knots, and continuous first derivative along the crown.
      const secant=(i,j)=>(hairLine[j].y-hairLine[i].y)/Math.max(1e-6,hairLine[j].x-hairLine[i].x);
      const tangent=i=>{
        if(i===0)return secant(0,1);
        if(i===hairLine.length-1)return secant(i-1,i);
        const a=secant(i-1,i),b=secant(i,i+1);
        return a*b>0?2*a*b/(a+b):0;
      };
      for(let i=1;i<hairLine.length;i++){
        const a=hairLine[i-1],b=hairLine[i];
        if(pos<=b.x){
          const dx=Math.max(1e-6,b.x-a.x);
          const t=clamp((pos-a.x)/dx,0,1),t2=t*t,t3=t2*t;
          const y=(2*t3-3*t2+1)*a.y+(t3-2*t2+t)*dx*tangent(i-1)
            +(-2*t3+3*t2)*b.y+(t3-t2)*dx*tangent(i);
          return clamp(y,Math.min(a.y,b.y),Math.max(a.y,b.y))*H;
        }
      }
      return last.y*H;
    }
    const contactAge=clamp((now-layer.start-450)/1650,0,1);
    // Freeze only the accumulating gravity/constraint solver after the
    // approved three-dimensional form settles. The render projection adds
    // bounded non-accumulating air movement; crown orientation stays fixed.
    // Do not freeze the sheet after 3.1s: gravity continues to settle the
    // side panels naturally, with damping limiting excessive motion.
    if(contactAge>0&&!layer.removing&&(!sim.lastSolve||now-sim.lastSolve>=(now-layer.start>3200?90:35))){
      const settled=now-layer.start>3200;
      const solverStep=Math.min(2.1,sim.lastSolve?(now-sim.lastSolve)/1000*60:frameStep);
      sim.lastSolve=now;
      const slices=settled?1:Math.max(1,Math.ceil(solverStep));
      const stepRatio=settled?1:solverStep/slices;
      for(let sub=0;sub<slices;sub++){
        for(const p of sim.nodes){
          if(p.pin){
             // Preserve the spread of the crown patch instead of collapsing
             // all nine anchored vertices into one point.
             const px=p.baseX,pz=p.baseZ;
             const xy=px/radiusX,zz=pz/radiusZ;
             const physicalY=-radiusY*Math.sqrt(Math.max(.08,1-xy*xy-zz*zz))-.025;
             const screenX=faceCenter.x+faceCenter.fw*px;
             const measuredY=measuredCrownY(screenX);
             // Without segmentation, landmark 10 is a forehead point,
             // not the scalp crown. Follow a skull dome above it instead.
             const fallbackY=foreheadFallbackY(faceCenter,px);
             const crownY=Number.isFinite(measuredY)?measuredY:fallbackY;
             const py=clamp((crownY-2-scalpClearance(faceCenter.fw)-faceCenter.y)/faceCenter.fw,-2.65,-.35);
             p.x=p.ox=px;p.z=p.oz=pz;p.y=p.oy=py;continue;
           }
          const vx=(p.x-p.ox)*.94,vy=(p.y-p.oy)*.94,vz=(p.z-p.oz)*.94;
          p.ox=p.x;p.oy=p.y;p.oz=p.z;
          p.x+=vx;p.y+=vy+.012*stepRatio*stepRatio;p.z+=vz;
        }
        for(let iteration=0;iteration<(settled?2:3);iteration++){
          for(const e of sim.links){
            const a=sim.nodes[e.a],b=sim.nodes[e.b];
            const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
            const len=Math.hypot(dx,dy,dz)||1;
            const correction=((len-e.rest)/len)*e.stiffness*.5;
            const x=dx*correction,y=dy*correction,z=dz*correction;
            if(!a.pin){a.x+=x;a.y+=y;a.z+=z;}
            if(!b.pin){b.x-=x;b.y-=y;b.z-=z;}
          }
          for(const p of sim.nodes){
            if(p.pin)continue;
            // Real collision against a tracked skull-sized ellipsoid rather
            // than a z-height map of the eyes, mouth, or cheeks.
            const nx=p.x/radiusX,ny=(p.y-headY)/radiusY,nz=p.z/radiusZ;
            const d=Math.hypot(nx,ny,nz);
            if(d<1.035){
              const k=1.035/Math.max(.0001,d);
              p.x*=k;p.y=headY+(p.y-headY)*k;p.z*=k;
            }
          }
        }
      }
    }
    const {nodes,profile}=sim;
    const head=faceCenter,scale=head.fw,cosYaw=Math.cos(head.yaw),sinYaw=Math.sin(head.yaw);
    // Build the ordered hair rows once per sheet, not once per vertex.
    const orderedHair=head.hairOutline?.length>=2?[...head.hairOutline].sort((a,b)=>a.y-b.y):null;
    // On arrival the flat cloth is in front of/above the head, then the
    // settled fabric attaches to the tracked head frame.
    for(let id=0;id<nodes.length;id++){
      const p=nodes[id],r=Math.floor(id/(GRID_COLS+1)),c=id%(GRID_COLS+1);
      const u=c/GRID_COLS,v=r/GRID_ROWS,at=id*stride;
      const x=p.x*cosYaw+p.z*sinYaw;
      const z=p.z*cosYaw-p.x*sinYaw;
      // Wind is a bounded displacement of the ORIGINAL rested 3D cloth.
      // It cannot accumulate or rotate the sheet. The crown stays anchored;
      // hanging panels and folds breathe slowly so embroidery is glimpsed,
      // not nailed in one central cluster.
      const t=now*.001;
      const crownDistance=Math.hypot((u-.5)*2,(v-.5)*2);
      const looseness=ease(clamp((crownDistance-.12)/.68,0,1));
      const front=clamp((.54-v)/.54,0,1);
      const edge=clamp((Math.abs(u-.5)-.11)/.39,0,1);
      const wave=Math.sin(t*profile.speed+u*7.2+v*4.4+profile.phase);
      const fold=Math.sin(t*.92-u*(5.1+profile.fold)+v*8.4+profile.phase*1.3);
      const windX=looseness*(.046*wave+.034*fold)*(0.32+.68*edge);
      const windY=looseness*(.023*wave-.016*fold)*(.4+.6*front);
      const windZ=looseness*(.045*wave+.025*fold)*(0.4+.6*front);
      const screenX=head.x+scale*((x+windX)*head.co-(p.y+windY)*head.si);
      // Front panel drapes below the chin instead of stopping at face height.
      const frontHem=Math.pow(Math.max(0,(.5-r/GRID_ROWS)*2),1.6);
      // Once the sheet rests on the hair crown, unpinned side panels hang
      // toward the shoulders. The solver supplies folds and continued motion.
      const sideFall=ease(clamp((Math.abs(u-.5)-.15)/.35,0,1));
      const screenY=head.y+scale*((x+windX)*head.si+
        (p.y+windY)*head.co-(z+windZ)*head.pitch*.32)
        +head.fh*(.32+profile.front)*frontHem+head.fh*(.76+profile.side)*sideFall
        +head.fh*profile.asym*(u-.5)*2*ease(clamp((p.y+.15)/1.05,0,1));
      const prevL=c>0?nodes[id-1]:p,nextR=c<GRID_COLS?nodes[id+1]:p;
      const prevT=r>0?nodes[id-(GRID_COLS+1)]:p,nextB=r<GRID_ROWS?nodes[id+(GRID_COLS+1)]:p;
      const dx=nextR.x-prevL.x,dz=nextR.z-prevL.z;
      const dy=nextB.y-prevT.y,dySide=nextR.y-prevL.y;
      const nX=clamp(-dySide/(Math.abs(dx)+.3),-.7,.7);
      const nY=clamp(-dy/(Math.abs(nextB.z-prevT.z)+.3),-.7,.7);
      // Restrict only lateral overshoot near the temple, never rescale
      // the entire dome or clamp its vertical position to the crown curve.
      // The lower sheet is free to hang; interior vertices stay unchanged.
      const crownY=Number.isFinite(head.hairCrownY)?head.hairCrownY:head.y-head.fh*.88;
      const foreheadY=head.y-head.fh*.48;
      const templeStart=crownY+(foreheadY-crownY)*.45;
      const templeEnd=head.y+head.fh*.12;
      const influence=ease(clamp((screenY-templeStart)/Math.max(1,(foreheadY-templeStart)),0,1))
        *(1-ease(clamp((screenY-foreheadY)/Math.max(1,templeEnd-foreheadY),0,1)));
      let leftBound=head.x-head.fw*.68,rightBound=head.x+head.fw*.68;
      if(orderedHair){
        const sample=clamp(screenY,templeStart,foreheadY)/H;
        const ordered=orderedHair;
        let lo=ordered[0],hi=ordered[ordered.length-1];
        for(let k=1;k<ordered.length;k++){
          if(sample<=ordered[k].y){lo=ordered[k-1];hi=ordered[k];break;}
        }
        const ratio=clamp((sample-lo.y)/Math.max(.00001,hi.y-lo.y),0,1);
        const l=mix(lo.left,hi.left,ratio)*W,rr=mix(lo.right,hi.right,ratio)*W;
        // Ignore implausibly narrow crown samples; preserve full forehead.
        if(rr-l>head.fw*.75&&rr-l<head.fw*1.55){
          leftBound=l;rightBound=rr;
        }
      }
      const margin=Math.max(3,head.fw*.025)+scalpClearance(head.fw);
      // Round the spatial transition at the hair-side limit instead of
      // bending adjacent grid columns against a hard clamp plane.
      const knee=Math.max(2,head.fw*.035);
      const lo=leftBound-margin,hi=rightBound+margin;
      const lower=Math.max(screenX,lo)+Math.pow(Math.max(0,knee-Math.abs(screenX-lo)),2)/(4*knee);
      const limit=Math.min(lower,hi)-Math.pow(Math.max(0,knee-Math.abs(lower-hi)),2)/(4*knee);
      // Smooth correction of exterior vertices only; no global X shrink.
      const clearance=scalpClearance(head.fw);
      const upper=1-ease(clamp((screenY-foreheadY)/Math.max(1,head.fh*.45),0,1));
      const radial=clamp((screenX-head.x)/Math.max(1,head.fw*.50),-1,1);
      const fittedX=mix(screenX+radial*clearance*upper,limit,influence*.96);
      mesh[at]=fittedX;mesh[at+1]=screenY;
      mesh[at+2]=clamp(-.24+(z+windZ)*.18,-.76,.62);
      mesh[at+3]=u;mesh[at+4]=v;
      mesh[at+5]=clamp(.89+.16*Math.abs(nX)+.09*Math.cos(u*35+p.y*3),.68,1.18);
      mesh[at+6]=Math.min(u,1-u,v,1-v);mesh[at+7]=0;
      mesh[at+8]=nX;mesh[at+9]=nY;
      mesh[at+10]=Math.sqrt(Math.max(.08,1-nX*nX-nY*nY));
    }
    // Local spike cleanup only at the upper lateral head contour. Keep
    // the central crown, chin hem and independent fabric folds untouched.
    const N=GRID_COLS+1,count=nodes.length;
    const xy=sim.upperSpikeXY||(sim.upperSpikeXY=new Float32Array(count*2));
    for(let i=0;i<count;i++){xy[i*2]=mesh[i*stride];xy[i*2+1]=mesh[i*stride+1];}
    const top=Number.isFinite(head.hairCrownY)?head.hairCrownY:head.y-head.fh*.88;
    const bottom=head.y-head.fh*.36;
    const threshold=Math.max(1.6,head.fw*.009),maxMove=head.fw*.042;
    for(let i=0;i<count;i++){
      const x=xy[i*2],y=xy[i*2+1],side=Math.sign(x-head.x);
      if(y<top-head.fh*.20||y>bottom||Math.abs(x-head.x)<head.fw*.44)continue;
      const r=Math.floor(i/N),c=i%N;
      const pairs=[];
      if(c>0&&c<GRID_COLS)pairs.push([i-1,i+1]);
      if(r>0&&r<GRID_ROWS)pairs.push([i-N,i+N]);
      let correctionX=0,correctionY=0;
      for(const [a,b] of pairs){
        const ax=xy[a*2],bx=xy[b*2],ay=xy[a*2+1],by=xy[b*2+1];
        // Correct isolated exterior extrema only. A normal diagonal
        // edge or a smooth folded sheet has no opposing-neighbor spike.
        if((x-ax)*side>threshold&&(x-bx)*side>threshold)
          correctionX=Math.max(correctionX,Math.min(maxMove,((x-(ax+bx)*.5)*side-threshold)*.65));
        if(ay-y>threshold&&by-y>threshold){
          const proposed=Math.min(maxMove,((ay+by)*.5-y-threshold)*.55);
          const scalp=measuredCrownY(x);
          const safe=Number.isFinite(scalp)?Math.max(0,scalp-scalpClearance(head.fw)-y):proposed;
          correctionY=Math.max(correctionY,Math.min(proposed,safe));
        }
      }
      mesh[i*stride]=x-side*correctionX;
      mesh[i*stride+1]=y+correctionY;
    }
    // Recompute lighting normals from the final deformed surface, including
    // crown correction, yaw, pitch and wind. Screen XY in pixels; convert
    // the stored depth back into approximate head-relative pixel units.
    const zScale=scale/.18;
    for(let id=0;id<nodes.length;id++){
      const row=Math.floor(id/N),col=id%N;
      const l=(col? id-1:id)*stride,r=(col<GRID_COLS?id+1:id)*stride;
      const t=(row?id-N:id)*stride,b=(row<GRID_ROWS?id+N:id)*stride;
      const ux=mesh[r]-mesh[l],uy=mesh[l+1]-mesh[r+1],uz=(mesh[l+2]-mesh[r+2])*zScale;
      const vx=mesh[b]-mesh[t],vy=mesh[t+1]-mesh[b+1],vz=(mesh[t+2]-mesh[b+2])*zScale;
      let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
      const len=Math.hypot(nx,ny,nz);
      if(len<.00001)continue;
      const sign=nz<0?-1:1,at=id*stride;
      mesh[at+8]=nx*sign/len;mesh[at+9]=ny*sign/len;mesh[at+10]=nz*sign/len;
    }
  }
  function arrival(t){
    // One short, decisive approach with a softly decelerating landing.
    // The slow 65%-of-flight drift in the prior version is removed.
    t=clamp(t,0,1);
    return t*t*t;
  }
  function render(now){
    if(!live)return;
    // AR5-1 and the ending hide the cloth entirely. Avoid GPU/physics work.
    const frame=root.closest('.ar-immersive')?.dataset.arFrame;
    if(['AR5-1','AR9','AR10'].includes(frame))return;
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.depthMask(true);gl.clearDepth(1);gl.clearColor(0,0,0,0);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    for(let i=layers.length-1;i>=0;i--){
      if(layers[i].removing&&now-layers[i].exit>1200)layers.splice(i,1);
    }
    const ready=Boolean(faceCenter&&setupStatus==='ready'&&indexCount&&textures.first&&layers.length);
    if(!ready||gl.isContextLost()){
      reportState(gl.isContextLost()?'context-lost':(!faceCenter?'no-face':(!textures.first?'no-texture':'not-ready')),now);
      root.classList.remove('ar-tulle-ready');
      if(activeRenderer!=='fallback'){canvas.style.visibility='hidden';activeRenderer='fallback';}
      canvasBackup.draw(layers,now);
      return;
    }
    try{
      for(let i=0;i<8&&gl.getError()!==gl.NO_ERROR;i++){}
      gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
      gl.disable(gl.CULL_FACE);
      // Do not depth-clip the loose cloth with the tracked face:
      // that prepass produced the forehead cut and glued-on mask shape.
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER,vb);
      gl.enableVertexAttribArray(positionAttr);
      gl.vertexAttribPointer(positionAttr,3,gl.FLOAT,false,stride*4,0);
      gl.enableVertexAttribArray(uvAttr);
      gl.vertexAttribPointer(uvAttr,2,gl.FLOAT,false,stride*4,3*4);
      gl.enableVertexAttribArray(lightAttr);
      gl.vertexAttribPointer(lightAttr,1,gl.FLOAT,false,stride*4,5*4);
      gl.enableVertexAttribArray(fringeAttr);
      gl.vertexAttribPointer(fringeAttr,1,gl.FLOAT,false,stride*4,6*4);
      gl.enableVertexAttribArray(travelAttr);
      gl.vertexAttribPointer(travelAttr,1,gl.FLOAT,false,stride*4,7*4);
      gl.enableVertexAttribArray(normalAttr);
      gl.vertexAttribPointer(normalAttr,3,gl.FLOAT,false,stride*4,8*4);
      gl.uniform2f(projectionUniform,faceCenter.x/W*2-1,1-faceCenter.y/H*2);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);
      gl.uniform1i(texUniform,0);gl.uniform1i(stitchUniform,1);

      // Composite each physical sheet with its own embroidery. A new sheet
      // veils both the face and the older embroidery beneath it.
      for(const layer of layers){
        for(let pass=0;pass<1;pass++){
          gl.uniform1f(passUniform,pass);
          const tex=textures[layer.variant]?.[layer.index];
          if(!tex)continue;
          const seconds=(now-layer.start)/1000;
          const progress=clamp(seconds/1.65,0,1);
          const approach=layer.removing?1:arrival(progress);
          const fly=1-approach;
          const leave=layer.removing?clamp((now-layer.exit)/1150,0,1):0;
          const opacity=layer.removing?1-ease(clamp((leave-.32)/.68,0,1)):clamp(seconds/.10,0,1);
          if(opacity<=0)continue;
          const shiftX=clothProfile(layer).approach*fly;
          const shiftY=-55*fly;
          const center=faceCenter;
          const clothWidth=center.cw,clothHeight=center.ch;
          // Capture the last rendered geometry and move one complete sheet.
          // Its back and front panels cannot depart at different times.
          if(layer.removing&&layer.peelSnapshot){
            vertices.set(layer.peelSnapshot);
            const travel=1-Math.pow(1-leave,2);
            const dx=travel*(layer.peelWidth*.35+W*.75);
            const dy=-travel*(layer.peelHeight*.23+H*.20);
            for(let at=0;at<vertices.length;at+=stride){
              vertices[at]+=dx/W*2;
              vertices[at+1]-=dy/H*2;
            }
          }else{
          if(pass===0)drapedCloth(layer,now);
          for(let at=0;at<mesh.length;at+=stride){
            const u=mesh[at+3],v=mesh[at+4];
            const flatX=(u-.5)*clothWidth;
            const flatY=(.5-v)*clothHeight*.04;
            const startX=center.x+flatX*center.co-flatY*center.si;
            const startY=center.y-clothHeight*.44+flatX*center.si+flatY*center.co;
            const landing=ease(clamp((seconds-.28)/1.65,0,1));
            const x=startX+(mesh[at]-startX)*landing;
            const y=startY+(mesh[at+1]-startY)*landing;
            const flutter=(1-landing)*Math.sin(u*17+now*.008+layer.index)*5;
            const distance=clamp((1-u)*.48+v*.52,0,1);
            const released=0;
            const lift=ease(released),curl=Math.sin(lift*Math.PI*.82);
            const depart=0;
            vertices[at]=(x+flutter+shiftX*(1-landing)+
              lift*clothWidth*.35+depart*W*.75)/W*2-1;
            vertices[at+1]=1-(y+shiftY*(1-landing)-
              lift*clothHeight*.23-depart*H*.20)/H*2;
            vertices[at+2]=clamp(-.7*(1-landing)+mesh[at+2]*landing
              -layer.index*.002-lift*.24,-.8,.8);
            for(let j=3;j<stride;j++)vertices[at+j]=mesh[at+j];
            vertices[at+5]*=1-.20*curl;
            vertices[at+7]=-.52*(1-landing)-.14*curl;
          }
          // Blend consecutive projected vertex positions to eliminate stair-step
          // jumps from 7-8 Hz face landmark updates on a ~24 FPS cloth render.
          // Apply only to XY: preserve UV, opacity and cloth normals intact.
          if(!layer.smoothPositions)layer.smoothPositions=new Float32Array(vertices.length);
          const smooth=layer.smoothPositions;
          const elapsedFrame=layer.lastSmoothAt?Math.min(0.12,(now-layer.lastSmoothAt)/1000):1/24;
          const blend=layer.lastSmoothAt?1-Math.exp(-elapsedFrame/0.025):1;
          layer.lastSmoothAt=now;
          for(let vtx=0;vtx<vertices.length;vtx+=stride){
            const x=vertices[vtx],y=vertices[vtx+1];
            if(blend===1){smooth[vtx]=x;smooth[vtx+1]=y;}
            else{smooth[vtx]+=blend*(x-smooth[vtx]);smooth[vtx+1]+=blend*(y-smooth[vtx+1]);}
            vertices[vtx]=smooth[vtx];vertices[vtx+1]=smooth[vtx+1];
          }
          if(!layer.lastDisplayed)layer.lastDisplayed=new Float32Array(vertices.length);
          layer.lastDisplayed.set(vertices);
          layer.peelWidth=clothWidth;
          layer.peelHeight=clothHeight;
          if(layer.removing)layer.peelSnapshot=layer.lastDisplayed.slice();
          }
          gl.bindBuffer(gl.ARRAY_BUFFER,vb);
          gl.bufferSubData(gl.ARRAY_BUFFER,0,vertices);
          if(pass===0){
            // Use the physical sheet's own depth, not the face as an
            // occluder. Hide fabric on the far side of the head/itself.
            // Reset only depth for this layer so earlier translucent sheets
            // remain visible in the color buffer.
            gl.depthMask(true);
            gl.clear(gl.DEPTH_BUFFER_BIT);
            gl.disable(gl.BLEND);
            gl.colorMask(false,false,false,false);
            gl.drawElements(gl.TRIANGLES,indexCount,gl.UNSIGNED_SHORT,0);
            gl.depthMask(false);
            gl.colorMask(true,true,true,true);
            gl.enable(gl.BLEND);
          }
          gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex.fabric);
          gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex.thread);
          // Five stacked textile layers must stay translucent; embroidery
          // remains opaque enough to be read even across the older layers.
          gl.uniform1f(opacityUniform,opacity*(pass===0?.96:1));
          // Each departing sheet contributes at most one fragment per pixel.
          // Coincident triangles in folded cloth must never accumulate alpha.
          const singlePeel=layer.removing&&gl.getParameter(gl.STENCIL_BITS)>0;
          if(singlePeel){
            gl.enable(gl.STENCIL_TEST);gl.stencilMask(0xff);gl.clearStencil(0);gl.clear(gl.STENCIL_BUFFER_BIT);
            gl.stencilFunc(gl.EQUAL,0,0xff);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);
          }
          gl.drawElements(gl.TRIANGLES,indexCount,gl.UNSIGNED_SHORT,0);
          if(singlePeel)gl.disable(gl.STENCIL_TEST);
        }
      }
      const err=gl.getError();
      if(err!==gl.NO_ERROR)throw new Error('WebGL cloth/face draw error '+err);
      root.classList.add('ar-tulle-ready');
      if(activeRenderer!=='gpu'){
        canvasBackup.draw([],now);canvas.style.visibility='visible';activeRenderer='gpu';
      }
      reportState('rendering',now);
      renderErrorReported=false;
    }catch(error){
      gl.colorMask(true,true,true,true);gl.depthMask(true);gl.disable(gl.STENCIL_TEST);
      root.classList.remove('ar-tulle-ready');
      // Show only one renderer at any time, including during a failed GPU draw.
      canvas.style.visibility='hidden';activeRenderer='fallback';
      canvasBackup.draw(layers,now);
      reportState('draw-error',now);
      if(!renderErrorReported){
        console.error('[DCD AR] face/cloth pipeline:',error);
        renderErrorReported=true;
      }
    }
  }
  function loop(now){
    if(!live)return;
    // Thirty FPS is sufficient for a translucent face cloth and prevents
    // a second 60 FPS WebGL loop from competing with camera inference.
    if(now-lastRendered>=42){lastRendered=now;render(now);}
    frameId=requestAnimationFrame(loop);
  }
  frameId=requestAnimationFrame(loop);
  function add(variant,index){
    const layer={variant,index,start:performance.now(),removing:false,exit:0};
    layers.push(layer);return layer;
  }
  function remove(layer){
    if(layer&&!layer.removing){layer.peelSnapshot=layer.lastDisplayed?.slice()||null;layer.removing=true;layer.exit=performance.now();}
  }
  function clear(){layers.length=0;}
  function destroy(){
    live=false;cancelAnimationFrame(frameId);layers.length=0;
    const seen=new Set();
    for(const texArray of Object.values(textures))for(const pair of texArray){
      for(const t of [pair.fabric,pair.thread])if(!seen.has(t)){gl.deleteTexture(t);seen.add(t);}
    }
    canvasBackup.destroy();
    if(occBuffer)gl.deleteBuffer(occBuffer);
    if(occIndex)gl.deleteBuffer(occIndex);
    if(occProgram)gl.deleteProgram(occProgram);
    gl.deleteBuffer(vb);gl.deleteBuffer(ib);gl.deleteProgram(program);canvas.remove();
    root.classList.remove('ar-tulle-gpu','ar-tulle-ready');
  }
  return {setConnections,update,add,remove,clear,destroy};
}
window.DCD_TULLE={create,words:WORDS,layout:(variant,index)=>FIGMA_MASK_TEXT[variant]?.[index]||null};
})();