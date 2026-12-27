/* Toe Kart sayfasının hareketi. Bölümler bolumler.js içinde, yazılar bu dosyanın başındaki TR sözlüğünde. */
(()=>{
'use strict';
const $=k=>document.getElementById(k),kok=document.documentElement,simdi=()=>performance.now();
const kis=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ara=(a,b,t)=>a+(b-a)*t,yumus=t=>t*t*(3-2*t);
const az=matchMedia('(prefers-reduced-motion:reduce)'),bilgisayar=matchMedia('(min-width:900px) and (min-height:501px)');

// ───────── dil: İngilizcesi index.html içinde, Türkçesi burada
const TR={
 atla:'Nasıl oynandığına geç',nav_sayfa:'Sayfa',nav_nasil:'Nasıl oynanır',nav_ulke:'Ülkeler',nav_oyun:'Oyun',ses_ac:'Ses kapalı',ses_kapa:'Ses açık',
 h1:'DÜNYAYI <br class="dar">AYAKLARINLA SÜR',kisa:'Sol ayak fren, sağ ayak gaz.',
 ilk_sol:'Toe Kart, ayak parmaklarınla oynadığın bir sürüş oyunu. Her video seni yeni bir ülkeye götürüyor.',
 ilk_sag:'Hadi, bu ayakları ödünç al. Kutu yere inince <span class="klavye">frene <kbd>F</kbd>, gaza <kbd>J</kbd> ile bas.</span><span class="parmakla">FREN ya da GAZ pedalına dokun.</span>',
 balon:'AYNI OJEDEN,<br>LÜTFEN.',isi:'AYAK ISISI',oto:'OTOMATİK',fren:'FREN',gaz:'GAZ',ipucu:'Şimdilik elinle bas',
 ayak_alt:'Kırmızı üstüne beyaz puantiyeli ojeli iki ayak, fren ve gaz pedalında',bitis_izle:'Sıra senin ayaklarında',tekrar:'Bir daha',
 tam:'TAM ÜSTÜNE!',iyi:'GÜZEL!',yanlis:'ÖBÜR AYAK!',sonuc:n=>`10 PARMAKTA ${n} TAM VURUŞ`,
 devam:'Yola devam etmek için <span class="klavye"><kbd>J</kbd></span><span class="parmakla">GAZ</span>',
 n_baslik:'İKİ AYAĞINI <br>DA YERE KOY',n_ekran:'Nikaragua videosundan kareler: kutular iki şeritten aşağı iniyor, ayaklar pedallara basıyor',
 n_1:'Bir Toe Kart videosu aç. Telefonu ayaklarının görebileceği bir yere koy.',
 n_2:'<b class="kutu kf" lang="en">BRAKE</b> fren, sol ayağın işi. <b class="kutu kg" lang="en">GAS</b> gaz, sağ ayağın işi. Kutu yere inince sen de yere bas.',
 n_3:'Kaçırdıklarını say. Dürüst ol, ayakların biliyor.',n_0:'EFSANE',n_13:'ÇAYLAK',n_4:'OTOBÜSE BİN',n_not:'Her video yaklaşık 40 saniye. Kumanda yok, indirme yok.',
 y_baslik:n=>`${n} ÜLKE, <br>SIFIR EL`,y_alt:'Her ülkenin kendi yolu, kendi baş belası ve kendi ojesi var.',
 izle:ad=>`${ad} videosunu YouTube'da izle`,boya:ad=>`<span class="boyali">${ad[0]}</span>${ad.slice(1).replace(' ','<br>')}`,ezgi_ad:'Ezgi:',
 j_tabela:'SIRADAKİ<br>DURAK',
 o_baslik:'OYUNU DA <br>YAPIYORUZ',o_1:'Yollar aynı, parmaklar aynı ama bu kez gerçekten sen sürüyorsun. Bir telefon ve iki başparmak yeter.',
 o_2:"Henüz tarih yok. Hazır olunca Instagram ve YouTube'da söyleriz.",o_ekran:'Oyun ekranı: dost canlısı bir boğa arabayı durdurup aynı ojeden istiyor',o_serit:'YAPIM AŞAMASINDA&ensp;YAPIM AŞAMASINDA&ensp;YAPIM AŞAMASINDA',o_alt:'Henüz bitmemiş oyundan gerçek bir ekran.',
 s_baslik:'SIRADAKİ <br>ÜLKE HANGİSİ? 🌍',s_1:'Her video bu soruyla bitiyor. Ülkeni en yeni videonun altına yaz.',s_yt:"YouTube'da yaz",s_ig:"Instagram'da yaz",s_bos:'SENİNKİ?',
 a_takip:'Ayakları takip et:',a_oyun:'Bu yalnız bir oyun. Araba kullanırken asla oynama.',a_kucuk:'Animasyonlar yapay zekâ yardımıyla yapılıyor. Yollar, hayvanlar ve yanardağlar gerçeklerinin çizgi film hâli. Müzikler eski ezgilerin kendi düzenlememiz.',
 d_ilk:'BAŞLANGIÇ',d_nasil:'NASIL OYNANIR',d_yol:'ÜLKELER',d_oyun:'OYUN',d_sira:'SIRA SENDE',ileri:ad=>`Gaz: ileri, ${ad}`,geri:ad=>`Fren: geri, ${ad}`,surucu:'Sayfayı sür',sayfa:'Toe Kart: ayaklarınla sür'
};
const EN={y_baslik:n=>`${n} COUNTRIES, <br>ZERO HANDS`,izle:ad=>`Watch ${ad} on YouTube`,boya:ad=>`<span class="boyali">${ad[0]}</span>${ad.slice(1).replace(' ','<br>')}`,ezgi_ad:'Tune:',
 j_tabela:'COMING<br>NEXT',s_bos:'YOURS?',
 d_ilk:'START',d_nasil:'HOW TO PLAY',d_yol:'COUNTRIES',d_oyun:'THE GAME',d_sira:'YOUR TURN',ileri:ad=>`Gas: next, ${ad}`,geri:ad=>`Brake: back, ${ad}`,surucu:'Drive the page',sayfa:document.title,
 ses_kapa:'Sound is on',tam:'PERFECT!',iyi:'NICE!',yanlis:'OTHER FOOT!',sonuc:n=>`${n} OF 10 TOES ON THE BEAT`};
// ───────── mağaza düğmesi: iPhone App Store'a, Android Google Play'e gider, bilgisayarda ikisi birden görünür.
// true: oyun o mağazada açıldı, düğme çalışır. false: COMING SOON yazar ve bağlantı olmaz.
const MAGAZA={ios:false,android:true},MAGAZA_YER={ios:'https://apps.apple.com/app/id6852151631',android:'https://play.google.com/store/apps/details?id=com.moodzy.toekart'};
// tek mağaza açıkken onun düğmesi her cihazda ve en başta durur. İkisi de açılınca her telefon yine yalnız kendi mağazasını görür.
const TEK=MAGAZA.ios!==MAGAZA.android?(MAGAZA.ios?'ios':'android'):'';
const CIHAZ=/iPhone|iPad|iPod/.test(navigator.userAgent)||/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1?'ios':/Android/.test(navigator.userAgent)?'android':'';
for(const[m,en,de,den]of[['ios','the App Store',"App Store'da","App Store'dan"],['android','Google Play',"Google Play'de","Google Play'den"]]){
  const v=MAGAZA[m];EN[`m_${m}_b`]=v?'GET THE GAME':'COMING SOON';TR[`m_${m}_b`]=v?'OYUNU İNDİR':'ÇOK YAKINDA';EN[`m_${m}_k`]=(v?'on ':'to ')+en;TR[`m_${m}_k`]=v?den:de;
  for(const a of document.querySelectorAll(`.magaza[data-m=${m}]`)){a.hidden=!!CIHAZ&&CIHAZ!==m&&m!==TEK;if(v){a.href=MAGAZA_YER[m];if(!CIHAZ){a.target='_blank';a.rel='noopener'}}}
}
if(TEK){
  for(const k of document.querySelectorAll('.magazalar'))k.prepend(k.querySelector(`[data-m=${TEK}]`));
  const sol=document.querySelector('.yan.sol .magaza'),sag=document.querySelector('.yan.sag .magaza');if(sol.dataset.m!==TEK){const y=sag.nextSibling;sol.before(sag);y.before(sol)}
}
if(MAGAZA.ios||MAGAZA.android){
  const iki=MAGAZA.ios&&MAGAZA.android,tel=MAGAZA.ios?'iPhone':'Android',obur=MAGAZA.ios?'Android':'iPhone';
  Object.assign(EN,{o_baslik:'THE GAME <br>IS HERE',o_2:iki?'Free on iPhone and Android.':`Free on ${tel}. Coming soon to ${obur}.`,o_serit:'SHOES OFF&ensp;SHOES OFF&ensp;SHOES OFF',o_alt:'A real screen from the game.'});
  Object.assign(TR,{o_baslik:'OYUN <br>ÇIKTI',o_2:iki?"iPhone'da ve Android'de ücretsiz.":`${MAGAZA.ios?"iPhone'da":"Android'de"} ücretsiz. ${MAGAZA.ios?"Android'e de":"iPhone'a da"} yakında geliyor.`,o_serit:'AYAKKABILARI ÇIKAR&ensp;AYAKKABILARI ÇIKAR&ensp;AYAKKABILARI ÇIKAR',o_alt:'Oyundan gerçek bir ekran.'});
}
let dil='en';
const LISTE=window.TOEKART?.bolumler||[],YAYIN=LISTE.filter(b=>b.durum==='yayinda'),ENYENI=YAYIN[YAYIN.length-1];
const SAYILAR={en:'ZERO ONE TWO THREE FOUR FIVE SIX SEVEN EIGHT NINE TEN'.split(' '),tr:'SIFIR BİR İKİ ÜÇ DÖRT BEŞ ALTI YEDİ SEKİZ DOKUZ ON'.split(' ')};
for(const b of LISTE)for(const a of['ad','yer','espri','ayaklar','ezgi','sur'])if(b[a]){EN[b.id+'.'+a]=b[a].en;TR[b.id+'.'+a]=b[a].tr??b[a].en}

// beş çizgi parmak: logodaki parmakların aynısı, tırnakta bölümün ojesi
const PARMAK={
 k:'<svg viewBox="474 332 174 300"><path d="M505.800 720V502C486 478 485 431 492 409 496 361 528 344 561 344S626 361 630 409C637 431 636 478 616.200 502V720z" fill="url(#k-ten)" stroke="#121826" stroke-width="22"/>',
 b:'<svg viewBox="578 200 284 420"><path d="M627.200 720V479C595 439 592 361 604 323 611 242 664 214 720 214S829 242 836 323C848 361 845 439 812.800 479V720z" fill="url(#k-ten)" stroke="#121826" stroke-width="26"/>'
};
const cizgi=(d,w)=>`<path d="${d}" fill="none" stroke="#121826" stroke-width="${w}" stroke-linecap="round"/>`,gozK=(x,y,r,k)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#121826" stroke-width="${r*.45}"/><circle cx="${x+k}" cy="${y}" r="${r*.5}" fill="#121826"/>`;
const AGIZ={g:cizgi('M542 488q19 20 38 0',10),o:'<ellipse cx="561" cy="496" rx="11" ry="13" fill="#121826"/>',h:'<path d="M537 484h48q-4 32-24 32t-24-32z" fill="#121826"/>'};
function parmak(tur,agiz,oje,{o=1,n=0,bak=5}={}){
  const y=tur==='k'?`<g class="goz">${gozK(541,458,17,bak)}${gozK(581,458,17,bak)}</g>`+AGIZ[agiz]:`<g class="goz">${gozK(686,402,32,bak*2.200)}${gozK(764,402,32,bak*2.200)}</g>`+cizgi('M686 462q40 42 80 0',15);
  return`<span class="parmak ${tur}" style="--o:${o};--n:${n}">${PARMAK[tur]}${y}</svg><i class="tir" style="background:${oje}"></i></span>`;
}
const besli=(oje,s={})=>[['k','o',.98],['k','g',1.060],['k','h',1.140],['k','g',1.300],['b','',2.150]].map(([t,a,o],n)=>parmak(t,a,t==='b'&&s.ojeBas||oje,{o,n,...s})).join('');
const OYNAT='<svg viewBox="0 0 24 24"><path d="M5 2.500v19L22 12z"/></svg>',NOTA='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3.500 21 1v14.500a3.800 3.300 0 1 1-2.500-3.100V6.200l-7 1.500v10.800A3.800 3.300 0 1 1 9 15.400z"/></svg>';
$('bolumler').outerHTML=LISTE.map((b,i)=>{
  if(b.durum!=='yayinda')return`<section class="ulke sirada${b.ad.en.includes(' ')?' iki':''}" id="${b.id}" data-durak="${b.id}.ad"><div class="ham"><div class="parmaklar" aria-hidden="true">${besli('#f4ddcb',{bak:-3})}</div><h3 data-i="boya:${b.id}.ad">${b.ad.en}</h3><p class="tabela2" data-i="j_tabela"></p></div></section>`;
  const t=b.terlik,r=b.renk||{zemin:'#2f74b8',koyu:'#1b5a9f',vurgu:'#ffc531'};
  return`<section class="ulke${i%2?' ters':''}" id="${b.id}" data-durak="${b.id}.ad" style="--z:${r.zemin};--k:${r.koyu};--v:${r.vurgu}${r.yazi?';--yazi:'+r.yazi:''}${r.desen?';--desen:'+r.desen:''}">
 <div class="etek ${b.etek||'duz'}" aria-hidden="true"><i></i></div>
 <div class="ic"><div class="ust1"><h3 data-i="${b.id}.ad">${b.ad.en}</h3></div>
 <a class="afis" href="${b.youtube}" target="_blank" rel="noopener" data-i-aria="izle:${b.id}.ad" aria-label=""><span class="kapak"><img src="${b.kapak}" width="1080" height="1920" alt="" data-i-alt="${b.id}.yer" loading="lazy" decoding="async">${b.dalga?`<canvas data-b="${i}"></canvas>`:''}</span>${b.nida?`<span class="nida" lang="en" aria-hidden="true">${b.nida}</span>`:''}<span class="izle" aria-hidden="true">${OYNAT}</span></a>
 <p class="espri" data-i="${b.id}.espri"></p>
 <div class="ojekart"><div class="parmaklar" aria-hidden="true">${besli(b.oje||'#d3141d',{ojeBas:b.ojeBas})}${t?`<span class="bant${t.biye?' biye':''}" style="--b:${t.renk};--d:${t.dikis||'transparent'};--e:${t.biye||'transparent'}"></span>`:''}</div><p data-i="${b.id}.ayaklar"></p></div>
 <div class="git"><a class="dugme${b.dugme==='krem'?' ikinci':''}" href="${b.youtube}" target="_blank" rel="noopener" data-i="${b.id}.sur"></a>${b.ezgi?`<p class="ezgi">${NOTA}<span><span data-i="ezgi_ad"></span> <span data-i="${b.id}.ezgi"></span></span></p>`:''}</div></div></section>`;
}).join('\n');
for(const e of document.querySelectorAll('[data-i]'))EN[e.dataset.i]??=e.innerHTML;
for(const e of document.querySelectorAll('[data-i-aria]'))EN[e.dataset.iAria]??=e.getAttribute('aria-label');
const yaz=k=>(dil==='tr'?TR:EN)[k]??EN[k]??'';
const cevir=k=>{if(k==='y_baslik')return yaz(k)(SAYILAR[dil][YAYIN.length]??YAYIN.length);const[a,b]=k.split(':'),y=yaz(a);return typeof y==='function'?y(yaz(b)):y};

// ───────── ilk ekran
const ilk=$('top'),kokpit=$('kokpit'),cam=$('cam'),yol=$('yol'),ayakC=$('ayak'),ag=ayakC.getContext('2d'),serit=$('serit'),sg=serit.getContext('2d');
const AYAK={B:{bas:false,t0:-1e9,e:0,panik:-1e9},G:{bas:false,t0:-1e9,e:0,panik:-1e9}},RENK={B:'#f2382c',G:'#0fb765'};
const SIRA=['G','G','B','G','B','G','B','G','B','B'],VURUS=560,ADIM=.57,SON=5.96; // on parmak, on vuruş: solda beş fren, sağda beş gaz
// on tırnak: her isabette o ayağın bir tırnağı boyanır, başparmaktan dışa doğru
for(const o of document.querySelectorAll('[data-tir]'))o.innerHTML=[5,4,3,2,1].map(n=>`<li class="p${n}"></li>`).join('');
const boya=(p,n)=>{for(const l of document.querySelectorAll(`[data-tir=${p}] .p${n}`))l.classList.add('boya')};
let k=0,kBas=-1e9,hedef=0,hiz=0,goster=0,tamSay=0,hal='bekle',bittiT=0,panikBit=0,isik=[],soz=null,gorunur=true,boz=true;

const POZ={};
const pozYukle=ad=>new Promise(r=>{const i=new Image();i.onload=()=>{POZ[ad]=i;boz=true;r()};i.onerror=r;i.src=`ayak/ilk/${ad}.webp`});
pozYukle('rest').then(()=>Promise.all([1,2,3,4,5].map(i=>pozYukle('press'+i)))).then(()=>Promise.all([3,4,5,6].map(i=>pozYukle('panic'+i)).concat(Array.from({length:14},(_,i)=>pozYukle('wave'+(i*2+1))))));

const PANIK=[3,4,6,5,3,5];
function poz(p,t){
  const a=AYAK[p],n=Math.round(a.e*5);
  if(t<panikBit)return'panic'+PANIK[Math.floor(t/62)%6];
  if(n)return'press'+n;
  if(t-a.panik<340)return'panic'+PANIK[Math.floor(t/62)%6];
  if((hal==='bekle'||hal==='bitti')&&!az.matches)return'wave'+(Math.floor(t/95+(p==='G'?0:3))%14*2+1);
  return'rest';
}
let sonPoz='';
function ayakCiz(t){
  const l=poz('B',t),r=poz('G',t),im=POZ[l]||POZ.rest,ir=POZ[r]||POZ.rest,eB=AYAK.B.e,eG=AYAK.G.e,ad=l+r+eB.toFixed(2)+eG.toFixed(2);
  if(!im||(ad===sonPoz&&!boz))return;sonPoz=ad;
  ag.globalCompositeOperation='source-over';ag.globalAlpha=1;
  ag.drawImage(im,0,0,im.width/2,im.height,0,0,432,672);ag.drawImage(ir,ir.width/2,0,ir.width/2,ir.height,432,0,432,672);
  ag.globalCompositeOperation='screen';
  for(const[p,x]of[['B',262],['G',598]]){const e=AYAK[p].e;if(e<.03)continue;const g=ag.createRadialGradient(x,120,10,x,120,250);g.addColorStop(0,RENK[p]);g.addColorStop(1,'rgba(0,0,0,0)');ag.globalAlpha=e*.62;ag.fillStyle=g;ag.fillRect(x-260,0,520,400)}
}

// şeritler ve kutular: basit perspektif, z=0 ayakların önü, z büyüdükçe ufuk
let G=0,HK=0,CH=0,yU=0,yB=0;
const patla=$('patla'),logo=window.TOEKART_LOGO,tuval=patla.querySelector('canvas'),LOGO_MS=1900;
let logoPoz=null,logoBas=0,logoDurdu=false;
function logoOlcu(){
  if(!logo?.ciz||!ilk.classList.contains('panik'))return;
  const camR=cam.getBoundingClientRect(),baslik=ilk.querySelector('.baslik').getBoundingClientRect();
  const ust=baslik.right>camR.left?Math.max(0,baslik.bottom-camR.top+12):0;
  const alt=G*.045,en=Math.min(.8*G,Math.max(1,CH-ust-alt)/.62),w=en*1.25,h=en*.62;
  const o=Math.min(devicePixelRatio||1,2);
  tuval.width=Math.ceil(w*o);tuval.height=Math.ceil(h*o);
  tuval.style.width=w+'px';tuval.style.height=h+'px';
  tuval.getContext('2d').setTransform(o,0,0,o,0,0);
  patla.style.bottom=alt+'px';
  logoPoz={x:w/2,y:en*.35,en,zip:kis(en/(G*.8),.6,1)};
  logoDurdu=false;
}
function logoCiz(t){
  if(!logoPoz||logoDurdu)return;
  const g=tuval.getContext('2d'),sn=Math.max(0,t-logoBas)/1000;
  g.clearRect(0,0,tuval.width,tuval.height);
  logo.ciz(g,sn,logoPoz);
  logoDurdu=sn>=logo.DURMA;
}
function olcu(){
  G=kokpit.clientWidth;HK=kokpit.clientHeight;CH=cam.clientHeight;
  const o=Math.min(devicePixelRatio||1,2);serit.width=G*o;serit.height=HK*o;serit.style.height=HK+'px';sg.setTransform(o,0,0,o,0,0);
  const vh=G*888/960;yU=CH-vh*.545;yB=CH+G*.165;boz=true;
  logoOlcu();
}
const N=(x,z)=>{const f=1/(1+z);return[G*.515+(x-.515)*G*f,yU+(yB-yU)*f]};
const KUTU={B:[.165,.435],G:[.592,.802]};
function dort(p,z0,z1){const[a,b]=KUTU[p],q=[N(a,z0),N(b,z0),N(b,z1),N(a,z1)];sg.beginPath();q.forEach((v,i)=>i?sg.lineTo(...v):sg.moveTo(...v));sg.closePath();return q}
const YAZI='"Avenir Next Condensed","Roboto Condensed","Barlow Condensed",sans-serif-condensed,Bahnschrift,"Arial Narrow",Impact,sans-serif';
function harf(s,x,y,px,{c='#fff',k:kal=0,en=1e9,sq=1,it=''}={}){sg.save();sg.translate(x,y);sg.font=`${it} 900 ${px}px ${YAZI}`;const w=sg.measureText(s).width,o=Math.min(1,en/w);sg.scale(o,o*sq);sg.textAlign='center';sg.textBaseline='middle';if(kal){sg.lineJoin='round';sg.lineWidth=px*kal;sg.strokeStyle='#121826';sg.strokeText(s,0,0)}sg.fillStyle=c;sg.fillText(s,0,0);sg.restore()}
function seritCiz(t){
  sg.clearRect(0,0,G,HK);if(hal==='bitti'||hal==='son')return;
  const konum=k?k-1+Math.min(1,(t-kBas)/VURUS):0,DZ=.40;
  for(const p of['B','G']){
    dort(p,0,9);const g=sg.createLinearGradient(0,yB,0,yU);g.addColorStop(0,'rgba(18,24,38,.66)');g.addColorStop(.7,'rgba(18,24,38,.42)');g.addColorStop(1,'rgba(18,24,38,0)');sg.fillStyle=g;sg.fill();
    sg.lineWidth=Math.max(1.500,G*.004);sg.strokeStyle=RENK[p];for(const x of KUTU[p]){sg.beginPath();sg.moveTo(...N(x,0));sg.lineTo(...N(x,4.500));sg.stroke()}
  }
  const bek=hal==='bekle'&&!az.matches?.5+.5*Math.sin(t/210):0;
  for(const p of['B','G']){const e=AYAK[p].e;dort(p,0,.17);sg.fillStyle=e>.3?RENK[p]:'rgba(255,255,255,.14)';sg.fill();sg.lineWidth=Math.max(2.500,G*.0075);sg.strokeStyle='#fff6e0';sg.stroke()}
  for(let i=Math.min(SIRA.length-1,k+6);i>=k;i--){
    const z=(i-konum)*DZ;if(z>3)continue;const p=SIRA[i],z0=Math.max(0,z),sars=i===k&&soz&&soz.y&&t-soz.t<260?Math.sin(t/16)*G*.008:0;
    sg.save();sg.translate(sars,i===k&&k===0?-bek*G*.012:0);const q=dort(p,z0+.008,z0+.162),son=i===SIRA.length-1;
    sg.fillStyle=RENK[p];sg.fill();sg.lineWidth=Math.max(1.500,G*.0065/(1+z0));sg.strokeStyle='#fff';sg.stroke();
    const mx=(q[0][0]+q[1][0]+q[2][0]+q[3][0])/4,my=(q[0][1]+q[3][1])/2,h=q[0][1]-q[3][1],w=q[2][0]-q[3][0];
    if(h>7)harf(yaz(p==='B'?'fren':'gaz')+(son&&p==='B'?'!':''),mx,my+h*.05,h*.86,{en:w*.84,sq:.9});sg.restore();
  }
  isik=isik.filter(v=>t-v.t<420);
  for(const v of isik){const q=(t-v.t)/420,[a,b]=KUTU[v.p],c=N((a+b)/2,.07),rx=(b-a)*G*.56,ry=G*.05;sg.globalAlpha=1-q;sg.strokeStyle=v.tam?'#ffc531':RENK[v.p];sg.lineWidth=G*.009*(1-q)+1;for(let i=0;i<18;i++){const o=i/18*6.283,r0=1+q*.5,r1=r0+.2*(1-q)+.06;sg.beginPath();sg.moveTo(c[0]+Math.cos(o)*rx*r0,c[1]+Math.sin(o)*ry*r0);sg.lineTo(c[0]+Math.cos(o)*rx*r1,c[1]+Math.sin(o)*ry*r1);sg.stroke()}sg.globalAlpha=1}
  if(soz){const q=(t-soz.t)/620;if(q>=1)soz=null;else{sg.globalAlpha=q>.75?(1-q)*4:1;const b=q<.14?1.5-q/.14*.5:1;harf(soz.s,G*.5,CH-G*.33-q*G*.02,G*.105*b,{c:soz.c,k:.24,en:G*.9,it:'italic'});sg.globalAlpha=1}}
}

// ───────── sayaç: kodu yalnız yayındaki siteye yayinla.sh ekler. Burada yoksa hiçbir şey gönderilmez.
const sirada=[],sayildi=new Set();
const gonder=()=>{const g=window.goatcounter;if(g&&g.count)while(sirada.length)try{g.count(sirada.shift())}catch{}};
const say=(ad,baslik)=>{if(sayildi.has(ad))return;sayildi.add(ad);sirada.push({path:ad,title:baslik,event:true});gonder()};
document.querySelector('script[data-goatcounter]')?.addEventListener('load',gonder);
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="https:"]');if(!a)return;
  const b=YAYIN.find(b=>b.youtube===a.getAttribute('href')),y={'www.instagram.com':'Instagram','www.youtube.com':'YouTube','x.com':'X'}[a.hostname];
  if(b)say('video-'+b.id,'Video: '+b.ad.tr);else if(y)say('hesap-'+y.toLowerCase(),'Hesap: '+y);
});

// parmağın değdiği an: sayfa meşgulken geç işlenen dokunuş puan kaybettirmesin
const an=e=>{const t=simdi(),v=e.timeStamp;return v>0&&v<=t&&t-v<2000?v:t};
function bas(p,v=simdi()){
  const t=simdi(),a=AYAK[p];a.bas=true;a.t0=t;tikla(p);
  if(hal==='bitti'&&!gezi&&p==='G'&&t-bittiT>500){durakGit(1,p);return}
  if(hal==='bitti'||hal==='son'||!gorunur)return;
  const gec=k?(v-kBas)/VURUS:1;
  if(SIRA[k]!==p){a.panik=t;soz={s:yaz('yanlis'),c:'#ff8a80',t,y:true};ses.yanlis();return}
  if(gec<.5)return;
  const fark=k?Math.abs(v-kBas-VURUS):0,tam=k>0&&fark<115;if(tam||!k)tamSay++;
  soz={s:yaz(tam||!k?'tam':'iyi'),c:tam||!k?'#ffc531':'#fff6e0',t};isik.push({p,t,tam});
  boya(p,SIRA.slice(0,k+1).filter(x=>x===p).length);ses.vurus(p,k);
  if(!k)say('surus-basladi','Deneme sürüşü başladı');
  k++;kBas=v;hal='sur';ilk.classList.add('oynadi');hedef=k<SIRA.length?k*ADIM:SON;
  if(k===SIRA.length){
    hal='son';
    if(!az.matches){
      panikBit=t+LOGO_MS;logoBas=t;ilk.classList.add('panik');
      if(logo?.ciz){patla.querySelector('span').hidden=true;tuval.hidden=false;logoOlcu();logoCiz(t)}
    }
    setTimeout(bitir,az.matches?60:LOGO_MS);
  }
}
function birak(p){AYAK[p].bas=false;for(const b of document.querySelectorAll('.pedal'+p))b.classList.remove('basili')}
function tikla(p){for(const b of document.querySelectorAll('.pedal'+p))b.classList.add('basili')}
function bitir(){
  // Yavaş cihazlarda atlanan kareler yüzünden boğa uzakta kalmasın.
  yol.pause();yol.currentTime=SON;
  hal='bitti';bittiT=simdi();isik=[];soz=null;say('surus-bitti','Deneme sürüşü bitti');
  ilk.classList.remove('panik');ilk.classList.add('bitti');$('bitis').hidden=false;
  $('sonuc').textContent=yaz('sonuc')(tamSay);boz=true;uyan();
}
function bastan(){k=0;kBas=-1e9;hedef=0;tamSay=0;hal='bekle';isik=[];soz=null;panikBit=0;ilk.classList.remove('oynadi','bitti','panik');$('bitis').hidden=true;for(const l of document.querySelectorAll('.tirnaklar .boya'))l.classList.remove('boya');yol.pause();try{yol.currentTime=0}catch{}boz=true;uyan()}

// yol videosu: her vuruşta hedef ileri gider, araba oraya kadar hızlanıp yavaşlar
let oran=0,oynamaz=false;
function surus(){
  const kalan=hedef-yol.currentTime;
  if(az.matches||oynamaz){if(!yol.paused)yol.pause();if(Math.abs(kalan)>.05&&!yol.seeking)yol.currentTime=hedef;hiz=0;return}
  if(kalan>.035){hiz=kis(kalan*2.900,.5,3.200);if(Math.abs(hiz-oran)>.12){oran=hiz;yol.playbackRate=hiz}if(yol.paused)yol.play().catch(()=>{oynamaz=true})}
  else{hiz=0;if(!yol.paused)yol.pause()}
}

let donuyor=false,onceki=0;
function kare(t){
  if(!gorunur){donuyor=false;return}
  // kimse oynamazken saniyede 15 kare yeter
  if(!boz&&t-onceki<62&&(hal==='bekle'||hal==='bitti')&&!soz&&!isik.length&&![AYAK.B,AYAK.G].some(a=>a.bas||a.e>0||t-a.t0<400)&&goster<.5){requestAnimationFrame(kare);return}
  const dt=Math.min(60,t-onceki);onceki=t;
  for(const p of['B','G']){const a=AYAK[p],b=a.bas||t-a.t0<85;a.e=b?Math.min(1,a.e+dt/42):Math.max(0,a.e-dt/125)}
  surus();goster+=(hiz*36-goster)*.14;
  const v=Math.round(goster),isi=28+Math.round(k*1.600+v*.06)+'°C';
  if($('hiz').textContent!==String(v))$('hiz').textContent=v;
  if($('isi').textContent!==isi)$('isi').textContent=isi;
  const vt=hal==='bekle'||hal==='bitti'?0:3;if(+$('vites').dataset.v!==vt){$('vites').dataset.v=vt;[...$('vites').children].forEach((e,i)=>e.classList.toggle('on',i===vt))}
  ayakCiz(t);seritCiz(t);if(hal==='son')logoCiz(t);boz=false;requestAnimationFrame(kare);
}
function uyan(){if(!donuyor&&gorunur){donuyor=true;onceki=simdi();requestAnimationFrame(kare)}}

// ───────── ses: yalnız ziyaretçi düğmeye basınca. Dosya yok, sesler tarayıcıda üretiliyor
const ses={AC:null,acik:false,cik:null,
  kur(){const A=new(window.AudioContext||window.webkitAudioContext)(),k=A.createDynamicsCompressor(),g=A.createGain();g.gain.value=.5;g.connect(k);k.connect(A.destination);this.AC=A;this.cik=g},
  zil(f,t=0,v=.3){const A=this.AC,b=A.createBiquadFilter(),g=A.createGain(),z=A.currentTime+t;b.type='bandpass';b.frequency.value=f*1.900;b.Q.value=1.100;g.gain.setValueAtTime(v,z);g.gain.exponentialRampToValueAtTime(.001,z+.36);b.connect(g);g.connect(this.cik);for(const c of[1,1.483]){const o=A.createOscillator();o.type='square';o.frequency.value=f*c;o.connect(b);o.start(z);o.stop(z+.4)}},
  davul(t=0,v=.95){const A=this.AC,o=A.createOscillator(),g=A.createGain(),z=A.currentTime+t;o.frequency.setValueAtTime(150,z);o.frequency.exponentialRampToValueAtTime(42,z+.16);g.gain.setValueAtTime(v,z);g.gain.exponentialRampToValueAtTime(.001,z+.3);o.connect(g);g.connect(this.cik);o.start(z);o.stop(z+.32)},
  vurus(p,k){if(!this.acik)return;const n=[0,0,3,0,-2,0,5,3,0,7][k%10];this.davul();this.zil(392*2**(n/12));if(k===9)for(const[i,d]of[[7,.16],[10,.32],[12,.48]])this.zil(392*2**(i/12),d,.24)},
  yanlis(){if(!this.acik)return;const A=this.AC,o=A.createOscillator(),g=A.createGain(),z=A.currentTime;o.type='sawtooth';o.frequency.setValueAtTime(120,z);o.frequency.linearRampToValueAtTime(70,z+.2);g.gain.setValueAtTime(.22,z);g.gain.exponentialRampToValueAtTime(.001,z+.24);o.connect(g);g.connect(this.cik);o.start(z);o.stop(z+.26)},
  durak(p){if(this.acik){this.davul(0,.7);this.zil(p==='G'?523:349,0,.16)}}
};
$('ses').onclick=()=>{ses.acik=!ses.acik;if(ses.acik){if(!ses.AC)ses.kur();ses.AC.resume();ses.davul();ses.zil(392)}else ses.AC?.suspend();$('ses').setAttribute('aria-pressed',ses.acik);sesYaz()};
function sesYaz(){const s=$('ses').querySelector('span');s.dataset.i=ses.acik?'ses_kapa':'ses_ac';s.innerHTML=yaz(s.dataset.i)}

// ───────── iki pedal: ilk ekranda oyunun pedalları, aşağıda sayfanın gazı ve freni
const pedal={},surucu=document.createElement('nav');surucu.dataset.iAria='surucu';document.body.append(surucu);
const tabela=document.createElement('div');tabela.className='tabela';tabela.setAttribute('aria-hidden','true');tabela.innerHTML='<b></b><svg viewBox="-24 188 1150 722"><use href="#kartcizim"/></svg>';
for(const[p,ad]of[['B','fren'],['G','gaz']]){
  const b=document.createElement('button');b.type='button';b.className='pedal pedal'+p;b.tabIndex=-1;
  b.innerHTML=`<span class="tepe" aria-hidden="true">${parmak('b','','linear-gradient(150deg,#ff5a4a,#d3141d 60%,#b30d16)',{bak:p==='B'?5:-5})}</span><span class="levha"><kbd aria-hidden="true"><u>${p==='B'?'F':'J'}</u><i>${p==='B'?'↑':'↓'}</i></kbd><span class="yazi" data-i="${ad}">${yaz(ad)}</span></span>`;pedal[p]=b;
}
surucu.append(pedal.B,tabela,pedal.G);
let duraklar=[...document.querySelectorAll('[data-durak]')],simdiki=0,gezi=false,hedefD=-1,hedefT=-1e9;
const tabAd=tabela.querySelector('b'),tabKart=tabela.querySelector('svg'),bant=document.querySelector('.yolserit'),araba=$('araba');
function konumla(){
  const W=innerWidth,H=innerHeight,y=scrollY,genis=bilgisayar.matches,ilkH=ilk.offsetHeight,q=az.matches?(y>ilkH*.5?1:0):yumus(kis(y/(ilkH*.62)));
  const alt=parseFloat(getComputedStyle(tabela).bottom)||12,tw=tabela.offsetWidth+8,ps=genis?.36:.3,pw=220*ps,ph=236*ps;
  for(const p of['B','G']){
    const hx=p==='B'?W/2-tw/2-pw-2:W/2+tw/2+2,hy=H-alt-ph-3,b=pedal[p];let x,z,s;
    if(genis){const r=$('yuva'+p).getBoundingClientRect(),s0=r.width/220;x=ara(r.left,hx,q);z=ara(r.top,hy,q);s=ara(s0,ps,q)}
    else{x=hx;z=hy+(1-kis(q*1.600-.6))*(ph+90);s=ps}
    b.style.transform=`translate(${x.toFixed(1)}px,${z.toFixed(1)}px) scale(${s.toFixed(4)})`;b.style.visibility=!genis&&q<.4?'hidden':'visible';
  }
  const g=q>.86;if(g!==gezi){gezi=g;document.body.classList.toggle('gezi',g);for(const p of['B','G']){pedal[p].tabIndex=g?0:-1;birak(p)}etiket()}
  // hangi duraktayız, küçük kart nerede
  const u=duraklar.map(e=>e.getBoundingClientRect().top+y),n=u.length;let i=0;while(i<n-1&&u[i+1]<=y+H*.42)i++;
  let k=0;while(k<n-1&&u[k+1]<=y+1)k++;const son=document.documentElement.scrollHeight-H,ust=k<n-1?Math.min(u[k+1],son):son,f=k<n-1?kis((y-u[k])/Math.max(1,ust-u[k])):1,yer=kis((k+f)/(n-1));
  tabKart.style.transform=`translateX(${(yer*(tabela.clientWidth-56)+2).toFixed(1)}px)`;
  if(i!==simdiki){simdiki=i;etiket()}
  // büyük kart
  const r=bant.getBoundingClientRect();if(r.bottom>-50&&r.top<H+50){const w=araba.clientWidth,t=az.matches?.5:kis((H-r.top)/(H+r.height)),x=ara(-w*.86,W-w*.14,t);araba.style.transform=`translateX(${x.toFixed(1)}px)`;araba.style.setProperty('--teker',(x/w*1150/112*57.300).toFixed(0)+'deg')}
}
function etiket(){
  const ad=i=>cevir(duraklar[kis(i,0,duraklar.length-1)].dataset.durak).replace(/<[^>]+>/g,'');tabAd.textContent=ad(simdiki);
  tabAd.style.fontSize='';const w=tabAd.clientWidth,i=tabAd.scrollWidth;if(i>w)tabAd.style.fontSize=parseFloat(getComputedStyle(tabAd).fontSize)*(w-18)/(i-16)+'px';
  for(const[p,k,d]of[['B','geri',-1],['G','ileri',1]])pedal[p].setAttribute('aria-label',gezi?yaz(k)(ad(simdiki+d)):yaz(p==='B'?'fren':'gaz'));
}
function durakGit(d,p){
  const t=simdi(),n=duraklar.length,b=t-hedefT<900?hedefD:simdiki;hedefD=kis(b+d,0,n-1);hedefT=t;ses.durak(p);
  const y=hedefD?duraklar[hedefD].getBoundingClientRect().top+scrollY:0;scrollTo({top:y,behavior:az.matches?'auto':'smooth'});
}
// tuşlar ve büyük pedallar: ilk ekranda oyuna, sayfanın geri kalanında duraklara gider
function pedalaBas(p,v){
  if(gezi){AYAK[p].bas=true;tikla(p);durakGit(p==='B'?-1:1,p);return}
  bas(p,v);
}
for(const b of[$('basB'),$('basG'),pedal.B,pedal.G]){
  const p=b===$('basB')||b===pedal.B?'B':'G',f=b===pedal[p]?pedalaBas:bas;
  const gezer=()=>gezi?b===pedal[p]:hal==='bitti';
  b.addEventListener('pointerdown',e=>{if(e.button)return;if(gezer()){const a=AYAK[p];a.bas=true;a.t0=simdi();tikla(p);return}f(p,an(e))});
  for(const o of['pointerup','pointercancel','pointerleave'])b.addEventListener(o,()=>birak(p));
  // sayfa içinde gezerken parmak kaydırması yanlışlıkla basmasın diye iş, tıklamada yapılır
  b.addEventListener('click',e=>{if(!gezer()||!e.detail)return;if(gezi)durakGit(p==='B'?-1:1,p);else if(p==='G'&&simdi()-bittiT>500)durakGit(1,p)});
  b.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')){e.preventDefault();if(!e.repeat)f(p,an(e))}});
  b.addEventListener('keyup',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();birak(p)}});
  b.addEventListener('contextmenu',e=>e.preventDefault());
}
const tusP=e=>{if(e.metaKey||e.ctrlKey||e.altKey)return null;const c=e.key.length===1?e.key.toLowerCase():e.key;return c==='f'||c==='ArrowLeft'?'B':c==='j'||c==='ArrowRight'?'G':null};
addEventListener('keydown',e=>{const p=tusP(e);if(!p||e.target.closest?.('input,textarea,select'))return;e.preventDefault();if(!e.repeat)pedalaBas(p,an(e))});
addEventListener('keyup',e=>{const p=tusP(e)||{KeyF:'B',KeyJ:'G',ArrowLeft:'B',ArrowRight:'G'}[e.code];if(p)birak(p)});
addEventListener('blur',()=>{birak('B');birak('G')});
$('tekrar').onclick=()=>{bastan();$('basG').focus({preventScroll:true})};

// ───────── nasıl oynanır: bölümden sekiz kare, çoraplar kareyle birlikte basar
const kareler=(kutu,yol,n,ilkK)=>{kutu.innerHTML=Array.from({length:n},(_,i)=>`<img src="${yol}${i+1}.webp" alt="" loading="lazy" decoding="async"${i===ilkK?' class="on"':''}>`).join('');return[...kutu.children]};
const nasilK=kareler($('nasilEkran'),'resim/how/',8,1),oyunK=kareler($('oyunEkran'),'resim/game/',3,2);
const dongu=(kutu,ms,adim)=>{let z=0;new IntersectionObserver(e=>{clearInterval(z);z=0;if(e[0].isIntersecting&&!az.matches)z=setInterval(adim,ms)},{threshold:.15}).observe(kutu)};
const goster1=(l,i)=>l.forEach((e,n)=>e.classList.toggle('on',n===i));
let nk=1;const cB=document.querySelector('.cB'),cG=document.querySelector('.cG'),kB=document.querySelector('.kB'),kG=document.querySelector('.kG');
const nasilAdim=()=>{nk=(nk+1)%8;goster1(nasilK,nk);const sol=nk===2,sag=nk===0||nk===4||nk===7;for(const e of[cB,kB])e.classList.toggle('vur',sol);for(const e of[cG,kG])e.classList.toggle('vur',sag)};
dongu($('sahne'),250,nasilAdim);
let ok=2,okS=0;dongu($('oyunEkran'),900,()=>{if(ok===2&&++okS<3)return;okS=0;ok=(ok+1)%3;goster1(oyunK,ok)});

// ───────── kapaklardaki parmaklar: ekrana gelince el sallar gibi oynar
for(const c of document.querySelectorAll('canvas[data-b]')){
  const d=LISTE[+c.dataset.b].dalga,k=[];let z=0,i=0,istendi=false;c.style.top=d.ust/19.200+'%';
  const ciz=()=>{const m=k[d.sira?d.sira[i%d.sira.length]:i%d.kare];if(m?.complete&&m.naturalWidth){if(c.width!==m.naturalWidth){c.width=m.naturalWidth;c.height=m.naturalHeight}const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.drawImage(m,0,0)}};
  new IntersectionObserver(e=>{const g=e[0].isIntersecting;clearInterval(z);
    if(g&&!istendi){istendi=true;for(let n=0;n<d.kare;n++){const m=new Image();if(!n)m.onload=ciz;m.src=`${d.yol}${n*(d.adim||1)+1}.webp`;k.push(m);if(az.matches)break}}
    if(g&&!az.matches)z=setInterval(()=>{if(k.every(m=>m.complete)){i++;ciz()}},105)},{rootMargin:'120px'}).observe(c);
}

// ───────── yalnız ekranda olan bölüm kıpırdar
const canliG=new IntersectionObserver(l=>{for(const e of l)e.target.classList.toggle('canli',e.isIntersecting)});
for(const e of document.querySelectorAll('.yolbant,.ulke,.siradaki'))canliG.observe(e);

// ───────── adalar: her yayındaki ülke bir ada, bir bulut da ziyaretçinin ülkesi için boş
const FLAMA='<svg class="flama" viewBox="0 0 200 130"><path d="M4 6C60-6 96 26 188 12L160 60l30 50C104 124 62 92 8 106z" fill="#ffc531" stroke="#121826" stroke-width="9" stroke-linejoin="round"/><g fill="#121826" transform="translate(84 58) rotate(-84) scale(.86)"><path d="M-17 40C-30 22-31-2-20-14-8-26 16-24 22-10 28 6 14 14 14 30 14 48-8 54-17 40z"/><ellipse cx="17" cy="-31" rx="11" ry="13"/><ellipse cx="-4" cy="-35" rx="7.500" ry="9"/><ellipse cx="-19" cy="-32" rx="6.500" ry="8"/><ellipse cx="-31" cy="-25" rx="6" ry="7"/><ellipse cx="-40" cy="-15" rx="5" ry="6"/></g></svg>';
const adali=YAYIN.filter(b=>b.ada).slice(-3);
$('adalar').style.setProperty('--kac',adali.length+1);
$('adalar').innerHTML=adali.map((b,n)=>`<div class="ada" style="--n:${n}"><img src="${b.ada}" width="990" height="684" alt="" loading="lazy" decoding="async">${FLAMA}</div>`).join('')+`<div class="ada bos" style="--n:${adali.length}"><b data-i="s_bos"></b></div>`;
if(ENYENI)for(const e of[$('enYeni'),$('bitisIzle')])e.href=ENYENI.youtube;

// ───────── dil
function sigdir(){for(const h of document.querySelectorAll('.ulke h3')){const ham=h.closest('.sirada'),e=ham||h,oz=ham?'--y':'font-size';e.style.removeProperty(oz);const w=(ham?innerWidth*(bilgisayar.matches?.8:.9):h.parentElement.clientWidth)-8;if(h.scrollWidth>w)e.style.setProperty(oz,parseFloat(getComputedStyle(h).fontSize)*w/h.scrollWidth+'px')}}
function dilKur(d,sakla){
  dil=d;kok.lang=d;document.title=yaz('sayfa');
  for(const e of document.querySelectorAll('[data-i]'))e.innerHTML=cevir(e.dataset.i);
  for(const e of document.querySelectorAll('[data-i-aria]'))e.setAttribute('aria-label',cevir(e.dataset.iAria));
  for(const e of document.querySelectorAll('[data-i-alt]'))e.alt=cevir(e.dataset.iAlt);
  for(const h of document.querySelectorAll('.ust1 h3')){
    const ad=yaz(h.dataset.i).split(' '),iki=ad.length===2;
    h.classList.toggle('cift',iki);
    if(iki)h.replaceChildren(ad[0],document.createElement('br'),ad[1]);
  }
  const b=$('dil');b.textContent=d==='tr'?'EN':'TR';b.lang=d==='tr'?'en':'tr';b.setAttribute('aria-label',d==='tr'?'English':'Türkçe');
  if(hal==='bitti')$('sonuc').textContent=yaz('sonuc')(tamSay);
  sigdir();etiket();konumla();logoOlcu();boz=true;
  if(sakla)try{localStorage.setItem('toekart-dil',d)}catch{}
}
$('dil').onclick=()=>dilKur(dil==='tr'?'en':'tr',true);

let bekleyen=false;const kaydi=()=>{if(!bekleyen){bekleyen=true;requestAnimationFrame(()=>{bekleyen=false;konumla()})}};
new IntersectionObserver(e=>{gorunur=e[0].isIntersecting;if(gorunur)uyan();else yol.pause()}).observe(ilk);
new ResizeObserver(()=>{olcu();kaydi();uyan()}).observe(kokpit);
new ResizeObserver(kaydi).observe(document.body);
addEventListener('scroll',kaydi,{passive:true});addEventListener('resize',()=>{sigdir();etiket();kaydi()});
let ilkDil='en';try{ilkDil=localStorage.getItem('toekart-dil')||'en'}catch{}
const adres=new URLSearchParams(location.search).get('lang');dilKur((adres||ilkDil)==='tr'?'tr':'en');
olcu();uyan();
window.TK={bas,birak,bastan,hal:()=>({hal,k,tamSay,t:yol.currentTime,gezi,durak:simdiki}),git:durakGit};
})();
