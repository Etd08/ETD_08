"use strict";
/* Fictional panels only: nothing here touches the real computer or browser. */
function runCommand(cmd){
  const c=cmd.trim().toLowerCase();
  if(c==="status")return "SYSTEM: CONFUSED\nBUTTON: ANGRY\nDEVELOPER: UNDERPAID\nVISITOR: UNSTOPPABLE";
  if(c==="help")return "No help available.\nTry clicking something.";
  if(c==="hint"){S.run.flags.hinted=true;return "Secrets like: the top-left label, the little star, your keyboard (three letters of a certain brand), and patience."}
  if(c==="sudo")return "You are not the developer. Yet.";
  if(c==="remember"){
    if(S.secrets.length<3)return `I only remember curious people. Secrets found: ${S.secrets.length}/3.`;
    S.run.flags.loop=true;save();sfx("good");
    return "MEMORY ENABLED.\nThe final button will not forget you.";
  }
  return "Unknown command. The website blames you.";
}
function consolePanel(onStatus){
  const out=el("pre",{},"ETD SYSTEM TERMINAL");
  const input=el("input",{"aria-label":"Console command",placeholder:"type a command",autocomplete:"off",autocapitalize:"none"});
  const form=el("form",{class:"card"},out,input,el("button",{type:"submit"},"Run"));
  form.onsubmit=e=>{
    e.preventDefault();const c=input.value;if(!c.trim())return;
    out.textContent+="\n> "+c+"\n"+runCommand(c);out.scrollTop=1e6;input.value="";save();
    if(c.trim().toLowerCase()==="status"&&onStatus){const f=onStatus;onStatus=null;form.append(btn("Continue",f))}
  };
  return form;
}
function openControlRoom(){
  const view=el("div",{class:"card"},el("p",{class:"muted"},"Choose a panel."));
  const show=(...n)=>view.replaceChildren(...n);
  const text=t=>show(el("p",{},t));
  const sample=el("button",{type:"button",class:"big small"},"ME");
  modal("CONTROL ROOM",[el("div",{class:"row"},
    btn("Button Control",()=>show(sample,btn("Recolour",()=>{sample.style.background=sample.style.background?"":"#ffd23f";toast("Button: put it back.")}))),
    btn("Website Settings",()=>show(el("p",{},"Drama: maximum"),btn("Lower drama",()=>toast("Website: HOW DARE YOU.")))),
    btn("Developer Console",()=>show(consolePanel())),
    btn("Emergency Exit",()=>text("It is painted on. Very convincingly.")),
    btn("Unknown File",()=>text("Still unknown. Still a file."))),view]);
}
