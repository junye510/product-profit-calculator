const $=id=>document.getElementById(id);
const KEY="productProfitHistoryV2";
const SETTINGS_KEY="productProfitSettingsV5";
const LAST_BACKUP_KEY="productProfitLastBackupV5";
const round2=n=>Math.round((Number(n)+Number.EPSILON)*100)/100;
function safeSet(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}}
function getHistory(){try{const a=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(a)?a.filter(x=>x&&typeof x==="object"):[]}catch(e){return[]}}
function setHistory(a){if(!safeSet(KEY,JSON.stringify(a))){alert(tr("saveFailed"));return false}return true}
function getSettings(){try{return JSON.parse(localStorage.getItem(SETTINGS_KEY)||'{"threshold":10}')||{threshold:10}}catch(e){return{threshold:10}}}
