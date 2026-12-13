const fs=require('fs');
const {JSDOM}=require('/home/hatch/workspace/eftest/node_modules/jsdom');
const html=fs.readFileSync('/home/hatch/workspace/tam-quoc-linh-hon/index.html','utf8');
let errors=[];
const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://localhost/',pretendToBeVisual:true,
  beforeParse(w){
    w.HTMLCanvasElement.prototype.getContext=function(){return new Proxy({canvas:this,measureText:()=>({width:10}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(t,k)=>k in t?t[k]:()=>{},set:(t,k,v)=>{t[k]=v;return true}})};
    w.HTMLCanvasElement.prototype.getBoundingClientRect=function(){return{left:0,top:0,width:960,height:540,right:960,bottom:540}};
    w.AudioContext=class{constructor(){this.currentTime=0;this.destination={};this.state='running'}createOscillator(){return{connect(){},start(){},stop(){},frequency:{value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}},type:''}}createGain(){return{connect(){},gain:{value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){}}}}createBuffer(){return{getChannelData:()=>new Float32Array(100)}}createBufferSource(){return{connect(){},start(){},stop(){}}}createBiquadFilter(){return{connect(){},frequency:{value:0},type:''}}resume(){}};
    w.addEventListener('error',e=>errors.push(e.message));
  }});
const w=dom.window;
setTimeout(async()=>{
  try{
    const res=await w.eval(`(async()=>{
      const out={battles:0,swaps:0,skills:0,fusions:0,duos:0,hangs:0,results:[]};
      speedMult=8;
      for(let b=0;b<6;b++){
        // random teams
        const ids=HEROES.map(h=>h.id).sort(()=>Math.random()-0.5);
        selAlly=[ids[0],ids[1]]; selEnemy=[ids[2],ids[3]];
        startBattle();
        out.battles++;
        let steps=0, lastProgress=Date.now();
        while(!gameOver && steps<300){
          steps++;
          if(busy||turn!=='ally'){ await sleep(60); if(Date.now()-lastProgress>20000){out.hangs++;break;} continue; }
          lastProgress=Date.now();
          // try fusion / duo / skill sometimes
          const fu=units.findIndex((u,i)=>i<2&&!u.dead&&u.soul>=100&&u.soulTurns<=0);
          if(fu>=0 && Math.random()<0.8){ out.fusions++; await executeSoulFusion(fu); continue; }
          if(duoRage>=100 && Math.random()<0.8){ out.duos++; await executeDuoCombo('ally'); continue; }
          let cast=false;
          if(Math.random()<0.5){
            outer: for(let i=0;i<2;i++){ const u=units[i]; if(u.dead) continue;
              for(let s=3;s>=0;s--){ const sk=u.hero.skills[s];
                if((u.mana[sk.gem]||0)>=getSkillCost(u,sk)){ out.skills++; await castSkill(i,s); cast=true; break outer; } } }
          }
          if(cast) continue;
          const mv=findBestMove('ally');
          if(mv){ out.swaps++; await trySwap(mv[0][0],mv[0][1],mv[1][0],mv[1][1]); }
          else { initBoard(); }
          await sleep(30);
        }
        out.results.push({battle:b,steps,gameOver,turn,busy,allyHp:units.slice(0,2).map(u=>Math.round(u.hp)),enemyHp:units.slice(2).map(u=>Math.round(u.hp))});
        await sleep(200);
      }
      return out;
    })()`);
    console.log(JSON.stringify(res,null,1));
    console.log('errors',errors.slice(0,10));
  }catch(e){ console.log('HARNESS ERROR',e.message); console.log('errors',errors.slice(0,10)); }
  process.exit(0);
},900);
