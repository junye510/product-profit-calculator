let latest=null;
function getInput(){
 if(["cost","price","shipping","fee","other","quantity"].some(id=>$(id).value.trim()==="")){alert(tr("emptyField"));return null}
 const d={name:$("name").value.trim(),cost:Number($("cost").value),price:Number($("price").value),shipping:Number($("shipping").value),fee:Number($("fee").value),other:Number($("other").value),quantity:Number($("quantity").value)};
 if(!d.name){alert(tr("fill"));return null}
 if([d.cost,d.price,d.shipping,d.fee,d.other,d.quantity].some(v=>!Number.isFinite(v)||v<0)||d.quantity<1||!Number.isInteger(d.quantity)||d.fee>100){alert(tr("invalid"));return null}
 if(d.price===0){alert(tr("priceZero"));return null}
 return d;
}
function calculate(){
 const d=getInput();if(!d)return null;
 const feeMoney=round2(d.price*d.fee/100);
 const profit=round2(d.price-d.cost-d.shipping-d.other-feeMoney);
 const total=round2(profit*d.quantity);
 const rate=round2(profit/d.price*100);
 latest={...d,feeMoney,profit,total,rate,date:new Date().toISOString(),displayDate:new Date().toLocaleString()};
 $("unit").textContent=money(profit);$("total").textContent=money(total);$("rate").textContent=rate.toFixed(2)+"%";$("feeResult").textContent=money(feeMoney);
 $("unit").style.color=profit>=0?"#07834f":"#dc3545";
 $("message").textContent=profit>=0?tr("good"):tr("loss");
 const threshold=Number(getSettings().threshold);
 const box=$("alertBox");
 if(!Number.isFinite(threshold)){box.className="notice";box.textContent=tr("alertUnset")}
 else if(rate<threshold){box.className="notice warn";box.textContent=tr("low")+" ("+rate.toFixed(2)+"% < "+threshold.toFixed(2)+"%)"}
 else{box.className="notice ok";box.textContent=tr("ok")+" ("+rate.toFixed(2)+"%)"}
 return latest;
}
function saveRecord(){
 const r=calculate();if(!r)return;
 const h=getHistory();h.unshift({...r,id:Date.now()+"_"+Math.random().toString(36).slice(2)});
 if(!setHistory(h))return;
 renderAll();alert(tr("saved"));
}
function escapeHTML(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function validDate(x){const d=new Date(x.date||x.displayDate||"");return Number.isNaN(d.getTime())?null:d}
function filteredHistory(){
 const h=getHistory(),from=$("fromDate").value,to=$("toDate").value;
 if(from&&to&&from>to)return null;
 return h.filter(x=>{const d=validDate(x);if(!d)return !from&&!to;const day=d.toISOString().slice(0,10);return(!from||day>=from)&&(!to||day<=to)});
}
function renderStats(h){
 const sales=round2(h.reduce((s,x)=>s+(Number(x.price)||0)*(Number(x.quantity)||0),0));
 const profit=round2(h.reduce((s,x)=>s+(Number(x.total)||0),0));
 const qty=h.reduce((s,x)=>s+(Number(x.quantity)||0),0);
 $("sales").textContent=money(sales);$("profitStat").textContent=money(profit);$("items").textContent=qty;$("records").textContent=h.length;
 $("profitStat").style.color=profit<0?"#dc3545":"#07834f";
}
function renderAnalysis(h){
 const sales=round2(h.reduce((s,x)=>s+(Number(x.price)||0)*(Number(x.quantity)||0),0));
 const profit=round2(h.reduce((s,x)=>s+(Number(x.total)||0),0));
 const qty=h.reduce((s,x)=>s+(Number(x.quantity)||0),0);
 const margin=h.length?round2(h.reduce((s,x)=>s+(Number(x.rate)||0),0)/h.length):0;
 $("filteredSales").textContent=money(sales);$("filteredProfit").textContent=money(profit);$("filteredQty").textContent=qty;$("avgRate").textContent=margin.toFixed(2)+"%";
 const data=h.slice(0,10).reverse(),max=Math.max(1,...data.map(x=>Math.abs(Number(x.total)||0)));
 $("chart").innerHTML=data.length?data.map(x=>{const v=Number(x.total)||0,ht=Math.max(3,Math.abs(v)/max*125);const d=validDate(x);return '<div class="barbox"><div class="bar" style="height:'+ht+'px;background:'+(v<0?'#dc7777':'#3b82f6')+'"></div><div class="bartext">'+(d?d.toLocaleDateString():"—")+'</div></div>'}).join(""):'<div class="empty">'+tr("empty")+'</div>';
}
function renderRanking(h){
 const map={};h.forEach(x=>{const n=String(x.name||"").trim()||"—";if(!map[n])map[n]={name:n,profit:0,qty:0,sales:0};map[n].profit+=Number(x.total)||0;map[n].qty+=Number(x.quantity)||0;map[n].sales+=(Number(x.price)||0)*(Number(x.quantity)||0)});
 const a=Object.values(map).sort((x,y)=>y.profit-x.profit).slice(0,10);
 $("ranking").innerHTML=a.length?'<div class="tablewrap"><table><thead><tr><th>#</th><th>'+tr("name")+'</th><th>'+tr("profitRank")+'</th><th>'+tr("qtyWord")+'</th></tr></thead><tbody>'+a.map((x,i)=>'<tr><td>'+(i+1)+'</td><td>'+escapeHTML(x.name)+'</td><td style="color:'+(x.profit<0?'#dc3545':'#07834f')+'">'+money(x.profit)+'</td><td>'+x.qty+'</td></tr>').join("")+'</tbody></table></div>':'<div class="empty">'+tr("noRank")+'</div>';
}
function renderHistory(){
 const query=$("search").value.trim().toLowerCase();
 const h=getHistory().filter(x=>String(x.name||"").toLowerCase().includes(query));
 $("history").innerHTML=h.length?h.map(x=>{
 const d=validDate(x),date=d?d.toLocaleString():String(x.displayDate||x.date||"");
 const total=Number(x.total)||0;
 return '<div class="record"><div class="recordhead"><b>📦 '+escapeHTML(x.name||"—")+'</b><span class="pill '+(total<0?'loss':'')+'">'+money(total)+'</span></div><div class="detail">'+tr("date")+"："+escapeHTML(date)+'<br>'+tr("costWord")+"："+money(x.cost)+' · '+tr("priceWord")+"："+money(x.price)+'<br>'+tr("shipWord")+"："+money(x.shipping)+' · '+tr("fee")+"："+Number(x.fee||0)+'%<br>'+tr("qtyWord")+"："+(Number(x.quantity)||0)+' · '+tr("margin")+"："+(Number(x.rate)||0).toFixed(2)+'%</div><button class="dangerbtn" style="margin-top:9px" onclick="deleteRecord('+escapeHTML(JSON.stringify(String(x.id)))+')">'+tr("delete")+'</button></div>';
 }).join(""):'<div class="empty">'+(query?tr("noMatch"):tr("empty"))+'</div>';
}
function renderAll(){
 const all=getHistory(),filtered=filteredHistory();
 renderStats(all);
 if(filtered===null){$("chart").innerHTML='<div class="empty">'+tr("rangeErr")+'</div>';return}
 renderAnalysis(filtered);renderRanking(all);renderHistory();updateBackupNotice();
}
function deleteRecord(id){if(!confirm(tr("confirmDelete")))return;if(!setHistory(getHistory().filter(x=>String(x.id)!==String(id))))return;renderAll();alert(tr("deleted"))}
function clearHistory(){if(!confirm(tr("confirmClear")))return;localStorage.removeItem(KEY);renderAll();alert(tr("cleared"))}
function setRange(days){const end=new Date(),start=new Date();start.setDate(end.getDate()-days+1);$("fromDate").value=start.toISOString().slice(0,10);$("toDate").value=end.toISOString().slice(0,10);renderAll()}
function resetRange(){$("fromDate").value="";$("toDate").value="";renderAll()}
function csvCell(v){return '"'+String(v??"").replace(/"/g,'""')+'"'}
function downloadBlob(blob,name){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function exportCSV(){
 const h=getHistory();if(!h.length){alert(tr("csvEmpty"));return}
 const headers=["商品名称","成本","售价","快递费","手续费率","其他成本","数量","单件手续费","单件利润","总利润","利润率","日期"];
 const keys=["name","cost","price","shipping","fee","other","quantity","feeMoney","profit","total","rate","displayDate"];
 const rows=h.map(x=>keys.map(k=>csvCell(x[k])).join(","));
 downloadBlob(new Blob(["\uFEFF"+headers.join(",")+"\r\n"+rows.join("\r\n")],{type:"text/csv;charset=utf-8"}),"商品经营记录.csv");
}
function backupJSON(){
 const payload={app:"product-profit-calculator",version:5,exportedAt:new Date().toISOString(),history:getHistory(),settings:getSettings()};
 downloadBlob(new Blob([JSON.stringify(payload,null,2)],{type:"application/json;charset=utf-8"}),"商品经营数据备份.json");
 safeSet(LAST_BACKUP_KEY,new Date().toISOString());
 updateBackupNotice();
}
function updateBackupNotice(){
 const box=$("backupNotice");if(!box)return;
 if(!getHistory().length){box.className="notice";box.textContent=tr("backupHint");return}
 let last=null;try{last=localStorage.getItem(LAST_BACKUP_KEY)}catch(e){}
 const t=last?new Date(last).getTime():NaN;
 if(!Number.isFinite(t)||Date.now()-t>7*24*3600*1000){box.className="notice warn";box.textContent=tr("backupStale")}
 else{box.className="notice ok";box.textContent=tr("backupRecent").replace("{date}",new Date(t).toLocaleString())}
}
function restoreJSON(event){
 const file=event.target.files&&event.target.files[0];if(!file)return;
 if(!confirm(tr("restoreAsk"))){event.target.value="";return}
 const reader=new FileReader();
 reader.onload=()=>{
  try{
   const data=JSON.parse(reader.result);
   const arr=Array.isArray(data)?data:data.history;
   if(!Array.isArray(arr)){alert(tr("restoreEmpty"));return}
   const clean=arr.filter(x=>x&&typeof x==="object"&&typeof x.name==="string"&&Number.isFinite(Number(x.total)));
   if(!clean.length&&arr.length){alert(tr("restoreBad"));return}
   if(!setHistory(clean))return;
   if(data.settings&&Number.isFinite(Number(data.settings.threshold)))safeSet(SETTINGS_KEY,JSON.stringify({threshold:Math.max(0,Math.min(100,Number(data.settings.threshold)))}));
   loadSettings();renderAll();alert(tr("restoreDone"));
  }catch(e){alert(tr("restoreBad"))}
  finally{event.target.value=""}
 };
 reader.onerror=()=>{alert(tr("restoreBad"));event.target.value=""};
 reader.readAsText(file);
}
function saveSettings(){
 const v=Number($("threshold").value);
 if(!Number.isFinite(v)||v<0||v>100){alert(tr("invalid"));return}
 if(!safeSet(SETTINGS_KEY,JSON.stringify({threshold:v}))){alert(tr("saveFailed"));return}
 if(latest)calculate();else{$("alertBox").className="notice";$("alertBox").textContent=tr("thresholdSaved")}
 alert(tr("thresholdSaved"));
}
function loadSettings(){$("threshold").value=getSettings().threshold??10}
function toggleLang(){
 lang=lang==="zh"?"en":"zh";
 const map={subtitle:"subtitle",inputTitle:"input",nLabel:"name",qLabel:"quantity",cLabel:"cost",pLabel:"price",sLabel:"shipping",fLabel:"fee",oLabel:"other",calcBtn:"calc",saveBtn:"save",unitLabel:"unit",totalLabel:"total",rateLabel:"rate",feeLabel:"feeResult",overviewTitle:"overview",salesLabel:"sales",profitLabel:"profit",itemsLabel:"items",recordsLabel:"records",analysisTitle:"analysis",fromLabel:"from",toLabel:"to",weekBtn:"week",monthBtn:"month",allBtn:"all",filteredSalesLabel:"filteredSales",filteredProfitLabel:"filteredProfit",filteredQtyLabel:"filteredQty",avgLabel:"avg",trendTitle:"trend",productsTitle:"products",historyTitle:"history",searchLabel:"search",csvBtn:"csv",backupBtn:"backup",restoreBtn:"restore",clearBtn:"clear",settingsTitle:"settings",thresholdLabel:"threshold",settingsBtn:"settingsBtn",settingsHelp:"settingsHelp",footer:"footer",backupNotice:"backupHint",langBtn:"langBtn"};
 Object.entries(map).forEach(([id,k])=>{if(id==="totalLabel"||id==="rateLabel"||id==="feeLabel")$(id).firstChild.nodeValue=tr(k);else $(id).textContent=(id==="langBtn"?(lang==="zh"?"English":"中文"):tr(k))});
 $("name").placeholder=lang==="zh"?"例如：蓝牙耳机":"e.g. Bluetooth earbuds";
 $("search").placeholder=tr("searchHint");
 $("message").textContent=latest?(latest.profit>=0?tr("good"):tr("loss")):(lang==="zh"?"填写商品信息后点击计算":"Enter details and calculate");
 renderAll();
}
function init(){
 loadSettings();
 renderAll();
 $("name").placeholder="例如：蓝牙耳机";
 $("search").placeholder=tr("searchHint");
}
init();