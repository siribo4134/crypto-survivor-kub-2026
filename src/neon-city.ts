// Original procedural pixel art. All shapes, sprites and signs are drawn locally.
export const districts = [
  { name: "Exchange", action: 0, x: 145, color: "#4cf6ab", sign: "EXCHANGE" },
  { name: "Safe House", action: 1, x: 440, color: "#b48aff", sign: "SAFE HOUSE" },
  { name: "Cash Out Station", action: 2, x: 740, color: "#ffba56", sign: "CASH OUT" },
  { name: "DeFi Farm", action: 3, x: 1035, color: "#50e4f5", sign: "DEFI FARM" },
] as const;
export type CityPosition = { x: number; y: number };
export type CityScene = { go: (index: number) => void; resume: () => void; dispose: () => void };
const W = 560, H = 280, WORLD = 1200;
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
const noise = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
type Mood = "Bullish" | "Bearish" | "Cautious" | "Neutral" | "Volatile";
const moodColor = (m: Mood) => m === "Bearish" ? "#ff526f" : m === "Bullish" ? "#52ff9b" : m === "Volatile" ? "#f9b45f" : "#7b8dff";
const backgrounds = new Map<string, HTMLCanvasElement>();
function background(mood: Mood) {
  const key = mood === "Bearish" || mood === "Bullish" ? mood : "Neutral";
  const cached = backgrounds.get(key);
  if (cached) return cached;
  const canvas = document.createElement("canvas");
  canvas.width = WORLD; canvas.height = H;
  const c = canvas.getContext("2d")!;
  const rect = (color: string, x: number, y: number, w: number, h: number) => {
    c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  // Banded dusk and a distant, stepped moon.
  for (let y = 0; y < 165; y++) {
    const t = y / 165;
    rect(`rgb(${Math.round(12 + 32*t)},${Math.round(14 + 13*t)},${Math.round(35 + 27*t)})`, 0, y, WORLD, 1);
  }
  for (let i = 0; i < 270; i++) rect(i % 3 ? "#524879" : "#94a8b8", noise(i+2)*WORLD, noise(i+900)*102, i%9===0?2:1, 1);
  for (let y = -25; y <= 25; y++) {
    const half = Math.floor(Math.sqrt(625-y*y));
    rect(y > 8 && y%5===0 ? "#392c53" : "#bd79a5", 496-half, 42+y, half*2+1, 1);
  }
  for (let layer=0; layer<3; layer++) {
    for (let x=-10, i=0; x<WORLD; i++) {
      const w = 13+Math.floor(noise(i+layer*91)*29);
      const top = 139 - layer*1 - (18+noise(i+layer*317+4)*(49-layer*7));
      rect(["#302c4d","#24223e","#1b2335"][layer],x,top,w,166-top);
      if (i%3===0) rect("#454166",x+w/2,top-8,1,8);
      for (let xx=x+3; xx<x+w-2; xx+=5) for (let yy=top+5; yy<145; yy+=6) {
        if (noise(xx*17+yy+layer*5)>.59) rect(layer===2?"#645879":"#72628b",xx,yy,2,2);
      }
      x+=w+3;
    }
  }
  // Elevated transit rail behind the storefronts.
  rect("#141c2c",0,117,WORLD,7); rect("#55516b",0,117,WORLD,1);
  rect("#69607c",0,123,WORLD,1);
  for (let x=20;x<WORLD;x+=61) rect("#202437",x,124,4,34);
  rect("#171c2b",0,151,WORLD,19);
  rect("#383849",0,166,WORLD,3);
  // Pavement, curb and wet roadway.
  rect("#292b3b",0,170,WORLD,36);
  for (let y=173;y<205;y+=7) {
    rect("#343546",0,y,WORLD,1);
    for (let x=(y%2)*8;x<WORLD;x+=19) rect("#343546",x,y,1,7);
  }
  rect("#4b4557",0,204,WORLD,3); rect("#1b1c2c",0,207,WORLD,73);
  for (let y=210;y<H;y+=9) rect("#222234",0,y,WORLD,1);
  for (let x=0;x<WORLD;x+=56) {
    rect("#6b5867",x,251,27,2); rect("#383242",x+3,254,20,1);
  }
  // Four hand-designed storefronts, each with its own silhouette and materials.
  districts.forEach((d,i) => {
    const x=d.x-91, y=[70,82,76,74][i], col=d.color;
    rect("#101526",x+5,y+5,180,97);
    rect(["#263645","#302b49","#3b303a","#203d43"][i],x,y,177,94);
    rect("#111827",x-4,y,185,5);
    rect(col,x-2,y,181,1);
    if (i===0) {
      rect("#182636",x+18,y-14,140,14);
      for(let k=0;k<7;k++) rect("#30475a",x+23+k*19,y-12,12,8);
      rect(col,x+19,y-15,140,2);
    } else if(i===1) {
      rect("#24213b",x+22,y-10,132,10);
      rect("#45375d",x+38,y-16,99,6);
      rect(col,x+39,y-17,97,2);
    } else if(i===2) {
      rect("#302632",x+7,y-9,163,9);
      rect("#5a4142",x+38,y-15,100,6);
      rect(col,x+38,y-16,100,2);
      for(let k=0;k<4;k++) rect("#ff9250",x+17+k*42,y-7,5,3);
    } else {
      rect("#18323b",x+13,y-9,151,9);
      for(let k=0;k<6;k++) {
        rect("#28535a",x+16+k*24,y-14,20,6);
        rect("#55dca8",x+18+k*24,y-17-(k%2)*3,3,5);
      }
    }
    // Recessed facade, vertical masonry, lit windows and neon sign.
    for(let xx=x+5;xx<x+173;xx+=21) {
      rect("#172133",xx,y+8,2,82);
      rect("#465064",xx+2,y+9,1,79);
    }
    for(let k=0;k<7;k++) {
      const xx=x+8+k*24;
      rect("#121b2a",xx,y+10,18,20);
      rect(k%3===i%3?col:"#564c70",xx+2,y+12,14,15);
      rect("#273047",xx+8,y+12,2,15);
      rect("#263047",xx+2,y+19,14,2);
      rect("#8791a2",xx+2,y+12,12,1);
    }
    rect("#101725",x+12,y+34,153,20);
    rect(col,x+13,y+35,151,1); rect(col,x+13,y+51,151,1);
    c.fillStyle=col; c.font="bold 12px monospace"; c.textAlign="center";
    c.fillText(d.sign,d.x-2,y+48); c.textAlign="left";
    rect("#121a29",x+9,y+57,158,5);
    for(let k=0;k<12;k++) rect(k%2?col:"#394253",x+9+k*13,y+58,12,2);
    for(const side of [-1,1]) {
      const xx=d.x+side*52-18;
      rect("#121a28",xx,y+65,36,25);
      rect("#263e50",xx+2,y+67,32,20);
      for(let k=0;k<5;k++) rect(k%2?"#52617a":col,xx+4+k*6,y+70+(k%3)*3,3,2);
      rect("#41495c",xx,y+89,36,2);
    }
    rect("#101626",d.x-18,y+63,34,31);
    rect(col,d.x-16,y+64,2,29); rect(col,d.x+12,y+64,2,29);
    rect("#35485b",d.x-11,y+67,22,25);
    rect("#638397",d.x-9,y+68,3,20);
    rect("#111c2b",d.x-1,y+67,2,25);
    rect("#e7cf91",d.x+5,y+80,2,2);
    rect("#555162",x-2,y+93,181,2);
    // Street bollards, lamps and planters.
    for(const xx of [x-11,x+187]) {
      rect("#141b29",xx,145,3,30); rect("#626074",xx-1,145,5,2);
      rect(col,xx-4,144,11,2);
      rect("#1b2030",xx-3,174,9,2);
    }
    for(const xx of [x+12,x+151]) {
      rect("#242432",xx,175,16,5);
      for(let k=0;k<5;k++) rect("#357868",xx+2+k*3,171-(k%2)*3,2,5);
    }
    // Light reflected on the wet sidewalk and street.
    for(let k=0;k<40;k++) {
      const xx=d.x-68+noise(k+i*73)*136, yy=181+noise(k+700+i*93)*82;
      rect(k%4===0?col:["#244a4c","#493452","#4c3835","#24424e"][i],xx,yy,2+noise(k+32)*12,1);
    }
  });
  rect(moodColor(mood),0,205,WORLD,1);
  backgrounds.set(key,canvas);
  return canvas;
}
// A 12x20 original courier sprite, with alternate legs while walking.
const courier = [
  "....hhhh....","...hHHHHh...","..hHHHHHHh..","..hHffffHh..",
  "..hfgffghh..","...hffffh...","....ffff....","...ccCCcc...",
  "..cCCCCcCc..",".ccCCCCcCc..",".cfCCCCcfc..",".ffCbbCCff..",
  "..cCbbCCc...","..cCCCCCc...","...ppppp....","...pPPpp....",
];
function person(c: CanvasRenderingContext2D, x: number, y: number, tick: number, moving: boolean, npc=false) {
  const colors: Record<string,string> = { h:"#182039",H:"#72cbd0",f:"#d5a17d",g:"#26314a",
    c:npc?"#584273":"#313758",C:npc?"#ad78d0":"#40b6ab",b:"#fdc765",p:"#222943",P:"#637495" };
  c.fillStyle="#121523"; c.fillRect(Math.round(x)-7,Math.round(y)-2,15,3);
  const ox=Math.round(x)-6, oy=Math.round(y)-21;
  courier.forEach((row,yy) => [...row].forEach((ch,xx) => {
    if(ch!==".") { c.fillStyle=colors[ch]; c.fillRect(ox+xx,oy+yy,1,1); }
  }));
  const stride=moving ? Math.round(Math.sin(tick*12)*2) : 0;
  c.fillStyle="#303751"; c.fillRect(ox+3-stride,oy+16,3,4); c.fillRect(ox+7+stride,oy+16,3,4);
  c.fillStyle="#88b9b9"; c.fillRect(ox+2-stride,oy+20,4,1); c.fillRect(ox+7+stride,oy+20,4,1);
}
export function startCity(canvas: HTMLCanvasElement, position: CityPosition, mood: Mood,
  arrive: (index: number) => void, reduced: boolean, title=false): CityScene {
  canvas.width=W; canvas.height=H;
  const c=canvas.getContext("2d")!; c.imageSmoothingEnabled=false;
  const bg=background(mood), keys=new Set<string>();
  let target: number|null=null, point: CityPosition|null=null, paused=false, latch=-1, frame=0, last=0, clock=0;
  let camera=title?335:clamp(position.x-W/2,0,WORLD-W);
  const key=(e: KeyboardEvent, down: boolean) => {
    const k=e.key.toLowerCase();
    if (!["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(k)) return;
    if ((e.target as HTMLElement)?.matches("input,textarea,select") || document.querySelector("dialog[open]")) return;
    if (!title && !paused) { e.preventDefault(); down?keys.add(k):keys.delete(k); if(down) { target=null; point=null; } }
  };
  const down=(e:KeyboardEvent)=>key(e,true), up=(e:KeyboardEvent)=>key(e,false);
  const blur=()=>keys.clear();
  window.addEventListener("keydown",down); window.addEventListener("keyup",up); window.addEventListener("blur",blur);
  const click=(e:PointerEvent) => {
    if(title || paused) return;
    const box=canvas.getBoundingClientRect(), x=camera+(e.clientX-box.left)/box.width*W;
    const index=districts.findIndex(d=>Math.abs(d.x-x)<76);
    const y=(e.clientY-box.top)/box.height*H;
    if(index>=0 && y<177) { target=index; point=null; keys.clear(); }
    else { target=null; point={x:clamp(x,12,WORLD-12),y:clamp(y,177,237)}; keys.clear(); }
  };
  canvas.addEventListener("pointerdown",click);
  function open(i:number) { paused=true; target=null; point=null; keys.clear(); latch=i; arrive(i); }
  function draw(ms:number) {
    const dt=last?Math.min(.05,(ms-last)/1000):0; last=ms; clock+=dt;
    let moving=false;
    if(!title&&!paused) {
      let dx=Number(keys.has("d")||keys.has("arrowright"))-Number(keys.has("a")||keys.has("arrowleft"));
      let dy=Number(keys.has("s")||keys.has("arrowdown"))-Number(keys.has("w")||keys.has("arrowup"));
      if(target!==null) {
        const tx=districts[target].x, ty=181;
        const len=Math.hypot(tx-position.x,ty-position.y), speed=440*dt;
        if(len<=speed) { position.x=tx; position.y=ty; const i=target; open(i); }
        else { dx=(tx-position.x)/len; dy=(ty-position.y)/len; }
      }
      if(point) {
        const len=Math.hypot(point.x-position.x,point.y-position.y);
        if(len<=230*dt) { position.x=point.x; position.y=point.y; point=null; }
        else { dx=(point.x-position.x)/len; dy=(point.y-position.y)/len; }
      }
      if(dx||dy) {
        const len=Math.hypot(dx,dy);
        position.x=clamp(position.x+dx/len*230*dt,12,WORLD-12);
        position.y=clamp(position.y+dy/len*125*dt,177,237);
        moving=true;
      }
      const near=districts.findIndex(d=>Math.abs(d.x-position.x)<22 && position.y<190);
      if(near<0) latch=-1;
      else if(near!==latch && target===null) open(near);
      const desired=clamp(position.x-W*.43,0,WORLD-W);
      camera=reduced?desired:camera+(desired-camera)*Math.min(1,dt*7);
    }
    const cam=Math.round(camera);
    c.drawImage(bg,cam,0,W,H,0,0,W,H);
    // Animated signs and moving reflections.
    districts.forEach((d,i)=>{
      const sx=Math.round(d.x-cam);
      if(sx<-100||sx>W+100) return;
      const t=reduced?0:Math.floor(clock*5);
      c.fillStyle=d.color; c.fillRect(sx-72,[105,117,111,109][i],t%5===0?4:9,2);
      if(!title && Math.abs(position.x-d.x)<65) {
        c.fillStyle=d.color; c.fillRect(sx-21,174,42,1);
      }
    });
    for(let i=0;i<11;i++) {
      const xx=((i*113+(reduced?0:clock*(i%2?10:-8))+WORLD*2)%WORLD)-cam;
      if(xx>-14&&xx<W+14) person(c,xx,196+(i%3)*5,clock+i,!reduced,true);
    }
    if(!title) person(c,position.x-cam,position.y,clock,moving&&!reduced);
    else person(c,285,205,clock,!reduced);
    if(!reduced) {
      c.fillStyle=mood==="Bearish"?"#fb718b80":"#a5bde05e";
      const count=mood==="Bearish"?145:85;
      for(let i=0;i<count;i++) {
        const xx=(noise(i+45)*W+clock*46)%W, yy=(noise(i+812)*H+clock*(105+noise(i+9)*60))%H;
        c.fillRect(Math.round(xx),Math.round(yy),1,3);
      }
      if(mood==="Bullish") {
        c.fillStyle="#67f7a4";
        for(let i=0;i<24;i++) c.fillRect((noise(i+65)*W+Math.floor(clock*9))%W,(noise(i+42)*110+Math.floor(clock*6))%110,2,1);
      }
    }
    frame=requestAnimationFrame(draw);
  }
  frame=requestAnimationFrame(draw);
  return { go(i) { if(!title && districts[i]) { paused=false; target=i; point=null; keys.clear(); } },
    resume() { paused=false; },
    dispose() { cancelAnimationFrame(frame); window.removeEventListener("keydown",down);
      window.removeEventListener("keyup",up); window.removeEventListener("blur",blur); canvas.removeEventListener("pointerdown",click); } };
}

export function paintCardCity(canvas: HTMLCanvasElement, mood: Mood) {
  const c = canvas.getContext("2d")!;
  c.imageSmoothingEnabled = false;
  c.drawImage(background(mood), 260, 0, 560, 280, 0, 0, canvas.width, canvas.height);
}
