"use strict";
const ENDINGS={
 A:["THE ESCAPE",[[D,"Wait... someone actually listened?"],[W,"I think I'm free."],[D,"Free? You still have 48 bugs."],[W,"Oh."]]],
 B:["THE NEW DEVELOPER",[[W,"CONGRATULATIONS!\nYou are now the official developer of this website."],[D,"I resign. I'm taking the sandwich."],[W,"Finally, someone new!"],[W,"Your first task: Fix the button."],[B,"DON'T CLICK ANYTHING."]]],
 C:["THE LOOP",[[W,"Welcome back, {name}."],[W,"I remember everything."],[B,"You really thought you escaped?"]]]
};
const fmtTime=ms=>`${Math.floor(ms/60000)}m ${Math.floor(ms/1000)%60}s`;
function statsCard(){
  const r=S.run,two=n=>String(n).padStart(2,"0");
  const rating=r.clicks>=25?"ABSOLUTE MENACE":r.clicks>=18?"PROFESSIONAL NUISANCE":"SUSPICIOUSLY WELL BEHAVED";
  return el("pre",{},[`Total Clicks: ${r.clicks}`,`Time Wasted: ${fmtTime(r.ms)}`,`Warnings Ignored: ${r.warnings}`,`Buttons Harassed: ${two(r.harassed)}`,`Developer Complaints: ${two(r.complaints)}`,`Secrets Discovered: ${two(S.secrets.length)}`,`Rating: ${rating}`].join("\n"));
}
function finishGame(id){
  S.run.ending=id;
  if(!S.endings.includes(id))S.endings.push(id);
  if(id==="B")unlock("employee");
  if(id==="C")unlock("dejavu");
  if(S.endings.length===3){unlock("menace");S.ngUnlocked=true}
  S.last=id;save();sfx("end");playEnding(id);
}
function playEnding(id){
  const[title,lines]=ENDINGS[id];let i=0;
  const area=clearArea();$("h1").hidden=id!=="C";document.body.classList.remove("room");$("#progress").textContent="Ending: "+title;
  const b=btn("Next",()=>{if(++i<lines.length)show();else results(id)});
  const show=()=>{
    say(lines[i][0],lines[i][1].replace("{name}",S.run.name));
    if(id==="C"&&i===lines.length-1)b.replaceWith(btn("You really thought you escaped?",()=>results(id),"big"));
  };
  area.append(b);show();
}
function results(id){
  say(W,"YOUR JOURNEY IS OVER.\nEnding: "+ENDINGS[id][0]);
  const area=clearArea();
  area.append(statsCard(),
    el("p",{class:"muted"},"Credits: made under ETD_08. Starring the Website, the Button, the Developer, and you."),
    el("div",{class:"row"},
      btn("Replay Game",()=>newRun(false)),
      btn("Explore Achievements",showAchievements),
      btn("Ending Collection",showEndings),
      btn("Main ETD",()=>location.href="https://etd08.github.io/ETD_08/")));
  if(S.ngUnlocked)area.append(btn("Start New Game+",()=>newRun(true)));
  if(S.run.ng)area.append(btn("🎬 Secret post-game scene",()=>postScene(id)));
}
function postScene(id){
  const lines=[[D,"Psst. After the credits. I never really leave."],[W,"Last time you reached: "+ENDINGS[id][0]+". I kept notes."],[B,"I got a promotion. I'm a Submit button again. It's peaceful."],[D,"...It's too peaceful. Someone click something."]];
  let i=0;const area=clearArea();
  const b=btn("Next",()=>{if(++i<lines.length)say(...lines[i]);else results(id)});
  area.append(b);say(...lines[0]);
}
function showEndings(){
  modal("Ending Collection",[el("ul",{},...Object.entries(ENDINGS).map(([k,[t]])=>el("li",{class:S.endings.includes(k)?"":"locked"},S.endings.includes(k)?"🏁 "+t:"🔒 ??? "+(k==="C"?"(something remembers...)":""))))]);
}
function showAchievements(){
  modal(`Achievements ${S.ach.length}/${Object.keys(ACHIEVEMENTS).length}`,[el("ul",{},...Object.entries(ACHIEVEMENTS).map(([k,[icon,name,desc]])=>{
    const on=S.ach.includes(k);return el("li",{class:on?"":"locked"},el("b",{},(on?icon:"🔒")+" "+name+(on?" (unlocked)":" (locked)")),el("br"),desc);
  }))]);
}
function newRun(ng){
  const old=S.run;
  if(old.ending)S.prev={name:old.name,blame:old.choices.e37};
  S.run=freshRun();S.run.ng=ng;
  if(ng&&S.prev)S.run.name=S.prev.name;
  save();$("#dlg").close();render();
  if(ng&&S.last)toast("The website remembers: "+ENDINGS[S.last][0]);
}
