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
const save=()=>{try{localStorage.setItem(K,JSON.stringify(d))}catch(e){}},id=p=>p+String(Math.floor(1e6+Math.random()*9e6));
return{get d(){return d},save,id,iso,ago,today,now,
book(b){b.at=today();b.h=[[now(),"Booking dibuat","oleh "+b.who]];d.bookings.unshift(b);save()},
cancel(i){const b=d.bookings.find(x=>x.id===i);if(b){b.s="Cancelled";(b.h=b.h||[]).unshift([now(),"Status diubah menjadi Cancelled","oleh "+b.who]);save()}},
paid(i){const o=d.orders.find(x=>x.id===i);if(o&&o.pay==="Belum dibayar"){o.pay="Menunggu";save()}},
order(k,who,cart,total,o={}){const L=k==="Produk"?d.products:d.menu,items=Object.entries(cart);items.forEach(([i,q])=>{const x=L.find(y=>y.id===i);if(x)x.s=Math.max(0,x.s-q)});
 const r={id:id(k==="Produk"?"FPO":"FFO"),k,who,items,total,at:today(),createdAt:now(),note:o.note||"",customerName:o.customerName||"",customerEmail:o.customerEmail||"",proc:"In Process",pay:o.pay||"Belum dibayar",m:o.m||"QRIS"};d.orders.unshift(r);save();return r}}})();
