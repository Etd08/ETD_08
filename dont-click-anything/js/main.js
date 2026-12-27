"use strict";
function soundLabel(){$("#sound").textContent="Sound: "+(S.sound?"on":"off");$("#sound").setAttribute("aria-pressed",S.sound)}
$("#sound").onclick=()=>{S.sound=!S.sound;save();soundLabel();sfx("good")};
$("#achbtn").onclick=showAchievements;
$("#menubtn").onclick=()=>modal("Menu",[
  el("p",{class:"muted"},storageOK?"Progress saves automatically in this browser.":"This browser is blocking storage, so progress will not survive a reload."),
  el("div",{class:"row"},
    btn("Ending Collection",showEndings),
    btn("New Game",()=>modal("Start a new game?",[el("p",{},"Current run is lost. Achievements and endings stay."),btn("Yes, start over",()=>newRun(false))])),
    ...(S.ngUnlocked?[btn("New Game+",()=>modal("Start New Game+?",[el("p",{},"Current run is replaced."),btn("Yes",()=>newRun(true))]))]:[]),
    btn("Reset everything",()=>modal("Erase ALL progress?",[el("p",{},"Achievements, secrets and endings will be deleted."),btn("Yes, erase it",()=>{S=freshSave();save();soundLabel();$("#dlg").close();render()})])))
]);

/* ---------- Easter eggs ---------- */
let expClicks=0,decoClicks=0,bgClicks=0,typed="",idle=0;
$("#expno").onclick=()=>{if(++expClicks===3){secret("number","You poked the experiment number. Real menaces type E-T-D.")}};
$("#deco").onclick=()=>{if(++decoClicks===3)secret("star","The star was not decorative. It is now smug.")};
document.addEventListener("click",e=>{if(e.target===document.body||e.target.tagName==="MAIN"){if(++bgClicks===7)secret("bg","You clicked the background. It felt that.")}});
document.addEventListener("keydown",e=>{
  idle=0;
  if(e.target.tagName==="INPUT"||e.key.length!==1)return;
  typed=(typed+e.key.toLowerCase()).slice(-3);
  if(typed==="etd"){unlock("keyboard");secret("keys","E-T-D. Keyboard warrior detected.")}
});
["pointerdown","pointermove","touchstart"].forEach(t=>document.addEventListener(t,()=>idle=0,{passive:true}));
setInterval(()=>{
  if(document.hidden)return;
  if(!S.run.ending)S.run.ms+=1000;
  if(++idle===30&&S.run.index<15&&!S.run.ending){unlock("silent");secret("idle","You did nothing. Magnificently.")}
  if(S.run.ms%5000===0)save();
},1000);
window.addEventListener("pagehide",save);

soundLabel();
if(S.run.ending)results(S.run.ending);else render();
