const home=document.getElementById("home");
const contact=document.getElementById("contact");
const services=document.getElementById("services");
const more=document.getElementById("more");
const detail=document.getElementById("detail");
const menu=document.getElementById("menu");

function hideAll(){
 home.classList.add("hidden");
 contact.classList.add("hidden");
 services.classList.add("hidden");
 more.classList.add("hidden");
 detail.classList.add("hidden");
}

function showHome(){ hideAll(); home.classList.remove("hidden"); menu.classList.add("hidden"); }
function showContact(){ hideAll(); contact.classList.remove("hidden"); menu.classList.add("hidden"); }
function showServices(){ hideAll(); services.classList.remove("hidden"); menu.classList.add("hidden"); }
function showMore(){ hideAll(); more.classList.remove("hidden"); menu.classList.add("hidden"); }
function toggleMenu(){ menu.classList.toggle("hidden"); }

// ---------------- CRYPTO LOGIC ----------------
const search=document.getElementById("search");
const suggestions=document.getElementById("suggestions");
const currencySelect=document.getElementById("currency");
const trending=document.getElementById("trending");
const giants=document.getElementById("giants");
const risers=document.getElementById("risers");
const fallers=document.getElementById("fallers");
const allBox=document.getElementById("crypto-container");
const watchBox=document.getElementById("watchlist");
const stat1=document.getElementById("stat1");
const stat2=document.getElementById("stat2");
const stat3=document.getElementById("stat3");
const coinDetail=document.getElementById("coinDetail");

let coins=[],currency="inr";
let watchlist=JSON.parse(localStorage.getItem("watchlist")||"[]");
const symbols={inr:"₹",usd:"$",eur:"€",gbp:"£",jpy:"¥",aed:"د.إ"};

document.getElementById("themeToggle").onclick=()=>document.body.classList.toggle("neon");
currencySelect.onchange=()=>{currency=currencySelect.value;loadAll();};

window.selectCoin=id=>{suggestions.innerHTML="";search.value="";openCoin(id);};

async function loadAll(){
 const res=await fetch(`https://api.coingecko.com/api/v3/coins/markets?vs_currency=${currency}&per_page=100`);
 coins=await res.json();build();
}

function build(){
 const btc=coins.find(c=>c.id=="bitcoin");
 stat1.innerHTML=`BTC<br>${symbols[currency]}${btc.current_price}`;
 stat2.innerHTML=`Coins<br>${coins.length}`;
 stat3.innerHTML=`Mood<br>${calcMood()}`;

 fill(trending,coins.slice(0,5));
 fill(giants,[...coins].sort((a,b)=>b.market_cap-a.market_cap).slice(0,5));
 fill(risers,[...coins].sort((a,b)=>b.price_change_percentage_24h-a.price_change_percentage_24h).slice(0,5));
 fill(fallers,[...coins].sort((a,b)=>b.price_change_percentage_24h-a.price_change_percentage_24h).slice(-5).reverse());
 fill(allBox,coins);
 renderWatch();
}

function renderWatch(){
 watchBox.innerHTML="";
 watchlist.forEach(id=>{
  const c=coins.find(x=>x.id==id);
  if(c) watchBox.innerHTML+=card(c);
 });
}

function fill(box,list){box.innerHTML="";list.forEach(c=>box.innerHTML+=card(c));}

search.oninput=()=>{
 const q=search.value.toLowerCase();suggestions.innerHTML="";
 coins.filter(c=>c.name.toLowerCase().includes(q)).slice(0,8)
 .forEach(c=>suggestions.innerHTML+=`<div class="suggest-item" onclick="selectCoin('${c.id}')">${c.name}</div>`);
};

function calcMood(){
 const avg=coins.reduce((s,c)=>s+c.price_change_percentage_24h,0)/coins.length;
 return avg>2?"🔥 Bullish":avg<-2?"❄️ Bearish":"⚖️ Stable";
}

function card(c){
 return `<div class="card" onclick="openCoin('${c.id}')">
 <img src="${c.image}" width="40">
 <h3>${c.name}</h3>
 <p>${symbols[currency]}${c.current_price}</p>
 <button onclick="event.stopPropagation();toggleWatch('${c.id}')">⭐</button>
 </div>`;
}

function toggleWatch(id){
 if(watchlist.includes(id)) watchlist=watchlist.filter(x=>x!=id);
 else watchlist.push(id);
 localStorage.setItem("watchlist",JSON.stringify(watchlist));
 renderWatch();
}

async function openCoin(id){
 hideAll();
 detail.classList.remove("hidden");
 const info=await fetch(`https://api.coingecko.com/api/v3/coins/${id}`).then(r=>r.json());
 const hist=await fetch(`https://api.coingecko.com/api/v3/coins/${id}/market_chart?vs_currency=${currency}&days=7`).then(r=>r.json());
 coinDetail.innerHTML=`<h1>${info.name}</h1>
 <p>Market Cap: ${symbols[currency]}${info.market_data.market_cap[currency].toLocaleString()}</p>`;
 new Chart(document.getElementById("chart"),{type:"line",
 data:{labels:hist.prices.map(x=>new Date(x[0]).toLocaleDateString()),
 datasets:[{data:hist.prices.map(x=>x[1]),fill:true}]}
});
}

function goBack(){ hideAll(); home.classList.remove("hidden"); }

loadAll();
