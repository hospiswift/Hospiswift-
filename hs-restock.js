/* Hosirx restock layer. Shared by the partner portal (website AND mobile app) and admin.html.
   Supabase: paste your Project URL and anon public key below (Project Settings > API).
   Leave both empty to test on ONE site only (orders are kept in that browser). */
(function(){
var SB_URL="https://vlwrkhchkmfjrhtibnnw.supabase.co",SB_KEY="sb_publishable_fszyFfU5UR57ttaeAdaaWg_sUL7DxNw";
var SB=!!(SB_URL&&SB_KEY);
var KEY="hs_restock",C,W=[],on=false;
function empty(){return {orders:{},cat:{}}}
function loc(){try{return JSON.parse(localStorage.getItem(KEY))||empty()}catch(e){return empty()}}
C=SB?empty():loc();
var MED=[
 {id:"m1",n:"Paracetamol 500mg",k:"Pack of 20",c:"Pain & fever",p:450},
 {id:"m2",n:"Ibuprofen 400mg",k:"Pack of 10",c:"Pain & fever",p:650},
 {id:"m3",n:"Vitamin C 1000mg",k:"Tube of 10",c:"Vitamins",p:1300},
 {id:"m4",n:"ORS Sachets",k:"Box of 5",c:"Stomach",p:850},
 {id:"m5",n:"Omeprazole 20mg",k:"Pack of 14",c:"Stomach",p:1500},
 {id:"m6",n:"Loratadine 10mg",k:"Pack of 10",c:"Allergy",p:1100},
 {id:"m7",n:"Amoxicillin 500mg",k:"Pack of 21",c:"Antibiotics",p:2600,rx:1},
 {id:"m8",n:"Metformin 500mg",k:"Pack of 30",c:"Chronic care",p:2000,rx:1},
 {id:"m9",n:"Amlodipine 5mg",k:"Pack of 30",c:"Chronic care",p:2300,rx:1},
 {id:"m10",n:"Artemether/Lumefantrine",k:"Adult course",c:"Malaria",p:1800}
].map(function(x){x.kind="med";return x});
var EQ=[
 {id:"e1",n:"Surgical gloves",k:"Box of 100",c:"Consumables",p:4500},
 {id:"e2",n:"Face masks",k:"Box of 50",c:"Consumables",p:2500},
 {id:"e3",n:"Syringes 5ml",k:"Box of 100",c:"Consumables",p:3800},
 {id:"e4",n:"Blood collection tubes",k:"Pack of 100",c:"Consumables",p:6000},
 {id:"e5",n:"Normal saline 500ml",k:"Carton of 20 bags",c:"IV fluids",p:18000},
 {id:"e6",n:"IV cannula 20G",k:"Box of 50",c:"IV fluids",p:9500},
 {id:"e7",n:"Oxygen cylinder refill (10L)",k:"Each",c:"Oxygen",p:22000},
 {id:"e8",n:"Digital BP monitor",k:"Each",c:"Devices",p:28000},
 {id:"e9",n:"Pulse oximeter",k:"Each",c:"Devices",p:9500},
 {id:"e10",n:"Glucometer kit",k:"Each",c:"Devices",p:12000},
 {id:"e11",n:"Foldable wheelchair",k:"Each",c:"Mobility",p:65000}
].map(function(x){x.kind="equip";return x});
function emit(){W.forEach(function(f){try{f()}catch(e){}})}
var TOKEN="",RT="",EXP=0,USER="",SK="hs_admin_sess";
function H(x){var h={apikey:SB_KEY,"Content-Type":"application/json"};if(TOKEN)h.Authorization="Bearer "+TOKEN;else if(SB_KEY.indexOf("sb_")!==0)h.Authorization="Bearer "+SB_KEY;for(var k in x)h[k]=x[k];return h}
function aurl(p){return SB_URL.replace(/\/$/,"")+"/auth/v1"+p}
function acall(p,b){return fetch(aurl(p),{method:"POST",headers:{apikey:SB_KEY,"Content-Type":"application/json"},body:JSON.stringify(b)}).then(function(r){return r.json().then(function(j){if(!r.ok||!j.access_token)throw new Error(j.error_description||j.msg||j.message||"Sign-in failed");return j})})}
function sess(j){TOKEN=j.access_token;RT=j.refresh_token;EXP=Date.now()+(j.expires_in||3600)*1000;USER=(j.user&&j.user.email)||USER;try{localStorage.setItem(SK,JSON.stringify({r:RT,u:USER}))}catch(e){}}
function fresh(){if(!RT||Date.now()<EXP-60000)return Promise.resolve();return acall("/token?grant_type=refresh_token",{refresh_token:RT}).then(sess).catch(function(){TOKEN="";RT="";try{localStorage.removeItem(SK)}catch(e){}})}
function fx(u,o){return fresh().then(function(){if(TOKEN)o.headers.Authorization="Bearer "+TOKEN;return fetch(u,o)})}
function tbl(g){return SB_URL.replace(/\/$/,"")+"/rest/v1/restock_"+(g==="orders"?"orders":"catalog")}
function rows(g){return fx(tbl(g)+"?select=id,data",{headers:H()}).then(function(r){return r.json()}).then(function(a){return Array.isArray(a)?a:[]})}
function pull(){
  if(!SB){C=loc();emit();return}
  Promise.all([rows("orders"),rows("cat")]).then(function(a){var n={orders:{},cat:{}};a[0].forEach(function(x){n.orders[x.id]=x.data});a[1].forEach(function(x){n.cat[x.id]=x.data});C=n;emit()}).catch(function(){});
}
function save(g,id,v,cb){
  if(!SB)C=loc();
  C[g]=C[g]||{};C[g][id]=v;
  if(!SB){try{localStorage.setItem(KEY,JSON.stringify(C))}catch(e){}emit();if(cb)cb(true);return}
  fx(tbl(g)+"?on_conflict=id",{method:"POST",headers:H({Prefer:"resolution=merge-duplicates,return=minimal"}),body:JSON.stringify({id:id,data:v})}).then(function(r){if(!r.ok)throw 0;emit();if(cb)cb(true)}).catch(function(){if(cb)cb(false)});
}
function items(kind){
  var base=(kind==="equip"?EQ:MED).map(function(x){var o=C.cat[x.id]||{},r={};for(var k in x)r[k]=x[k];if(o.p)r.p=o.p;if(o.batches)r.batches=o.batches;if(o.img)r.img=o.img;r.on=o.on===0?0:1;return r}),have={};
  base.forEach(function(x){have[x.id]=1});
  Object.keys(C.cat||{}).forEach(function(id){var o=C.cat[id];if(o&&o.n&&!have[id]&&o.kind===kind)base.push({id:id,n:o.n,k:o.k||"",c:o.c||"Other",p:o.p,kind:kind,rx:o.rx?1:0,batches:o.batches,img:o.img,on:o.on===0?0:1})});
  return base;
}
function saveMany(g,map,cb){
  if(!SB)C=loc();
  C[g]=C[g]||{};Object.keys(map).forEach(function(k){C[g][k]=map[k]});
  if(!SB){try{localStorage.setItem(KEY,JSON.stringify(C))}catch(e){}emit();if(cb)cb(true);return}
  var rows=Object.keys(map).map(function(id){return {id:id,data:map[id]}});
  fx(tbl(g)+"?on_conflict=id",{method:"POST",headers:H({Prefer:"resolution=merge-duplicates,return=minimal"}),body:JSON.stringify(rows)}).then(function(r){if(!r.ok)throw 0;emit();if(cb)cb(true)}).catch(function(){if(cb)cb(false)});
}
window.RS={
  db:function(){return SB},
  items:items,
  item:function(id){return items("med").concat(items("equip")).filter(function(x){return x.id===id})[0]},
  orders:function(){return Object.keys(C.orders||{}).map(function(k){return C.orders[k]}).sort(function(a,b){return b.t-a.t})},
  mine:function(pid){return RS.orders().filter(function(o){return o.by&&o.by.id===pid})},
  get:function(id){return (C.orders||{})[id]},
  place:function(o,cb){save("orders",o.id,o,cb)},
  update:function(o,cb){save("orders",o.id,o,cb)},
  setCat:function(id,v,cb){save("cat",id,v,cb)},
  setCatMany:function(m,cb){saveMany("cat",m,cb)},
  watch:function(f){W.push(f)},
  start:function(){if(on)return;on=true;pull();setInterval(pull,4000);window.addEventListener("storage",function(e){if(e.key===KEY&&!SB){C=loc();emit()}})},
  STEPS:["new","confirmed","packed","dispatched","delivered"],
  LABEL:{"new":"Order received",confirmed:"Confirmed",packed:"Packed",dispatched:"On the way",delivered:"Delivered",cancelled:"Cancelled"}
};
RS.login=function(email,pw){if(!SB)return Promise.reject(new Error("Supabase is not set up in hs-restock.js"));return acall("/token?grant_type=password",{email:email,password:pw}).then(function(j){sess(j);return USER})};
RS.restore=function(){var s=null;try{s=JSON.parse(localStorage.getItem(SK))}catch(e){}if(!SB||!s||!s.r)return Promise.resolve("");RT=s.r;USER=s.u||"";return acall("/token?grant_type=refresh_token",{refresh_token:RT}).then(function(j){sess(j);return USER}).catch(function(){RT="";try{localStorage.removeItem(SK)}catch(e){}return ""})};
RS.logout=function(){var t=TOKEN;TOKEN="";RT="";USER="";try{localStorage.removeItem(SK)}catch(e){}if(t)fetch(aurl("/logout"),{method:"POST",headers:{apikey:SB_KEY,Authorization:"Bearer "+t}}).catch(function(){})};
RS.user=function(){return USER};

/* ---- stock, expiry and invoices ---- */
function todayS(){return new Date().toISOString().slice(0,10)}
RS.info=function(it){
  var bs=it&&it.batches;
  if(!bs||!bs.length)return {tracked:false,stock:null,reserved:0,avail:null,exp:"",days:null,short:false};
  var t=todayS(),live=bs.filter(function(b){return b.q>0&&(!b.exp||b.exp>=t)});
  var stock=live.reduce(function(a,b){return a+b.q},0),reserved=0;
  RS.orders().forEach(function(o){if(o.st==="cancelled"||o.deducted)return;(o.items||[]).forEach(function(i){if(i.id===it.id)reserved+=i.q})});
  var ex=live.filter(function(b){return b.exp}).map(function(b){return b.exp}).sort(),exp=ex[0]||"";
  var days=exp?Math.round((new Date(exp)-new Date(t))/864e5):null;
  return {tracked:true,stock:stock,reserved:reserved,avail:Math.max(0,stock-reserved),exp:exp,days:days,short:days!==null&&days<180};
};
RS.fmtExp=function(s){if(!s)return "";var m=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],d=String(s).split("-");return m[(+d[1]||1)-1]+" "+d[0]};
RS.invoiceHTML=function(o){
  var H=window.HOSIRX||{},n=function(x){return "&#8358;"+Math.round(x).toLocaleString("en-NG")},e=function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
  var inv=o.inv||{},b=o.by||{},sub=(o.items||[]).reduce(function(a,i){return a+i.p*i.q},0),dl=inv.delivery||0;
  var d=function(t){return t?new Date(t).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}):""};
  var lots=function(i){return (o.alloc||[]).filter(function(a){return a.id===i.id}).map(function(a){return e((a.lot||"Batch")+(a.exp?" · exp "+RS.fmtExp(a.exp):"")+" × "+a.q)}).join("<br>")};
  return '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Invoice '+e(inv.no)+'</title><style>'+
   'body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#10231C;max-width:760px;margin:0 auto;padding:24px}h1{font-size:26px;margin:0}.top{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;border-bottom:3px solid #0B7A55;padding-bottom:14px;margin-bottom:16px}'+
   '.m{color:#5D6F68;font-size:13px}table{width:100%;border-collapse:collapse;margin:14px 0}th,td{text-align:left;padding:8px 6px;border-bottom:1px solid #DCE6E1;font-size:14px;vertical-align:top}td.r,th.r{text-align:right}'+
   '.tot td{border:0;padding:4px 6px}.big td{font-size:18px;font-weight:800;border-top:2px solid #10231C}.stamp{display:inline-block;border:3px solid;padding:4px 14px;border-radius:8px;font-weight:800;letter-spacing:2px;transform:rotate(-4deg)}.paid{color:#0B7A55}.unpaid{color:#D32F2F}'+
   '@media print{body{padding:0}.noprint{display:none}}</style></head><body>'+
   '<div class="top"><div><h1>INVOICE</h1><div class="m">'+e(inv.no)+'<br>Issued '+d(inv.t)+'<br>Order '+e(o.id)+'</div></div><div style="text-align:right"><b>Hosirx Supply</b><div class="m">'+e(H.address||"Lagos, Nigeria")+'<br>'+e(H.email||"support@hosirx.com")+(H.phone?'<br>'+e(H.phone):'')+'</div></div></div>'+
   '<div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap"><div><div class="m">BILL TO</div><b>'+e(b.name)+'</b><div class="m">'+e([b.addr,b.city,b.state].filter(Boolean).join(", "))+'<br>'+e(b.phone||"")+(b.email?'<br>'+e(b.email):'')+'</div></div>'+
   '<div style="text-align:right"><div class="stamp '+(o.paid?"paid":"unpaid")+'">'+(o.paid?"PAID":"UNPAID")+'</div><div class="m" style="margin-top:6px">'+(o.paid?e(({paystack:"Paystack",manual:"Bank transfer",bank:"Bank transfer",ussd:"USSD"}[o.payMode]||"Card / online")+" · "+(o.payRef||"")+(o.paidAt?" · "+d(o.paidAt):"")):"Pay in your Hosirx dashboard to release dispatch")+'</div></div></div>'+
   '<table><thead><tr><th>Item</th><th>Batch and expiry</th><th class="r">Qty</th><th class="r">Unit</th><th class="r">Amount</th></tr></thead><tbody>'+
   (o.items||[]).map(function(i){return '<tr><td>'+e(i.n)+'<div class="m">'+e(i.k)+'</div></td><td class="m">'+(lots(i)||"&mdash;")+'</td><td class="r">'+i.q+'</td><td class="r">'+n(i.p)+'</td><td class="r">'+n(i.p*i.q)+'</td></tr>'}).join("")+'</tbody></table>'+
   '<table style="max-width:320px;margin-left:auto"><tr class="tot"><td>Subtotal</td><td class="r">'+n(sub)+'</td></tr><tr class="tot"><td>Delivery</td><td class="r">'+(dl?n(dl):"Free")+'</td></tr><tr class="big"><td>Total</td><td class="r">'+n(inv.total||sub+dl)+'</td></tr></table>'+
   (o.note?'<p class="m">Note: '+e(o.note)+'</p>':"")+'<p class="m">Thank you for ordering from Hosirx. Questions: '+e(H.email||"support@hosirx.com")+'</p><button class="noprint" onclick="window.print()" style="padding:12px 22px;border:0;border-radius:10px;background:#0B7A55;color:#fff;font-weight:700;font-size:15px">Print or save as PDF</button></body></html>';
};
RS.cfg=function(){return {url:SB_URL,key:SB_KEY}};
RS.rest=function(path,o){
  if(!SB)return Promise.reject(new Error("Supabase is not set up in hs-restock.js"));
  o=o||{};o.headers=H(o.headers||{});
  return fx(SB_URL.replace(/\/$/,"")+"/rest/v1/"+path,o).then(function(r){return r.text().then(function(t){var j=null;try{j=t?JSON.parse(t):null}catch(e){}if(!r.ok)throw new Error((j&&(j.message||j.error))||"Request failed ("+r.status+")");return j})});
};
/* ---- photos and receipts ---- */
RS.img=function(file,maxPx,q,asBlob){return new Promise(function(res,rej){
  if(!file||!/^image\//.test(file.type))return rej(new Error("Choose a photo (JPG or PNG)"));
  var rd=new FileReader();rd.onerror=function(){rej(new Error("Could not read the photo"))};
  rd.onload=function(){var im=new Image();im.onerror=function(){rej(new Error("Could not open that photo"))};
    im.onload=function(){var sc=Math.min(1,maxPx/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.width*sc));c.height=Math.max(1,Math.round(im.height*sc));
      var x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
      if(asBlob)c.toBlob(function(b){b?res(b):rej(new Error("Could not process the photo"))},"image/jpeg",q);else res(c.toDataURL("image/jpeg",q))};
    im.src=rd.result};
  rd.readAsDataURL(file)})};
function sUrl(p){return SB_URL.replace(/\/$/,"")+"/storage/v1/object/"+p}
function sPut(bucket,path,blob){
  return fx(sUrl(bucket+"/"+path),{method:"POST",headers:H({"Content-Type":"image/jpeg","x-upsert":"true"}),body:blob}).then(function(r){return r.text().then(function(t){
    if(!r.ok){var j=null;try{j=JSON.parse(t)}catch(e){}throw new Error((j&&(j.message||j.error))||"Upload failed ("+r.status+")")}return path})})}
RS.photoUrl=function(path){return sUrl("public/product-photos/"+path)};
RS.upload=function(path,blob){if(!SB)return Promise.reject(new Error("Supabase is not set up"));return sPut("product-photos",path,blob).then(function(){return RS.photoUrl(path)})};
/* payment receipts: stored in a private bucket; falls back to keeping the image inside the order if the bucket is missing */
RS.saveReceipt=function(orderId,dataUrl){
  if(!SB||!dataUrl)return Promise.resolve({inline:dataUrl||""});
  var b=dataUrl.split(","),bin=atob(b[1]),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  var path=orderId+"-"+Date.now()+".jpg";
  return sPut("payment-receipts",path,new Blob([u],{type:"image/jpeg"})).then(function(){return {path:path}}).catch(function(){return {inline:dataUrl}});
};
RS.receiptUrl=function(pay){
  if(!pay)return Promise.resolve("");
  if(pay.inline)return Promise.resolve(pay.inline);
  if(!pay.path)return Promise.resolve("");
  return fx(sUrl("authenticated/payment-receipts/"+pay.path),{method:"GET",headers:H({})}).then(function(r){if(!r.ok)throw new Error("Could not load the receipt");return r.blob()}).then(function(b){return URL.createObjectURL(b)});
};
})();
