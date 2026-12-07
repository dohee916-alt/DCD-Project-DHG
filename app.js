(() => {
'use strict';
const A=window.DCD_ASSETS, M=window.DCD_MOTION, stage=document.querySelector('#stage');
const effects=['Weight Loss','Appetite Control','Changes in Body Shape','Confidence in Appearance','Improved Self-Image','Improved Blood Sugar Control','Reduced Weight-Related Health Risks','Better Metabolic Health'];
const sides=['Nausea','Digestive Discomfort','Other Adverse Effects','Being Accused of Cheating','Having My Effort Dismissed','Being Judged for Using Medication','Being Pressured to Explain My Choice','Fear of Weight Regain'];
// WEB04 (Figma 334:1022): top-left, top-right, bottom-left, bottom-right.
const packRect=[589,99,471,224];
const packSlots=[[638,134,172,62],[843,134,172,62],[638,229,172,61],[843,229,172,61]];
// Keep the doll canvas at its original 346:873 aspect ratio and centered on the Figma slot.
const activeDollRect={x:371.3,y:81,w:111.4,h:281};
// Only the colored bulb is a valid source, never the empty neck or ring.
const bottleLiquids={
 purple:{x:125,y:86,rx:39,ry:34,mouthX:177,mouthY:91.5,neckStart:145,neckHalf:19},
 orange:{x:129,y:174,rx:39,ry:34,mouthX:178,mouthY:173.5,neckStart:140,neckHalf:19}
};
const key='DCD_IMPLEMENTATION_1';
const signaturePath='M2.50021 39.3162C3.97397 25.5131 15.0272 6.78039 32.7124 3.08321C57.2822 -2.05324 36.3968 27.7477 15.0272 52.6265C3.31169 66.2659 29.4323 61.4999 52.6083 32.6614C71.0303 9.7382 81.3467 24.5272 52.6083 61.4999';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const fresh=()=>({page:'reel0',phase:'ready',initialPresetVersion:5,figures:Array.from({length:4},(_,i)=>({kind:i+1,value:[85,75,65,95][i],orange:0,purple:0,packed:false})),active:0,loaded:null,firstFill:false,firstInject:false,handGuideDismissed:false,packGuideDone:false,packGuideHandFinished:false,packGuideHandStartedAt:null,used:{orange:false,purple:false},expected:[],side:[],signed:false,arReturnPage:null,arPackOpened:false});
let s=fresh(),drag=null,gesture=new Map(),timers=[],scale=1,offset={x:0,y:0},videoEnded=false;
let syringeInjectionAngle=45,rotateGuideFinished=false,signatureInk=null;
let openingSoundEnabled=false;
let packingAssetsWarmed=false;
// Fetch compressed GIF bytes during the opening, rather than after pulling.
// A fresh blob URL then starts at frame zero without another network request.
let ruptureWarmPromise=null,ruptureBuffer=null,rupturePlayUrl=null;
let ruptureStillsPromise=null,ruptureStillsReady=false;
let ruptureStillImages=[];
function preloadRuptureStills(){
  if(ruptureStillsPromise)return ruptureStillsPromise;
  ruptureStillsPromise=Promise.all([A.blisterOneShotFirst,A.blisterOneShotLast].map(src=>{
    const image=new Image();image.decoding='sync';image.src=src;
    return (image.decode?image.decode():new Promise((resolve,reject)=>{
      if(image.complete&&image.naturalWidth)return resolve();
      image.onload=resolve;image.onerror=reject;
    })).then(()=>image);
  })).then(images=>{ruptureStillImages=images;ruptureStillsReady=true;return true;})
    .catch(error=>{console.warn('[DCD] Rupture still decode:',error);ruptureStillsPromise=null;return false;});
  return ruptureStillsPromise;
}
function preloadRuptureGif(){
  preloadRuptureStills();
  if(ruptureWarmPromise)return ruptureWarmPromise;
  ruptureWarmPromise=fetch(A.blisterOneShot,{cache:'force-cache'})
    .then(response=>{
      if(!response.ok)throw new Error('GIF preload HTTP '+response.status);
      return response.arrayBuffer();
    })
    .then(buffer=>{ruptureBuffer=buffer;return buffer;})
    .catch(error=>{console.warn('[DCD] Rupture prefetch:',error);ruptureWarmPromise=null;return null;});
  return ruptureWarmPromise;
}
function beginRuptureGif(gif){
  if(!gif||!gif.isConnected||s.page!=='01'||s.phase!=='rupture')return;
  const source=ruptureBuffer?
    URL.createObjectURL(new Blob([ruptureBuffer],{type:'image/webp'})):A.blisterOneShot;
  if(ruptureBuffer)rupturePlayUrl=source;
  let started=false;
  const loaded=()=>{
    if(started||!gif.isConnected||s.page!=='01'||s.phase!=='rupture')return;
    started=true;
    // Image-load may fire before its pixels have reached the screen.
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(!gif.isConnected||s.page!=='01'||s.phase!=='rupture')return;
      gif.classList.remove('opening-blister-awaiting');
      // The initial GIF frames squeeze the pack; play the fracture cue
      // at the rupture phase rather than at image-load.
      later(()=>{
        if(s.page==='01'&&s.phase==='rupture'&&gif.isConnected)
          window.DCD_CAMPAIGN_AUDIO?.burst('web');
      },M.blisterRuptureImpactMs);
      later(finishRupture,M.blisterOneShotMs);
    }));
  };
  gif.onload=loaded;
  let retried=false;
  gif.onerror=()=>{
    if(started||!gif.isConnected||s.page!=='01'||s.phase!=='rupture')return;
    if(!retried){retried=true;ruptureWarmPromise=null;ruptureBuffer=null;gif.src=A.blisterOneShot;return;}
    console.warn('[DCD] Rupture motion failed twice; restoring interactive guide.');
    setPage('01','guide');
  };
  gif.src=source;
  if(gif.complete&&gif.naturalWidth)loaded();
  later(()=>{if(!started&&gif.isConnected&&s.page==='01'&&s.phase==='rupture'){console.warn('[DCD] Rupture image load timeout');setPage('01','guide');}},8000);
}
// Warm the rupture after the first screen has had a chance to render.
let arCameraStream=null,arDropFrame=0,arDropFinished=false,arCameraReady=false,arCameraError='';
function warmPackingAssets(){
  if(packingAssetsWarmed)return;
  packingAssetsWarmed=true;
  [A.conveyor,A.machine,A.packFoil,A.packClearFront,A.syringeLiquidOrange,A.syringeLiquidPurple].forEach(src=>{const image=new Image();image.src=src;});
}
try{let old=JSON.parse(sessionStorage.getItem(key));if(old&&Array.isArray(old.figures)&&old.figures.length===4){s={...fresh(),...old};if((old.initialPresetVersion||0)<5&&!s.figures.some(f=>f.orange||f.purple||f.packed)){s.figures.forEach((f,i)=>{f.value=[85,75,65,95][i];});s.initialPresetVersion=5;}s.firstInject=!!(old.firstInject||s.figures.some(f=>f.orange||f.purple));s.packGuideDone=!!(old.packGuideDone||s.figures.some(f=>f.packed));if(s.page==='14'||s.page==='14done'){s.page='14';s.signed=false;}if(['08a','08b','09','10','11'].includes(s.page)){s.page='12';s.phase='ready';}if(s.page==='ar'&&!s.arPackOpened){s.page=['15','16'].includes(s.arReturnPage)?s.arReturnPage:'15';s.phase='ready';}else if(s.page==='arFace'||s.page==='arOpen'){s.page='ar';s.phase='ready';}}}catch{}
// Desktop uses the native landscape pages. A portrait-locked mobile phone
// gets a viewport-fitted VISUAL wrapper, never a fake WEB03 interaction state.
// The same strategy applies to every WEB04–WEB16 screen.
const landscapePages=new Set(['workbench','08a','08b','09','10','11','12','13','14','14done','15','16']);
function mobilePortraitWorkbench(){
 const view=document.querySelector('#viewport');
 return phoneDevice()&&
   (view?.clientHeight||window.innerHeight)>(view?.clientWidth||window.innerWidth);
}
function mobilePortraitLandscape(){return landscapePages.has(s.page)&&mobilePortraitWorkbench();}
// Migrate only the broken saved WEB03 waiting state from earlier patches.
if(s.page==='03'&&s.phase==='waiting'&&phoneDevice()){
 s.page='workbench';s.phase='ready';
}
function save(){if(!['reel0','00','01','02'].includes(s.page))sessionStorage.setItem(key,JSON.stringify(s));}
function later(fn,ms){let id=setTimeout(fn,ms);timers.push(id);return id;}
function clearTimers(){timers.forEach(clearTimeout);timers=[];}
function box(x,y,w,h,extra=''){return 'style="left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;'+extra+'"';}
function img(src,x,y,w,h,cls=''){return '<img class="lay '+cls+'" '+box(x,y,w,h)+' src="'+src+'" draggable="false" alt="">';}
function group(x,y,w,h,cls,inner){return '<div class="lay '+cls+'" '+box(x,y,w,h)+'>'+inner+'</div>';}
function text(str,x,y,w,h,cls=''){return '<div class="lay '+cls+'" '+box(x,y,w,h)+'>'+str+'</div>';}
function glassButton(label,x,y,w,action,gray=false){
  const asset=label==='YES'?'consent-yes.png':label==='NO'?'consent-no.png':'consent-test-it.png';
  const shadow=gray?0:22,top=gray?0:11;
  return '<button class="lay consent-button figma-glass-button'+(gray?' gray':'')+'" '+box(x-shadow,y-top,w+shadow*2,gray?60:104)+' data-action="'+action+'" aria-label="'+label+'"><img src="assets/figma/'+asset+'" draggable="false" alt=""></button>';
}
function arrowButton(x,y,action,kind='12'){return '<button class="lay figma-arrow" '+box(x-22,y-11,94,94)+' data-action="'+action+'" aria-label="Next"><img src="assets/figma/'+(kind==='13'?'49c33':'634cb')+'.svg" alt=""></button>';}
// The approved Figma AR doll is 89.8299 x 252.0602 inside a
// 328.4825 x 693.1656 pack. Every other pack uses this same scale ratio.
const FIGMA_PACK_DOLL={width:89.829887,height:252.060196,packW:328.48249,packH:693.165607};
function canvasFigure(i,x,y,w,h,cls='',rot=0,view='front'){
  // Figma already fixes the visible doll rectangle. Do not recalculate its
  // width from the 346x873 source canvas or alter its location.
  return '<canvas class="lay figure '+cls+'" data-figure="'+i+'" data-view="'+view+'" '+box(x,y,w,h,'transform:rotate('+rot+'deg);')+' width="346" height="873" aria-label="Doll '+(i+1)+' '+view+'"></canvas>';
}
function waveText(value){return [...value].map((letter,i)=>'<span style="animation-delay:'+(i*.07)+'s">'+(letter===' '?'&nbsp;':letter)+'</span>').join('');}
function handGuide(){return img(A.syringeGuideCore,176.36,243,141.635,160,'syringe-guide syringe-guide-core');}
function injectionHandGuide(){return img(A.syringeGuideCore,176.61,243,140.75,159,'syringe-guide syringe-injection-guide');}
const PACK_HAND_CYCLE_MS=1550,PACK_HAND_TOTAL_MS=PACK_HAND_CYCLE_MS;
function packHandGuide(){
  if(!s.packGuideHandFinished&&!s.packGuideHandStartedAt){
    s.packGuideHandStartedAt=Date.now();save();
  }
  if(s.packGuideHandStartedAt&&Date.now()-s.packGuideHandStartedAt>=PACK_HAND_TOTAL_MS){
    s.packGuideHandFinished=true;save();
  }
  // Guide copy must remain after the hand animation has finished.
  return (s.packGuideHandFinished?'':img(A.gestureHand,392,157,141,159,'pack-guide-hand'))+
    text('DRAG HERE WHEN FINISHED',615,323,292,44,'doto guide-blink pack-guide-copy');
}
function horizontalFigure(i,x,y,w,h,cls='',view='back'){
  // The WEB04 pack is the same foil rotated 90 degrees; derive the doll
  // long axis from the foil scale rather than separately sizing the doll.
  const ratio=packRect[2]/FIGMA_PACK_DOLL.packH;
  const long=FIGMA_PACK_DOLL.height*ratio;
  const short=FIGMA_PACK_DOLL.width*ratio;
  return canvasFigure(i,x+w/2-short/2,y+h/2-long/2,short,long,cls,-90,view);
}
function syringeMarkup(cls=''){
  const color=s.loaded,liquid=color==='orange'?A.syringeLiquidOrange:A.syringeLiquidPurple;
  return group(270,125,22,297,'syringe syringe-2d '+cls,
    img(A.syringePlunger,4,65,17,232,'syringe-plunger')+
    '<div class="syringe-drug-window'+(color?' filled':'')+'" aria-hidden="true"><img class="syringe-drug '+(color||'empty')+'" src="'+liquid+'" alt=""></div>'+ 
    img(A.syringeBarrel,0,0,22,219,'syringe-barrel')+
    '<span class="syringe-tip-marker" aria-hidden="true"></span>');
}
function setPage(p,phase='ready'){if(p==='14'&&!['14','14done'].includes(s.page)){signatureInk=null;s.signed=false;delete s.receiptSignature;try{sessionStorage.removeItem(key+'-signature');}catch{}}if((s.page==='12'||s.page==='13')&&p!==s.page)window.DCD_SCENE_AUDIO?.stop?.('prescription-typing',.06);if(['15','16'].includes(s.page)&&!['15','16'].includes(p)&&!['yes','opening'].includes(window.DCD_CONSENT_AUDIO?.status?.()))window.DCD_CONSENT_AUDIO?.no?.();window.DCD_CAMPAIGN_AUDIO?.setScene(p);if(p!=='arOpen')cancelAnimationFrame(arMorphFrame);clearTimers();if(!['ar','arOpen','arFace'].includes(p)){cancelAnimationFrame(arDropFrame);if(!(s.page==='15'&&p==='16'))stopArCamera();}s.page=p;s.phase=p==='12'&&phase==='ready'?'typing':phase;save();render();if(p==='12'&&s.phase==='typing')later(()=>{if(s.page==='12'&&s.phase==='typing'){window.DCD_SCENE_AUDIO?.stop?.('prescription-typing',.08);s.phase='ready';stage.classList.replace('phase-typing','phase-ready');}},4200);}
function dimensions(){return mobilePortraitLandscape()||['reel0','00','01','02','03','ar','arOpen','arFace'].includes(s.page)?[428,926]:[874,428];}
// Mobile WEB01/02 only: paint outside the authored stage, not inside it.
const openingBleedImages=new Map();
function updateOpeningBleed(view,W,H,sideways=false){
 const screenW=W,screenH=H;
 if(sideways){W=screenH;H=screenW;}
 const active=phoneDevice()&&['01','02'].includes(s.page)&&W>0&&H>0;
 let layer=view.querySelector('#mobile-opening-bleed');
 if(!active||(!Number(stage.style.getPropertyValue('--bleed-x').replace('px',''))&&!Number(stage.style.getPropertyValue('--bleed-y').replace('px','')))){
   layer?.remove();return;
 }
 if(!layer){
   layer=document.createElement('div');layer.id='mobile-opening-bleed';layer.setAttribute('aria-hidden','true');
   layer.innerHTML='<canvas></canvas><div class="mobile-opening-bleed-shade"></div>';
   view.insertBefore(layer,stage);
 }
 const src=s.page==='02'?A.blisterOneShotLast:A.blisterOneShotFirst;
 const current=layer;layer.dataset.source=src;
 layer.style.inset='auto';layer.style.left='50%';layer.style.top='50%';
 layer.style.width=W+'px';layer.style.height=H+'px';
 layer.style.transform='translate(-50%,-50%) rotate('+(sideways?-90:0)+'deg)';
 layer.dataset.pose=sideways?'rotated':'normal';
 const sc=scale, ox=(W-428*sc)/2,oy=(H-926*sc)/2;
 const shade=layer.querySelector('.mobile-opening-bleed-shade');
 shade.style.background='radial-gradient(ellipse '+(181*sc)+'px '+(366*sc)+'px at '+(ox+212.85*sc)+'px '+(oy+454.6*sc)+'px,transparent 0%,transparent 100%,rgba(151,45,0,.16) 108%,rgba(151,45,0,.34) 120%,rgba(151,45,0,.49) 138%,rgba(151,45,0,.55) 160%)';
 const draw=(im)=>{
   if(!current.isConnected||current.dataset.source!==src||scale!==sc||view.clientWidth!==screenW||view.clientHeight!==screenH||current.dataset.pose!==(sideways?'rotated':'normal'))return;
   const canvas=current.querySelector('canvas'),dpr=Math.min(2,window.devicePixelRatio||1);
   canvas.width=Math.ceil(W*dpr);canvas.height=Math.ceil(H*dpr);
   const ctx=canvas.getContext('2d',{alpha:false});ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
   const x=ox-27.2952*sc,y=oy-15.2952*sc,w=480.2952*sc,h=960.5904*sc;
   const iw=im.naturalWidth,ih=im.naturalHeight;
   // Extend only the outermost source pixels; never resize or duplicate the dome.
   ctx.fillStyle='#cc794e';ctx.fillRect(0,0,W,H);
   if(y>0)ctx.drawImage(im,0,0,iw,1,x,0,w,y+.5);
   if(y+h<H)ctx.drawImage(im,0,ih-1,iw,1,x,y+h-.5,w,H-y-h+.5);
   if(x>0)ctx.drawImage(im,0,0,1,ih,0,y,x+.5,h);
   if(x+w<W)ctx.drawImage(im,iw-1,0,1,ih,x+w-.5,y,W-x-w+.5,h);
   if(x>0&&y>0)ctx.drawImage(im,0,0,1,1,0,0,x+.5,y+.5);
   if(x+w<W&&y>0)ctx.drawImage(im,iw-1,0,1,1,x+w-.5,0,W-x-w+.5,y+.5);
   if(x>0&&y+h<H)ctx.drawImage(im,0,ih-1,1,1,0,y+h-.5,x+.5,H-y-h+.5);
   if(x+w<W&&y+h<H)ctx.drawImage(im,iw-1,ih-1,1,1,x+w-.5,y+h-.5,W-x-w+.5,H-y-h+.5);
   ctx.drawImage(im,x,y,w,h);
   // Paint a continuous underlay beneath the stage's fractional-pixel edges.
   // Use the same source geometry and shade as the authored composition.
 };
 let im=openingBleedImages.get(src);
 if(!im){im=new Image();openingBleedImages.set(src,im);im.src=src;}
 if(im.complete&&im.naturalWidth)draw(im);else im.addEventListener('load',()=>draw(im),{once:true});
}
function fit(){
 const [w,h]=dimensions(),v=document.querySelector('#viewport');
 const W=v.clientWidth,H=v.clientHeight;
 // The entire 428x926 AR design stays identical, including blister and dolls.
 // On a LANDSCAPE PHONE show that portrait composition turned sideways;
 // when the user physically turns the phone upright, simply unrotate it.
 // This is a layout fit, NOT a simulated device-orientation animation.
 const ar=['ar','arOpen','arFace'].includes(s.page);
 const tabletSideways=tabletDevice()&&W>H&&['reel0','00','01','02','03','ar','arOpen','arFace'].includes(s.page);
 const sideways=tabletSideways||(ar&&phoneDevice()&&W>H);
 v.classList.toggle('workbench-viewport',w>h);
 const desktop=!phoneDevice();
 const reelMockup=!desktop&&['reel0','00'].includes(s.page);
 const showMockup=desktop||reelMockup;
 const landscape=w>h;
 // LinkX: 45px screen radius and 120x30 pill at a 390px reference width.
 // The authored rectangle sits completely inside the curved display.
 const instagram=['reel0','00','01','02'].includes(s.page);
 const phoneW=448,phoneH=phoneW*2870/1357;
 const outerW=landscape?phoneH:phoneW;
 const outerH=landscape?phoneW:phoneH;
 const apertureW=outerW-20,apertureH=outerH-20;
 const safe=desktop&&!instagram?(landscape?Math.max(0,apertureW-w):42):0;
 const innerW=apertureW-(landscape?safe:0),innerH=apertureH-(landscape?0:safe);
 const contentFit=showMockup?Math.min(innerW/w,innerH/h):1;
 const fitW=sideways?H:W,fitH=sideways?W:H;
 const phoneScale=Math.min(Math.max(1,fitW-24)/outerW,Math.max(1,fitH-24)/outerH);
 scale=showMockup?phoneScale*contentFit:Math.min(fitW/w,fitH/h);
 stage.style.width=w+'px';stage.style.height=h+'px';
 stage.style.clipPath='none';
 stage.style.transform='translate(-50%,-50%) rotate('+(sideways?-90:0)+'deg) scale('+scale+')';
 stage.style.transformOrigin='center';
 stage.style.left=desktop&&landscape?'calc(50% + '+(safe*phoneScale/2)+'px)':'50%';
 stage.style.top=desktop&&!landscape?'calc(50% + '+(safe*phoneScale/2)+'px)':'50%';
 // Keep the authored stage scale; expose the extra physical viewport in
 // native design units instead of scaling or moving interactive objects.
 const mobile=phoneDevice();
 const extraX=mobile?Math.max(0,((sideways?H:W)/scale-w)/2):0;
 const extraY=mobile?Math.max(0,((sideways?W:H)/scale-h)/2):0;
 stage.style.setProperty('--bleed-x',extraX+'px');
 stage.style.setProperty('--bleed-y',extraY+'px');
 stage.style.setProperty('--bleed-rot-x',(extraY/1.0595)+'px');
 stage.style.setProperty('--bleed-rot-y',(extraX/1.0595)+'px');
 // Shared uniform camera composite scale. All camera-space overlays use
 // this exact factor, independent of the authored text / button layout.
 stage.style.setProperty('--ar-cover',String(Math.max(1,(w+2*extraX)/w,(h+2*extraY)/h)));
 const tickerTop=(440.7-428-extraX)/1.0595;
 const tickerHeight=(428+2*extraX)/1.0595;
 stage.style.setProperty('--ticker-rot-top',tickerTop+'px');
 stage.style.setProperty('--ticker-rot-height',tickerHeight+'px');
 stage.dataset.mobileBleed=String(mobile);
 stage.dataset.orientation=sideways?'rotated':'normal';
 updateOpeningBleed(v,W,H,sideways);
 // Desktop device chrome follows the existing stage, including rotation.
 // Reserve exterior bezel space without changing the native artboard.
 stage.dataset.desktopMockup=String(showMockup);
 const deskX=showMockup?Math.max(0,(innerW/contentFit-w)/2):0;
 const deskY=showMockup?Math.max(0,(innerH/contentFit-h)/2):0;
 stage.style.setProperty('--desk-x',deskX+'px');
 stage.style.setProperty('--desk-y',deskY+'px');
 stage.style.setProperty('--desk-notch-x',(desktop&&landscape?safe/contentFit:0)+'px');
 stage.style.setProperty('--desk-notch-y',(desktop&&!landscape?safe/contentFit:0)+'px');
 stage.style.setProperty('--desk-cover',String(Math.max(1,(apertureW/contentFit)/w,(apertureH/contentFit)/h)));
 stage.style.setProperty('--desk-radius',(49/contentFit)+'px');
 stage.dataset.mockupLandscape=String(landscape);
 if(showMockup){
   let chrome=v.querySelector('#desktop-phone-chrome');
   if(!chrome){chrome=document.createElement('div');chrome.id='desktop-phone-chrome';chrome.setAttribute('aria-hidden','true');v.insertBefore(chrome,stage);}
   chrome.style.width=outerW+'px';chrome.style.height=outerH+'px';
   chrome.style.setProperty('--phone-w',outerW+'px');chrome.style.setProperty('--phone-h',outerH+'px');
   chrome.style.transform='translate(-50%,-50%) rotate('+(sideways?-90:0)+'deg) scale('+phoneScale+')';
   chrome.dataset.landscape=String(landscape);
   chrome.dataset.instagram=String(['reel0','00','01','02'].includes(s.page));
 }else v.querySelector('#desktop-phone-chrome')?.remove();



 stage.dataset.orientation=sideways?'rotated':'normal';
 offset={x:W/2,y:H/2};
}
function localPoint(e){
 const r=stage.getBoundingClientRect(),dx=dimensions()[0]===874?52:0;
 let p;
 if(stage.dataset.orientation==='rotated'){
   const [w,h]=dimensions(),cx=r.left+r.width/2,cy=r.top+r.height/2;
   p={x:w/2-(e.clientY-cy)/scale+dx,y:h/2+(e.clientX-cx)/scale};
 }else p={x:(e.clientX-r.left)/scale+dx,y:(e.clientY-r.top)/scale};
 // Every mobile portrait WEB04–WEB16 page is still its REAL page,
 // displayed inside the same 90-degree visual wrapper. Invert that wrapper
 // for all hit tests, including syringe tip, doll packing, checkboxes and AR.
 const preview=stage.querySelector('.rotate-preview');
 if(preview){
   const matrix=getComputedStyle(preview).transform;
   if(matrix&&matrix!=='none'){
     const xform=new DOMMatrixReadOnly(matrix).inverse();
     const mapped=xform.transformPoint({x:p.x,y:p.y,z:0,w:1});
     return{x:mapped.x,y:mapped.y};
   }
 }
 return p;
}
function hit(p,x,y,w,h){return p.x>=x&&p.x<=x+w&&p.y>=y&&p.y<=y+h;}
// WEB04: generous touch/trackpad targets for retrieving a packed doll.
// Keep each pack slot independent; pad is smaller than the gap between slots.
function packedSlotAt(p){
  return packSlots.findIndex((b,i)=>s.figures[i].packed&&hit(p,b[0]-12,b[1]-12,b[2]+24,b[3]+24));
}
function overUnpackTray(p){return hit(p,280,18,293,397);}
function packedDraggedFarEnough(d,p){return Math.hypot(p.x-d.start.x,p.y-d.start.y)>=14;}
function workbenchActive(){return s.page==='workbench';}
function workbenchReady(){return s.page==='workbench'&&s.phase==='ready';}
function resumeWorkbench(){s.phase='ready';save();render();}

const ropes={upper:{line:[6,20,406,596],pull:[-71,-68]},lower:{line:[8,752,406,615],pull:[89,102]}};
function ropeAt(p){let closest=null,distance=Infinity;for(const [name,{line}] of Object.entries(ropes)){let [x1,y1,x2,y2]=line,t=clamp(((p.x-x1)*(x2-x1)+(p.y-y1)*(y2-y1))/((x2-x1)**2+(y2-y1)**2),0,1),d=Math.hypot(p.x-(x1+t*(x2-x1)),p.y-(y1+t*(y2-y1)));if(d<distance){closest=name;distance=d;}}return distance<=55?closest:null;}
// Mouse/pen can grab either the rope or the actual animated guide.
function desktopRopeAt(p,e){
  for(const [name,selector] of [['upper','.gesture-upper'],['lower','.gesture-lower']]){
    const el=stage.querySelector(selector);
    if(!el)continue;
    const r=el.getBoundingClientRect(),pad=18*scale;
    if(e.clientX>=r.left-pad&&e.clientX<=r.right+pad&&e.clientY>=r.top-pad&&e.clientY<=r.bottom+pad)return name;
  }
  // The two outward hand paths also remain usable between guide loops.
  if(p.x>=0&&p.x<=214&&p.y>=180&&p.y<=720)return 'upper';
  if(p.x>214&&p.x<=428&&p.y>=300&&p.y<=850)return 'lower';
  return ropeAt(p);
}
function pullDistance(g,p){
  if(g.type==='touch'){
    // On phones, the gesture is a two-finger outward spread. The visible
    // left/right hand guides are not co-located with the two diagonal rope
    // paths, so using ropeAt() here made the action practically unreachable.
    return g.rope==='left'?g.start.x-p.x:p.x-g.start.x;
  }
  let [dx,dy]=ropes[g.rope].pull,len=Math.hypot(dx,dy);
  const mx=p.x-g.start.x,my=p.y-g.start.y;
  // Allow a horizontal or vertical outward mouse drag, not just the exact diagonal.
  return Math.max((mx*dx+my*dy)/len,Math.sign(dx)*mx,Math.sign(dy)*my);
}
function mobilePullSide(p){
  // Separate full-size hit areas in the left and right halves of the poster.
  // The central gap prevents both fingers from accidentally claiming one side.
  if(p.y<120||p.y>805)return null;
  if(p.x<198)return 'left';
  if(p.x>230)return 'right';
  return null;
}
function completeIntroPull(){
  gesture.clear();
  if(s.page==='01'&&s.phase==='guide'){
    // Do not rebuild the guide DOM: its painted compression image is the backing.
    clearTimers();s.phase='rupture';save();stage.classList.replace('phase-guide','phase-rupture');
    stage.querySelectorAll('.gesture,.guide-copy,.pull-zone').forEach(el=>el.remove());
    const backing=stage.querySelector('.opening-blister-ready');
    if(!backing){render();return;}
    const gif=document.createElement('img');gif.className='lay opening-blister-motion opening-blister-awaiting opening-blister-rupture';
    gif.style.cssText=backing.style.cssText;gif.alt='';gif.draggable=false;gif.decoding='sync';
    backing.after(gif);
    Promise.race([preloadRuptureGif(),new Promise(resolve=>setTimeout(resolve,300))]).then(()=>beginRuptureGif(gif));
  }
}
function drawFigures(){
  // The same body image is drawn in every scene. The pack geometry, not the
  // body pixels or image transparency, determines the scene's uniform scale.
  stage.querySelectorAll('canvas[data-figure]').forEach(c=>{
    const i=+c.dataset.figure;
    window.DCDMorph.draw(c,s.figures[i].kind,s.figures[i].value,c.dataset.view||'front');
  });
}
function animateFigureValue(index,from,to,duration=530){return new Promise(resolve=>{let start=null,last=-1;function frame(t){if(start===null)start=t;let u=Math.min((t-start)/duration,1),e=u*u*(3-2*u),value=from+(to-from)*e;if(Math.abs(value-last)>.35||u===1){s.figures[index].value=value;const c=stage.querySelector('canvas.active-figure');if(c&&c.isConnected)window.DCDMorph.draw(c,s.figures[index].kind,value);last=value;}if(u<1)requestAnimationFrame(frame);else{s.figures[index].value=to;resolve();}}requestAnimationFrame(frame);});}
// Figma's GLASS renderer is not exposed as browser CSS. Its exact source
// shader is not public. These text nodes use refraction/dispersion/frost=0,
// so the important live effect is directional specular light on glyph edges.
// SVG alpha-lighting retains the exact existing font metrics and SVG paths.
function figmaGlassText(kind,x,y,w,h,base,glass){
  // Retain exactly the approved Figma box, and the original SVG as a safe
  // fallback until the glyph-SDF canvas has finished drawing.
  return '<div class="lay poster-glass-text" '+box(x,y,w,h)+'>'
    +img(base,0,0,w,h,'poster-glass-original')
    +img(glass,0,0,w,h,'poster-glass-original')
    +'<canvas class="lay poster-glass-canvas" data-figma-glass="'+kind+'" data-w="'+w+'" data-h="'+h+'" '+box(0,0,w,h)+' aria-hidden="true"></canvas></div>';
}
function posterWords(){const words=[['opening-title-the.svg',147.828,318.73,131,67],['opening-title-brand.svg',109.344,386.73,212,67],['opening-title-new.svg',143.188,456.73,147,67],['opening-title-glp.svg',123.235,525.962,181,68]];return '<div class="opening-title-stack" aria-hidden="true">'+words.map(([file,x,y,w,h])=>img('assets/figma-current/hd/'+file,x,y,w,h,'opening-title-figma')).join('')+'</div>';}
// Figma 1443:100: frame (-53,-41,506,1012); image fill offset (5.08%,2.54%), scale 94.92%.
// Apply the effective image geometry rather than stretching the raw GIF to the outer frame.
function blisterMotionLayer(source,mode,still){
  // Keep the SAME approved first frame visible behind the GIF until it
  // finishes loading: never fall back to the old poster/alternate images.
  const fallback=still?img(still,-27.2952,-15.2952,480.2952,960.5904,'opening-blister-still'):'';
  const cls=(still?'opening-blister-motion opening-blister-awaiting ':'opening-blister-still ')+'opening-blister-'+mode;
  const vignette='<div class="opening-blister-vignette" aria-hidden="true"></div>';
  if(mode==='loop'&&window.DCDOpeningClock)return fallback+'<canvas class="lay '+cls+'" '+box(-27.2952,-15.2952,480.2952,960.5904)+' width="540" height="1080" data-opening-clock aria-hidden="true"></canvas>'+vignette;
  return fallback+img(source,-27.2952,-15.2952,480.2952,960.5904,cls)+vignette;
}
// Figma 03_MOBILE_WEB: Reel0 and Reel1 use one Instagram 2026 chrome layout.
function reelChromeMarkup(reel){
 const numbers=reel===0?['253K','1.139','29']:['513K','5.139','129'];
 const icon=d=>'<svg width="36.493" height="36.493" viewBox="0 0 36.493 36.493" xmlns="http://www.w3.org/2000/svg" fill="none" aria-hidden="true">'+d+'</svg>';
 const paths={
  like:icon('<path d="M18.25 31.7 5.4 19.05C-1.6 11.8 7.6 1.9 15.1 8.8l3.15 3.25 3.15-3.25c7.5-6.9 16.7 3 9.7 10.25L18.25 31.7Z" stroke="white" stroke-width="2.7" stroke-linejoin="round"/>'),
  comment:icon('<path d="M30.6 16.8a12.4 12.4 0 0 1-12.4 12.4c-2.6 0-4.9-.6-7.1-2L4 29.3l2.1-7A12.4 12.4 0 1 1 30.6 16.8Z" stroke="white" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>'),
  repost:icon('<path d="M6.1 21.5v-7.8c0-3.8 2.6-5.8 6.4-5.8h13.6M21.7 3.4l5.1 4.5-5.1 4.6M30.4 15v7.8c0 3.9-2.6 5.8-6.4 5.8H10.4M14.8 24l-5.1 4.6 5.1 4.5" stroke="white" stroke-width="2.65" stroke-linecap="round" stroke-linejoin="round"/>'),
  share:icon('<path d="m30.5 5.1-25 10.3 11.2 4.1 4.5 11.6 9.3-26Z" stroke="white" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/><path d="m16.7 19.5 13.8-14.4" stroke="white" stroke-width="2.3" stroke-linecap="round"/>'),
  menu:icon('<path d="M6.5 14.2H30M6.5 22.8H25.5" stroke="white" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>')
 };
 const item=(name,y,n)=>'<div class="reel-new-action reel-new-'+name+'" style="top:'+y+'px">'+paths[name]+(n===null?'':'<span>'+n+'</span>')+'</div>';
 return '<div class="reel-2026-ui" aria-hidden="true">'+
 item('like',510,numbers[0])+item('comment',580,numbers[1])+item('repost',650,'820')+item('share',719,numbers[2])+item('menu',789,null)+'</div>';
}
function reelStackMarkup(){
 return '<div class="reels-vertical-scroll" aria-label="Reels feed">'+
 '<section class="reel-screen reel-screen-zero" aria-label="Reel 0">'+
 '<img class="reel-background" src="assets/figma-current/hd/reel0-underlay-image.jpg" alt="" draggable="false">'+
 '<img class="reel-frame-overlay reel-progress-art" src="assets/figma-current/hd/reel0-ui-scroll-no-status.png?v=complete-frame-20261117" alt="" draggable="false">'+
  reelChromeMarkup(0)+
 (!openingSoundEnabled?'<button type="button" class="opening-sound-gate" data-action="enableSound" aria-label="Enable sound"><img class="opening-sound-figma-asset" src="assets/figma-current/hd/web00-enable-sound-label.svg" draggable="false" alt="ENABLE SOUND"></button>':'')+
 '</section>'+
 '<section class="reel-screen reel-screen-one" aria-label="Reel 1">'+introMarkup('00')+'</section>'+
 '</div>'+
 // One fixed footer belongs to the stage, never to either scrolling reel.
 '<div class="reel-comment-footer" aria-hidden="true"><div class="reel-comment-pill">Add a comment...</div></div>';
}
function openingEngraving(){
  return figmaGlassText('engraving',134.5,154.064,159,41,'assets/figma-current/hd/opening-engraving-base.svg','assets/figma-current/hd/opening-engraving-glass.svg');
}
function introMarkup(p){
  if(p==='00')return blisterMotionLayer(A.blisterPingpong,'loop',A.blisterPingpongFirst)+
    openingEngraving()+posterWords()+
    '<img class="reel-frame-overlay reel1-figma-overlay reel-progress-art" src="assets/figma-current/hd/reel1-ui-scroll-no-status.png?v=complete-frame-20261117" alt="" aria-hidden="true">'+
    '<div class="reel-progress-track" aria-hidden="true"><div class="reel-progress-active"></div></div>'+
    reelChromeMarkup(1)+ 
    '<button class="full-hit" data-action="enter" aria-label="Continue to the interactive advertisement"></button>';
  // Approved GIFs entirely replace the superseded pair of alternating
  // poster photos. No old poster is allowed to flash behind a new GIF.
  let h=openingEngraving();
  if(p==='00')h+=blisterMotionLayer(A.blisterPingpong,'loop',A.blisterPingpongFirst);
  else if(s.phase==='rupture')h+=blisterMotionLayer(A.blisterOneShotFirst,'rupture',A.blisterOneShotFirst);
  else h+=blisterMotionLayer(A.blisterOneShotFirst,'ready');
  // The new Figma artwork carries only the two-line engraving.
  if(p==='00'){
    h+=figmaGlassText('come',98.76,815.92,230,17,'assets/figma-current/hd/poster-cta-base.svg','assets/figma-current/hd/poster-cta.svg');
    h+='<button class="full-hit" data-action="enter" aria-label="Visit website"></button>';
    if(!openingSoundEnabled)h+='<button type="button" class="opening-sound-gate" data-action="enableSound" aria-label="Enable sound on the opening advertisement"><img class="opening-sound-figma-asset" src="assets/figma-current/hd/web00-enable-sound-label.svg" draggable="false" alt="ENABLE SOUND"></button>';
  }else if(s.phase==='guide'){
    h+=text('PULL THE STRINGS APART',26,828,376,96,'doto guide-blink guide-copy');
    // Figma 여기확인1: visible bounding boxes, with mirrored upper hand.
    h+=img(A.gestureHand,-3,371,142,161,'gesture gesture-upper');
    h+=img(A.gestureHand,261,557,141,161,'gesture gesture-lower');
    h+='<div class="pull-zone left-zone" aria-label="Pull left string"></div><div class="pull-zone right-zone" aria-label="Pull right string"></div>';
  }
  return h;
}
function resultMarkup(){
  const root='assets/figma-current/hd/';
  return blisterMotionLayer(A.blisterOneShotLast,'last')+
    openingEngraving()+
    text('CLICK THE PACK TO START',26,828,376,96,'doto guide-blink poster-click-guide')+
    '<button class="full-hit" data-action="start" aria-label="Start"></button>';
}
function workbenchMarkup(showTutorial=true){let f=s.figures[s.active],h=img(A.workbenchBackground,52,0,874,428,'bg')+img(A.workbenchTray,308,39,237,355,'tray');let packInside=img(A.workbenchPack,0,0,337,224,'pack pack-image pack-clear-back workbench-native-export');for(let i=0;i<4;i++)if(s.figures[i].packed){let q=packSlots[i];packInside+=horizontalFigure(i,q[0]-packRect[0],q[1]-packRect[1],q[2],q[3],'packed-figure');}h+=group(...packRect,'pack-assembly workbench-pack',packInside);h+=img(A.purpleBottle,90,45,107,82,'bottle')+img(A.orangeBottle,88,141,110,85,'bottle');if(!s.used.purple&&s.loaded!=='purple')h+=text('GAIN<br>WEIGHT',197,79,100,44,'bottle-label bottle-label-purple');if(!s.used.orange&&s.loaded!=='orange')h+=text('LOOSE<br>WEIGHT',197,162,100,44,'bottle-label bottle-label-orange');
if(!f.packed)h+=canvasFigure(s.active,activeDollRect.x,activeDollRect.y,activeDollRect.w,activeDollRect.h,'active-figure');h+=syringeMarkup();
if(showTutorial&&!s.handGuideDismissed&&!s.firstFill&&(s.phase==='ready'||(s.page==='03'&&s.phase==='waiting')))h+=handGuide();
if(showTutorial&&s.loaded&&!s.firstInject&&workbenchReady())h+=injectionHandGuide();
if(showTutorial&&s.firstInject&&!s.packGuideDone&&!s.figures.some(v=>v.packed)&&workbenchReady())h+=packHandGuide();
if(f.value===0)h+=text('MINIMIZE',282,392,292,44,'doto guide-blink workbench-guide');if(f.value===100)h+=text('MAXIMIZE',282,389,292,44,'doto guide-blink workbench-guide');
h+=text('DOLL '+(s.active+1)+'/4',282,29,292,44,'progress workbench-count');return h;}
function rearPackMarkup(x,y,w,h,cls=''){return img(A.packFoil,x,y,w,h,'rear-pack pack-image pack-foil '+cls);}
function packingMarkup(){let h=img(A.workbenchBackground,52,0,874,428,'bg');if(['08a','08b'].includes(s.page)){h+=img(A.workbenchTray,308,39,237,355,'tray')+img(A.purpleBottle,90,45,107,82,'bottle')+img(A.orangeBottle,88,141,110,85,'bottle')+syringeMarkup('staged-tool');
  let inside=img(A.packClearBack,0,0,packRect[2],packRect[3],'pack pack-image pack-clear-back')+packSlots.map((q,i)=>horizontalFigure(i,q[0]-packRect[0],q[1]-packRect[1],q[2],q[3],'packed-figure')).join('');
  h+=group(...packRect,'pack-assembly sliding-pack',inside);return h;}
let machineScene=img(A.conveyor,123,79,540,270,'conveyor');
const packX=s.page==='11'?277:s.page==='10'?113:7,packY=s.page==='10'?122:121;
machineScene+=rearPackMarkup(packX,packY,386,183,s.page==='09'?'ejecting-pack':'');
machineScene+=img(A.machine,52,29,101,376,'machine');
h+=group(0,0,926,428,'packaging-machine-scene',machineScene);
h+=text(waveText(s.page==='11'?'!!':'BEING PACKED..'),s.page==='11'?530:550,s.page==='10'?206:207,292,44,'packed-copy wave');return h;}
function frontFigures(ox=0,oy=0,cls='front-figure'){let q=[[204,47,59,148],[304,49,65,148],[204,234,60,148],[308,234,59,148]],order=[0,2,3,1];return q.map((b,i)=>canvasFigure(order[i],b[0]-ox,b[1]-oy,b[2],b[3],cls)).join('');}
function checklist(items,kind){return '<div class="options">'+items.map((v,i)=>'<label><input type="checkbox" data-kind="'+kind+'" data-index="'+i+'" '+(s[kind].includes(i)?'checked':'')+'><span>'+v+'</span></label>').join('')+'</div>';}
function signatureMarkup(){
  // One continuous gradient brush stroke, following the exact Figma sample curve.
  // A single path replaces 12 independent moving circles.
  return text('SIGN HERE TO CONFIRM.',2,505,291,25,'doto guide-blink signature-guide')
    +img('assets/figma/3fe8e.svg',299,456,68,59,'signature-sample')
    +'<svg class="lay signature-sample signature-flow" '+box(299,456,68,59)+' viewBox="0 0 73 64" aria-hidden="true">'
    +'<defs><linearGradient id="dcd-signature-gradient" x1="0" y1="0" x2="73" y2="64" gradientUnits="userSpaceOnUse">'
    +'<stop offset="0%" stop-color="#D83A00"/><stop offset="30%" stop-color="#FF571A"/>'
    +'<stop offset="70%" stop-color="#FF9239"/><stop offset="100%" stop-color="#FFD1A0"/>'
    +'</linearGradient></defs>'
    +'<path class="signature-flow-path" d="'+signaturePath+'" pathLength="100" fill="none" stroke="url(#dcd-signature-gradient)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
    +'</svg>'
    +'<canvas id="signature" class="lay signature" '+box(177,447,259,122)+' width="777" height="366" aria-label="Draw your signature"></canvas>';
}
function prescriptionMarkup(){
  let page=s.page,side=['13','14','14done'].includes(page),raised=page==='14'||page==='14done';
  let h=img(A.workbenchBackground,52,0,874,428,'bg');
  h+=group(61,-10,448,448,'pack-assembly front-pack',img(A.packFoil,0,0,448,448,'pack-image pack-foil pack-foil-base')+frontFigures(61,-10)+img(A.packClearFront,0,0,448,448,'pack-image pack-clear-front'));
  let paper=img(A.clipboard,0,0,441,588,'clipboard');
  paper+=text('PRESCRIPTION',75,113,291,25,'paper-head');
  paper+=text('SUM OF APPLIED GLP-1 : '+(s.figures.reduce((a,f)=>a+f.orange,0)).toFixed(1),75,156,291,25,'dose');
  paper+=text(side?'POSSIBLE SIDE EFFECTS':'EXPECTED EFFECTS',75,194,291,25,'paper-section');
  paper+=text(side?'Select the consequences you expect.':'Select the effects you expect.',75,211,291,24,'paper-prompt');
  paper+='<div class="lay checklist" '+box(77,231,291,211)+'>'+checklist(side?sides:effects,side?'side':'expected')+'</div>';
  if(raised){
    paper+=signatureMarkup();
  }
  h+=group(416,raised?-157:-14,441,588,'prescription-assembly',paper);
  if((page==='12'&&s.expected.length)||(page==='13'&&s.side.length))h+=arrowButton(746,365,'next',page);
  if(page==='14done')h+=arrowButton(839,365,'next','12');
  return h;
}
function consentMarkup(){
  let no=s.page==='16',h=img(A.workbenchBackground,52,0,874,428,'bg');
  let dose=(s.figures.reduce((a,f)=>a+f.orange,0)).toFixed(1);
  let paper=img(A.consentClipboardBase,0,0,441,588,'consent-paper');
  paper+=text('PRESCRIPTION',165,113,130,25,'paper-head');
  paper+=text('SUM OF APPLIED GLP-1 : '+dose,75,156,291,25,'dose');
  paper+=text('POSSIBLE SIDE EFFECTS',75,194,291,25,'paper-section');
  paper+=text('Select the consequences you expect.',75,211,291,24,'paper-prompt');
  paper+='<div class="lay checklist consent-checklist" '+box(77,231,291,211)+'>'+checklist(sides,'side')+'</div>';
  h+=group(65,-46,441,588,'consent-prescription',group(0,0,441,588,'consent-ambient',paper));
  let pack=img(A.packFoil,0,0,448,448,'pack-image pack-foil pack-foil-base')+frontFigures(61,-10,'consent-figure')+img(A.packClearFront,0,0,448,448,'pack-image pack-clear-front');
  h+=group(214.5,55.5,448,448,'consent-pack-assembly',group(0,0,448,448,'pack-ambient',pack));
  h+='<div class="orange-tint primary-tint"></div><div class="orange-tint deep-tint"></div>';
  h+=text(no?'Thank you<br>for Prescribing!':'DO YOU AGREE TO<br>TEST IT ON YOU?',no?604:593,151,264,64,'consent-copy');
  if(no)h+=glassButton('TEST IT',669,241,134,'ar');
  else h+=glassButton('YES',608,241,112,'ar')+glassButton('NO',730,241,112,'decline',true);
  return h;
}
// One physical dose label for every WEB/AR pack. Coordinates are local to
// the WEB12 clear shell; AR scales the same geometry with its shell.
const PACK_DOSE={x:52,y:181,w:81,h:36,packW:185.497,packH:391.108};
// In-game dose intensity, based on the four starting morph levels and
// the 7-point orange injection step (not clinical GLP-1 strength).
function doseIntensity(count){
  return count>=16?'STRONG':count>=7?'MEDIUM':'WEAK';
}
function doseSummary(){
  const count=s.figures.reduce((sum,f)=>sum+f.orange,0);
  return {count,intensity:doseIntensity(count)};
}
window.DCD_DOSE_SUMMARY=doseSummary;
function packDoseMarkup(x,y,w,h,cls=''){
  const d=PACK_DOSE,scale=w/d.packW,sy=h/d.packH;
  const {count}=doseSummary(),dose=count.toFixed(1);
  const common='transform:scale('+scale+');transform-origin:top left;';
  // Keep the original central dose readout only. Strength belongs on the receipt.
  return '<div class="lay new-pack-dose '+cls+'" '+box(x+d.x*scale,y+d.y*sy,d.w,d.h,common)+'>SUM OF<br>APPLIED GLP-1<br>'+dose+'</div>';
}
function newPackMarkup(){
  // Figma 03_MOBILE_WEB / New12–New16 (615:538 etc).
  // These are the actual Figma slots and material bounds, not sizes inferred
  // from the different AR pack. Keep the group origin at the clear foil's origin.
  const figureSlots=[
    [28,41.719,49.913,140.054],
    [107.276,41.719,49.913,140.054],
    [28,206,49.913,140.054],
    [107,206,49.913,140.054]
  ],order=[0,2,3,1];
  let inside=img(A.arPackBack,2.235,2.980,182.517,385.149,'new-pack-layer new-pack-vertical new-pack-foil');
  inside+=figureSlots.map((q,i)=>canvasFigure(order[i],...q,'new-pack-figure')).join('');
  inside+=img(A.arPackClear,0,0,185.497,391.108,'new-pack-layer new-pack-vertical new-pack-clear');
  inside+=packDoseMarkup(0,0,185.497,391.108);
  return group(208,21,185.497,391.108,'new-pack-assembly',inside);
}
function newTicker(x,reverse=false){
  const phrase='>> THE BRAND NEW GLP-1    >> EASIEST CUT FOR YOUR DIET    ';
  // Each identical repeat must be taller than the 428px ticker viewport.
  // Otherwise the top/bottom of the strip can visibly empty while scrolling.
  const copy=phrase.repeat(3);
  return '<div class="lay new-ticker'+(reverse?' reverse':'')+'" '+box(x,0,25,428)+' aria-hidden="true"><div class="new-ticker-track"><span>'+copy+'</span><span>'+copy+'</span><span>'+copy+'</span></div></div>';
}
function startNewTickers(){
  const tracks=[...stage.querySelectorAll('.new-ticker-track')];
  if(!tracks.length)return;
  // Font substitution after the first measurement changes the loop length.
  // Measure only after the actual typeface has loaded, and skip detached pages.
  const start=()=>{
    tracks.forEach(track=>{
      if(!track.isConnected||track.dataset.running==='1')return;
      const first=track.firstElementChild;
      const distance=first?.offsetHeight||0;
      if(!distance)return;
      while(track.children.length<Math.ceil(track.parentElement.clientHeight/distance)+3)track.appendChild(first.cloneNode(true));
      track.style.top=(-distance)+'px';
      track.dataset.running='1';
      track.animate(
        [{transform:'translateY(0)'},{transform:'translateY(-'+distance+'px)'}],
        {duration:distance*26,easing:'linear',iterations:Infinity}
      );
    });
  };
  if(document.fonts?.ready)document.fonts.ready.then(start);
  else start();
}
function newButton(label,action,x,y,disabled=false,size=null,signatureArrow=false){
  // WEB14 signature has its own right-pointing Figma button in two editable states.
  const source=signatureArrow?(disabled?'new14-right-arrow-disabled.svg?v=signature-circle-146':'new14-right-arrow-enabled.svg?v=signature-circle-146'):(label==='YES'?'yesButtonAlpha.png?v=original-new15-20261104':label==='NO'?'noButtonAlpha.png?v=original-new15-20261104':label==='TEST IT'?'testButtonAlpha.png?v=original-new16-20261104':'nextButtonAlpha.png');
  const wide=size?.[0]??(label==='TEST IT'?140:label==='NEXT'?67:134);
  const high=size?.[1]??69;
  return '<button class="lay new-ui-button'+(signatureArrow?' new-signature-next':'')+(disabled?' disabled':'')+'" '+box(x,y,wide,high)+' data-action="'+action+'" aria-label="'+label+'" '+(disabled?'disabled':'')+'><img src="assets/figma-current/hd/'+source+'" alt=""></button>';
}
// Share the exact WEB15/16 gradient layers, their Figma coordinates and blend modes.
function prescriptionGradientLayers(){
  let h=img(A.workbenchBackground,52,0,874,428,'bg');
  h+='<div class="lay new-orange-tint" '+box(43,-13,883,459)+' aria-hidden="true"></div>';
  h+='<div class="lay new-orange-gradient grad-one" '+box(-4,-31,942,510)+' aria-hidden="true"><div></div></div>';
  h+='<div class="lay new-orange-gradient grad-two" '+box(-6,-38,942,510)+' aria-hidden="true"><div></div></div>';
  h+='<div class="lay new-orange-gradient grad-three" '+box(-12,-45,942,510)+' aria-hidden="true"><div></div></div>';
  h+='<div class="lay new-orange-gradient grad-four" '+box(-4,-31,942,510)+' aria-hidden="true"><div></div></div>';
  return h;
}
function newPrescriptionMarkup(page=s.page){
  const side=page==='13',sign=page==='14'||page==='14done',consent=page==='15'||page==='16';
  let h=img(A.workbenchBackground,52,0,874,428,'bg');
  h+=newPackMarkup();
  h+=text(consent?'PRESCRIBED':'PRESCRIPTION',93,21,25,291,'new-prescription-title');
  h+='<svg class="lay new-prescription-triangle" '+box(99,consent?168:192,20,17)+' viewBox="0 0 20 17" aria-hidden="true"><path d="M10 1 L17.77 12.75 L2.23 12.75 Z" fill="currentColor" stroke="currentColor" stroke-width=".6" stroke-linejoin="round"/></svg>';
  h+=text('DCD<br>LAB',99,373,79,25,'new-brand-name');
  h+=newTicker(475)+newTicker(821,true);
  if(page==='12'||side){
    const items=side?sides:effects,selected=side?s.side:s.expected,kind=side?'side':'expected';
    let content=text(side?'POSSIBLE SIDE EFFECTS':'EXPECTED EFFECTS',side?530:531,44,291,side?25:24,'new-section-title');
    content+=text(side?'Select the consequences you expect.':'Select the effects you expect.',531,63,291,24,'new-section-prompt');
    content+='<div class="lay new-options" '+box(532,95,309,213)+'>'+items.map((item,i)=>'<label style="--line-index:'+i+'"><input type="checkbox" data-kind="'+kind+'" data-index="'+i+'" '+(selected.includes(i)?'checked':'')+'><img class="new-checked-asset" src="assets/figma-current/hd/checkbox-checked.svg" alt="" aria-hidden="true"><span>'+item+'</span></label>').join('')+'</div>';
    h+=group(0,0,926,428,'new-flow-content',content);
    h+=newButton('NEXT','next',745.103,347.458,!selected.length);
  }else if(sign){
    if(page==='14'&&!signatureInk){
      // Same exact edited New14 Figma base path for both guide and moving trace; handwriting remains unchanged.
      const figmaSignPath="M 10.77100658416748 70.29373168945312 C -2.443279266357422 63.686588764190674 -3.39418363571167 37.38294982910156 7.342423915863037 17.561521530151367 C 16.427245616912842 -1.4340152740478516 37.1995792388916 -4.036625385284424 45.4585075378418 5.048196315765381 C 57.0210075378418 19.088374614715576 33.49431502819061 54.60176753997803 31.842529296875 70.29373168945312 C 30.190743565559387 88.46337509155273 45.1282434463501 77.72676658630371 58.342529296875 57.905338287353516 C 68.2532434463501 43.03926658630371 79.0836009979248 32.476701736450195 87.342529296875 41.5615234375 C 94.842529296875 51.0615234375 76.01654624938965 72.7714147567749 84.27547454833984 76.90087890625 C 93.36029624938965 81.0303430557251 109.05226421356201 52.94998121261597 119.78887176513672 57.905338287353516 C 129.69958591461182 62.03480243682861 117.31118965148926 71.94552284479141 126.39601135253906 72.77141571044922 C 134.65493965148926 72.77141571044922 140.43619441986084 62.034807443618774 150.34690856933594 65.33837890625";
      const signView='0 0 185 124';
      h+='<svg class="lay new-signature-sample" '+box(576,128,185,124)+' viewBox="'+signView+'" aria-hidden="true"><defs><linearGradient id="signature-base-color" x1="30" y1="40" x2="198" y2="113" gradientUnits="userSpaceOnUse"><stop stop-color="#FFE8E0"/><stop offset=".52" stop-color="#FFC4AB"/><stop offset="1" stop-color="#FFF0E8"/></linearGradient><linearGradient id="signature-base-end-fade" x1="155" y1="0" x2="167" y2="0" gradientUnits="userSpaceOnUse"><stop stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><radialGradient id="signature-base-end-start" cx="26.4286" cy="91.7321" r="10" gradientUnits="userSpaceOnUse"><stop stop-color="black"/><stop offset="1" stop-color="black" stop-opacity="0"/></radialGradient><mask id="signature-base-end" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="0" y="0" width="185" height="124"><rect width="185" height="124" fill="url(#signature-base-end-fade)"/><circle cx="26.4286" cy="91.7321" r="10" fill="url(#signature-base-end-start)"/></mask></defs><g mask="url(#signature-base-end)"><path d="'+figmaSignPath+'" transform="translate(15.657564163208008 21.438411712646484)" fill="none" stroke="url(#signature-base-color)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g></svg>';
      h+='<svg class="lay new-signature-trace" '+box(576,128,185,124)+' viewBox="'+signView+'" aria-hidden="true"><defs><linearGradient id="signature-trace-color" x1="62" y1="102" x2="152" y2="83" gradientUnits="userSpaceOnUse"><stop stop-color="#FFBC97"/><stop offset=".22" stop-color="#FF9B65"/><stop offset=".65" stop-color="#FF813C"/><stop offset="1" stop-color="#D83A00"/></linearGradient><linearGradient id="signature-trace-end-fade" x1="155" y1="0" x2="167" y2="0" gradientUnits="userSpaceOnUse"><stop stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><radialGradient id="signature-trace-end-start" cx="26.4286" cy="91.7321" r="10" gradientUnits="userSpaceOnUse"><stop stop-color="black"/><stop offset="1" stop-color="black" stop-opacity="0"/></radialGradient><mask id="signature-trace-end" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="0" y="0" width="185" height="124"><rect width="185" height="124" fill="url(#signature-trace-end-fade)"/><circle cx="26.4286" cy="91.7321" r="10" fill="url(#signature-trace-end-start)"/></mask></defs><g mask="url(#signature-trace-end)"><path d="'+figmaSignPath+'" transform="translate(15.657564163208008 21.438411712646484)" fill="none" stroke="url(#signature-trace-color)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="100 100" stroke-dashoffset="100" pathLength="100"/></g></svg>';
    }
    if(signatureInk)h+='<img class="lay new-signature-ink" '+box(531,82,291,260)+' src="'+signatureInk+'" alt="">';
    else h+='<canvas id="new-signature" class="lay new-signature-canvas" '+box(531,82,291,260)+' width="873" height="780" aria-label="Draw your signature"></canvas>';
    if(page==='14')h+=text('SIGN HERE TO CONFIRM.',516,262,291,25,'doto guide-blink new-signature-guide');
    h+=newButton('NEXT','next',745.103,347.458,page==='14',[67,70],true);
  }else if(consent){
    h+=prescriptionGradientLayers().replace(img(A.workbenchBackground,52,0,874,428,'bg'),'');
    h+=text(page==='15'?'DO YOU AGREE TO<br>TEST IT ON YOU?':'Thank you<br>for Prescribing',529,161,264,64,'new-consent-copy');
    if(page==='15')h+=newButton('YES','ar',538,241.458,false,[134,69])+newButton('NO','decline',649,241.458,false,[134,69]);
    else h+=newButton('TEST IT','ar',591,241.458,false,[140,69]);
  }
  return h;
}
function bindNewSignature(){
  const c=stage.querySelector('#new-signature');if(!c)return;
  const ctx=c.getContext('2d');ctx.fillStyle='#171717';
  let activePointer=null,strokeMoved=false,hasInk=!!s.signed;
  let penSamples=[],penBase=null,penSpeed=0,penPressure=.5,penTime=0;
  // Preserve the fountain nib but smooth the centerline, not just the brush.
  // Repaint the current stroke from its saved background so the final curve
  // can be refined without ghost ink or changing previous strokes.
  function nib(p,speed,pressure){
    const factor=(.86+.28*pressure)/(1+Math.min(1.4,speed)*.15);
    ctx.beginPath();ctx.ellipse(p.x,p.y,3.45*factor,1.35*factor,-Math.PI/5,0,Math.PI*2);ctx.fill();
  }
  function inkTo(p,now,pressure){
    const prev=penSamples[penSamples.length-1];
    if(prev&&Math.hypot(p.x-prev.x,p.y-prev.y)<1.2)return;
    const speed=prev?Math.hypot(p.x-prev.x,p.y-prev.y)/Math.max(4,now-penTime):0;
    penSpeed=penSpeed*.64+speed*.36;
    penPressure=penPressure*.72+pressure*.28;
    penSamples.push({...p,speed:penSpeed,pressure:penPressure});penTime=now;
  }
  function paintStroke(){
    if(!penBase||penSamples.length<2)return;
    ctx.putImageData(penBase,0,0);
    // Two symmetric binomial passes remove small hand tremors while
    // retaining the stroke's measured beginning and end.
    let points=penSamples.map(p=>({...p}));
    for(let pass=0;pass<2;pass++){
      const src=points;
      points=src.map((p,i)=>{
        if(i===0||i===src.length-1)return p;
        const a=src[Math.max(0,i-2)],b=src[i-1],d=src[i+1],e=src[Math.min(src.length-1,i+2)];
        return {...p,x:(a.x+4*b.x+6*p.x+4*d.x+e.x)/16,y:(a.y+4*b.y+6*p.y+4*d.y+e.y)/16};
      });
    }
    // Catmull-Rom interpolation provides a continuous tangent across
    // samples; fine nib spacing avoids polygonal joins.
    for(let i=0;i<points.length-1;i++){
      const a=points[Math.max(0,i-1)],b=points[i],d=points[i+1],e=points[Math.min(points.length-1,i+2)];
      const steps=Math.max(2,Math.ceil(Math.hypot(d.x-b.x,d.y-b.y)/.55));
      for(let j=0;j<=steps;j++){
        const t=j/steps,t2=t*t,t3=t2*t;
        const curve=k=>.5*((2*b[k])+(-a[k]+d[k])*t+(2*a[k]-5*b[k]+4*d[k]-e[k])*t2+(-a[k]+3*b[k]-3*d[k]+e[k])*t3);
        const p={x:curve('x'),y:curve('y')};
        nib(p,b.speed+(d.speed-b.speed)*t,b.pressure+(d.pressure-b.pressure)*t);
      }
    }
  }
  function point(e){
    // The mobile scene is rotated +90deg. A canvas bounding rectangle is an
    // axis-aligned box, so using its left/top offsets shifts ink away from
    // the finger. Convert through the same inverse stage+scene transform as
    // all WEB04–WEB16 touch interactions, then to the canvas bitmap units.
    const scene=localPoint(e);
    return {
      x:(scene.x-c.offsetLeft)*c.width/c.offsetWidth,
      y:(scene.y-c.offsetTop)*c.height/c.offsetHeight
    };
  }
  c.onpointerdown=e=>{
    // This real prescription canvas stops event propagation, so unlock SFX
    // here instead of relying on the outer stage pointerdown listener.
    window.DCD_WEB_SFX?.unlock();
    e.stopPropagation();e.preventDefault();
    if(activePointer!==null)return;
    activePointer=e.pointerId;strokeMoved=false;c.setPointerCapture(e.pointerId);
    penBase=ctx.getImageData(0,0,c.width,c.height);penSamples=[];penTime=e.timeStamp;penSpeed=0;penPressure=e.pointerType==='pen'&&e.pressure>0?e.pressure:.5;inkTo(point(e),penTime,penPressure);
  };
  c.onpointermove=e=>{
    if(activePointer!==e.pointerId)return;
    e.stopPropagation();e.preventDefault();
    const samples=e.getCoalescedEvents?.()||[];
    for(const sample of (samples.length?samples:[e]))inkTo(point(sample),sample.timeStamp,sample.pointerType==='pen'&&sample.pressure>0?sample.pressure:.5);
    if(penSamples.length<2)return;
    paintStroke();
    if(!strokeMoved)window.DCD_WEB_SFX?.play('signature',{loop:true});
    strokeMoved=true;
    if(!hasInk){
      hasInk=true;
      stage.querySelectorAll('.new-signature-sample,.new-signature-trace,.new-signature-guide').forEach(n=>n.remove());
      const next=stage.querySelector('.new-ui-button[data-action="next"]');
      if(next){next.disabled=false;next.removeAttribute('disabled');next.classList.remove('disabled');const icon=next.querySelector('img');if(next.classList.contains('new-signature-next')&&icon)icon.src='assets/figma-current/hd/new14-right-arrow-enabled.svg?v=signature-circle-146';}
    }
  };
  const finish=e=>{
    if(activePointer!==e.pointerId)return;
    e.stopPropagation();e.preventDefault();
    if(strokeMoved&&e.type==='pointerup'){inkTo(point(e),e.timeStamp,e.pointerType==='pen'&&e.pressure>0?e.pressure:.5);paintStroke();}
    activePointer=null;penSamples=[];penBase=null;
    window.DCD_WEB_SFX?.stop('signature');
    if(!strokeMoved)return;
    signatureInk=c.toDataURL('image/png');s.signed=true;try{const cropped=cropReceiptInk(c)||signatureInk;s.receiptSignature=cropped;sessionStorage.setItem(key+'-signature',cropped);}catch{}save();
    // Keep the SAME canvas mounted so additional strokes remain possible.
    // Page 15 starts only when the user explicitly taps NEXT.
  };
  c.onpointerup=finish;
  c.onpointercancel=finish;
}
function arPackMarkup(figmaChoicePreview=false){
  // Exact approved NewAR1 doll rectangles (636:367..370), frame local.
  const dy=figmaChoicePreview?0:-10;
  const slots=[[97.915,220.083+dy,89.830,252.060],[240.590,220.083+dy,89.830,252.060],[97.915,515.745+dy,89.830,252.060],[240.094,515.745+dy,89.830,252.060]],order=[0,2,3,1];
  let h='<div class="ar-pack-flip">';
  h+=group(48,145+dy,334,704,'ar-pack-face ar-pack-back',img(A.arPackBack,3.5,5.4,328.5,693.2,'ar-pack-image'));
  // Figma left-bottom overlapped stack (origin -2567,3285); coordinates here
  // are the same layers translated into the 428x926 AR frame. Never crop.
  let front=img(A.arOverlayFoilStates[0],figmaChoicePreview?50.5:51.55,150.363+dy,328.482,693.166,'ar-intact-foil ar-original-foil');
  front+='<canvas class="ar-foil-static" width="428" height="926" aria-hidden="true"></canvas>';
  front+='<canvas class="ar-foil-morph" width="428" height="926" aria-hidden="true"></canvas>';
  front+=order.map((index,i)=>{const q=slots[i];return canvasFigure(index,q[0],q[1],q[2],q[3],'ar-pack-doll');}).join('');
  front+=img(A.arOverlayFrontStates[0],47.523,145+dy,333.845,703.892,'ar-intact-clear ar-original-clear');
  front+='<canvas class="ar-front-static" width="428" height="926" aria-hidden="true"></canvas>';
  front+='<canvas class="ar-front-morph" width="428" height="926" aria-hidden="true"></canvas>';
  front+=packDoseMarkup(47.523,145+dy,333.845,703.892,'ar-pack-dose');
  h+='<div class="ar-pack-face ar-pack-front">'+front+'</div>';
  return h+'</div>';
}
// Share the exact approved AR blister with the AR5-1 decision overlay.
window.DCD_AR_PACK_PREVIEW=()=>{
 // Native local coordinates of Figma 1156:624, not a transformed 428x926 screen.
 const slots=[[36.854,54.911,65.696,184.342],[141.198,54.911,65.696,184.342],[36.854,271.141,65.696,184.342],[140.835,271.141,65.696,184.342]],order=[0,2,3,1];
 return '<div class="ar-receipt-native-pack">'+
 img(A.arOverlayFoilStates[0],2.94165,3.92236,240.23248,506.93994,'ar-receipt-native-foil')+
 slots.map((q,i)=>canvasFigure(order[i],...q,'ar-receipt-native-doll')).join('')+
 img(A.arOverlayFrontStates[0],0,0,244.154617,514.784302,'ar-receipt-native-clear')+
 packDoseMarkup(0,0,244.154617,514.784302,'ar-pack-dose')+'</div>';
};

// AR receipt: retain explicit selections until the ten-line limit.
// Only when the explicit selections overflow do priority side effects
// outrank selected expected effects; unselected stigma lines arrive later.
function arReceiptPlan(expected,side){
 const priority=[6,5,4,3], limit=10;
 const ex=effects.map((label,i)=>({i,label})).filter(v=>expected.includes(v.i));
 const se=sides.map((label,i)=>({i,label})).filter(v=>side.includes(v.i));
 const selectedPriority=priority.map(i=>se.find(v=>v.i===i)).filter(Boolean);
 let keptEx=ex,keptSe=se;
 if(ex.length+se.length>limit){
  keptEx=ex.slice(0,limit-selectedPriority.length);
  const remaining=limit-selectedPriority.length-keptEx.length;
  keptSe=[...selectedPriority,...se.filter(v=>!priority.includes(v.i)).slice(0,remaining)];
 }
 const missing=priority.filter(i=>!side.includes(i)).slice(0,Math.max(0,limit-keptEx.length-keptSe.length));
 // Print the user-selected sections in their original authored list order;
 // the appended lines follow the specified highest-to-lowest priority.
 keptSe=[...keptSe].sort((a,b)=>a.i-b.i);
 return {expected:keptEx.map(v=>v.label),side:keptSe.map(v=>v.label),extra:missing.map(i=>sides[i])};
}
window.DCD_AR_RECEIPT_PLAN=arReceiptPlan;
window.DCD_AR_RECEIPT_DATA=()=>{
 const receipt=arReceiptPlan(s.expected,s.side),dose=doseSummary();
 let signature=s.receiptSignature||signatureInk;
 if(!signature)try{signature=sessionStorage.getItem(key+'-signature');}catch{}
 return {...receipt,...dose,signature};
};
// Export the actual pen strokes tightly cropped, retaining their transparent background.
function cropReceiptInk(canvas){
 const w=canvas.width,h=canvas.height,context=canvas.getContext('2d',{willReadFrequently:true});
 const pixels=context.getImageData(0,0,w,h).data;
 let l=w,r=-1,t=h,b=-1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(pixels[i+3]>12){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}}
 if(r<l)return null;
 const out=document.createElement('canvas');out.width=r-l+1;out.height=b-t+1;
 out.getContext('2d').drawImage(canvas,l,t,out.width,out.height,0,0,out.width,out.height);
 return out.toDataURL('image/png');
}
window.DCD_AR_RECEIPT_SIGNATURE=function(source){
 if(!source)return Promise.resolve(null);
 return new Promise(resolve=>{
  const image=new Image();
  image.onload=()=>{try{
   const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
   canvas.getContext('2d').drawImage(image,0,0);resolve(cropReceiptInk(canvas)||source);
  }catch{resolve(source);}};
  image.onerror=()=>resolve(null);
  image.src=source;
 });
};

window.DCD_RENDER_FIGURES=drawFigures;
function arMarkup(){
  if(s.page==='arFace')return window.DCD_AR_FLOW?.markup()||'<video class="ar-camera-video" autoplay muted playsinline aria-label="Front camera"></video><div class="ar-camera-wash"></div>'+text('POSITION YOUR FACE HERE',68,89,292,44,'doto ar-face-copy')+img(A.arFaceRing,69.5,267,289,375,'ar-face-ring');
  let h='<div class="lay ar-orange-background ar-prescription-background" '+box(0,0,428,926)+' aria-hidden="true"><div class="ar-fixed-bg">'+img(A.workbenchBackground,-84,0,655,926,'bg ar-fixed-bg-image')+'<div class="ar-fixed-base-tint"></div><div class="ar-fixed-gradient g1"></div><div class="ar-fixed-gradient g2"></div><div class="ar-fixed-gradient g3"></div><div class="ar-fixed-gradient g4"></div></div></div>'+text('NOW PRESCRIBE YOURSELF',33,129,362,25,'ar-headline');
  h+=arPackMarkup();
  if(s.page==='ar')h+=text('PRESS THE PACK!',29,819,370,24,'doto guide-blink ar-press-copy')+'<button class="ar-pack-hit" data-action="openAr" aria-label="Open the pack"></button>';
  return h;
}
// The exact SIX layers overlapped at the left-bottom of the Figma AR canvas.
// Three foil states and three front-plastic states progress in parallel.
const arMorphAssets=new Map();
let arMorphFrame=0;
function loadArMorphAsset(src){
  if(arMorphAssets.has(src))return arMorphAssets.get(src);
  const promise=new Promise((resolve,reject)=>{
    const im=new Image();
    im.onload=()=>resolve(im);
    im.onerror=()=>reject(new Error('Missing AR state: '+src));
    im.src=src;
  });
  arMorphAssets.set(src,promise);
  return promise;
}
function arPlacedFrame(im,rect){
  const canvas=document.createElement('canvas');
  canvas.width=428;canvas.height=926;
  // Keep all transparent margins. Cropping alpha pixels or fitting to a
  // generic rectangle changes the apparent pack size between frames.
  canvas.getContext('2d').drawImage(im,rect[0],rect[1],rect[2],rect[3]);
  return canvas;
}
// Estimate a small, smooth displacement field for each pair of already
// registered Figma images. This moves matching creases instead of dissolving
// every highlight and edge into two overlapping ghost images.
function arCreaseFlow(a,b){
  const width=428,height=926,cell=24,cols=Math.ceil(width/cell)+1,rows=Math.ceil(height/cell)+1;
  const vectors=new Float32Array(cols*rows*2);
  const intensity=(data,x,y)=>{
    const k=(y*width+x)*4,alpha=data[k+3]/255;
    return (data[k]*.299+data[k+1]*.587+data[k+2]*.114)*alpha;
  };
  for(let gy=0;gy<rows;gy++)for(let gx=0;gx<cols;gx++){
    const x=Math.min(width-14,Math.max(14,gx*cell));
    const y=Math.min(height-14,Math.max(14,gy*cell));
    let best=Infinity,bx=0,by=0;
    for(let dy=-12;dy<=12;dy+=3)for(let dx=-12;dx<=12;dx+=3){
      if(x+dx<12||x+dx>=width-12||y+dy<12||y+dy>=height-12)continue;
      let error=(dx*dx+dy*dy)*1.4;
      for(let sy=-9;sy<=9;sy+=6)for(let sx=-9;sx<=9;sx+=6){
        const ax=x+sx,ay=y+sy,bx2=ax+dx,by2=ay+dy;
        const ai=(ay*width+ax)*4,bi=(by2*width+bx2)*4;
        const alphaGap=a[ai+3]-b[bi+3];
        const lumGap=intensity(a,ax,ay)-intensity(b,bx2,by2);
        error+=lumGap*lumGap*.015+alphaGap*alphaGap*.016;
      }
      if(error<best){best=error;bx=dx;by=dy;}
    }
    const index=(gy*cols+gx)*2;
    vectors[index]=bx;vectors[index+1]=by;
  }
  // Neighbourhood regularization removes block-to-block jumps.
  const smooth=new Float32Array(vectors.length);
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
    let sumX=0,sumY=0,weight=0;
    for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){
      const nx=Math.max(0,Math.min(cols-1,x+ox)),ny=Math.max(0,Math.min(rows-1,y+oy));
      const w=(ox===0&&oy===0)?3:1,index=(ny*cols+nx)*2;
      sumX+=vectors[index]*w;sumY+=vectors[index+1]*w;weight+=w;
    }
    const index=(y*cols+x)*2;
    smooth[index]=sumX/weight;smooth[index+1]=sumY/weight;
  }
  return {vectors:smooth,cols,rows,cell};
}
function arWarpedPair(pair,amount,output,opacity){
  const width=428,height=926,flow=pair.flow,field=flow.vectors;
  const source=pair.source,target=pair.target;
  const read=(pixels,x,y,k)=>{
    const xx=Math.max(0,Math.min(width-1,Math.round(x)));
    const yy=Math.max(0,Math.min(height-1,Math.round(y)));
    return pixels[(yy*width+xx)*4+k];
  };
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const gridX=Math.min(flow.cols-2,x/flow.cell),gridY=Math.min(flow.rows-2,y/flow.cell);
    const ix=Math.floor(gridX),iy=Math.floor(gridY),u=gridX-ix,v=gridY-iy;
    const j=(iy*flow.cols+ix)*2,jR=j+2,jB=j+flow.cols*2,jBR=jB+2;
    // The six Figma stages already share their external sheet registration.
    // Feature matching is unreliable on the reflective foil, so only the
    // interiors of the four cavities may move. The outer frame stays pinned.
    const cavities=[[144,330],[285,330],[144,623],[285,623]];
    let region=0;
    for(const [cx,cy] of cavities){
      const rx=(x-cx)/57,ry=(y-cy)/132,radial=rx*rx+ry*ry;
      if(radial>=1)continue;
      const falloff=(1-radial)*(1-radial);
      if(falloff>region)region=falloff;
    }
    const rawX=(field[j]*(1-u)+field[jR]*u)*(1-v)+(field[jB]*(1-u)+field[jBR]*u)*v;
    const rawY=(field[j+1]*(1-u)+field[jR+1]*u)*(1-v)+(field[jB+1]*(1-u)+field[jBR+1]*u)*v;
    const vx=Math.max(-7,Math.min(7,rawX))*region;
    const vy=Math.max(-7,Math.min(7,rawY))*region;
    const srcX=x-vx*amount,srcY=y-vy*amount;
    const dstX=x+vx*(1-amount),dstY=y+vy*(1-amount);
    const sa=read(source,srcX,srcY,3)*(1-amount);
    const da=read(target,dstX,dstY,3)*amount,total=sa+da;
    const k=(y*width+x)*4;
    if(total<.5){output[k]=0;output[k+1]=0;output[k+2]=0;output[k+3]=0;continue;}
    for(let channel=0;channel<3;channel++){
      output[k+channel]=(read(source,srcX,srcY,channel)*sa+read(target,dstX,dstY,channel)*da)/total;
    }
    output[k+3]=total*opacity;
  }
}
// Figma ellipse masks 786:227/228/229/230, translated from the
// shared left-bottom stack origin (-2567,3285) to the AR artboard (47.5,145).
// Keep the plastic sheet outside these four capsule domes pixel-identical.
// Absolute ellipse x positions: -2541 and -2402; base x: -2573 => AR x: 79.5, 218.5.
const arCapsuleOvals=[
  [79.5,199,129,276],[218.5,199,129,276],
  [79.5,496,129,276],[218.5,496,129,276]
];
function arCapsuleMask(){
  const mask=new Uint8Array(428*926);
  for(const [left,top,w,h] of arCapsuleOvals){
    const cx=left+w/2,cy=top+h/2,rx=w/2,ry=h/2;
    for(let y=Math.max(0,Math.floor(top));y<Math.min(926,Math.ceil(top+h));y++){
      for(let x=Math.max(0,Math.floor(left));x<Math.min(428,Math.ceil(left+w));x++){
        const nx=(x+.5-cx)/rx,ny=(y+.5-cy)/ry;
        const dist=Math.sqrt(nx*nx+ny*ny);
        // A two-pixel feather prevents a visible sharp seam at the dome rim.
        const feather=Math.max(0,Math.min(1,(1-dist)*Math.min(rx,ry)/2));
        const i=y*428+x;
        mask[i]=Math.max(mask[i],Math.round(feather*255));
      }
    }
  }
  return mask;
}
async function morphArBlister(){
  try{
    const imgs=await Promise.all([
      A.arOverlayFoilStates[0],A.arOverlayFoilStates[2],A.arOverlayFrontStates[0],A.arOverlayFrontStates[1]
    ].map(loadArMorphAsset));
    if(s.page!=='arOpen')return;
    const foil=stage.querySelector('.ar-foil-morph');
    const plastic=stage.querySelector('.ar-front-morph');
    if(!foil||!plastic)return;
    // Exact Figma absolute positions of 784:217/216/215, 784:218/219/220
    // translated from shared origin (-2567,3285) to (47.5,145).
    const foilRects=[
      [51.55,140.363,328.482,693.166],
      [47.523,155,327,660]
    ];
    const plasticRects=[
      [47.523,135,333.845,703.892],
      [52.523,-80,329,1133]
    ];
    const domeMask=arCapsuleMask();
    const layers=[
      {canvas:foil,staticCanvas:stage.querySelector('.ar-foil-static'),
        images:imgs.slice(0,2),rects:foilRects,opacity:1},
      {canvas:plastic,staticCanvas:stage.querySelector('.ar-front-static'),
        images:imgs.slice(2,4),rects:plasticRects,opacity:.7}
    ].map(layer=>{
      if(!layer.staticCanvas)throw new Error('Missing fixed AR sheet canvas');
      const ctx=layer.canvas.getContext('2d');
      const samples=layer.images.map((im,i)=>
        arPlacedFrame(im,layer.rects[i]).getContext('2d').getImageData(0,0,428,926).data);
      // Paint the original sheet exactly once OUTSIDE the four Figma ovals.
      // Its alpha is zero INSIDE so that a torn oval can become a real hole.
      const staticCtx=layer.staticCanvas.getContext('2d');
      const staticPixels=staticCtx.createImageData(428,926);
      for(let pixel=0;pixel<domeMask.length;pixel++){
        const k=pixel*4,initial=samples[0],retain=1-domeMask[pixel]/255;
        staticPixels.data[k]=initial[k];
        staticPixels.data[k+1]=initial[k+1];
        staticPixels.data[k+2]=initial[k+2];
        staticPixels.data[k+3]=Math.round(initial[k+3]*retain*layer.opacity);
      }
      staticCtx.putImageData(staticPixels,0,0);
      return {...layer,ctx,samples,pixels:ctx.createImageData(428,926),
        pair:{source:samples[0],target:samples[1],flow:arCreaseFlow(samples[0],samples[1])}};
    });
    function renderProgress(p){
      for(const layer of layers){
        arWarpedPair(layer.pair,p,layer.pixels.data,layer.opacity);
        // No pixel outside the original four Figma ovals is ever animated.
        // Avoid a second semi-transparent sheet covering the fixed background.
        const out=layer.pixels.data;
        for(let pixel=0;pixel<domeMask.length;pixel++){
          out[pixel*4+3]=Math.round(out[pixel*4+3]*domeMask[pixel]/255);
        }
        layer.ctx.putImageData(layer.pixels,0,0);
      }
    }
    renderProgress(0);
    for(const layer of layers){
      layer.staticCanvas.style.opacity='1';
      layer.canvas.style.opacity='1';
    }
    stage.querySelectorAll('.ar-original-foil,.ar-original-clear').forEach(n=>n.style.opacity='0');
    let begin=null;
    function step(time){
      if(s.page!=='arOpen')return;
      if(begin===null)begin=time;
      const t=Math.min((time-begin)/240,1);
      // ONE progression clock for both surfaces, from intact to final; no intermediate asset.
      const p=1-Math.pow(1-t,3);
      renderProgress(p);
      if(t<1)arMorphFrame=requestAnimationFrame(step);
      else if(s.page==='arOpen')runArDollDrop();
    }
    window.DCD_CAMPAIGN_AUDIO?.burst('ar');
    arMorphFrame=requestAnimationFrame(step);
  }catch(error){
    console.error('[DCD] AR start/end images unavailable:',error);
    // Do not animate a different set of images or silently skip to a fall.
  }
}
// Tablet only: normalize the camera BEFORE the shared display / inference video.
// A single portrait stream keeps matte, landmarks, warp and hand tracking aligned.
let tabletCamera=null;
function stopTabletCamera(){
 const p=tabletCamera;tabletCamera=null;if(!p)return;
 cancelAnimationFrame(p.raf);clearTimeout(p.timeout);
 p.stream?.getTracks().forEach(t=>t.stop());
 p.source.pause();p.source.srcObject=null;p.source.remove();
}
function tabletCameraStream(raw){
 if(!tabletDevice())return raw;
 if(tabletCamera?.raw===raw)return tabletCamera.stream;
 stopTabletCamera();
 const canvas=document.createElement('canvas');
 if(typeof canvas.captureStream!=='function')return raw;
 const ctx=canvas.getContext('2d',{alpha:false});
 if(!ctx)return raw;
 canvas.width=720;canvas.height=1280;
 const source=document.createElement('video');
 source.muted=true;source.autoplay=true;source.playsInline=true;
 source.setAttribute('playsinline','');source.setAttribute('aria-hidden','true');
 source.style.cssText='position:fixed;left:-8px;top:-8px;width:1px;height:1px;opacity:.001;pointer-events:none';
 document.body.appendChild(source);source.srcObject=raw;
 let stream;
 try{stream=canvas.captureStream(30);}catch(error){source.srcObject=null;source.remove();return raw;}
 const p={raw,stream,source,raf:0,timeout:0,painted:false};
 tabletCamera=p;
 const fallback=()=>{
   if(tabletCamera!==p)return;
   const video=stage.querySelector('.ar-camera-video');
   if(video&&video.srcObject===stream){video.srcObject=raw;video.play().catch(()=>{});}
   stopTabletCamera();
 };
 const draw=()=>{
   if(tabletCamera!==p)return;
   p.raf=requestAnimationFrame(draw);
   if(source.readyState<2||!source.videoWidth||!source.videoHeight)return;
   const w=source.videoWidth,h=source.videoHeight;
   // The stage is -90 degrees under landscape lock. Rotate a landscape
   // capture +90 degrees in its portrait-local coordinates, not the UI.
   // A native portrait capture is already normalized; never rotate twice.
   const turn=w>h;
   const cw=turn?h:w,ch=turn?w:h;
   const factor=Math.min(1,1280/Math.max(cw,ch));
   const tw=Math.max(2,Math.round(cw*factor/2)*2),th=Math.max(2,Math.round(ch*factor/2)*2);
   if(canvas.width!==tw||canvas.height!==th){canvas.width=tw;canvas.height=th;}
   ctx.setTransform(1,0,0,1,0,0);
   ctx.translate(tw/2,th/2);
   if(turn)ctx.rotate(Math.PI/2);
   ctx.drawImage(source,-(turn?th:tw)/2,-(turn?tw:th)/2,turn?th:tw,turn?tw:th);
   p.painted=true;
 };
 p.timeout=setTimeout(()=>{const v=stage.querySelector('.ar-camera-video');if(!p.painted||(v&&v.srcObject===stream&&v.readyState<2))fallback();},2500);
 source.play().catch(()=>fallback());
 draw();
 return stream;
}
function stopArCamera(){window.DCD_AR_FLOW?.stop();stopTabletCamera();if(arCameraStream){arCameraStream.getTracks().forEach(track=>track.stop());arCameraStream=null;}arCameraReady=false;}
window.addEventListener('pagehide',stopArCamera);
function attachArCamera(){
 const video=stage.querySelector('.ar-camera-video');
 if(!video||!arCameraStream||s.page!=='arFace')return;
 const input=tabletCameraStream(arCameraStream);
 if(video.srcObject!==input)video.srcObject=input;
 // Do not gate MediaPipe startup behind the play() Promise. Some mobile
 // browsers delay its resolution even with a live, granted camera stream;
 // the old code then showed POSITION YOUR FACE HERE forever.
 window.DCD_AR_FLOW?.mount(stage,video);
 window.DCD_AR_FLOW?.start(video);
 if(video.paused){
   video.play().catch(error=>console.warn('[DCD AR] Camera playback:',error));
 }
}
function finishArIfReady(){if(s.page==='arOpen'&&arDropFinished){setPage('arFace');attachArCamera();}}
let arCameraRequest=null;
async function askArCamera(){
  arCameraError='';
  if(!navigator.mediaDevices?.getUserMedia){
    arCameraError='Camera unavailable';
    window.DCD_AR_FLOW?.cameraError?.(arCameraError);
    return;
  }
  // A permission previously granted to this origin is reused by the browser.
  // Never request a second stream if a live camera already exists; requesting
  // again can stall a mobile browser or produce overlapping camera tracks.
  const live=arCameraStream?.getVideoTracks().some(t=>t.readyState==='live');
  if(live){arCameraReady=true;attachArCamera();finishArIfReady();return;}
  if(arCameraRequest)return arCameraRequest;
  arCameraRequest=(async()=>{
    try{
      const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'user'},width:{ideal:tabletDevice()?720:1280},height:{ideal:tabletDevice()?1280:720},frameRate:{ideal:30,max:30}}});
      if(!['ar','arOpen','arFace'].includes(s.page)){
        stream.getTracks().forEach(t=>t.stop());
        return;
      }
      arCameraStream=stream;
      arCameraReady=true;
      stream.getVideoTracks().forEach(track=>track.addEventListener('ended',()=>{
        if(arCameraStream!==stream)return;
        arCameraReady=false;
        window.DCD_AR_FLOW?.cameraError?.('CAMERA CONNECTION LOST');
      },{once:true}));
      attachArCamera();
      finishArIfReady();
    }catch(error){
      if(!['ar','arOpen','arFace'].includes(s.page))return;
      arCameraError=error?.name||'Camera unavailable';
      window.DCD_AR_FLOW?.cameraError?.(arCameraError);
      console.warn('[DCD AR] Camera access:',error);
    }finally{arCameraRequest=null;}
  })();
  return arCameraRequest;
}
function runArDollDrop(){
  if(s.page!=='arOpen')return;
  const pack=stage.querySelector('.ar-pack-front');
  const nodes=[...(pack?.querySelectorAll('.ar-pack-doll')||[])];
  const slots=[[97.915,210.083],[240.590,210.083],[97.915,505.745],[240.094,505.745]];
  if(nodes.length!==4){arDropFinished=true;finishArIfReady();return;}

  // Use a dedicated isolated layer BEHIND the entire pack/foil composite.
  // Reparent the same rendered canvases (no cloned dolls or new assets).
  // The floor is y=926: targets beyond 1120 guarantee complete exit.
  const dropLayer=document.createElement('div');
  dropLayer.className='ar-doll-drop-behind';
  stage.insertBefore(dropLayer,stage.querySelector('.ar-pack-flip'));
  const random=(min,max)=>min+Math.random()*(max-min);
  const bodies=nodes.map((node,i)=>{
    const [x,y]=slots[i];
    node.classList.remove('ar-pack-doll');
    node.classList.add('ar-falling-doll','ar-falling-'+i);
    dropLayer.appendChild(node);
    Object.assign(node.style,{
      left:'0px',top:'0px',width:FIGMA_PACK_DOLL.width+'px',
      height:FIGMA_PACK_DOLL.height+'px',opacity:'1',
      transformOrigin:'50% 72%',animation:'none',pointerEvents:'none',
      transform:'translate('+x+'px,'+y+'px) rotate(0deg) scale(1)'
    });
    return {
      node,x,y,
      targetX:x+random(-85,85),
      targetY:1130+random(0,90),
      angle:random(-190,190),
      stagger:i*85+random(0,40),
      sway:random(-27,27)
    };
  });

  // Children stay inside the same z-index:1 stacking context throughout the
  // entire descent. The foil's z-index:3 cannot be undercut by child z-index.
  bodies.forEach(b=>{b.node.style.zIndex='auto';});
  let start=null;
  function frame(now){
    if(s.page!=='arOpen')return;
    if(start===null)start=now;
    const elapsed=now-start;
    const fallDuration=1920;
    for(const b of bodies){
      const progress=Math.max(0,Math.min(1,(elapsed-b.stagger)/(fallDuration-b.stagger)));
      // The dolls accelerate continuously from their actual blister slots
      // until their entire silhouettes have crossed below y=926.
      const fall=progress*progress;
      const tumble=1-Math.pow(1-progress,2);
      const x=b.x+(b.targetX-b.x)*fall+Math.sin(Math.PI*progress)*b.sway;
      const y=b.y+(b.targetY-b.y)*fall-
        Math.sin(Math.PI*progress)*10*(1-progress);
      b.node.style.transform='translate('+x+'px,'+y+'px) rotate('+(b.angle*tumble)+'deg) scale('+(1-.18*progress)+')';
    }
    if(elapsed<fallDuration)arDropFrame=requestAnimationFrame(frame);
    else{dropLayer.remove();arDropFinished=true;finishArIfReady();}
  }
  arDropFrame=requestAnimationFrame(frame);
}
let arHandoffActive=false;
// Copy a rendered canvas into its matching clone. cloneNode() itself does
// not preserve bitmap pixels, so figures would otherwise disappear mid-flight.
function copyRenderedCanvases(source,copy){
  const original=[...source.querySelectorAll('canvas')],replacement=[...copy.querySelectorAll('canvas')];
  original.forEach((c,i)=>{
    const dest=replacement[i];if(!dest)return;
    dest.width=c.width;dest.height=c.height;
    try{dest.getContext('2d')?.drawImage(c,0,0);}catch(error){console.warn('[DCD] AR handoff canvas:',error);}
  });
}
function tabletDevice(){
 const ua=navigator.userAgent;
 return /iPad/i.test(ua)||(/Macintosh/i.test(ua)&&navigator.maxTouchPoints>1)||(/Android/i.test(ua)&&!/Mobile/i.test(ua));
}
function phoneDevice(){
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||
    (navigator.maxTouchPoints>1&&/Macintosh/i.test(navigator.userAgent));
}
async function beginAr(){
  if(arHandoffActive||!['15','16'].includes(s.page))return;
  window.DCD_CONSENT_AUDIO?.yes?.();
  window.DCD_AR_FLOW?.bridgeWhisper?.(.025,2.8);
  arHandoffActive=true;
  arDropFinished=false;arCameraReady=false;arCameraError='';
  [A.arOverlayFoilStates[0],A.arOverlayFoilStates[2],A.arOverlayFrontStates[0],A.arOverlayFrontStates[1]]
    .forEach(src=>loadArMorphAsset(src).catch(()=>{}));
  const webPage=s.page;
  s.arReturnPage=webPage;
  s.arPackOpened=false;
  save();
  const oldPack=stage.querySelector('.new-pack-assembly');
  const oldScene=stage.querySelector('.scene-content');
  if(!oldPack||!oldScene){setPage('ar');arHandoffActive=false;return;}
  // A viewport-level overlay is independent of either scene's native 874×428
  // or 428×926 coordinate system. No current animation or figures are modified.
  const originalRect=oldPack.getBoundingClientRect();
  const oldStageLeft=stage.style.left,oldStageTop=stage.style.top;
  const oldChrome=document.querySelector('#desktop-phone-chrome');
  const oldPhoneScale=oldChrome?new DOMMatrixReadOnly(getComputedStyle(oldChrome).transform).a:scale;
  const wrapper=document.createElement('div');
  wrapper.className='dcd-ar-handoff';
  wrapper.setAttribute('aria-hidden','true');
  const oldLayer=document.createElement('div');
  oldLayer.className='dcd-ar-old-page page-'+webPage;
  oldLayer.style.setProperty('--dcd-old-scale',String(scale));
  const sceneCopy=oldScene.cloneNode(true);
  if(phoneDevice()){
    oldLayer.classList.add('mobile-bleed');
    for(const prop of ['--bleed-x','--bleed-y','--bleed-rot-x','--bleed-rot-y','--ticker-rot-top','--ticker-rot-height'])oldLayer.style.setProperty(prop,stage.style.getPropertyValue(prop));
  }
  copyRenderedCanvases(oldScene,sceneCopy);
  // The outgoing WEB15/16 scene may already be displayed in a portrait
  // phone's landscape wrapper. Clone that same visual geometry into the
  // handoff overlay; do not snap it into the old flat landscape strip.
  if(mobilePortraitLandscape()){
    oldLayer.classList.add('mobile-portrait');
    const visual=document.createElement('div');
    visual.className='rotate-preview';
    visual.appendChild(sceneCopy);
    oldLayer.appendChild(visual);
  }else oldLayer.appendChild(sceneCopy);
  if(!phoneDevice()){
    oldLayer.classList.add('desktop-mockup');
    oldLayer.style.left=oldStageLeft;oldLayer.style.top=oldStageTop;
    for(const prop of ['--desk-x','--desk-y','--desk-notch-x','--desk-notch-y','--desk-radius'])oldLayer.style.setProperty(prop,stage.style.getPropertyValue(prop));
  }
  sceneCopy.querySelector('.new-pack-assembly')?.remove();
  // The outgoing prescription fades away with its screen.
  // Keep the incoming title inside the AR stage, not in a separate layer.
  wrapper.appendChild(oldLayer);
  // Transfer the EXACT visible blister node, including the four already
  // rendered canvases. No duplicate object may enter from another position.
  // The outgoing scene is a separate snapshot without this original pack.
  const flying=oldPack;
  flying.classList.add('dcd-ar-flying-pack');
  flying.style.left=originalRect.left+'px';
  flying.style.top=originalRect.top+'px';
  wrapper.appendChild(flying);
  document.body.appendChild(wrapper);
  // Do not expose the ordinary blue stage or viewport background while
  // neither the old nor the new gradient is visible.
  const view=document.querySelector('#viewport');
  view.classList.add('dcd-ar-warm-bridge');
  // The old landscape copy covers the newly mounted portrait AR stage.
  // On desktop the AR stage begins rotated into that same landscape viewport.
  setPage('ar');
  const nativeTransform=stage.style.transform;
  const nativeLeft=stage.style.left,nativeTop=stage.style.top;
  const nativeChromeTransform=view.querySelector('#desktop-phone-chrome')?.style.transform;
  const mobile=phoneDevice();
  const sw=Math.min(view.clientWidth/874,view.clientHeight/428);
  // Fit the AR PORTRAIT design to the actual landscape viewport while turned
  // sideways. This is intentionally different from its upright portrait fit:
  // the blister must finish growing during the flight, and the desktop
  // screen-turn must interpolate the two real viewport-relative scales.
  const landscapeArScale=mobile?Math.min(view.clientWidth/926,view.clientHeight/428):Math.min(Math.max(1,view.clientWidth-24)/(448*2870/1357),Math.max(1,view.clientHeight-24)/448);
  // Same physical phone scale as the outgoing landscape frame; the AR
  // content has its own uniform fit, as in the final portrait view.
  const portraitPhoneScale=Math.min(Math.max(1,view.clientWidth-24)/448,Math.max(1,view.clientHeight-24)/(448*2870/1357));
  const portraitContentFit=scale/portraitPhoneScale;
  const turnScale=mobile?landscapeArScale:oldPhoneScale;
  const turnContentScale=mobile?landscapeArScale:turnScale*portraitContentFit;
  // The safe-area translation lives INSIDE the rotation and phone scale.
  // This makes the stage and the bezel a single rigid coordinate system at
  // every interpolated frame, rather than two independent screen translations.
  const phonePose=(angle,z)=>'translate(-50%,-50%) rotate('+angle+'deg) scale('+z+')';
  const stagePose=(angle,z)=>phonePose(angle,z)+' translateY(21px) scale('+portraitContentFit+')';
  const sidewaysPortraitTransform=mobile?'translate(-50%,-50%) rotate(-90deg) scale('+turnContentScale+')':stagePose(-90,turnScale);
  const centeredNativeTransform=mobile?nativeTransform:stagePose(0,portraitPhoneScale);
  const sidewaysChromeTransform=phonePose(-90,turnScale);
  const uprightChromeTransform=phonePose(0,portraitPhoneScale);
  if(!mobile){
    stage.style.left='50%';stage.style.top='50%';
    stage.style.transform=sidewaysPortraitTransform;
    const chrome=view.querySelector('#desktop-phone-chrome');if(chrome)chrome.style.transform=sidewaysChromeTransform;
  }
  stage.style.opacity='1';
  stage.classList.add('dcd-ar-handoff-stage');
  const incomingPack=stage.querySelector('.ar-pack-flip');
  if(incomingPack)incomingPack.style.opacity='0';
  // Prevent the separate default AR-entry animation from replaying when
  // the handoff class is removed; otherwise the blister snaps and flips again.
  ['.ar-pack-flip','.ar-orange-background','.ar-headline'].forEach(selector=>{
    const el=stage.querySelector(selector);
    if(el)el.style.setProperty('animation','none','important');
  });
  const incomingHeading=stage.querySelector('.ar-headline');
  if(incomingHeading)incomingHeading.style.opacity='0';
  // Keep the portrait AR gradient invisible through blister flight and
  // desktop screen rotation; reveal only when orientation has settled.
  const incomingGradient=stage.querySelector('.ar-orange-background');
  if(incomingGradient)incomingGradient.style.opacity='1';
  const target=stage.querySelector('.ar-intact-clear')?.getBoundingClientRect();
  if(!target){
    if(incomingPack)incomingPack.style.opacity='1';
    stage.classList.remove('dcd-ar-handoff-stage');
    stage.style.opacity='1';stage.style.transform=nativeTransform;stage.style.left=nativeLeft;stage.style.top=nativeTop;
    const chrome=view.querySelector('#desktop-phone-chrome');if(chrome&&nativeChromeTransform)chrome.style.transform=nativeChromeTransform;
    if(incomingGradient)incomingGradient.style.opacity='1';
    if(incomingHeading)incomingHeading.style.opacity='1';
    view.classList.remove('dcd-ar-warm-bridge');
    wrapper.remove();arHandoffActive=false;return;
  }
  const centerX=originalRect.left+originalRect.width/2,centerY=originalRect.top+originalRect.height/2;
  // Fixed-position clone is anchored at the original pack's screen top-left.
  // Its transform origin must match this anchor, otherwise scaling instantly
  // shifts the entire blister when the animation begins.
  const baseX=originalRect.left,baseY=originalRect.top;
  const dstX=target.left+target.width/2,dstY=target.top+target.height/2;
  // The source blister is already rotated +90 degrees on a portrait-locked
  // phone by the shared WEB04–16 wrapper. Use its REAL on-screen bounds:
  // projected width = native HEIGHT * scale, not native width * scale.
  // Otherwise the flying copy is born at a different size and angle and
  // looks like a second blister arriving from above.
  const sourceSideways=mobile&&originalRect.width>originalRect.height;
  const startAngle=sourceSideways?90:0;
  const startScale=sourceSideways
    ?originalRect.width/391.108
    :originalRect.width/185.497;
  const sidewaysTarget=!mobile||stage.dataset.orientation==='rotated';
  const finishScale=sidewaysTarget?target.width/391.108:target.width/185.497;
  const finishAngle=sidewaysTarget?-90:0;
  const k=(cx,cy,angle,size)=>{
    // Keep the rendered pack CENTER exactly on the interpolated screen center.
    // With transform-origin: 0 0, calculate the rotated/scaled offset of
    // the local center rather than mixing top-left and center coordinates.
    const radians=angle*Math.PI/180,cos=Math.cos(radians),sin=Math.sin(radians);
    const halfW=185.497/2,halfH=391.108/2;
    const x=size*(halfW*cos-halfH*sin),y=size*(halfW*sin+halfH*cos);
    return 'translate('+(cx-baseX-x)+'px,'+(cy-baseY-y)+'px) rotate('+angle+'deg) scale('+size+')';
  };
  // Use a single continuous pack scale interpolation, shared by every
  // nested doll canvas. Never magnify the pack independently at mid-flight:
  // the old 1.18× / 2.05× / 1.08× values caused the visible size jump.
  const mix=(a,b,t)=>a+(b-a)*t;
  const flightFrames=[0,.22,.51,.80,1].map(t=>({
    offset:t,
    transform:k(
      mix(centerX,dstX,t),
      mix(centerY,dstY,t),
      mix(startAngle,finishAngle,t),
      mix(startScale,finishScale,t)
    ),
    opacity:1
  }));
  // Position the SAME visible pack at its exact current screen pose before
  // animation starts. First paint is identical to the old pack (no entrance).
  flying.style.transform=flightFrames[0].transform;
  const flight=flying.animate(flightFrames,{
    duration:1420,easing:'cubic-bezier(.28,.03,.25,1)',fill:'forwards'
  });
  // Let the landscape gradient simply dissolve. No gradient rotation,
  // transform or scaling; the blister alone continues its established flight.
  oldLayer.querySelectorAll('.new-orange-gradient').forEach(el=>{
    el.animate([{opacity:1},{opacity:0}],
      {duration:700,easing:'ease-in-out',fill:'forwards'});
  });
  oldLayer.animate([{opacity:1},{opacity:0}],
    {duration:940,easing:'ease-in-out',fill:'forwards'});
  try{
    // The AR pack is already at its final native Figma coordinates behind the
    // flying object. Replace only at arrival, without a mid-flight asset snap.
    await flight.finished;
    // Match the actual rendered dose-label positions at the handoff boundary.
    // Figma/native box math agrees to ~0.001px, but CSS font rasterization and
    // viewport transforms can produce a visible difference. Apply an offset to
    // the incoming label only when measured screen rectangles disagree.
    const outgoingDose=flying.querySelector('.new-pack-dose');
    const incomingDose=stage.querySelector('.ar-pack-dose');
    if(outgoingDose&&incomingDose){
      const from=outgoingDose.getBoundingClientRect();
      const to=incomingDose.getBoundingClientRect();
      const dx=(from.left+from.width/2)-(to.left+to.width/2);
      const dy=(from.top+from.height/2)-(to.top+to.height/2);
      const gap=Math.hypot(dx,dy);
      if(gap>0.5&&gap<20){
        // Invert the AR stage's screen-space rotation and scale. The resulting
        // local offset stays attached to the blister during the screen turn.
        const m=new DOMMatrixReadOnly(getComputedStyle(stage).transform);
        const det=m.a*m.d-m.b*m.c;
        if(Math.abs(det)>1e-6){
          const localX=(m.d*dx-m.c*dy)/det;
          const localY=(-m.b*dx+m.a*dy)/det;
          incomingDose.style.translate=localX+'px '+localY+'px';
        }
      }
      console.debug('[DCD AR] dose handoff screen offset (px)',{dx,dy,gap});
    }
    // The entire sideways AR screen is visible before desktop rotation.
    if(incomingGradient)incomingGradient.style.opacity='1';
    if(incomingPack)incomingPack.style.opacity='1';
    stage.style.opacity='1';
    const disappear=flying.animate([{opacity:1},{opacity:0}],
      {duration:220,easing:'ease-out',fill:'forwards'});
    await disappear.finished;
    flying.style.visibility='hidden';
    if(!mobile){
      // Desktop only: rotate the actual AR stage as ONE complete screen.
      const chrome=view.querySelector('#desktop-phone-chrome');
      // One physical assembly: both children keep fixed local coordinates.
      // Only their common parent animates; no independent transform tracks.
      const rig=document.createElement('div');
      rig.className='dcd-desktop-turn-rig';
      rig.style.transform=sidewaysChromeTransform;
      view.insertBefore(rig,chrome||stage);
      rig.appendChild(stage);
      if(chrome)rig.appendChild(chrome);
      stage.style.left='50%';stage.style.top='50%';
      stage.style.transform='translate(-50%,-50%) translateY(21px) scale('+portraitContentFit+')';
      if(chrome)chrome.style.transform='translate(-50%,-50%)';
      let rotation;
      try{
        rotation=rig.animate([
          {transform:sidewaysChromeTransform},
          {transform:uprightChromeTransform}
        ],{duration:800,easing:'cubic-bezier(.25,.7,.25,1)',fill:'forwards'});
        await rotation.finished;
      }finally{
        // Reparent before cancelling so the final paint is the native pose.
        if(chrome){view.insertBefore(chrome,rig);chrome.style.transform=nativeChromeTransform;}
        view.insertBefore(stage,rig);
        stage.style.left=nativeLeft;stage.style.top=nativeTop;stage.style.transform=nativeTransform;
        rotation?.cancel();
        rig.remove();
      }
    }
    stage.style.transform=nativeTransform;
  }catch(error){console.warn('[DCD] AR transition:',error);}
  finally{
    if(incomingPack)incomingPack.style.opacity='1';
    if(incomingGradient)incomingGradient.style.opacity='1';
    if(incomingHeading)incomingHeading.style.opacity='1';
    stage.style.left=nativeLeft;stage.style.top=nativeTop;stage.style.transform=nativeTransform;stage.style.opacity='1';
    const chrome=view.querySelector('#desktop-phone-chrome');if(chrome)chrome.style.transform=nativeChromeTransform;
    // The finished pack is already at its destination. Do not replay the
    // AR's standalone "arrive from above" animation after handoff completes.
    stage.classList.add('dcd-ar-arrived');
    stage.classList.remove('dcd-ar-handoff-stage');
    wrapper.remove();
    view.classList.remove('dcd-ar-warm-bridge');
    arHandoffActive=false;
    if(mobile)fit();
    if(mobile&&window.innerWidth>window.innerHeight){
      // AR remains portrait. A physical orientation change naturally refits.
      stage.classList.add('dcd-ar-await-portrait');
    }
  }
}
function openArPack(){
  if(s.page!=='ar'||arHandoffActive)return;
  // On some mobiles the internal AR button stops propagation: unlock sound
  // directly from THIS real user click, before the camera permission prompt.
  window.DCD_CAMPAIGN_AUDIO?.gesture();
  window.DCD_WEB_SFX?.unlock();
  s.arPackOpened=true;
  save();
  // Must be called from the user click itself to satisfy browser camera
  // activation policy. Never request permission merely on entering AR.
  window.DCD_CONSENT_AUDIO?.open?.();
  window.DCD_AR_FLOW?.bridgeWhisper?.(.065,2.0);
  window.DCD_STIGMA_VOICES?.prime?.();
  askArCamera();
  setPage('arOpen','opening');
  morphArBlister();
}
// Match the actual glyph bounds of the loaded font to the original checkbox center.
// Measure in native layout coordinates, independent of stage rotation and zoom.
const prescriptionTextMeasure=document.createElement('canvas').getContext('2d');
function alignPrescriptionLabels(){
 if(!prescriptionTextMeasure)return;
 for(const label of stage.querySelectorAll('.new-options label')){
   const span=label.querySelector(':scope > span'),box=label.querySelector('input');
   if(!span||!box)continue;
   let probe=span.querySelector('.label-baseline-probe');
   if(!probe){probe=document.createElement('i');probe.className='label-baseline-probe';probe.setAttribute('aria-hidden','true');span.appendChild(probe);}
   const f=getComputedStyle(span);
   prescriptionTextMeasure.font=f.fontWeight+' '+f.fontSize+' '+f.fontFamily;
   const m=prescriptionTextMeasure.measureText(span.textContent);
   if(!Number.isFinite(m.actualBoundingBoxAscent)||!Number.isFinite(m.actualBoundingBoxDescent))continue;
   const center=box.offsetTop+box.offsetHeight/2;
   const glyphCenter=span.offsetTop+probe.offsetTop+(m.actualBoundingBoxDescent-m.actualBoundingBoxAscent)/2;
   span.style.setProperty('--label-align-y',(center-glyphCenter).toFixed(3)+'px');
 }
}
document.fonts?.addEventListener('loadingdone',alignPrescriptionLabels);
function render(){
 fit();stage.className='stage page-'+s.page+' phase-'+s.phase;
 stage.dataset.mobileLandscape=String(mobilePortraitLandscape());
 let h='';if(s.page==='reel0')h=reelStackMarkup();
  else if(s.page==='00'||s.page==='01')h=introMarkup(s.page);else if(s.page==='02')h=resultMarkup();else if(s.page==='03'){
 // Preserve the actual workbench interaction in the portrait-locked phone:
 // its preview is the same WEB04 scene, rotated only within the existing
 // portrait stage to fit the phone, not a static photo or a disabled overlay.
 // This scene must stay interactive after the three instruction blinks.
 h='<div class="rotate-preview">'+workbenchMarkup(s.phase==='waiting').replace(/<div class="lay doto[^"]*"[^>]*>[\s\S]*?<\/div>/g,'')+'</div>'+
   (s.phase==='ready'?text('ROTATE YOUR PHONE',73,554,292,44,'doto guide-blink rotate-guide'):'');
}else if(s.page==='workbench'){warmPackingAssets();h=workbenchMarkup();}else if(['08a','08b','09','10','11'].includes(s.page))h=packingMarkup();else if(['12','13','14','14done','15','16'].includes(s.page))h=newPrescriptionMarkup();else if(['ar','arOpen','arFace'].includes(s.page))h=arMarkup();
stage.innerHTML=mobilePortraitLandscape()
 ?'<div class="rotate-preview"><div class="scene-content">'+h+'</div></div>'
 :(dimensions()[0]===874?'<div class="scene-content">'+h+'</div>':h);alignPrescriptionLabels();if(['12','13'].includes(s.page))document.fonts?.ready.then(alignPrescriptionLabels);if(['reel0','00','01','02'].includes(s.page)&&window.DCDFigmaGlass)window.DCDFigmaGlass.render(stage);drawFigures();startNewTickers();const packHand=stage.querySelector('.pack-guide-hand');
if(packHand){
  // The workbench re-renders after injections; keep the animation clock
  // independent of each newly created DOM image.
  const elapsed=Math.max(0,Date.now()-(s.packGuideHandStartedAt||Date.now()));
  packHand.style.setProperty('animation-delay',(-elapsed)+'ms','important');
  const endHand=()=>{
    if(s.packGuideHandFinished||!s.packGuideHandStartedAt)return;
    if(Date.now()-s.packGuideHandStartedAt<PACK_HAND_TOTAL_MS)return;
    s.packGuideHandFinished=true;save();
    stage.querySelector('.pack-guide-hand')?.remove();
  };
  packHand.addEventListener('animationend',endHand,{once:true});
  setTimeout(endHand,Math.max(0,PACK_HAND_TOTAL_MS-elapsed)+40);
}
 const reelProgress=stage.querySelector('.reel-progress-active');
 if(reelProgress){
  const updateReelProgress=()=>{
   if(!reelProgress.isConnected)return;
   const p=window.DCD_CAMPAIGN_AUDIO?.musicProgress?.()||0;
   reelProgress.style.transform='scaleX('+Math.max(0,Math.min(1,p))+')';
   requestAnimationFrame(updateReelProgress);
  };
  updateReelProgress();
 }
 if(s.page==='reel0'){
  const reelScroll=stage.querySelector('.reels-vertical-scroll');
  if(reelScroll){
   let reelAudioScene='reel0';
   const syncReelAudio=()=>{
    const next=reelScroll.scrollTop>=reelScroll.clientHeight*.5?'00':'reel0';
    if(next===reelAudioScene)return;
    reelAudioScene=next;
    window.DCD_CAMPAIGN_AUDIO?.setScene(next);
   };
   reelScroll.addEventListener('scroll',syncReelAudio,{passive:true});
   syncReelAudio();
   // Reel0 stays put until its ENABLE SOUND button is pressed.
  }
 }
 if(s.page==='14')window.DCD_CONSENT_AUDIO?.preload?.();
 if(['15','16'].includes(s.page))window.DCD_CONSENT_AUDIO?.start?.();
 window.DCD_SCENE_AUDIO?.scene?.(s.page);
 if((s.page==='12'||s.page==='13')&&s.phase==='typing'){
   // Match CSS typing: heading 0-.75s, SELECT prompt .42-1.17s,
   // silence, then the eight rows from 1.30 to 3.74s.
   const page=s.page, audio=window.DCD_SCENE_AUDIO;
   audio?.play?.('prescription-typing',{loop:true});
   later(()=>{if(s.page===page&&s.phase==='typing')audio?.stop?.('prescription-typing',.04);},1170);
   later(()=>{if(s.page===page&&s.phase==='typing')audio?.play?.('prescription-typing',{loop:true});},1300);
   later(()=>{if(s.page===page)audio?.stop?.('prescription-typing',.08);},3790);
 }
 if(s.page==='14')bindNewSignature();
 if(s.page==='arFace')attachArCamera();
 stage.querySelectorAll('canvas[data-opening-clock]').forEach(c=>window.DCDOpeningClock.mount(c));
 const animated=stage.querySelector('img.opening-blister-motion');
 if(animated){
   if(s.page==='01'&&s.phase==='rupture'){
     // Keep the first frame on screen until the prefetched GIF is decoded.
     // Prefetch is opportunistic; a slow network must not block a valid pull.
     Promise.race([preloadRuptureGif(),new Promise(resolve=>setTimeout(resolve,300))]).then(()=>beginRuptureGif(animated));
   }else{
     const ready=()=>{if(animated.isConnected)
       animated.classList.remove('opening-blister-awaiting');};
     if(animated.complete&&animated.naturalWidth)ready();
     else animated.addEventListener('load',ready,{once:true});
   }
 }
}
function finishRupture(){
  if(s.page==='01'&&s.phase==='rupture'){
    // Never remove the visible GIF until its final still is already decoded.
    if(!ruptureStillsReady){
      preloadRuptureStills().then(ok=>{
        if(ok&&s.page==='01'&&s.phase==='rupture')finishRupture();
      });
      return;
    }
    // Preserve the painted animation until the decoded final still is actually mounted.
    const last=ruptureStillImages[1];
    if(!last?.naturalWidth){setPage('02');return;}
    const backing=stage.querySelector('.opening-blister-ready,.opening-blister-still');
    const gif=stage.querySelector('.opening-blister-motion');
    if(!backing||!gif){setPage('02');return;}
    last.className='lay opening-blister-still opening-blister-last';last.style.cssText=gif.style.cssText;last.alt='';last.draggable=false;
    gif.after(last);
    if(stage.dataset.mobileBleed==='true'){
      // Update the external bleed while retaining the same source geometry.
      openingBleedImages.set(A.blisterOneShotLast,last);
    }
    videoEnded=true;clearTimers();s.page='02';s.phase='ready';save();
    stage.classList.remove('page-01','phase-rupture');stage.classList.add('page-02','phase-ready');
    window.DCD_CAMPAIGN_AUDIO?.setScene('02');window.DCD_SCENE_AUDIO?.scene?.('02');
    fit();
    stage.insertAdjacentHTML('beforeend',text('CLICK THE PACK TO START',26,828,376,96,'doto guide-blink poster-click-guide')+'<button class="full-hit" data-action="start" aria-label="Start"></button>');
    requestAnimationFrame(()=>requestAnimationFrame(()=>{if(s.page==='02'&&last.isConnected){backing.remove();gif.remove();}}));
    if(rupturePlayUrl){const oldUrl=rupturePlayUrl;rupturePlayUrl=null;requestAnimationFrame(()=>requestAnimationFrame(()=>URL.revokeObjectURL(oldUrl)));}
  }
}
function runIntro(p){setPage(p,'intro');later(()=>{
  if(s.page!==p||s.phase!=='intro')return;
  s.phase=p==='00'?'loop':'guide';
  if(p==='00'){
    // Page 00 only changes its phase styling. Rebuilding the full DOM
    // was restarting the GIF and briefly showing an unrelated frame.
    stage.className='stage page-00 phase-loop';
  }else render();
},M.introMs);}
async function animatePackIntoPrescription(){
  // The same WEB09 foil remains on screen at the ejection endpoint (277,121).
  // Only the transitional overlay is new. All original art and WEB12 geometry
  // stay unchanged; the pack contents remain the four saved figure canvases.
  if(s.page!=='11')return;
  const root=stage.querySelector('.scene-content'),rear=root?.querySelector('.ejecting-pack');
  if(!root||!rear){if(s.page==='11')setPage('12');return;}
  const next=document.createElement('div');
  next.className='pack-flight-next';
  next.innerHTML=newPrescriptionMarkup('12');
  // The transition overlay must not display the effect text early.
  next.querySelector('.new-flow-content')?.setAttribute('hidden','');
  // The front face is animated separately so it does not appear twice.
  const duplicatePack=next.querySelector('.new-pack-assembly');
  if(duplicatePack)duplicatePack.style.visibility='hidden';

  const flight=document.createElement('div');
  flight.className='pack-flight-overlay';
  const front=document.createElement('div');
  front.className='pack-flight-front';
  front.innerHTML=newPackMarkup();
  flight.appendChild(front);
  root.appendChild(next);
  root.appendChild(flight);
  // Stop the finished CSS ejection without rebuilding the existing foil image.
  rear.classList.remove('ejecting-pack');
  rear.classList.add('pack-flight-rear');
  // Preserve the screen position when lifting the foil out of the shifted
  // desktop machinery group into the unshifted prescription flight layer.
  const packagingShift=stage.dataset.desktopMockup==='true'
    ?(parseFloat(stage.style.getPropertyValue('--desk-notch-x'))||0)+(parseFloat(stage.style.getPropertyValue('--desk-x'))||0):0;
  rear.style.left=(277-packagingShift)+'px';
  rear.style.top='121px';
  rear.style.translate='none';
  rear.style.transform='none';
  rear.style.animation='none';
  flight.appendChild(rear);
  // Render the SAME saved doll states on the new front face before it flips in.
  const figures=[...front.querySelectorAll('canvas[data-figure]')];
  await Promise.all(figures.map(c=>{
    const item=s.figures[+c.dataset.figure];
    return window.DCDMorph.draw(c,item.kind,item.value,c.dataset.view||'front');
  }));
  if(s.page!=='11')return;

  const D=1580;
  window.DCD_CAMPAIGN_AUDIO?.whoosh();
  const timing={duration:D,easing:'linear',fill:'forwards'};
  const rearMotion=rear.animate([
    {offset:0,transform:'perspective(1100px) translate3d(0,0,0) rotateZ(0deg) rotateY(0deg) scale(1)',opacity:1},
    {offset:.18,transform:'perspective(1100px) translate3d(12px,-3px,0) rotateZ(-5deg) rotateY(3deg) scale(1.25)',opacity:1},
    {offset:.39,transform:'perspective(1100px) translate3d(30px,-6px,0) rotateZ(-13deg) rotateY(15deg) scale(1.95)',opacity:1},
    {offset:.56,transform:'perspective(1100px) translate3d(10px,0,0) rotateZ(-31deg) rotateY(88deg) scale(2.75)',opacity:0},
    {offset:1,transform:'perspective(1100px) translate3d(10px,0,0) rotateZ(-31deg) rotateY(88deg) scale(2.75)',opacity:0}
  ],timing);
  const frontMotion=front.animate([
    {offset:0,transform:'perspective(1100px) translate(177px,0) rotateZ(-90deg) rotateY(-87deg) scale(2.65)',opacity:0},
    {offset:.47,transform:'perspective(1100px) translate(177px,0) rotateZ(-90deg) rotateY(-87deg) scale(2.65)',opacity:0},
    {offset:.58,transform:'perspective(1100px) translate(177px,0) rotateZ(-82deg) rotateY(-10deg) scale(2.72)',opacity:1},
    {offset:.70,transform:'perspective(1100px) translate(126px,-6px) rotateZ(-44deg) rotateY(0deg) scale(2.1)',opacity:1},
    {offset:.87,transform:'perspective(1100px) translate(-4px,9px) rotateZ(3deg) rotateY(0deg) scale(.94)',opacity:1},
    {offset:.94,transform:'perspective(1100px) translate(0,-3px) rotateZ(-1deg) rotateY(0deg) scale(1.025)',opacity:1},
    {offset:1,transform:'perspective(1100px) translate(0,0) rotateZ(0deg) rotateY(0deg) scale(1)',opacity:1}
  ],timing);
  const nextMotion=next.animate([
    {offset:0,opacity:0},
    {offset:.30,opacity:0},
    {offset:.69,opacity:1},
    {offset:1,opacity:1}
  ],timing);
  await Promise.allSettled([rearMotion.finished,frontMotion.finished,nextMotion.finished]);
  if(s.page==='11')setPage('12');
}
async function beginPacking(){
  // All four dolls are packed: the tray starts moving into the machine.
  window.DCD_WEB_SFX?.play('machine-in');
  // Warm the exact four front-body references while the machine is running,
  // so the WEB12 front face does not stall at the moment of the fast release.
  s.figures.forEach(f=>window.DCDMorph.preload(f.kind,f.value,'front').catch(()=>{}));
  // Keep WEB04 contents alive until they slide into the packaging machine.
  render();s.page='08a';s.phase='sliding';save();stage.className='stage page-08a phase-sliding';
  const pack=stage.querySelector('.workbench-pack');
  if(pack){
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const slide=pack.animate([{translate:'0px 0px'},{translate:'380px 0px'}],{duration:1080,easing:'linear',fill:'forwards'});
    await slide.finished.catch(()=>{});
  }
  if(s.page!=='08a')return;
  setPage('09');
  // One complete isolated machine cycle, including the fading power-down tail.
  // Its ~2.21s length matches the ~2.37s ejection animation.
  window.DCD_WEB_SFX?.play('machine-out');
  // Wait for the foil's actual final ejection frame; do not pause on WEB11.
  const foil=stage.querySelector('.ejecting-pack');
  const ejected=new Promise(resolve=>{
    if(!foil){resolve();return;}
    let done=false;
    const finish=()=>{if(done)return;done=true;resolve();};
    foil.addEventListener('animationend',e=>{
      if(e.target===foil&&e.animationName==='packExtrudeFigma')finish();
    });
    // Browser animationend may be suppressed by background-tab throttling.
    setTimeout(finish,2370);
  });
  await new Promise(resolve=>later(resolve,1130));
  if(s.page!=='09')return;
  s.page='10';save();stage.className='stage page-10 phase-ready';
  await new Promise(resolve=>later(resolve,850));
  if(s.page!=='10')return;
  s.page='11';save();stage.className='stage page-11 phase-ready';
  const label=stage.querySelector('.wave');
  if(label){label.innerHTML=waveText('!!');label.style.left='530px';label.style.top='206px';label.style.width='292px';}
  await ejected;
  if(s.page==='11')await animatePackIntoPrescription();
}

const bottleCore={purple:{x:125,y:86},orange:{x:124,y:187}};
function baseNeedleTip(angle){const radians=angle*Math.PI/180;return{x:281+124.5*Math.sin(radians),y:273.5-124.5*Math.cos(radians)};}
function syringeTipPoint(host){
  const marker=host?.querySelector('.syringe-tip-marker');
  if(!marker)return null;
  const bounds=marker.getBoundingClientRect();
  return localPoint({clientX:bounds.left+bounds.width/2,clientY:bounds.top+bounds.height/2});
}
function bottleTouched(tip){
  if(!tip)return null;
  for(const color of ['purple','orange']){
    const {x,y,rx,ry,mouthX,mouthY,neckStart,neckHalf}=bottleLiquids[color];
    // Only exclude the protruding outer rim, not the usable opening.
    if(tip.x>mouthX+7)continue;
    const inLiquid=((tip.x-x)/(rx+7))**2+((tip.y-y)/(ry+7))**2<=1;
    const inNeck=tip.x>=neckStart&&Math.abs(tip.y-mouthY)<=neckHalf;
    if(inLiquid||inNeck)return color;
  }
  return null;
}
// Compare the needle tip against the CURRENT, visible doll pixels, including
// morph changes. Reference outline rows cannot be trusted as a hit target.
function abdomenTouched(tip){
  if(!tip||!hit(tip,activeDollRect.x,activeDollRect.y,activeDollRect.w,activeDollRect.h))return false;
  const canvas=stage.querySelector('canvas.active-figure');
  if(!canvas||!canvas.width||!canvas.height)return false;
  const x=Math.floor((tip.x-activeDollRect.x)*canvas.width/activeDollRect.w);
  const y=Math.floor((tip.y-activeDollRect.y)*canvas.height/activeDollRect.h);
  if(x<0||y<0||x>=canvas.width||y>=canvas.height)return false;
  try{
    return canvas.getContext('2d',{willReadFrequently:true})
      .getImageData(x,y,1,1).data[3]>=24;
  }catch(error){
    console.warn('[DCD] Unable to read doll transparency',error);
    return false;
  }
}
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
// One clock controls both the visible liquid boundary and piston travel.
// Before this, separate clip-path and translate WAAPI animations could get
// painted/composited on different frames, making the liquid appear faster.
function animateSyringeVolume(windowEl,plunger,mode,duration){
  if(!windowEl||!plunger)return Promise.resolve(false);
  // The sound follows actual fluid movement, not needle contact or guide art.
  window.DCD_WEB_SFX?.play(mode==='fill'?'suction':'injection');
  const filling=mode==='fill',start=performance.now();
  const needleTravel=69;
  return new Promise(resolve=>{
    function frame(now){
      if(!windowEl.isConnected||!plunger.isConnected||!workbenchActive()){
        resolve(false);return;
      }
      const progress=clamp((now-start)/duration,0,1);
      // Same linear progress, same 69-pixel distance, same animation frame.
      const filled=filling?progress:1-progress;
      const pistonY=filling?-needleTravel*(1-progress):-needleTravel*progress;
      windowEl.style.clipPath='inset(0 0 '+((1-filled)*100)+'% 0)';
      plunger.style.translate='0 '+pistonY+'px';
      if(progress<1)requestAnimationFrame(frame);
      else resolve(true);
    }
    requestAnimationFrame(frame);
  });
}

function moveSyringe(host,x,y,angle=0,ms=240){if(!host)return;host.style.transition='translate '+ms+'ms ease, transform '+ms+'ms ease';host.style.translate=x+'px '+y+'px';host.style.transform='rotate('+angle+'deg)';}
async function fillSyringe(color,host){
  if(!workbenchReady()||s.loaded)return;
  if(s.figures[s.active].value===(color==='orange'?0:100)){moveSyringe(host,0,0,0,330);await pause(350);render();return;}
  s.loaded=color;s.firstFill=true;s.phase='filling';
  // Hide ONLY the label beside the bottle whose liquid was just selected.
  // The other bottle keeps its own label until it is used independently.
  stage.querySelector('.bottle-label-'+color)?.remove();
  stage.querySelectorAll('.syringe-guide').forEach(n=>n.remove());
  // WEB04 Figma horizontal barrel: x=117, y=81/163, width=219, height=22.
  const dx=-15.5,dy=(color==='purple'?81:163)-262.5;
  const plunger=host.querySelector('.syringe-plunger');
  plunger.style.translate='0 -69px';
  moveSyringe(host,dx,dy,-90,220);await pause(240);
  if(!workbenchActive()||s.phase!=='filling')return;
  const liquid=host.querySelector('.syringe-drug'),liquidWindow=host.querySelector('.syringe-drug-window');
  liquid.src=color==='orange'?A.syringeLiquidOrange:A.syringeLiquidPurple;
  liquid.className='syringe-drug '+color;
  // Wait for the selected image to be ready before revealing the fluid.
  // The opposite color is already prefetched when the workbench opens.
  if(!liquid.complete||!liquid.naturalWidth){
    try{await liquid.decode();}catch{}
  }
  if(!workbenchActive()||s.phase!=='filling')return;
  const filled=await animateSyringeVolume(liquidWindow,plunger,'fill',M.fillMs||1200);
  if(!filled||!workbenchActive()||s.phase!=='filling')return;
  liquidWindow.classList.add('filled');
  liquidWindow.style.clipPath='inset(0 0 0% 0)';
  plunger.style.translate='0 0px';
  if(!workbenchActive()||s.phase!=='filling')return;
  moveSyringe(host,0,0,0,320);await pause(350);
  if(workbenchActive()&&s.phase==='filling')resumeWorkbench();
}
async function inject(host){
  const color=s.loaded;if(!color||!workbenchReady())return;
  host.style.transition='none'; // Preserve the release position and angle during injection.
  s.phase='injecting';s.firstInject=true;
  stage.querySelectorAll('.syringe-guide').forEach(n=>n.remove());
  // Keep the exact pose the user is holding when the needle touches the doll.
  const liquidWindow=host.querySelector('.syringe-drug-window'),plunger=host.querySelector('.syringe-plunger');
  const emptied=await animateSyringeVolume(liquidWindow,plunger,'inject',M.injectionMs);
  if(!emptied||!workbenchActive()||s.phase!=='injecting')return;
  if(!workbenchActive()||s.phase!=='injecting')return;
  const f=s.figures[s.active],before=f.value,target=clamp(before+(color==='orange'?-7:10),0,100);
  await animateFigureValue(s.active,before,target,510);
  if(!workbenchActive()||s.phase!=='injecting')return;
  moveSyringe(host,0,0,0,320);
  await plunger.animate([{translate:'0 -69px'},{translate:'0 0'}],{duration:320,easing:'ease-in-out',fill:'forwards'}).finished;
  if(!workbenchActive()||s.phase!=='injecting')return;
  f.value=target;f[color]++;s.used[color]=true;s.loaded=null;resumeWorkbench();
}
function packActive(){s.figures[s.active].packed=true;s.packGuideDone=true;s.loaded=null;let n=s.figures.findIndex(f=>!f.packed);if(n<0){save();beginPacking();}else{s.active=n;save();render();}}
async function animatePackActive(el){
  if(!el){packActive();return;}
  s.phase='packing';const i=s.active,f=s.figures[i],q=packSlots[i];
  const back=el.cloneNode(false);back.classList.remove('active-figure','dragging');back.classList.add('packing-back');back.dataset.view='back';back.style.opacity='0';back.style.pointerEvents='none';el.parentElement.appendChild(back);
  // Start movement immediately on release; loading the back image must not
  // freeze the doll at the drop point. Its front-facing pixels are a fallback.
  back.getContext('2d').drawImage(el,0,0);
  window.DCDMorph.draw(back,f.kind,f.value,'back');
  const sx=activeDollRect.x+activeDollRect.w/2,sy=activeDollRect.y+activeDollRect.h/2;
  const tx=q[0]+q[2]/2,ty=q[1]+q[3]/2;
  const from=el.style.translate||'0px 0px',to=(tx-sx)+'px '+(ty-sy)+'px';
  // Preserve native proportions from pickup to the exact slot-height finish.
  // RotateY crushed the body; a partial early translate froze it mid-motion.
  const targetScale=q[2]/activeDollRect.h;
  const endTransform='rotate(-90deg) scale('+targetScale+')';
  const [fx,fy]=from.split(' ').map(parseFloat);
  const midTranslate=(fx+(tx-sx-fx)*.5)+'px '+(fy+(ty-sy-fy)*.5)+'px';
  const midTransform='rotate(-45deg) scale('+(1+targetScale)/2+')';
  const timing={duration:650,easing:'linear',fill:'forwards'};
  const a=el.animate([
    {offset:0,translate:from,transform:'rotate(0deg) scale(1)',opacity:1},
    {offset:.5,translate:midTranslate,transform:midTransform,opacity:1},
    {offset:1,translate:to,transform:endTransform,opacity:0}
  ],timing);
  const b=back.animate([
    {offset:0,translate:from,transform:'rotate(0deg) scale(1)',opacity:0},
    {offset:.5,translate:midTranslate,transform:midTransform,opacity:0},
    {offset:1,translate:to,transform:endTransform,opacity:1}
  ],timing);
  const results=await Promise.allSettled([a.finished,b.finished]);
  if(workbenchActive()&&s.phase==='packing'){
    // Contact sound belongs to the completed flip at the foil cavity,
    // not the pointer release that begins the 650 ms flight.
    if(results.every(result=>result.status==='fulfilled'))window.DCD_WEB_SFX?.play('pack');
    s.phase='ready';packActive();
  }
}

function unpack(i){s.figures[i].packed=false;s.active=i;s.loaded=null;save();render();}
function turnPrescriptionPage(){
  if(s.page!=='12'||s.phase==='turning')return;
  const paper=stage.querySelector('.prescription-assembly');
  if(!paper){setPage('13');return;}
  s.phase='turning';stage.querySelector('.figma-arrow')?.remove();
  const motion=paper.animate([{filter:'brightness(1)',transform:'perspective(850px) rotateY(0deg)'},{filter:'brightness(.94)',transform:'perspective(850px) rotateY(-10deg)'},{filter:'brightness(1)',transform:'perspective(850px) rotateY(0deg)'}],{duration:600,easing:'ease-in-out'});
  motion.onfinish=()=>{if(s.page!=='12')return;
    s.page='13';s.phase='ready';save();stage.className='stage page-13 phase-ready';
    paper.querySelector('.paper-section').textContent='POSSIBLE SIDE EFFECTS';
    paper.querySelector('.paper-prompt').textContent='Select the consequences you expect.';
    paper.querySelector('.checklist').innerHTML=checklist(sides,'side');
    if(s.side.length)(stage.querySelector('.scene-content')||stage).insertAdjacentHTML('beforeend',arrowButton(746,365,'next','13'));
  };
}
function raisePrescription(){
  if(s.page!=='13'||s.phase==='raising')return;
  s.phase='raising';
  const paper=stage.querySelector('.prescription-assembly');
  if(!paper){setPage('14');return;}
  stage.querySelector('.figma-arrow')?.remove();
  const motion=paper.animate([{translate:'0 0'},{translate:'0 -143px'}],{duration:720,easing:'cubic-bezier(.26,.7,.2,1)',fill:'forwards'});
  motion.onfinish=()=>{if(s.page!=='13')return;
    paper.style.top='-157px';motion.cancel();
    signatureInk=null;s.signed=false;
    s.page='14';s.phase='ready';save();stage.className='stage page-14 phase-ready';
    paper.insertAdjacentHTML('beforeend',signatureMarkup());bindSignature();
  };
}
function enterConsent(){
  if(s.page!=='14done')return;
  const root=stage.querySelector('.scene-content'),paper=root?.querySelector('.prescription-assembly'),pack=root?.querySelector('.pack-assembly');
  if(!root||!paper||!pack){setPage('15');return;}
  const oldPaper=paper.getBoundingClientRect(),oldPack=pack.getBoundingClientRect();
  clearTimers();s.page='15';s.phase='ready';save();
  root.querySelectorAll('.figma-arrow,.signature,.signature-guide,.signature-sample').forEach(el=>el.remove());
  paper.classList.remove('prescription-assembly');paper.classList.add('consent-prescription');
  Object.assign(paper.style,{left:'65px',top:'-46px'});
  const paperImage=paper.querySelector('.clipboard');if(paperImage){paperImage.src=A.consentClipboardBase;paperImage.classList.replace('clipboard','consent-paper');}
  const paperPositions={'.paper-head':[165,113,130,25],'.dose':[75,156,291,25],'.paper-section':[75,194,291,25],'.paper-prompt':[75,211,291,24],'.checklist':[77,231,291,211]};
  for(const [selector,[x,y,w,h]] of Object.entries(paperPositions)){const el=paper.querySelector(selector);if(el)Object.assign(el.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});}
  paper.querySelector('.checklist')?.classList.add('consent-checklist');
  pack.classList.remove('front-pack');pack.classList.add('consent-pack-assembly');
  Object.assign(pack.style,{left:'214.5px',top:'55.5px'});
  root.insertAdjacentHTML('beforeend','<div class="orange-tint primary-tint"></div><div class="orange-tint deep-tint"></div>'+text('DO YOU AGREE TO<br>TEST IT ON YOU?',593,151,264,64,'consent-copy')+glassButton('YES',608,241,112,'ar')+glassButton('NO',730,241,112,'decline',true));
  stage.className='stage page-15 phase-ready consent-entering';
  const animateFrom=(el,before,finishRotation=0)=>{
    const after=el.getBoundingClientRect(),dx=(before.left-after.left)/scale,dy=(before.top-after.top)/scale;
    const motion=el.animate([{transform:`translate(${dx}px,${dy}px) rotate(0deg)`},{transform:`translate(0,0) rotate(${finishRotation}deg)`}],{duration:1000,easing:'cubic-bezier(.2,.7,.15,1)'});
    motion.onfinish=()=>{if(s.page==='15'||s.page==='16')el.classList.add('floating');};
    return motion.finished.catch(()=>{});
  };
  Promise.all([animateFrom(paper,oldPaper),animateFrom(pack,oldPack,-8.5)]).then(()=>{if(s.page==='15')stage.classList.remove('consent-entering');});
}
function declineConsent(){
  if(s.page!=='15')return;
  s.page='16';save();stage.className='stage page-16 phase-ready';
  const root=stage.querySelector('.scene-content')||stage;
  const copy=stage.querySelector('.consent-copy');if(copy){copy.textContent='';copy.style.opacity='0';copy.style.left='604px';copy.style.top='151px';}
  root.querySelectorAll('.consent-button').forEach(n=>n.remove());
  later(()=>{if(s.page!=='16')return;if(copy){copy.innerHTML='Thank you<br>for Prescribing!';copy.style.opacity='1';}root.insertAdjacentHTML('beforeend',glassButton('TEST IT',669,241,134,'ar'));},720);
}
// Mobile: show the original three-blink rotation instruction, then open
// the syringe tutorial. Never transform the landscape workbench in response
// to motion sensors. Desktop retains its original orientation interaction.
let physicalLandscape=false;
let workbenchTurnActive=false;
async function finishRotationIfReady(){
 if(s.page!=='03'||!rotateGuideFinished||phoneDevice()||workbenchTurnActive)return;
 const v=document.querySelector('#viewport');
 const landscape=(v?.clientWidth||window.innerWidth)>(v?.clientHeight||window.innerHeight);
 if(!landscape&&!physicalLandscape)return;
 const priorChrome=v.querySelector('#desktop-phone-chrome');
 if(!priorChrome){setPage('workbench');return;}
 const startScale=new DOMMatrixReadOnly(getComputedStyle(priorChrome).transform).a;
 workbenchTurnActive=true;
 let rig,rotation,chrome,native;
 try{
   // Mount the actual interactive workbench once, then rotate its physical
   // phone assembly. The desktop bezel and every scene layer share one pose.
   setPage('workbench');
   chrome=v.querySelector('#desktop-phone-chrome');
   if(!chrome)return;
   native={left:stage.style.left,top:stage.style.top,transform:stage.style.transform,chromeTransform:chrome.style.transform};
   const endScale=new DOMMatrixReadOnly(getComputedStyle(chrome).transform).a;
   const localScale=scale/endScale;
   const safeShift=(stage.getBoundingClientRect().left+stage.getBoundingClientRect().width/2-v.getBoundingClientRect().left-v.clientWidth/2)/endScale;
   const pose=(angle,z)=>'translate(-50%,-50%) rotate('+angle+'deg) scale('+z+')';
   rig=document.createElement('div');
   rig.className='dcd-desktop-turn-rig dcd-workbench-turn-rig';
   rig.style.width=chrome.style.width;rig.style.height=chrome.style.height;
   rig.style.transform=pose(90,startScale);
   v.insertBefore(rig,chrome);
   rig.appendChild(stage);rig.appendChild(chrome);
   stage.style.left='50%';stage.style.top='50%';
   stage.style.transform='translate(-50%,-50%) translateX('+safeShift+'px) scale('+localScale+')';
   chrome.style.transform='translate(-50%,-50%)';
   rotation=rig.animate([{transform:pose(90,startScale)},{transform:pose(0,endScale)}],{duration:800,easing:'cubic-bezier(.25,.7,.25,1)',fill:'forwards'});
   await rotation.finished;
 }catch(error){console.warn('[DCD] Workbench rotation:',error);}
 finally{
   if(rig&&native){
     if(chrome){v.insertBefore(chrome,rig);chrome.style.transform=native.chromeTransform;}
     v.insertBefore(stage,rig);
     stage.style.left=native.left;stage.style.top=native.top;stage.style.transform=native.transform;
     rotation?.cancel();rig.remove();
   }
   workbenchTurnActive=false;
   if(s.page==='workbench')fit();
 }
}
function startRotateGuide(){
 rotateGuideFinished=false;
 setPage('03');
 later(()=>{
   if(s.page!=='03')return;
   rotateGuideFinished=true;
   if(phoneDevice()){
     setPage('workbench');
     return;
   }
   s.phase='waiting';
   render();
   finishRotationIfReady();
 },M.rotateGuideMs);
}
async function advanceNewPrescription(){
  if(s.phase==='transition')return;
  const from=s.page;
  if(from==='12'&&!s.expected.length||from==='13'&&!s.side.length||from==='14'&&!s.signed)return;
  if(from==='14'||from==='14done'){window.DCD_SCENE_AUDIO?.play?.('prescription-next');setPage('15');return;}
  if(from!=='12'&&from!=='13')return;
  window.DCD_SCENE_AUDIO?.play?.('prescription-next');
 s.phase='transition';stage.querySelector('.new-ui-button')?.setAttribute('disabled','');
  const content=stage.querySelector('.new-flow-content');
  const moves=[];
  // Both expectation and side-effect sections leave upward on NEXT.
  // Only the side-effect→signature transition also raises the dose.
  if(from==='12'&&content){
    moves.push(content.animate(
      [{translate:'0 0'},{translate:'0 -310px'}],
      {duration:950,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'}
    ).finished);
  }
  if(from==='13'){
    const timing={duration:950,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'};
    if(content)moves.push(content.animate([{translate:'0 0'},{translate:'0 -310px'}],timing).finished);
  }
  await Promise.allSettled(moves);
  if(s.page!==from)return;
  setPage(from==='12'?'13':'14',from==='12'?'typing':'ready');
  if(from==='12')later(()=>{if(s.page==='13'&&s.phase==='typing'){window.DCD_SCENE_AUDIO?.stop?.('prescription-typing',.08);s.phase='ready';stage.classList.replace('phase-typing','phase-ready');}},4200);
}
window.DCD_RESTART_WEB=()=>{
 document.querySelectorAll('.dcd-ar-handoff').forEach(el=>el.remove());
 arHandoffActive=false;arDropFinished=false;
 window.DCD_CAMPAIGN_AUDIO?.stop();
 window.DCD_WEB_SFX?.stop('signature');
 signatureInk=null;
 s=fresh();sessionStorage.removeItem(key);sessionStorage.removeItem(key+'-signature');
 openingSoundEnabled=false;
 setPage('reel0','ready');
};
// Deterministic, unhurried Reel0 -> Reel1 movement; browser-native
// smooth scrolling is often too abrupt and varies by device.
let reelTransitionFrame=0;
function advanceReel(duration=1800){
 const scroller=stage.querySelector('.reels-vertical-scroll');
 if(!scroller||s.page!=='reel0')return;
 cancelAnimationFrame(reelTransitionFrame);
 scroller.classList.add('sound-unlocked','reel-transitioning');
 const start=scroller.scrollTop;
 const target=scroller.clientHeight;
 let began=null;
 function frame(now){
  if(s.page!=='reel0'||!scroller.isConnected)return;
  if(began===null)began=now;
  const t=Math.min(1,(now-began)/duration);
  // Gentle acceleration and deceleration, without sudden jumps.
  const eased=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  scroller.scrollTop=start+(target-start)*eased;
  if(t<1)reelTransitionFrame=requestAnimationFrame(frame);
  else{scroller.scrollTop=target;scroller.classList.remove('reel-transitioning');reelTransitionFrame=0;}
 }
 reelTransitionFrame=requestAnimationFrame(frame);
}
function act(a){if(a==='openReel1'&&s.page==='reel0'){advanceReel();return;}if(a==='enableSound'&&(s.page==='00'||s.page==='reel0')){openingSoundEnabled=true;window.DCD_CAMPAIGN_AUDIO?.enableMusic?.();stage.querySelector('[data-action="enableSound"]')?.remove();if(s.page==='reel0'){advanceReel();}return;}if(a==='enter'&&(s.page==='00'||s.page==='reel0'))runIntro('01');if(a==='start')startRotateGuide();if(a==='next')advanceNewPrescription();if(a==='decline'&&s.page==='15'){setPage('16');}if(a==='ar')beginAr();if(a==='openAr')openArPack();}
stage.addEventListener('click',e=>{window.DCD_WEB_SFX?.unlock();window.DCD_CAMPAIGN_AUDIO?.gesture();let b=e.target.closest('[data-action]');if(b)act(b.dataset.action);});
stage.addEventListener('pointerdown',()=>{window.DCD_WEB_SFX?.unlock();window.DCD_CAMPAIGN_AUDIO?.gesture();window.DCD_SCENE_AUDIO?.unlock?.();},{passive:true});
stage.addEventListener('change',e=>{
  const t=e.target;
  if(!t.matches('input[data-kind]'))return;
  const kind=t.dataset.kind,index=Number(t.dataset.index);
  window.DCD_SCENE_AUDIO?.play?.('prescription-check');
  const chosen=new Set(s[kind]);
  if(t.checked)chosen.add(index);else chosen.delete(index);
  s[kind]=[...chosen];
  save();
  // DO NOT render the whole prescription screen for a checkbox. Retain the
  // existing animated text and both independently scrolling ticker nodes.
  if((s.page==='12'&&kind==='expected')||(s.page==='13'&&kind==='side')){
    const next=stage.querySelector('.new-ui-button');
    if(next){
      const disabled=chosen.size===0;
      next.disabled=disabled;
      next.classList.toggle('disabled',disabled);
    }
    return;
  }
  // Legacy checklist (only when explicitly mounted) also needs no rebuild.
});
stage.addEventListener('pointerdown',e=>{let p=localPoint(e);if(s.page==='01'&&s.phase==='guide'){
  const isTouch=e.pointerType==='touch';
  const rope=isTouch?'spread':desktopRopeAt(p,e);
  if(!rope)return;
  e.preventDefault();
  // One active finger per poster side; do not replace a finger mid-drag.
  if(isTouch&&[...gesture.values()].filter(g=>g.type==='touch').length>=2)return;
  if(!isTouch)gesture.clear();
  gesture.set(e.pointerId,{rope,start:p,last:p,type:isTouch?'touch':(e.pointerType||'mouse'),pulled:false});
  if(isTouch){const pair=[...gesture.values()].filter(g=>g.type==='touch');if(pair.length===2)pair.forEach(g=>{g.start={...g.last};});}
  try{stage.setPointerCapture(e.pointerId);}catch(error){console.warn('[DCD] Pointer capture:',error);}
  return;
}
if(!workbenchReady())return;let kind=null,index=-1;if(hit(p,261,125,40,297))kind='syringe';else if(hit(p,activeDollRect.x,activeDollRect.y,activeDollRect.w,activeDollRect.h))kind='doll';else{index=packedSlotAt(p);if(index>=0)kind='packed';}if(kind){e.preventDefault();const el=kind==='syringe'?stage.querySelector('.syringe'):kind==='doll'?stage.querySelector('.active-figure'):stage.querySelector('canvas.packed-figure[data-figure="'+index+'"]');drag={kind,index,pointerId:e.pointerId,start:p,last:p,moved:false,angle:kind==='syringe'?(s.loaded?45:-45):0,el};if(el)el.classList.add('dragging');if(kind==='syringe'){s.handGuideDismissed=true;save();stage.querySelectorAll('.syringe-guide').forEach(n=>n.remove());if(el){el.style.transition='none';el.style.transform='rotate('+drag.angle+'deg)';}}stage.setPointerCapture(e.pointerId);}});
stage.addEventListener('pointermove',e=>{
  let p=localPoint(e);
  if(gesture.has(e.pointerId)){
    let g=gesture.get(e.pointerId);
    g.last=p;
    const pair=[...gesture.values()].filter(v=>v.type==='touch');
    let bothTouch=false;
    if(pair.length===2){
      const [a,b]=pair;
      const before=Math.hypot(a.start.x-b.start.x,a.start.y-b.start.y);
      const after=Math.hypot(a.last.x-b.last.x,a.last.y-b.last.y);
      const horizontalGain=Math.abs(a.last.x-b.last.x)-Math.abs(a.start.x-b.start.x);
      bothTouch=horizontalGain>=24 && after-before>=16;
    }
    const mousePull=g.type!=='touch'&&pullDistance(g,p)>=10;
    if((bothTouch||mousePull)&&s.page==='01'&&s.phase==='guide')completeIntroPull();
    return;
  }
  if(!drag||drag.pointerId!==e.pointerId)return;
  drag.moved=true;
  let el=drag.el;
  if(el){
    el.style.translate=(p.x-drag.start.x)+'px '+(p.y-drag.start.y)+'px';
    if(drag.kind==='syringe')el.style.transform='rotate('+drag.angle+'deg)';
  }
  drag.last=p;
});
stage.addEventListener('pointerup',e=>{
  const grip=gesture.get(e.pointerId);
  if(grip&&grip.type!=='touch'&&s.page==='01'&&s.phase==='guide'&&pullDistance(grip,localPoint(e))>=10){completeIntroPull();return;}
  gesture.delete(e.pointerId);
  if(!drag||drag.pointerId!==e.pointerId)return;
  const p=localPoint(e),d=drag;
  drag=null;
  if(d.kind==='syringe'){
    syringeInjectionAngle=d.angle;
    // Commit the precise release point (the final move event can be stale).
    if(d.el){
      d.el.style.transition='none';
      d.el.style.translate=(p.x-d.start.x)+'px '+(p.y-d.start.y)+'px';
      d.el.style.transform='rotate('+d.angle+'deg)';
    }
    const tip=syringeTipPoint(d.el);
    const color=!s.loaded&&bottleTouched(tip);
    if(color)fillSyringe(color,d.el);
    else if(s.loaded&&abdomenTouched(tip))inject(d.el);
    else render();
  }else if(d.kind==='doll'){
    if(hit(p,...packRect))animatePackActive(d.el);else render();
  }else if(d.kind==='packed'){
    if(packedDraggedFarEnough(d,p)&&overUnpackTray(p))unpack(d.index);else render();
  }
});
stage.addEventListener('pointercancel',e=>{gesture.delete(e.pointerId);if(drag?.pointerId===e.pointerId){drag=null;render();}});
function bindSignature(){let c=stage.querySelector('#signature');if(!c)return;let ctx=c.getContext('2d'),drawing=false,moved=false;ctx.strokeStyle='#171717';ctx.lineWidth=5;ctx.lineJoin='round';ctx.lineCap='round';function point(e){let r=c.getBoundingClientRect();return{x:(e.clientX-r.left)*c.width/r.width,y:(e.clientY-r.top)*c.height/r.height};}c.onpointerdown=e=>{window.DCD_WEB_SFX?.unlock();e.stopPropagation();c.setPointerCapture(e.pointerId);drawing=true;moved=false;let p=point(e);ctx.beginPath();ctx.moveTo(p.x,p.y);};c.onpointermove=e=>{if(!drawing)return;let p=point(e);ctx.lineTo(p.x,p.y);ctx.stroke();if(!moved){window.DCD_WEB_SFX?.play('signature',{loop:true});stage.querySelectorAll('.signature-guide,.signature-sample').forEach(n=>n.remove());}moved=true;};c.onpointerup=e=>{e.stopPropagation();drawing=false;window.DCD_WEB_SFX?.stop('signature');if(moved){s.signed=true;s.page='14done';save();stage.className='stage page-14done phase-ready';let guide=stage.querySelector('.signature-guide');if(guide)guide.remove();(stage.querySelector('.scene-content')||stage).insertAdjacentHTML('beforeend',arrowButton(839,365,'next','12'));}};c.onpointercancel=()=>{drawing=false;window.DCD_WEB_SFX?.stop('signature');};}
// Resize never rotates the WEB canvas in code. It only reads the user's
// real viewport layout. Device motion unlocks the next step under OS lock.
function onViewportChange(){
 if(workbenchTurnActive)return;
 // Rebuild only if the browser actually changes between portrait and
 // landscape. Never change the page or discard any touch/interaction state.
 const wrapped=String(mobilePortraitLandscape());
 if(stage.dataset.mobileLandscape!==wrapped)render();
 else fit();
 finishRotationIfReady();
}
window.addEventListener('resize',onViewportChange);
window.addEventListener('orientationchange',onViewportChange);
window.addEventListener('deviceorientation',e=>{
 if(phoneDevice())return; // No mobile motion-based transform or gate.
 physicalLandscape=Number.isFinite(e.gamma)&&Math.abs(e.gamma)>55;
 if(physicalLandscape)finishRotationIfReady();
});
window.DCD_CAMPAIGN_AUDIO?.setScene(s.page);
if(s.page==='00'&&s.phase==='intro')runIntro('00');else if(s.page==='01'&&s.phase==='intro')runIntro('01');else if(s.page==='03'&&s.phase==='waiting'){rotateGuideFinished=true;render();}
else if(s.page==='03')startRotateGuide();else render();
if(['reel0','00','01'].includes(s.page))requestAnimationFrame(()=>requestAnimationFrame(()=>{preloadRuptureStills();preloadRuptureGif();}));
window.DCD_DEBUG={state:()=>structuredClone(s),page:p=>setPage(p),finishRupture};
})();
