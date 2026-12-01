/* ===== Tab Info (gaya Linktree): dilihat publik, diedit admin =====
   Data di ALL.info = {title, sub, links:[{t:'l'|'h', n, s, u, e}]} sehingga ikut tersinkron lewat Supabase seperti data lain.
   t:'l' = link (n nama, s keterangan, u URL, e emoji ikon opsional), t:'h' = judul bagian. Dimuat SEBELUM app.js. */

var INFO_T='INFO FT BY BLAZE';
function INFO(){
  var i=ALL.info;if(!i||typeof i!='object')i=ALL.info={};
  if(!Array.isArray(i.links))i.links=[];
  return i}
/* tab Info tampil ke publik kecuali admin mematikannya (ALL.info.off) */
function infOn(){return !INFO().off}
/* hanya http/https yang boleh diklik; "discord.gg/abc" otomatis diberi https:// */
function infUrl(u){
  u=String(u||'').trim();if(!u)return'';
  if(!/^[a-z][a-z0-9+.-]*:/i.test(u)){if(/^[^\s\/]+\.[^\s\/]{2,}/.test(u))u='https://'+u;else return''}
  return /^https?:\/\/[^\s]+$/i.test(u)?u:''}
/* logo disimpan sebagai data URL kecil di ALL.info.logo (ikut tersinkron); hanya format gambar base64 yang diterima */
function infLogo(){var l=INFO().logo;return typeof l=='string'&&/^data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+\/=]+$/.test(l)?l:''}
function infFirst(s){
  s=String(s||'').trim();if(!s)return'';
  try{if(typeof Intl!='undefined'&&Intl.Segmenter)return Array.from(new Intl.Segmenter().segment(s))[0].segment}catch(e){}
  return Array.from(s)[0]}

function infBody(){
  var I=INFO(),lg=infLogo(),t=(I.title||'').trim()||INFO_T,sub=(I.sub||'').trim(),n=0,list='';
  I.links.forEach(function(x){
    if(x.t=='h'){if((x.n||'').trim())list+='<div class="lkh">'+esc(x.n)+'</div>';return}
    var u=infUrl(x.u),nm=(x.n||'').trim();if(!u||!nm)return;
    var ic=infFirst(x.e)||infFirst(nm).toUpperCase();
    list+='<a class="lk" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer"><span class="lki c'+(n++%4)+'" aria-hidden="true">'+esc(ic)+'</span>'
      +'<span class="lkt"><b>'+esc(nm)+'</b>'+((x.s||'').trim()?'<small>'+esc(x.s)+'</small>':'')+'</span><span class="lka" aria-hidden="true">›</span></a>'});
  if(!list)list='<div class="empty">Belum ada link.'+(ADM?' Tambahkan di bagian edit di bawah.':'')+'</div>';
  return'<div class="infh">'+(lg?'<div class="infav has" role="img" aria-label="Logo" style="--logo:url('+lg+')"></div>':'<div class="infav" aria-hidden="true">'+esc(infFirst(TT())||'✦')+'</div>')+'<h2 class="inft">'+esc(t)+'</h2>'+(sub?'<p class="infs">'+esc(sub)+'</p>':'')+'</div><div class="infl">'+list+'</div>'}

function infEdit(){
  var I=INFO(),L=I.links;
  var on=infOn(),h='<div class="card"><h2>Edit halaman Info</h2>'
    +'<div class="swr"><button class="sw" type="button" role="switch" aria-checked="'+on+'" data-ia="tog" aria-label="Tampilkan tab Info ke publik"><i aria-hidden="true"></i><span>'+(on?'ON':'OFF')+'</span></button>'
    +'<p class="m" style="margin:0">'+(on?'Tab Info tampil untuk semua orang.':'Tab Info disembunyikan dari publik. Hanya admin yang bisa melihatnya.')+'</p></div>'
    +'<div class="row"><div><label class="m" for="ii-t">Judul halaman (bisa diubah)</label><input id="ii-t" data-ii="title" maxlength="40" placeholder="'+esc(INFO_T)+'" value="'+esc(I.title||'')+'"></div></div>'
    +'<div class="row"><div><label class="m" for="ii-s">Deskripsi singkat (opsional)</label><input id="ii-s" data-ii="sub" maxlength="120" placeholder="Contoh: Semua link penting turnamen ada di sini" value="'+esc(I.sub||'')+'"></div></div>'
    +'<div class="row"><div><label class="m" for="inf-logo">Logo halaman Info</label><div class="acts" style="margin:6px 0 0;align-items:center"><input type="file" id="inf-logo" accept="image/*" style="max-width:240px">'
    +(infLogo()?'<button class="btn danger sm" type="button" data-ia="logodel">Hapus logo</button>':'')+'</div>'
    +'<p class="m" style="margin:8px 0 0">Disarankan gambar persegi (PNG/JPG/WebP). Otomatis dikecilkan dan tampil untuk semua orang. Tanpa logo, dipakai huruf pertama nama turnamen.</p></div></div>';
  L.forEach(function(x,i){
    var hd=x.t=='h',bad=!hd&&(x.u||'').trim()&&!infUrl(x.u);
    h+='<div class="ie"><div class="ieh"><b>'+(hd?'Judul bagian':'Link '+(L.slice(0,i+1).filter(function(y){return y.t!='h'}).length))+'</b><span class="iec">'
      +'<button class="btn ghost sm" type="button" data-ia="up" data-ix="'+i+'" aria-label="Naikkan"'+(i?'':' disabled')+'>↑</button>'
      +'<button class="btn ghost sm" type="button" data-ia="dn" data-ix="'+i+'" aria-label="Turunkan"'+(i<L.length-1?'':' disabled')+'>↓</button>'
      +'<button class="btn danger sm" type="button" data-ia="del" data-ix="'+i+'" aria-label="Hapus">Hapus</button></span></div>';
    if(hd)h+='<input data-il="'+i+':n" maxlength="40" placeholder="Nama bagian, mis. EMOTE" value="'+esc(x.n||'')+'" aria-label="Nama bagian">';
    else h+='<input data-il="'+i+':n" maxlength="60" placeholder="Nama link, mis. RefaShop" value="'+esc(x.n||'')+'" aria-label="Nama link">'
      +'<input data-il="'+i+':s" maxlength="80" placeholder="Keterangan (opsional), mis. Discord Server · Free to join" value="'+esc(x.s||'')+'" aria-label="Keterangan">'
      +'<input data-il="'+i+':u" maxlength="300" inputmode="url" placeholder="https://..." value="'+esc(x.u||'')+'" aria-label="URL">'
      +(bad?'<div class="aer">URL belum valid, link ini belum tampil untuk publik. Awali dengan https://</div>':'')
      +'<input data-il="'+i+':e" maxlength="8" placeholder="Emoji ikon (opsional)" value="'+esc(x.e||'')+'" aria-label="Emoji ikon" style="max-width:190px">';
    h+='</div>'});
  h+='<div class="acts"><button class="btn" type="button" data-ia="add">+ Tambah link</button><button class="btn ghost" type="button" data-ia="addh">+ Tambah judul bagian</button></div>'
    +'<p class="m" style="margin:12px 0 0">Urutan di sini sama dengan urutan yang dilihat publik. Perubahan langsung tersimpan.</p></div>';
  return h}

function viewInfo(){return(ADM&&!infOn()?'<div class="wkoff">Tab Info sedang OFF: publik tidak melihatnya</div>':'')+'<div class="card infc" id="infp">'+infBody()+'</div>'+(ADM?infEdit():'')}

document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('button[data-ia]');if(!b||!ADM)return;
  var I=INFO(),L=I.links,a=b.dataset.ia,i=+b.dataset.ix,t;
  if(a=='add'||a=='addh'){if(L.length>=40){toast('Maksimal 40 item');return}L.push(a=='add'?{t:'l',n:'',s:'',u:'',e:''}:{t:'h',n:''})}
  else if(a=='del'){L.splice(i,1)}
  else if(a=='logodel'){delete I.logo}
  else if(a=='tog'){I.off=!I.off}
  else if(a=='up'&&i>0){t=L[i];L[i]=L[i-1];L[i-1]=t}
  else if(a=='dn'&&i<L.length-1){t=L[i];L[i]=L[i+1];L[i+1]=t}
  else return;
  save();render()});
document.addEventListener('input',function(e){
  var t=e.target,d=t&&t.dataset;if(!ADM||!d)return;var I=INFO();
  if(d.ii!==undefined){I[d.ii]=t.value.slice(0,d.ii=='title'?40:120)}
  else if(d.il!==undefined){var p=d.il.split(':'),x=I.links[+p[0]];if(!x)return;x[p[1]]=t.value.slice(0,p[1]=='u'?300:(p[1]=='e'?8:80))}
  else return;
  var pv=document.getElementById('infp');if(pv)pv.innerHTML=infBody();
  save()});

document.addEventListener('change',function(e){
  var t=e.target;if(!ADM||!t||t.id!='inf-logo')return;
  var f=t.files&&t.files[0];if(!f)return;
  if(!/^image\//.test(f.type)){toast('File harus berupa gambar');t.value='';return}
  var r=new FileReader();
  r.onerror=function(){toast('Gambar tidak terbaca')};
  r.onload=function(){var im=new Image();
    im.onerror=function(){toast('Gambar tidak terbaca')};
    im.onload=function(){
      var m=256,sc=Math.min(1,m/Math.max(im.width,im.height)),w=Math.max(1,Math.round(im.width*sc)),h=Math.max(1,Math.round(im.height*sc)),
          c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0,w,h);
      var u='';try{u=c.toDataURL('image/webp',.88)}catch(x){}
      if(u.indexOf('data:image/webp')!==0)u=c.toDataURL('image/png');
      if(u.length>250000){toast('Gambar terlalu besar, coba gambar lain');return}
      INFO().logo=u;save();render();toast('Logo diganti')};
    im.src=r.result};
  r.readAsDataURL(f);t.value=''});
