/* ===== Tab Game: "Ninja Run" (endless runner ala dino offline, karakter ninja orisinal) =====
   Berjalan sepenuhnya di browser (canvas) tanpa permintaan jaringan, jadi tetap bisa dimainkan saat offline.
   Dimuat SEBELUM app.js; dipanggil dari render() lewat viewGame() dan gmInit().
   Ganti karakter: edit grid piksel di GM_SPR (k=tinta, b=burgundy, w=putih, s=kulit, .=kosong). */

var GM_SPR={"RUN_A":["....kkkk....","...kkkkkk...","..kwwwwwwk..","..kksssskk..","bbkksksskk..","bbbkssssk...",".bbkkkkkk...","..kkkkkkkk..",".skkkkkkkks.",".skkbbbbkk..","..kkkkkkkk..","..kkk..kkk..","..kwk...kwk.","..kwk...kk..",".kkkk...kkk."],"RUN_B":["....kkkk....","...kkkkkk...","..kwwwwwwk..","..kksssskk..","bbkksksskk..","bbbkssssk...",".bbkkkkkk...","..kkkkkkkk..",".skkkkkkkks.",".skkbbbbkk..","..kkkkkkkk..","..kk....kk..","..kk....kwk.","..kk....kwk.",".kkk...kkk.."],"JUMP":["....kkkk....","...kkkkkk...","..kwwwwwwk..","..kksssskk..","bbkksksskk..","bbbkssssk...",".bbkkkkkk...","sskkkkkkkks.",".skkkkkkkks.","..kkbbbbkk..","..kkkkkkkk..","..kkkk.kkk..","...kwk.kwk..","....kkkkk...","............"],"DEAD":["....kkkk....","...kkkkkk...","..kwwwwwwk..","..kkskskkk..","bbkksssskk..","bbbkskksk...",".bbkkkkkk...","..kkkkkkkk..",".skkkkkkkks.",".skkbbbbkk..","..kkkkkkkk..","..kkk..kkk..","..kwk...kwk.","..kwk...kwk.",".kkkk...kkkk"],"DUCK_A":["......kkkk......",".....kkkkkk.....","....kwwwwwwk....","bb..kksssskkk...","bbbkkksksskk....",".bbkkkkkkkkkk...","..kkkkkkbbkkkkk.","..kkkk...kwkkkk.","..kkk.....kkkk.."],"DUCK_B":["......kkkk......",".....kkkkkk.....","....kwwwwwwk....","bb..kksssskkk...","bbbkkksksskk....",".bbkkkkkkkkkk...","..kkkkkkbbkkkkk.","..kwkk...kkkkk..","..kkkk....kkk..."],"SHUR_A":[".....kk.....",".....kk.....","....kbbk....","....kbbk....","kkkkkbbkkkkk","kbbbbwwbbbbk","kbbbbwwbbbbk","kkkkkbbkkkkk","....kbbk....","....kbbk....",".....kk.....",".....kk....."],"SHUR_B":["k..........k","kk........kk",".kkk....kkk.","..kbbkkbbk..","...kbbbbk...","....kwwk....","....kwwk....","...kbbbbk...","..kbbkkbbk..",".kkk....kkk.","kk........kk","k..........k"]};
var GM_PAL={k:'#1c0810',b:'#7a1230',w:'#ffffff',s:'#f5b3c3'};
var GM_FONT='"Archivo Black","Arial Black",Arial,sans-serif';
var GM_S=3,GM_W=640,GM_H=200,GM_G=170;           /* skala piksel sprite, ukuran kanvas, garis tanah */
var gmC={},gm={st:'idle',raf:0,last:0,over:0,hi:0,duck:false,flashAt:0};
try{gm.hi=+localStorage.getItem('zhxin-ninja-hi')||0}catch(e){}

function gmMk(g){
  var h=g.length,w=g[0].length,c=document.createElement('canvas');c.width=w*GM_S;c.height=h*GM_S;var x=c.getContext('2d');
  for(var y=0;y<h;y++)for(var i=0;i<w;i++){var p=GM_PAL[g[y][i]];if(p){x.fillStyle=p;x.fillRect(i*GM_S,y*GM_S,GM_S,GM_S)}}
  return c}
function gmSprites(){if(gmC.RUN_A)return;for(var k in GM_SPR)gmC[k]=gmMk(GM_SPR[k])}

function gmReset(){
  gm.st='run';gm.speed=6;gm.score=0;gm.y=0;gm.vy=0;gm.t=0;gm.obs=[];gm.next=260;gm.peb=[];gm.duck=false;gm.flash=0;gm.flashAt=0;
  for(var i=0;i<14;i++)gm.peb.push({x:Math.random()*GM_W,w:2+Math.floor(Math.random()*5),o:Math.floor(Math.random()*14)})}
gmReset();gm.st='idle';

function gmJump(){
  var n=performance.now();
  if(gm.st=='idle'||gm.st=='pause'){gm.st='run';gm.last=0;return}
  if(gm.st=='over'){if(n-gm.over>450){gmReset();gm.last=0}return}
  if(gm.y==0){gm.vy=-10.5}}
function gmHit(){
  gm.st='over';gm.over=performance.now();var s=Math.floor(gm.score);
  if(s>gm.hi){gm.hi=s;try{localStorage.setItem('zhxin-ninja-hi',String(s))}catch(e){}}}

function gmBox(){var d=gm.duck&&gm.y==0;return d?{x:50,y:GM_G-27,w:44,h:27}:{x:52,y:GM_G-gm.y-45,w:28,h:45}}
function gmSpawn(){
  var o;
  if(gm.score>250&&Math.random()<.35){var ys=[GM_G-40,GM_G-68,GM_G-110];o={t:'s',x:GM_W+10,y:ys[Math.floor(Math.random()*3)],w:36,h:36}}
  else{var k=Math.floor(Math.random()*4),W=[14,14,32,50][k],H=[32,48,32,32][k];o={t:'b',x:GM_W+10,y:GM_G-H,w:W,h:H,n:[1,1,2,3][k]}}
  gm.obs.push(o);gm.next=Math.max(250,gm.speed*42)+Math.random()*240}

function gmStep(k){
  if(gm.st!='run')return;
  gm.t+=k;gm.speed=Math.min(13,gm.speed+0.002*k);gm.score+=gm.speed*k*0.045;
  var m=Math.floor(gm.score/100);if(m>gm.flashAt){gm.flash=30;gm.flashAt=m}if(gm.flash>0)gm.flash-=k;
  if(gm.y>0||gm.vy<0){gm.vy+=(gm.duck?1.8:0.6)*k;gm.y-=gm.vy*k;if(gm.y<=0){gm.y=0;gm.vy=0}}
  gm.next-=gm.speed*k;if(gm.next<=0)gmSpawn();
  var b=gmBox();
  for(var i=gm.obs.length-1;i>=0;i--){var o=gm.obs[i];o.x-=gm.speed*k*(o.t=='s'?1.12:1);
    if(o.x+o.w<-10){gm.obs.splice(i,1);continue}
    if(b.x+b.w-6>o.x+3&&b.x+4<o.x+o.w-3&&b.y+b.h-4>o.y+3&&b.y+4<o.y+o.h-3){gmHit();return}}
  gm.peb.forEach(function(p){p.x-=gm.speed*k;if(p.x<-10){p.x=GM_W+Math.random()*40;p.w=2+Math.floor(Math.random()*5);p.o=Math.floor(Math.random()*14)}})}

function gmPad(n){n=String(Math.floor(n));while(n.length<5)n='0'+n;return n}
function gmDraw(cv){
  gmSprites();var x=cv.getContext('2d');x.imageSmoothingEnabled=false;
  x.fillStyle='#ffffff';x.fillRect(0,0,GM_W,GM_H);
  x.fillStyle=GM_PAL.b;x.beginPath();x.arc(540,60,24,0,6.2832);x.fill();            /* matahari */
  x.fillStyle=GM_PAL.k;x.fillRect(0,GM_G+1,GM_W,3);                                 /* tanah */
  gm.peb.forEach(function(p){x.fillRect(Math.round(p.x),GM_G+8+p.o,p.w,2)});
  gm.obs.forEach(function(o){
    if(o.t=='s'){x.drawImage(gmC[(Math.floor(gm.t/5)%2)?'SHUR_A':'SHUR_B'],Math.round(o.x),Math.round(o.y))}
    else{for(var i=0;i<o.n;i++){var bx=Math.round(o.x)+i*18,bh=o.h,by=o.y;
        x.fillStyle=GM_PAL.k;x.fillRect(bx,by,14,bh);
        x.fillStyle=GM_PAL.b;for(var y=8;y<bh-2;y+=14)x.fillRect(bx,by+y,14,4);
        x.fillStyle='#ffffff';x.fillRect(bx+3,by+2,2,bh-4)}}});
  var p,py;
  if(gm.st=='over'){p=gmC.DEAD;py=GM_G-gm.y-p.height}
  else if(gm.duck&&gm.y==0&&gm.st=='run'){p=gmC[(Math.floor(gm.t/6)%2)?'DUCK_A':'DUCK_B'];py=GM_G-p.height}
  else if(gm.y>0){p=gmC.JUMP;py=GM_G-gm.y-p.height}
  else{p=(gm.st=='run'&&(Math.floor(gm.t/6)%2))?gmC.RUN_B:gmC.RUN_A;py=GM_G-p.height}
  x.drawImage(p,48,Math.round(py));
  var blink=gm.flash>0&&Math.floor(gm.flash/5)%2==0;
  x.textAlign='right';x.font='16px '+GM_FONT;
  x.fillStyle=GM_PAL.b;x.fillText('REKOR '+gmPad(gm.hi),GM_W-100,26);
  x.fillStyle=blink?'#ffffff':GM_PAL.k;x.fillText(gmPad(gm.score),GM_W-14,26);
  x.textAlign='center';
  if(gm.st=='idle'||gm.st=='pause'){
    x.fillStyle=GM_PAL.k;x.font='20px '+GM_FONT;x.fillText(gm.st=='idle'?'TEKAN SPASI / TAP UNTUK MULAI':'JEDA - TAP UNTUK LANJUT',GM_W/2,92)}
  if(gm.st=='over'){
    x.fillStyle=GM_PAL.b;x.font='32px '+GM_FONT;x.fillText('GAME OVER',GM_W/2,82);
    x.fillStyle=GM_PAL.k;x.font='15px '+GM_FONT;x.fillText('Tekan spasi / tap untuk main lagi',GM_W/2,108)}}

function gmFrame(ts){
  if(tab!='game'||document.hidden){gm.raf=0;if(gm.st=='run')gm.st='pause';return}
  var k=gm.last?Math.min(2.5,(ts-gm.last)/16.667):1;gm.last=ts;
  var cv=document.getElementById('dg');
  if(cv){gmStep(k);gmDraw(cv)}
  gm.raf=requestAnimationFrame(gmFrame)}
/* dipanggil setiap render(): (re)mulai loop bila tab Game aktif; state game tetap tersimpan walau halaman dirender ulang */
function gmInit(){
  if(tab!='game')return;
  if(!gm.raf){gm.last=0;gm.raf=requestAnimationFrame(gmFrame)}
  var cv=document.getElementById('dg');if(cv)gmDraw(cv)}

function viewGame(){
  return'<div class="card gmc"><div class="lbh"><h2>Ninja Run<small class="m">Game offline, jalan tanpa internet</small></h2></div>'
    +'<canvas id="dg" class="dg" width="'+GM_W+'" height="'+GM_H+'" role="img" aria-label="Game Ninja Run: lompati bambu dan shuriken"></canvas>'
    +'<div class="gbs"><button class="btn gb" type="button" data-g="jump">Lompat</button><button class="btn ghost gb" type="button" data-g="duck">Nunduk</button></div>'
    +'<p class="m gh">Spasi / panah atas / tap layar = lompat. Panah bawah atau tahan tombol Nunduk = merunduk. Hindari tunggul bambu dan shuriken.</p></div>'}

function gmTyping(e){var t=e.target;return t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)}
document.addEventListener('keydown',function(e){
  if(tab!='game'||gmTyping(e))return;
  if(e.code=='Space'||e.code=='ArrowUp'||e.code=='KeyW'){e.preventDefault();if(!e.repeat)gmJump()}
  else if(e.code=='ArrowDown'||e.code=='KeyS'){e.preventDefault();gm.duck=true}});
document.addEventListener('keyup',function(e){
  if(tab!='game'||gmTyping(e))return;
  if(e.code=='Space')e.preventDefault();
  if(e.code=='ArrowDown'||e.code=='KeyS')gm.duck=false});
document.addEventListener('pointerdown',function(e){
  var t=e.target.closest&&e.target.closest('#dg,[data-g]');if(!t||tab!='game')return;
  if(t.dataset.g=='duck'){gm.duck=true;if(gm.st=='idle'||gm.st=='pause')gmJump()}else{gmJump()}});
function gmRelease(){gm.duck=false}
document.addEventListener('pointerup',gmRelease);document.addEventListener('pointercancel',gmRelease);
document.addEventListener('visibilitychange',function(){if(!document.hidden)gmInit()});
