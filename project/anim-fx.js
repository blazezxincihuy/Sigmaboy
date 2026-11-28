/* ===== Animasi klasemen: baris bergeser halus saat urutan berubah + angka poin menghitung naik =====
   Dimuat SEBELUM app.js (pola sama seperti extra.js). Dipanggil dari render() dan memakai Motion (window.Motion).
   Otomatis nonaktif jika tombol "Animasi" dimatikan atau perangkat memakai reduce-motion. */

var lbSkipFx=false;
function lbOn(){return window.Motion&&typeof ANIM!='undefined'&&ANIM}

/* dipanggil SEBELUM isi #main diganti: simpan posisi & poin tiap baris */
function lbSnap(){
  try{
    var ol=document.querySelector('#main .lbl');if(!ol)return null;
    var s={cur:ALL.cur,rows:{}},seen={};
    ol.querySelectorAll('li[data-k]').forEach(function(li){
      var k=li.dataset.k,n=seen[k]=(seen[k]||0)+1;k=k+'#'+n;
      var pt=li.querySelector('.pt');
      s.rows[k]={y:li.offsetTop,p:pt?parseFloat(pt.textContent)||0:0}});
    return s}catch(e){return null}}

/* dipanggil SESUDAH isi #main diganti */
function lbFlip(sn){
  lbSkipFx=false;
  if(!lbOn())return;
  try{
    var M=window.Motion,ol=document.querySelector('#main .lbl');if(!ol)return;
    var same=!!sn&&sn.cur===ALL.cur,seen={};
    lbSkipFx=same; /* render ulang di sesi yang sama: jangan fade-in ulang semua baris */
    ol.querySelectorAll('li[data-k]').forEach(function(li){
      var k=li.dataset.k,n=seen[k]=(seen[k]||0)+1;k=k+'#'+n;
      var old=same?sn.rows[k]:null,pt=li.querySelector('.pt'),to=pt?parseFloat(pt.textContent):NaN;
      /* 1) geser halus ke posisi baru (FLIP) */
      if(old){
        var dy=old.y-li.offsetTop;
        if(Math.abs(dy)>1)M.animate(li,{y:[dy,0]},{duration:.5,ease:[.22,1,.36,1]});
      }else if(same){
        M.animate(li,{opacity:[0,1],x:[-8,0]},{duration:.35}); /* tim baru muncul */
      }
      /* 2) angka poin menghitung naik: dari poin lama (atau 0 saat pertama tampil) ke poin baru */
      if(pt&&!isNaN(to)){
        var from=old?old.p:0;
        if(from!==to){
          pt.textContent=String(Math.round(from));
          M.animate(from,to,{duration:.8,ease:'easeOut',onUpdate:function(v){pt.textContent=String(Math.round(v))},
            onComplete:function(){pt.textContent=String(to)}});
          /* jaga-jaga: pastikan angka akhir benar walau animasi terputus (render ulang/tab di-background) */
          setTimeout(function(){if(pt.isConnected)pt.textContent=String(to)},1100);
        }}
    })}catch(e){}}


/* ===== Liquid motion (dipicu aksi pengguna, tidak berulang terus-menerus) =====
   1) Indikator tab "cair": saat pindah tab, tepi depan melaju cepat dan tepi belakang menyusul pelan, jadi bentuknya meregang lalu menyatu.
   2) Bar poin dashboard terisi seperti cairan: naik dengan pegas (sedikit melebihi lalu mengendap).
   3) Tombol kenyal: gepeng saat ditekan, memantul saat dilepas. */
var _lqL=null,_lqBars=[];
function lqNav(){
  var nv=document.getElementById('nav');
  if(!nv||nv.style.display==='none'){_lqL=null;return}
  var b=nv.querySelector('button[aria-selected="true"]');if(!b)return;
  var l=b.offsetLeft,r=nv.clientWidth-l-b.offsetWidth,first=_lqL===null,right=!first&&l>_lqL;
  nv.style.setProperty('--lt',b.offsetTop+'px');nv.style.setProperty('--lh',b.offsetHeight+'px');
  nv.style.setProperty('--ld',first?'0s':(right?'.6s':'.28s'));
  nv.style.setProperty('--rd',first?'0s':(right?'.28s':'.6s'));
  nv.style.setProperty('--l',l+'px');nv.style.setProperty('--r',r+'px');
  nv.classList.add('lq-on');_lqL=l}
function lqBarsFx(){
  if(!lbOn())return;var M=window.Motion;
  document.querySelectorAll('#dash .bar i').forEach(function(el,i){
    var to=parseFloat(el.style.width)||0,from=_lqBars[i]!==undefined?_lqBars[i]:0;_lqBars[i]=to;
    if(from===to)return;
    try{M.animate(el,{width:[from+'%',to+'%']},{type:'spring',stiffness:120,damping:10})}catch(e){}})}
function lqFx(){try{lqNav();lqBarsFx()}catch(e){}}
window.addEventListener('resize',function(){_lqL=null;lqNav()});
(function(){
  var SEL='.btn, .chip, .mbtn, nav button',cur=null;
  document.addEventListener('pointerdown',function(e){
    if(!lbOn())return;var t=e.target.closest&&e.target.closest(SEL);if(!t)return;cur=t;
    try{window.Motion.animate(t,{scaleX:1.07,scaleY:.9},{type:'spring',stiffness:600,damping:22})}catch(x){}});
  function rel(){if(!cur)return;var t=cur;cur=null;if(!lbOn())return;
    try{window.Motion.animate(t,{scaleX:1,scaleY:1},{type:'spring',stiffness:420,damping:9})}catch(x){}}
  document.addEventListener('pointerup',rel);document.addEventListener('pointercancel',rel);
})();
