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
