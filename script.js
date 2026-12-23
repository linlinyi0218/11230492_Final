const cars = [
  {
    name: "計程車",
    category: "學校實作",
    title: "課程案例",
    description: "品牌識別、包裝設計與行銷",
    image: "images/street.png",
  },
  {
    name: "家用車",
    category: "一些作業",
    title: "小小插畫",
    description: "只有插畫課會認真畫畫",
    image: "images/street.png",
  },
  {
    name: "貨車",
    category: "過去練習",
    title: "練習還是追星史",
    description: "不要再追一個畫一個了",
    image: "images/street.png",
  },
  {
    name: "垃圾車",
    category: "想刪但又捨不得",
    title: "有點怪有點醜",
    description: "未完成作品、草稿與各種奇怪的實驗。",
    image: "images/street.png",
  },
];
const shapes = [
  "50 18,60 18,70 44,70 80,50 80",
  "48 27,59 27,69 50,69 83,48 83",
  "64 27,77 27,80 45,80 61,74 76,64 76",
  "72 27,85 27,88 45,88 61,82 76,72 76",
];
let i = 0,
  busy = false;
const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
function render() {
  let h = [260, 288, 353, 353][i];
  car.style.aspectRatio = "627/" + h;
  car.classList.toggle("truck", i > 1);
  car.style.maxWidth = ["119dvh", "108dvh", "88dvh", "88dvh"][i];
  car.style.setProperty("--x", i % 2 ? "100%" : "0%");
  car.style.setProperty(
    "--y",
    (100 * ((i < 2 ? 490 : 1137) - h)) / (1254 - h) + "%",
  );
  car.style.setProperty(
    "--shape",
    "polygon(" + shapes[i].replace(/\d+/g, "$&%") + ")",
  );
  car.style.setProperty("--hinge", [70, 69, 80, 88][i] + "%");
  counter.textContent = "0" + (i + 1) + " / 04   ·   " + cars[i].name;
  nameplate.textContent = cars[i].category;
}
render();
const delay = (t) => new Promise((r) => setTimeout(r, reduced ? 0 : t));
async function change(n) {
  if (busy || panel.open) return;
  clearTimeout(autoTimer);
  busy = true;
  if (!reduced)
    await car.animate(
      [{ transform: "translateX(0)" }, { transform: "translateX(110vw)" }],
      { duration: 350, easing: "ease-in" },
    ).finished;
  if (!reduced) {
    car.style.visibility = "hidden";
    await delay(1400);
    car.style.visibility = "";
  }
  i = (n + 4) % 4;
  render();
  if (!reduced)
    await car.animate(
      [{ transform: "translateX(-110vw)" }, { transform: "translateX(0)" }],
      { duration: 520, easing: "ease-out" },
    ).finished;
  busy = false;
  scheduleCar();
}
prev.onclick = () => change(i - 1);
next.onclick = () => change(i + 1);
list.onclick = () => {
  if (busy) return;
  titleText.textContent = "作品目錄";
  content.innerHTML = cars
    .map(
      ({ name: v, category: c }, n) =>
        '<button onclick="pick(' +
        n +
        ')">0' +
        (n + 1) +
        "　" +
        v +
        "　／　" +
        c +
        " ↗</button>",
    )
    .join("");
  panel.showModal();
};
async function pick(n) {
  panel.close();
  if (i !== n) await change(n);
  car.click();
}
car.onclick = async () => {
  if (busy || panel.open) return;
  clearTimeout(autoTimer);
  busy = true;
  car.classList.add("open");
  await delay(490);
  show();
  panel.showModal();
  busy = false;
  scheduleCar();
};
const viewer = document.querySelector("#viewer");
const stage = document.querySelector("#stage");
const full = document.querySelector("#full");
let album, page, zoom, dx, dy;
const fingers = new Map();

function paint(){
 const limitX=Math.max(0,(full.clientWidth*zoom-stage.clientWidth)/2);
 const limitY=Math.max(0,(full.clientHeight*zoom-stage.clientHeight)/2);
 dx=Math.min(limitX,Math.max(-limitX,dx));
 dy=Math.min(limitY,Math.max(-limitY,dy));
 full.style.transform="translate("+dx+"px,"+dy+"px) scale("+zoom+")";
 document.querySelector("#ratio").textContent=Math.round(zoom*100)+"%";
}
function magnify(value,x=0,y=0){
 const next=Math.max(1,Math.min(8,value));
 dx=x-(x-dx)*next/zoom;
 dy=y-(y-dy)*next/zoom;
 zoom=next;
 paint();
}
function turn(index){
 page=(index+album.length)%album.length;
 full.src=album[page];
 full.alt=cars[i].category+" 第 "+(page+1)+" 張";
 document.querySelector("#count").textContent=(page+1)+" / "+album.length;
 zoom=1;dx=dy=0;paint();
}
function show(){
  const work=cars[i];
  titleText.textContent=work.category;
  album=galleries[i].length?galleries[i]:[work.image];
  content.innerHTML=`
    <h3></h3><p></p>
    <div class="slides"><div class="strip"></div></div>
    <div class="pager">
      <button aria-label="上一張">←</button>
      <span aria-live="polite"></span>
      <button aria-label="下一張">→</button>
    </div>`;
  content.querySelector("h3").textContent=work.title;
  content.querySelector("p").textContent=work.description;
  const slides=content.querySelector(".slides");
  const strip=slides.firstChild;
  const [left,right]=content.querySelectorAll(".pager button");
  let current=0, origin=null, dragged=false;
  function go(n){
    current=(n+album.length)%album.length;
    strip.style.transform="translateX("+(-100*current)+"%)";
    content.querySelector(".pager span").textContent=(current+1)+" / "+album.length;
    Array.from(strip.children).forEach((el,index)=>{
      el.tabIndex=index===current?0:-1;
      el.setAttribute("aria-hidden",String(index!==current));
    });
  }
  album.forEach((url,n)=>{
    const btn=document.createElement("button");
    const img=new Image();
    img.loading=n?"lazy":"eager";
    img.draggable=false;
    img.src=url;
    img.alt=work.category+" 第 "+(n+1)+" 張，點擊放大";
    btn.append(img);
    btn.onclick=e=>{
      if(e.detail && dragged)return;
      viewer.showModal();turn(current);
    };
    strip.append(btn);
  });
  left.onclick=()=>go(current-1);
  right.onclick=()=>go(current+1);
  slides.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    origin=e.clientX;dragged=false;
    e.target.setPointerCapture(e.pointerId);
    strip.style.transition="none";
  };
  slides.onpointermove=e=>{
    if(origin===null||!e.isPrimary)return;
    const delta=e.clientX-origin;
    if(Math.abs(delta)>6)dragged=true;
    strip.style.transform="translateX(calc("+(-100*current)+"% + "+delta+"px))";
  };
  slides.onpointerup=slides.onpointercancel=e=>{
    if(origin===null||!e.isPrimary)return;
    const delta=e.clientX-origin;
    origin=null;
    strip.style.transition="";
    if(Math.abs(delta)>6)dragged=true;
    go(current+(e.type==="pointerup" && Math.abs(delta)>36 ? -Math.sign(delta):0));
  };
  content.onkeydown=e=>{
    if(!slides.isConnected)return;
    if(e.key==="ArrowLeft"||e.key==="ArrowRight"){
      e.preventDefault();go(current+(e.key==="ArrowRight"?1:-1));
      if(strip.contains(document.activeElement))strip.children[current].focus({preventScroll:true});
    }
  };
  viewer.onclose=()=>{fingers.clear();full.removeAttribute("src");go(page)};
  go(0);
  panel.scrollTop=0;
}
viewer.onkeydown=e=>{
 e.stopPropagation();
 if(e.key==="ArrowLeft")turn(page-1);
 if(e.key==="ArrowRight")turn(page+1);
 if(e.key==="+"||e.key==="=")magnify(zoom*1.5);
 if(e.key==="-")magnify(zoom/1.5);
};
function pivot(e,value){
 const box=stage.getBoundingClientRect();
 magnify(value,e.clientX-box.left-box.width/2,e.clientY-box.top-box.height/2);
}
stage.onwheel=e=>{e.preventDefault();pivot(e,zoom*Math.exp(-e.deltaY*.002))};
let startX,startY,moved;
stage.onpointerdown=e=>{
 stage.setPointerCapture(e.pointerId);
 fingers.set(e.pointerId,e);
 moved=fingers.size>1;startX=e.clientX;startY=e.clientY;
};
stage.onpointermove=e=>{
 const old=fingers.get(e.pointerId);
 if(!old)return;
 if(Math.hypot(e.clientX-startX,e.clientY-startY)>5)moved=true;
 fingers.set(e.pointerId,e);
 const other=[...fingers.values()].find(p=>p.pointerId!==e.pointerId);
 if(other){
   const distance=p=>Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY);
   pivot({clientX:(e.clientX+other.clientX)/2,clientY:(e.clientY+other.clientY)/2},zoom*distance(e)/Math.max(1,distance(old)));
 }else if(zoom>1){dx+=e.clientX-old.clientX;dy+=e.clientY-old.clientY;paint()}
};
stage.onpointercancel=e=>fingers.delete(e.pointerId);
stage.onpointerup=e=>{
 fingers.delete(e.pointerId);
 if(!moved)pivot(e,zoom===1?2:1);
 else if(!fingers.size && zoom===1 && Math.abs(e.clientX-startX)>50)turn(page+(e.clientX<startX?1:-1));
};
panel.onclose = () => car.classList.remove("open");
document.onkeydown = (e) => {
  if (!panel.open) {
    if (e.key === "ArrowLeft") prev.click();
    if (e.key === "ArrowRight") next.click();
  }
};
let audio;
sound.onclick = async () => {
  if (!audio) {
    audio = new AudioContext();
    let b = audio.createBuffer(1, audio.sampleRate * 5, audio.sampleRate),
      a = b.getChannelData(0),
      v = 0;
    for (let k = 0; k < a.length; k++)
      a[k] = v = v * 0.87 + (Math.random() - 0.5) * 0.073;
    let s = audio.createBufferSource();
    s.buffer = b;
    s.loop = true;
    s.connect(audio.destination);
    s.start();
    await audio.resume();
  } else if (audio.state === "running") await audio.suspend();
  else await audio.resume();
  let on = audio.state === "running";
  sound.setAttribute("aria-pressed", on);
  wave.setAttribute(
    "d",
    on ? "M16 8q4 4 0 8M19 5q7 7 0 14" : "M16 9l6 6m0-6-6 6",
  );
};
const c = document.querySelector("canvas"),
  ctx = c.getContext("2d");
onresize = () => {
  c.width = innerWidth;
  c.height = innerHeight;
};
onresize();
let drops = Array.from({ length: 370 }, () => [
  Math.random(),
  Math.random(),
  Math.random(),
]);
function rain(t) {
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.strokeStyle = "#c3e7ff66";
  ctx.beginPath();
  for (let [a, b, z] of drops) {
    let y = (b + t * (0.00065 + z * 0.0007)) % 1,
      x = (a * c.width - y * 110 + c.width) % c.width;
    y *= c.height;
    ctx.moveTo(x, y);
    ctx.lineTo(x - z * 3, y + z * 19);
  }
  ctx.stroke();
  requestAnimationFrame(rain);
}
if (!reduced) requestAnimationFrame(rain);
// 每輛車停留 5 秒
const stopTime = 5000;
let autoTimer;
function scheduleCar() {
  clearTimeout(autoTimer);
  if (panel.open || document.hidden || busy) return;
  autoTimer = setTimeout(() => change(i + 1), stopTime);
}
panel.addEventListener("close", scheduleCar);
document.addEventListener("visibilitychange", scheduleCar);
scheduleCar();

// Cookey 歌單快照，依序為曲名、歌手、Spotify ID、試聽網址
const tracks = [
  ["DUMBO", "Travis Scott", "1rQEgtQNsj63xIUzEmKbML", "https://p.scdn.co/mp3-preview/cc6eac468354c3303d04abc202a542ba4ee2b8ca"],
  ["2000 EXCURSION", "Travis Scott, Sheck Wes, Don Toliver", "6Gp3pYkydEOkl8EHHJxa9s", "https://p.scdn.co/mp3-preview/87d1c8608889f14e00e50b513377a37fa116d4f9"],
  ["KICK OUT", "Travis Scott", "5P03xImM2uFukzoty7NDw7", "https://p.scdn.co/mp3-preview/51ab9e97dda48dfdff8b3741782532bde4a72958"],
  ["TELEKINESIS (feat. SZA & Future)", "Travis Scott, SZA, Future", "1i9lZvlaDdWDPyXEE95aiq", "https://p.scdn.co/mp3-preview/769e171605f283f30b124d8a1845fe4c127831e7"],
  ["FE!N (feat. Playboi Carti)", "Travis Scott, Playboi Carti", "42VsgItocQwOQC3XWZ8JNA", "https://p.scdn.co/mp3-preview/c0dc73ed02fee7d4012cd105fdc5ec224a755c2b"],
  ["MY EYES", "Travis Scott", "4kjI1gwQZRKNDkw1nI475M", "https://p.scdn.co/mp3-preview/870083f5b5b1493d84779f96a5a7e8428602eec8"],
  ["4X4", "Travis Scott", "6s8WSX1MxNThrot8ThI6fG", "https://p.scdn.co/mp3-preview/ec16060a393470c0969eb54fa15b8c3846e89262"],
  ["Parking Lot", "Mustard, Travis Scott", "4IFd7EVCyJsUHesBMXI8ju", "https://p.scdn.co/mp3-preview/201aca7ea70c426a8ddcb3c90b75371c4009583a"],
  ["Antidote", "Travis Scott", "1wHZx0LgzFHyeIZkUydNXq", "https://p.scdn.co/mp3-preview/e7f84c6b2a7df3b4a40180e4129ac0440596f6fc"],
  ["The Plan - From the Motion Picture \"TENET\"", "Travis Scott", "551xyaSJsg8hILXFq9JdST", "https://p.scdn.co/mp3-preview/6ca35d3c5f6d25197460e316632db8f8b9eed182"],
  ["goosebumps", "Travis Scott", "6gBFPUFcJLzWGx4lenP6h2", "https://p.scdn.co/mp3-preview/be92130f4427d93764889a8f9b711cf32ada0d5e"],
  ["Mamacita (feat. Rich Homie Quan & Young Thug)", "Travis Scott, Rich Homie Quan, Young Thug", "3SEd8nPd8MpGwk6ZZ8tk2j", "https://p.scdn.co/mp3-preview/e3a954e55d60f969fd099d7657193474761a4276"],
  ["HIGHEST IN THE ROOM", "Travis Scott", "3eekarcy7kvN4yt5ZFzltW", "https://p.scdn.co/mp3-preview/ae94a5026c2bb8673e34f96395ccb1385fa95399"],
  ["STARGAZING", "Travis Scott", "7wBJfHzpfI3032CSD7CE2m", "https://p.scdn.co/mp3-preview/8b33ce9ee60ed1da2c8569c2df00501154bd759a"],
  ["SICKO MODE", "Travis Scott", "2xLMifQCjDGFmkHkpNLD9h", "https://p.scdn.co/mp3-preview/e6b853864bbdcd9c38ebe558e2ae030bba736696"],
  ["BUTTERFLY EFFECT", "Travis Scott", "2cYqizR4lgvp4Qu6IQ3qGN", "https://p.scdn.co/mp3-preview/00b13e608cbb8c793a536e2730fd95b61bb71191"],
  ["redrum", "21 Savage", "52eIcoLUM25zbQupAZYoFh", "https://p.scdn.co/mp3-preview/89c38a2f8144beeec30654649336695e5e226f95"],
  ["née-nah", "21 Savage, Travis Scott, Metro Boomin", "2yUzr8Sr6ldG8vmHhZwTnz", "https://p.scdn.co/mp3-preview/a4845035ecf1816d9a62a86ba1a62c4a61904785"],
  ["Pressured Up (feat. Vince Staples & ScHoolboy Q)", "Mustard, Vince Staples, ScHoolboy Q", "4shkQPDGzL90bX3OUTIwSA", "https://p.scdn.co/mp3-preview/6b6c413179401286831eba0f7159112e1c96725e"],
  ["Arms Around You (feat. Maluma & Swae Lee)", "XXXTENTACION, Lil Pump, Swae Lee, Maluma", "2LskIZrCeLxRvCiGP8gxlh", "https://p.scdn.co/mp3-preview/abddc2f783c1db1b51daeb2f2f3a05038e766f13"],
  ["Everybody Dies In Their Nightmares", "XXXTENTACION", "3GVkPk8mqxz0itaAriG1L7", "https://p.scdn.co/mp3-preview/57ea372058336bcc4774b5dcee03d6712b16ae5c"],
  ["Jocelyn Flores", "XXXTENTACION", "7m9OqQk4RVRkw9JJdeAw96", "https://p.scdn.co/mp3-preview/df466c4bb30333c2ee904e7c876920e418d41732"],
  ["Save Me", "XXXTENTACION", "2UwbhMie1EAYuTZ0QXeMwl", "https://p.scdn.co/mp3-preview/a7f7c4fd97914e706ba0d4900392dc174f065941"],
  ["Fuck Love", "XXXTENTACION, Trippie Redd", "7AQim7LbvFVZJE3O8TYgf2", "https://p.scdn.co/mp3-preview/ad4d23afd3b92325c442f036322a05f5f35385dc"],
  ["the remedy for a broken heart (why am I so in love)", "XXXTENTACION", "4UKCKdYiLN6IMA5ZESUTL7", "https://p.scdn.co/mp3-preview/ccd184ff188ac979f496bf5dcc54afbf2f934db6"],
  ["SAD!", "XXXTENTACION", "3ee8Jmje8o58CHK66QrVC2", "https://p.scdn.co/mp3-preview/056a1074f4687ab09a2d548baf72ca3e2fa42d79"],
  ["changes", "XXXTENTACION", "7AFASza1mXqntmGtbxXprO", "https://p.scdn.co/mp3-preview/dcff399531e4c033116802333fe599b2376ea155"],
  ["NUMB", "XXXTENTACION", "01TnVDiet1DFTsyWKUKovl", "https://p.scdn.co/mp3-preview/beadf5d85b61d633c8bfc11fe0af91ed27e89a9b"],
  ["Hope", "XXXTENTACION", "2ZRo7axmMPeSVUvDbGkJah", "https://p.scdn.co/mp3-preview/c4ef442e8854f5861e38967f01408e3cba9e1a7a"],
  ["Moonlight", "XXXTENTACION", "0JP9xo3adEtGSdUEISiszL", "https://p.scdn.co/mp3-preview/fc7faf8b857409dd3655ccbc084d90c4f2551797"],
  ["Lucid Dreams", "Juice WRLD", "285pBltuF7vW8TeWk8hdRR", "https://p.scdn.co/mp3-preview/85ba40ef782e993bac9ee1c945f90c123b11ffec"],
  ["Lean Wit Me", "Juice WRLD", "3oDkdAySo1VQQG0ptV7uwa", "https://p.scdn.co/mp3-preview/06755f4c18c933703bff62749fb6cd9b454b8ffe"],
  ["All Girls Are The Same", "Juice WRLD", "4VXIryQMWpIdGgYR4TrjT1", "https://p.scdn.co/mp3-preview/2f5e0faa19970ea5f6e116e7171c6d42d97c71af"],
  ["Legends", "Juice WRLD", "6BjtaWm1T4kDWAqHrf8vEi", "https://p.scdn.co/mp3-preview/cc6855e04f57a612d2d2b1721874c267e85e75a0"],
  ["Cigarettes", "Juice WRLD", "1kBMIYqe0ILRUJZ7K2PV0k", "https://p.scdn.co/mp3-preview/778b7b8daf21ba300703781dbea01893c1bf4aae"],
  ["Fast", "Juice WRLD", "6MjNilJCVKJq0LfFvo5jWJ", "https://p.scdn.co/mp3-preview/156cb2e7046f597087474c2cbefacfb41c41311f"],
  ["Robbery", "Juice WRLD", "6Hj9jySrnFppAI0sEMCZpJ", "https://p.scdn.co/mp3-preview/cf64da8095afffc6c6feca25c90e96487f1eceb1"],
  ["Ruthless (feat. Jay Critch)", "Lil Tjay, Jay Critch", "395WRTyNwMGx80cDXqg6vM", "https://p.scdn.co/mp3-preview/9090774fc85ca0e1883b37307ca0c3ad789bedb5"],
  ["Sex Sounds", "Lil Tjay", "5JtvedSVWW9McnoEAPJwQm", "https://p.scdn.co/mp3-preview/41efcd3cf8b3f99f19f1add403a1ec2139ab1310"],
  ["F.N", "Lil Tjay", "0RLLvYBopDwooCyvnTwgYu", "https://p.scdn.co/mp3-preview/6ea5add51815aed70686f29d7f88efdd53ab2930"],
  ["Goin Up", "Lil Tjay", "1wNdGz7BlB9kH5lDc1eLLb", "https://p.scdn.co/mp3-preview/2ce709bcad444ce073fbeea7d6ad98ab9de8a539"],
  ["Calling My Phone", "Lil Tjay, 6LACK", "3J8EOeKLTLXORtWPpOU5bE", "https://p.scdn.co/mp3-preview/687f6e37a7d7ae26e7a7a7bd252945da7d1bb894"],
  ["In My Head", "Lil Tjay", "1HvTxgCj0mTzQlEo0zLvFb", "https://p.scdn.co/mp3-preview/115fbd9a34ae8dcb45b667c7a5e0595b70e25f24"],
  ["HERE WE GO! - from the Netflix film \"Beverly Hills Cop: Axel F\"", "Lil Nas X", "4xntqnsHQA93Ai8Jcyx31j", "https://p.scdn.co/mp3-preview/0857cedfae98983232aa38587695b4206b1fcb27"],
  ["INDUSTRY BABY (feat. Jack Harlow)", "Lil Nas X, Jack Harlow", "27NovPIUIRrOZoCHxABJwK", "https://p.scdn.co/mp3-preview/54ec4be3d4710f882df7237e349c83849549dd99"],
  ["Panini", "Lil Nas X", "1000nHvUdawXuUHgBod4Wv", "https://p.scdn.co/mp3-preview/e9bf27ec0415fedffcfd48953b80352709664140"],
  ["MONTERO (Call Me By Your Name)", "Lil Nas X", "1SC5rEoYDGUK4NfG82494W", "https://p.scdn.co/mp3-preview/96749da7e55eb0e3b098039b959504735ae83406"],
  ["Stuck In A Dream (feat. Gunna)", "Lil Mosey, Gunna", "7iHHxY2NLlJRAmlAmC4ahQ", "https://p.scdn.co/mp3-preview/1e5409750720a267b7dab8bfa9bbfe594bb5c8d5"],
  ["Blueberry Faygo", "Lil Mosey", "6wJYhPfqk3KGhHRG76WzOh", "https://p.scdn.co/mp3-preview/2f17668dbf5bd1c349bbc6cccbc917535cd33b76"],
  ["Falling", "Lil Mosey", "0WbeKItEoJIPlo8GkzlHCw", "https://p.scdn.co/mp3-preview/9ec446d9c0563c51c299c77879840d1fe9877547"],
  ["XO Tour Llif3", "Lil Uzi Vert", "7GX5flRQZVHRAGd6B4TmDO", "https://p.scdn.co/mp3-preview/115d957b81400862451425d9591dfa938da476da"],
  ["Rosary (feat. Travis Scott)", "Don Toliver, Travis Scott", "2JybTxD0jcs2CAZHUTgg0U", "https://p.scdn.co/mp3-preview/6510e3cd0cbfe0a70a1e37bb8b3033e0e2519a35"],
  ["ATM", "Don Toliver", "03auLpFLdCv4HozP4pQseu", "https://p.scdn.co/mp3-preview/470f2efac37d07cc006f10454e87ec2255682185"],
  ["After Party", "Don Toliver", "527k23H0A4Q0UJN3vGs0Da", "https://p.scdn.co/mp3-preview/2b1495340f9ded41b35da63700195208741c2b9e"],
  ["Honeymoon", "Don Toliver", "350Chcil9fuAh7OpxwYLi5", "https://p.scdn.co/mp3-preview/eb3317ccd049f4283533c30454eb9cde98fe0c11"],
  ["Two Six", "J. Cole", "57ENogEkvFsU7Wmt3lvQMG", "https://p.scdn.co/mp3-preview/7d5105fe5a49e225a9d7884f53865decf4f841c4"],
  ["Ca$ino", "Baby Keem", "3VW6HJYa5l0uzGcCRA222P", "https://p.scdn.co/mp3-preview/f43b358bb43c700b8950cd28e3b96751eeba37f5"],
  ["Lemonade (feat. NAV)", "Internet Money, Gunna, Don Toliver, NAV", "1p0rEzrK7YtdRZVtiyV7RN", "https://p.scdn.co/mp3-preview/2c70ae554b0019f3780af30177c211e40aea0512"],
  ["Falling", "Trevor Daniel", "0Aqi7ArnBrGblW5T6p2jmD", "https://p.scdn.co/mp3-preview/0d911f7650ed127fbbdd7ec6a44ec5d642d1896a"],
  ["Bad and Boujee (feat. Lil Uzi Vert)", "Migos, Lil Uzi Vert", "0M9ydKzuF3oZTfYYPfaGX1", "https://p.scdn.co/mp3-preview/5a204bf676f34d3912c1b91bddd570fa8301c67b"],
  ["Ric Flair Drip (with Metro Boomin)", "Offset, Metro Boomin", "7sO5G9EABYOXQKNPNiE9NR", "https://p.scdn.co/mp3-preview/89cee86b4663ac093731d7a433491dd71e286f61"],
  ["Space Cadet (feat. Gunna)", "Metro Boomin, Gunna", "1fewSx2d5KIZ04wsooEBOz", "https://p.scdn.co/mp3-preview/bc4e23d051aad9abdbb90183b4e1e682afd75308"],
  ["Overdue (with Travis Scott)", "Metro Boomin, Travis Scott", "6LyAwkJsHlW7RQ8S1cYAtM", "https://p.scdn.co/mp3-preview/68bf9014188a2e17be768f85083b65835847a3ef"],
  ["Borrowed Love (feat. Swae Lee & WizKid)", "Metro Boomin, Swae Lee, Wizkid", "0NA5xAtDra50d0Lfs2uvoh", "https://p.scdn.co/mp3-preview/95d7a525095f8412e819fee1e5d5649a8e119a11"],
  ["Too Many Nights (feat. Don Toliver & with Future)", "Metro Boomin, Future, Don Toliver", "2Hh3ETdQKrmSI3QS0hme7g", "https://p.scdn.co/mp3-preview/113245d7442b7b3880c40b3407dbc695396338f6"],
  ["Superhero (Heroes & Villains) [with Future & Chris Brown]", "Metro Boomin, Future, Chris Brown", "0vjeOZ3Ft5jvAi9SBFJm1j", "https://p.scdn.co/mp3-preview/1d56b40ee7d47268c533ac05ef88f1b152fef22e"],
  ["Another Dimension", "Pop Money", "0qiYnY0y5P9gqq6THGzhaI", "https://p.scdn.co/mp3-preview/c391f5ee2b77538c4b3b9893db5a8e8a33b1e4f2"],
  ["Self Love (Spider-Man: Across the Spider-Verse) (Metro Boomin & Coi Leray)", "Metro Boomin, Coi Leray", "0AAMnNeIc6CdnfNU85GwCH", "https://p.scdn.co/mp3-preview/a3b8fa8de995cd1d96b3fbdb0947e4291bd89f4a"],
  ["Am I Dreaming (Metro Boomin & A$AP Rocky, Roisee)", "Metro Boomin, A$AP Rocky, Roisee", "6Ec5LeRzkisa5KJtwLfOoW", "https://p.scdn.co/mp3-preview/3797cc439191de6c43be0aa5c6e1aa9479194e3a"],
  ["Annihilate (Spider-Man: Across the Spider-Verse) (Metro Boomin & Swae Lee, Lil Wayne, Offset)", "Metro Boomin, Swae Lee, Lil Wayne, Offset", "39MK3d3fonIP8Mz9oHCTBB", "https://p.scdn.co/mp3-preview/55f79595d431d76086fdbe4398935a66a758c1ca"],
  ["Like That", "Future, Metro Boomin, Kendrick Lamar", "2tudvzsrR56uom6smgOcSf", "https://p.scdn.co/mp3-preview/47d05511b21d4fdbd8846fb491bb120e1777c0c7"],
  ["Not Like Us", "Kendrick Lamar", "6AI3ezQ4o3HUoP6Dhudph3", "https://p.scdn.co/mp3-preview/821def30e24f965adb480145744e4ed2a0f37903"],
  ["luther (with sza)", "Kendrick Lamar, SZA", "45J4avUb9Ni0bnETYaYFVJ", "https://p.scdn.co/mp3-preview/c6d666859a2d93c82baf4b0e52c79d4481a6ac6b"],
  ["tv off (feat. lefty gunplay)", "Kendrick Lamar, Lefty Gunplay", "0aB0v4027ukVziUGwVGYpG", "https://p.scdn.co/mp3-preview/9acdae8080763bac996474ee7583487360a62f28"],
  ["squabble up", "Kendrick Lamar", "0nj9Bq5sHDiTxSHunhgkFb", "https://p.scdn.co/mp3-preview/467731e1d2a36b7b9c04e717108aa60b598446ce"],
  ["peekaboo (feat. azchike)", "Kendrick Lamar, AZ Chike", "2Uts1QFB4u2YNIMiqcb4de", "https://p.scdn.co/mp3-preview/bf5f33fd498b6387bcee8b6df23433ad7a211196"],
  ["Alright", "Kendrick Lamar", "0ECs7wpW9157Tk5yBUGbE0", "https://p.scdn.co/mp3-preview/d8a5ebbcbd7260157366493afcd35f3cc1191e0f"],
  ["HUMBLE.", "Kendrick Lamar", "7KXjTSCq5nL1LoYtL7XAwS", "https://p.scdn.co/mp3-preview/4e6df1ccb505e0d8a8f79086c321762a2b84bfd8"],
  ["DNA.", "Kendrick Lamar", "6HZILIRieu8S0iqY8kIKhj", "https://p.scdn.co/mp3-preview/107655a6c41a8d0f62a53b5573e1d9288a498e68"],
  ["Let Go", "Beau Young Prince", "5F2AuFzEiuAQD0JVNjVJQz", "https://p.scdn.co/mp3-preview/f166a933a820461502f46ac66403326f546c12eb"],
  ["F*ck Love", "Lund", "2kHrlDvECzPyjcbmSQNusl", "https://p.scdn.co/mp3-preview/7ac8a0f1af757b3dd8dbb3428bd786b794ef1be8"],
  ["What It Is (Block Boy) (with Kodak Black)", "Doechii, Kodak Black", "1O8zCu3dLLPxkbGfIsbRgE", "https://p.scdn.co/mp3-preview/0d786f387039ac7e1e8c84f9d0018905499264bc"],
  ["Sticky (feat. GloRilla, Sexyy Red & Lil Wayne)", "Tyler, The Creator, GloRilla, Sexyy Red, Lil Wayne", "3tFed7YsjGnIfxeLEQwx3R", "https://p.scdn.co/mp3-preview/049a308bb91e5d9ef8b44e0a6cfb50718d47d72c"],
  ["What You Know Bout Love", "Pop Smoke", "1tkg4EHVoqnhR6iFEXb60y", "https://p.scdn.co/mp3-preview/5ac0dd5b5c55f48a498b871b0b70201c4d998e50"],
  ["Lie", "NF", "07FkzikE6FuHIa8Ma7zJGc", "https://p.scdn.co/mp3-preview/eabf67dd326edc369d3b93029b5199476bc170ae"],
  ["Let You Down", "NF", "52okn5MNA47tk87PeZJLEL", "https://p.scdn.co/mp3-preview/48e3201996af61c4e48bb5f8dbdd004db4a6a63b"],
  ["Good Life (with G-Eazy & Kehlani)", "G-Eazy, Kehlani", "0Oa9mHOnH14GZ4toWwkf4c", "https://p.scdn.co/mp3-preview/44277204a6c71145a487055bc874a9a9a982a0b0"],
  ["Astronaut In The Ocean", "Masked Wolf", "3Ofmpyhv5UAQ70mENzB277", "https://p.scdn.co/mp3-preview/e89e477c2467c477031561ff801c055c5777de4f"],
  ["Die Young (feat. 347aidan)", "Sleepy Hallow, 347aidan", "4wBzWNjUMwQg541J8cAciN", "https://p.scdn.co/mp3-preview/a13ac5eeef9cd8633304364a4a4a30322dfd3fc1"],
  ["fukumean", "Gunna", "4rXLjWdF2ZZpXCVTfWcshS", "https://p.scdn.co/mp3-preview/ce72ed5a16cd1b4b46cb62f55ca83a05df7eb5e8"],
  ["Black Beatles", "Rae Sremmurd, Gucci Mane", "6fujklziTHa8uoM5OQSfIo", "https://p.scdn.co/mp3-preview/b1aca8f469d2f2f19962e9dd1ab6be753e3e1c4a"],
  ["Let It Go", "88rising, Higher Brothers, BlocBoy JB", "1uGooqNfg2PDfVZ0POkzuU", "https://p.scdn.co/mp3-preview/aac5fc193933ee67a7045b80d2e55547431ec45a"],
  ["In My Room", "Frank Ocean", "4S4Mfvv03M1cHgIOJcbUCL", "https://p.scdn.co/mp3-preview/a23f4faaefc0b1105bd70e3e46189bcf930dcd42"],
  ["Pink + White", "Frank Ocean", "3xKsf9qdS1CyvXSMEid6g8", "https://p.scdn.co/mp3-preview/0e3ca894e19c37cbbbd511d9eb682d8bee030126"],
  ["Pyramids", "Frank Ocean", "4QhWbupniDd44EDtnh2bFJ", "https://p.scdn.co/mp3-preview/0fff01329318a30ba0b7c2a872c0113e6742a364"],
  ["MIDDLE CHILD", "J. Cole", "2JvzF1RMd7lE3KmFlsyZD8", "https://p.scdn.co/mp3-preview/a3baf02e375a1f90d404ad8cf5f59f63ae5888d8"],
  ["The London (feat. J. Cole & Travis Scott)", "Young Thug, J. Cole, Travis Scott", "7DcvwMAiqKJQD1rrdfxSDx", "https://p.scdn.co/mp3-preview/71e6ced5da6095a57a34bbb1c2be0b010d1845d4"],
  ["Psycho, Pt. 2", "Russ", "26OhjtaTamFocE08t83ml6", "https://p.scdn.co/mp3-preview/d4798dfcdeba61c613865076b7ff5f6426554fe4"],
  ["TEFLON DON", "Future", "2jnezASa7o0lP6aif6VrIf", "https://p.scdn.co/mp3-preview/a6dfe1c2a086707c55956f7427d0f5a020c7a72c"],
  ["Mask Off", "Future", "0VgkVdmE4gld66l8iyGjgx", "https://p.scdn.co/mp3-preview/e0b0055e0d5d4c6513741b840028c0c5579af7f2"],
];

const player = document.querySelector("#record");
const portraitButton = document.querySelector("#portrait");
const pauseButton = document.querySelector("#pauseSong");
const message = document.querySelector("#status");
const songLink = document.querySelector("#songLink");
let remaining = [];
let lastSong = -1;
let music;

function drawSong() {
  if (!remaining.length) {
    remaining = tracks.map((_, index) => index);
  }
  let pick = Math.floor(Math.random() * remaining.length);
  if (remaining[pick] === lastSong && remaining.length > 1) {
    pick = (pick + 1) % remaining.length;
  }
  lastSong = remaining.splice(pick, 1)[0];
  return tracks[lastSong];
}

function playbackState(text, playing = false) {
  if (document.querySelector("#online")) document.querySelector("#online").hidden = true;
  message.textContent = text;
  player.classList.toggle("playing", playing);
  pauseButton.textContent = playing ? "暫停" : "播放";
}

function startPreview(audio) {
  playbackState("載入試聽中…");
  audio.play().catch((error) => {
    if (music === audio && error.name !== "AbortError") {
      playbackState(error.name === "NotAllowedError" ? "請再按一次播放" : "試聽連線失敗，可點歌名前往 Spotify");
      if (document.querySelector("#online")) document.querySelector("#online").hidden = false;
    }
  });
}

function stopPreview() {
  if (!music) return;
  music.ontimeupdate = music.onplaying = music.onended = music.onpause = null;
  music.pause();
  music.removeAttribute("src");
  music.load();
  music = null;
  player.classList.remove("playing");
}

function shufflePreview() {
  stopPreview();
  const [title, artist, id, url] = drawSong();
  player.hidden = false;
  songLink.textContent = title + " ↗";
  songLink.href = "https://open.spotify.com/track/" + id;
  document.querySelector("#artist").textContent = artist;
  music = new Audio(window.localPreview ? "/preview/" + id : url);
  music.onplaying = () => playbackState("Spotify 試聽中", true);
  music.ontimeupdate = () => {
    if (music && !music.paused && music.currentTime > 0)
      message.textContent = "Spotify 試聽中 · " + Math.floor(music.currentTime) + " 秒";
  };
  music.onpause = () => playbackState("已暫停");
  music.onended = () => playbackState("試聽結束");
  startPreview(music);
}

portraitButton.onclick = shufflePreview;
document.querySelector("#musicKey").onclick = shufflePreview;
document.querySelector("#shuffleSong").onclick = shufflePreview;
pauseButton.onclick = () => {
  if (music.paused) startPreview(music);
  else music.pause();
};
document.querySelector("#stopMusic").onclick = () => {
  stopPreview();
  player.hidden = true;
};
const galleries = [["./assets/gallery_01.webp", "./assets/gallery_02.webp", "./assets/gallery_03.webp", "./assets/gallery_04.webp"], ["./assets/gallery_05.jpeg", "./assets/gallery_06.jpeg", "./assets/gallery_07.jpeg", "./assets/gallery_08.jpeg", "./assets/gallery_09.jpeg", "./assets/gallery_10.jpeg", "./assets/gallery_11.jpeg", "./assets/gallery_12.jpeg"], ["./assets/gallery_13.webp", "./assets/gallery_14.webp", "./assets/gallery_15.webp", "./assets/gallery_16.webp", "./assets/gallery_17.webp", "./assets/gallery_18.webp", "./assets/gallery_19.webp", "./assets/gallery_20.webp", "./assets/gallery_21.webp"], ["./assets/gallery_22.webp", "./assets/gallery_23.webp", "./assets/gallery_24.webp", "./assets/gallery_25.webp", "./assets/gallery_26.webp"]];
