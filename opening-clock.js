(function(){
  const order=[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1], durations=[98, 90, 82, 75, 67, 60, 53, 48, 45, 42, 39, 36, 33, 30, 30, 30, 30, 30, 30, 30, 50, 49, 49, 50, 50, 49, 49, 50, 50, 49, 49, 50, 50, 49, 49, 50, 50, 49];
  const total=durations.reduce((a,b)=>a+b,0);
  const ends=durations.map((_,i)=>durations.slice(0,i+1).reduce((a,b)=>a+b,0));
  let loading=null;
  function preload(){
    if(loading)return loading;
    loading=Promise.all(Array.from({length:20},(_,i)=>new Promise((resolve,reject)=>{
      const im=new Image();
      im.onload=async()=>{try{if(im.decode)await im.decode();resolve(im);}catch(e){reject(e);}};
      im.onerror=reject;
      im.src='assets/motion/blister-v10-final-clock/'+String(i).padStart(2,'0')+'.webp';
    }))).catch(e=>{loading=null;throw e;});
    return loading;
  }
  function mount(canvas){
    if(canvas.dataset.clockMounted)return;
    canvas.dataset.clockMounted='1';
    preload().then(images=>{
      if(!canvas.isConnected)return;
      const ctx=canvas.getContext('2d',{alpha:false});
      let start=null,last=-1;
      function tick(now){
        if(!canvas.isConnected)return;
        if(start===null)start=now;
        const t=(now-start)%total;
        let index=ends.findIndex(x=>t<x);
        if(index<0)index=0;
        const frame=order[index];
        if(frame!==last){
          ctx.drawImage(images[frame],0,0,canvas.width,canvas.height);
          last=frame;
          canvas.classList.remove('opening-blister-awaiting');
        }
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }).catch(e=>{
      console.warn('[DCD] Opening clock failed, fallback animated WebP',e);
      if(!canvas.isConnected)return;
      const im=new Image(); im.className=canvas.className; im.style.cssText=canvas.style.cssText;
      im.onload=()=>im.classList.remove('opening-blister-awaiting');
      im.src=window.DCD_ASSETS.blisterPingpong;
      canvas.replaceWith(im);
    });
  }
  window.DCDOpeningClock={mount,preload,total};
})();
