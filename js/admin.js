const MENU=[["Dashboard","dashboard"],["Pet Hotel","pet-hotel"],["Grooming","grooming"],["Katalog produk","katalog-produk"],["Menu F&B","menu-fnb"],["Pesanan & pembayaran","pesanan"],["Laporan penjualan","laporan"]];
const rp=n=>"Rp"+n.toLocaleString("id-ID");
function shell(active,title){if(!DB.isAdmin){location.replace("login.html");return}
  const today=new Date().toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
  document.querySelector(".shell").insertAdjacentHTML("afterbegin",`
  <aside class="side"><div class="brand">superbee<small>PET CARE & CAT CAFÉ</small></div>
    <div class="group">WORKSPACE ADMIN</div>
    ${MENU.map(([t,h])=>`<a href="${h}.html" class="${h===active?"on":""}">${t}</a>`).join("")}
    <div class="tag"><b>A little care, a lot of happiness.</b><br>Kelola layanan dengan hati, satu paw setiap hari.</div>
    <a href="#">Pusat bantuan</a><a href="#" onclick="DB.logoutAdmin()">Keluar</a></aside>`);
  document.querySelector(".content").insertAdjacentHTML("afterbegin",`<header class="top"><b>${title}</b><span class="muted">${today} · Admin SuperBee</span></header>`);
}
const badge=c=>/^(Done|Terverifikasi|Completed|Aktif)$/.test(c)?`<span class="badge ok">${c}</span>`:/^(In Progress|In Process|Menunggu|Menunggu konfirmasi|Belum dibayar)$/.test(c)?`<span class="badge wait">${c}</span>`:/^(Ditolak|Cancelled)$/.test(c)?`<span class="badge bad">${c}</span>`:c;
function build(a,title,sub,stats,cols,rows,extra=""){
  const st=stats.map(([l,v,n])=>`<div class="card stat"><span class="muted">${l}</span><b>${v}</b><span class="muted">${n}</span></div>`).join("");
  document.querySelector(".main").innerHTML=`<div><h1>${title}</h1><p class="muted">${sub}</p></div><section class="grid g3">${st}</section>${extra}
  <div class="card"><table><thead><tr>${cols.map(c=>`<th>${c}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${badge(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  shell(a,title);
}
function toast(m){const t=document.createElement("div");t.textContent=m;t.style.cssText="position:fixed;bottom:24px;right:24px;background:#2b1a0f;color:#fff;padding:12px 18px;border-radius:12px;z-index:9";document.body.append(t);setTimeout(()=>t.remove(),2200)}
DB.logoutAdmin=async()=>{if(window.sbSupabase)await window.sbSupabase.auth.signOut();location.href="login.html"};
const kv=r=>r.map(([a,b])=>`<div class="row2"><span class="muted">${a}</span><b>${b}</b></div>`).join("");
function editForm(t,id,fields){return `<div class="card"><h2>${t}</h2><p class="muted">${id}</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:0 16px;margin-top:10px">${fields.map(([l,v])=>`<div><label class="muted">${l}</label><input class="fld" value="${v}"></div>`).join("")}</div><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn ghost">Batal</button><button class="btn" onclick="toast('Perubahan disimpan')">Simpan perubahan</button></div></div>`}
function detail(a,t,sub,h,rows,note,hist){
  const H=()=>hist.map(([w,x,y])=>`<div style="padding:8px 0;border-bottom:1px solid var(--line)"><small class="muted">${w}</small><br>${x}<br><small class="muted">${y}</small></div>`).join("");
  document.querySelector(".main").innerHTML=`<div><h1>${t}</h1><p class="muted">${sub}</p></div>
  <div class="card row2"><div style="display:flex;gap:14px;align-items:center"><span style="font-size:44px">${h.e}</span><div><h2>${h.n}</h2><span class="muted">${h.id} · ${h.p}</span></div></div><span id="st" class="badge wait">In Progress</span></div>
  <section class="grid g2"><div class="card"><h2>Detail booking</h2>${kv(rows)}</div><div class="card"><h2>Riwayat status</h2><div id="hs">${H()}</div></div></section>
  <div class="card"><h2>Catatan</h2><p style="margin:8px 0">${note}</p><label class="muted">Catatan admin</label><textarea class="fld" rows="2" placeholder="Tambahkan catatan (opsional)..."></textarea>
  <div class="row2" style="border:0"><span>Status layanan <select id="ss" class="fld" style="width:auto;display:inline-block;margin:0 0 0 8px"><option>In Progress</option><option>Done</option><option>Cancelled</option></select></span>
  <span style="display:flex;gap:8px"><button class="btn ghost" onclick="print()">Cetak bukti booking</button><button class="btn" id="sv">Simpan perubahan</button></span></div></div>`;
  sv.onclick=()=>{const s=ss.value,now=new Date().toLocaleString("id-ID",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"});hist.unshift([now,"Status diubah menjadi "+s,"oleh Admin SuperBee"]);hs.innerHTML=H();st.textContent=s;st.className="badge "+(s==="Done"?"ok":s==="Cancelled"?"bad":"wait");toast("Perubahan disimpan")};
  shell(a,t);
}
function crud(a,title,sub,key,idp){
  const cats=key==="products"?["Makanan kucing","Perawatan","Mainan"]:["Makanan utama","Camilan","Minuman"],nl=key==="products"?"produk":"menu";let q="",e=null,busy=false;
  const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const rows=()=>{const body=document.getElementById("tb");if(!body)return;body.innerHTML=DB.d[key].filter(x=>(x.n+x.id).toLowerCase().includes(q)).map(x=>`<tr><td>${esc(x.id)}</td><td><img src="${esc(x.img||ART.item(x))}" style="width:32px;height:32px;object-fit:cover;border-radius:6px;vertical-align:middle;margin-right:6px">${esc(x.n)}</td><td>${esc(x.c)}</td><td>${rp(x.p)}</td><td style="color:${x.s<10?"var(--bad)":"inherit"}">${x.s}</td><td><span class="badge ${x.a?"ok":"bad"}" style="cursor:pointer" onclick="CR.tog('${x.id}')">${x.a?"Aktif":"Nonaktif"}</span></td><td><a href="#" onclick="CR.edit('${x.id}');return false">Edit</a> · <a href="#" onclick="CR.del('${x.id}');return false">Hapus</a></td></tr>`).join("")||`<tr><td colspan=7 class="muted">Belum ada data.</td></tr>`};
  window.CR={img:async f=>{if(!f)return;try{toast("Mengunggah foto...");const url=await DB.uploadCatalogImage(f,key);const val=id=>document.getElementById(id)?.value||"";e={...e,n:val("fn"),p:val("fp"),s:val("fs"),c:val("fc"),d:val("fd"),img:url};draw();toast("Foto berhasil diunggah")}catch(err){console.error(err);toast("Gagal upload foto: "+(err.message||err))}},find:s=>{q=s.toLowerCase();rows()},edit:i=>{e=i?{...DB.d[key].find(x=>x.id===i)}:{id:"",n:"",c:cats[0],p:"",s:"",d:"",a:1,img:""};draw();scrollTo(0,0)},cancel:()=>{e=null;draw()},
   save:async()=>{if(busy)return;const v=i=>document.getElementById(i).value;if(!v("fn").trim()||!(+v("fp")>0)||v("fs")===""||Number(v("fs"))<0)return toast("Nama, harga, dan stok wajib diisi dengan benar");
    const o={...e,n:v("fn").trim(),p:+v("fp"),s:+v("fs"),c:v("fc"),d:v("fd"),a:e.a!==0};busy=true;try{await DB.saveCatalogItem(key,o);e=null;draw();toast("Katalog tersimpan di database online")}catch(err){console.error(err);toast("Gagal menyimpan: "+(err.message||err))}finally{busy=false}},
   del:async i=>{if(confirm("Hapus item ini dari katalog online?")){try{await DB.deleteCatalogItem(key,i);draw();toast("Item dihapus dari database")}catch(err){console.error(err);toast("Gagal menghapus: "+(err.message||err))}}},
   tog:async i=>{try{await DB.toggleCatalogItem(key,i);draw();toast("Status katalog diperbarui")}catch(err){console.error(err);toast("Gagal mengubah status: "+(err.message||err))}}};
  function draw(){const L=DB.d[key];
   document.querySelector(".main").innerHTML=`<div class="row2" style="border:0"><div><h1>${title}</h1><p class="muted">${sub}</p><small class="muted">Perubahan katalog disimpan ke Supabase dan dibagikan ke semua perangkat.</small></div><button class="btn" onclick="CR.edit()">+ Tambah ${nl}</button></div>
   <section class="grid g3"><div class="card stat"><span class="muted">Total ${nl}</span><b>${L.length}</b></div><div class="card stat"><span class="muted">Stok tersedia</span><b>${L.reduce((s,x)=>s+x.s,0)}</b></div><div class="card stat"><span class="muted">Stok perlu perhatian</span><b>${L.filter(x=>x.s<10).length}</b><span class="muted">di bawah 10 unit</span></div></section>
   ${e?`<div class="card"><h2>${e.id?"Edit":"Tambah"} ${nl}</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:0 16px;margin-top:10px"><div><label class="muted">Nama *</label><input class="fld" id="fn" value="${esc(e.n)}"></div><div><label class="muted">Harga (Rp) *</label><input class="fld" id="fp" type="number" min="1" value="${e.p}"></div><div><label class="muted">Jumlah stok *</label><input class="fld" id="fs" type="number" min="0" value="${e.s}"></div><div><label class="muted">Kategori</label><select class="fld" id="fc">${cats.map(c=>`<option ${c===e.c?"selected":""}>${c}</option>`).join("")}</select></div><div style="grid-column:1/3"><label class="muted">Deskripsi</label><input class="fld" id="fd" value="${esc(e.d)}"></div><div style="grid-column:1/3"><label class="muted">Foto</label><input type="file" accept="image/*" class="fld" onchange="CR.img(this.files[0])">${e.img?`<img src="${esc(e.img)}" style="height:90px;max-width:160px;object-fit:cover;border-radius:8px;margin-top:8px">`:""}</div></div><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn ghost" onclick="CR.cancel()">Batal</button><button class="btn" onclick="CR.save()">Simpan</button></div></div>`:""}
   <div class="card"><input class="fld" placeholder="Cari nama atau ID..." value="${esc(q)}" oninput="CR.find(this.value)"><div style="overflow-x:auto"><table><thead><tr><th>ID</th><th>Nama</th><th>Kategori</th><th>Harga</th><th>Stok</th><th>Status</th><th>Aksi</th></tr></thead><tbody id="tb"></tbody></table></div></div>`;rows()}
  draw();shell(a,title);
}
function bookings(a,title,sub,kind){
  const hot=kind==="Pet Hotel",ST=["Menunggu konfirmasi","In Progress","Done","Cancelled"],all=()=>DB.d.bookings.filter(b=>b.k===kind);let q="",f="Semua";
  window.BK={find:s=>{q=s.toLowerCase();rows()},flt:s=>{f=s;draw()},set:(i,s)=>{const b=DB.d.bookings.find(x=>x.id===i);b.s=s;
   if(hot&&s==="In Progress"&&!b.cage)for(let n=1;n<=14;n++){const c=String(n).padStart(2,"0");if(all().filter(x=>x.s==="In Progress"&&x.cage===c).length<3){b.cage=c;break}}
   DB.save();draw();toast("Status diperbarui")}};
  function rows(){tb.innerHTML=all().filter(b=>(f==="Semua"||b.s===f)&&(b.id+b.who+b.pet).toLowerCase().includes(q)).map(b=>`<tr><td>${b.id}</td><td>${b.who}</td><td>${b.pet}</td>${hot?`<td>${b.cage||"–"}</td><td>${b.in}</td><td>${b.out}</td>`:`<td>${b.svc}</td><td>${b.date} ${b.time}</td>`}<td><select class="fld" style="margin:0" onchange="BK.set('${b.id}',this.value)">${ST.map(s=>`<option ${s===b.s?"selected":""}>${s}</option>`).join("")}</select></td><td><a href='detail.html?id=${b.id}'>Detail →</a></td></tr>`).join("")||`<tr><td colspan=8 class="muted">Belum ada booking.</td></tr>`}
  function draw(){const n=s=>all().filter(b=>b.s===s).length,act=all().filter(b=>b.s==="In Progress"&&b.cage),occ=new Set(act.map(b=>b.cage)).size;
   const st=hot?[["Kandang terisi",occ+" dari 14",Math.round(occ/14*100)+"% okupansi"],["Menunggu konfirmasi",n(ST[0]),"Perlu ditindaklanjuti"],["Total booking",all().length,"Semua status"]]:[["Menunggu konfirmasi",n(ST[0]),"Perlu ditindaklanjuti"],["Sedang berlangsung",n(ST[1]),"Layanan aktif"],["Selesai",n(ST[2]),"Kucing siap kembali ceria"]];
   const cg=hot?`<div class="card"><h2>Ketersediaan kandang</h2><p class="muted">Maks. 3 kucing / kandang</p><div class="grid" style="grid-template-columns:repeat(7,1fr);margin-top:12px">${Array.from({length:14},(_,i)=>{const c=String(i+1).padStart(2,"0"),k=act.filter(b=>b.cage===c).length;return `<div style="padding:12px 4px;text-align:center;border-radius:10px;font-size:12px;background:${k?"var(--orange-2)":"#d8f0e0"}"><b>${c}</b><br>${k?k+"/3":"Tersedia"}</div>`}).join("")}</div></div>`:"";
   document.querySelector(".main").innerHTML=`<div><h1>${title}</h1><p class="muted">${sub}</p></div><section class="grid g3">${st.map(([l,v,s])=>`<div class="card stat"><span class="muted">${l}</span><b>${v}</b><span class="muted">${s}</span></div>`).join("")}</section>${cg}
   <div class="card"><div style="display:flex;gap:6px;margin-bottom:8px;flex-wrap:wrap">${["Semua",...ST].map(s=>`<button class="btn ${s===f?"":"ghost"}" onclick="BK.flt('${s}')">${s}</button>`).join("")}</div><input class="fld" placeholder="Cari ID, pelanggan, atau kucing..." oninput="BK.find(this.value)"><table><thead><tr><th>ID</th><th>Pelanggan</th><th>Kucing</th>${hot?"<th>Kandang</th><th>Check in</th><th>Check out</th>":"<th>Layanan</th><th>Jadwal</th>"}<th>Status</th><th></th></tr></thead><tbody id="tb"></tbody></table></div>`;rows()}
  draw();shell(a,title);
}
function ordersPage(){
  let tab="Semua",q="",sel=null;
  const esc=v=>String(v??"").replace(/[&<>\"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const listFor=o=>o.k==="Produk"?DB.d.products:DB.d.menu;
  const itemFor=(o,id)=>listFor(o).find(x=>x.id===id)||{id,n:id,p:0,d:"",c:"",img:""};
  const status=s=>s||"Belum dibayar";
  window.OP={
    tab:t=>{tab=t;draw()},find:v=>{q=v.toLowerCase();rows()},sel:i=>{sel=i;draw()},
    proc:(i,v)=>{const o=DB.d.orders.find(x=>x.id===i);if(o){o.proc=v;DB.save();draw();toast("Status proses diperbarui")}},
    pay:(i,v)=>{const o=DB.d.orders.find(x=>x.id===i);if(!o)return;if(v==="Ditolak"){const L=listFor(o);(o.items||[]).forEach(([id,qt])=>{const x=L.find(y=>y.id===id);if(x)x.s+=qt})}o.pay=v;DB.save();draw();toast("Pembayaran: "+v)}
  };
  function rows(){const body=document.getElementById("tb");if(!body)return;
    body.innerHTML=DB.d.orders.filter(o=>(tab==="Semua"||o.k===tab)&&((o.id+" "+o.who+" "+(o.customerName||"")).toLowerCase().includes(q)))
      .map(o=>`<tr class="order-row ${o.id===(sel||DB.d.orders[0]?.id)?"selected":""}" onclick="OP.sel('${esc(o.id)}')"><td><b>${esc(o.id)}</b><br><small class="muted">${esc(o.k)} · ${esc(o.proc||"In Process")}</small></td><td>${esc(o.customerName||o.who||"-")}</td><td>${rp(o.total||0)}</td><td>${badge(status(o.pay))}</td><td><button class="btn ghost" type="button" onclick="event.stopPropagation();OP.sel('${esc(o.id)}')">Detail</button></td></tr>`).join("")||`<tr><td colspan="5" class="muted">Tidak ada pesanan.</td></tr>`;
  }
  function detailCard(o){
    const items=(o.items||[]).map(([id,qty])=>{const x=itemFor(o,id),unit=Number(x.p)||0,sub=unit*(Number(qty)||0),img=x.img||ART.item(x);
      return `<div class="order-item"><img src="${img}" alt="${esc(x.n)}" onerror="this.onerror=null;this.src='${ART.item(x)}'"><div class="order-item-info"><b>${esc(x.n)}</b><small class="muted">${esc(x.d||x.c||"Menu")}</small><small class="muted">${rp(unit)} × ${qty}</small></div><b class="order-item-sub">${rp(sub)}</b></div>`}).join("");
    const qty=(o.items||[]).reduce((n,x)=>n+(Number(x[1])||0),0),customer=o.customerName||o.who||"-";
    return `<div class="order-detail-head"><div><div class="muted order-eyebrow">DETAIL PESANAN</div><h2>${esc(o.id)}</h2><small class="muted">${esc(o.at||o.createdAt||"Tanggal tidak tercatat")} · ${esc(o.k)}</small></div>${badge(o.proc||"In Process")}</div>
      <div class="order-customer"><div><small class="muted">${o.k==="F&B"?"PELANGGAN / NOMOR MEJA":"PELANGGAN"}</small><b>${esc(customer)}</b>${o.k==="F&B"&&o.who?`<small class="muted">${esc(o.who)}</small>`:""}</div><div><small class="muted">METODE PEMBAYARAN</small><b>${esc(o.m||"Belum ditentukan")}</b></div></div>
      <h3 class="order-section-title">Rincian item <span class="muted">(${qty} item)</span></h3><div class="order-items">${items||`<p class="muted">Detail item tidak tersedia.</p>`}</div>
      ${o.note?`<div class="order-note"><b>Catatan pelanggan</b><p>${esc(o.note)}</p></div>`:""}
      <div class="order-total"><span>Jumlah item</span><b>${qty}</b></div><div class="order-total"><span>Total pembayaran</span><b class="order-grand-total">${rp(o.total||0)}</b></div>
      <div class="order-payment-line"><span>Pembayaran</span>${badge(status(o.pay))}</div>
      <label class="muted" for="order-proc">Status proses</label><select id="order-proc" class="fld" onchange="OP.proc('${esc(o.id)}',this.value)">${["In Process","Completed"].map(v=>`<option ${v===(o.proc||"In Process")?"selected":""}>${v}</option>`).join("")}</select>
      ${o.pay==="Terverifikasi"||o.pay==="Ditolak"?"":`<div class="order-actions"><button class="btn ghost" onclick="OP.pay('${esc(o.id)}','Ditolak')">Tolak pembayaran</button><button class="btn" onclick="OP.pay('${esc(o.id)}','Terverifikasi')">✓ Verifikasi pembayaran</button></div><small class="muted">Periksa nominal dan bukti pembayaran sebelum verifikasi.</small>`}`;
  }
  function draw(){const L=DB.d.orders,o=L.find(x=>x.id===sel)||L[0],count=s=>L.filter(x=>x.pay===s).length;
    document.querySelector(".main").innerHTML=`<div class="row2" style="border:0"><div><div class="muted order-eyebrow">TRANSAKSI / PESANAN</div><h1>Pesanan & pembayaran</h1><p class="muted">Kelola pesanan cafe dan produk, lalu verifikasi pembayaran secara manual.</p></div><a class="btn" href="tambah-pesanan.html">+ Buat pesanan</a></div>
      <section class="grid g3"><div class="card stat"><span class="muted">Total pesanan</span><b>${L.length}</b><span class="muted">F&B dan produk hewan</span></div><div class="card stat"><span class="muted">Terverifikasi</span><b>${count("Terverifikasi")}</b><span class="muted">Pembayaran telah diperiksa</span></div><div class="card stat"><span class="muted">Menunggu verifikasi</span><b>${count("Menunggu")}</b><span class="muted">Belum dibayar: ${count("Belum dibayar")}</span></div></section>
      <section class="grid g2 order-layout"><div class="card order-list-card"><div class="order-panel-title"><h2>Daftar pesanan</h2></div><div class="order-filter-row"><input class="fld" placeholder="Cari ID, pelanggan, atau nomor meja..." oninput="OP.find(this.value)"><div class="order-tabs">${["Semua","F&B","Produk"].map(t=>`<button class="btn ${t===tab?"":"ghost"}" onclick="OP.tab('${t}')">${t}</button>`).join("")}</div></div><div class="table-scroll"><table class="order-table"><thead><tr><th>ID pesanan</th><th>Pelanggan / meja</th><th>Total</th><th>Pembayaran</th><th>Aksi</th></tr></thead><tbody id="tb"></tbody></table></div></div>
      <div class="card order-detail-card"><h2 class="order-panel-title">Detail pesanan</h2>${o?detailCard(o):`<p class="muted">Belum ada pesanan.</p>`}</div></section>
      <small class="muted">Pembayaran diverifikasi manual oleh admin sesuai bukti transaksi.</small>`;rows();
  }
  draw();shell("pesanan","Pesanan & pembayaran");
}
const sum$=l=>l.reduce((s,o)=>s+o.total,0);
function bars(days){const mx=Math.max(1,...days.map(x=>x.a+x.b));return `<div class="bars">${days.map(x=>`<div class="bar" title="${x.d}: F&B ${rp(x.a)}, Produk ${rp(x.b)}"><i class="pr" style="height:${x.b/mx*85}%"></i><i class="fb" style="height:${x.a/mx*85}%"></i>${x.d}</div>`).join("")}</div><p class="muted legend"><span class="fb"></span>F&B<span class="pr"></span>Produk</p>`}
const dayList=(f,t)=>{const r=[];for(let d=new Date(f+"T12:00:00");DB.iso(d)<=t&&r.length<62;d.setDate(d.getDate()+1))r.push(DB.iso(d));return r};
const lbl=d=>d.slice(8)+"/"+d.slice(5,7);
function dashboardPage(){
  const T=DB.today(),Y=DB.ago(1),O=DB.d.orders,V=O.filter(o=>o.pay==="Terverifikasi"),B=DB.d.bookings;
  const st=sum$(V.filter(o=>o.at===T)),sy=sum$(V.filter(o=>o.at===Y)),dl=sy?Math.round((st-sy)/sy*1000)/10:null,td=O.filter(o=>o.at===T);
  const occ=new Set(B.filter(b=>b.k==="Pet Hotel"&&b.s==="In Progress"&&b.cage).map(b=>b.cage)).size;
  const gr=B.filter(b=>b.k==="Grooming"&&b.date===T&&b.s!=="Cancelled").sort((x,y)=>x.time.localeCompare(y.time)),gd=gr.filter(b=>b.s==="Done").length,gp=gr.length?Math.round(gd/gr.length*100):0;
  const out=B.filter(b=>b.k==="Pet Hotel"&&b.s==="In Progress"&&b.out===T),low=[...DB.d.products,...DB.d.menu].filter(x=>x.a&&x.s<10);
  const days=dayList(DB.ago(6),T).map(d=>({d:lbl(d),a:sum$(V.filter(o=>o.at===d&&o.k==="F&B")),b:sum$(V.filter(o=>o.at===d&&o.k==="Produk"))}));
  const todo=[[O.filter(o=>o.pay==="Menunggu").length,"Pembayaran menunggu","Periksa bukti pembayaran","pesanan.html"],[B.filter(b=>b.s==="Menunggu konfirmasi").length,"Booking menunggu konfirmasi","Konfirmasi jadwal pelanggan","pet-hotel.html"],[out.length,"Check-out hari ini","Siapkan penjemputan kucing","pet-hotel.html"],[low.length,"Stok menipis",low.slice(0,2).map(x=>x.n).join(", "),"katalog-produk.html"]].filter(x=>x[0]>0).map(([n,t,s,h])=>`<a class="todo" href="${h}" style="color:#fff"><b>${String(n).padStart(2,"0")}</b><div>${t}<br><small>${s}</small></div></a>`).join("")||"<p style='color:var(--orange-2);margin-top:10px'>Semua aman hari ini 🎉</p>";
  const sch=[...gr.map(b=>`<div class="sch"><time>${b.time}</time><div><b>${b.svc}</b><br><small class="muted">${b.who} · ${b.pet}</small></div></div>`),...out.map(b=>`<div class="sch"><time>—</time><div><b>Check out Pet Hotel</b><br><small class="muted">${b.who} · Kandang ${b.cage}</small></div></div>`)].join("")||"<p class='muted'>Belum ada jadwal hari ini.</p>";
  document.querySelector(".main").innerHTML=`<div><h1>Selamat datang, Admin!</h1><p class="muted">Semua aktivitas SuperBee, dalam satu tempat.</p></div>
  <section class="grid g4"><div class="card stat"><span class="muted">Penjualan hari ini</span><b>${rp(st)}</b>${dl===null?"":`<span class="badge ${dl>=0?"ok":"bad"}">${dl>=0?"↑":"↓"} ${Math.abs(dl)}%</span> `}<span class="muted">terverifikasi</span></div>
  <div class="card stat"><span class="muted">Pesanan masuk</span><b>${td.length}</b><span class="muted">${td.filter(o=>o.k==="F&B").length} F&B · ${td.filter(o=>o.k==="Produk").length} produk</span></div>
  <div class="card stat"><span class="muted">Pet hotel terisi</span><b>${occ} / 14</b><span class="muted">${14-occ} kandang tersedia</span></div>
  <div class="card stat"><span class="muted">Grooming hari ini</span><b>${gr.length}</b><span class="muted">${gd} selesai · ${gp}%</span></div></section>
  <section class="grid g2"><div class="card"><h2>Tren penjualan</h2><div class="muted">7 hari terakhir (pembayaran terverifikasi)</div>${bars(days)}</div><div class="card dark"><h2>Perlu ditindaklanjuti</h2>${todo}</div></section>
  <section class="grid g2"><div class="card"><div class="row2" style="border:0"><h2>Pesanan terbaru</h2><a href="pesanan.html"><b>Lihat semua →</b></a></div><table><thead><tr><th>ID</th><th>Sumber</th><th>Total</th><th>Pembayaran</th></tr></thead><tbody>${O.slice(0,4).map(o=>`<tr><td>${o.id}</td><td>${o.k==="F&B"?o.who:"Produk hewan"}</td><td>${rp(o.total)}</td><td>${badge(o.pay)}</td></tr>`).join("")}</tbody></table></div><div class="card"><h2>Jadwal hari ini</h2>${sch}</div></section>`;
  shell("dashboard","Dashboard");
}
function laporanPage(){
  let from=DB.ago(6),to=DB.today(),tp="Semua";
  const list=()=>DB.d.orders.filter(o=>o.pay==="Terverifikasi"&&o.at>=from&&o.at<=to&&(tp==="Semua"||o.k===tp));
  window.LP={set:()=>{from=fr.value||from;to=tq.value||to;tp=ty.value;draw()},
   csv:()=>{const c="ID,Jenis,Pelanggan,Tanggal,Total\n"+list().map(o=>[o.id,o.k,o.who,o.at,o.total].join(",")).join("\n"),a=document.createElement("a");a.href=URL.createObjectURL(new Blob([c],{type:"text/csv"}));a.download="laporan-superbee.csv";a.click()}};
  function draw(){const L=list(),tot=sum$(L),avg=L.length?Math.round(tot/L.length):0,days=dayList(from,to).map(d=>({d:lbl(d),a:sum$(L.filter(o=>o.at===d&&o.k==="F&B")),b:sum$(L.filter(o=>o.at===d&&o.k==="Produk"))}));
   const T=["F&B","Produk"].map(k=>{const x=L.filter(o=>o.k===k);return[k,x.length,sum$(x),tot?Math.round(sum$(x)/tot*100):0]});
   document.querySelector(".main").innerHTML=`<div><h1>Laporan penjualan</h1><p class="muted">Dari setiap transaksi, jadi gambaran bisnis yang lebih jelas.</p></div>
   <div class="card" style="display:flex;gap:12px;align-items:end;flex-wrap:wrap"><div><label class="muted">Dari</label><input class="fld" type="date" id="fr" value="${from}" onchange="LP.set()" style="margin-bottom:0"></div><div><label class="muted">Sampai</label><input class="fld" type="date" id="tq" value="${to}" onchange="LP.set()" style="margin-bottom:0"></div><div><label class="muted">Jenis transaksi</label><select class="fld" id="ty" onchange="LP.set()" style="margin-bottom:0">${["Semua","F&B","Produk"].map(x=>`<option ${x===tp?"selected":""}>${x}</option>`).join("")}</select></div><button class="btn" style="margin-left:auto" onclick="LP.csv()">↓ Ekspor laporan (CSV)</button></div>
   <section class="grid g3"><div class="card stat"><span class="muted">Total penjualan</span><b>${rp(tot)}</b><span class="muted">Dari pembayaran terverifikasi</span></div><div class="card stat"><span class="muted">Jumlah pesanan</span><b>${L.length}</b><span class="muted">${T[0][1]} F&B · ${T[1][1]} produk</span></div><div class="card stat"><span class="muted">Rata-rata transaksi</span><b>${rp(avg)}</b><span class="muted">Per pesanan terverifikasi</span></div></section>
   <section class="grid g2"><div class="card"><h2>Penjualan per hari</h2>${bars(days)}</div><div class="card"><h2>Kontribusi penjualan</h2>${T.map(([k,n,s,p])=>`<div style="margin:12px 0"><div class="row2" style="border:0;padding:0"><span>${k}</span><b>${p}%</b></div><div style="background:var(--line);border-radius:6px;height:10px"><div class="${k==="F&B"?"fb":"pr"}" style="width:${p}%;height:10px;border-radius:6px"></div></div></div>`).join("")}</div></section>
   <div class="card"><h2>Rekap penjualan</h2><table><thead><tr><th>Jenis transaksi</th><th>Jumlah pesanan</th><th>Total penjualan</th><th>Kontribusi</th></tr></thead><tbody>${T.map(([k,n,s,p])=>`<tr><td>${k}</td><td>${n}</td><td>${rp(s)}</td><td>${p}%</td></tr>`).join("")}<tr><td><b>Total</b></td><td><b>${L.length}</b></td><td><b>${rp(tot)}</b></td><td><b>${L.length?"100%":"0%"}</b></td></tr></tbody></table></div>
   <div class="card"><h2>Daftar transaksi</h2><table><thead><tr><th>ID</th><th>Jenis</th><th>Pelanggan / meja</th><th>Tanggal</th><th>Total</th></tr></thead><tbody>${L.slice(0,40).map(o=>`<tr><td>${o.id}</td><td>${o.k}</td><td>${o.who}</td><td>${o.at}</td><td>${rp(o.total)}</td></tr>`).join("")||"<tr><td colspan=5 class='muted'>Tidak ada transaksi pada periode ini.</td></tr>"}</tbody></table></div>`}
  draw();shell("laporan","Laporan penjualan");
}
function bookingDetail(){
  const id=new URLSearchParams(location.search).get("id"),b=DB.d.bookings.find(x=>x.id===id),M=document.querySelector(".main"),GP={"Grooming Regular":80000,"Grooming Khusus Kutu":120000,"Grooming Khusus Jamur":120000};
  if(!b){M.innerHTML=`<div class="card">Booking tidak ditemukan. <a href="pet-hotel.html"><b>Kembali</b></a></div>`;return shell("pet-hotel","Detail Booking")}
  const hot=b.k==="Pet Hotel",back=hot?"pet-hotel":"grooming";b.h=b.h||[[b.at||"-","Booking dibuat","oleh "+b.who]];
  const H=()=>b.h.map(([w,x,y])=>`<div style="padding:8px 0;border-bottom:1px solid var(--line)"><small class="muted">${w}</small><br>${x}<br><small class="muted">${y}</small></div>`).join(""),sel=(i,o,v)=>`<select id="${i}" class="fld" style="margin:0;width:auto">${o.map(x=>`<option ${x===v?"selected":""}>${x}</option>`).join("")}</select>`;
  const cages=["–",...Array.from({length:14},(_,i)=>String(i+1).padStart(2,"0"))],ST=["Menunggu konfirmasi","In Progress","Done","Cancelled"];
  const rows=hot?[["ID booking",b.id],["Tanggal check in",b.in],["Tanggal check out",b.out],["Durasi",Math.max(1,Math.round((new Date(b.out)-new Date(b.in))/864e5))+" hari"],["Jumlah kucing",(b.jml||1)+" kucing"],["Kandang",sel("cg",cages,b.cage||"–")]]:[["ID booking",b.id],["Layanan",b.svc],["Jadwal",b.date+" · "+b.time],["Harga paket",rp(GP[b.svc]||0)]];
  M.innerHTML=`<p><a href="${back}.html"><b>‹ Kembali</b></a></p><div><h1>Detail Booking</h1><p class="muted">Informasi lengkap mengenai booking ${hot?"pet hotel":"grooming"} ini</p></div>
  <div class="card row2"><div style="display:flex;gap:14px;align-items:center"><img src="${b.photo||ART.catN(b.pet)}" style="width:56px;height:56px;border-radius:50%;object-fit:cover"><div><h2>${b.who}</h2><span class="muted">${b.id} · ${b.pet}</span></div></div><span id="st">${badge(b.s)}</span></div>
  <section class="grid g2"><div class="card"><h2>Detail booking</h2>${kv(rows)}<div class="row2"><span class="muted">Catatan pelanggan</span><b>${b.note||"–"}</b></div></div><div class="card"><h2>Riwayat status</h2><div id="hs">${H()}</div></div></section>
  <div class="card"><label class="muted">Catatan admin</label><textarea id="ad" class="fld" rows="2" placeholder="Tambahkan catatan (opsional)...">${b.adm||""}</textarea>
  <div class="row2" style="border:0"><span>Status layanan ${sel("ss",ST,b.s)}</span><span style="display:flex;gap:8px"><button class="btn ghost" onclick="print()">Cetak bukti booking</button><button class="btn" id="sv">Simpan perubahan</button></span></div></div>`;
  sv.onclick=()=>{const s=ss.value,c=hot?(cg.value==="–"?"":cg.value):b.cage;
   if(hot&&s==="In Progress"&&c&&DB.d.bookings.filter(x=>x.k===b.k&&x.id!==b.id&&x.s==="In Progress"&&x.cage===c).length>=3)return toast("Kandang "+c+" sudah penuh (maks. 3 kucing)");
   if(s!==b.s)b.h.unshift([DB.now(),"Status diubah menjadi "+s,"oleh Admin SuperBee"]);b.s=s;if(hot)b.cage=c;b.adm=ad.value;DB.save();hs.innerHTML=H();st.innerHTML=badge(s);toast("Perubahan disimpan")};
  shell(back,"Detail Booking");
}
