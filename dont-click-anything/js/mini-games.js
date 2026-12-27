"use strict";
/* Each game receives the area and a win() callback. Optional games offer a skip after a while. */
const skipLater=(area,win,ms=20000)=>later(()=>area.append(btn("Skip this (the website will judge you)",win,"plain")),ms);

function moveRandom(field,b){
  b.style.left=Math.random()*Math.max(0,field.clientWidth-b.offsetWidth)+"px";
  b.style.top=Math.random()*Math.max(0,field.clientHeight-b.offsetHeight)+"px";
}
function gameCatch(area,need,win){
  let got=0;
  const status=el("p",{class:"muted"},"Caught 0 / "+need),field=el("div",{class:"field"});
  const b=btn("CATCH ME",()=>{
    got++;status.textContent=`Caught ${got} / ${need}`;sfx("pop");
    if(got>=need){unlock("hunter");win()}else moveRandom(field,b);
  },"big small");
  field.append(b);area.append(status,field);moveRandom(field,b);
  every(()=>moveRandom(field,b),1300);skipLater(area,win);
}
function gameMemory(area,win){
  const icons=["🔴","⭐","🍌","🧦","🐙","🔔"],lengths=[3,4,5];
  let round=0,seq=[],pos=0,open=false,mistakes=0;
  const info=el("p",{class:"muted"}),grid=el("div",{class:"grid"});
  const keys=icons.map((s,i)=>btn(s,()=>{
    if(!open)return;
    if(seq[pos]!==i){mistakes++;sfx("error");open=false;info.textContent="Wrong. The button saw that. Watch again.";later(show,900);return}
    if(++pos===seq.length){
      open=false;
      if(++round===lengths.length){if(!mistakes)unlock("memory");win()}
      else{info.textContent="Correct! Getting harder...";later(start,900)}
    }
  }));
  function show(){
    open=false;pos=0;info.textContent=`Round ${round+1}/3: watch...`;
    seq.forEach((k,i)=>{later(()=>keys[k].classList.add("lit"),600*i+400);later(()=>keys[k].classList.remove("lit"),600*i+800)});
    later(()=>{open=true;info.textContent=`Round ${round+1}/3: your turn`},600*seq.length+500);
  }
  function start(){seq=Array.from({length:lengths[round]},()=>Math.random()*icons.length|0);show()}
  grid.append(...keys);area.append(info,grid);start();skipLater(area,win,30000);
}
function gamePassword(area,win){
  let tries=0;
  const out=el("pre",{},"ETD SECURE TERMINAL\nClue 1: it is the worst password in the world.\nClue 2: 'password', then the first three counting numbers.");
  const input=el("input",{"aria-label":"Password",placeholder:"password?",autocomplete:"off",autocapitalize:"none"});
  const roasts=["That's not it. It's not even close to being close.","Did you type that with your elbow?","The clues are right there. I'm pointing at them.","It's password123. It was always password123."];
  const form=el("form",{class:"card"},out,input,el("button",{type:"submit"},"Unlock"));
  form.onsubmit=e=>{
    e.preventDefault();
    const v=input.value.trim().toLowerCase();
    if(v==="password123"){sfx("good");S.run.flags.guessed=tries;win();return}
    sfx("error");out.textContent+="\n> "+v.slice(0,30)+"\n"+roasts[Math.min(tries++,3)];out.scrollTop=1e6;input.value="";
  };
  area.append(form);
}
