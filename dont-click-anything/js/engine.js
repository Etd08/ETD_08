"use strict";
let busy=false;
function complete(){
  const ev=EVENTS[S.run.index];
  if(!S.run.done.includes(ev.id))S.run.done.push(ev.id);
  if(S.run.index<EVENTS.length-1)S.run.index++;
  save();render();
}
/* show a reaction, then wait for Continue */
function react(who,text){say(who,text);const a=clearArea();a.append(btn("Continue",complete));a.firstChild.focus()}
function mainClick(){
  S.run.clicks++;S.run.warnings++;
  if(S.run.clicks>=10)unlock("control");
}
function render(){
  const ev=EVENTS[S.run.index],area=clearArea(),r=S.run;
  document.body.classList.toggle("room",ev.act===4);
  $("h1").hidden=ev.act>1&&ev.act<5;
  $("#progress").textContent=`Act ${ev.act} of 5 · Event ${ev.n}/80`;
  say(ev.who,(r.ng&&ev.ng)||ev.text);
  if(ev.who===D)r.complaints++;
  if(ev.act===4||ev.act===5)area.append(btn("🚪 Control Room",openControlRoom,"plain"));
  const next=()=>{sfx("pop");complete()};
  const h={
    click(){area.prepend(btn(ev.label,()=>{mainClick();next()},"big "+(ev.cls||"")))},
    popup(){area.append(el("div",{class:"card warn",role:"group","aria-label":ev.title},
      el("h2",{},ev.title),el("p",{},ev.body),
      el("div",{class:"row"},...ev.buttons.map(b=>btn(b,()=>{r.choices[ev.id]=b;next()})))));sfx("error")},
    choice(){area.append(el("div",{class:"row"},...ev.options.map(([l,reply])=>btn(l,()=>{r.choices[ev.id]=l;r.harassed++;react(ev.who,reply)}))))},
    say(){
      let i=0;
      const b=btn("Next",()=>{if(++i<ev.lines.length)show();else next()});
      const show=()=>{
        let[who,t]=ev.lines[i];if(i===0&&r.ng&&ev.ng)t=ev.ng+(S.prev?.blame?` Last time you blamed: "${S.prev.blame}". I wrote it down.`:"");
        if(r.ng&&i===ev.lines.length-1&&ev.ngExtra)t+="\n\n(Hidden line) "+ev.ngExtra;
        say(who,t);if(i===ev.lines.length-1)b.textContent="Continue";
      };
      if(ev.newui)area.append(el("div",{class:"card"},el("h2",{},"🚀 ButtonCloud Pro"),el("p",{},"Leverage your clicks. Monetise your regret.")));
      if(ev.party)area.append(el("p",{class:"display"},"🎊 🎉 🎊"));
      area.append(b);show();
    },
    escape(){
      let n=0,last=0;
      const field=el("div",{class:"field"});
      const dodge=()=>{if(n<ev.times&&Date.now()-last>250){last=Date.now();n++;moveRandom(field,b);say(B,["Too slow!","Missed me!","My legs! I don't have legs!","Okay... I'm... tired."][(n-1)%4])}};
      const b=btn(ev.label,()=>{if(n<ev.times){dodge();return}unlock("hunter");mainClick();r.harassed++;next()},"big small");
      b.onpointerenter=e=>{if(e.pointerType==="mouse")dodge()};
      field.append(b);area.append(el("p",{class:"muted"},"Hover, tap or press Enter. It gets tired."),field);moveRandom(field,b);
    },
    clones(){
      const real=Math.random()*ev.count|0;let misses=0;
      const grid=el("div",{class:"grid"});
      const hint=el("p",{class:"muted"},"Pick the real one.");
      for(let i=0;i<ev.count;i++)grid.append(btn("🔴",e=>{
        if(i===real){r.harassed++;next();return}
        e.currentTarget.textContent="🤡";e.currentTarget.disabled=true;
        if(++misses===3){grid.children[real].classList.add("shake");hint.textContent="The real one is sweating."}
      }));
      area.append(hint,grid);
    },
    captcha(){
      const grid=el("div",{class:"grid"});
      ["🔘","🔴","⏯️","🆗","🛎️","👔","🧥","🅱️","⏹️"].forEach((s,i)=>grid.append(el("button",{type:"button","aria-pressed":"false","aria-label":"Image "+(i+1)+", contains a button",onclick:e=>e.currentTarget.setAttribute("aria-pressed",e.currentTarget.getAttribute("aria-pressed")!=="true")},s)));
      area.append(grid,btn("Verify",()=>{
        const n=grid.querySelectorAll("[aria-pressed=true]").length;
        if(n===9)react(W,"All of them. Correct. Shirts have buttons too. You are suspiciously thorough.");
        else{sfx("error");say(W,`You picked ${n}. EVERY image contains a button. Yes, the coat too.`)}
      }));
    },
    loading(){
      const fill=el("i");area.append(el("div",{class:"bar"},fill));sfx("load");
      later(()=>fill.style.width="99%",100);
      later(()=>{say(W,"99%. It has been 99% for emotionally a year.");area.append(btn("Poke the button to hurry it",()=>react(B,"I was thinking about lunch. Done now. 100%.")))},3500);
    },
    find(){
      const field=el("div",{class:"field"});
      const b=btn("•",()=>react(B,"HOW. I was one dot big."),"tiny");
      field.append(b);area.append(el("p",{class:"muted"},"Find the button hiding in this box. It's a dot."),field);
      moveRandom(field,b);later(()=>b.classList.add("shake"),8000);
    },
    patience(){
      let n=0;const fill=el("i");
      const b=btn(ev.label||"Poke",()=>{
        r.harassed++;fill.style.width=(++n/ev.clicks*100)+"%";
        if(ev.bar===false)say(B,["No.","Still no.","I'm the same size. Emotionally bigger."][n-1]||"");
        if(n>=ev.clicks)react(ev.who,ev.bar===false?"I did not grow. Celebrate my consistency.":"Patience level: none. Congratulations.");
      },ev.cls||"");
      if(ev.bar!==false)area.append(el("div",{class:"bar"},fill));
      area.append(b);
    },
    contract(){
      const name=el("input",{"aria-label":"Sign with your name",placeholder:"Sign your name (optional)",maxlength:"20"});
      const box=el("input",{type:"checkbox",style:"width:auto"});
      const form=el("form",{class:"card"},el("p",{},"TERMS: 1) You will not blame the developer. 2) The button owns your weekends. 3) Clause 3 is missing and legally furious."),name,el("label",{},box," I accept, somehow"),el("button",{type:"submit"},"Sign"));
      form.onsubmit=e=>{e.preventDefault();if(!box.checked){say(D,"Tick the box. The box has feelings too.");return}r.name=name.value.trim()||"Visitor";react(D,`Thank you, ${r.name}. This contract is binding in zero countries.`)};
      area.append(form);
    },
    quiz(){
      let i=0;const card=el("div",{class:"card"});
      const show=()=>{const[q,opts,a]=ev.qs[i];card.replaceChildren(el("h2",{},q),...opts.map((o,j)=>btn(o,()=>{
        if(j!==a){sfx("error");say(W,"Incorrect. Think dumber.");return}
        if(++i<ev.qs.length){say(W,"Correct. Disturbing.");show()}else react(W,"Your IQ is: BUTTON.");
      })))};
      area.append(card);show();
    },
    army(){
      let left=ev.pops.length;
      area.append(...ev.pops.map(t=>{const c=el("div",{class:"card warn"},el("p",{},t));c.append(btn("Dismiss",()=>{c.remove();sfx("pop");if(!--left)next()}));return c}));
    },
    catch(){gameCatch(area,ev.need,()=>react(B,"Maintenance complete. I feel 5% more clickable."))},
    memory(){gameMemory(area,()=>react(W,"Fine. You have a memory. Unfortunately, so do I."))},
    password(){gamePassword(area,()=>react(D,"'password123'. I thought the 123 made it military grade."))},
    paint(){
      const sample=el("button",{type:"button",class:"big"},"ME");
      const gripes=["Red was my whole personality.","I look like a traffic cone.","A circle?! I have edges to think about.","Too big. I can see my own pixels.","Small again. Story of my life."];
      let n=0;
      const change=fn=>{fn();say(B,gripes[n++%gripes.length]);if(n===3)area.append(btn("Stop tormenting it",next))};
      area.append(sample,el("div",{class:"row"},
        btn("Colour",()=>change(()=>sample.style.background=["#ffd23f","#3fd6ff","#ff3b3b"][n%3])),
        btn("Shape",()=>change(()=>sample.style.borderRadius=["999px","0","18px"][n%3])),
        btn("Size",()=>change(()=>sample.style.fontSize=["2rem",".9rem","1.3rem"][n%3]))));
    },
    console(){area.append(consolePanel(next))},
    file(){
      area.append(btn("📄 DO_NOT_OPEN_FINAL_FINAL_2.txt",()=>{
        unlock("detective");if(!r.flags.hinted)unlock("nohint");
        const a=clearArea();say(W,"You opened it. Obviously.");
        a.append(el("pre",{},"Dear whoever is reading this,\n\nIf you have reached this file,\nplease tell the visitor to stop clicking.\n\nI have tried everything.\n\nRegards,\nThe Previous Developer."),btn("Continue",complete));
      }));
    },
    calc(){
      const screen=el("pre",{},"0");let seq="";
      const press=k=>{
        if(k==="C")seq="";else seq+=k;
        screen.textContent=seq||"0";
        if(seq==="1+1="){screen.textContent="1 + 1 = 2";react(W,"1 + 1 = 2. I have never been so happy. That is the only sum I know.")}
        else if(!"1+1=".startsWith(seq)){sfx("error");screen.textContent="ERROR: only 1+1= is supported";seq=""}
      };
      const grid=el("div",{class:"grid"},...["1","2","3","+","-","×","=","C","0"].map(k=>btn(k,()=>press(k))));
      area.append(el("div",{class:"card"},screen,grid,el("p",{class:"muted"},"Try 1 + 1 =")));
    },
    exit(){
      let at=0;const order=["Painted door","Cat flap","Actual door"];
      area.append(el("div",{class:"row"},...[order[2],order[0],order[1]].map(d=>btn(d,()=>{
        if(d!==order[at]){at=0;sfx("error");say(W,"Wrong order. Start with the painted one.");return}
        say(W,"Click. Something unlocked.");
        if(++at===3)react(W,"The exit opens onto... another control room. Budget cuts.");
      }))));
    },
    tasks(){
      const list=el("div",{class:"card"});let left=3;
      const finish=(card,msg)=>{card.replaceChildren(el("p",{},"✅ "+msg));sfx("good");if(!--left)list.append(btn("Install Version 2.0",()=>react(D,"Version 2.0 installed. It is identical. I'm so proud.")))};
      const task=(title,...controls)=>{const c=el("div",{class:"row"},el("p",{},title),...controls);list.append(c);return c};
      const a=task("1. Convince the button it is not a button.",btn("You're a lamp",()=>finish(a,"The button now believes it is a lamp.")),btn("You're a biscuit",()=>finish(a,"The button is now a biscuit. Do not dunk.")));
      const pw=el("input",{"aria-label":"Developer's password",placeholder:"his password",autocapitalize:"none"});
      const b=task("2. Help the developer remember his password.",pw,btn("Remind him",()=>{if(pw.value.trim().toLowerCase()==="password123")finish(b,"He wrote it on his forehead.");else{sfx("error");say(D,"No... it had 'password' in it. And then numbers. Easy ones.")}}));
      const c=task("3. Give the website a compliment.",...["Nice pixels","Great timing","You'd make a fine calculator"].map(t=>btn(t,()=>finish(c,"The website is blushing in #ff3b3b."))));
      area.append(list);
    },
    recap(){area.append(statsCard(),btn("Continue",next))},
    final(){
      area.prepend(btn("CLICK TO FINISH",()=>{mainClick();finishGame(r.flags.loop?"C":"B")},"big"),btn("Refuse. Close the tab of my heart and leave.",()=>finishGame("A")));
    }
  }[ev.type];
  h();
  save();
}
