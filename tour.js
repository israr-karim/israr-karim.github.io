// All interactions run on the page. No accounts, requests or analytics.
(() => {
  const select = (q) => document.querySelector(q);
  const lab=select("#labels");
  if (lab) {
    lab.hidden=false;
    lab.onclick=()=>{
      const off=select(".frames").classList.toggle("unlabelled");
      lab.textContent=off?"Show labels":"Hide labels";
      lab.setAttribute("aria-pressed",String(!off));
    };
  }
  if(select(".choice-row")){
    select(".choice-row").hidden=false;select("#feedback").hidden=false;
    const messages=[
      "You read কাল as yesterday. That points to when I placed the order. What if I meant the one that’s due tomorrow?",
      "You read কাল as tomorrow. That points to the delivery date. What if I meant the order I placed yesterday?",
      "That’s the response I was looking for. “Do you mean the one you placed yesterday or the one due tomorrow?”"
    ];
    const opts=[...document.querySelectorAll("[data-order]")];
    for(const button of opts)button.onclick=()=>{
      for(const b of opts)b.setAttribute("aria-pressed",String(b===button));
      select("#feedback").textContent=messages[+button.dataset.order];
    };
  }
  const state = document.body.dataset.page;
  const stops = [
  [
    "Which one split the graders?",
    "Gemma gave two answers full marks five times each. One of the human graders had a different view. See if you can spot which answer it was.",
    "Show me the pair",
    "grading-study.html#compare"
  ],
  [
    "A visitor with a staff name",
    "Imagine visiting an office for the first time and getting a staff name at the door. Kazi’s early prototype did that to every visitor in one test. Here’s where he started.",
    "Go back to v1",
    "office-vision.html#v1"
  ],
  [
    "A tiny Bangla puzzle",
    "I need your help with a delivery. One order went in yesterday. Another arrives tomorrow. The catch? In Bangla, কাল can mean either day.",
    "Let me try",
    "bangla-study.html#order"
  ],
  [
    "Where did the beginning go?",
    "Kazi wanted a model to translate a weather forecast. In one example it missed the first 167 frames before it even got a chance to watch. Come see which frames made it through.",
    "Show me the frames",
    "sign-language.html#sampling"
  ],
  [
    "Which River did you mean?",
    "Imagine asking a colleague how many people work on River. They know two projects by that name. I’d ask a follow-up. Kazi built a way for the assistant to do that too.",
    "See how it works",
    "experience.html#assistant"
  ],
  [
    "What happened that day?",
    "Kazi follows tech stocks for fun. Open Notes on his desktop to find the biggest daily move for each stock. Have a theory about one of those days? Send him a message.",
    "Show me the chart",
    "index.html#contact"
  ]
];
  const start = {index:0,"grading-study":0,"office-vision":1,"bangla-study":2,"sign-language":3,education:3,hirebetter:0,experience:4};
  let at=start[state]||0;
  const guide = document.createElement("aside");
  guide.className="guide"; guide.setAttribute("aria-label","Portfolio guide");
  guide.innerHTML=`
    <div class="tour-sheet" id="tour-sheet" hidden>
      <div class="tour-top">
        <span>A little tour with Pixie</span>
        <button class="hide-pixel" type="button" aria-label="Minimise Pixie" title="Minimise Pixie">−</button>
        <button class="close-tour" type="button" aria-label="Close tour" title="Close tour">×</button>
      </div>
      <div aria-live="polite" aria-atomic="true" class="story">
        <span class="micro step"></span><h2></h2><p></p>
        <a class="visit" href="./index.html">Visit</a>
      </div>
      <div class="steer"><button type="button" class="prev">← Previous</button><button type="button" class="next">Next story →</button></div>
    </div>
    <div class="pixie-speech" hidden>
      <button type="button" class="pixie-line" aria-controls="tour-sheet"></button>
      <button type="button" class="pixie-hush" aria-label="Mute Pixie’s hints for this visit" title="Mute hints for this visit">×</button>
    </div>
    <button class="tour-open" type="button" aria-controls="tour-sheet" aria-label="Hi, take a quick tour with Pixie" aria-expanded="false">
      <span class="pixel-tab">Tour</span>
<svg class="pixel" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 26 24" aria-hidden="true" fill="currentColor">
  <g class="pixel-tail">
    <path d="M8 18H5v-1H4v-3H3v-2H1v6h1v2h2v1h4z"/>
  </g>
  <path d="M7 12h11v2h1v5h1v3H5v-4h1v-4h1z"/>
  <path d="M8 22v-2h1v2zm5 0v-3h1v3z" fill="#fff"/>
  <g class="pixel-head">
    <path d="M4 2h2v1h2v1h1v1h6V4h1V3h2V2h2v11h-1v2h-2v1H7v-1H5v-2H4z"/>
    <path d="M5 4h1v1h1v1H5zm14 0h-1v1h-1v1h2z" fill="#9da6b0"/>
    <g class="pixel-lids" fill="#fff">
      <g class="pixel-gaze"><path d="M7 8h3v4H7zm7 0h3v4h-3z"/><path d="M8 9h1v2H8zm7 0h1v2h-1z" fill="currentColor"/></g>
    </g>
    <path d="M11 12h2v1h-2z" fill="#fff"/>
    <path d="M2 10h3v1H2zm0 3h3v1H2zm17-3h3v1h-3zm0 3h3v1h-3z"/>
  </g>
  <g class="pixel-wave"><path d="M17 17h3v-2h1v-2h3v1h1v3h-1v1h-1v1h-2v1h-3z" stroke="#fff" stroke-width=".6"/><path fill="#fff" d="M22 14h1v1h-1zm-1 2h2v1h-2z"/></g>
</svg>
    </button>`;
  document.body.append(guide);
  const opener=select(".tour-open"), sheet=select(".tour-sheet"), close=select(".close-tour");
  const minimise=select(".hide-pixel"), robot=select(".pixel"), wave=select(".pixel-wave");
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame=0,preferenceKey="portfolio:pixie-compact";
  const remember=compact=>{
    guide.classList.toggle("compact",compact);
    try {sessionStorage.setItem(preferenceKey,compact?"1":"0")} catch {}
  };
  try {if(sessionStorage.getItem(preferenceKey)==="1")guide.classList.add("compact")} catch {}
  const render=()=>{
    const [title,desc,cta,href]=stops[at];
    select(".step").textContent="Story "+(at+1)+" of 6";
    select(".story h2").textContent=title;
    select(".story p").textContent=desc;
    select(".visit").textContent=cta+" →";
    select(".visit").href="./"+href;
  };
  function greet(){
    if(document.hidden||reduced.matches||guide.classList.contains("compact")||!sheet.hidden)return;
    if(!guide.classList.contains("waving"))guide.classList.add("waving");
  }
  wave.onanimationend=event=>{if(event.target===wave)guide.classList.remove("waving")};
  // A short aside after the reader settles. Share the cooldown across pages in this tab.
  const hints={
    "hello":["Hi, I’m Pixie. Want a tour?"],
    "index":["You press the keys. I usually sit on them.","Want to try a little puzzle in Bangla?","I know a shortcut to the stock charts."],
    "contact":["Kazi likes charts. I’m here for the cat photos.","Try Notes on the monitor. Pick a date."],
    "grading-study":["Can you guess which answer split the graders?","All those dots. I want to chase one."],
    "office-vision":["The doorway story started at a desk. Try v1.","My favourite side of a closed door? The other one."],
    "bangla-study":["If I ask for fish কাল, when do I get it?","Would you cancel an order or ask first?"],
    "sign-language":["Which part of the forecast did the model get to see?","Look at where the 32 frames came from."],
    "hirebetter":["Switch on one signal. Then try two.","I look away all the time. I’m a cat."],
    "education":["Ask Kazi where you got stuck. That’s the useful bit.","Have you found the four semesters of teaching?"],
    "experience":["Two projects called River. Which one do you mean?","I’d ask twice before counting the wrong team."]
  };
  const bubble=select(".pixie-speech"), line=select(".pixie-line"), hush=select(".pixie-hush");
  const key="portfolio:pixie-hints";
  const seen=new Set();
  let memory={}, timer, expiry, settled=0, story=0;
  function readHints(){
    try {memory=JSON.parse(sessionStorage.getItem(key))||{}} catch {}
  }
  function saveHints(){
    try {sessionStorage.setItem(key,JSON.stringify(memory))} catch {}
  }
  function silence(){
    clearTimeout(timer);
    clearTimeout(expiry);
    bubble.hidden=true;
  }
  function schedule(){
    silence();
    readHints();
    if(document.hidden||memory.muted||!sheet.hidden||guide.classList.contains("compact")||seen.size>=3)return;
    timer=setTimeout(speak,Math.max(3500,(memory.next||0)-Date.now()));
  }
  function retire(){
    if(bubble.matches(":focus-within")||bubble.matches(":hover")&&matchMedia("(hover:hover)").matches){
      expiry=setTimeout(retire,1000);
    }else schedule();
  }
  function placeBubble(){
    const controls=[...document.querySelectorAll("main a,main button,summary,.computer,#scatter,footer a")]
      .map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.bottom>innerHeight-220);
    for(const above of [false,true]){
      bubble.classList.toggle("above",above);
      const box=bubble.getBoundingClientRect();
      if(box.top>=6&&!controls.some(r=>r.bottom>box.top-3&&r.top<box.bottom+3&&r.right>box.left-8&&r.left<box.right+4))return true;
    }
    return false;
  }
  function speak(){
    if(document.hidden||!sheet.hidden||guide.classList.contains("compact"))return;
    if(Date.now()<settled||select("dialog[open]")||document.activeElement.matches("input,textarea,[contenteditable=true]")){
      timer=setTimeout(speak,2500);
      return;
    }
    const contact=state==="index"&&select("#contact").getBoundingClientRect().top<innerHeight*.6;
    const topic=contact?"contact":state==="index"&&!memory.next?"hello":state;
    const lines=hints[topic], i=(memory[topic]||0)%lines.length;
    if(seen.has(lines[i]))return;
    story=contact?5:topic==="index"?[0,2,5][i]:start[state];
    line.textContent=lines[i];
    bubble.hidden=false;
    // Keep controls and interactive figures usable even when they sit in Pixie’s corner.
    if(!placeBubble()){
      bubble.hidden=true;
      timer=setTimeout(speak,4500);
      return;
    }
    memory[topic]=i+1;
    memory.next=Date.now()+50000+Math.random()*20000;
    saveHints();
    seen.add(lines[i]);
    greet();
    expiry=setTimeout(retire,7000);
  }
  function muteHints(){
    const restore=bubble.matches(":focus-within");
    memory.muted=true;
    saveHints();
    silence();
    if(restore)opener.focus({preventScroll:true});
  }
  hush.onclick=muteHints;
  const toggle=(open,restore=true)=>{
    if(open){
      silence();
      memory.next=Date.now()+60000;
      saveHints();
    }
    sheet.hidden=!open;
    opener.setAttribute("aria-expanded",String(open));
    opener.setAttribute("aria-label",open?"Close Pixie’s tour":"Open Pixie’s tour");
    guide.classList.toggle("expanded",open);
    if(open){render();close.focus({preventScroll:true})}
    else {
      if(restore)opener.focus({preventScroll:true});
      schedule();
    }
  };
  line.onclick=()=>{at=story;toggle(true)};
  addEventListener("scroll",()=>{
    settled=Date.now()+1400;
    if(!bubble.hidden&&!bubble.matches(":focus-within"))schedule();
  },{passive:true});
  addEventListener("pagehide",silence);
  addEventListener("resize",()=>{
    if(!bubble.hidden&&!placeBubble())schedule();
  });
  addEventListener("pageshow",schedule);
  greet();
  schedule();
  opener.onpointerenter=greet;
  opener.onfocus=greet;
  opener.onclick=()=>{
    if(guide.classList.contains("compact"))remember(false);
    if(!bubble.hidden)at=story;
    toggle(sheet.hidden);
  };
  minimise.onclick=()=>{remember(true);toggle(false)};
  close.onclick=()=>toggle(false);
  select(".prev").onclick=()=>{at=(at+stops.length-1)%stops.length;render()};
  select(".next").onclick=()=>{at=(at+1)%stops.length;render()};
  select(".visit").onclick=()=>toggle(false,false);
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"){
      if(!sheet.hidden)toggle(false);
      else if(!bubble.hidden)muteHints();
      else if(guide.contains(document.activeElement))minimise.click();
    }
  });
  document.addEventListener("pointerdown",e=>{
    if(guide.contains(e.target))return;
    settled=Date.now()+1800;
    if(!sheet.hidden)toggle(false,false);
    else if(!bubble.hidden)schedule();
  });
  guide.addEventListener("focusout",e=>{if(e.relatedTarget&&!guide.contains(e.relatedTarget)&&!sheet.hidden)toggle(false,false)});
  document.addEventListener("visibilitychange",schedule);
  if(reduced.addEventListener)reduced.addEventListener("change",()=>guide.classList.remove("waving"));
  // Track the viewer without moving the hit target or intercepting page gestures.
  let px=0,py=0;
  function look(){
    frame=0;
    const r=robot.getBoundingClientRect();
    const dx=px-r.x-r.width*.43,dy=py-r.y-r.height*.39;
    const norm=Math.max(Math.hypot(dx,dy),100);
    robot.style.setProperty("--eye-x",(.78*dx/norm).toFixed(2)+"px");
    robot.style.setProperty("--eye-y",(.45*dy/norm).toFixed(2)+"px");
    robot.style.setProperty("--tilt",(3.4*dx/norm).toFixed(2)+"deg");
  }
  addEventListener("pointermove",e=>{
    if(e.pointerType==="touch"||reduced.matches||guide.classList.contains("compact"))return;
    px=e.clientX;py=e.clientY;
    if(!frame)frame=requestAnimationFrame(look);
  },{passive:true});
})();
