const DB=(()=>{const K="superbee-db-v2",iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10),
ago=n=>{const x=new Date();x.setDate(x.getDate()-n);return iso(x)},today=()=>iso(new Date()),dt=n=>ago(-n),
now=()=>new Date().toLocaleString("id-ID",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}),
pr=(id,n,c,p,s,d)=>({id,n,c,p,s,d,a:1}),
hb=(id,who,pet,i,o,cage,s)=>({id,k:"Pet Hotel",who,pet,in:i,out:o,cage,s,at:i}),
gb=(id,who,pet,svc,date,time,s)=>({id,k:"Grooming",who,pet,svc,date,time,s,at:date}),
price={M0132:63000,M0294:18000,M0283:23000,P0124:175000,P0321:45000,P0333:20000},
od=(id,k,who,items,at,pay,proc,m)=>({id,k,who,items,total:items.reduce((s,[i,q])=>s+price[i]*q,0),at,pay,proc,m});
const orders=[od("FPO0103891","Produk","Putri Alika",[["P0124",1],["P0321",1]],dt(0),"Belum dibayar","In Process","Transfer"),od("FFO0274829","F&B","Meja 8",[["M0132",1],["M0294",2]],dt(0),"Menunggu","In Process","QRIS"),od("FPO0298999","Produk","Marisya Felisha",[["P0333",2]],dt(0),"Menunggu","In Process","Transfer"),od("FPO0298238","Produk","Marisya Felisha",[["P0124",1]],dt(0),"Terverifikasi","Completed","Transfer"),od("FFO0398941","F&B","Meja 3",[["M0132",2]],dt(0),"Terverifikasi","Completed","Tunai")];
for(let n=1;n<=7;n++){orders.push(od("FFO"+(1000000+n),"F&B","Meja "+(n%8+1),[["M0132",1+n%3],["M0283",1+n%2]],dt(-n),"Terverifikasi","Completed","QRIS"),od("FPO"+(1100000+n),"Produk","Pelanggan "+n,[[["P0124","P0321","P0333"][n%3],1+n%2]],dt(-n),"Terverifikasi","Completed","Transfer"))}
const seed={
products:[pr("P0124","Royal Canin Kitten Food","Makanan kucing",175000,9,"Makanan khusus anak kucing"),pr("P0321","Shampoo Anti Kutu","Perawatan",45000,12,"Shampoo perawatan bulu"),pr("P0333","Mainan Bola","Mainan",20000,20,"Bola untuk bermain")],
menu:[pr("M0132","Chicken Cordon Bleu","Makanan utama",63000,15,"Ayam keju dan kentang goreng"),pr("M0294","Roti Canai Coklat Keju","Camilan",18000,12,"Roti canai dengan cokelat dan keju"),pr("M0283","French Fries","Camilan",23000,10,"Kentang goreng")],
orders,
users:[{id:"U1",n:"Putri Alika",e:"putri@example.com",t:"081234567890",pw:"123456"}],
bookings:[hb("BP0501","Putri Alika","Mochi",dt(3),dt(4),"","Menunggu konfirmasi"),gb("BG0502","Putri Alika","Mochi","Grooming Regular",dt(3),"10:00","Menunggu konfirmasi"),
hb("BP0283","Bayu Artanto","Luna",dt(-1),dt(0),"02","In Progress"),hb("BP0192","Putri Alika","Mochi",dt(-3),dt(-2),"01","Done"),hb("BP0462","Putri Alika","Coco",dt(-3),dt(-2),"01","Done"),hb("BP0463","Marisya Felisha","Cleo",dt(0),dt(2),"03","In Progress"),hb("BP0464","Bayu Artanto","Oreo",dt(0),dt(3),"04","In Progress"),
gb("BG0226","Marisya Felisha","Milo","Grooming Khusus Jamur",dt(0),"13:00","In Progress"),gb("BG0632","Putri Alika","Mochi","Grooming Regular",dt(0),"10:00","Done"),gb("BG0483","Bayu Artanto","Luna","Grooming Regular",dt(-4),"10:00","Done"),gb("BG0633","Putri Alika","Mochi","Grooming Regular",dt(0),"11:00","Done"),gb("BG0634","Bayu Artanto","Luna","Grooming Khusus Kutu",dt(0),"14:00","In Progress")]};
let d;try{d=JSON.parse(localStorage.getItem(K))}catch(e){}d=d||seed;d.users=d.users||seed.users;
const save=()=>{try{localStorage.setItem(K,JSON.stringify(d))}catch(e){}push()},id=p=>p+String(Math.floor(1e6+Math.random()*9e6));
const mapFromCloud=(row)=>({id:row.id,n:row.name,c:row.category,p:Number(row.price)||0,s:Number(row.stock)||0,d:row.description||"",img:row.image_url||"",a:row.is_available===false?0:1});
const mapToCloud=(item)=>({name:item.n,description:item.d||"",category:item.c,price:Number(item.p)||0,stock:Number(item.s)||0,image_url:item.img||null,is_available:!!item.a,...(item.id&&/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(item.id)?{id:item.id}:{})});
let isAdmin=false, cloudReady=false, catalogChannel=null;
async function refreshCatalog(){
  const sb=window.sbSupabase;if(!sb)return false;
  const [mr,pr]=await Promise.all([
    sb.from("menu_items").select("id,name,description,category,price,stock,image_url,is_available,created_at,updated_at").order("created_at",{ascending:true}),
    sb.from("products").select("id,name,description,category,price,stock,image_url,is_available,created_at,updated_at").order("created_at",{ascending:true})
  ]);
  if(mr.error)throw mr.error;if(pr.error)throw pr.error;
  syncLocal();d.menu=(mr.data||[]).map(mapFromCloud);d.products=(pr.data||[]).map(mapFromCloud);save();
  const sig=JSON.stringify([d.menu,d.products]);if(sig!==window.__sbSig){window.__sbSig=sig;window.dispatchEvent(new CustomEvent("superbee:catalog-updated"))}return true;
}
function warn(msg){const el=document.createElement("div");el.textContent="Katalog online gagal dimuat, data yang tampil mungkin data lama. Detail: "+msg;el.style.cssText="position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;padding:12px;border-radius:10px;background:#8b1e1e;color:#fff;font-size:13px";document.body.appendChild(el)}
function syncLocal(){try{const l=JSON.parse(localStorage.getItem(K));if(l){d.orders=l.orders||d.orders;d.bookings=l.bookings||d.bookings}}catch(e){}}
window.addEventListener("storage",e=>{if(e.key===K)syncLocal()});
let snap=null;const TY=["orders","bookings"];
async function send(type,r){
  if(!window.sbSupabase){r.pending=1;save();return}
  const {pending,...data}=r;
  const {error}=await window.sbSupabase.from("sb_tx").insert({id:r.id,type,data});
  if(!error||error.code==="23505"){delete r.pending;if(snap)snap[r.id]=JSON.stringify(r);save();return}
  if(error.code==="P0001"){d[type]=d[type].filter(x=>x.id!==r.id);save();alert("Pesanan GAGAL: "+error.message);return}
  r.pending=1;save();warn("Pesanan belum terkirim. "+error.message);
}
function push(){if(!snap)return;TY.forEach(t=>d[t].forEach(r=>{const j=JSON.stringify(r);if(snap[r.id]&&snap[r.id]!==j){snap[r.id]=j;window.sbSupabase.from("sb_tx").update({data:r}).eq("id",r.id).then(({error})=>{if(error)warn("Perubahan status gagal disimpan. "+error.message)})}}))}
async function pullTx(){
  const sb=window.sbSupabase;
  if(isAdmin){
    const {data,error}=await sb.from("sb_tx").select("type,data").order("created_at",{ascending:false});
    if(error)return warn(error.message);
    snap={};TY.forEach(t=>d[t]=data.filter(x=>x.type===t).map(x=>x.data));
    TY.forEach(t=>d[t].forEach(r=>snap[r.id]=JSON.stringify(r)));
    sb.channel("sb-tx").on("postgres_changes",{event:"INSERT",schema:"public",table:"sb_tx"},()=>{if(confirm("Ada pesanan baru. Muat ulang halaman?"))location.reload()}).subscribe();
  }else{
    for(const t of TY)for(const r of d[t].filter(x=>x.pending))await send(t,r);
    const all=[...d.orders,...d.bookings];
    const {data}=await sb.rpc("sb_status",{p_ids:all.map(x=>x.id)});
    (data||[]).forEach(u=>{const r=all.find(x=>x.id===u.id);["s","pay","proc"].forEach(k=>{if(u[k])r[k]=u[k]})});
  }
  save();
}
const act=(i,a)=>window.sbSupabase&&window.sbSupabase.rpc("sb_action",{p_id:i,p_action:a}).then(({error})=>{if(error)warn(error.message)});
const ready=(async()=>{
  const sb=window.sbSupabase;
  if(!sb){console.warn("[SuperBee] Supabase belum tersedia; katalog belum disinkronkan.");warn("Library Supabase gagal dimuat");return false;}
  try{
    const {data:{session}}=await sb.auth.getSession();
    if(session){const {data:profile}=await sb.from("profiles").select("role").eq("id",session.user.id).maybeSingle();isAdmin=profile?.role==="admin";}
    // Migrasi seed lokal hanya sekali, hanya jika Admin login dan tabel cloud masih kosong.
    if(isAdmin){
      for(const [key,table] of [["menu","menu_items"],["products","products"]]){
        const {count,error}=await sb.from(table).select("id",{count:"exact",head:true});
        if(!error&&count===0&&Array.isArray(d[key])&&d[key].length){
          const rows=d[key].map(x=>mapToCloud(x));
          const {error:insertError}=await sb.from(table).insert(rows);
          if(insertError)console.warn(`[SuperBee] Migrasi awal ${table} tidak berhasil:`,insertError.message);
        }
      }
    }
    await refreshCatalog();cloudReady=true;await pullTx();
    catalogChannel=sb.channel("superbee-catalog-live").on("postgres_changes",{event:"*",schema:"public",table:"menu_items"},()=>refreshCatalog().catch(console.error)).on("postgres_changes",{event:"*",schema:"public",table:"products"},()=>refreshCatalog().catch(console.error)).subscribe();
    window.addEventListener("focus",()=>refreshCatalog().catch(()=>{}));
  }catch(err){console.error("[SuperBee] Gagal memuat katalog Supabase:",err);warn(err.message||String(err));}
  return cloudReady;
})();
async function saveCatalogItem(key,item){
  if(!window.sbSupabase)throw new Error("Koneksi Supabase belum tersedia.");
  if(!isAdmin)throw new Error("Login Admin melalui Supabase diperlukan untuk mengubah katalog.");
  const table=key==="menu"?"menu_items":"products",row=mapToCloud(item);
  const {data,error}=await window.sbSupabase.from(table).upsert(row).select("id").single();
  if(error)throw error;
  await refreshCatalog();return data;
}
async function deleteCatalogItem(key,id){
  if(!isAdmin)throw new Error("Login Admin melalui Supabase diperlukan.");
  const table=key==="menu"?"menu_items":"products",{error}=await window.sbSupabase.from(table).delete().eq("id",id);
  if(error)throw error;await refreshCatalog();
}
async function toggleCatalogItem(key,id){
  if(!isAdmin)throw new Error("Login Admin melalui Supabase diperlukan.");
  const table=key==="menu"?"menu_items":"products",item=d[key].find(x=>x.id===id);if(!item)return;
  const {error}=await window.sbSupabase.from(table).update({is_available:!item.a,updated_at:new Date().toISOString()}).eq("id",id);
  if(error)throw error;await refreshCatalog();
}
async function uploadCatalogImage(file,key){
  if(!isAdmin)throw new Error("Login Admin melalui Supabase diperlukan untuk upload foto.");
  const ext=(file.name.split(".").pop()||"jpg").toLowerCase().replace(/[^a-z0-9]/g,"")||"jpg";
  const path=`${key}/${crypto.randomUUID()}.${ext}`;
  const {error}=await window.sbSupabase.storage.from("superbee-images").upload(path,file,{cacheControl:"3600",upsert:false,contentType:file.type||"image/jpeg"});
  if(error)throw error;
  const {data}=window.sbSupabase.storage.from("superbee-images").getPublicUrl(path);return data.publicUrl;
}
return{get d(){return d},get isAdmin(){return isAdmin},get cloudReady(){return cloudReady},ready,refreshCatalog,saveCatalogItem,deleteCatalogItem,toggleCatalogItem,uploadCatalogImage,save,id,iso,ago,today,now,
book(b){b.at=today();b.h=[[now(),"Booking dibuat","oleh "+b.who]];d.bookings.unshift(b);save();send("bookings",b)},
cancel(i){const b=d.bookings.find(x=>x.id===i);if(b){b.s="Cancelled";(b.h=b.h||[]).unshift([now(),"Status diubah menjadi Cancelled","oleh "+b.who]);save();act(i,"cancel")}},
paid(i){const o=d.orders.find(x=>x.id===i);if(o&&o.pay==="Belum dibayar"){o.pay="Menunggu";save();act(i,"paid")}},
order(k,who,cart,total,o={}){const L=k==="Produk"?d.products:d.menu,items=Object.entries(cart);items.forEach(([i,q])=>{const x=L.find(y=>y.id===i);if(x)x.s=Math.max(0,x.s-q)});
 const r={id:id(k==="Produk"?"FPO":"FFO"),k,who,items,total,at:today(),createdAt:now(),note:o.note||"",customerName:o.customerName||"",customerEmail:o.customerEmail||"",proc:"In Process",pay:o.pay||"Belum dibayar",m:o.m||"QRIS"};d.orders.unshift(r);save();send("orders",r);return r}}})();
