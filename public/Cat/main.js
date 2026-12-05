"use strict";
// 学習ポイント: キー入力 → 速度計算 → 衝突判定 → アニメーション描画
const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d");
const statusEl = document.querySelector("#status");
const coordinatesEl = document.querySelector("#coordinates");
const scoreEl = document.querySelector("#score");
const messageEl = document.querySelector("#message");
ctx.imageSmoothingEnabled = false;

const W = canvas.width, H = canvas.height;
const WORLD_WIDTH = 3000;
const GRAVITY = 1600;      // 重力（px/秒²）
const SPEED = 260;        // 横方向の速さ（px/秒）
const JUMP_POWER = 650;   // ジャンプの初速（px/秒）
const SIZE = 76;         // 当たり判定用のキャラクターサイズ
const FLOOR = 466;
const platforms = [
  {x:0,y:FLOOR,w:WORLD_WIDTH,h:120},
  {x:370,y:360,w:210,h:20}, {x:690,y:300,w:180,h:20},
  {x:1010,y:380,w:200,h:20}, {x:1370,y:330,w:200,h:20},
  {x:1740,y:345,w:180,h:20}, {x:2110,y:300,w:210,h:20},
  {x:2500,y:375,w:240,h:20},
];
// 星の配置：足場の上と地面に配置します（座標を変えてステージ編集可能）
const STAR_SIZE = 36;
const starPositions = [
  [210, FLOOR-54], [460, 305], [770, 245], [930, FLOOR-54],
  [1110, 325], [1280, FLOOR-54], [1460, 275], [1630, FLOOR-54],
  [1820, 290], [2010, FLOOR-54], [2200, 245], [2390, FLOOR-54],
  [2600, 320], [2850, FLOOR-54]
];
let stars = starPositions.map(([x,y])=>({x,y,collected:false}));
let starImage=null;
let collected=0, finished=false, elapsed=0;
const keys = new Set();
const player = {x:65,y:FLOOR-SIZE,vx:0,vy:0,facing:1,onGround:true,animTime:0};
let cameraX=0, previousTime=0;
const sprites={walk:[],jump:[]};
function loadImage(path){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error(path));img.src=path;});}
async function loadSprites(){
  starImage=await loadImage("assets/star.png");
  for (const kind of ["walk","jump"]){
    const total = kind==="walk"?8:6;
    sprites[kind]=await Promise.all(Array.from({length:total},(_,i)=>loadImage(`assets/${kind}_${String(i+1).padStart(2,"0")}.png`)));
  }
}
function setKey(key,pressed){if(pressed)keys.add(key);else keys.delete(key);}
window.addEventListener("keydown",e=>{
  const k=e.code;
  if(["ArrowUp","ArrowLeft","ArrowRight","Space","KeyA","KeyD","KeyW"].includes(k)){e.preventDefault();setKey(k,true);}
});
window.addEventListener("keyup",e=>setKey(e.code,false));
window.addEventListener("blur",()=>keys.clear());
for(const btn of document.querySelectorAll("[data-key]")){
  const key=btn.dataset.key;
  btn.addEventListener("pointerdown",e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);setKey(key,true);});
  for(const ev of ["pointerup","pointercancel","lostpointercapture"]){btn.addEventListener(ev,()=>setKey(key,false));}
}
function resetGame(){
  Object.assign(player,{x:65,y:FLOOR-SIZE,vx:0,vy:0,facing:1,onGround:true,animTime:0});
  cameraX=0;keys.clear();collected=0;finished=false;elapsed=0;
  stars=starPositions.map(([x,y])=>({x,y,collected:false}));
  messageEl.hidden=true;
  scoreEl.textContent=`⭐ ${collected} / ${stars.length}`;
}
document.querySelector("#reset").addEventListener("click",resetGame);
function starHit(star){
  // 少し内側にした猫の当たり判定と星の矩形が重なるか
  const px=player.x+12, py=player.y+12, pw=SIZE-24, ph=SIZE-20;
  return px<star.x+STAR_SIZE && px+pw>star.x && py<star.y+STAR_SIZE && py+ph>star.y;
}
function update(dt){
  if(finished)return;
  elapsed+=dt;
  const left=keys.has("ArrowLeft")||keys.has("KeyA");
  const right=keys.has("ArrowRight")||keys.has("KeyD");
  const jump=keys.has("Space")||keys.has("ArrowUp")||keys.has("KeyW");
  player.vx=(Number(right)-Number(left))*SPEED;
  if(player.vx!==0)player.facing=Math.sign(player.vx);
  if(jump&&player.onGround){player.vy=-JUMP_POWER;player.onGround=false;player.animTime=0;}
  const oldBottom=player.y+SIZE;
  player.x=Math.max(0,Math.min(WORLD_WIDTH-SIZE,player.x+player.vx*dt));
  player.vy+=GRAVITY*dt;
  player.y+=player.vy*dt;
  player.onGround=false;
  // 上から足場に着地したときのみ衝突処理を行う
  if(player.vy>=0){
    for(const p of platforms){
      if(player.x+SIZE-12>p.x && player.x+12<p.x+p.w && oldBottom<=p.y+8 && player.y+SIZE>=p.y){
        player.y=p.y-SIZE;player.vy=0;player.onGround=true;break;
      }
    }
  }
  if(player.onGround && player.vx!==0)player.animTime+=dt;
  if(player.onGround && player.vx===0)player.animTime=0;
  if(!player.onGround)player.animTime+=dt;
  for(const star of stars){
    if(!star.collected && starHit(star)){
      star.collected=true;collected++;
      scoreEl.textContent=`⭐ ${collected} / ${stars.length}`;
    }
  }
  if(collected===stars.length){
    finished=true;keys.clear();player.vx=0;
    messageEl.hidden=false;
    messageEl.textContent=`🎉 クリア！ 全${stars.length}個の星を集めました（${elapsed.toFixed(1)}秒）`;
  }
  cameraX=Math.max(0,Math.min(WORLD_WIDTH-W,player.x-W*0.33));
  statusEl.textContent=player.onGround?(player.vx!==0?"状態：歩行中":"状態：待機中"):"状態：ジャンプ中";
  coordinatesEl.textContent=`x: ${Math.round(player.x)} / y: ${Math.round(player.y)}`;
}
function draw(){
  ctx.clearRect(0,0,W,H);
  const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,"#94dafe");sky.addColorStop(1,"#e5f9ff");ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
  // 遠景：ゆっくり動く雲と丘
  ctx.save();ctx.translate(-cameraX*0.25,0);
  for(let i=0;i<18;i++){
    const cx=90+i*220,cy=100+(i%3)*40;
    ctx.fillStyle="#ffffffc9";ctx.beginPath();ctx.ellipse(cx,cy,60,20,0,0,Math.PI*2);ctx.ellipse(cx-20,cy-10,28,23,0,0,Math.PI*2);ctx.ellipse(cx+16,cy-14,34,27,0,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
  ctx.save();ctx.translate(-cameraX,0);
  for(const p of platforms){
    if(p.x+p.w<cameraX-20 || p.x>cameraX+W+20)continue;
    ctx.fillStyle="#785847";ctx.fillRect(p.x,p.y,p.w,p.h);
    ctx.fillStyle="#65be68";ctx.fillRect(p.x,p.y,p.w,14);
    ctx.fillStyle="#a6df72";ctx.fillRect(p.x,p.y,p.w,5);
  }
  // 星は取得すると表示されなくなります
  for(const star of stars){
    if(star.collected || star.x+STAR_SIZE<cameraX || star.x>cameraX+W)continue;
    const bob=Math.sin(elapsed*4+star.x*0.01)*4;
    ctx.drawImage(starImage,Math.round(star.x),Math.round(star.y+bob),STAR_SIZE,STAR_SIZE);
  }
  const frames=player.onGround?sprites.walk:sprites.jump;
  let frame;
  if(player.onGround){frame=player.vx===0?0:Math.floor(player.animTime*9)%frames.length;}
  else{const t=Math.max(-1,Math.min(1,player.vy/JUMP_POWER));frame=Math.max(0,Math.min(frames.length-1,Math.round((t+1)*0.5*(frames.length-1))));}
  const img=frames[frame];
  // 画像の透明余白を含めて描画、左右反転は scale(-1,1) を使用
  ctx.save();ctx.translate(Math.round(player.x+SIZE/2),Math.round(player.y+SIZE/2));ctx.scale(player.facing,1);
  ctx.drawImage(img,-SIZE/2-10,-SIZE/2-10,SIZE+20,SIZE+20);
  ctx.restore();ctx.restore();
  ctx.fillStyle="#203b56cc";ctx.font="bold 16px sans-serif";
  ctx.fillText(`⭐ ${collected} / ${stars.length}`,18,30);
  if(finished){
    ctx.fillStyle="#142a4caa";ctx.fillRect(0,0,W,H);
    ctx.textAlign="center";ctx.fillStyle="#fff";ctx.font="bold 46px sans-serif";
    ctx.fillText("🎉 ステージクリア！",W/2,H/2-16);
    ctx.font="22px sans-serif";ctx.fillText("「最初から」で再挑戦",W/2,H/2+35);ctx.textAlign="left";
  }
}
function tick(t){
  const dt=Math.min((t-previousTime)/1000||0,1/30);previousTime=t;
  update(dt);draw();requestAnimationFrame(tick);
}
loadSprites().then(()=>{resetGame();requestAnimationFrame(tick);}).catch(err=>{
  statusEl.textContent="画像が読み込めません。READMEの起動方法をご確認ください。";
  console.error("Sprite load error:",err);
});
