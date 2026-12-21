(() => {
const canvas = document.getElementById('arena');
const ctx = canvas.getContext('2d');
const $ = id => document.getElementById(id);
let W=0,H=0,dpr=1, running=false,last=0,ko=0,hp=100,superCharge=0;
const world={w:900,h:900};
const player={x:450,y:690,r:23,speed:235,faceX:0,faceY:-1,invuln:0};
let bots=[],shots=[],particles=[];
let move={x:0,y:0},joystickId=null,fireHeld=false;
const colors=['#fa5c56','#ffb43b','#b875ed','#47c9a7'];

function resize(){
 dpr=Math.min(devicePixelRatio||1,2); W=canvas.clientWidth;H=canvas.clientHeight;
 canvas.width=Math.floor(W*dpr);canvas.height=Math.floor(H*dpr);
 ctx.setTransform(dpr,0,0,dpr,0,0);
}
addEventListener('resize',resize);resize();

function spawnBots(){
 bots=[];
 for(let i=0;i<4;i++) bots.push({x:170+(i%2)*560,y:145+Math.floor(i/2)*145,r:21,hp:2,color:colors[i%colors.length],speed:75+Math.random()*22,hit:0});
}
function reset(){ko=0;hp=100;superCharge=0;player.x=world.w/2;player.y=world.h*.77;shots=[];particles=[];spawnBots();updateHud();}
function updateHud(){$('ko').textContent='K.-O. '+ko;$('hp').textContent='❤️ '+hp;$('super').disabled=superCharge<100;$('super').textContent=superCharge>=100?'SUPER!':Math.floor(superCharge)+'%';}
function roundRect(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
function drawCharacter(x,y,r,color,isPlayer=false){
 ctx.fillStyle='#13223855';ctx.beginPath();ctx.ellipse(x,y+r*.78,r*1.1,r*.48,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
 ctx.lineWidth=4;ctx.strokeStyle=isPlayer?'#bceaff':'#ffffffaa';ctx.stroke();
 ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(x-r*.28,y-r*.12,5,7,-.15,0,Math.PI*2);ctx.ellipse(x+r*.28,y-r*.12,5,7,.15,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#20304a';ctx.beginPath();ctx.arc(x-r*.25,y-r*.1,2.4,0,7);ctx.arc(x+r*.25,y-r*.1,2.4,0,7);ctx.fill();
 if(isPlayer){ctx.fillStyle='#ffe16b';ctx.beginPath();ctx.arc(x,y-r-7,7,0,7);ctx.fill();}
}
function draw(){
 ctx.clearRect(0,0,W,H);
 const scale=Math.min(W/world.w,H/world.h);
 const ox=(W-world.w*scale)/2,oy=(H-world.h*scale)/2;
 ctx.save();ctx.translate(ox,oy);ctx.scale(scale,scale);
 // sol et damier
 ctx.fillStyle='#397e57';ctx.fillRect(0,0,world.w,world.h);
 for(let y=0;y<world.h;y+=90)for(let x=0;x<world.w;x+=90){if((x+y)%180===0){ctx.fillStyle='#438b5f';ctx.fillRect(x,y,90,90)}}
 // bordures
 ctx.strokeStyle='#8c5a35';ctx.lineWidth=28;ctx.strokeRect(14,14,world.w-28,world.h-28);
 // obstacles
 [[240,310,130,100],[530,450,125,110],[350,150,180,60],[350,680,180,55],[90,530,70,130],[740,250,70,130]].forEach(([x,y,w,h])=>{roundRect(x,y,w,h,18,'#986238');roundRect(x+8,y+7,w-16,h-18,13,'#c38a4c');});
 // bots
 bots.forEach(b=>{drawCharacter(b.x,b.y,b.r,b.hit>0?'#fff':b.color);ctx.fillStyle='#26344a';ctx.fillRect(b.x-23,b.y-34,46,6);ctx.fillStyle='#75ed75';ctx.fillRect(b.x-22,b.y-33,44*(b.hp/2),4);});
 // shots
 shots.forEach(s=>{ctx.fillStyle='#ffe66d';ctx.beginPath();ctx.arc(s.x,s.y,8,0,7);ctx.fill();ctx.strokeStyle='#fff7bd';ctx.lineWidth=3;ctx.stroke();});
 particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill();ctx.globalAlpha=1;});
 drawCharacter(player.x,player.y,player.r,'#258bea',true);
 // bar vie joueur
 ctx.fillStyle='#26344a';ctx.fillRect(player.x-28,player.y-42,56,7);ctx.fillStyle='#71ee81';ctx.fillRect(player.x-27,player.y-41,54*hp/100,5);
 ctx.restore();
}
function update(dt){
 if(!running)return;
 player.x+=move.x*player.speed*dt;player.y+=move.y*player.speed*dt;
 player.x=Math.max(55,Math.min(world.w-55,player.x));player.y=Math.max(55,Math.min(world.h-55,player.y));
 if(Math.hypot(move.x,move.y)>.1){player.faceX=move.x;player.faceY=move.y;}
 bots.forEach(b=>{
  let dx=player.x-b.x,dy=player.y-b.y,d=Math.hypot(dx,dy)||1;
  if(d>48){b.x+=dx/d*b.speed*dt;b.y+=dy/d*b.speed*dt;}
  else if(player.invuln<=0){hp=Math.max(0,hp-12*dt);player.invuln=.18;}
  b.hit=Math.max(0,b.hit-dt);
 });
 player.invuln=Math.max(0,player.invuln-dt);
 shots.forEach(s=>{s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;
  for(let i=bots.length-1;i>=0;i--){let b=bots[i];if(Math.hypot(s.x-b.x,s.y-b.y)<b.r+9){b.hp--;b.hit=.12;s.life=0;superCharge=Math.min(100,superCharge+13);if(b.hp<=0){ko++;burst(b.x,b.y,b.color);bots.splice(i,1);}break;}}
 });
 shots=shots.filter(s=>s.life>0&&s.x>0&&s.x<world.w&&s.y>0&&s.y<world.h);
 particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;});particles=particles.filter(p=>p.life>0);
 if(bots.length===0){spawnBots();$('message').textContent='Vague suivante !';setTimeout(()=>{$('message').textContent=''},1200);}
 if(hp<=0){running=false;$('message').textContent='K.-O. ! Appuie sur JOUER pour recommencer.';$('start').style.display='grid';}
 updateHud();
}
function burst(x,y,color){for(let i=0;i<12;i++){let a=Math.random()*Math.PI*2,v=40+Math.random()*150;particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.55,r:3+Math.random()*4,color});}}
function shoot(){
 if(!running)return;
 let target=bots.reduce((best,b)=>!best||Math.hypot(b.x-player.x,b.y-player.y)<Math.hypot(best.x-player.x,best.y-player.y)?b:best,null);
 let dx=target?target.x-player.x:player.faceX,dy=target?target.y-player.y:player.faceY,d=Math.hypot(dx,dy)||1;
 shots.push({x:player.x+dx/d*27,y:player.y+dy/d*27,vx:dx/d*480,vy:dy/d*480,life:1.1});
}
function superMove(){
 if(superCharge<100||!running)return;superCharge=0;
 bots.forEach(b=>{if(Math.hypot(b.x-player.x,b.y-player.y)<210){b.hp-=2;b.hit=.2;if(b.hp<=0){ko++;burst(b.x,b.y,b.color);}}});
 bots=bots.filter(b=>b.hp>0);burst(player.x,player.y,'#d7a4ff');updateHud();
}
function frame(t){let dt=Math.min((t-last)/1000||0,.033);last=t;update(dt);draw();requestAnimationFrame(frame);}
requestAnimationFrame(frame);

$('play').addEventListener('click',()=>{reset();running=true;$('start').style.display='none';$('message').textContent='Élimine les bots !';});
$('fire').addEventListener('pointerdown',e=>{e.preventDefault();fireHeld=true;shoot();});
['pointerup','pointercancel','pointerleave'].forEach(ev=>$('fire').addEventListener(ev,()=>fireHeld=false));
$('super').addEventListener('pointerdown',e=>{e.preventDefault();superMove();});
const stick=$('stick'),knob=$('knob');
function joystick(e){let r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,max=43,len=Math.hypot(dx,dy);if(len>max){dx=dx/len*max;dy=dy/len*max;}move.x=dx/max;move.y=dy/max;knob.style.transform=`translate(${dx}px,${dy}px)`;}
stick.addEventListener('pointerdown',e=>{e.preventDefault();joystickId=e.pointerId;stick.setPointerCapture(e.pointerId);joystick(e);});
stick.addEventListener('pointermove',e=>{if(e.pointerId===joystickId)joystick(e);});
function releaseStick(e){if(e.pointerId===joystickId){joystickId=null;move={x:0,y:0};knob.style.transform='translate(0,0)';}}
stick.addEventListener('pointerup',releaseStick);stick.addEventListener('pointercancel',releaseStick);
})();
