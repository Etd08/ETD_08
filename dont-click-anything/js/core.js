"use strict";
const $=s=>document.querySelector(s);
const KEY="etd-dca-save-v1";
const freshRun=()=>({index:0,done:[],choices:{},flags:{},clicks:0,warnings:0,harassed:0,complaints:0,ms:0,name:"Visitor",ng:false,ending:null});
const freshSave=()=>({version:1,run:freshRun(),ach:[],endings:[],secrets:[],sound:false,ngUnlocked:false,last:null});

/* ---------- save system ---------- */
let storageOK=true;
function load(){
  let raw=null;
  try{raw=localStorage.getItem(KEY)}catch{storageOK=false}
  if(!raw)return freshSave();
  try{
    const s=JSON.parse(raw), r=s.run;
    const arrays=[s.ach,s.endings,s.secrets,r.done].every(Array.isArray);
    if(s.version!==1||!arrays||!Number.isInteger(r.index)||r.index<0||r.index>=EVENTS.length)throw 0;
    return {...freshSave(),...s,run:{...freshRun(),...r}};
  }catch{
    try{localStorage.setItem(KEY+"-corrupt",raw)}catch{}
    return freshSave();
  }
}
let S=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch{storageOK=false}}

/* ---------- sound (synthesised, off by default) ---------- */
let ac;
const TONES={click:[220],pop:[520,780],error:[160,110],load:[300,360,420],good:[520,660,880],dev:[440,330],end:[392,494,587,784,988]};
function sfx(name){
  if(!S.sound)return;
  try{
    ac=ac||new(window.AudioContext||window.webkitAudioContext)();
    ac.resume();
    TONES[name].forEach((f,i)=>{
      const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.11;
      o.type="triangle";o.frequency.value=f;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);
      o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.18);
    });
  }catch{}
}

/* ---------- UI helpers ---------- */
function el(tag,props={},...kids){
  const e=document.createElement(tag);
  for(const[k,v]of Object.entries(props)){
    if(k==="class")e.className=v;else if(k.startsWith("on"))e[k]=v;else e.setAttribute(k,v);
  }
  e.append(...kids);return e;
}
const btn=(label,fn,cls="")=>el("button",{class:cls,type:"button",onclick:e=>{sfx("click");fn(e)}},label);
function say(who,text){
  $("#who").textContent=who;const l=$("#line");l.textContent=text;
  l.classList.remove("pop");void l.offsetWidth;l.classList.add("pop");
  if(who==="THE DEVELOPER"){$("#who").textContent="🧑‍💻 "+who;sfx("dev")}
}
/* timers are cleared whenever the screen changes */
let timers=[];
const later=(fn,ms)=>timers.push(setTimeout(fn,ms));
const every=(fn,ms)=>timers.push(setInterval(fn,ms));
function clearArea(){timers.forEach(clearTimeout);timers=[];$("#area").replaceChildren();return $("#area")}

function toast(t){const n=el("div",{class:"toast"},t);$("#toasts").append(n);setTimeout(()=>n.remove(),4000)}
function unlock(id){
  if(S.ach.includes(id))return;
  S.ach.push(id);save();sfx("good");
  toast(ACHIEVEMENTS[id][0]+" Achievement: "+ACHIEVEMENTS[id][1]);
}
function secret(id,msg){
  if(S.secrets.includes(id))return false;
  S.secrets.push(id);save();sfx("pop");toast("🥚 Secret "+S.secrets.length+": "+msg);return true;
}
function modal(title,nodes){
  const d=$("#dlg");
  d.replaceChildren(el("h2",{},title),...nodes,el("div",{class:"row"},btn("Close",()=>d.close())));
  if(!d.open)d.showModal();
}
