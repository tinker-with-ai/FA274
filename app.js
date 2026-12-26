/* Fairy's Organic — no framework, no build, no customer-data backend. */
"use strict";
const CART_KEY = "fairys-organic-cart";
const money = n => "₹" + Number(n).toLocaleString("en-IN");
const byId = id => PRODUCTS.find(p => p.id === id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clean = s => String(s ?? "").replace(/\r\n?/g,"\n").trim();
const oneLine = s => clean(s).replace(/\s+/g," ");
const cartTotal = lines => lines.reduce((sum,l) => sum + l.p.price*l.qty,0);

function normalizeCart(value) {
  const result = {};
  if (!value || typeof value !== "object" || Array.isArray(value)) return result;
  for (const [id,item] of Object.entries(value)) {
    if (!byId(id) || !item || typeof item !== "object") continue;
    const qty = Math.trunc(Number(item.qty));
    if (!Number.isFinite(qty) || qty < 1) continue;
    result[id] = {qty:Math.min(99,qty),note:typeof item.note === "string" ? item.note.slice(0,200) : "",choices:Array.isArray(item.choices) ? item.choices.slice(0,3).map(v=>typeof v === "string"?v:"") : []};
  }
  return result;
}
// Autofill often gives +91 or a leading 0; keep the 10-digit mobile number.
function indiaPhone(value) {
  const d = String(value).replace(/\D/g,"");
  return (d.length===12&&d.startsWith("91"))||(d.length===11&&d.startsWith("0")) ? d.slice(-10) : d;
}
// Overseas numbers get typed with spaces, brackets or a 00 prefix; keep + and digits.
function intlPhone(value) {
  return String(value).replace(/[\s().-]/g,"").replace(/^00/,"+");
}
function orderId(date) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).formatToParts(date).map(p=>[p.type,p.value]));
  return `FO${parts.year}${parts.month}${parts.day}-${parts.hour}${parts.minute}${parts.second}`;
}
const RULE = "━━━━━━━━━━━━━━";
function buildOrderText(lines,customer,id,when) {
  const count = lines.reduce((sum,l)=>sum+l.qty,0);
  const items = lines.map((l,i)=>`${i+1}. ${l.p.name} — ${money(l.p.price)} × ${l.qty} = *${money(l.p.price*l.qty)}*`+(clean(l.note)?` (Choice: ${oneLine(l.note)})`:""));
  return ["🌿 *FAIRY'S ORGANIC* · New Order",`Order ID: ${id} · ${when}`,RULE,"🛍️ *PRODUCTS ORDERED*",...items,RULE,`💰 *PRODUCT TOTAL:* ${count} ${count===1?"item":"items"} = *${money(cartTotal(lines))}* (delivery extra)`,RULE,"📍 *DELIVERING ADDRESS*",`*Name:* ${oneLine(customer.name)}`,`*Mobile:* ${oneLine(customer.phone)}`,`*Address:* ${clean(customer.address).replace(/\n\s*\n/g,"\n")}`,`*State / Region:* ${oneLine(customer.state)}`,...(customer.pin?[`*PIN:* ${oneLine(customer.pin)}`]:[]),`*Country:* ${oneLine(customer.country)}`,RULE,"📝 *SPECIAL NOTES*",clean(customer.notes).replace(/\n\s*\n/g,"\n")||"None",RULE,"Please confirm my order and share the payment details. 🙏"].join("\n");
}

function init() {
  const $ = id => document.getElementById(id);
  const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const chatWidget=$("chat-widget");
  chatWidget.href=`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hi Fairy's Organic! I have a question about a product or my order.")}`;
  const syncChatWidget=()=>{const dialogs=[...document.querySelectorAll('dialog[open]')],host=dialogs.at(-1)||document.body;if(chatWidget.parentElement!==host)host.append(chatWidget,$("toast"),$("announce"));chatWidget.classList.toggle('in-dialog',host!==document.body);};
  const chatLayerObserver=new MutationObserver(syncChatWidget);document.querySelectorAll('dialog').forEach(dialog=>chatLayerObserver.observe(dialog,{attributes:true,attributeFilter:['open']}));syncChatWidget();
  function renderInstagram() {
    const profile=$("instagram").querySelector('.instagram-profile'),stage=$("instagram-stage");
    window.addEventListener("message",event=>{
      if(event.origin!=="https://www.instagram.com"||event.source!==profile.contentWindow)return;
      let message;try{message=typeof event.data==="string"?JSON.parse(event.data):event.data;}catch{return;}
      const height=Number(message?.details?.height);
      if(message?.type==="MEASURE"&&Number.isFinite(height)&&height>=200&&height<=1800){profile.style.height=`${Math.ceil(height)}px`;stage.style.height=`${Math.ceil(height*.75)}px`;}
    });
  }
  let cart = {};
  try { cart=normalizeCart(JSON.parse(localStorage.getItem(CART_KEY))); } catch {}
  let activeCat="all", activeMarket=0, sort="featured", toastTimer, marketPositionTimer, marketCloseTimer, marketPinned=false, marketPinnedId=null, orderCache=null, handoffText="", removed=null, marketOpener=null, skipFocusOpen=false;
  const announce = text => {$("announce").textContent=text;};
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const siteHeader=document.querySelector(".site-header");
  const syncCategoryOffset=()=>document.documentElement.style.setProperty("--category-header-height",siteHeader.getBoundingClientRect().height+"px");
  new ResizeObserver(syncCategoryOffset).observe(siteHeader);
  syncCategoryOffset();
  const scrollTo = el => el.scrollIntoView({behavior:reduced()?"instant":"smooth",block:"start"});
  const saveCart = () => {try{localStorage.setItem(CART_KEY,JSON.stringify(cart));}catch{} orderCache=null;};
  const singles = PRODUCTS.filter(p=>p.category!=="combo");
  const marketSpots={"dandruff-shampoo":[15,42,23,52],"thali-bar":[31,67,29,63],"neem-tulsi-soap":[39,45,35,57],"charcoal-soap":[52,42,50,55],"aloe-soap":[69,65,65,69],"turmeric-soap":[25,76,30,75],"wine-soap":[40,76,40,75],"aloe-gel-50":[55,76,51,74],"tinted-balm":[80,44,77,55],"plain-balm":[14,74,15,72],"kajal":[86,73,86,70]};
  const marketSpotsMobile={"dandruff-shampoo":[12,42,23,52],"thali-bar":[37,42,29,63],"neem-tulsi-soap":[62,42,35,57],"charcoal-soap":[87,42,50,55],"aloe-soap":[12,62,65,69],"turmeric-soap":[37,62,30,75],"wine-soap":[62,62,40,75],"aloe-gel-50":[87,62,51,74],"tinted-balm":[17,81,77,55],"plain-balm":[50,81,15,72],"kajal":[82,79,86,70]};
  const cartLines = () => Object.entries(cart).map(([id,c])=>({p:byId(id),qty:c.qty,note:c.note})).filter(l=>l.p);
  const qtyOf = id => cart[id]?.qty||0;
  const toast = text => {clearTimeout(toastTimer);$("toast").textContent=text;$("toast").classList.add("show");toastTimer=setTimeout(()=>$("toast").classList.remove("show"),2300);};
  const mediaHTML = p => p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" width="800" height="800" loading="lazy">` : `<svg viewBox="0 0 24 24" aria-hidden="true">${CATEGORY_ICONS.combo}</svg>`;
  const stepper = (p,qty) => `<div class="stepper" role="group" aria-label="Quantity of ${esc(p.name)}"><button type="button" data-step="-1" data-id="${p.id}" aria-label="Remove one ${esc(p.name)}">${icon("minus")}</button><span>${qty}</span><button type="button" data-step="1" data-id="${p.id}" aria-label="Add one ${esc(p.name)}" ${qty>=99?"disabled":""}>${icon("plus")}</button></div>`;
  function actionsHTML(id) {const p=byId(id),qty=qtyOf(id);return `<span class="price">${money(p.price)}</span>`+(p.size?`<span class="product-size">${esc(p.size)}</span>`:"")+(qty?stepper(p,qty):`<button type="button" class="btn-add" data-add="${id}" aria-label="Add ${esc(p.name)} to bag">${icon("plus")}<span>Add</span></button>`);}
  function marketActionHTML(p) {const qty=qtyOf(p.id);return qty?stepper(p,qty):`<button type="button" class="btn-add market-add" data-add="${p.id}" aria-label="Add ${esc(p.name)}${p.size?`, ${esc(p.size)}`:""} for ${money(p.price)} to bag">${icon("plus")}<span>Add to bag · ${money(p.price)}</span></button>`;}
  function renderActions(id) {document.querySelectorAll(`[data-act="${id}"]`).forEach(el=>el.innerHTML=el.id==="market-actions"?marketActionHTML(byId(id)):actionsHTML(id));}
  const categoryIcon = category => `<img class="category-icon category-icon-${category.id}" src="${esc(category.img)}" alt="" loading="lazy">`;
  function renderCats() {
    const previousScroll=$("cats").scrollLeft,focusedCat=document.activeElement?.closest("#cats [data-cat]")?.dataset.cat;
    const circle = c => `<span>${c.id==="all"?"All products":c.label}</span>`;
    $("cats").innerHTML=CATEGORIES.map(c=>`<button class="cat" type="button" data-cat="${c.id}" aria-pressed="${c.id===activeCat}">${circle(c)}</button>`).join("")+`<a class="cat" href="#combos">${circle(COMBO_CATEGORY)}</a>`;
    $("cats").scrollLeft=previousScroll;if(focusedCat)$("cats").querySelector(`[data-cat="${focusedCat}"]`)?.focus({preventScroll:true});
  }
  function renderMenu() {
    $("menu-list").innerHTML=CATEGORIES.map(c=>`<li><button class="menu-row" type="button" data-cat="${c.id}"><span class="menu-thumb">${categoryIcon(c)}</span><span class="menu-label">${c.id==="all"?"All products":c.label}</span><span class="count">${c.id==="all"?singles.length:singles.filter(p=>p.category===c.id).length}</span>${icon("chevron")}</button></li>`).join("");
    $("menu-save").textContent="Save up to ₹"+Math.max(...PRODUCTS.map(p=>p.save||0));
  }
  function renderGrid() {
    let list=singles.filter(p=>activeCat==="all"||p.category===activeCat);
    if(sort==="price-low")list.sort((a,b)=>a.price-b.price);else if(sort==="price-high")list.sort((a,b)=>b.price-a.price);else if(sort==="name")list.sort((a,b)=>a.name.localeCompare(b.name));
    $("grid").innerHTML=list.map(p=>`<article class="tile" data-product-card="${p.id}" style="--accent:${p.accent}"><div class="tile-media"><button class="tile-open" type="button" data-open="${p.id}" aria-label="View ${esc(p.name)} details">${mediaHTML(p)}</button>${p.badge?`<span class="tile-badge">Free applicator included</span>`:""}</div><div class="tile-text"><h3 class="tile-name"><button type="button" data-open="${p.id}">${esc(p.name)}</button></h3></div><div class="tile-foot" data-act="${p.id}">${actionsHTML(p.id)}</div></article>`).join("");
    const category=CATEGORIES.find(c=>c.id===activeCat).label;
    $("results-count").textContent=`${list.length} ${list.length===1?"product":"products"}${activeCat!=="all"?" in "+category:" in the collection"}`;
  }
  function setMarketScroll(open) {
    const panel=$("market-ad"),toggle=panel.querySelector("[data-market-toggle]");
    panel.classList.toggle("has-size-options",!$("market-variants").hidden);
    panel.classList.toggle("is-open",open);toggle.setAttribute("aria-expanded",String(open));
    toggle.innerHTML=open?'CLOSE <span aria-hidden="true">×</span>':'OPEN DETAILS <span aria-hidden="true">↗</span>';
  }
  function clearMarketClose(){clearTimeout(marketCloseTimer);}
  function scheduleMarketClose(){
    clearMarketClose();
    marketCloseTimer=setTimeout(()=>{
      const panel=$("market-ad"),wall=$("product-wall"),focused=document.activeElement;
      if(marketPinned||panel.matches(":hover")||wall.querySelector(":hover")||panel.contains(focused)||wall.contains(focused))return;
      marketPinned=false;marketPinnedId=null;setMarketScroll(false);
    },250);
  }
  function selectMarketProduct(id,open=true) {
    const index=singles.findIndex(p=>p.id===id);if(index<0)return;
    activeMarket=index;const p=singles[index],category=CATEGORIES.find(c=>c.id===p.category);
    const markerId=id==="aloe-gel-100"?"aloe-gel-50":id;
    $("product-wall").querySelectorAll("[data-market-id]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.marketId===markerId)));
    $("market-index").textContent=`${String(index+1).padStart(2,"0")} / ${String(singles.length).padStart(2,"0")}`;
    $("market-category").textContent=(category?.label||"EVERYDAY CARE").toUpperCase();
    $("market-name").textContent=p.name;$("market-blurb").textContent=p.blurb;$("market-details").textContent=p.details;
    $("market-detail-photo").innerHTML=mediaHTML(p);
    $("market-name").textContent=p.category==="skin"?"Aloe Vera Gel":p.name;
    const variants=$("market-variants"),variantOptions=$("market-variant-options"),gelSizes=singles.filter(item=>item.category==="skin");
    variants.hidden=p.category!=="skin";
    if(p.category==="skin")variantOptions.innerHTML=gelSizes.map(item=>`<button type="button" class="market-size-option" data-market-variant="${item.id}" aria-pressed="${item.id===p.id}"><span>${esc(item.size)}</span><strong>${money(item.price)}</strong></button>`).join("");
    const action=$("market-actions");
    if(p.category==="skin")variantOptions.after(action);else $("market-action-slot").append(action);
    $("market-benefits").innerHTML=(p.benefits||[]).map(b=>`<li>${esc(b)}</li>`).join("");
    $("market-price").textContent=money(p.price);$("market-size").textContent=p.size||"";
    $("market-actions").dataset.act=p.id;$("market-actions").innerHTML=marketActionHTML(p);
    $("market-ad").classList.toggle("has-size-options",p.category==="skin");
    setMarketScroll(open);
    if(open){requestAnimationFrame(()=>positionMarketAd());clearTimeout(marketPositionTimer);marketPositionTimer=setTimeout(()=>positionMarketAd(),420);}
  }
  function renderMarket() {
    const marketItems=singles.filter(p=>p.id!=="aloe-gel-100");
    $("product-wall").innerHTML=marketItems.map((p,index)=>{const [x,y]=marketSpots[p.id]||[12+(index%6)*14,48+Math.floor(index/6)*16,12+(index%6)*14,48+Math.floor(index/6)*16],name=p.id==="aloe-gel-50"?"Aloe Vera Gel":p.name;return `<button type="button" class="market-hotspot" data-market-id="${p.id}" aria-label="${esc(name)}. Show product details" aria-controls="market-scroll-body" aria-pressed="false" style="left:${x}%;top:${y}%"><span class="market-hotspot-leader" aria-hidden="true"></span><span class="market-hotspot-tag"><span class="market-hotspot-name">${esc(name)}</span><span class="market-hotspot-butterfly" aria-hidden="true"><svg viewBox="0 0 32 28"><path d="M15.4 13.2C11.2 4.8 2.3 2.8 1.2 7.1c-1.3 5.4 4.4 8.7 12.8 7.3-6.5 1.8-8.3 7.3-4.8 9.6 3.6 2.3 6.4-1.8 7.1-8.6.7 6.8 3.5 10.9 7.1 8.6 3.5-2.3 1.7-7.8-4.8-9.6 8.4 1.4 14.1-1.9 12.8-7.3-1.1-4.3-10-2.3-14.2 6.1Z"/><path d="M15.8 13c-.9-4.3-1.2-7.2.5-10m0 0 3-2m-3 2-2.7-2"/></svg></span></span></button>`;}).join("");
    selectMarketProduct(singles[activeMarket]?.id||singles[0]?.id,false);
    placeMarketSpots();
  }
  function positionMarketAd(id=singles[activeMarket]?.id) {
    if(window.innerWidth<=680){const panel=$("market-ad");panel.style.left="";panel.style.top="";return;}
    const markerId=id==="aloe-gel-100"?"aloe-gel-50":id,panel=$("market-ad"),stage=$("market"),button=$("product-wall").querySelector(`[data-market-id="${markerId}"]`);
    if(!button||!panel.classList.contains("is-open"))return;
    const frame=stage.getBoundingClientRect(),spot=button.getBoundingClientRect(),width=panel.offsetWidth||Math.min(390,frame.width*.31),height=panel.offsetHeight||320,gap=14;
    let left=spot.right-frame.left+gap;if(left+width>frame.width-12)left=spot.left-frame.left-width-gap;
    left=Math.max(12,Math.min(left,frame.width-width-12));
    const maxTop=Math.max(12,frame.height-height-12);let top=spot.top-frame.top-18;top=Math.max(12,Math.min(top,maxTop));
    panel.style.left=`${left}px`;panel.style.top=`${top}px`;
  }
  function placeMarketSpots() {
    const stage=$("product-wall").parentElement,image=$("market-backdrop"),width=stage.clientWidth,height=stage.clientHeight;
    if(!width||!height)return;
    const sourceWidth=image.naturalWidth||1672,sourceHeight=image.naturalHeight||938,scale=Math.max(width/sourceWidth,height/sourceHeight);
    const renderedWidth=sourceWidth*scale,renderedHeight=sourceHeight*scale,offsetX=(width-renderedWidth)/2,offsetY=(height-renderedHeight)/2;
    const spots=window.innerWidth<=540?marketSpotsMobile:window.innerWidth<=1024?{...marketSpots,"turmeric-soap":[27.5,76,30,75]}:marketSpots;
    $("product-wall").querySelectorAll("[data-market-id]").forEach(button=>{const spot=spots[button.dataset.marketId];if(!spot)return;const [x,y,targetX=x,targetY=y]=spot,dx=renderedWidth*(targetX-x)/100,dy=renderedHeight*(targetY-y)/100;const tag=button.querySelector(".market-hotspot-tag"),hw=tag.offsetWidth/2+8,hh=tag.offsetHeight/2+8;button.style.left=`${Math.max(hw,Math.min(width-hw,offsetX+renderedWidth*x/100))}px`;button.style.top=`${Math.max(hh,Math.min(height-hh,offsetY+renderedHeight*y/100))}px`;button.style.setProperty("--leader-length",`${Math.hypot(dx,dy)}px`);button.style.setProperty("--leader-angle",`${Math.atan2(dy,dx)*180/Math.PI}deg`);});
    if($("market-ad").classList.contains("is-open"))positionMarketAd();
  }
  function stepMarket(direction,moveFocus=false) {
    activeMarket=(activeMarket+direction+singles.length)%singles.length;
    const p=singles[activeMarket];selectMarketProduct(p.id,true);
    if(!moveFocus)announce(p.name);
    if(moveFocus)$("product-wall").querySelector(`[data-market-id="${p.id}"]`)?.focus({preventScroll:true});
  }
  function chooseCategory(id,shouldScroll=true) {
    if(!CATEGORIES.some(c=>c.id===id))return;
    activeCat=id;
    renderCats();
    renderGrid();
    if(shouldScroll){
      const categoryRow=$("cats");
      const selected=categoryRow.querySelector('[aria-pressed="true"]');
      if(selected){
        const rowBounds=categoryRow.getBoundingClientRect();
        const selectedBounds=selected.getBoundingClientRect();
        if(selectedBounds.left<rowBounds.left)categoryRow.scrollLeft+=selectedBounds.left-rowBounds.left;
        if(selectedBounds.right>rowBounds.right)categoryRow.scrollLeft+=selectedBounds.right-rowBounds.right;
      }
      requestAnimationFrame(()=>{
        syncCategoryOffset();
        const headerHeight=siteHeader.getBoundingClientRect().height;
        const target=window.scrollY+$("category-start").getBoundingClientRect().top-headerHeight;
        window.scrollTo({top:Math.max(0,target),behavior:"instant"});
      });
    }
  }
  function renderCombos() {$("combo-list").innerHTML=PRODUCTS.filter(p=>p.category==="combo").map(p=>`<li class="combo"><div class="combo-info"><button class="combo-name" type="button" data-open="${p.id}">${esc(p.name)}</button><p class="combo-includes">Includes: ${esc(p.includes)}</p><span class="save">Save up to ${money(p.save)}</span></div><div class="combo-foot" data-act="${p.id}">${actionsHTML(p.id)}</div></li>`).join("");}
  function choicesHTML(p) {
    const choices=COMBO_CHOICES[p.id];if(!choices)return "";
    const values=cart[p.id]?.choices||[];
    return `<div class="line-note"><span>${esc(p.needNote)}${cart[p.id].qty>1?" (same selection for each combo)":""}</span><div class="choice-selects">${choices.map((type,i)=>`<label class="sr-only" for="choice-${p.id}-${i}">${type==="soap"?"Soap":"Lip balm"} choice ${i+1} for ${esc(p.name)}</label><select id="choice-${p.id}-${i}" data-choice="${p.id}" data-index="${i}" required aria-label="${type==="soap"?"Soap":"Lip balm"} choice ${i+1} for ${esc(p.name)}"><option value="">Choose ${type==="soap"?"soap "+(i+1):"your lip balm"}</option>${singles.filter(x=>x.category===type).map(x=>`<option value="${x.id}" ${values[i]===x.id?"selected":""}>${esc(x.name)}</option>`).join("")}</select>`).join("")}</div></div>`;
  }
  function renderCart() {
    const lines=cartLines(),count=lines.reduce((s,l)=>s+l.qty,0),total=money(cartTotal(lines));
    $("badge").textContent=count;$("cart-btn").setAttribute("aria-label",`Open shopping bag, ${count} ${count===1?"item":"items"}, ${total} before delivery`);
    $("cart-btn").classList.toggle("is-empty",count===0);$("bag-count").textContent=`${count} ${count===1?"item":"items"}`;$("bag-value").textContent=total;
    $("cart-empty").hidden=count>0;$("checkout").hidden=!count;$("total").textContent=total;
    $("lines").innerHTML=lines.map(({p,qty})=>`<li class="line"><div class="line-thumb">${mediaHTML(p)}</div><div class="line-info"><p class="line-name">${esc(p.name)}</p><p class="line-unit">${money(p.price)} each${p.size?" · "+esc(p.size):""}</p><button class="line-remove" type="button" data-remove="${p.id}" aria-label="Remove ${esc(p.name)}"><svg class="icon" aria-hidden="true"><use href="#i-close"/></svg>Remove</button></div><div class="line-side">${stepper(p,qty)}<p class="line-total">${money(p.price*qty)}</p></div>${choicesHTML(p)}</li>`).join("");
  }
  function setQty(id,qty,origin) {
    if(!byId(id))return;
    const focused=document.activeElement, isKey=focused?.matches("button")&&origin?.detail===0;
    const step=focused?.dataset.step,wasAdd=focused?.hasAttribute("data-add");
    const host=focused?.closest("[data-act]"),inCart=!!focused?.closest(".line");
    const before=cart[id],removingInBag=qty<=0&&before&&$("cart").open,stepped=!!origin?.target.closest("[data-step]");
    if(qty<=0)delete cart[id];else cart[id]={qty:Math.max(1,Math.min(99,Math.trunc(qty))),note:cart[id]?.note||"",choices:cart[id]?.choices||[]};
    saveCart();renderActions(id);renderCart();
    if(removingInBag){removed={id,item:before};$("cart-undo-text").textContent=`Removed ${byId(id).name}.`;$("cart-undo").hidden=false;$("cart-undo").querySelector("button").focus();return;}
    if(stepped)announce(cart[id]?`${byId(id).name}, quantity ${cart[id].qty}`:`${byId(id).name} removed`);
    if(isKey){const scope=inCart?$("lines"):host;const target=scope?.querySelector(`[data-id="${id}"][data-step="${wasAdd?"1":step}"]:not(:disabled)`);(target||scope?.querySelector("button")||$("cart-btn")).focus({preventScroll:true});}
  }
  function hideUndo(){removed=null;$("cart-undo").hidden=true;}
  function undoRemove(){
    if(!removed)return;const {id,item}=removed;cart[id]=item;hideUndo();saveCart();renderActions(id);renderCart();
    $("lines").querySelector(`[data-remove="${id}"]`)?.focus();
  }
  function flyToCart(rect,color) {
    if(reduced()||document.querySelector("dialog[open]"))return;
    const to=$("cart-btn").getBoundingClientRect(),dx=to.x+to.width/2-rect.x-rect.width/2,dy=to.y+to.height/2-rect.y-rect.height/2;
    const dot=document.createElement("span");dot.className="fly";dot.style.cssText=`left:${rect.x+rect.width/2}px;top:${rect.y+rect.height/2}px;background:${color}`;document.body.append(dot);
    dot.animate([{transform:"translate(0,0) scale(1)"},{transform:`translate(${dx*.5}px,${dy*.5-55}px) scale(1.1)`,offset:.45},{transform:`translate(${dx}px,${dy}px) scale(.2)`}],{duration:650,easing:"cubic-bezier(.4,0,.2,1)"}).onfinish=()=>{dot.remove();$("badge").animate([{transform:"scale(1)"},{transform:"scale(1.35)"},{transform:"scale(1)"}],{duration:300});};
  }
  function openDetail(id) {
    const p=byId(id);if(!p)return;
    $("detail-media").className="detail-media"+(p.category==="combo"?" combo":"");$("detail-media").innerHTML=mediaHTML(p);
    $("detail-name").textContent=p.name;$("detail-details").textContent=p.details;$("detail-benefits").innerHTML=(p.benefits||[]).map(b=>`<li>${esc(b)}</li>`).join("");$("detail-includes").textContent=p.includes?"Includes: "+p.includes:"";
    $("detail-badge").textContent=p.badge||(p.save?`Save up to ${money(p.save)}`:"");$("detail-badge").hidden=!$("detail-badge").textContent;
    $("detail-actions").dataset.act=id;$("detail-actions").innerHTML=actionsHTML(id);$("detail").showModal();$("detail").scrollTop=0;
  }
  function cleanPhone(){const f=$("phone");f.value=$("country").value==="India"?indiaPhone(f.value):intlPhone(f.value);}
  function errorText(field){
    if(field.dataset.choice)return "Choose an option for this combo.";
    if(field.name==="phone")return $("country").value==="India"?"Enter a 10-digit mobile number starting with 6, 7, 8 or 9.":"Enter your number with + and country code, e.g. +971501234567.";
    return ({name:"Enter the name for delivery.",state:"Choose your state.",address:"Enter your delivery address.",pin:"Enter your 6-digit PIN code.",otherCountry:"Enter your country.",internationalState:"Enter your state, region or city."})[field.name]||"Please check this field.";
  }
  function markField(field,message){
    const id=`${field.id||field.name}-error`;let note=$(id);
    if(!message){field.removeAttribute("aria-invalid");field.removeAttribute("aria-describedby");note?.remove();return;}
    if(!note){note=document.createElement("span");note.id=id;note.className="field-error";note.setAttribute("aria-hidden","true");field.after(note);}
    note.textContent=message;field.setAttribute("aria-invalid","true");field.setAttribute("aria-describedby",id);
  }
  function readyOrder() {
    const lines=cartLines();if(!lines.length)return null;
    const form=$("checkout");
    cleanPhone();
    let first=null;
    for(const field of [...$("lines").querySelectorAll("select"),...form.querySelectorAll("input:not(:disabled),select:not(:disabled),textarea:not(:disabled)")]){
      const bad=(field.required&&!field.value.trim())||!field.validity.valid;
      markField(field,bad?errorText(field):"");
      if(bad)first??=field;
    }
    if(first){first.focus();return null;}
    const customer=Object.fromEntries(new FormData(form));
    if(customer.country==="outside"){customer.country=customer.otherCountry;customer.state=customer.internationalState;}
    const fingerprint=JSON.stringify({lines,customer});
    if(orderCache?.fingerprint===fingerprint)return orderCache;
    const now=new Date(),id=orderId(now),when=now.toLocaleString("en-IN",{timeZone:"Asia/Kolkata",dateStyle:"medium",timeStyle:"short"});
    orderCache={fingerprint,id,text:buildOrderText(lines,customer,id,when),customer};return orderCache;
  }
  function sendWhatsApp(e) {
    e.preventDefault();const order=readyOrder();if(!order)return;
    const url=`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(order.text)}`;
    handoffText=order.text;window.open(url,"_blank","noopener,noreferrer");
    $("status").textContent="";hideUndo();
    let handoff=$("handoff");if(!handoff){handoff=document.createElement("section");handoff.id="handoff";handoff.className="handoff";$("cart-scroll").append(handoff);}
    handoff.innerHTML=`${icon("chat")}<h3 tabindex="-1">One last step, ${esc(oneLine(order.customer.name).split(" ")[0])}.</h3><p>Tap <strong>Send</strong> in WhatsApp. We’ll reply with delivery costs, the final total and our UPI payment details.</p><p class="fine">Request ${order.id} · ${money(cartTotal(linesForOrder()))} before delivery</p><a class="btn btn-green" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Open WhatsApp again</a><p class="fine">WhatsApp not opening? Copy your order and send it to +${WHATSAPP_NUMBER.slice(0,2)} ${WHATSAPP_NUMBER.slice(2,7)} ${WHATSAPP_NUMBER.slice(7)}.</p><button class="text-link" type="button" data-copy-handoff>Copy order</button><button class="text-link" type="button" data-sent>I sent it, clear bag</button><button class="text-link" type="button" data-back-bag>Back to your bag</button><p class="fine" id="handoff-status" role="status"></p><p class="fine">Your order is confirmed after we verify payment in the chat.</p>`;
    handoff.hidden=false;$("checkout").hidden=true;$("lines").hidden=true;$("cart-scroll").scrollTop=0;handoff.querySelector("h3").focus({preventScroll:true});
  }
  const linesForOrder=()=>cartLines();
  async function copyHandoff(){
    try{await navigator.clipboard.writeText(handoffText);$("handoff-status").textContent="Order copied.";}
    catch{const field=document.createElement("textarea");field.className="order-copy-text";field.readOnly=true;field.rows=8;field.setAttribute("aria-label","Your order text, ready to copy");field.value=handoffText;$("handoff-status").textContent="Select and copy your order below.";$("handoff-status").after(field);field.focus();field.select();}
  }
  function clearBag(){
    cart={};saveCart();hideUndo();renderCart();PRODUCTS.forEach(p=>renderActions(p.id));showBagState();
    $("cart-empty").querySelector("button").focus();
  }
  async function copyOrder(){const order=readyOrder();if(!order)return;try{await navigator.clipboard.writeText(order.text);$("status").textContent="Order copied. Paste the details into your Instagram or Facebook chat.";$("manual-copy")?.remove();}catch{$("status").textContent="Select and copy your order below, then paste it into your Instagram or Facebook chat.";let field=$("manual-copy");if(!field){field=document.createElement("textarea");field.id="manual-copy";field.className="order-copy-text";field.readOnly=true;field.rows=8;field.setAttribute("aria-label","Your order text, ready to copy");$("status").after(field);}field.value=order.text;field.focus();field.select();}$("copy-links").hidden=false;}
  function showBag(){if($("detail").open)$("detail").close();$("handoff")?.setAttribute("hidden","");$("lines").hidden=false;$("checkout").hidden=!cartLines().length;$("status").textContent="";if($("cart").open)$("cart-title").focus();else $("cart").showModal();}

  function syncDestination(){
    const outside=$("country").value==="outside";
    $("india-state-wrap").hidden=outside;$("state").disabled=outside;$("state").required=!outside;
    $("pin-wrap").hidden=outside;$("pin").disabled=outside;$("pin").required=!outside;
    for(const [wrap,id] of [["other-country-wrap","other-country"],["international-state-wrap","international-state"]]){$(wrap).hidden=!outside;$(id).disabled=!outside;$(id).required=outside;}
    $("phone").pattern=outside?"\\+[1-9][0-9]{7,14}":"[6-9][0-9]{9}";$("phone").maxLength=24;$("phone").inputMode=outside?"tel":"numeric";
    $("phone").placeholder=outside?"e.g. +971501234567":"10-digit mobile";$("phone").title=outside?"Enter + and your country code, then your number":"Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9";
    for(const id of ["phone","state","pin","other-country","international-state"])markField($(id),"");orderCache=null;
  }
  $("state").innerHTML='<option value="">Select your state</option>'+[["States",INDIA_STATES],["Union territories",INDIA_UNION_TERRITORIES]].map(([label,states])=>`<optgroup label="${label}">${states.map(state=>`<option value="${esc(state)}">${esc(state)}</option>`).join("")}</optgroup>`).join("");
  // Delivery details survive a reload in this tab only (switching to WhatsApp can reload the page).
  const DRAFT_KEY="fairys-organic-details";
  const saveDraft=()=>{try{sessionStorage.setItem(DRAFT_KEY,JSON.stringify(Object.fromEntries(new FormData($("checkout")))));}catch{}};
  try{for(const [key,value] of Object.entries(JSON.parse(sessionStorage.getItem(DRAFT_KEY))||{})){const field=$("checkout").elements.namedItem(key);if(field&&typeof value==="string")field.value=value;}}catch{}
  syncDestination();$("country").addEventListener("change",syncDestination);
  $("phone").addEventListener("change",()=>{cleanPhone();orderCache=null;});
  for(const type of ["input","change"]){
    $("cart").addEventListener(type,e=>{if(e.target.hasAttribute("aria-invalid"))markField(e.target,"");});
    $("checkout").addEventListener(type,saveDraft);
  }
  $("cart").addEventListener("close",hideUndo);
  renderCats();renderMenu();renderGrid();renderMarket();renderCombos();renderCart();renderActions("kajal");$("year").textContent=new Date().getFullYear();
  new ResizeObserver(placeMarketSpots).observe($("market"));window.addEventListener("resize",placeMarketSpots,{passive:true});$("market-backdrop").addEventListener("load",placeMarketSpots);
  document.querySelectorAll('a[href*="instagram.com/"]').forEach(a=>a.href=INSTAGRAM_URL);
  renderInstagram();
  // Phone category row: arrows show there is more to swipe.
  const catArrows=[...document.querySelectorAll("[data-cats]")];
  const syncCatArrows=()=>{const row=$("cats"),max=row.scrollWidth-row.clientWidth;catArrows.forEach(b=>b.disabled=b.dataset.cats<0?row.scrollLeft<=1:row.scrollLeft>=max-1);};
  catArrows.forEach(b=>b.addEventListener("click",()=>$("cats").scrollBy({left:Number(b.dataset.cats)*$("cats").clientWidth,behavior:reduced()?"instant":"smooth"})));
  $("cats").addEventListener("scroll",syncCatArrows,{passive:true});new ResizeObserver(syncCatArrows).observe($("cats"));syncCatArrows();
  $("announcement").textContent=SHOP_INFO.announcement;
  document.querySelectorAll('[data-facebook], #facebook-order-link').forEach(a=>{a.hidden=!FACEBOOK_URL;if(FACEBOOK_URL)a.href=FACEBOOK_URL;});
  document.querySelectorAll(".shipping-note").forEach(el=>el.textContent=SHOP_INFO.shipping);
  $("story-title").textContent=SHOP_INFO.storyTitle;$("story-paragraphs").innerHTML=SHOP_INFO.story.map(p=>`<p>${esc(p)}</p>`).join("");document.querySelector(".cause-note p").textContent=SHOP_INFO.socialMessage;
  $("product-wall").addEventListener("pointerover",e=>{const button=e.target.closest("[data-market-id]");if(button&&!button.contains(e.relatedTarget)){clearMarketClose();selectMarketProduct(button.dataset.marketId,true);}});
  $("product-wall").addEventListener("pointerout",e=>{const button=e.target.closest("[data-market-id]");if(button&&!button.contains(e.relatedTarget))scheduleMarketClose();});
  $("product-wall").addEventListener("focusin",e=>{const button=e.target.closest("[data-market-id]");if(button&&!skipFocusOpen){clearMarketClose();selectMarketProduct(button.dataset.marketId,true);}});
  $("product-wall").addEventListener("focusout",e=>{if(!$("product-wall").contains(e.relatedTarget)&&!$("market-ad").contains(e.relatedTarget))scheduleMarketClose();});
  $("market-ad").addEventListener("pointerenter",clearMarketClose);
  $("market-ad").addEventListener("pointerleave",e=>{if(!$("product-wall").contains(e.relatedTarget))scheduleMarketClose();});
  $("market-ad").addEventListener("focusin",clearMarketClose);
  $("market-ad").addEventListener("focusout",e=>{if(!$("market-ad").contains(e.relatedTarget)&&!$("product-wall").contains(e.relatedTarget))scheduleMarketClose();});
  $("product-wall").addEventListener("keydown",e=>{if(e.key!=="ArrowRight"&&e.key!=="ArrowLeft")return;e.preventDefault();stepMarket(e.key==="ArrowRight"?1:-1,true);});
  document.addEventListener("click",e=>{
    const hit=s=>e.target.closest(s);let b;
    if($("market-ad").classList.contains("is-open")&&!hit("[data-market-id]")&&!hit("#market-ad")){marketPinned=false;marketPinnedId=null;clearMarketClose();setMarketScroll(false);}
    if((b=hit("[data-add]"))){const r=b.getBoundingClientRect(),p=byId(b.dataset.add);setQty(p.id,1,e);flyToCart(r,p.accent||"#5f9b3d");toast(p.name+" added to your bag");}
    else if((b=hit("[data-step]")))setQty(b.dataset.id,qtyOf(b.dataset.id)+Number(b.dataset.step),e);
    else if((b=hit("[data-remove]")))setQty(b.dataset.remove,0,e);
    else if((b=hit("[data-market-id]"))){const id=b.dataset.marketId;clearMarketClose();if(e.detail===0){marketPinned=true;marketPinnedId=id;marketOpener=b;selectMarketProduct(id,true);setTimeout(()=>$("market-actions").querySelector("button")?.focus({preventScroll:true}),60);}else if(marketPinned&&id===marketPinnedId){marketPinned=false;marketPinnedId=null;setMarketScroll(false);}else{marketPinned=true;marketPinnedId=id;selectMarketProduct(id,true);}}
    else if((b=hit("[data-market-open]"))){marketPinned=true;marketPinnedId=b.dataset.marketOpen;selectMarketProduct(b.dataset.marketOpen,true);}
    else if((b=hit("[data-market-variant]")))selectMarketProduct(b.dataset.marketVariant,true);
    else if(hit("[data-market-toggle]")){marketPinned=false;marketPinnedId=null;clearMarketClose();setMarketScroll(false);}
    else if((b=hit("[data-market-step]")))stepMarket(Number(b.dataset.marketStep));
    else if((b=hit("[data-open]")))openDetail(b.dataset.open);
    else if((b=hit("[data-product-card]")))openDetail(b.dataset.productCard);
    else if((b=hit("[data-cat]"))){if($("menu").open)$("menu").close();chooseCategory(b.dataset.cat);}
    else if((b=hit("[data-goto]")))chooseCategory(b.dataset.goto,false);
    else if(hit("[data-reset-shop]"))chooseCategory("all",false);
    else if((b=hit("[data-menu-link]"))){e.preventDefault();$("menu").close();scrollTo(document.querySelector(b.getAttribute("href")));}
    else if(hit("[data-open-menu]"))$("menu").showModal();
    else if(hit("[data-open-cart], [data-detail-cart]"))showBag();
    else if(hit("[data-continue-shopping]")){$("cart").close();chooseCategory("all",false);scrollTo($("shop"));}
    else if(hit("[data-back-bag]"))showBag();
    else if(hit("[data-copy-handoff]"))copyHandoff();
    else if(hit("[data-sent]"))clearBag();
    else if(hit("[data-undo]"))undoRemove();
    else if(hit("[data-privacy]"))$("privacy").showModal();
    else if(hit("[data-close]"))hit("dialog").close();
  });
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("market-ad").classList.contains("is-open")){const inside=$("market-ad").contains(document.activeElement);marketPinned=false;marketPinnedId=null;clearMarketClose();setMarketScroll(false);if(inside&&marketOpener){skipFocusOpen=true;marketOpener.focus({preventScroll:true});skipFocusOpen=false;}}});
  $("sort").addEventListener("change",e=>{sort=e.target.value;renderGrid();});
  $("lines").addEventListener("change",e=>{const id=e.target.dataset.choice;if(!id||!cart[id])return;cart[id].choices[Number(e.target.dataset.index)]=e.target.value;cart[id].note=cart[id].choices.map(x=>byId(x)?.name||"").filter(Boolean).join(", ");saveCart();});
  $("checkout").addEventListener("input",()=>{orderCache=null;});
  $("checkout").addEventListener("submit",sendWhatsApp);$("copy").addEventListener("click",copyOrder);
  document.querySelectorAll("dialog").forEach(d=>{let outside=false;d.addEventListener("pointerdown",e=>{const r=d.getBoundingClientRect();outside=e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom;});d.addEventListener("click",e=>{if(e.target===d&&outside)d.close();outside=false;});});
  document.addEventListener("pointerdown",e=>{const b=e.target.closest(".btn,.btn-add");if(!b||reduced())return;const r=b.getBoundingClientRect(),size=Math.max(r.width,r.height)*2;const span=document.createElement("span");span.className="ripple";span.style.cssText=`width:${size}px;height:${size}px;left:${e.clientX-r.left-size/2}px;top:${e.clientY-r.top-size/2}px`;b.append(span);setTimeout(()=>span.remove(),650);});
  window.addEventListener("storage",e=>{if(e.key!==CART_KEY&&e.key!==null)return;try{cart=normalizeCart(JSON.parse(localStorage.getItem(CART_KEY)));}catch{cart={};}orderCache=null;renderCart();PRODUCTS.forEach(p=>renderActions(p.id));if($("handoff"))showBagState();});
  function showBagState(){$("handoff").hidden=true;$("lines").hidden=false;$("checkout").hidden=!cartLines().length;}
}
if(typeof document!=="undefined")init();
if(typeof module!=="undefined"&&module.exports)module.exports={indiaPhone,intlPhone,buildOrderText,orderId,normalizeCart,cartTotal};
