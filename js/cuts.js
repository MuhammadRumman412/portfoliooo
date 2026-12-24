// One clip, three cuts: switching keeps the same moment. The three files have identical length and frame count.
// The old cut keeps playing (picture and sound) until the new one is loaded and lined up, then they swap.
(function(){
  const root=document.querySelector('.cuts');if(!root)return;
  const screen=root.querySelector('.cuts__screen'),how=root.querySelector('.cuts__how');
  const videos={};screen.querySelectorAll('video').forEach(v=>videos[v.dataset.cut]=v);
  const radio=name=>root.querySelector(`input[value=${name}]`);
  let on,job=0;

  const show=name=>{on=name;screen.dataset.show=name};
  const describe=name=>how.textContent=radio(name).dataset.how;
  const until=(v,ok)=>new Promise((res,rej)=>{
    const types=['loadedmetadata','seeked','canplay','error'];
    const check=()=>{
      if(!v.error&&!ok())return;
      types.forEach(t=>v.removeEventListener(t,check));
      v.error?rej(v.error):res();
    };
    types.forEach(t=>v.addEventListener(t,check));check();
  });
  const seek=(v,t)=>{v.currentTime=t;return until(v,()=>!v.seeking&&v.readyState>2)};
  const frame=()=>new Promise(requestAnimationFrame);

  const cut=async name=>{
    const id=++job,from=videos[on],to=videos[name];
    describe(name);
    if(to===from)return;
    if(from.ended||(from.paused&&!from.currentTime)){ // nothing running: just change the picture
      if(to.readyState)to.currentTime=0;
      return show(name);
    }
    const slow=setTimeout(()=>{if(id===job)how.textContent='Loading this cut…'},400);
    try{
      to.volume=from.volume;to.muted=from.muted;to.playbackRate=from.playbackRate;
      to.preload='auto';
      if(!to.readyState)to.load(); // inside the tap, so iOS allows sound on it later
      await until(to,()=>to.readyState>0);
      let resume=false; // set when a slow connection forced the old cut to wait
      for(let lead=.15;id===job;lead*=2){
        if(!from.paused&&lead>.6){from.pause();resume=true} // a slow phone would chase the playing cut forever
        if(from.paused){await seek(to,from.currentTime);if(from.paused)break;continue}
        const t=Math.min(from.currentTime+lead*from.playbackRate,to.duration);
        await seek(to,t);
        while(id===job&&!from.paused&&from.currentTime<t&&from.currentTime>t-lead*from.playbackRate-.5)await frame();
        if(!from.paused&&Math.abs(from.currentTime-t)<.1){resume=true;break}
      }
      if(id!==job)return;
      if(resume)await to.play();
      if(id!==job)return to.pause();
      show(name);from.pause();describe(name);
    }catch(e){
      if(id!==job)return;
      radio(on).checked=true;
      how.textContent='That cut did not load. Check your connection and try again.';
    }finally{clearTimeout(slow)}
  };

  show(root.querySelector('input:checked').value);describe(on);
  // one big play button first, the native controls once it runs
  const all=Object.values(videos),play=document.createElement('button');
  play.type='button';play.className='win__play';play.setAttribute('aria-label','Play the clip');
  play.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 3l16 9-16 9z"/></svg>';
  all.forEach(v=>v.controls=false);
  screen.append(play);
  play.addEventListener('click',()=>{
    all.forEach(v=>v.controls=true);
    videos[on].play().catch(()=>{}); // if it is refused, the native controls are there to start it
    videos[on].focus();
    play.remove();
  });
  root.addEventListener('change',e=>{if(e.target.name==='cut')cut(e.target.value)});
})();
