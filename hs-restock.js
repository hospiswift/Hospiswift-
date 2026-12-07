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
function H(x){var h={apikey:SB_KEY,"Content-Type":"application/json"};if(SB_KEY.indexOf("sb_")!==0)h.Authorization="Bearer "+SB_KEY;for(var k in x)h[k]=x[k];return h}
function tbl(g){return SB_URL.replace(/\/$/,"")+"/rest/v1/restock_"+(g==="orders"?"orders":"catalog")}
function rows(g){return fetch(tbl(g)+"?select=id,data",{headers:H()}).then(function(r){return r.json()}).then(function(a){return Array.isArray(a)?a:[]})}
function pull(){
  if(!SB){C=loc();emit();return}
  Promise.all([rows("orders"),rows("cat")]).then(function(a){var n={orders:{},cat:{}};a[0].forEach(function(x){n.orders[x.id]=x.data});a[1].forEach(function(x){n.cat[x.id]=x.data});C=n;emit()}).catch(function(){});
}
function save(g,id,v,cb){
  if(!SB)C=loc();
  C[g]=C[g]||{};C[g][id]=v;
  if(!SB){try{localStorage.setItem(KEY,JSON.stringify(C))}catch(e){}emit();if(cb)cb(true);return}
  fetch(tbl(g)+"?on_conflict=id",{method:"POST",headers:H({Prefer:"resolution=merge-duplicates,return=minimal"}),body:JSON.stringify({id:id,data:v})}).then(function(r){if(!r.ok)throw 0;emit();if(cb)cb(true)}).catch(function(){if(cb)cb(false)});
}
function items(kind){
  var base=(kind==="equip"?EQ:MED).map(function(x){var o=C.cat[x.id]||{},r={};for(var k in x)r[k]=x[k];if(o.p)r.p=o.p;r.on=o.on===0?0:1;return r}),have={};
  base.forEach(function(x){have[x.id]=1});
  Object.keys(C.cat||{}).forEach(function(id){var o=C.cat[id];if(o&&o.n&&!have[id]&&o.kind===kind)base.push({id:id,n:o.n,k:o.k||"",c:o.c||"Other",p:o.p,kind:kind,rx:o.rx?1:0,on:o.on===0?0:1})});
  return base;
}
function saveMany(g,map,cb){
  if(!SB)C=loc();
  C[g]=C[g]||{};Object.keys(map).forEach(function(k){C[g][k]=map[k]});
  if(!SB){try{localStorage.setItem(KEY,JSON.stringify(C))}catch(e){}emit();if(cb)cb(true);return}
  var rows=Object.keys(map).map(function(id){return {id:id,data:map[id]}});
  fetch(tbl(g)+"?on_conflict=id",{method:"POST",headers:H({Prefer:"resolution=merge-duplicates,return=minimal"}),body:JSON.stringify(rows)}).then(function(r){if(!r.ok)throw 0;emit();if(cb)cb(true)}).catch(function(){if(cb)cb(false)});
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
})();
