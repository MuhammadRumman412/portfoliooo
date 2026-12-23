// Night street: signs and windows light up once, and a tapped window plays its reel (styles: css/night.css)
(function(){
  if(document.documentElement.classList.contains('motion')){
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);e.target.classList.add('lit')}}),{rootMargin:'0px 0px -22% 0px'});
    document.querySelectorAll('.lights').forEach(el=>io.observe(el));
  }

  const block=document.getElementById('reels');if(!block)return;
  block.querySelectorAll('.pane').forEach(pane=>{
    const video=pane.querySelector('video'),win=pane.querySelector('.win');
    const play=document.createElement('button');
    play.type='button';play.className='win__play';
    play.setAttribute('aria-label',`Play the ${pane.querySelector('h4').textContent} reel`);
    play.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 3l16 9-16 9z"/></svg>';
    video.controls=false; // the native controls take over once the window is tapped
    win.append(play);
    play.addEventListener('click',()=>{
      video.controls=true;pane.classList.add('open');
      video.play().catch(()=>{}); // if it is refused, the native controls are there to start it
      video.focus();
    });
    const state=()=>{
      pane.classList.toggle('on',!video.paused);
      block.classList.toggle('playing',!!block.querySelector('.pane.on'));
    };
    video.addEventListener('play',state);
    video.addEventListener('pause',state);
    video.addEventListener('ended',()=>{ // back to the poster
      const focused=document.activeElement===video;
      video.load();video.controls=false;pane.classList.remove('open');state();
      if(focused)play.focus();
    });
  });
})();
