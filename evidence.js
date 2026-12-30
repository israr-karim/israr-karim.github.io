// The evidence sum from HireBetter's combine_evidence(), for the example on this page.
// Every switch adds one event at 80% confidence. No recording is involved.
(() => {
  const select=q=>document.querySelector(q),box=select("#signals");
  const buttons=[...box.querySelectorAll("button")];
  const logit=p=>Math.log(p/(1-p)),sigmoid=x=>1/(1+Math.exp(-x));
  const PRIOR=.04,CLEAR=.15,FLAG=.6,SURE=.8;
  function judge(on){
    let total=logit(PRIOR),concrete=false;
    // The signals here come from different channels, so each one counts in full.
    for(const b of on){
      if(b.dataset.weight)total+=b.dataset.weight*SURE;
      if("person" in b.dataset)concrete=true;
      if(b.dataset.minus)total-=b.dataset.minus;
    }
    let p=sigmoid(total),floor=false;
    if(concrete&&p<CLEAR){p=CLEAR+.01;floor=true}
    return {p,floor,decision:p<CLEAR?"clean":p>=FLAG?"flag":"review"};
  }
  const words={clean:"Clear",review:"Review",flag:"Flag"};
  const notes={
    clean:"Nothing here needs a closer look.",
    review:"The evidence isn’t strong enough to say. A person should look.",
    flag:"Strong evidence. A person still has to confirm it."
  };
  function show(){
    const on=buttons.filter(b=>b.getAttribute("aria-pressed")==="true"),r=judge(on);
    select("#risk-word").textContent=words[r.decision];
    select("#risk-number").textContent=Math.round(r.p*100)+"%";
    select("#risk-fill").style.width=r.p*100+"%";
    select("#risk-note").textContent=r.floor?"The score alone would clear this one. A concrete signal like this always goes to a person.":notes[r.decision];
  }
  for(const b of buttons)b.onclick=()=>{
    b.setAttribute("aria-pressed",String(b.getAttribute("aria-pressed")!=="true"));show();
  };
  box.hidden=false;select("#risk").hidden=false;show();
  window.hireBetterExample=judge;
})();
