// The same recorded Gemma answers are projected at every viewing angle.
// Coordinates never jitter. Point selections retain the source row's index.
(() => {
  const canvas = document.querySelector("#scatter");
  if (!canvas || typeof gradePoints === "undefined") return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const plot = canvas.closest(".plot");
  const pause = plot.querySelector("#pause");
  const filters = [...plot.querySelectorAll("[data-set]")];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const data = gradePoints.map(([words,uncertainty,entropy,disagree], id) =>
    ({x: entropy / .70, y: uncertainty / .30, z: Math.sqrt(words) / 16, disagree, id}));
  const clamp = (n, lo, hi) => Math.min(hi,Math.max(lo,n));
  const colours = ["#1c467b","#99551d"];
  const stage = document.createElement("div");
  stage.className = "scatter-stage";
  canvas.before(stage);
  stage.append(canvas);
  const tip = document.createElement("div");
  tip.className = "scatter-tip";
  tip.setAttribute("aria-hidden","true");
  tip.hidden = true;
  tip.innerHTML = '<strong></strong><span></span><span></span><span></span>';
  stage.append(tip);
  const tools = document.createElement("div");
  tools.className = "scatter-tools";
  tools.innerHTML = '<span id="scatter-help">Hover or tap a point to inspect it. Drag to rotate.<span class="sr-only"> Use the left and right arrow keys to inspect answers. Shift and the arrow keys turn the plot. Escape clears the selection.</span></span><button type="button">Reset view</button><span class="sr-only" role="status"></span>';
  stage.after(tools);
  const status = tools.querySelector('[role="status"]');
  canvas.tabIndex = 0;
  canvas.setAttribute("aria-describedby","scatter-help");
  canvas.hidden = pause.hidden = plot.querySelector(".filters").hidden = false;
  plot.querySelector("#no-plot").hidden = true;
  let playing = !reduced.matches, visible = true, group = 2;
  let yaw = .68, pitch = .40, last = 0, pending = 0;
  let projected = [], subset = data, selected = null, shown = null;
  let drag = null, pinned = false, hovering = false;
  let yawSpeed = 1, pitchSpeed = 1;

  function showTip(pt, w, h) {
    if (!pt) {
      tip.hidden = true;
      shown = null;
      return;
    }
    const {px,py,id} = pt;
    if (id !== shown) {
      const [words,u,e,d] = gradePoints[id];
      const lines = [
        d ? "Graders disagreed" : "Graders agreed",
        words + (words === 1 ? " word" : " words"),
        "Mean confidence " + +(100 - 100*u).toFixed(2) + "%",
        "Score entropy " + e.toFixed(3)
      ];
      lines.forEach((text,i) => {tip.children[i].textContent = text;});
      tip.dataset.kind = d;
      if (pinned) status.textContent = lines.join(". ");
      shown = id;
    }
    tip.hidden = false;
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    // Prefer a side position. On narrow screens use the space above or below.
    let x = px + 17, y = py - th/2;
    if (x + tw > w - 3) {
      if (px - tw >= 20) x = px - tw - 17;
      else {
        x = px - tw/2;
        y = py < h/2 ? py + 13 : py - th - 13;
      }
    }
    tip.style.left = Math.round(clamp(x,2,w-tw-2)) + "px";
    tip.style.top = Math.round(clamp(y,2,h-th-2)) + "px";
  }

  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if(!w || !h) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    if(canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    }
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,w,h);
    const cs = Math.cos(yaw), sn = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    // Scale the whole volume uniformly so the axis captions stay visible.
    const fit = Math.min(1,(h-45)/(w*(.615*sn+.472*cs)*sp+h*.48*cp));
    const xy = w*.615*fit, zsize = w*.472*fit, ysize = h*.48*fit;
    function point(x,y,z) {
      const a=(x-.5)*xy, b=(z-.5)*zsize;
      const depth=sn*a+cs*b;
      return [w*.505 + cs*a-sn*b, h*.484-depth*sp-(y-.5)*ysize*cp, depth*cp-(y-.5)*ysize*sp];
    }
    const line = (a,b,ink,width) => {
      ctx.strokeStyle=ink; ctx.lineWidth=width;
      ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
    };
    const grid = "rgba(62,78,98,.17)";
    const axes = "rgba(36,55,77,.57)";
    for(let i=0;i<=8;i++){
      line(point(i/8,0,0),point(i/8,0,1),grid,.8);
      line(point(0,0,i/8),point(1,0,i/8),grid,.8);
      if(i%2===0){
        line(point(0,i/8,1),point(1,i/8,1),grid,.75);
        line(point(1,i/8,0),point(1,i/8,1),grid,.75);
      }
    }
    for(const [x,z] of [[0,1],[1,1],[1,0]])line(point(x,0,z),point(x,1,z),grid,.8);
    line(point(0,0,0),point(0,0,1),axes,1);
    line(point(0,0,0),point(1,0,0),axes,1);
    line(point(0,0,1),point(0,1,1),axes,1);
    projected = subset.map(({x,y,z,disagree,id}) => {
      const [px,py,d] = point(x,y,z);
      const base = point(x,0,z);
      ctx.fillStyle = disagree ? "rgba(153,85,29,.09)" : "rgba(28,70,123,.08)";
      ctx.beginPath();ctx.ellipse(base[0],base[1],1.9,1,0,0,Math.PI*2);ctx.fill();
      return {px,py,d,disagree,id,base};
    }).sort((a,b)=>b.d-a.d);
    let active = null;
    for(const pt of projected){
      const {px,py,d,disagree,id} = pt;
      if(id===selected) active=pt;
      const radius = clamp(w*.0057,1.75,3.6)*(1-.74*d/w);
      ctx.fillStyle = colours[disagree];
      ctx.globalAlpha = Math.min(.96,.84-d/w*.61) * (selected === null ? 1 : .50);
      ctx.beginPath();
      if(disagree){
        const r=radius*1.21;
        ctx.moveTo(px-r,py);ctx.lineTo(px,py-r);ctx.lineTo(px+r,py);ctx.lineTo(px,py+r);ctx.closePath();
      } else ctx.arc(px,py,radius,0,Math.PI*2);
      ctx.fill();ctx.strokeStyle="rgba(255,255,246,.58)";ctx.lineWidth=.5;ctx.stroke();
    }
    ctx.globalAlpha=1;
    const label=(txt,p,dx,dy,align="center")=>{
      ctx.font="500 "+(w>400?12:10)+"px -apple-system,system-ui,sans-serif";
      ctx.textAlign=align;ctx.fillStyle="#515862";ctx.lineJoin="round";
      const len=ctx.measureText(txt).width;
      const xx=clamp(p[0]+dx,align==="left"?2:len/2+1,w-(align==="left"?len:len/2)-1);
      const yy=clamp(p[1]+dy,13,h-3);
      ctx.lineWidth=4;ctx.strokeStyle="#ffffff";ctx.strokeText(txt,xx,yy);
      ctx.fillText(txt,xx,yy);
    };
    label("Stated uncertainty",point(0,1,1),-1,-10,"left");
    label("Words",point(0,0,.52),-6,23);
    label("Score entropy",point(.54,0,0),7,23);
    label("0",point(0,0,0),0,12);
    if(w>=445) {
      label("0.70",point(1,0,0),9,13);
      label("256",point(0,0,1),-12,13);
      label("0.30",point(0,1,1),-21,3);
    }
    if(active) {
      const {px,py,disagree,base} = active;
      const colour=colours[disagree];
      ctx.setLineDash([3,3]);
      line([px,py],base,colour,1.25);
      ctx.setLineDash([]);
      ctx.beginPath();ctx.arc(px,py,7,0,2*Math.PI);
      ctx.fillStyle="#ffffff";ctx.fill();ctx.strokeStyle=colour;ctx.lineWidth=1.7;ctx.stroke();
      ctx.fillStyle=colour;ctx.beginPath();ctx.arc(px,py,4,0,2*Math.PI);ctx.fill();
    }
    showTip(active,w,h);
  }

  function update(now){
    pending = 0;
    if(!visible || document.hidden) return;
    if(playing && !hovering && !drag && selected===null) {
      const elapsed=last?Math.min(now-last,70):0;
      if(last && elapsed < 1000/24) {requestDraw(); return;}
      last=now;
      yaw += yawSpeed*elapsed*.000040;
      pitch += pitchSpeed*elapsed*.000008;
      if(yaw>.96) yawSpeed=-1;
      if(yaw<.43) yawSpeed=1;
      if(pitch>.46) pitchSpeed=-1;
      if(pitch<.32) pitchSpeed=1;
      requestDraw();
    } else last=0;
    draw();
  }
  function requestDraw() {
    if(!pending && visible && !document.hidden)pending=requestAnimationFrame(update);
  }
  function play(value) {
    playing=value;
    pause.textContent=value ? "Ⅱ  Pause" : "▶  Play";
    pause.setAttribute("aria-label",value ? "Pause 3D rotation" : "Play 3D rotation");
    last=0;requestDraw();
  }
  function pick(e) {
    const r=canvas.getBoundingClientRect();
    const x=e.clientX-r.left,y=e.clientY-r.top;
    let nearest=null, limit=e.pointerType==="touch"?32*32:16*16;
    for(const {px,py,id} of projected) {
      const dist=(x-px)**2+(y-py)**2;
      if(dist<=limit){nearest=id;limit=dist;}
    }
    return nearest;
  }
  function clear() {
    selected=null;pinned=false;status.textContent="";
    requestDraw();
  }
  function reset() {
    clear();
    yaw=.68;pitch=.4;yawSpeed=pitchSpeed=1;
    play(!reduced.matches);
  }
  function rotate(x,y) {
    yaw=clamp(x,.30,1.21);
    pitch=clamp(y,.19,.62);
    requestDraw();
  }
  canvas.addEventListener("pointerdown",e=>{
    if(!e.isPrimary || e.button!==0) return;
    drag={x:e.clientX,y:e.clientY,yaw,pitch,id:e.pointerId,moved:false};
    canvas.setPointerCapture(e.pointerId);
    requestDraw();
  });
  canvas.addEventListener("pointermove",e=>{
    if(!e.isPrimary) return;
    if(drag && e.pointerId===drag.id) {
      const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
      if(!drag.moved && Math.hypot(dx,dy)<5) return;
      if(!drag.moved) {
        drag.moved=true;
        canvas.classList.add("is-dragging");
        clear();play(false);
      }
      rotate(drag.yaw+dx*1.9/canvas.clientWidth,drag.pitch-dy*.95/canvas.clientHeight);
    } else if(e.pointerType!=="touch" && !pinned) {
      hovering=true;
      const next=pick(e);
      if(next!==selected){selected=next;requestDraw();}
    }
  });
  canvas.addEventListener("pointerup",e=>{
    if(!drag || e.pointerId!==drag.id) return;
    if(!drag.moved) {
      const next=pick(e);
      if(next===null || (pinned && next===selected)) clear();
      else {selected=next;pinned=true;shown=null;}
    }
    drag=null;
    canvas.classList.remove("is-dragging");
    requestDraw();
  });
  canvas.addEventListener("lostpointercapture",()=>{
    drag=null;
    canvas.classList.remove("is-dragging");
    requestDraw();
  });
  canvas.addEventListener("pointerleave",()=>{
    hovering=false;
    if(!drag && !pinned)clear();
    requestDraw();
  });
  canvas.addEventListener("keydown",e=>{
    const k=e.key;
    if(!["ArrowLeft","ArrowRight","ArrowDown","ArrowUp","Escape","Home"].includes(k))return;
    e.preventDefault();
    if(k==="Escape")return clear();
    if(k==="Home")return reset();
    if(e.shiftKey || k==="ArrowDown" || k==="ArrowUp") {
      clear();play(false);
      rotate(yaw+(k==="ArrowRight"?.08:k==="ArrowLeft"?-.08:0),pitch+(k==="ArrowUp"?.05:k==="ArrowDown"?-.05:0));
      return;
    }
    const i=subset.findIndex(pt=>pt.id===selected);
    const j=i===-1 && k==="ArrowLeft"?subset.length-1:(i+(k==="ArrowRight"?1:-1)+subset.length)%subset.length;
    pinned=true;selected=subset[j].id;
    requestDraw();
  });
  canvas.addEventListener("blur",clear);
  document.addEventListener("pointerdown",e=>{if(pinned && e.target!==canvas)clear();});
  tools.querySelector("button").addEventListener("click",reset);
  pause.addEventListener("click",()=>{clear();play(!playing);});
  for(const btn of filters)btn.addEventListener("click",()=>{
    clear();
    group=+btn.dataset.set;
    subset=group===2?data:data.filter(pt=>pt.disagree===group);
    filters.forEach(n=>n.setAttribute("aria-pressed",String(n===btn)));
    canvas.setAttribute("aria-label",group===2?"All 976 answers. The groups overlap.":(group?"488 answers with different human scores.":"488 answers with equal human scores."));
    requestDraw();
  });
  if("ResizeObserver" in window)new ResizeObserver(requestDraw).observe(canvas);
  else window.addEventListener("resize",requestDraw);
  if("IntersectionObserver" in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;last=0;requestDraw();}).observe(canvas);
  if(reduced.addEventListener)reduced.addEventListener("change",()=>play(!reduced.matches));
  document.addEventListener("visibilitychange",()=>{last=0;requestDraw();});
  play(playing);
})();
