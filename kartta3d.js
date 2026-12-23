/* 3D-tilannekuva. Kartta: MapLibre GL JS. Korkeusmalli: Terrain Tiles (AWS). Pohjakartta: OpenTopoMap. */
var Kartta3D=(function(){
"use strict";
var KANTA="https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.2/dist/";
var DEM="https://s3.amazonaws.com/elevation-tiles-prod/terrarium/";
var RAJAT=[6.45,45.6,7.45,46.2];
var VARIT={1:[204,255,102],2:[255,255,0],3:[255,153,0],4:[255,59,48],5:[196,18,26]};
var METSA=[1900,2200]; /* Italian bulletiinin metsänraja, arvio */
var TUNNUKSET=["FR","IT","CH"];
var lataus=null,tila={alueet:null,bulletiinit:null},rekisteroity=false;

function kirjasto(){
  if(window.maplibregl) return Promise.resolve();
  if(!lataus) lataus=new Promise(function(ok,ei){
    var l=document.createElement("link"); l.rel="stylesheet"; l.href=KANTA+"maplibre-gl.css"; l.crossOrigin="anonymous";
    l.integrity="sha384-uTttxo/aOKbdE5RlD/SPzSDoDmNvGlUYPjONi2MN/b7c9HPSvW07OIuyP7uL6jxK"; document.head.append(l);
    var s=document.createElement("script"); s.src=KANTA+"maplibre-gl.js"; s.crossOrigin="anonymous";
    s.integrity="sha384-X6kbdejl82fAIaiA17OIV7LfhWyT6rQvwuUjE6h1+vcrMM+DMjVkzy6lgHDrNksF";
    s.onload=ok; s.onerror=function(){lataus=null;ei(new Error("kirjasto"))}; document.head.append(s);
  });
  return lataus;
}
function kangas(n){var c=document.createElement("canvas");c.width=c.height=n;return c}

/* Riskitaso: jokaisen pisteen korkeus luetaan korkeusmallista ja väritetään sen maan bulletiinin mukaan */
function riskiruutu(p,keskeytys){
  var m=/^riski:\/\/(\d+)\/(\d+)\/(\d+)/.exec(p.url),z=+m[1],x=+m[2],yy=+m[3],N=256;
  return fetch(DEM+z+"/"+x+"/"+yy+".png",{signal:keskeytys.signal}).then(function(r){
    if(!r.ok) throw new Error("korkeusmalli "+r.status);
    return r.blob();
  }).then(function(b){return createImageBitmap(b,{colorSpaceConversion:"none",premultiplyAlpha:"none"})}).then(function(kuva){
    var c=kangas(N),g=c.getContext("2d",{willReadFrequently:true}); g.drawImage(kuva,0,0,N,N);
    var h=g.getImageData(0,0,N,N).data;
    /* Maiden alueet: yksi värikanava kullekin */
    var c2=kangas(N),g2=c2.getContext("2d",{willReadFrequently:true}),S=N*Math.pow(2,z);
    g2.globalCompositeOperation="lighter";
    tila.alueet.features.forEach(function(f){
      var i=TUNNUKSET.indexOf(f.properties.tunnus); if(i<0) return;
      g2.fillStyle=["#f00","#0f0","#00f"][i]; g2.beginPath();
      f.geometry.coordinates.forEach(function(mon){mon[0].forEach(function(q,k){
        var s=Math.sin(q[1]*Math.PI/180),px=(q[0]+180)/360*S-x*N,py=(0.5-Math.log((1+s)/(1-s))/(4*Math.PI))*S-yy*N;
        if(k) g2.lineTo(px,py); else g2.moveTo(px,py);
      }); g2.closePath()});
      g2.fill();
    });
    var a=g2.getImageData(0,0,N,N).data,ulos=g.createImageData(N,N),o=ulos.data;
    for(var j=0;j<o.length;j+=4){
      var i=a[j]>127?0:a[j+1]>127?1:a[j+2]>127?2:-1; if(i<0) continue;
      var b=tila.bulletiinit[TUNNUKSET[i]]; if(!b) continue;
      var m2=h[j]*256+h[j+1]+h[j+2]/256-32768,osa;
      if(typeof b.raja_m==="number") osa=m2>=b.raja_m?1:0;
      else osa=Math.max(0,Math.min(1,(m2-METSA[0])/(METSA[1]-METSA[0])));
      var ylla=VARIT[b.riski_ylla],alla=VARIT[b.riski_alla];
      if(!alla){ if(osa<0.5||!ylla) continue; alla=ylla }
      if(!ylla) continue;
      o[j]=alla[0]+(ylla[0]-alla[0])*osa; o[j+1]=alla[1]+(ylla[1]-alla[1])*osa; o[j+2]=alla[2]+(ylla[2]-alla[2])*osa; o[j+3]=255;
    }
    g.putImageData(ulos,0,0);
    return new Promise(function(ok,ei){c.toBlob(function(b){b?b.arrayBuffer().then(ok,ei):ei(new Error("kuva"))},"image/png")});
  }).then(function(d){return {data:d}});
}

var ILMAN=["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"];
function asteet(t){return typeof t.asteet==="number"?t.asteet:ILMAN.indexOf(t.suunta)*22.5}
function onLuku(n){return typeof n==="number"&&isFinite(n)}
function el(tagi,luokka,lapset){
  var e=document.createElement(tagi); if(luokka) e.className=luokka;
  [].concat(lapset||[]).forEach(function(l){if(l!==null&&l!==undefined&&l!=="") e.append(l)}); return e;
}
/* Nuoli makaa maaston pinnalla ja kääntyy kartan mukana. Pituus kasvaa tuulen mukana. */
/* Asteikot: sama väri kartalla ja selitteessä */
var ASTEIKOT={
  riski:{fi:"Lumivyöryriski",en:"Avalanche danger",luokat:[{vari:"#ccff66",fi:"1 vähäinen",en:"1 low"},{vari:"#ffff00",fi:"2 kohtalainen",en:"2 moderate"},{vari:"#ff9900",fi:"3 huomattava",en:"3 considerable"},{vari:"#ff3b30",fi:"4 suuri",en:"4 high"},{vari:"#c4121a",fi:"5 erittäin suuri",en:"5 very high"}],tyhja:{fi:"ei lukua",en:"no level given"}},
  tuuli:{fi:"Keskituuli, km/h",en:"Mean wind, km/h",luokat:[{alle:10,vari:"#f5d0fe",fi:"alle 10",en:"under 10"},{alle:25,vari:"#e879f9",fi:"10–24"},{alle:40,vari:"#c026d3",fi:"25–39"},{alle:60,vari:"#86198f",fi:"40–59"},{alle:1e9,vari:"#4a044e",fi:"60 tai yli",en:"60 or more"}]},
  lampo:{fi:"Ilman lämpötila, °C",en:"Air temperature, °C",luokat:[{alle:-15,vari:"#1e40af",fi:"alle −15",en:"below −15"},{alle:-10,vari:"#3b82f6",fi:"−15…−10"},{alle:-5,vari:"#7fb2f5",fi:"−10…−5"},{alle:0,vari:"#c7dcf7",fi:"−5…0"},{alle:5,vari:"#f7c9b8",fi:"0…+5"},{alle:1e9,vari:"#e0603a",fi:"yli +5",en:"above +5"}]},
  lumi:{fi:"Lumensyvyys, cm",en:"Snow depth, cm",luokat:[{alle:25,vari:"#d9f2ee",fi:"alle 25",en:"under 25"},{alle:50,vari:"#a5dfd6",fi:"25–49"},{alle:100,vari:"#5cc0b3",fi:"50–99"},{alle:150,vari:"#1f9a8c",fi:"100–149"},{alle:1e9,vari:"#0b6b62",fi:"150 tai yli",en:"150 or more"}]},
  webcam:{fi:"Kamerat",en:"Cameras",luokat:[{vari:"#9fd0ff",fi:"napauta lappua, niin kamera aukeaa",en:"tap a label to open the camera"}]}
};
function vari(taso,v){var l=ASTEIKOT[taso].luokat; for(var i=0;i<l.length;i++) if(v<l[i].alle) return l[i].vari; return l[l.length-1].vari}
/* Nuoli makaa maaston pinnalla ja kääntyy kartan mukana. Pituus ja väri kasvavat tuulen mukana. */
function nuoli(kmh){
  var p=Math.round(38+Math.min(kmh,60)*0.9),d=el("div","k3-nuoli"),muoto="M15 1 28 19h-8v"+(p-20)+"H10V19H2Z";
  d.style.width="30px"; d.style.height=p+"px";
  d.innerHTML='<svg width="30" height="'+p+'" viewBox="0 0 30 '+p+'" style="overflow:visible" aria-hidden="true"><path d="'+muoto+'" fill="none" stroke="#0e1620" stroke-width="5" stroke-linejoin="round"/><path d="'+muoto+'" fill="'+vari("tuuli",kmh)+'" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>';
  return d;
}

/* o: {data,alueet,K,luku,vuori,taso,virhe,valmis} */
function luo(kehys,o){
  var K=o.K,kapea=kehys.clientWidth<560,kartta=null,merkit=[],taso=o.taso,purettu=false,ajastin;
  tila.alueet=o.alueet; tila.bulletiinit={}; o.data.bulletiinit.forEach(function(b){tila.bulletiinit[b.tunnus]=b});
  function hylkaa(e){ if(purettu) return; clearTimeout(ajastin); console.warn("3D-kuva: "+(e&&e.message||e)); pura(); o.virhe(); }
  function pura(){ purettu=true; clearTimeout(ajastin); merkit=[]; if(kartta){try{kartta.remove()}catch(e){} kartta=null} }
  function lisaa(e,p,asetukset,tarkeys){
    var m=new maplibregl.Marker(Object.assign({element:e,opacityWhenCovered:"0.85"},asetukset)).setLngLat(p).addTo(kartta);
    merkit.push({m:m,e:e,tarkeys:tarkeys});
  }
  function lappu(nimi,arvo,lisa,korkeus,v){
    var e=el("div","k3-lappu"+(v?" k3-vari":""),[el("div","k3-teksti",[el("span","k3-nimi",nimi+(korkeus?" "+korkeus+" m":"")),el("strong","",arvo),lisa?el("span","",lisa):null]),el("div","k3-piste")]);
    if(v) e.style.setProperty("--v",v); return e;
  }
  var JARJESTYS=["midi","helbronner","portalet","saxe","rouges","gsb","dolonne","lespraz","evole"];
  function piirraMerkit(){
    merkit.forEach(function(x){x.m.remove()}); merkit=[];
    var A=o.data.asemat.filter(function(a){return onLuku(a.lat)&&onLuku(a.lon)});
    function t(a){var i=JARJESTYS.indexOf(a.id);return i<0?a.korkeus/100:100-i}
    if(taso==="riski") [["FR",[6.845,45.955]],["IT",[7.03,45.835]],["CH",[7.10,45.985]]].forEach(function(x){
      var b=tila.bulletiinit[x[0]]; if(!b) return;
      var e=el("div","k3-lappu k3-maa",[el("div","k3-teksti",[o.vuori(b.riski_ylla,b.riski_alla),el("strong","",b.maa),el("span","",b.raja)])]);
      lisaa(e,x[1],{anchor:"center"},200);
    });
    if(taso==="tuuli") A.forEach(function(a){
      var n=a.nyt; if(!n||!onLuku(n.tuuli)) return;
      var suunta=n.tuuli>0&&n.suunta;
      if(suunta) lisaa(nuoli(n.tuuli),[a.lon,a.lat],{rotationAlignment:"map",pitchAlignment:"map",rotation:asteet(n)+180,anchor:"center"},null);
      lisaa(lappu(a.nimi,suunta?n.suunta+" "+n.tuuli:K("tyyntä","calm"),onLuku(n.puuska)&&!kapea?K("puuska ","gusts ")+n.puuska:null,null,vari("tuuli",n.tuuli)),[a.lon,a.lat],{anchor:"bottom",offset:[0,suunta?-20:4]},t(a));
    });
    if(taso==="lampo") A.forEach(function(a){ if(a.nyt&&onLuku(a.nyt.lampo)) lisaa(lappu(a.nimi,o.luku(a.nyt.lampo)+" °C",null,a.korkeus,vari("lampo",a.nyt.lampo)),[a.lon,a.lat],{anchor:"bottom",offset:[0,4]},t(a)) });
    if(taso==="lumi") A.forEach(function(a){ if(a.lumi) lisaa(lappu(a.nimi,a.lumi.nyt+" cm",K("24 h sitten ","24 h ago ")+a.lumi.ennen,a.korkeus,vari("lumi",a.lumi.nyt)),[a.lon,a.lat],{anchor:"bottom",offset:[0,4]},t(a)) });
    if(taso==="webcam") (o.data.webcamit||[]).forEach(function(w,i){
      if(!onLuku(w.lat)) return;
      var e=el("a","k3-lappu k3-kamera",[el("div","k3-teksti",[el("strong","",w.lyhyt||w.nimi)]),el("div","k3-piste")]);
      e.href=w.linkki; e.target="_blank"; e.rel="noopener"; lisaa(e,[w.lon,w.lat],{anchor:"bottom",offset:[0,4]},100-i);
    });
    kartta.setLayoutProperty("riski","visibility",taso==="riski"?"visible":"none");
    kartta.setLayoutProperty("rajat","visibility",taso==="riski"?"visible":"none");
    requestAnimationFrame(vaisto);
  }
  /* Lappu siirtyy pisteen sivulle, jos yläpuolella ei ole tilaa. Jos tilaa ei ole missään, jää piste, ja lappu aukeaa lähentämällä. */
  function vaisto(){
    if(!kartta) return;
    /* Lappu ei saa peittää toisen aseman nuolta */
    var varatut=merkit.filter(function(x){return x.tarkeys===null}).map(function(x){var q=x.e.getBoundingClientRect(),w=q.width*.2,h=q.height*.2;return {left:q.left+w,right:q.right-w,top:q.top+h,bottom:q.bottom-h}}),l=merkit.filter(function(x){return x.tarkeys!==null}).sort(function(a,b){return b.tarkeys-a.tarkeys});
    l.forEach(function(x){x.e.classList.remove("k3-piilo"); x.e.firstChild.style.transform=""});
    var reuna=kehys.getBoundingClientRect();
    var r=l.map(function(x){return x.e.firstChild.getBoundingClientRect()});
    var pisteet=l.map(function(x){return x.tarkeys===200?null:x.e.lastChild.getBoundingClientRect()});
    l.forEach(function(x,i){
      /* Paikat järjestyksessä: pisteen yllä, oikealla, vasemmalla */
      var q=r[i],W=q.right-q.left,H=q.bottom-q.top,paikat=x.tarkeys===200?[[0,0]]:[[0,0],[W/2+12,H/2+8],[-W/2-12,H/2+8],[W/2+14,H/2-8],[-W/2-14,H/2-8]];
      function paalla(p,v){return p.left<v.right-2&&p.right>v.left+2&&p.top<v.bottom-2&&p.bottom>v.top+2}
      function kokeile(vaistaPisteet){return paikat.find(function(s){
        var p={left:q.left+s[0],right:q.right+s[0],top:q.top+s[1],bottom:q.bottom+s[1]};
        if(p.left<reuna.left+3||p.right>reuna.right-3||p.top<reuna.top+3||p.bottom>reuna.bottom-3) return false;
        if(varatut.some(function(v){return paalla(p,v)})) return false;
        if(vaistaPisteet&&pisteet.some(function(v,j){return v&&j!==i&&paalla(p,v)})) return false;
        varatut.push(p); return true;
      })}
      var sopii=kokeile(true)||kokeile(false);
      if(!sopii) x.e.classList.add("k3-piilo"); else if(sopii[0]) x.e.firstChild.style.transform="translate("+Math.round(sopii[0])+"px,"+Math.round(sopii[1])+"px)";
    });
  }
  var ALKU={center:kapea?[7.0,45.88]:[7.035,45.88],zoom:kapea?9.7:10.65,pitch:58,bearing:-18};
  kirjasto().then(function(){
    if(purettu) return;
    if(!rekisteroity){maplibregl.addProtocol("riski",riskiruutu); rekisteroity=true}
    kartta=new maplibregl.Map(Object.assign({
      container:kehys,maxPitch:75,minZoom:9,maxZoom:14.5,maxBounds:[[6.4,45.55],[7.6,46.25]],cooperativeGestures:true,attributionControl:false,
      locale:{"CooperativeGesturesHandler.WindowsHelpText":K("Lähennä: Ctrl + rulla","Zoom: Ctrl + scroll"),"CooperativeGesturesHandler.MacHelpText":K("Lähennä: ⌘ + rulla","Zoom: ⌘ + scroll"),"CooperativeGesturesHandler.MobileHelpText":K("Siirrä karttaa kahdella sormella","Move the map with two fingers"),
        "NavigationControl.ZoomIn":K("Lähennä","Zoom in"),"NavigationControl.ZoomOut":K("Loitonna","Zoom out"),"NavigationControl.ResetBearing":K("Käännä pohjoinen ylös","Turn north up"),"AttributionControl.ToggleAttribution":K("Kartan lähteet","Map sources")},
      style:{version:8,
        sources:{
          pohja:{type:"raster",tiles:["a","b","c"].map(function(s){return "https://"+s+".tile.opentopomap.org/{z}/{x}/{y}.png"}),tileSize:256,maxzoom:15,bounds:RAJAT,attribution:'<a href="https://opentopomap.org/">OpenTopoMap</a> (CC-BY-SA), © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'},
          maasto:{type:"raster-dem",tiles:[DEM+"{z}/{x}/{y}.png"],encoding:"terrarium",tileSize:256,maxzoom:12,bounds:RAJAT,attribution:'<a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Terrain Tiles</a>'},
          varjo:{type:"raster-dem",tiles:[DEM+"{z}/{x}/{y}.png"],encoding:"terrarium",tileSize:256,maxzoom:12,bounds:RAJAT},
          riski:{type:"raster",tiles:["riski://{z}/{x}/{y}"],tileSize:256,minzoom:8,maxzoom:12,bounds:RAJAT},
          rajat:{type:"geojson",data:o.alueet}
        },
        layers:[
          {id:"tausta",type:"background",paint:{"background-color":"#dfe7ee"}},
          /* Pohjakartta on harmaa, jotta sen omat korkeusvärit eivät sekoitu riskin väreihin */
          {id:"pohja",type:"raster",source:"pohja",paint:{"raster-saturation":-1,"raster-contrast":0.05}},
          {id:"riski",type:"raster",source:"riski",paint:{"raster-opacity":0.55,"raster-resampling":"nearest","raster-fade-duration":0}},
          {id:"varjo",type:"hillshade",source:"varjo",paint:{"hillshade-exaggeration":0.45,"hillshade-shadow-color":"#1b2a38"}},
          {id:"rajat",type:"line",source:"rajat",paint:{"line-color":"#0e1620","line-width":1.5,"line-dasharray":[3,2]}}
        ],
        terrain:{source:"maasto",exaggeration:1.3},
        sky:{"sky-color":"#5b8fb9","horizon-color":"#dfe7ee","fog-color":"#dfe7ee","sky-horizon-blend":0.6,"horizon-fog-blend":0.6,"fog-ground-blend":0.85}
      }},ALKU));
    kartta.addControl(new maplibregl.NavigationControl({visualizePitch:true}),"top-right");
    kartta.addControl(new maplibregl.AttributionControl({compact:true}),"bottom-right");
    if(kapea){var at=kehys.querySelector(".maplibregl-ctrl-attrib"); if(at){at.classList.remove("maplibregl-compact-show"); at.removeAttribute("open")}}
    kartta.once("load",function(){clearTimeout(ajastin); if(!purettu){piirraMerkit(); if(o.valmis) o.valmis(kartta)}});
    kartta.on("moveend",vaisto); kartta.on("idle",vaisto);
    var virheita=0; kartta.on("error",function(e){console.warn("3D-kuva: "+(e.error&&e.error.message)); if(++virheita>40&&!kartta.loaded()) hylkaa("liikaa latausvirheitä")});
    ajastin=setTimeout(function(){hylkaa("aikakatkaisu")},25000);
  }).catch(hylkaa);
  return {
    taso:function(t){taso=t; if(kartta&&kartta.getLayer&&kartta.getLayer("riski")) piirraMerkit()},
    koko:function(){if(kartta) kartta.resize()},
    pura:pura
  };
}
return {luo:luo,ASTEIKOT:ASTEIKOT};
})();
