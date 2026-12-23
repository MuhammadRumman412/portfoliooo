// #work: the folding gate on the gym, and "Step inside" (styles: css/shops.css)
(function(){
  // ---------- scissor gate: bars slide together, rigid links between them scissor taller as it folds ----------
  document.querySelectorAll('.gate').forEach(gate=>{
    const svg=gate.querySelector('svg'),[links,bars,pins]=svg.children;
    let W=0,H=0,running=false;
    const draw=()=>{
      if(!W||!H)return;
      const open=+getComputedStyle(gate).getPropertyValue('--open');
      const cells=Math.max(5,Math.round(W/44)),wide=W/cells,folded=4.6;
      const w=wide+(folded-wide)*open,L=wide*1.3,h=Math.sqrt(L*L-w*w)/2; // the links never change length
      const rows=Math.max(2,Math.floor(H/(L+4))),gap=H/rows;
      let l='',b='',p='';
      for(let i=0;i<=cells;i++){
        const x=(i*w).toFixed(1);
        b+=`M${x} 0V${H}`;
        for(let r=0;r<rows;r++){
          const y=gap*(r+.5),top=(y-h).toFixed(1),low=(y+h).toFixed(1);
          p+=`M${x} ${top}h.01M${x} ${low}h.01`;
          if(i<cells){const x2=((i+1)*w).toFixed(1);l+=`M${x} ${top}L${x2} ${low}M${x} ${low}L${x2} ${top}`}
        }
      }
      links.setAttribute('d',l);bars.setAttribute('d',b);pins.setAttribute('d',p);
    };
    const run=()=>{if(running){draw();requestAnimationFrame(run)}};
    gate.addEventListener('transitionstart',e=>{if(e.target===gate&&!running){running=true;run()}});
    const stop=e=>{if(e.target===gate){running=false;draw()}};
    gate.addEventListener('transitionend',stop);gate.addEventListener('transitioncancel',stop);
    new ResizeObserver(([e])=>{W=e.contentRect.width;H=e.contentRect.height;draw()}).observe(gate);
  });

  // ---------- step inside ----------
  const box=document.getElementById('inside');
  if(!box||!box.showModal)return; // the "Step inside" buttons stay hidden; the live links still work
  const view=box.querySelector('.inside__view'),room=view.querySelector('.shutter__room'),
    title=box.querySelector('.inside__name'),paint=view.querySelector('.paint'),link=box.querySelector('.text-link');
  const READ=900,LIMIT=6000; // ms: the painted name stays at least this long, and the door never waits longer than this
  const closeBtn=box.querySelector('.inside__close');
  let opener=null,timers=[],touched=false;
  // a site that focuses itself while loading would swallow Esc: take the focus back until the visitor points at it
  view.addEventListener('pointerenter',()=>touched=true);
  addEventListener('blur',()=>setTimeout(()=>{if(box.open&&!touched&&document.activeElement===room.firstElementChild)closeBtn.focus()}));
  const enter=btn=>{
    const {url,name}=btn.dataset,frame=document.createElement('iframe'),t0=performance.now();
    opener=btn;touched=false;
    title.textContent=paint.textContent=name;link.href=url;
    view.style.setProperty('--open',0);
    const lift=()=>view.style.setProperty('--open',1);
    frame.title=name+', live site';
    frame.addEventListener('load',()=>timers.push(setTimeout(lift,Math.max(0,READ-(performance.now()-t0)))));
    timers.push(setTimeout(lift,LIMIT));
    frame.src=url;
    room.replaceChildren(frame);
    if(typeof lenis!=='undefined'&&lenis)lenis.stop();
    document.documentElement.style.overflow='clip';
    box.showModal();
  };
  box.addEventListener('close',()=>{
    timers.forEach(clearTimeout);timers=[];
    room.replaceChildren();
    document.documentElement.style.overflow='';
    if(typeof lenis!=='undefined'&&lenis)lenis.start();
    if(opener)opener.focus({preventScroll:true});
  });
  closeBtn.addEventListener('click',()=>box.close());
  box.addEventListener('click',e=>{if(e.target===box)box.close()}); // the backdrop
  document.querySelectorAll('#work .step-in').forEach(btn=>{
    btn.hidden=false;
    btn.addEventListener('click',()=>enter(btn));
    // the shop window itself is a plain link to the live site; a normal click steps inside instead
    btn.closest('.shop').querySelector('a.shutter__room').addEventListener('click',e=>{
      if(e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();enter(btn);
    });
  });
})();
