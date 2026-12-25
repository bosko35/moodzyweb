/* logo.js: Toe Kart'ın hareketli logosu. Tek dosya; başka dosya, resim ya da yazı tipi istemez.

   TOEKART_LOGO.ciz(g, t, {x, y, en, canli, zip})
     g      2d tuval (o anki dönüşümün üstüne çizer, bıraktığı gibi geri verir)
     t      saniye. 0 = ilk kare. Vuruşlar 0, 14/30, 28/30. 37/30'dan sonra logo hareketsiz durur
     x, y   duran logonun ortası, en = duran logonun genişliği (tuval birimi, varsayılan 540, 960, 867)
     canli  true: durduktan sonra parmaklar her vuruşta hafifçe zıplar (oyunun ilk ekranı için)
     zip    harflerin zıplama yüksekliği, 1 = olağan. Üstte yer darsa küçült (0.4 en az)
   Aynı t her zaman aynı resmi verir: içinde saat, sayaç ya da rastgele sayı yoktur. */
(function (kok) {
'use strict';
const INK='#111B3C',SIYAH='#121826',SARI='#FFCB3D',BEYAZ='#FFFFFF',KIRMIZI='#FF3B30',TAU=Math.PI*2,DER=Math.PI/180;
const KARE=30,VURUS=14,DUR=37,SURE=56/30;
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,u)=>a+(b-a)*u;
// yay: bir vuruştan sonra sönen salınım. tepki: aynısı, en yüksek yerden başlar
const yay=(f,g,s,h)=>f<=0?0:g*Math.exp(-f/s)*Math.sin(h*f),tepki=(f,g,s,h)=>f<0?0:g*Math.exp(-f/s)*Math.cos(h*f);
// ara: [kare, değer] listesinden yumuşak geçiş, listedeki değerleri aşmaz
function ara(K,f){const n=K.length;if(f<=K[0][0])return K[0][1];if(f>=K[n-1][0])return K[n-1][1];let i=0;while(f>K[i+1][0])i++;
 const e=j=>(K[j+1][1]-K[j][1])/(K[j+1][0]-K[j][0]),m=j=>{if(j===0)return e(0);if(j===n-1)return 0;const a=e(j-1),b=e(j);return a*b<=0?0:2*a*b/(a+b)};
 const a=K[i],b=K[i+1],d=b[0]-a[0],u=(f-a[0])/d,v=u*u,w=v*u;return a[1]*(2*w-3*v+1)+m(i)*d*(w-2*v+u)+b[1]*(3*v-2*w)+m(i+1)*d*(w-v)}

/* ---------- harfler: kendi çizimimiz. Büyük harf boyu 100, taban çizgisi 0. d = dış çizgi, i = içindeki boşluk */
const HARF={
 T:{w:84,d:'M0-100H84V-76H55.5V0H28.5V-76H0Z'},
 O:{w:94,d:'M47-102C82-102 94-87 94-50C94-13 82 2 47 2C12 2 0-13 0-50C0-87 12-102 47-102Z',i:'M47-78C61-78 66-71 66-50C66-29 61-22 47-22C33-22 28-29 28-50C28-71 33-78 47-78Z'},
 E:{w:74,d:'M0-100H74V-77H27V-61H68V-39H27V-23H74V0H0Z'},
 K:{w:92,d:'M0-100H27V-62L57-100H90L52-54L92 0H60L35-35L27-25V0H0Z'},
 A:{w:100,d:'M0 0L33-100H67L100 0H73L67-18H33L27 0Z',i:'M40.500-41L50-70L59.500-41Z'},
 R:{w:93,d:'M0-100H54C78-100 90-88 90-67C90-51 82-40 67-36L93 0H61L40-33H27V0H0Z',i:'M27-77V-55H51C59-55 62-60 62-66C62-73 59-77 51-77Z'},
 '!':{w:34,d:'M1-100H35L29-36H7ZM5-24H31V0H5Z'}};
// "M0-100H84..." -> [harf, sayılar]; yalnız büyük M L H V C Z kullanılır
const coz=s=>s?s.match(/[MLHVCZ][^MLHVCZ]*/g).map(k=>[k[0],(k.slice(1).match(/-?\d*\.?\d+/g)||[]).map(Number)]):[];
for(const h of Object.values(HARF)){h.d=coz(h.d);h.i=coz(h.i)}
// yolu o anki dönüşümle açık yola ekler; böylece bütün harfler tek seferde, üst üste binmeden boyanır
function izle(g,P){let x=0,y=0;for(const[k,n]of P){if(k==='M')g.moveTo(x=n[0],y=n[1]);else if(k==='L')g.lineTo(x=n[0],y=n[1]);else if(k==='H')g.lineTo(x=n[0],y);else if(k==='V')g.lineTo(x,y=n[0]);else if(k==='C')g.bezierCurveTo(n[0],n[1],n[2],n[3],x=n[4],y=n[5]);else g.closePath()}}

/* ---------- yerleşim: K harfinin sol altı (0,0). Alt sıra KART!, üst sıra TOE ve araba */
const EGIM=.21,K1=1.45,K2=1.57,KENAR=20,DERIN=10,Y1=-183,YOL=-177,ARA=5,DONUS=-.045;
const dizi=(yazi,bos,k,x0,y,renk)=>{let x=x0;return[...yazi].map((c,i)=>{const w=HARF[c].w*k,h={c,k,renk,y,x:x+w/2,w};x+=w+(bos[i]||0)*k;return h})};
const TOE=dizi('TOE',[7,8],K1,0,Y1,SARI),KART=dizi('KART!',[10,8,7,9],K2,0,0,BEYAZ);
const ORTA=[326,-170],GENIS=879;                // duran logonun ortası ve genişliği (yukarıdaki birimle)

/* ---------- araba: hesap/toekart-profil.svg ile aynı şekiller, aynı sıra, aynı renkler */
const AOL=.28,AZEMIN=901,yolu=s=>({s,p:null}),P2=o=>o.p||(o.p=new Path2D(o.s));
const kutu=(x,y,w,h,r)=>yolu(`M${x+r} ${y}H${x+w-r}A${r} ${r} 0 0 1 ${x+w} ${y+r}V${y+h-r}A${r} ${r} 0 0 1 ${x+w-r} ${y+h}H${x+r}A${r} ${r} 0 0 1 ${x} ${y+h-r}V${y+r}A${r} ${r} 0 0 1 ${x+r} ${y}Z`);
const PARMAK=[
 {cx:227,koltuk:kutu(148,566,60,130,26),kk:18,ten:yolu('M179.8 720V581C163 560 162 521 168 501C172 460 199 446 227.0 446S282 460 286 501C292 521 291 560 274.2 581V720z'),tk:22,bx:[164.65,289.35],tir:kutu(195,466,64,55,27),tb:[195,466,64,55],trk:13,goz:[207,247,550.7992,17,9,8,5]},
 {cx:334,koltuk:kutu(252,566,60,130,26),kk:18,ten:yolu('M284.4 720V556C267 534 266 492 272 472C276 429 304 414 334.0 414S392 429 396 472C402 492 401 534 383.6 556V720z'),tk:22,bx:[268.675,399.324],tir:kutu(301,434,67,58,28),tb:[301,434,67,58],trk:13,goz:[314,354,521.5856,17,9,8,5],gul:yolu('M315.0 551.5856q19 20 38 0'),gk:10},
 {cx:445,koltuk:kutu(360,566,60,130,26),kk:18,ten:yolu('M393.0 720V529C375 506 374 462 380 441C384 396 414 380 445.0 380S506 396 510 441C516 462 515 506 497.0 529V720z'),tk:22,bx:[376.7,513.3],tir:kutu(410,400,70,60,29),tb:[410,400,70,60],trk:13,goz:[425,465,490.372,17,9,8,5],agiz:yolu('M422.0 520.3720000000001h46q-4 30-23 30t-23-30z')},
 {cx:561,koltuk:kutu(472,566,60,130,26),kk:18,ten:yolu('M505.8 720V502C486 478 485 431 492 409C496 361 528 344 561.0 344S626 361 630 409C637 431 636 478 616.2 502V720z'),tk:22,bx:[488.053,633.948],tir:kutu(524,364,75,64,31),tb:[524,364,75,64],trk:13,goz:[541,581,458.0872,17,9,8,5],gul:yolu('M542.0 488.0872q19 20 38 0'),gk:10},
 {cx:720,koltuk:kutu(596,520,70,170,30),kk:18,ten:yolu('M627.2 720V479C595 439 592 361 604 323C611 242 664 214 720.0 214S829 242 836 323C848 361 845 439 812.8 479V720z'),tk:26,bx:[597.519,842.481],tir:kutu(655,240,130,112,52),tb:[655,240,130,112],trk:16,goz:[686,764,402,32,13,16,11],gul:yolu('M686 462q40 42 80 0'),gk:15,isik:yolu('M680 284q2-20 22-24')}];
const GOVDE={mil:yolu('M912 680L884 566'),direk:yolu('M84 700L66 560H112L150 690z'),kanat:yolu('M4 508Q0 488 22 488H126Q144 488 144 506V540Q144 558 126 558H28Q10 558 8 540z'),
 kasa:yolu('M112 676Q118 640 160 640H800Q850 642 890 668L1040 772Q1072 798 1060 822Q1052 836 1026 836H170Q120 836 116 790z'),parla:yolu('M178 672H790Q832 674 862 694'),
 burun:yolu('M972 832H1050V796Q1050 780 1066 780H1086Q1102 780 1102 796V862Q1102 880 1084 880H972z'),taban:yolu('M330 836H760'),
 tk0:yolu('M0 0H152V34H104V112H62V34H0zM170 0H212V38L254 0H310L250 54L314 112H258L212 70V112H170zM-92 0H-30V24H-92zM-60 44H-8V68H-60z'),
 tk1:yolu('M0 0H152V34H104V112H62V34H0zM170 0H212V38L254 0H310L250 54L314 112H258L212 70V112H170z'),tk2:yolu('M-92 0H-30V24H-92zM-60 44H-8V68H-60z')};
const TEKER=[{x:218,y:776,r:112,k:74,g:40},{x:874,y:788,r:100,k:66,g:36}];
const dol=(g,o,c)=>{g.fillStyle=c;g.fill(P2(o))},hat=(g,o,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke(P2(o))};
const daire=(g,x,y,r,c,k,w)=>{g.beginPath();g.arc(x,y,r,0,TAU);if(c){g.fillStyle=c;g.fill()}if(w){g.strokeStyle=k;g.lineWidth=w;g.stroke()}};
const gecis=(g,x0,y0,x1,y1,...d)=>{const q=g.createLinearGradient(x0,y0,x1,y1);for(let i=0;i<d.length;i+=2)q.addColorStop(d[i],d[i+1]);return q};

function parmakCiz(g,p,h){dol(g,p.koltuk,'#8E1720');hat(g,p.koltuk,SIYAH,p.kk);g.save();
 if(h){g.translate(p.cx,720);g.rotate(h.yat);g.scale(1/Math.sqrt(h.uz),h.uz);g.translate(-p.cx,-720)}
 dol(g,p.ten,gecis(g,p.bx[0],0,p.bx[1],0,0,'#FFD9BC',.6,'#F6B78F',1,'#DE936B'));hat(g,p.ten,SIYAH,p.tk);
 const[x,y,w,e]=p.tb;dol(g,p.tir,egikKirmizi(g,x,y,w,e));hat(g,p.tir,SIYAH,p.trk);
 if(p.isik){g.save();g.globalAlpha*=.9;hat(g,p.isik,BEYAZ,14);g.restore()}
 const[a,b,gy,R,k,r,ka]=p.goz,ac=h?h.goz:1,bk=h?h.bak:0;for(const gx of[a,b]){daire(g,gx,gy,R*ac,BEYAZ,SIYAH,k);daire(g,gx+ka+bk*R*.5,gy,r,SIYAH)}
 if(p.gul)hat(g,p.gul,SIYAH,p.gk);if(p.agiz)dol(g,p.agiz,SIYAH);if(!p.gul&&!p.agiz){const s=h?h.agiz:1;g.beginPath();g.ellipse(227,588.7992,11*s,13*s,0,0,TAU);g.fillStyle=SIYAH;g.fill()}
 g.restore()}
// SVG'deki köşeden köşeye degrade, kutu kare olmadığında eğilir; aynısını verir
function egikKirmizi(g,x,y,w,h){const s=2/(1/(w*w)+1/(h*h)),dx=s/w/2,dy=s/h/2,mx=x+w/2,my=y+h/2;return gecis(g,mx-dx,my-dy,mx+dx,my+dy,0,'#FF4A3D',1,'#C90F18')}

function arabaCiz(g,a){const H=a&&a.parmak;g.save();g.lineJoin='round';g.lineCap='round';
 g.save();if(a){g.translate(546,836+a.gy);g.rotate(a.gd);g.translate(-546,-836)}
 PARMAK.forEach((p,i)=>parmakCiz(g,p,H&&H[i]));
 hat(g,GOVDE.mil,SIYAH,26);for(const[c,w]of[[SIYAH,44],['#E8262B',18]]){g.beginPath();g.ellipse(880,544,34,92,-22*DER,0,TAU);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 dol(g,GOVDE.direk,'#2B3240');hat(g,GOVDE.direk,SIYAH,20);dol(g,GOVDE.kanat,'#E8262B');hat(g,GOVDE.kanat,SIYAH,24);
 dol(g,GOVDE.kasa,gecis(g,0,640,0,836,0,'#FFDC4A',1,'#FFA915'));hat(g,GOVDE.kasa,SIYAH,26);g.save();g.globalAlpha*=.7;hat(g,GOVDE.parla,BEYAZ,13);g.restore();
 dol(g,GOVDE.burun,'#E8262B');hat(g,GOVDE.burun,SIYAH,24);hat(g,GOVDE.taban,SIYAH,40);
 // kol: omuz başparmakla gider, el direksiyonda kalır
 let sx=722,sy=566;if(H){const h=H[4],u=(722-720)/Math.sqrt(h.uz),v=(566-720)*h.uz;sx=720+u*Math.cos(h.yat)-v*Math.sin(h.yat);sy=720+u*Math.sin(h.yat)+v*Math.cos(h.yat)}
 for(const[c,w]of[[SIYAH,62],['#F6B78F',34]]){g.beginPath();g.moveTo(sx,sy);g.quadraticCurveTo(780+(sx-722)*.5,620+(sy-566)*.5,842,566);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 daire(g,852,554,32,'#FFD0AE',SIYAH,16);g.restore();
 for(const t of TEKER){daire(g,t.x,t.y,t.r,'#2B3240',SIYAH,26);daire(g,t.x,t.y,t.k,null,KIRMIZI,13);
  if(a&&a.don>0){g.save();g.globalAlpha*=a.don;g.strokeStyle=BEYAZ;g.lineWidth=11;for(const q of[0,Math.PI]){g.beginPath();g.arc(t.x,t.y,t.r-19,a.teta+q,a.teta+q+.95);g.stroke()}g.restore()}
  daire(g,t.x,t.y,t.g,BEYAZ,SIYAH,14)}
 g.save();if(a){g.translate(546,836+a.gy);g.rotate(a.gd);g.translate(-546,-836)}g.transform(1,0,Math.tan(-20*DER),1,462,694);dol(g,GOVDE.tk0,SIYAH);hat(g,GOVDE.tk0,SIYAH,34);dol(g,GOVDE.tk1,BEYAZ);dol(g,GOVDE.tk2,KIRMIZI);g.restore();
 g.restore()}

/* ---------- hareket. f = kare (0..37). İlk karede araba solda, TOE sağındadır, ikisi de bütün görünür. Araba harflerin önünden
   sağa geçerken harfler üstünden atlayıp topluca sola kayar (17.5, 21 ve 24.5'te iner), araba 28'de ünlemin üstünde durur */
const BAS=164,ARABA=[[0,-112],[5.5,-105],[8.5,-76],[13,62],[17.5,218],[21,342],[24.5,436],[28,466],[33,453]],ZIPLA=[[7.5,17.5],[10.5,21],[13.5,24.5]],TK0=61,TK1=245;
const hizi=f=>ara(ARABA,f+.5)-ara(ARABA,f-.5);
function poz(f,zip=1){
 const s=1-ss(31,DUR,f),z=1+(.05*Math.exp(-f/2.3)+tepki(f-14,.018,2.6,.5)+tepki(f-28,.036,2.8,.6))*s,L=ara(ARABA,f),v=f<DUR?hizi(f):0;
 // alt sıra: tekerin ve inen harfin altındaki harf tuş gibi basılır
 const bas=[[0,0,.05],[0,1,.05],[0,2,.05],[0,3,.05],[0,4,.05],[5.500,0,.12],[17.500,0,.09],[17.500,1,.04],[21,1,.09],[21,2,.05],[24.500,2,.07],[24.500,3,.07],[28,4,.24],[28,3,.10],[28,2,.03]];
 const alt=KART.map((h,i)=>{let p=0;for(const[k,j,a]of bas)if(j===i){const q=f-k;p+=q<-1?0:q<0?a*(q+1):a*Math.exp(-q/2.5)*Math.cos(q*1.05)}
  if(f>5)for(const t of[TK0,TK1])p+=.07*(1-ss(.3,1.1,Math.abs(L+t-33-h.x)/(h.w/2+8)))*ss(5,8,f);
  return{b:p*s,r:i===4?(yay(f-27.500,.16,3.2,.95))*s:0}});
 const yer=x=>{let y=0;KART.forEach((h,i)=>{const u=Math.abs(x-33-h.x)/(h.w/2+8);y+=157*alt[i].b*(1-ss(.75,1.25,u))});return y};
 // üst sıra: araba gelince harf yerinde zıplar, araba geçince iner
 const ust=TOE.map((h,i)=>{const[a,b]=ZIPLA[i],u=cl((f-a)/(b-a)),hava=f>a&&f<b,q=f-b,cok=f<=a?.12*ss(a-2.4,a,f):0,in_=q>=0?.20*Math.exp(-q/2.2)*Math.cos(q*1.15)*s:0,uz=hava?.10*Math.sin(Math.PI*Math.min(1,u*1.6))*(1-u):0;
  const x=h.x+BAS*(1-mix(u,ss(0,1,u),.5));return{x,y:h.y-104*zip*4*u*(1-u)+(hava?0:yer(x+33)),r:hava?-.12*Math.sin(Math.PI*u)*(.4+.6*zip):0,sy:1-cok-in_+uz,sx:1+.5*(cok+in_)-.4*uz}});
 const ya=yer(L+TK0),yo=yer(L+TK1);
 // araba: havada girer, 5.5'te konar, gaza basınca burnu kalkar, durunca kıçı kalkar
 const gir=cl(f/5.5),kalk=-.15*(1-gir*gir)*s-.13*ss(5.5,8.5,f)*Math.exp(-Math.max(0,f-8.5)/3.2)*s,dal=yay(f-26.500,.30,3.0,.62)*s;
 const parmak=PARMAK.map((p,i)=>{const g=i*.55;return{yat:(-.22*ss(5.5,8.5,f-.3*i)*Math.exp(-Math.max(0,f-8.5-.3*i)/5)*Math.cos(Math.max(0,f-8.5)*.42)+yay(f-26-g,.50,3.6,.58))*s,
  uz:1+(.13*Math.exp(-f/2.5)*Math.cos(f*.9)+yay(f-5.5-g,-.20,3,.9)+yay(f-14-g,.13,3,.9)+yay(f-21-g,.10,3,.9)+yay(f-28-g,-.26,3,.9))*s,goz:1+.18*(Math.exp(-f/5)+ss(26,28,f)*Math.exp(-Math.max(0,f-28)/3))*s,bak:-.5*Math.exp(-f/4)*s,agiz:1+.8*(Math.exp(-f/5)+ss(26,28,f)*Math.exp(-Math.max(0,f-28)/3))*s}});
 const toz=[];for(const[b,x,y,r,dx,dy]of[[5.500,-62,-13,19,-6,-2.500],[8,-34,-12,21,-6,-3],[10.500,24,-11,14,-5,-2.500],[27.500,505,-8,14,-3.500,-2.500],[28.500,487,-10,17,-4,-3]]){const q=f-b;if(q>=0&&q<8.500)toz.push({x:x+dx*q*(1-q*.045),y:YOL+y+dy*q*(1-q*.05),r:r*ss(-.8,1.600,q)*(1-ss(3.200,8.500,q))})}
 return{z,alt,ust,toz,cizgi:[1,0,2].map(i=>1+(1.35*Math.exp(-f/(4.5+i))+.45*Math.max(0,tepki(f-28,1,3,.5)))*s),
  araba:{x:L,y:YOL+ARA+(ya+yo)/2-26*(1-gir*gir),aci:(yo-ya)/(TK1-TK0),kalk,dal,teta:L/31+1.9*Math.min(f,8.5),don:Math.max(1-ss(8,12,f),cl((Math.abs(v)-1.5)/9)),gy:(yay(f-5.5,14,3,.9)-yay(f-8.5,9,3,.8)+yay(f-17.5,6,3,.9)+yay(f-28,20,3,.9))*s,gd:0,parmak}}}
const DURAN=poz(DUR);

// oyunun ilk ekranı: logo durduktan sonra parmaklar her vuruşta sırayla zıplar
function canlan(f){const b=(f-42)/VURUS;if(b<0)return DURAN;const n=Math.floor(b),q=(b-n)*VURUS,guc=ss(0,1,b);
 return{...DURAN,araba:{...DURAN.araba,gy:yay(q,5*guc,3.2,.8),parmak:PARMAK.map((p,i)=>{const w=q-i*1.1;return{yat:yay(w,(n%2?.05:-.05)*guc,4,.6),uz:1+yay(w,.085*guc,3.2,.85),goz:1,bak:0,agiz:1}})}}}

/* ---------- çizim */
const CIZGI=[[-105,44],[-66,66],[-27,36]];       // [yükseklik, boy]: en uzunu ortada, yoksa üç çizgi E harfi gibi okunuyor
function harfKoy(g,h,p){g.translate(p.x??h.x,p.y??h.y);if(p.r)g.rotate(p.r);g.scale(h.k*(p.sx??1),h.k*(p.sy??1));g.transform(1,0,-EGIM,1,0,0);g.translate(-HARF[h.c].w/2,0)}
function yolYap(g,L,ic,dy){g.beginPath();for(const[h,p]of L){g.save();if(dy)g.translate(-dy*EGIM,dy);harfKoy(g,h,p);izle(g,HARF[h.c].d);if(ic)izle(g,HARF[h.c].i);g.restore()}}
// üç kırmızı çizgi: sağ ucu kalın, sol ucu sivri
function cizgiYol(g,P,dy){for(let i=0;i<3;i++){const[y,l]=CIZGI[i],x=-37-(y+66+dy)*EGIM,n=l*P.cizgi[i];g.moveTo(x-n+4.5*EGIM,y-4.5+dy);g.lineTo(x+9*EGIM,y-9+dy);g.lineTo(x-9*EGIM,y+9+dy);g.lineTo(x-n-4.5*EGIM,y+4.5+dy);g.closePath()}}
// bütün harflerin ve çizgilerin gölgesi, kalınlığı ve lacivert kenarı
function kenar(g,L,P){g.lineJoin='round';g.lineCap='round';for(const[dy,c]of[[DERIN+9,'rgba(8,12,34,.34)'],[DERIN,INK],[0,INK]]){g.strokeStyle=g.fillStyle=c;const dolu=c===INK;
  g.lineWidth=KENAR*2;yolYap(g,L,0,dy);g.stroke();if(dolu)g.fill();g.lineWidth=19;g.beginPath();cizgiYol(g,P,dy);g.stroke();if(dolu)g.fill()}}
function yuz(g,L,c){yolYap(g,L,1,0);g.fillStyle=c;g.fill('evenodd')}

function ciz(g,t,o){o=o||{};const f=Math.max(0,t*KARE),P=f<DUR?poz(f,o.zip??1):o.canli?canlan(f):DURAN,k=(o.en||867)/GENIS;
 g.save();g.translate(o.x??540,o.y??960);g.scale(k*P.z,k*P.z);g.rotate(DONUS);g.translate(-ORTA[0],-ORTA[1]);
 const A=KART.map((h,i)=>[h,{sy:1-P.alt[i].b,sx:1+.35*P.alt[i].b,r:P.alt[i].r}]),U=TOE.map((h,i)=>[h,P.ust[i]]),a=P.araba;
 kenar(g,[...A,...U],P);yuz(g,U,SARI);
 if(P.toz.length)for(const[ek,c]of[[4,INK],[0,BEYAZ]])for(const q of P.toz)if(q.r>1)for(const[u,v,m]of[[-.75,.12,.72],[.70,.18,.66],[0,-.28,1]])daire(g,q.x+u*q.r,q.y+v*q.r,q.r*m+ek,c);
 g.save();g.translate(a.x,a.y);if(a.aci)g.rotate(a.aci);if(a.kalk){g.translate(TK0,0);g.rotate(a.kalk);g.translate(-TK0,0)}if(a.dal){const px=a.dal>0?TK1:TK0;g.translate(px,0);g.rotate(a.dal);g.translate(-px,0)}
 g.scale(AOL,AOL);g.translate(0,-AZEMIN);arabaCiz(g,P===DURAN?null:a);g.restore();
 g.beginPath();cizgiYol(g,P,0);g.fillStyle=KIRMIZI;g.fill();yuz(g,A,BEYAZ);g.restore()}

kok.TOEKART_LOGO={ciz,SURE,DURMA:DUR/KARE,VURUSLAR:[0,14/30,28/30],arabaCiz,poz};
})(typeof window!=='undefined'?window:globalThis);
