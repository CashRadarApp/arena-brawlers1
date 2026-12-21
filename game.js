
(() => {
const canvas = document.getElementById("arena");
const ctx = canvas.getContext("2d");
const $ = id => document.getElementById(id);

let W=0,H=0,dpr=1,running=false,last=0,ko=0,hp=100,superCharge=0;
const world={w:900,h:900};
const player={x:450,y:690,r:23,speed:235,faceX:0,faceY:-1,invuln:0};

let bots=[],shots=[],particles=[],decor=[];
let move={x:0,y:0},joystickId=null;

const colors=["#fa5c56","#ffb43b","#b875ed","#47c9a7"];

function resize(){
 dpr=Math.min(devicePixelRatio||1,2);
 W=canvas.clientWidth;H=canvas.clientHeight;
 canvas.width=Math.floor(W*dpr);
 canvas.height=Math.floor(H*dpr);
 ctx.setTransform(dpr,0,0,dpr,0,0);
}
addEventListener("resize",resize);
resize();

function makeDecor(){
 decor=[];
 for(let i=0;i<190;i++){
  decor.push({
   x:25+Math.random()*850,
   y:25+Math.random()*850,
   r:2+Math.random()*5,
   color:Math.random()>.5?"#5da66a":"#2f704e"
  });
 }
}
makeDecor();

function spawnBots(){
 bots=[];
 for(let i=0;i<4;i++){
  bots.push({
   x:170+(i%2)*560,
   y:145+Math.floor(i/2)*145,
   r:22,hp:2,
   color:colors[i],
   speed:75+Math.random()*22,
   hit:0,
   phase:Math.random()*6
  });
 }
}

function reset(){
 ko=0;hp=100;superCharge=0;
 player.x=450;player.y=690;
 shots=[];particles=[];
 spawnBots();updateHud();
}

function updateHud(){
 $("ko").textContent="K.-O. "+ko;
 $("hp").textContent="❤️ "+Math.ceil(hp);
 $("super").disabled=superCharge<100;
 $("super").textContent=superCharge>=100?"SUPER!":Math.floor(superCharge)+"%";
}

function rounded(x,y,w,h,r,color){
 ctx.fillStyle=color;
 ctx.beginPath();
 ctx.roundRect(x,y,w,h,r);
 ctx.fill();
}

function shadow(x,y,rx,ry){
 ctx.fillStyle="rgba(13,35,30,.28)";
 ctx.beginPath();
 ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
 ctx.fill();
}

function drawGround(){
 const g=ctx.createLinearGradient(0,0,900,900);
 g.addColorStop(0,"#4d9860");
 g.addColorStop(1,"#286c49");
 ctx.fillStyle=g;
 ctx.fillRect(0,0,900,900);

 for(let y=0;y<900;y+=90){
  for(let x=0;x<900;x+=90){
   if((x+y)%180===0){
    ctx.fillStyle="rgba(160,220,130,.09)";
    ctx.fillRect(x,y,90,90);
   }
  }
 }

 decor.forEach(d=>{
  ctx.fillStyle=d.color;
  ctx.globalAlpha=.55;
  ctx.beginPath();
  ctx.arc(d.x,d.y,d.r,0,Math.PI*2);
  ctx.fill();
 });
 ctx.globalAlpha=1;

 // Bordure de l'arène
 ctx.strokeStyle="#533b2b";
 ctx.lineWidth=34;
 ctx.strokeRect(17,17,866,866);
 ctx.strokeStyle="#b47b43";
 ctx.lineWidth=13;
 ctx.strokeRect(29,29,842,842);
 ctx.strokeStyle="#e0b36b";
 ctx.lineWidth=3;
 ctx.strokeRect(38,38,824,824);
}

function drawBush(x,y){
 shadow(x,y+13,30,12);
 const leaves=[
  [-17,0,19],[-5,-10,21],[12,-5,20],
  [21,7,15],[-12,12,16]
 ];
 leaves.forEach(([dx,dy,r],i)=>{
  ctx.fillStyle=["#236b43","#31834d","#3e9857","#267747","#54a75d"][i];
  ctx.beginPath();
  ctx.arc(x+dx,y+dy,r,0,Math.PI*2);
  ctx.fill();
 });
 ctx.fillStyle="#82c878";
 ctx.beginPath();
 ctx.arc(x-7,y-14,6,0,Math.PI*2);
 ctx.fill();
}

function drawRock(x,y,w,h){
 shadow(x+w/2,y+h, w*.55,12);
 rounded(x+4,y+8,w,h,14,"#554d4a");
 rounded(x,y,w,h-8,14,"#858b89");
 rounded(x+7,y+5,w-14,h-22,10,"#aeb5ad");
 ctx.fillStyle="rgba(255,255,255,.25)";
 ctx.beginPath();
 ctx.ellipse(x+w*.35,y+14,13,5,-.3,0,Math.PI*2);
 ctx.fill();
}

function drawCrate(x,y,w,h){
 shadow(x+w/2,y+h+5,w*.55,10);
 rounded(x+3,y+8,w,h,8,"#633b25");
 rounded(x,y,w,h-8,8,"#a96a37");
 ctx.strokeStyle="#e0a45b";
 ctx.lineWidth=7;
 ctx.strokeRect(x+7,y+7,w-14,h-22);
 ctx.beginPath();
 ctx.moveTo(x+10,y+10);ctx.lineTo(x+w-10,y+h-22);
 ctx.moveTo(x+w-10,y+10);ctx.lineTo(x+10,y+h-22);
 ctx.stroke();
}

function drawCharacter(x,y,r,color,isPlayer=false,phase=0){
 const bob=Math.sin(phase)*2;
 shadow(x,y+r+5,r*1.1,r*.48);

 // Corps
 const grad=ctx.createRadialGradient(x-r*.35,y-r*.55,2,x,y,r*1.3);
 grad.addColorStop(0,"#ffffff");
 grad.addColorStop(.18,color);
 grad.addColorStop(1,"#263b58");

 ctx.fillStyle=grad;
 ctx.beginPath();
 ctx.arc(x,y+bob,r,0,Math.PI*2);
 ctx.fill();

 ctx.lineWidth=4;
 ctx.strokeStyle=isPlayer?"#bceaff":"#ffffffaa";
 ctx.stroke();

 // Petit reflet
 ctx.fillStyle="rgba(255,255,255,.35)";
 ctx.beginPath();
 ctx.ellipse(x-r*.35,y-r*.45,7,4,-.5,0,Math.PI*2);
 ctx.fill();

 // Yeux
 ctx.fillStyle="#fff";
 ctx.beginPath();
 ctx.ellipse(x-r*.28,y-r*.12+bob,5,7,0,0,Math.PI*2);
 ctx.ellipse(x+r*.28,y-r*.12+bob,5,7,0,0,Math.PI*2);
 ctx.fill();

 ctx.fillStyle="#20304a";
 ctx.beginPath();
 ctx.arc(x-r*.25,y-r*.1+bob,2.4,0,7);
 ctx.arc(x+r*.25,y-r*.1+bob,2.4,0,7);
 ctx.fill();

 if(isPlayer){
  ctx.fillStyle="#ffe16b";
  ctx.beginPath();
  ctx.arc(x,y-r-8+bob,7,0,7);
  ctx.fill();
  ctx.fillStyle="#fff4b1";
  ctx.beginPath();
  ctx.arc(x-2,y-r-10+bob,2,0,7);
  ctx.fill();
 }
}

function draw(){
 ctx.clearRect(0,0,W,H);

 const scale=Math.min(W/900,H/900);
 const ox=(W-900*scale)/2;
 const oy=(H-900*scale)/2;

 ctx.save();
 ctx.translate(ox,oy);
 ctx.scale(scale,scale);

 drawGround();

 // Décor et obstacles
 drawCrate(240,310,130,100);
 drawRock(530,450,125,110);
 drawCrate(350,150,180,60);
 drawRock(350,680,180,55);
 drawBush(130,250);
 drawBush(690,690);
 drawBush(770,180);
 drawBush(170,760);
 drawBush(650,330);
 drawBush(250,570);

 // Bots et barres de vie
 bots.forEach(b=>{
  drawCharacter(b.x,b.y,b.r,b.hit>0?"#fff":b.color,false,b.phase);
  rounded(b.x-24,b.y-39,48,8,4,"#26344a");
  rounded(b.x-23,b.y-38,46*(b.hp/2),6,3,"#75ed75");
 });

 // Projectiles lumineux
 shots.forEach(s=>{
  ctx.shadowBlur=18;
  ctx.shadowColor="#ffe66d";
  ctx.fillStyle="#ffe66d";
  ctx.beginPath();
  ctx.arc(s.x,s.y,9,0,Math.PI*2);
  ctx.fill();
  ctx.shadowBlur=0;
  ctx.strokeStyle="#fff7bd";
  ctx.lineWidth=3;
  ctx.stroke();
 });

 // Particules
 particles.forEach(p=>{
  ctx.globalAlpha=Math.max(0,p.life);
  ctx.fillStyle=p.color;
  ctx.shadowBlur=10;
  ctx.shadowColor=p.color;
  ctx.beginPath();
  ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
  ctx.fill();
 });
 ctx.globalAlpha=1;
 ctx.shadowBlur=0;

 // Joueur
 drawCharacter(player.x,player.y,player.r,"#258bea",true);

 // Barre de vie
 rounded(player.x-30,player.y-46,60,9,5,"#26344a");
 rounded(player.x-29,player.y-45,58*hp/100,7,4,"#71ee81");

 ctx.restore();
}

function burst(x,y,color){
 for(let i=0;i<20;i++){
  const a=Math.random()*Math.PI*2;
  const v=40+Math.random()*170;
  particles.push({
   x,y,
   vx:Math.cos(a)*v,
   vy:Math.sin(a)*v,
   life:.65,
   r:3+Math.random()*5,
   color
  });
 }
}

function update(dt){
 if(!running)return;

 player.x+=move.x*player.speed*dt;
 player.y+=move.y*player.speed*dt;
 player.x=Math.max(55,Math.min(845,player.x));
 player.y=Math.max(55,Math.min(845,player.y));

 if(Math.hypot(move.x,move.y)>.1){
  player.faceX=move.x;
  player.faceY=move.y;
 }

 bots.forEach(b=>{
  b.phase+=dt*5;
  const dx=player.x-b.x;
  const dy=player.y-b.y;
  const d=Math.hypot(dx,dy)||1;

  if(d>48){
   b.x+=dx/d*b.speed*dt;
   b.y+=dy/d*b.speed*dt;
  }else if(player.invuln<=0){
   hp=Math.max(0,hp-12*dt);
   player.invuln=.18;
  }
  b.hit=Math.max(0,b.hit-dt);
 });

 player.invuln=Math.max(0,player.invuln-dt);

 shots.forEach(s=>{
  s.x+=s.vx*dt;
  s.y+=s.vy*dt;
  s.life-=dt;

  for(let i=bots.length-1;i>=0;i--){
   const b=bots[i];
   if(Math.hypot(s.x-b.x,s.y-b.y)<b.r+10){
    b.hp--;
    b.hit=.12;
    s.life=0;
    superCharge=Math.min(100,superCharge+13);

    if(b.hp<=0){
     ko++;
     burst(b.x,b.y,b.color);
     bots.splice(i,1);
    }
    break;
   }
  }
 });

 shots=shots.filter(s=>s.life>0&&s.x>0&&s.x<900&&s.y>0&&s.y<900);

 particles.forEach(p=>{
  p.x+=p.vx*dt;
  p.y+=p.vy*dt;
  p.life-=dt;
 });
 particles=particles.filter(p=>p.life>0);

 if(bots.length===0){
  spawnBots();
  $("message").textContent="Vague suivante !";
  setTimeout(()=>$("message").textContent="",1200);
 }

 if(hp<=0){
  running=false;
  $("message").textContent="K.-O. ! Appuie sur JOUER pour recommencer.";
  $("start").style.display="grid";
 }

 updateHud();
}

function shoot(){
 if(!running)return;

 const target=bots.reduce((best,b)=>
  !best||Math.hypot(b.x-player.x,b.y-player.y)<
  Math.hypot(best.x-player.x,best.y-player.y)?b:best,null);

 const dx=target?target.x-player.x:player.faceX;
 const dy=target?target.y-player.y:player.faceY;
 const d=Math.hypot(dx,dy)||1;

 shots.push({
  x:player.x+dx/d*27,
  y:player.y+dy/d*27,
  vx:dx/d*480,
  vy:dy/d*480,
  life:1.1
 });
}

function superMove(){
 if(superCharge<100||!running)return;
 superCharge=0;

 bots.forEach(b=>{
  if(Math.hypot(b.x-player.x,b.y-player.y)<210){
   b.hp-=2;b.hit=.2;
   if(b.hp<=0){
    ko++;
    burst(b.x,b.y,b.color);
   }
  }
 });
 bots=bots.filter(b=>b.hp>0);
 burst(player.x,player.y,"#d7a4ff");
 updateHud();
}

function frame(t){
 const dt=Math.min((t-last)/1000||0,.033);
 last=t;
 update(dt);
 draw();
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

$("play").addEventListener("click",()=>{
 reset();
 running=true;
 $("start").style.display="none";
 $("message").textContent="Élimine les bots !";
});

$("fire").addEventListener("pointerdown",e=>{
 e.preventDefault();
 shoot();
});

["pointerup","pointercancel","pointerleave"].forEach(ev=>
 $("fire").addEventListener(ev,()=>{})
);

$("super").addEventListener("pointerdown",e=>{
 e.preventDefault();
 superMove();
});

const stick=$("stick");
const knob=$("knob");

function joystick(e){
 const r=stick.getBoundingClientRect();
 const cx=r.left+r.width/2;
 const cy=r.top+r.height/2;
 let dx=e.clientX-cx;
 let dy=e.clientY-cy;
 const max=43;
 const len=Math.hypot(dx,dy);

 if(len>max){
  dx=dx/len*max;
  dy=dy/len*max;
 }

 move.x=dx/max;
 move.y=dy/max;
 knob.style.transform=`translate(${dx}px,${dy}px)`;
}

stick.addEventListener("pointerdown",e=>{
 e.preventDefault();
 joystickId=e.pointerId;
 stick.setPointerCapture(e.pointerId);
 joystick(e);
});

stick.addEventListener("pointermove",e=>{
 if(e.pointerId===joystickId)joystick(e);
});

function releaseStick(e){
 if(e.pointerId===joystickId){
  joystickId=null;
  move={x:0,y:0};
  knob.style.transform="translate(0,0)";
 }
}

stick.addEventListener("pointerup",releaseStick);
stick.addEventListener("pointercancel",releaseStick);

})();
