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
  /* Tyylitiedosto varmistetaan aina, koska ilman sitä merkit ja napit eivät asetu paikoilleen */
  if(window.maplibregl&&document.querySelector('link[href="'+KANTA+'maplibre-gl.css"]')) return Promise.resolve();
  if(window.maplibregl){ var l0=document.createElement("link"); l0.rel="stylesheet"; l0.href=KANTA+"maplibre-gl.css"; l0.crossOrigin="anonymous"; l0.integrity="sha384-uTttxo/aOKbdE5RlD/SPzSDoDmNvGlUYPjONi2MN/b7c9HPSvW07OIuyP7uL6jxK"; document.head.append(l0); return Promise.resolve() }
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

/* Korkeusmallin ruutu korkeuksina (m). Pieni muisti, koska sama ruutu tarvitaan usein uudestaan. */
var demMuisti={},demJono=[];
function dem(z,x,y){
  var k=z+"/"+x+"/"+y; if(demMuisti[k]) return demMuisti[k];
  var p=fetch(DEM+k+".png").then(function(r){ if(!r.ok) throw new Error("korkeusmalli "+r.status); return r.blob() })
    .then(function(b){return createImageBitmap(b,{colorSpaceConversion:"none",premultiplyAlpha:"none"})})
    .then(function(kuva){
      var c=kangas(256),g=c.getContext("2d",{willReadFrequently:true}); g.drawImage(kuva,0,0,256,256);
      var h=g.getImageData(0,0,256,256).data,e=new Float32Array(65536);
      for(var i=0;i<65536;i++) e[i]=h[i*4]*256+h[i*4+1]+h[i*4+2]/256-32768;
      return e;
    });
  demMuisti[k]=p; demJono.push(k); if(demJono.length>90) delete demMuisti[demJono.shift()];
  p.catch(function(){delete demMuisti[k]});
  return p;
}
var KAHDEKSAN=["N","NE","E","SE","S","SW","W","NW"],TAN30=1/3; /* tan(30°)² */
/* Riskitaso: jokaisen pisteen korkeus, jyrkkyys ja rinteen suunta lasketaan korkeusmallista.
   Väri tulee maan bulletiinista. Ydinalue (bulletiinin ilmansuunnat, yli 30°, rajan yläpuolella) piirretään voimakkaana, muu haaleana.
   Jyrkkyys lasketaan tarkemmasta ruudusta kuin mitä piirretään, jotta se ei riipu liikaa lähennyksestä. */
function riskiruutu(p){
  var m=/^riski:\/\/(\d+)\/(\d+)\/(\d+)/.exec(p.url),z=+m[1],x=+m[2],yy=+m[3],N=256;
  var jako=z<12,n=jako?512:256,zc=jako?z+1:z;
  var haut=jako?[dem(zc,2*x,2*yy),dem(zc,2*x+1,2*yy),dem(zc,2*x,2*yy+1),dem(zc,2*x+1,2*yy+1)]:[dem(z,x,yy)];
  return Promise.all(haut).then(function(t){
    var E=t[0];
    if(jako){ E=new Float32Array(n*n); for(var q=0;q<4;q++){var ox=(q%2)*256,oy=(q>>1)*256; for(var r=0;r<256;r++) E.set(t[q].subarray(r*256,r*256+256),(oy+r)*n+ox)} }
    /* Maiden alueet: yksi värikanava kullekin */
    var c=kangas(N),g=c.getContext("2d"),c2=kangas(N),g2=c2.getContext("2d",{willReadFrequently:true}),S=N*Math.pow(2,z);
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
    var a=g2.getImageData(0,0,N,N).data,ulos=g.createImageData(N,N),o=ulos.data,s=n/N,maailma=256*Math.pow(2,zc);
    for(var j=0;j<N;j++){
      var yw=(yy*N+j+0.5)/S,lat=Math.atan(Math.sinh(Math.PI*(1-2*yw))),res=40075016.686*Math.cos(lat)/maailma;
      for(var i=0;i<N;i++){
        var k4=(j*N+i)*4,maa=a[k4]>127?0:a[k4+1]>127?1:a[k4+2]>127?2:-1; if(maa<0) continue;
        var b=tila.bulletiinit[TUNNUKSET[maa]]; if(!b||b.eiVoimassa) continue;
        var kork=0,ydin=0;
        for(var dj=0;dj<s;dj++) for(var di=0;di<s;di++){
          var u=i*s+di,v=j*s+dj; kork+=E[v*n+u];
          if(!b.suunnat) continue;
          var ul=u>0?u-1:u,ur=u<n-1?u+1:u,vu=v>0?v-1:v,vd=v<n-1?v+1:v;
          var gx=(E[v*n+ur]-E[v*n+ul])/((ur-ul)*res),gy=(E[vd*n+u]-E[vu*n+u])/((vd-vu)*res);
          if(gx*gx+gy*gy<TAN30) continue;
          var as=Math.atan2(-gx,gy)*180/Math.PI; if(as<0) as+=360;
          if(b.suunnat[Math.round(as/45)%8]) ydin++;
        }
        kork/=s*s;
        var osa=typeof b.raja_m==="number"?(kork>=b.raja_m?1:0):Math.max(0,Math.min(1,(kork-METSA[0])/(METSA[1]-METSA[0])));
        var ylla=VARIT[b.riski_ylla],alla=VARIT[b.riski_alla];
        if(!alla){ if(osa<0.5||!ylla) continue; alla=ylla }
        if(!ylla) continue;
        o[k4]=alla[0]+(ylla[0]-alla[0])*osa; o[k4+1]=alla[1]+(ylla[1]-alla[1])*osa; o[k4+2]=alla[2]+(ylla[2]-alla[2])*osa;
        o[k4+3]=!b.suunnat?185:(osa>=0.5&&ydin*2>=s*s?255:78);
      }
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
  riski:{fi:"Lumivyöryriski",en:"Avalanche danger",luokat:[{vari:"#ccff66",fi:"1 vähäinen",en:"1 low"},{vari:"#ffff00",fi:"2 kohtalainen",en:"2 moderate"},{vari:"#ff9900",fi:"3 huomattava",en:"3 considerable"},{vari:"#ff3b30",fi:"4 suuri",en:"4 high"},{vari:"#c4121a",fi:"5 erittäin suuri",en:"5 very high"}],tyhja:{fi:"ei lukua",en:"no level given"},ydin:{fi:"voimakas väri: bulletiinin ilmansuunnat ja yli 30° jyrkkyys",en:"strong colour: the bulletin's aspects and steeper than 30°"}},
  tuuli:{fi:"Keskituuli, km/h",en:"Mean wind, km/h",luokat:[{alle:10,vari:"#f5d0fe",fi:"alle 10",en:"under 10"},{alle:25,vari:"#e879f9",fi:"10–24"},{alle:40,vari:"#c026d3",fi:"25–39"},{alle:60,vari:"#86198f",fi:"40–59"},{alle:1e9,vari:"#4a044e",fi:"60 tai yli",en:"60 or more"}]},
  lampo:{fi:"Ilman lämpötila, °C",en:"Air temperature, °C",luokat:[{alle:-15,vari:"#1e40af",fi:"alle −15",en:"below −15"},{alle:-10,vari:"#3b82f6",fi:"−15…−10"},{alle:-5,vari:"#7fb2f5",fi:"−10…−5"},{alle:0,vari:"#c7dcf7",fi:"−5…0"},{alle:5,vari:"#f7c9b8",fi:"0…+5"},{alle:1e9,vari:"#e0603a",fi:"yli +5",en:"above +5"}]},
  lumi:{fi:"Lumensyvyys, cm",en:"Snow depth, cm",luokat:[{alle:25,vari:"#d9f2ee",fi:"alle 25",en:"under 25"},{alle:50,vari:"#a5dfd6",fi:"25–49"},{alle:100,vari:"#5cc0b3",fi:"50–99"},{alle:150,vari:"#1f9a8c",fi:"100–149"},{alle:1e9,vari:"#0b6b62",fi:"150 tai yli",en:"150 or more"}]},
  havainnot:{fi:"Havainnot",en:"Observations",luokat:[{avain:"STRONG",vari:"#0aac23",fi:"lumiprofiili: hyvä vakaus",en:"snow profile: good stability",lyhyt_fi:"hyvä vakaus",lyhyt_en:"good stability"},{avain:"MEDIUM",vari:"#fbb315",fi:"kohtalainen",en:"fair",lyhyt_fi:"kohtalainen vakaus",lyhyt_en:"fair stability"},{avain:"WEAK",vari:"#dc3c3d",fi:"heikko",en:"poor",lyhyt_fi:"heikko vakaus",lyhyt_en:"poor stability"},{avain:"EI",vari:"#9aa7b3",fi:"ei vakaustestiä",en:"no stability test",lyhyt_fi:"ei vakaustestiä",lyhyt_en:"no stability test"},{avain:"VYORY",vari:"#ffffff",muoto:"kolmio",fi:"ilmoitettu lumivyöry",en:"reported avalanche"}]},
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
  var paiva=o.paiva===undefined?null:o.paiva,Hm={},versio=0;
  if(o.historia&&o.historia.asemat) o.historia.asemat.forEach(function(s){Hm[s.id]=s});
  /* Kartalla näkyvä bulletiini: tämän päivän tiedot tai valitun päivän riskiluokka historiasta */
  function asetaRiski(){
    tila.bulletiinit={};
    o.data.bulletiinit.forEach(function(b){
      if(paiva===null){
        /* Päättynyttä, tulevaa tai puuttuvaa tiedotetta ei piirretä nykyhetken värinä */
        var tl=o.tila?o.tila(b):null;
        if(tl&&tl.tila!=="voimassa"&&tl.tila!=="tuntematon"){ tila.bulletiinit[b.tunnus]={maa:b.maa,eiVoimassa:o.tilateksti?o.tilateksti(b):"–"}; return }
        var s=null; (b.ongelmat||[]).forEach(function(p){ if(p.ilmansuunnat){ s=s||[0,0,0,0,0,0,0,0]; p.ilmansuunnat.forEach(function(q){var i=KAHDEKSAN.indexOf(q); if(i>=0) s[i]=1}) } });
        tila.bulletiinit[b.tunnus]={maa:b.maa,raja:b.raja,raja_m:b.raja_m,riski_ylla:b.riski_ylla,riski_alla:b.riski_alla,suunnat:s||[1,1,1,1,1,1,1,1]}; return;
      }
      var pv=new Date(Date.parse(o.historia.paivat.alku+"T12:00:00Z")+paiva*864e5).toISOString().slice(0,10),h=(b.historia||[]).filter(function(x){return x.paiva===pv})[0]; if(!h) return;
      var mm=typeof h.raja==="string"&&/\d{3,4}/.exec(h.raja);
      tila.bulletiinit[b.tunnus]={maa:b.maa,raja:h.raja,raja_m:mm?+mm[0]:null,riski_ylla:h.ylla,riski_alla:h.alla,suunnat:null};
    });
  }
  tila.alueet=o.alueet; asetaRiski();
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
      if(b.eiVoimassa){ lisaa(el("div","k3-lappu k3-maa k3-ei",[el("div","k3-teksti",[el("strong","",b.maa),el("span","",b.eiVoimassa)])]),x[1],{anchor:"center"},200); return }
      var kuvat=[o.vuori(b.riski_ylla,b.riski_alla)]; if(b.suunnat&&o.ruusu) kuvat.push(o.ruusu(KAHDEKSAN.filter(function(_,i){return b.suunnat[i]})));
      var e=el("div","k3-lappu k3-maa",[el("div","k3-teksti",[el("div","k3-kuvat",kuvat),el("strong","",b.maa),el("span","",b.raja)])]);
      lisaa(e,x[1],{anchor:"center"},200);
    });
    function hd(a){return Hm[a.id]&&Hm[a.id].d}
    if(taso==="tuuli") A.forEach(function(a){
      var v,dd=null,fx,suunta;
      if(paiva===null){ var n=a.nyt; if(!n||!onLuku(n.tuuli)) return; v=n.tuuli; suunta=v>0&&n.suunta; if(suunta) dd=asteet(n); fx=n.puuska }
      else { var d=hd(a); if(!d||!d.ff||!onLuku(d.ff[paiva])) return; v=d.ff[paiva]; if(v>0&&d.dd&&onLuku(d.dd[paiva])) dd=d.dd[paiva]; suunta=dd!==null&&ILMAN[Math.round(dd/22.5)%16]; fx=d.fx&&d.fx[paiva] }
      if(suunta) lisaa(nuoli(v),[a.lon,a.lat],{rotationAlignment:"map",pitchAlignment:"map",rotation:dd+180,anchor:"center"},null);
      lisaa(lappu(a.nimi,suunta?suunta+" "+v:(v>0?String(v):K("tyyntä","calm")),onLuku(fx)&&!kapea?K("puuska ","gusts ")+fx:null,null,vari("tuuli",v)),[a.lon,a.lat],{anchor:"bottom",offset:[0,suunta?-20:4]},t(a));
    });
    if(taso==="lampo") A.forEach(function(a){
      if(paiva===null){ if(a.nyt&&onLuku(a.nyt.lampo)) lisaa(lappu(a.nimi,o.luku(a.nyt.lampo)+" °C",null,a.korkeus,vari("lampo",a.nyt.lampo)),[a.lon,a.lat],{anchor:"bottom",offset:[0,4]},t(a)); return }
      var d=hd(a); if(!d||!d.tn||!onLuku(d.tn[paiva])||!onLuku(d.tx[paiva])) return;
      lisaa(lappu(a.nimi,o.luku(d.tn[paiva])+"…"+o.luku(d.tx[paiva])+" °C",null,a.korkeus,vari("lampo",(d.tn[paiva]+d.tx[paiva])/2)),[a.lon,a.lat],{anchor:"bottom",offset:[0,4]},t(a));
    });
    if(taso==="lumi") A.forEach(function(a){
      if(paiva===null){ if(a.lumi) lisaa(lappu(a.nimi,a.lumi.nyt+" cm",K("24 h sitten ","24 h ago ")+a.lumi.ennen,a.korkeus,vari("lumi",a.lumi.nyt)),[a.lon,a.lat],{anchor:"bottom",offset:[0,4]},t(a)); return }
      var d=hd(a); if(!d||!d.hs||!onLuku(d.hs[paiva])) return;
      var ed=paiva>0&&onLuku(d.hs[paiva-1])?d.hs[paiva-1]:null,hn=d.hn&&onLuku(d.hn[paiva])?d.hn[paiva]:null;
      lisaa(lappu(a.nimi,d.hs[paiva]+" cm",hn!==null?K("uutta lunta ","new snow ")+hn+" cm":ed!==null?K("edellisenä päivänä ","day before ")+ed:null,a.korkeus,vari("lumi",d.hs[paiva])),[a.lon,a.lat],{anchor:"bottom",offset:[0,4]},t(a));
    });
    if(taso==="webcam") (o.data.webcamit||[]).forEach(function(w,i){
      if(!onLuku(w.lat)) return;
      var e=el("a","k3-lappu k3-kamera",[el("div","k3-teksti",[el("strong","",w.lyhyt||w.nimi)]),el("div","k3-piste")]);
      e.href=w.linkki; e.target="_blank"; e.rel="noopener";
      if(w.upotus&&o.kamera) e.addEventListener("click",function(ev){ev.preventDefault(); o.kamera(w,e)});
      lisaa(e,[w.lon,w.lat],{anchor:"bottom",offset:[0,4]},100-i);
    });
    if(taso==="havainnot"){
      var hv=o.data.havainnot||{},valittu=paiva===null?null:new Date(Date.parse(o.historia.paivat.alku+"T12:00:00Z")+paiva*864e5).toISOString().slice(0,10);
      var lyhyt=function(p){var q=p.split("-");return K((+q[2])+"."+(+q[1])+".",(+q[2])+" "+["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][+q[1]-1])};
      var linkki=function(e,osoite){e.href=osoite; e.target="_blank"; e.rel="noopener"; return e};
      (hv.profiilit||[]).forEach(function(p,i){
        if(!onLuku(p.lat)||(valittu&&p.paiva!==valittu)) return;
        var l=ASTEIKOT.havainnot.luokat.filter(function(x){return x.avain===(p.vakaus||"EI")})[0]||ASTEIKOT.havainnot.luokat[3];
        var e=linkki(el("a","k3-lappu k3-vari k3-hav",[el("div","k3-teksti",[el("span","k3-nimi",K("Profiili ","Profile ")+lyhyt(p.paiva)),el("strong","",K(l.lyhyt_fi,l.lyhyt_en))]),el("div","k3-piste")]),"https://whiterisk.ch/en/conditions/snow-profiles");
        e.style.setProperty("--v",l.vari); lisaa(e,[p.lon,p.lat],{anchor:"bottom",offset:[0,4]},150-i);
      });
      (hv.vyoryt||[]).forEach(function(x,i){
        if(!onLuku(x.lat)||(valittu&&x.paiva!==valittu)) return;
        var m=el("div","k3-piste k3-kolmio"); m.style.cssText="background:none;border:0;border-radius:0";
        m.innerHTML='<svg width="20" height="18" viewBox="0 0 20 18" aria-hidden="true"><path d="M10 1.5 18.5 16.5H1.5Z" fill="#fff" stroke="#0e1620" stroke-width="2" stroke-linejoin="round"/></svg>';
        var e=linkki(el("a","k3-lappu k3-hav",[el("div","k3-teksti",[el("span","k3-nimi",K("Lumivyöry ","Avalanche ")+lyhyt(x.paiva)),el("strong","",x.suunta+" · "+x.lahto_m+" m")]),m]),x.linkki);
        lisaa(e,[x.lon,x.lat],{anchor:"bottom",offset:[0,4]},160-i);
      });
    }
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
          {id:"riski",type:"raster",source:"riski",paint:{"raster-opacity":0.8,"raster-resampling":"linear","raster-fade-duration":0}},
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
    paiva:function(i){
      if(i===paiva) return; paiva=i; asetaRiski();
      if(kartta&&kartta.getLayer&&kartta.getLayer("riski")){ var s=kartta.getSource("riski"); if(s&&s.setTiles) s.setTiles(["riski://{z}/{x}/{y}?v="+(++versio)]); piirraMerkit() }
    },
    koko:function(){if(kartta) kartta.resize()},
    pura:pura
  };
}
return {luo:luo,ASTEIKOT:ASTEIKOT};
})();
