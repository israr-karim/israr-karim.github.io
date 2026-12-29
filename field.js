// Decorative geometry only. No data points from the grading study are used here.
(() => {
  const canvas=document.getElementById('field');
  if(!canvas)return;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const stage=canvas.parentElement;
  const marks=[...stage.querySelectorAll('.project-mark')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let w,h,ratio,anchors,targets,frame=0,inFrame=true,ready=false;
  let run=!reduced.matches, px=0,py=0,hot=false,impulse=0;
  const tau=Math.PI*2, cos=Math.cos,sin=Math.sin;
  const limit=(q,l=0,h=1)=>Math.max(l,Math.min(q,h));
  const smooth=x=>{x=limit(x);return x*x*(3-2*x)};
  const blend=(a,b,t)=>a+(b-a)*t;
  // Linework for the three project marks, sampled on a coarse grid.
  function glyph(i){
    const m=document.createElement('canvas');m.width=126;m.height=74;
    const p=m.getContext('2d',{willReadFrequently:true});
    p.lineJoin='round';p.lineCap='round';p.lineWidth=3.2;p.strokeStyle='#1f211f';
    const line=(...a)=>{p.beginPath();p.moveTo(...a[0]);for(let k=1;k<a.length;k++)p.lineTo(...a[k]);p.stroke()};
    const ring=(x,y,r)=>{p.beginPath();p.arc(x,y,r,0,tau);p.stroke()};
    if(i===0){
      p.strokeRect(15,14,41,48);p.strokeRect(70,14,41,48);
      for(const x of [24,79]){line([x,23],[x+22,23]);line([x,30],[x+15,30])}
      p.strokeStyle='#b13c23';p.lineWidth=4;
      line([25,46],[32,52],[45,39]);line([84,40],[97,53]);line([97,40],[84,53]);
    }else if(i===1){
      for(const x of [12,114])for(const y of [12,62])line([x+(x===12?15:-15),y],[x,y],[x,y+(y===12?12:-12)]);
      line([41,57],[41,9],[83,9],[83,57]);line([41,9],[68,17],[68,65],[41,57]);
      p.strokeStyle='#b13c23';ring(59,38,1.45);line([25,57],[39,57]);line([86,57],[102,57]);
    }else{
      line([26,51],[11,51],[11,9],[115,9],[115,51],[66,51],[49,65],[49,51],[26,51]);
      p.fillStyle='#b13c23';p.textAlign='center';p.font='bold 33px "Noto Sans Bengali","Bangla Sangam MN",sans-serif';p.fillText('কাল',63,42);
    }
    const rgba=p.getImageData(0,0,m.width,m.height).data, a=[];
    for(let j=0;j<m.height;j+=2)for(let k=0;k<m.width;k+=2){
      let q=4*(j*m.width+k);
      if(rgba[q+3]>100)a.push([(k-63)/126,(j-37)/126,rgba[q]>100]);
    }
    return a;
  }
  const icons=[0,1,2].map(glyph);
  let seed=392716;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const dots=[];
  for(let i=0;i<3400;i++){
    dots.push({x:rand(),y:rand(),u:rand(),v:rand()-.5,f:rand(),g:i%3,ink:i%7===0});
  }
  const box=(el,a)=>{let b=el.getBoundingClientRect();return {x:b.left-a.left+b.width*.5,y:b.top-a.top+b.height*.5,w:b.width,h:b.height}};
  function measure(){
    const a=stage.getBoundingClientRect();w=a.width;h=a.height;
    if(!a.width||!a.height)return;
    anchors=marks.map(m=>box(m,a));
    
    ratio=Math.min(2,devicePixelRatio||1,Math.sqrt(6500000/(w*h)));
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    targets=[];
    let counts=[0,0,0];
    for(const dot of dots){
      const g=dot.g, m=anchors[g], scale=Math.min(m.w*.79,m.h*1.58,202);
      const icon=icons[g], index=counts[g]++;
      const [x,y,ink]=icon[index%icon.length];
      targets.push([m.x+x*scale,m.y+y*scale,ink,index<icon.length,scale/126]);
    }
    ready=true;draw();schedule();
  }
  function draw(){
    if(!ready)return;
    ctx.clearRect(0,0,w,h);
    const influence=hot&&run?1:0;
    const fill=(x,y,size,o,red)=>{
      if(o<.02||x<0||x>w)return;
      if(influence){
        const dx=x-px,dy=y-py,ds=dx*dx+dy*dy;
        if(ds<14200){
          const dist=Math.sqrt(ds)+.1,force=(1-dist/120)**2;
          let wave=force*(43+impulse*59);
          x+=dx/dist*wave;y+=dy/dist*wave;
          size*=1+force*.52;red=red||force>.34;
        }
      }
      ctx.globalAlpha=limit(o);
      ctx.fillStyle=red?'#244f8b':'#16191d';
      ctx.fillRect(x-size/2,y-size/2,size,size);
    };
    for(let i=0;i<dots.length;i++){
      const o=dots[i],g=o.g,target=targets[i];
      if(!target[3])continue;
      const x=target[0],y=target[1];
      fill(x,y,Math.max(1.65,target[4]*1.48),.98,target[2]);
    }
    ctx.globalAlpha=1;
  }
  function beat(now){
    frame=0;
    if(document.hidden||!inFrame)return;
    impulse*=.88;
    draw();
    if(run&&impulse>.01)schedule();
  }
  function schedule(){if(!frame&&inFrame&&!document.hidden)frame=requestAnimationFrame(beat)}
  function move(e){
    let r=stage.getBoundingClientRect();px=e.clientX-r.left;py=e.clientY-r.top;
    if(anchors&&py<anchors[0].y-190&&!hot)return;
    hot=true;schedule();
  }
  stage.addEventListener('pointermove',move,{passive:true});
  stage.addEventListener('pointerdown',e=>{impulse=1;move(e)},{passive:true});
  stage.addEventListener('pointerleave',()=>{hot=false;schedule()});
  stage.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')hot=false;schedule()});
  stage.addEventListener('pointercancel',()=>{hot=false;schedule()});
  stage.classList.add('has-field');
  reduced.addEventListener?.('change',()=>{run=!reduced.matches;draw()});
  window.addEventListener('scroll',()=>{if(hot){hot=false;schedule()}},{passive:true});
  window.addEventListener('resize',measure);
  document.addEventListener('visibilitychange',schedule);
  if('ResizeObserver'in window)new ResizeObserver(measure).observe(stage);
  if('IntersectionObserver'in window)new IntersectionObserver(entries=>{inFrame=entries[0].isIntersecting;schedule()}).observe(stage);
  document.fonts?.ready.then(measure);
  measure();
})();
