// All prices are regular-session data. US calendar dates stay independent of local time.
(() => {
  const display=document.querySelector('#display');
  if(!display || typeof priceHistory==='undefined')return;
  const find=q=>document.querySelector(q), all=q=>Array.from(display.querySelectorAll(q));
  const frame=find('.monitor'), modal=find('.market-expanded'), expand=find('.maximise');
  const board=find('#candle-board'), svg=board.querySelector('svg'), readout=all('.ohlc b');
  const names={AAPL:'Apple',MSFT:'Microsoft',NVDA:'NVIDIA'};
  const fmt=(day,year=true)=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',...(year?{year:'numeric'}:{}),timeZone:'UTC'}).format(new Date(day+'T00:00:00Z'));
  const price=n=>'$'+n.toFixed(2), volume=n=>(n/1e6).toFixed(1)+'M';
  const percent=n=>(n<0?'−':n>0?'+':'')+Math.abs(n).toFixed(2)+'%';
  const delta=(a,i)=>i>0?100*(a[i][4]/a[i-1][4]-1):null;
  const series=s=>priceHistory[s];
  const final=series('AAPL').length-1;
  let symbol='AAPL',index=final,period=30,first=0,app='stocks',lastApp='stocks',step,scaleY;
  const date=find('#trade-day'),prev=find('#prev-day'),next=find('#next-day'),change=find('#trade-change');
  const dayText=fmt(series(symbol)[final][0]);
  find('#prices-as-at').textContent='Through '+dayText+' · USD';
  function inspect(i) {
    index=Math.min(final,Math.max(first,i));
    const rows=series(symbol),[d,o,h,l,c,v]=rows[index],diff=delta(rows,index);
    date.dateTime=d;date.textContent=fmt(d);
    find('#trade-close').textContent=price(c);
    change.textContent=diff===null?'':percent(diff);change.dataset.sign=String(Math.sign(diff));
    change.title='Change from previous close';
    [o,h,l,c,v].forEach((n,k)=>{
      const field=readout[k];field.textContent=k===4?volume(n):n.toFixed(2);
      field.parentElement.title=['Open','High','Low','Close','Volume'][k]+' '+(k===4?v.toLocaleString('en-US'):price(n));
    });
    prev.disabled=index===first;next.disabled=index===final;
    board.setAttribute('aria-valuenow',index-first+1);
    board.setAttribute('aria-valuetext',names[symbol]+', '+fmt(d)+'. Open '+price(o)+', high '+price(h)+', low '+price(l)+', close '+price(c)+'. Volume '+v.toLocaleString('en-US')+' shares.');
    find('#v-guide').setAttribute('transform','translate('+((index-first+.5)*step)+' 0)');
    const horiz=find('#price-guide');
    horiz.setAttribute('transform','translate(0 '+scaleY(c)+')');
    horiz.querySelector('text').textContent=c.toFixed(2);
    for(const tag of all('.y-label'))tag.style.visibility=Math.abs(+tag.getAttribute('y')-7-scaleY(c))<25?'hidden':'visible';
  }
  function plot() {
    const rows=series(symbol).slice(-period);first=final+1-rows.length;
    for(const btn of all('[data-ticker]'))btn.setAttribute('aria-pressed',String(btn.dataset.ticker===symbol));
    for(const btn of all('[data-range]'))btn.setAttribute('aria-pressed',String(+btn.dataset.range===period));
    board.setAttribute('aria-valuemax',period);
    const low=Math.min(...rows.map(r=>r[3])),high=Math.max(...rows.map(r=>r[2]));
    const span=high-low||1,maxVol=Math.max(...rows.map(r=>r[5]));
    const rough=span/4,unit=10**Math.floor(Math.log10(rough)),interval=[1,1.5,2,2.5,3,4,5,6,8,10].find(n=>unit*n>=rough)*unit;
    const w=795;step=w/period;scaleY=n=>239-(n-low)*217/span;
    let content='';
    for(let t=Math.ceil(low/interval);t*interval<=high;t++){
      const y=scaleY(t*interval);
      content+='<path d="M0 '+y+'H'+w+'" stroke="#343a44" stroke-width="1.1"/><text class="y-label" x="894" y="'+(y+7)+'" text-anchor="end">'+Number((t*interval).toFixed(2))+'</text>';
    }
    for(let k=0;k<5;k++){
      const i=Math.round((period-1)*k/4),x=k===0?0:k===4?w:(i+.5)*step;
      const anchor=k===0?'start':k===4?'end':'middle';
      content+='<text text-anchor="'+anchor+'" x="'+x+'" y="338">'+fmt(rows[i][0],false)+'</text>';
    }
    content+='<path d="M0 256H795M0 309H795" stroke="#38404a"/><text x="890" y="294" text-anchor="end">Vol</text>';
    rows.forEach(([,o,h,l,c,v],i)=>{
      const x=(i+.5)*step,bw=Math.min(step*.60,55),tone=c<o?'var(--down)':'var(--up)';
      const top=scaleY(Math.max(o,c)),height=Math.abs(scaleY(o)-scaleY(c)),vol=48*v/maxVol;
      content+='<path stroke="'+tone+'" stroke-width="2.3" d="M'+x+' '+scaleY(h)+'V'+scaleY(l)+'"/>';
      content+='<rect x="'+(x-bw/2)+'" width="'+bw+'" y="'+(top-Math.max(0,2-height)/2)+'" height="'+Math.max(2,height)+'" fill="'+tone+'"/>';
      content+='<rect x="'+(x-bw/2)+'" width="'+bw+'" y="'+(309-vol)+'" height="'+vol+'" fill="'+tone+'" opacity=".52"/>';
    });
    content+='<g id="v-guide"><path d="M0 4V310" stroke="#fbfbff" opacity=".72" stroke-dasharray="4 5"/><rect width="'+step+'" height="306" x="'+(-step/2)+'" y="3" fill="white" opacity=".05"/></g>';
    content+='<g id="price-guide"><path stroke="#dee4ef" stroke-width="1.4" stroke-dasharray="4 4" opacity=".62" d="M0 0H802"/><rect width="98" height="31" x="802" y="-15.5" rx="2" fill="#edf2fa"/><text class="tag" text-anchor="middle" x="851" y="7"></text></g>';
    svg.innerHTML=content;inspect(index);
  }
  function openApp(name) {
    if(name==='desktop'&&app==='desktop')name=lastApp;
    if(name!=='desktop')lastApp=name;
    app=name;
    find('.wallpaper').hidden=app!=='desktop';find('.window').hidden=app==='desktop';
    for(const section of all('.window>section'))section.hidden=section.id!==app;
    for(const btn of all('[data-app]'))btn.setAttribute('aria-pressed',String(btn.dataset.app===app));
    if(app==='stocks')plot();
  }
  const list=find('#watchlist'), notes=find('#moves');
  list.innerHTML='<h3>My watchlist</h3><p>Last 30 trading days · Closing price and daily change on '+dayText+'</p>';
  notes.innerHTML='<h3>What happened that day?</h3><p>The biggest close-to-close move for each stock in these 30 sessions. Pick a date to see the candle.</p>';
  function shortcut(host,s,i,html){
    const b=document.createElement('button');b.type='button';b.className='stock-item';b.innerHTML=html;
    b.onclick=()=>{symbol=s;period=30;index=i;openApp('stocks');board.focus({preventScroll:true})};
    host.append(b);
  }
  for (const [s,title] of Object.entries(names)){
    const rows=series(s),changes=rows.map((_,i)=>delta(rows,i)),values=rows.map(r=>r[4]);
    const low=Math.min(...values),span=Math.max(...values)-low||1;
    const points=values.map((p,i)=>[i*110/final,34-31*(p-low)/span].join(',')).join(' ');
    const id='<span>'+s+'<small>'+title+'</small></span>';
    const pct=i=>'<span data-sign="'+Math.sign(changes[i])+'">'+percent(changes[i])+'</span>';
    const trend='<svg aria-hidden="true" viewBox="0 0 110 38"><polyline fill="none" stroke="#b3c6e6" stroke-width="1.8" points="'+points+'"/></svg>';
    shortcut(list,s,final,id+trend+'<span>'+price(values[final])+'</span>'+pct(final));
    const j=changes.reduce((best,n,k)=>Math.abs(n)>Math.abs(changes[best])?k:best,1);
    shortcut(notes,s,j,id+'<span>'+fmt(rows[j][0],false)+'</span>'+pct(j)+'<span>View ↗</span>');
  }
  for(const btn of all('[data-app]'))btn.onclick=()=>openApp(btn.dataset.app);
  for(const btn of all('[data-ticker]'))btn.onclick=()=>{symbol=btn.dataset.ticker;plot()};
  for(const btn of all('[data-range]'))btn.onclick=()=>{period=Number(btn.dataset.range);index=final;plot()};
  prev.onclick=()=>inspect(index-1);next.onclick=()=>inspect(index+1);
  function point(e) {
    if(e.type==='pointermove'&&e.pointerType==='touch'&&!e.buttons)return;
    const box=svg.getBoundingClientRect();
    const x=(e.clientX-box.left)*900/box.width;
    if(x>=0&&x<795)inspect(first+Math.floor(x/step));
  }
  board.addEventListener('pointermove',point,{passive:true});
  board.addEventListener('pointerdown',point,{passive:true});
  board.onkeydown=e=>{
    const dest={ArrowLeft:index-1,ArrowRight:index+1,ArrowUp:index+1,ArrowDown:index-1,Home:first,End:final}[e.key];
    if(Number.isInteger(dest)){e.preventDefault();inspect(dest)}
  };
  const normal=expand.innerHTML;
  function fullscreen(on){
    if(on){
      modal.append(display);modal.showModal();
      expand.innerHTML='<svg viewBox="0 0 20 20"><path d="M7 1v6H1m18 0h-6V1m6 12h-6v6M1 13h6v6"/></svg>';
    }else{
      frame.append(display);expand.innerHTML=normal;
    }
    expand.title=on?'Restore desktop':'Expand desktop';expand.setAttribute('aria-label',expand.title);
    expand.focus({preventScroll:true})
  }
  if(typeof modal.showModal!=='function')expand.hidden=true;
  expand.onclick=()=>modal.open?modal.close():fullscreen(true);
  modal.onclose=()=>fullscreen(false);
  modal.onclick=e=>{if(e.target===modal)modal.close()};
  function localTime(){
    const now=new Date(),timeZone='Asia/Dhaka';
    const time=now.toLocaleTimeString('en-GB',{timeZone,hour:'2-digit',minute:'2-digit'});
    for(const t of all('.dhaka-time'))t.textContent=time;
    find('#dhaka-day').textContent='Dhaka · '+now.toLocaleDateString('en-GB',{timeZone,weekday:'long',day:'numeric',month:'long'});
  }
  // A line drawing for the desktop background when the active window is minimised.
  const horizon=document.createElementNS('http://www.w3.org/2000/svg','svg');
  horizon.setAttribute('viewBox','0 0 960 600');horizon.setAttribute('preserveAspectRatio','none');horizon.setAttribute('aria-hidden','true');
  let curves='';
  for(let i=0;i<60;i++){
    const y=295+i*6;
    curves+='<path d="M0 '+y+'C200 '+(y-40+i*2)+' 245 '+(y+270-i*3)+' 530 '+(y+78)+' S810 '+(y-150+i*.6)+' 980 '+(y-76+i*2)+'" fill="none" stroke="#98afc2" opacity="'+(.12+i*.006)+'" stroke-width="1.2"/>';
  }
  horizon.innerHTML=curves;find('.wallpaper').prepend(horizon);
  localTime();plot();
  find('.computer').hidden=false;
  setInterval(localTime,15000);
})();
