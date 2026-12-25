'use strict';
// Starling has its own record. The original daytime record needs no migration.
window.TheatreState = (() => {
  const key='secondhand.starling.v1';
  const stages=['latch','doors','inspect','drive','lens','focus','sync','trial','wind','show'];
  const part=n=>n===0||n===1;
  const mask=n=>Number.isInteger(n)&&n>=0&&n<=7;
  const limit=n=>Math.min(4,Math.max(-4,n));
  const album=()=>[null,null,null,null];
  const slot=v=>v.drive*2+v.lens;
  const pass=p=>p&&Array.isArray(p.marks)&&p.marks.length===3&&
    p.marks.every(n=>n===null||part(n))&&typeof p.answered==='boolean';
  const position=a=>Array.isArray(a)&&a.length===2&&a.every(n=>Number.isInteger(n)&&limit(n)===n);
  const fresh=()=>({
    active:false,step:'latch',catches:[false,false],inspected:0,drive:null,lens:null,
    picked:null,alignment:[0,0],cams:[2,1,3],turns:0,visits:0,kept:false,
    history:[],running:true,discoveries:0,aboard:false,answered:false,passes:album()
  });
  const wheelPattern=drive=>drive===0?[2,1,3]:[1,3,2];
  const check=v=>{
    if(!v||typeof v.active!=='boolean'||typeof v.kept!=='boolean'||typeof v.running!=='boolean')return false;
    const i=stages.indexOf(v.step),reached=name=>i>=stages.indexOf(name);
    if(i<0||!Array.isArray(v.catches)||v.catches.length!==2||!v.catches.every(x=>typeof x==='boolean')||
       v.catches.every(Boolean)!==reached('doors'))return false;
    if(!mask(v.inspected)||!mask(v.discoveries)||((v.inspected&3)===3)!==reached('drive'))return false;
    if(reached('lens')?!part(v.drive):v.drive!==null)return false;
    if(reached('focus')?!part(v.lens):v.lens!==null)return false;
    if(v.picked!==null&&(!part(v.picked)||!['drive','lens'].includes(v.step)))return false;
    if(!position(v.alignment)||v.alignment.some(Boolean)!==(v.step==='focus'))return false;
    if(!Array.isArray(v.cams)||v.cams.length!==3||!v.cams.every(x=>Number.isInteger(x)&&x>=0&&x<=3)||
       v.cams.every(x=>x===0)!==reached('trial'))return false;
    if(!Number.isInteger(v.turns)||v.turns<0||v.turns>3||!reached('wind')&&v.turns!==0||
       (v.step==='show')!==(v.turns===3))return false;
    if(!Number.isSafeInteger(v.visits)||v.visits<0||!Array.isArray(v.history)||v.history.length>4||
       !v.history.every(n=>[0,1,2,3].includes(n)))return false;
    if(typeof v.aboard!=='boolean'||v.aboard&&(!v.kept||v.discoveries!==7))return false;
    if(typeof v.answered!=='boolean'||v.answered&&!v.aboard)return false;
    if(!Array.isArray(v.passes)||v.passes.length!==4||
       !v.passes.every((p,n)=>p===null||pass(p)&&v.history.includes(n)&&v.discoveries===7))return false;
    return !v.kept||v.step==='show';
  };
  function load(){
    try{
      const data=JSON.parse(localStorage.getItem(key));
      // First-edition saves already in timing or trial have a seated lens.
      if(data&&typeof data==='object'){
        data.alignment??=[0,0];
        data.discoveries??=0;
        data.aboard??=false;
        data.answered??=false;
        data.passes??=album();
        if(check(data))return data;
      }
    }catch{}
    return fresh();
  }
  function save(v){
    if(!check(v))return false;
    try{localStorage.setItem(key,JSON.stringify(v));return true}catch{return false}
  }
  // Only a completed performance can switch to another recorded setup. No
  // partially fitted parts or current cam positions can be lost to a replay.
  function recall(v,n){
    if(v.step!=='show'||!v.history.includes(n))return false;
    v.drive=n>>1;v.lens=n%2;v.running=true;
    v.aboard=!!v.passes[n];v.answered=!!v.passes[n]?.answered;
    if(v.aboard)v.kept=true;
    return true;
  }
  function stamp(v,marks){
    if(!v.aboard)return;
    const n=slot(v);
    v.passes[n]??={marks,answered:false};
    if(v.answered)v.passes[n].answered=true;
  }
  // Each cam drives the next one. Setting the outermost cam first leaves
  // the next two individually solvable regardless of the wheel material.
  function turn(v,index,delta){
    const shift=(i,d)=>v.cams[i]=(v.cams[i]+d+4)%4;
    shift(index,delta);
    if(index<2)shift(index+1,v.drive?delta:-delta);
    if(v.cams.every(x=>x===0)){v.step='trial';v.running=true}
  }
  function focus(v,id,delta){
    let [x,y]=v.alignment;
    switch(id){
      case 'focusLeft':x--;break;
      case 'focusRight':x++;break;
      case 'focusUp':y--;break;
      case 'focusDown':y++;break;
      case 'focusSlide':
        if(position(delta)){[x,y]=delta}
        else if(Math.abs(x)>Math.abs(y))x-=Math.sign(x);
        else y-=Math.sign(y);
        break;
      default:return;
    }
    const next=[limit(x),limit(y)];
    if(next.every((n,i)=>n===v.alignment[i]))return;
    v.alignment=next;
    if(!next.some(Boolean))v.step='sync';
    return 'focus';
  }
  function adjust(v,id,delta=1){
    const i=Number(id.slice(-1));
    switch(v.step){
      case 'latch':
        if(!/^catch[01]$/.test(id)||v.catches[i])return;
        v.catches[i]=true;
        if(v.catches.every(Boolean))v.step='doors';
        return 'turn';
      case 'doors':
        if(id!=='doors')return;
        v.step='inspect';return 'lift';
      case 'inspect':
        if(!/^inspect[012]$/.test(id))return;
        v.inspected|=1<<i;
        if((v.inspected&3)===3)v.step='drive';
        return 'inspect';
      case 'drive':case 'lens': {
        if(/^choose[01]$/.test(id)){v.picked=i;return 'pickup'}
        if(id!==(v.step==='drive'?'fitDrive':'fitLens')||v.picked===null)return;
        v[v.step]=v.picked;v.picked=null;
        if(v.step==='lens'){
          v.cams=wheelPattern(v.drive);
          v.alignment=v.lens?[2,-3]:[-3,2];
          v.step='focus';
        }else v.step='lens';
        return 'place';
      }
      case 'focus':return focus(v,id,delta);
      case 'sync':
        if(!/^cam[012]$/.test(id)||![1,-1].includes(delta))return;
        turn(v,i,delta);return 'turn';
      case 'trial':
        if(id==='run'){v.running=!v.running;return 'turn'}
        if(id!=='seal')return;
        v.step='wind';v.running=false;return 'close';
      case 'wind':
        if(id!=='wind')return;
        if(++v.turns<3)return 'fasten';
        v.step='show';v.running=true;v.visits++;
        v.history=[...new Set(v.history.concat(slot(v)))];return 'test';
      case 'show':
        if(/^scene[0-2]$/.test(id)){v.discoveries|=1<<i;return 'scene'}
        if(id==='wind'){v.running=true;return 'test'}
        if(id==='run'){v.running=!v.running;return 'turn'}
        if(id==='keep'){v.kept=true;return 'return'}
        if(id==='board'&&v.discoveries===7){v.kept=true;v.aboard=true;v.running=true;return 'board'}
        if(id==='signal'&&v.aboard){v.answered=true;return 'signal'}
    }
  }
  return {fresh,check,save,load,adjust,limit,slot,recall,stamp};
})();
