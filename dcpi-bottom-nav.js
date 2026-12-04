/* DCPI global navigation — shared by every portal section */
(() => {
 "use strict";
 const items=[
  ["index.html","Inicio","⌂"],
  ["novedades.html","Novedades","◈"],
  ["dcpi.html","DCPI","◎"],
  ["descargas.html","Descargas","▦"],
  ["descargador.html","Descargar","↓"],
  ["musica.html","Music","♫"]
 ];
 const current=(location.pathname.split("/").pop()||"index.html").toLowerCase();
 const nav=document.createElement("nav");
 nav.className="dcpi-bottom-nav";
 nav.setAttribute("aria-label","Navegación principal");
 nav.innerHTML=items.map(([href,label,icon])=>{
  const active=current===href.toLowerCase();
  return '<a href="'+href+'"'+(active?' aria-current="page"':'')+'><span class="dcpi-nav-icon" aria-hidden="true">'+icon+'</span><span>'+label+'</span></a>';
 }).join("");
 document.body.append(nav);
})();
