/* TOE KART BÖLÜMLERİ
   Yeni ülke eklemek = bu listeye bir kayıt eklemek. Sayfanın geri kalanı (sayılar, duraklar, en yeni video bağlantısı) buradan kendisi kurulur.

   Zorunlu:  id, durum ('yayinda' ya da 'sirada'), ad, yer, espri, ayaklar, sur, renk, kapak, youtube
             ('sirada' için yalnız id, durum ve ad yeter; iki kelimelik ad iki satıra bölünür)
   İsteğe bağlı:
     dalga  : kapaktaki parmakları oynatan kareler (klasör ve kare sayısı). Yoksa kapak sabit durur. 'sira' verilirse kareler o sırayla oynar.
              Kareler saydam zeminli olabilir, o zaman yalnız oynayan yer saklanır.
     etek   : bölümün üst kenarı. Hazır olanlar: 'kot', 'kurdele', 'puantiye', 'yukata', 'ekose', 'canga'. Yoksa düz renkli kenar çıkar.
     renk.yazi: açık zeminde düz yazı, ezgi, nota ve odak çerçevesinin rengi
     ojeBas : yalnız başparmak için ayrı oje. Yoksa bütün parmaklar oje alanını kullanır.
     terlik : çizgi parmakların önündeki sandalet bandı {renk, dikis, biye}. Yoksa yalın ayak.
     ada    : son bölümde bulutların arasında duran ada resmi
     dugme  : 'krem' yazılırsa düğme krem olur (kırmızı zeminde kırmızı düğme kaybolmasın diye)
   oje: herhangi bir CSS arka planı olabilir (düz renk, desen ya da resim). */
window.TOEKART={
  instagram:'https://www.instagram.com/toekart/',
  kanal:'https://www.youtube.com/@toekart',
  bolumler:[
    {
      id:'italy',durum:'yayinda',
      ad:{en:'ITALY',tr:'İTALYA'},
      yer:{en:'Stelvio Pass, 48 hairpins',tr:'Stelvio Geçidi, 48 keskin viraj'},
      nida:'MARMOTS!!',
      espri:{en:'You take the last five hairpins of the Stelvio Pass barefoot. Then a family of marmots crosses the road, and one of them stops to stare at you.',
             tr:'Stelvio Geçidi\'nin son beş virajını yalın ayak dönüyorsun. Derken bir dağ sıçanı ailesi karşıya geçiyor, biri de durup sana bakıyor.'},
      ayaklar:{en:'Glossy red polish, bare feet, rolled-up jeans.',tr:'Parlak kırmızı oje, yalın ayak, paçası kıvrık kot.'},
      ezgi:{en:'Funiculì, Funiculà, 1880',tr:'Funiculì, Funiculà, 1880'},
      sur:{en:'Drive Italy',tr:"İtalya'yı sür"},
      renk:{zemin:'#17633f',koyu:'#0f4a2e',vurgu:'#ffc531'},
      oje:'linear-gradient(150deg,#ff5a4a,#d3141d 60%,#b30d16)',
      etek:'kot',
      kapak:'resim/italy-cover.webp',
      dalga:{yol:'ayak/italy/',kare:14,ust:1056},
      ada:'resim/italy-island.webp',
      youtube:'https://youtube.com/shorts/-5mxXma3fgE'
    },
    {
      id:'nicaragua',durum:'yayinda',
      ad:{en:'NICARAGUA',tr:'NİKARAGUA'},
      yer:{en:'Masaya Volcano, 635 m',tr:'Masaya Yanardağı, 635 m'},
      nida:'SLOTH!!',
      espri:{en:'On the way up Masaya Volcano, a giant sloth crosses the road at 0.24 km/h. That is full speed. Keep your toes on the brake for three hours.',
             tr:'Masaya Yanardağı yolunda kocaman bir tembel hayvan saatte 0,24 km ile karşıya geçiyor. Son hızı bu. Üç saat frende bekliyorsun.'},
      ayaklar:{en:'Glossy red polish, teal sandals and a ribbon skirt inspired by folk dance.',tr:'Parlak kırmızı oje, turkuaz sandalet ve halk danslarından esinli kurdeleli etek.'},
      ezgi:{en:'El Güegüense, traditional',tr:'El Güegüense, geleneksel'},
      sur:{en:'Drive Nicaragua',tr:"Nikaragua'yı sür"},
      renk:{zemin:'#43195a',koyu:'#2c0e3e',vurgu:'#ff8a3c'},
      oje:'linear-gradient(150deg,#ff5a4a,#d3141d 60%,#b30d16)',
      terlik:{renk:'#0f8a7b',dikis:'#7fd6c8'},
      etek:'kurdele',
      kapak:'resim/nicaragua-cover.webp',
      dalga:{yol:'ayak/nicaragua/',kare:14,ust:1080},
      ada:'resim/nicaragua-island.webp',
      youtube:'https://youtube.com/shorts/HSKdgb5Z254'
    },
    {
      id:'spain',durum:'yayinda',
      ad:{en:'SPAIN',tr:'İSPANYA'},
      yer:{en:'Ronda, New Bridge from 1793',tr:"Ronda, 1793'ten kalma Yeni Köprü"},
      nida:'TOE-RO!!',
      espri:{en:'A giant bull blocks the road to Ronda. He is not angry. He wants the same nails, so you stop and paint his hooves.',
             tr:'Ronda yolunu kocaman bir boğa kesiyor. Kızgın değil, aynı ojeden istiyor. Durup toynaklarını boyuyorsun.'},
      ayaklar:{en:'Red polish with white dots, black flamenco sandals, a gold anklet and a polka-dot skirt.',tr:'Kırmızı üstüne beyaz puantiyeli oje, siyah flamenko sandaleti, altın halhal, puantiyeli etek.'},
      ezgi:{en:'Isaac Albéniz, 1892',tr:'Isaac Albéniz, 1892'},
      sur:{en:'Drive Spain',tr:"İspanya'yı sür"},
      renk:{zemin:'#c5161f',koyu:'#8f0c14',vurgu:'#ffc531'},
      dugme:'krem',
      oje:'radial-gradient(circle,#fff 0 24%,transparent 27%) 0 0/44% 40%,radial-gradient(circle,#fff 0 24%,transparent 27%) 22% 20%/44% 40%,linear-gradient(150deg,#ff5a4a,#d3141d 60%,#b30d16)',
      terlik:{renk:'#23201f',dikis:'#e9d9bd',biye:'#e0232b'},
      etek:'puantiye',
      kapak:'resim/spain-cover.webp',
      dalga:{yol:'ayak/ilk/wave',kare:14,ust:1080,adim:2},
      ada:'resim/spain-island.webp',
      youtube:'https://youtube.com/shorts/fxc5GoJx9-g'
    },
    {
      id:'japan',durum:'yayinda',
      ad:{en:'JAPAN',tr:'JAPONYA'},
      yer:{en:'Kawazu Loop Bridge, 720°',tr:'Kawazu Döngü Köprüsü, 720°'},
      nida:'STOMP!!',
      espri:{en:'Today\'s car is a hot tub. A giant sumo frog stomps, you stomp back, and the season changes. In the end he jumps into the tub. He didn\'t even wash first.',
             tr:'Bugünkü araban sıcak su dolu bir tekne. Dev bir sumocu kurbağa ayağını yere vuruyor, sen de vuruyorsun, mevsim değişiyor. Sonunda tekneye atlıyor, üstelik yıkanmadan.'},
      ayaklar:{en:'Red polish with little white waves, wooden geta and a yukata with big waves.',tr:'Kırmızı üstüne küçük beyaz dalgalı oje, takunya (geta) ve büyük dalgalı yukata.'},
      ezgi:{en:'Sakura Sakura, traditional',tr:'Sakura Sakura, geleneksel'},
      sur:{en:'Drive Japan',tr:"Japonya'yı sür"},
      renk:{zemin:'#20428f',koyu:'#142c66',vurgu:'#ffc531'},
      oje:'radial-gradient(circle at 50% 112%,#d3141d 0 20%,#fff 22% 33%,#d3141d 35% 43%,#fff 45% 56%,#f2b632 58% 65%,transparent 67%),linear-gradient(150deg,#ff5a4a,#d3141d 60%,#b30d16)',
      terlik:{renk:'radial-gradient(circle,#fff 0 24%,transparent 29%) 0 0/calc(var(--u)*.3) calc(var(--u)*.3),radial-gradient(circle,#fff 0 24%,transparent 29%) calc(var(--u)*.15) calc(var(--u)*.15)/calc(var(--u)*.3) calc(var(--u)*.3),#d0222c'},
      etek:'yukata',
      kapak:'resim/japan-cover.webp',
      dalga:{yol:'ayak/japan/',kare:4,ust:1085,sira:[0,0,0,0,1,2,3,0,1,2,3,0]},
      ada:'resim/japan-island.webp',
      youtube:'https://youtube.com/shorts/IzV_SsPgel0'
    },
    {
      id:'uk',durum:'yayinda',
      ad:{en:'UNITED KINGDOM',tr:'BİRLEŞİK KRALLIK'},
      yer:{en:"Tower Bridge to Giant's Causeway",tr:"Tower Bridge'den Devler Kaldırımı'na"},
      nida:'CHIPS!!!',
      espri:{en:"Granny's tea is at 4 and today's car is a bus. You jump the gap on Tower Bridge and say sorry to a Highland cow. Then the scones: jam first or cream first? Seagull first.",
             tr:"Büyükannenin çayı saat 4'te, bugünkü araban da bir otobüs. Tower Bridge'de açılan boşluğun üstünden atlıyor, bir İskoç ineğinden özür diliyorsun. Sonra çörekler: önce reçel mi, önce kaymak mı? Önce martı."},
      ayaklar:{en:'Red polish with a tiny telephone box on each big toe, a checked wool skirt, and two wellies to catch the chips and the tea bags.',
               tr:'Kırmızı oje, başparmaklarda minik birer telefon kulübesi, ekose yün etek. Kızartmalarla poşet çaylar iki lastik çizmeye düşüyor.'},
      ezgi:{en:'Westminster chimes, 1793',tr:'Westminster çanları, 1793'},
      sur:{en:'Drive the UK',tr:"Birleşik Krallık'ı sür"},
      renk:{zemin:'#a9cbb8',koyu:'#1f4a35',vurgu:'#ffc531',yazi:'#121826'},
      oje:'linear-gradient(150deg,#ff5a4a,#d3141d 60%,#b30d16)',
      ojeBas:"url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 12 16%22 preserveAspectRatio=%22none%22%3E%3Cpath stroke=%22%23fff6e0%22 stroke-width=%223.4%22 stroke-dasharray=%223.4 .6%22 d=%22M.3 2h12M.3 6h12M.3 10h12M.3 14h12%22/%3E%3C/svg%3E') center/74% 80% no-repeat,linear-gradient(150deg,#ff5a4a,#d3141d 60%,#b30d16)",
      etek:'ekose',
      kapak:'resim/uk-cover.webp',
      dalga:{yol:'ayak/uk/',kare:14,ust:1152},
      ada:'resim/uk-island.webp',
      youtube:'https://youtube.com/shorts/7sK3h8zSyXI'
    },
    {
      id:'brazil',durum:'yayinda',
      ad:{en:'BRAZIL',tr:'BREZİLYA'},
      yer:{en:'Natal to Serra do Rio do Rastro, 3,800 km',tr:"Natal'dan Serra do Rio do Rastro'ya, 3.800 km"},
      nida:'GOOOOL!!',
      espri:{en:"Driving in loose flip-flops can get you a fine here, so you kick them off. A capybara wears them on its head for 3,800 km. One snack, two names: biscoito or bolacha? The capybara's only comment: ok.",
             tr:'Burada ayağa tam oturmayan terlikle araba sürmenin cezası var, sen de fırlatıyorsun. Bir kapibara ikisini de kafasında 3.800 km taşıyor. Tek atıştırmalık, iki ad: biscoito mu, bolacha mı? Kapibaranın tek yorumu: ok.'},
      ayaklar:{en:'Ten nails, ten slices of watermelon. A thin woven ribbon on one ankle and a beach wrap with big leaves.',
               tr:'On tırnak, on dilim karpuz. Ayak bileğinde ince örgü kurdele, üstte iri yapraklı plaj örtüsü.'},
      ezgi:{en:'Ó Abre Alas, 1899',tr:'Ó Abre Alas, 1899'},
      sur:{en:'Drive Brazil',tr:"Brezilya'yı sür"},
      renk:{zemin:'#ff8f78',koyu:'#0a5560',vurgu:'#ffc531',yazi:'#121826'},
      dugme:'krem',
      oje:"url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22 preserveAspectRatio=%22none%22%3E%3Cpath fill=%22%23fff9e9%22 d=%22M0 0H100V49Q50 13 0 49Z%22/%3E%3Cpath fill=%22%2321ad59%22 d=%22M0 0H100V37Q50 1 0 37Z%22/%3E%3Cpath fill=%22%23140d16%22 d=%22M37 43C33 48 18 57 24 66S48 72 37 43ZM64 52C61 66 57 81 70 79S76 60 64 52Z%22/%3E%3C/svg%3E') center/100% 100% no-repeat,linear-gradient(145deg,#ff7461,#ff3135 54%,#de1026)",
      ojeBas:"url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22 preserveAspectRatio=%22none%22%3E%3Cpath fill=%22%23fff9e9%22 d=%22M0 0H100V49Q50 13 0 49Z%22/%3E%3Cpath fill=%22%2321ad59%22 d=%22M0 0H100V37Q50 1 0 37Z%22/%3E%3Cpath fill=%22%23140d16%22 d=%22M50 38C44 46 39 58 50 58S56 46 50 38ZM32 56C25 62 16 74 25 78S35 68 32 56ZM68 56C65 68 66 82 75 78S75 62 68 56Z%22/%3E%3C/svg%3E') center/100% 100% no-repeat,linear-gradient(145deg,#ff7461,#ff3135 54%,#de1026)",
      etek:'canga',
      kapak:'resim/brazil-cover.webp',
      dalga:{yol:'ayak/brazil/',kare:14,ust:1100},
      ada:'resim/brazil-island.webp',
      youtube:'https://youtube.com/shorts/l8CGciX3u70'
    }
  ]
};
