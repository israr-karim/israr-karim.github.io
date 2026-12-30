(() => {
  const root=document.querySelector('.history'),select=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
  const chapters=all('.history-stage'),jump=all('button[data-step]'),full=select('#show-history'),previous=select('#previous-story'),next=select('#next-story');
  const move=matchMedia('(prefers-reduced-motion:reduce)');
  let current=0,expanded=false;
  function go(node){node.scrollIntoView({block:'start',behavior:move.matches?'instant':'smooth'})}
  function update(index,showAll=false){
    current=index;expanded=showAll;
    chapters.forEach((item,i)=>{item.hidden=!showAll&&i!==current;jump[i].setAttribute('aria-pressed',!showAll&&i===current)});
    const name=jump[current].querySelector('span').textContent;
    select('#chapter-no').textContent=showAll?'All versions · newest first':name+' · '+(current+1)+' of '+chapters.length;
    full.textContent=showAll?'One chapter at a time':'Read all versions';
    previous.disabled=!current;
    next.textContent=current===chapters.length-1?'Compare scores ↑':'Older chapter →';
    select('.turn-page').hidden=showAll;
  }
  function choose(index,showAll=false){
    update(index,showAll);
    // A shared chapter should reopen on the same set of notes.
    const id=showAll?'all-versions':chapters[index].id;
    try{history.replaceState(history.state,'','#'+id)}catch{}
  }
  function pick(index){
    if(index>=chapters.length){
      const heading=select('#comparison-title');
      heading.tabIndex=-1;heading.focus({preventScroll:true});go(select('#compare'));return
    }
    choose(index);jump[index].focus({preventScroll:true});go(select('.story-controls'));
  }
  jump.forEach((btn,i)=>btn.addEventListener('click',()=>{
    choose(i);
    if(btn.getBoundingClientRect().top<0)go(select('.story-controls'))
  }));
  previous.onclick=()=>pick(current-1);
  next.onclick=()=>pick(current+1);
  full.onclick=()=>choose(current,!expanded);
  function hash(){
    const target=document.getElementById(location.hash.slice(1));
    if(!target||!root.contains(target))return;
    const stage=target.closest('.history-stage');
    update(stage?chapters.indexOf(stage):0,target.id==='all-versions');
    const article=target.closest('.iteration');
    if(article)article.focus({preventScroll:true});
    (article||(stage?select('.story-controls'):target)).scrollIntoView({behavior:'instant'});
  }
  select('.story-controls').hidden=false;
  update(0);hash();
  addEventListener('hashchange',hash);
  let scene='Lab6',height='720';
  const tighter=select('#tight');
  function compare(){
    const rule=scene==='Lab6'&&tighter.checked?'tight':'methods';
    tighter.parentElement.hidden=scene!=='Lab6';
    all('.switchboard button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.recording===scene||b.dataset.size===height));
    all('.trial').forEach(t=>{t.hidden=t.dataset.recording!==scene||t.dataset.size!==height||t.dataset.rule!==rule});
  }
  for(const button of all('.switchboard button'))button.onclick=()=>{
    scene=button.dataset.recording||scene;height=button.dataset.size||height;compare()
  };
  tighter.onchange=compare;
  select('.switchboard').hidden=false;
  compare()
})();
