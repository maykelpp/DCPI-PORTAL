(() => {
"use strict";
const API="https://dcpi-downloader-api.onrender.com", $=id=>document.getElementById(id), form=$("unifiedForm");
let analyzed={url:"",engine:"",data:null};
const HISTORY_KEY="dcpi_download_history_v1", SOUND_KEY="dcpi_downloader_sound_v1";
function readHistory(){try{return JSON.parse(localStorage.getItem(HISTORY_KEY)||"[]").slice(0,100);}catch{return [];}}
function saveHistory(item){const rows=readHistory();rows.unshift(item);localStorage.setItem(HISTORY_KEY,JSON.stringify(rows.slice(0,100)));renderHistory();}
function renderHistory(){const root=$("historyList");if(!root)return;root.replaceChildren();const rows=readHistory();if(!rows.length){const p=document.createElement("p");p.className="dl-empty";p.textContent="Todavía no hay descargas guardadas en este dispositivo.";root.append(p);return;}rows.forEach(row=>{const el=document.createElement("article");el.className="dl-history-item";const info=document.createElement("div"),title=document.createElement("strong"),meta=document.createElement("small"),a=document.createElement("a");title.textContent=row.title||"Descarga";meta.textContent=(row.platform||"Media")+" · "+(row.format||"archivo")+" · "+new Date(row.date).toLocaleString("es-EC");a.href=row.url;a.target="_blank";a.rel="noopener noreferrer";a.textContent="Abrir enlace ↗";info.append(title,meta);el.append(info,a);root.append(el);});}
renderHistory();
function exportHistoryCSV(){
 const rows=readHistory();
 if(!rows.length){status("No hay historial para exportar.","error");return;}
 const quote=v=>'"'+String(v??"").replace(/"/g,'""')+'"';
 const columns=["title","platform","format","date","file","url"];
 const csv=[columns.join(","),...rows.map(row=>columns.map(key=>quote(row[key])).join(","))].join("\\r\\n");
 const blob=new Blob(["\\uFEFF",csv],{type:"text/csv;charset=utf-8"});
 const url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download="dcpi-historial.csv";document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
 status("Historial exportado en formato CSV.","success");
}
$("exportHistory")?.addEventListener("click",exportHistoryCSV);
function playNoticeSound(){
 try{
  const AudioCtx=window.AudioContext||window.webkitAudioContext;
  if(!AudioCtx)return;
  const ctx=new AudioCtx(),osc=ctx.createOscillator(),gain=ctx.createGain();
  osc.type="sine";osc.frequency.setValueAtTime(740,ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(1040,ctx.currentTime+0.13);
  gain.gain.setValueAtTime(0.0001,ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.12,ctx.currentTime+0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001,ctx.currentTime+0.42);
  osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+0.44);
  osc.onended=()=>ctx.close();
 }catch(error){/* El navegador puede bloquear audio o no ofrecer Web Audio. */}
}
const soundButton=$("soundToggle");
function syncSoundButton(){
 const enabled=localStorage.getItem(SOUND_KEY)==="1";
 if(soundButton){soundButton.textContent=enabled?"Aviso sonoro activado":"Activar aviso sonoro";soundButton.setAttribute("aria-pressed",String(enabled));}
}
syncSoundButton();
soundButton?.addEventListener("click",()=>{
 const enabled=localStorage.getItem(SOUND_KEY)==="1";
 if(enabled){localStorage.removeItem(SOUND_KEY);syncSoundButton();status("Aviso sonoro desactivado.","success");}
 else{localStorage.setItem(SOUND_KEY,"1");syncSoundButton();playNoticeSound();status("Aviso sonoro activado. Sonará al finalizar una descarga mientras esta página esté abierta.","success");}
});
$("scrollTop")?.addEventListener("click",()=>window.scrollTo({top:0,behavior:"smooth"}));
$("clearInput")?.addEventListener("click",()=>{
 $("mediaUrl").value="";analyzed={url:"",engine:"",data:null};reset();status("Enlace limpiado. Puedes analizar otro contenido.");
 $("mediaUrl").focus();
});
function status(m,s=""){const e=$("status");e.textContent=m;e.dataset.state=s;}
function isTikTok(u){try{const h=new URL(u).hostname.toLowerCase();return h==="tiktok.com"||h.endsWith(".tiktok.com");}catch{return false;}}
function duration(v){const n=Number(v);return Number.isFinite(n)&&n>=0?Math.floor(n/60)+":"+String(Math.floor(n%60)).padStart(2,"0"):"Duración no disponible";}
function number(v){const n=Number(v);return Number.isFinite(n)&&n>=0?new Intl.NumberFormat("es-EC",{notation:n>=10000?"compact":"standard",maximumFractionDigits:1}).format(n):"—";}
function stat(l,v){const n=document.createElement("span"),b=document.createElement("b"),s=document.createElement("small");b.textContent=v;s.textContent=l;n.append(b,s);$("stats").append(n);}
function link(l,u){if(!u)return;const a=document.createElement("a");a.href=u;a.target="_blank";a.rel="noopener noreferrer";a.textContent=l+" ↗";$("directLinks").append(a);}
function preview(u){const v=$("previewVideo");if(!u){v.pause();v.removeAttribute("src");v.load();v.hidden=true;return;}v.src=u;v.hidden=false;v.load();}
function hideProgress(){const p=$("downloadProgress");p.hidden=true;$("progressFill").style.width="0%";$("progressText").textContent="";$("progressPercent").textContent="0%";}
function reset(){$("result").hidden=true;$("detection").hidden=true;$("stats").replaceChildren();$("directLinks").replaceChildren();$("photoGrid").replaceChildren();$("authorBlock").hidden=true;$("cover").hidden=true;preview("");$("music").hidden=true;$("formatWrap").hidden=false;$("downloadBtn").hidden=false;hideProgress();}
function detect(n,e,i){$("detection").hidden=false;$("platformName").textContent=n;$("engineName").textContent=e;$("detectIcon").textContent=i;}
function renderTikTok(d){
 detect("TikTok","TIKWM API","TT");$("mediaTitle").textContent=d.title||"TikTok";$("mediaMeta").textContent=duration(d.duration)+" · "+(d.width&&d.height?d.width+" × "+d.height:"Video o publicación");
 if(d.cover){$("cover").src=d.cover;$("cover").hidden=false;}if(d.media_type==="photos"){preview("");status("Publicación de fotos: puedes verlas en la galería inferior.","success");}else{preview(API+"/api/tiktok/preview?url="+encodeURIComponent(analyzed.url));}
 if(d.author?.nickname||d.author?.unique_id){$("authorBlock").hidden=false;$("authorName").textContent=d.author.nickname||"Creador";$("authorHandle").textContent=d.author.unique_id?"@"+d.author.unique_id:"TikTok";if(d.author.avatar)$("avatar").src=d.author.avatar;}
 stat("Vistas",number(d.play_count));stat("Me gusta",number(d.digg_count));stat("Comentarios",number(d.comment_count));stat("Compartidos",number(d.share_count));stat("Duración",duration(d.duration));
 if(d.music?.title){$("music").hidden=false;$("music").textContent="♫ "+d.music.title+" — "+(d.music.author||"Audio original");}
 if(d.images?.length){$("photoGrid").hidden=false;d.images.slice(0,12).forEach(u=>{const im=document.createElement("img");im.src=u;im.alt="Foto de la publicación";im.loading="lazy";$("photoGrid").append(im);});}
 link("Video HD sin marca de agua",d.media?.hd);link("Video sin marca de agua",d.media?.no_watermark);link("Video con marca de agua",d.media?.watermark);link("Audio",d.music?.play);(d.images||[]).slice(0,12).forEach((u,i)=>link("Foto "+(i+1),u));
 $("formatWrap").hidden=true;$("downloadBtn").hidden=false;$("result").hidden=false;
}
function renderOther(d){detect(d.extractor||"Plataforma compatible","YT-DLP ENGINE","DC");$("mediaTitle").textContent=d.title||"Contenido detectado";$("mediaMeta").textContent=duration(d.duration)+" · "+(d.formats_count||0)+" formatos detectados";if(d.thumbnail){$("cover").src=d.thumbnail;$("cover").hidden=false;}preview(d.preview_url);$("result").hidden=false;}

$("commentsBtn").addEventListener("click",async()=>{
 if(!analyzed.url)return;
 const btn=$("commentsBtn"),panel=$("commentsPanel");panel.hidden=false;
 $("commentsList").replaceChildren();$("commentsMessage").textContent="Consultando comentarios públicos disponibles…";
 btn.disabled=true;btn.textContent="Consultando…";
 try{
  const r=await fetch(API+"/api/comments",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:analyzed.url})});
  const d=await r.json();if(!r.ok||!d.ok)throw Error(d.error||"No se pudieron obtener comentarios.");
  $("commentsCount").textContent=String(d.count||0);
  $("commentsMessage").textContent=d.count?("Se muestran hasta 50 comentarios proporcionados por el extractor."): (d.message||"No hay comentarios disponibles para esta publicación.");
  (d.comments||[]).forEach(c=>{const card=document.createElement("article");card.className="dl-comment";const author=document.createElement("strong"),body=document.createElement("p");author.textContent=c.author||"Usuario";body.textContent=c.text||"";card.append(author,body);$("commentsList").append(card);});
 }catch(e){$("commentsMessage").textContent=e.message||"La plataforma no permitió consultar los comentarios.";$("commentsCount").textContent="—";}
 finally{btn.disabled=false;btn.textContent="Actualizar comentarios";}
});
$("clearHistory").addEventListener("click",()=>{localStorage.removeItem(HISTORY_KEY);renderHistory();});

$("previewVideo").addEventListener("error",()=>{if(! $("previewVideo").hidden)status("TikTok no permitió reproducir la vista previa de este enlace. Aún puedes intentar descargarlo.","error");});
form.addEventListener("submit",async e=>{e.preventDefault();const url=$("mediaUrl").value.trim();if(!url)return;reset();analyzed={url:"",engine:"",data:null};$("analyzeBtn").disabled=true;$("analyzeBtn").textContent="Analizando...";status("Detectando plataforma y preparando la vista previa…","loading");try{const tt=isTikTok(url),r=await fetch(API+(tt?"/api/tiktok/info":"/api/info"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url})}),d=await r.json();if(!r.ok||!d.ok)throw Error(d.error||"No se pudo analizar el enlace.");analyzed={url,engine:tt?"tikwm":"ytdlp",data:d};tt?renderTikTok(d):renderOther(d);status("Vista previa lista. Reproduce el contenido y selecciona el formato antes de descargar.","success");}catch(e){status(e.message||"Error de conexión con el servidor.","error");}finally{$("analyzeBtn").disabled=false;$("analyzeBtn").innerHTML='Analizar <span>⌕</span>';}}); 
$("downloadBtn").addEventListener("click",async()=>{if(!analyzed.url)return;const b=$("downloadBtn");b.disabled=true;b.textContent="Descargando…";$("downloadProgress").hidden=false;$("progressFill").style.width="0%";$("progressPercent").textContent="0%";$("progressText").textContent="Esperando archivo del servidor…";status("El servidor está preparando el archivo. La barra mostrará el avance de recepción.","loading");try{const r=await fetch(API+"/api/download",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:analyzed.url,format:$("format").value})}),ct=r.headers.get("content-type")||"";if(!r.ok||ct.includes("application/json")){const d=await r.json();throw Error(d.error||"No se pudo preparar el archivo.");}const total=Number(r.headers.get("content-length"))||0,reader=r.body?.getReader();let received=0,chunks=[];if(reader){while(true){const x=await reader.read();if(x.done)break;chunks.push(x.value);received+=x.value.length;if(total){const pct=Math.min(100,received/total*100);$("progressFill").style.width=pct+"%";$("progressPercent").textContent=Math.round(pct)+"%";$("progressText").textContent=bytes(received)+" de "+bytes(total);}else{$("progressPercent").textContent="…";$("progressText").textContent=bytes(received)+" recibidos · tamaño total no informado";}}}else{const bl=await r.blob();chunks=[bl];received=bl.size;}const blob=new Blob(chunks,{type:ct||"application/octet-stream"}),cd=r.headers.get("content-disposition")||"",m=cd.match(/filename\*=UTF-8''([^;]+)|filename="?([^";]+)"?/i);let name="dcpi-descarga";try{if(m)name=decodeURIComponent(m[1]||m[2]);}catch{}const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);$("progressFill").style.width="100%";$("progressPercent").textContent="100%";$("progressText").textContent=bytes(received)+" · Archivo recibido";let addedToLibrary=false;try{addedToLibrary=await saveToMusicLibrary(blob,{title:analyzed.data?.title||name,filename:name,sourceUrl:analyzed.url,platform:analyzed.engine==="tikwm"?"TikTok":(analyzed.data?.extractor||"Media")});}catch(libraryError){console.warn("No se pudo guardar en DCPI Music:",libraryError);}saveHistory({title:analyzed.data?.title||name,platform:analyzed.engine==="tikwm"?"TikTok":(analyzed.data?.extractor||"Media"),format:$("format").value.toUpperCase(),date:new Date().toISOString(),url:analyzed.url,file:name,downloaded:true});status(addedToLibrary?"Audio descargado y añadido a la Biblioteca de DCPI Music. También está en Descargas.":"Archivo descargado. Se guardó en Descargas e historial; la biblioteca de música no pudo recibirlo o no corresponde a audio.", "success");if(localStorage.getItem(SOUND_KEY)==="1")playNoticeSound();}catch(e){hideProgress();status(e.message||"Error durante la descarga.","error");}finally{b.disabled=false;b.innerHTML='Descargar <span>↓</span>';}}); 
async function saveToMusicLibrary(blob,meta){
 const db=await new Promise((resolve,reject)=>{
  const req=indexedDB.open("dcpi-music-v3",1);
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains("tracks"))req.result.createObjectStore("tracks",{keyPath:"id"});};
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
 });
 const id=crypto.randomUUID?crypto.randomUUID():"download-"+Date.now()+"-"+Math.random().toString(16).slice(2);
 const ext=(meta.filename.split(".").pop()||"").toLowerCase();
 const isAudio=blob.type.startsWith("audio/")||["mp3","m4a","aac","ogg","opus","wav","flac"].includes(ext);
 if(!isAudio){db.close();return false;}
 const item={id,name:(meta.title||meta.filename).replace(/\\.[^.]+$/,""),filename:meta.filename,size:blob.size,type:blob.type||"audio/mpeg",blob,duration:0,artist:"Descarga · "+(meta.platform||"Media"),album:"Descargas DCPI",downloaded:true,sourceUrl:meta.sourceUrl,createdAt:new Date().toISOString()};
 await new Promise((resolve,reject)=>{const tx=db.transaction("tracks","readwrite");tx.objectStore("tracks").put(item);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});
 db.close();
 try{const channel=new BroadcastChannel("dcpi-music-library");channel.postMessage({type:"track-added",id});channel.close();}catch(e){}
 return item;
}
function bytes(n){const units=["B","KB","MB","GB"];let i=0;while(n>=1024&&i<3){n/=1024;i++;}return n.toFixed(i?1:0)+" "+units[i];}
})();