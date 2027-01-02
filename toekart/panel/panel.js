'use strict';
/* panel.js: altı ekran, iki sayfada ortak. index.html gerçek veriyi sunucu.js'ten, ornek.html uydurma veriyi hesap.js'ten alır (V.ornek).
   Dışarıdan gelen her yazı (ad, hata metni) textContent ile basılır, HTML olarak hiç yorumlanmaz. Bağlı olmayan kaynak null gelir ve "bağlı değil" yazar; sayı uydurulmaz. */
(() => {
let H = window.HESAPLA(''), SIMDI = window.VERI.SIMDI;   // H: sistem süzgeci bunu değiştirir (ikisi, iPhone, Android). SIMDI: gerçek panelde verinin çekildiği an
const V = window.VERI, ORNEK = V.ornek === true, HEP = H, { GUN, TR, gunBasi, HARITA_AD, bolum, haritaNo } = V, $ = id => document.getElementById(id);

// ---------------------------------------------------------------- küçük yardımcılar
const ekle = (e, L) => { for (const c of L.flat(9)) if (c !== null && c !== undefined && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c))); return e; };
const oz = (e, o) => { for (const k in o || {}) { const v = o[k]; if (v === null || v === undefined || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'stil') Object.assign(e.style, v); else e.setAttribute(k, v === true ? '' : v); } return e; };
const h = (t, o, ...c) => ekle(oz(document.createElement(t), o), c);
const s = (t, o, ...c) => ekle(oz(document.createElementNS('http://www.w3.org/2000/svg', t), o), c);
const S = (n, b = 0) => n.toLocaleString('tr-TR', { minimumFractionDigits: b, maximumFractionDigits: b });
const TL = Object.assign(n => S(Math.round(n)) + ' TL', { y: Math.round }), DK = Object.assign(n => S(n / 60, 1) + ' dk', { y: n => Math.round(n / 6) * 6 }), YZ = (n, b = 0) => '%' + S(n * 100, b);
const SN = n => { n = Math.round(n); const d = Math.floor(n / 60); return d ? `${d} dk${n % 60 ? ' ' + n % 60 + ' sn' : ''}` : n + ' sn'; };
const SURE = n => { n = Math.round(n); if (n < 60) return n + ' sn'; const d = Math.round(n / 60); return d < 60 ? d + ' dk' : `${S(Math.floor(d / 60))} sa${d % 60 ? ' ' + d % 60 + ' dk' : ''}`; };   // toplam süre: saat ve dakika
const dt = o => { const f = new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Istanbul', ...o }); return t => f.format(t); };
const saat = dt({ hour: '2-digit', minute: '2-digit' }), gunK = dt({ day: 'numeric', month: 'short' }), gunU = dt({ day: 'numeric', month: 'long', weekday: 'long' }), gunS = dt({ weekday: 'long' }), gunA = dt({ day: 'numeric', month: 'long' }), gunT = g => Date.parse(g + 'T00:00:00+03:00');   // gunT: 'YYYY-AA-GG' yazısından an
const gunFark = t => Math.round((gunBasi(SIMDI) - gunBasi(t)) / GUN);
const neZaman = t => { const g = gunFark(t); return g === 0 ? 'bugün ' + saat(t) : g === 1 ? 'dün ' + saat(t) : g < 7 ? g + ' gün önce' : gunK(t); };
const noYaz = n => { const m = String(n), k = m.length > 6 ? 4 : 3; return m.slice(0, k) + ' ' + m.slice(k); };
// oyuncunun evi iki harfli ülke kodudur: bayrak kodun kendisinden, ad tarayıcıdan. Kod yoksa daha ülke seçmemiştir
const ulkeAdi = (() => { try { return new Intl.DisplayNames(['tr'], { type: 'region' }); } catch { return null; } })();
const evI = k => V.EV?.[k] ? [V.EV[k][1], V.EV[k][2]] : /^[A-Z]{2}$/.test(k || '') ? [String.fromCodePoint(...[...k].map(c => c.charCodeAt(0) + 127397)), (k === 'US' ? 'ABD' : ulkeAdi?.of(k)) || k] : ['', 'seçmemiş'];
const ev = k => evI(k).filter(Boolean).join('\u2002');
const levelAd = e => bolum(e.id, e.no).ad;
const levelYaz = e => e.no ? `Level ${e.no}, ${levelAd(e)}` : levelAd(e);
const urunAd = u => V.URUN[u]?.[0] || u || '?', telAd = t => V.TELAD?.[t] || t || '?', SY = n => n === null || n === undefined ? '–' : S(n);
const eksi = t => ' \u00b7 ' + t;
const YOL = { bugun: 'M4 5h16v15H4zM4 10h16M8 3v4M16 3v4', level: 'M4 20h4v-6H4zM10 20h4V9h-4zM16 20h4V4h-4z', oyuncu: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.6-6.5 8-6.5s8 2.500 8 6.500', gelir: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 8v8M9 16c4 0 6-2 6-5M7.500 12.500l5-2.500', sira: 'M7 4h10v5a5 5 0 0 1-10 0zM12 14v4M8 21h8M7 6H4c0 3 1 4 3 4M17 6h3c0 3-1 4-3 4', hata: 'M12 4 2.500 20h19zM12 10v5M12 17.500v.5', cik: 'M14 4h5v16h-5M4 12h10M10 8l4 4-4 4' };
const simge = k => s('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'aria-hidden': 'true' }, s('path', { d: YOL[k] }));

// ---------------------------------------------------------------- ortak parçalar
const kart = (sinif, baslik, alt, ...ic) => h('section', { class: 'kart ' + sinif }, baslik && h('header', {}, h('div', {}, h('h2', {}, baslik), alt && h('p', {}, alt))), ic);
// kolon: {ad, sag, gizle, k: sıralama anahtarı}
function tablo(K, satir, o = {}) {
  const sinif = (k, e) => [k.sag && 'sag', k.gizle && 'gizle', k.orta && 'orta', e].filter(Boolean).join(' ') || null;
  return h('div', { class: 'tkap' }, h('table', {}, h('thead', {}, h('tr', {}, K.map(k => h('th', { class: sinif(k), scope: 'col', 'aria-sort': o.sira && o.sira.k === k.k && k.k ? (o.sira.yon < 0 ? 'descending' : 'ascending') : null }, k.k && o.sirala ? h('button', { type: 'button', onclick: () => o.sirala(k.k) }, k.ad, o.sira.k === k.k ? (o.sira.yon < 0 ? ' ↓' : ' ↑') : '') : k.ad)))),
    h('tbody', {}, satir.map(r => h('tr', r.bas ? { class: 'basilir', onclick: r.bas } : {}, (r.h || r).map((c, i) => h('td', { class: sinif(K[i]) }, c)))))));
}
// grafik kartı: aynı veriyi tablo olarak da gösterir
function grafikKart(sinif, baslik, alt, seriler, ciz, tab) {
  const kap = h('div'), d = h('button', { class: 'tus', type: 'button', 'aria-pressed': 'false' }, 'Tablo'); let t = false;
  const koy = () => { kap.replaceChildren(t ? tab() : ciz()); d.textContent = t ? 'Grafik' : 'Tablo'; d.setAttribute('aria-pressed', t); if (!t) cizimler(); };
  d.addEventListener('click', () => { t = !t; koy(); });
  const k = kart(sinif, baslik, alt, seriler.length > 1 && h('div', { class: 'aciklama' }, seriler.map(q => h('span', {}, h('i', { class: 'nokta', stil: { background: q.renk } }), q.ad))), kap);
  k.querySelector('header').append(d); kap.append(ciz()); return k;
}
const ipucu = { ac(x, y, baslik, satir) { const e = $('ipucu'); e.replaceChildren(h('div', { class: 'u' }, baslik), ...satir.map(q => h('div', { class: 's' }, q.renk && h('i', { stil: { background: q.renk } }), h('b', {}, q.d), h('span', {}, q.ad)))); e.hidden = false; const b = e.getBoundingClientRect(); e.style.left = Math.max(8, Math.min(innerWidth - b.width - 8, x + 14)) + 'px'; e.style.top = Math.max(8, y - b.height - 14 < 8 ? y + 18 : y - b.height - 14) + 'px'; }, kapat() { $('ipucu').hidden = true; } };
const basamak = m => { if (m <= 0) return [0, 1]; const u = 10 ** Math.floor(Math.log10(m / 3)), a = [1, 2, 2.5, 5, 10].map(q => q * u).find(q => m / q <= 4) || 10 * u; const L = []; for (let v = 0; v < m + a * .999; v += a) L.push(+v.toFixed(6)); return L; };

// Üst üste sütun. L: [{x: kısa etiket, u: uzun etiket, d: [seri değerleri], ek: ipucuna ek satırlar, c: tek renk}]
let bekleyen = []; const cizimler = () => { const B = bekleyen; bekleyen = B.filter(q => q.kap.isConnected || !q.gordu); for (const q of bekleyen) if (q.kap.isConnected) { q.gordu = true; q.ciz(); } };
function sutun(L, seri, o = {}) {
  const kap = h('div', { class: 'grafik' }); let en = 0;
  const ciz = () => {
    const w = kap.clientWidth; if (!w || w === en) return; en = w;
    const bic = o.bic || S, yuk = o.yuk || 190, T = basamak(Math.max(...L.map(q => q.d.reduce((a, b) => a + b, 0)), o.enAz ?? (o.bic ? 0 : 4))), ust = T[T.length - 1], sol = Math.max(...T.map(v => bic(v).length)) * 6.9 + 10, sag = 4, ay = 18, by = 24, Y = v => ay + (yuk - ay) * (1 - v / ust), pay = (w - sol - sag) / L.length, kal = Math.min(24, Math.max(2, pay - Math.max(1.5, pay * .28)));
    const g = s('svg', { viewBox: `0 0 ${w} ${yuk + by}`, height: yuk + by, role: 'img', tabindex: 0, 'aria-label': o.ad || 'grafik' });
    for (const v of T) g.append(s('line', { class: v ? 'kare' : 'tabani', x1: sol, x2: w - sag, y1: Y(v), y2: Y(v) }), s('text', { x: sol - 8, y: Y(v) + 4, 'text-anchor': 'end' }, bic(v)));
    const bant = s('rect', { x: 0, y: ay, width: pay, height: yuk - ay, fill: 'rgba(20,33,61,.06)', visibility: 'hidden' }); g.append(bant);
    const enY = Math.max(...L.map(q => q.x.length)) * 6.6 + 12, adim = o.adim || Math.max(1, Math.ceil(enY / pay)), yz = enY - 12, sonSol = yz / 2 > pay / 2 + sag ? w - sag - yz : sol + pay * (L.length - .5) - yz / 2;
    L.forEach((q, i) => {
      const x = sol + pay * i + (pay - kal) / 2; let t = 0; const dolu = q.d.map((v, j) => [v, j]).filter(a => a[0] > 0);
      dolu.forEach(([v, j], n) => { const son = n === dolu.length - 1, y1 = Y(t) - (n ? 2 : 0), y0 = Math.min(y1 - 1, Y(t + v)); t += v; const k = son ? Math.min(4, kal / 2, y1 - y0) : 0; g.append(s('path', { d: `M${x} ${y1}V${y0 + k}Q${x} ${y0} ${x + k} ${y0}H${x + kal - k}Q${x + kal} ${y0} ${x + kal} ${y0 + k}V${y1}Z`, fill: q.c || seri[j].renk })); });
      if (o.etiket ? o.etiket(q, i) : (L.length - 1 - i) % adim === 0 && (i === L.length - 1 || sol + pay * (i + .5) + yz / 2 <= sonSol - 8)) { const uc = i === L.length - 1 && yz / 2 > pay / 2 + sag; g.append(s('text', { x: uc ? w - sag : sol + pay * (i + .5), y: yuk + 17, 'text-anchor': uc ? 'end' : 'middle' }, q.x)); }
      if (q.ust) g.append(s('text', { class: 'vurgulu', x: x + kal / 2, y: Y(t) - 6, 'text-anchor': 'middle' }, q.ust));
    });
    if (o.sinir !== undefined) { const x = sol + pay * (o.sinir + 1); g.append(s('line', { x1: x, x2: x, y1: ay - 6, y2: yuk, stroke: '#5f5f5f', 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }), s('text', { x: x + 6, y: ay + 2 }, 'sınır ' + o.sinir)); }
    let sec = -1; const goster = (i, x, y) => { if (i < 0 || i >= L.length) return; sec = i; bant.setAttribute('x', sol + pay * i); bant.setAttribute('visibility', 'visible'); const q = L[i], t = q.d.reduce((a, b) => a + b, 0); ipucu.ac(x, y, q.u, [...(seri.length > 1 ? seri.map((r, j) => ({ renk: r.renk, ad: r.ad, d: bic(q.d[j]) })) : [{ ad: seri[0].ad, d: bic(q.d[0]) }]), ...(seri.length > 1 ? [{ ad: 'toplam', d: bic(t) }] : []), ...(q.ek || [])]); };
    const kapat = () => { bant.setAttribute('visibility', 'hidden'); ipucu.kapat(); };
    const yer = e => Math.floor((e.clientX - g.getBoundingClientRect().left - sol) / pay);
    g.addEventListener('pointermove', e => goster(Math.max(0, Math.min(L.length - 1, yer(e))), e.clientX, e.clientY)); g.addEventListener('pointerleave', kapat); g.addEventListener('blur', kapat);
    g.addEventListener('pointerdown', () => g.classList.add('fare')); g.addEventListener('blur', () => g.classList.remove('fare'));   // fareyle ya da parmakla basınca mavi çerçeve çıkmasın, klavyede çıksın
    g.addEventListener('keydown', e => { g.classList.remove('fare'); const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = Math.max(0, Math.min(L.length - 1, sec < 0 ? (d > 0 ? 0 : L.length - 1) : sec + d)), b = g.getBoundingClientRect(); goster(i, b.left + sol + pay * (i + .5), b.top + 40); });
    if (o.bas) { g.style.cursor = 'pointer'; g.addEventListener('click', e => { const i = yer(e); if (L[i]) o.bas(L[i], i); }); }
    kap.replaceChildren(g);
  };
  bekleyen.push({ kap, ciz }); return kap;
}
const cubuk = (L, en = Math.max(1, ...L.map(q => q.d))) => h('ul', { class: 'cubuk' }, L.map(q => h('li', {}, h('span', {}, q.ad, q.alt && h('small', {}, ' · ' + q.alt)), h('b', {}, q.m), h('div', { class: 'yol' }, h('i', { stil: { width: q.d / en * 100 + '%', visibility: q.d ? null : 'hidden', background: q.c || null } })))));
// farkın yönü: iyi = 1 (artması iyi), -1 (azalması iyi)
function farkYaz(a, b, bic, iyi = 1) { const y = bic.y || (n => n), d = y(a) - y(b),   // önce yuvarla: ekrandaki iki sayının farkı tutsun
  sifir = bic(Math.abs(d)) === bic(0); return h('span', { class: 'd ' + (sifir ? '' : d * iyi > 0 ? 'iyi' : 'kotu') }, sifir ? 'aynı' : (d > 0 ? '▲ ' : '▼ ') + bic(Math.abs(d))); }
const HAFTA = () => 'geçen ' + gunS(SIMDI).toLocaleLowerCase('tr');
const bagsiz = (ad, sinif = 'k3') => h('section', { class: 'kart sayi ' + sinif }, h('div', { class: 'ad' }, ad), h('p', { class: 'bos' }, 'bağlı değil'));
const sayiKart = (ad, a, d, w, bic, iyi, alt, kis = bic) => a === null || a === undefined ? bagsiz(ad) : h('section', { class: 'kart sayi k3' }, h('div', { class: 'ad' }, ad), h('div', { class: 'deger' }, bic(a)), h('div', { class: 'fark' }, h('span', {}, 'Dün'), h('dd', { class: 'on' }, kis(d)), farkYaz(a, d, kis, iyi), h('span', {}, 'Geçen hafta'), h('dd', { class: 'on' }, kis(w)), farkYaz(a, w, kis, iyi)), alt && h('p', { class: 'alt', stil: { marginTop: '9px' } }, alt));
const HAM = 14;   // ayrıntılı kayıt kaç gün durur (olay.ayar, ham_gun). Kişi sayan ekranlar daha geriye gidemez
let aralik = HAM;
const aralikSec = () => h('div', { class: 'secim', role: 'group', 'aria-label': 'Zaman aralığı' }, [7, HAM].map(g => h('button', { type: 'button', 'aria-pressed': String(aralik === g), onclick: () => { aralik = g; ciz(true); } }, `Son ${g} gün`)));
const SIS = { '': 'İkisi', ios: 'iPhone', android: 'Android' };
const suzgec = (...ek) => h('div', { class: 'suzgec' }, h('div', { class: 'secim', role: 'group', 'aria-label': 'Telefon türü' }, Object.keys(SIS).map(k => h('button', { type: 'button', 'aria-pressed': String(H.sis === k), onclick: () => { H = window.HESAPLA(k); ciz(true); } }, SIS[k]))), ek, !ORNEK && h('button', { class: 'tus', type: 'button', onclick: () => { window.BAGLAN.bosalt(); ciz(true); } }, 'Yenile'));
const bas = (ad, alt, ...ek) => h('div', { class: 'bas' }, h('div', {}, h('h1', {}, ad), alt && h('p', {}, alt)), ek);
const kaynak = (L, not) => h('details', { class: 'kaynak' }, h('summary', {}, 'Bu sayılar nereden geliyor?'), tablo([{ ad: 'Bilgi' }, { ad: 'Nereden' }], L.map(q => [q[0], q[1]])), not && h('p', {}, not));

// ---------------------------------------------------------------- 1 Bugün
function bugun() {
  const B = H.bugun(), a = B.simdi, d = B.dun, w = B.hafta, E = H.ertesiGun(), X = H.hatalar(7), iki = H.haritalar(HAM).length > 1;
  const enKotu = g => H.karisik(g) ? null : H.haritalar(g).flatMap(q => H.enCok(H.leveller(g, q.son), 1).map(x => ({ ...x, son: q.son }))).sort((x, y) => y.kaldiOran - x.kaldiOran)[0], Ec = enKotu(7) || enKotu(HAM);
  const YENI = '#f47230', GERI = '#257de0', SAT = '#6a4ce2', REK = '#00b894', say = n => S(n);
  const satir = (renk, ad, k) => [h('i', { class: 'nokta', stil: { background: renk } }), h('span', {}, ad), h('span', { class: 'n' }, h('b', {}, S(a[k]))), h('span', { class: 'n' }, farkYaz(a[k], d[k], say)), h('span', { class: 'n' }, farkYaz(a[k], w[k], say))];
  const sikayet = acikSikayet(), sonOlan = akisSatir(H.olaylar.slice(-60)).slice(-10).reverse();
  return [bas('Bugün', `${gunU(SIMDI)}, ${saat(SIMDI)}. Gün bitmediği için dünle ve ${HAFTA()} günüyle aynı saate kadar karşılaştırılır.`, suzgec()),
    h('div', { class: 'izgara' },
      acilislar(),
      h('section', { class: 'kart sayi dev k5' }, h('div', { class: 'ad' }, 'Bugün oynayan, bilgisi gelen kişi'), h('div', { class: 'deger' }, S(a.oynayan)),
        a.oynayan > 0 && h('div', { class: 'pay', 'aria-hidden': 'true' }, a.geri > 0 && h('i', { stil: { flex: a.geri, background: GERI } }), a.yeni > 0 && h('i', { stil: { flex: a.yeni, background: YENI } })),
        h('div', { class: 'kisiler' }, h('i'), h('i'), h('span', { class: 'b' }, 'bugün'), h('span', { class: 'b' }, 'düne göre'), h('span', { class: 'b' }, 'haftaya göre'), satir(GERI, 'Geri gelen', 'geri'), satir(YENI, 'Yeni oyuncu', 'yeni'), h('i'), h('span', {}, 'Toplam'), h('span', { class: 'n' }, h('b', {}, S(a.oynayan))), h('span', { class: 'n' }, farkYaz(a.oynayan, d.oynayan, say)), h('span', { class: 'n' }, farkYaz(a.oynayan, w.oynayan, say))), h('p', { class: 'alt', stil: { marginTop: '14px' } }, 'Burada herkes yok. Oyun, ilk level geçilince oyuncuya “nasıl oynadığını bize göndersin mi” diye sorar. Yalnız “Yes” diyenleri görürüz. “No” diyen, soruya gelmeden çıkan ya da yaşını seçmeyen burada yoktur.')),
      kart('k12', 'Bakman gerekenler', null, h('ul', { class: 'not' },
        Ec && h('li', {}, h('a', { href: '#level', onclick: () => { ls.son = Ec.son; } }, simge('level'), h('div', {}, h('b', {}, `En çok level ${Ec.no} kaybettiriyor` + (iki ? ` (${HARITA_AD[Ec.son].toLocaleLowerCase('tr')})` : '')), h('span', {}, `${Ec.ad}: oynayan ${S(Ec.bas)} kişiden ${S(Ec.kaldi)} kişi geçemeden gitti.`)), h('i', { class: 'ok' }, '›'))),
        !ORNEK && !a.oynayan && !B.gunler.some(q => q.oynayan) && h('li', {}, h('a', { href: '#oyuncu' }, simge('oyuncu'), h('div', {}, h('b', {}, 'Daha hiç oyuncu hareketi gelmedi'), h('span', {}, 'İlk kayıt, bir oyuncu ilk levelı geçip “bilgini gönderelim mi?” sorusuna “Yes” deyince gelir. Oyunu açanlar yukarıdaki kartta.')), h('i', { class: 'ok' }, '›'))),
        h('li', {}, h('a', { href: '#sira' }, simge('sira'), h('div', {}, h('b', {}, sikayet.length ? `${sikayet.length} ad senin kararını bekliyor` : 'Bekleyen şikâyet yok'), h('span', {}, 'Sıralamada şikâyet edilen adlar.')), h('i', { class: 'ok' }, '›'))),
        h('li', {}, h('a', { href: '#oyuncu' }, simge('oyuncu'), h('div', {}, h('b', {}, E.yeni >= 10 ? `Dün başlayanların ${YZ(E.donen / E.yeni)} kadarı bugün döndü` : E.yeni ? `Dün başlayan ${E.yeni} kişiden ${E.donen} kişi bugün döndü` : 'Dün yeni oyuncu yoktu'), h('span', {}, E.yeni ? `Dün ${E.yeni} kişi ilk kez oynadı, bu saate kadar ${E.donen} kişi geri geldi.` : 'Dün ilk kez oynayan olunca, bugün kaçının döndüğü burada yazar.')), h('i', { class: 'ok' }, '›'))),
        h('li', {}, h('a', { href: '#hata' }, simge('hata'), h('div', {}, h('b', {}, `Son 7 günde ${X.toplam} çökme`), h('span', {}, X.T[0] ? X.toplam ? (ORNEK ? `En sık: ${X.T[0].ad.toLocaleLowerCase('tr')}. ` : '') + `Oynayan ${S(X.oynayan)} kişiden ${X.kisi} kişinin başına geldi.` : `Oyunun sürdüğü ${S(X.surdu)} küçük hata oldu.` : 'Çökme yok.')), h('i', { class: 'ok' }, '›'))))),
      hangiReklam(),
      reklamSayfasi(),
      indirmeler(),
      sayiKart('Kişi başı oynama süresi', a.sure, d.sure, w.sure, SN, 1, null, DK), sayiKart('Satış geliri', a.satis, d.satis, w.satis, TL, 1), sayiKart('Reklam geliri', a.reklam, d.reklam, w.reklam, TL, 1), sayiKart('Çökme', a.cokme, d.cokme, w.cokme, say, -1),
      grafikKart('k6', 'Her gün kaç kişi oynadı', 'Son 14 gün. Bugün daha bitmedi.', [{ ad: 'Geri gelen', renk: GERI }, { ad: 'Yeni oyuncu', renk: YENI }],
        () => sutun(B.gunler.map((q, i) => ({ x: gunK(q.a), u: gunU(q.a) + (i === 13 ? ` (${saat(SIMDI)} oldu)` : ''), d: [q.geri, q.yeni] })), [{ ad: 'geri gelen', renk: GERI }, { ad: 'yeni oyuncu', renk: YENI }], { ad: 'Son 14 günde oynayan kişi sayısı' }),
        () => tablo([{ ad: 'Gün' }, { ad: 'Geri gelen', sag: 1 }, { ad: 'Yeni', sag: 1 }, { ad: 'Toplam', sag: 1 }], B.gunler.slice().reverse().map(q => [gunU(q.a), S(q.geri), S(q.yeni), S(q.oynayan)]))),
      gelirGrafik('k6', 'Her gün ne kadar kazandık', 'Son 14 gün, TL.', B.gunler, SAT, REK),
      kart('k12', 'Son olanlar', 'Oyuncuların en son yaptıkları. Numaraya basınca o oyuncunun bütün kaydı açılır.', sonOlan.length ? h('ul', { class: 'akis genel' }, sonOlan.map(q => h('li', {}, h('time', {}, gunFark(q.t) ? gunK(q.t) : saat(q.t)), im(q), h('a', { href: '#oyuncu/' + q.p }, noYaz(q.p)), h('div', {}, q.m, q.ek && h('span', {}, eksi(q.ek)))))) : h('p', { class: 'bos' }, 'Daha kayıt yok.')), baglantilar()),
    kaynak([['Oyunu açan telefon', 'RevenueCat: oyun açılınca kendiliğinden sayar, soru sormaz', 1], ['Oynayan, yeni, geri gelen', 'Oyunun gönderdiği olaylar', 1], ['Oynama süresi', 'Oturum bitti olayı', 0], ['Satış geliri', 'RevenueCat (satışı yürüten hizmet)', 1], ['Reklam geliri', 'AdMob (Google’ın reklam hizmeti), günlük tahmin', 1], ['Çökme sayısı', 'Uygulama yeniden açılınca gönderilen kayıt', 0], ['İndiren', 'Google Play Console ve App Store Connect’ten bakıp senin yazdığın toplam', 1], ['Kayıt olan', 'Supabase: dünya listesine adıyla katılan ya da Apple veya Google ile giren', 1], ['Misafir', 'Hesap açmadan, yalnız yazdığı adla katılan', 1], ['Bölüm bitiren', 'Sıralamaya en az bir sonuç yollayan', 1]], 'Oyun herkese bir kez izin sorar; “evet” demeyenden ne hareket ne çökme raporu gelir. Oyunu açan telefon ve kayıt olan sayıları bu izne bağlı değildir. Satış ve reklam geliri izinden etkilenmez, mağazadan ve AdMob’dan okunur. Satış, mağazanın payı düşülmeden yazılır.' + (ORNEK ? ' Fiyatlar örnektir.' : ''))];
}
const gelirGrafik = (sinif, ad, alt, G, SAT = '#6a4ce2', REK = '#00b894') => !G.some(q => typeof q.satis === 'number' || typeof q.reklam === 'number') ? kart(sinif, ad, null, h('p', { class: 'bos' }, 'Satış ve reklam geliri daha bağlı değil. Bağlanınca burada görünecek.')) : grafikKart(sinif, ad, alt, [{ ad: 'Satış', renk: SAT }, { ad: 'Reklam', renk: REK }], () => sutun(G.map(q => ({ x: gunK(q.a), u: gunU(q.a), d: [q.satis, q.reklam] })), [{ ad: 'satış', renk: SAT }, { ad: 'reklam', renk: REK }], { bic: TL, ad }), () => tablo([{ ad: 'Gün' }, { ad: 'Satış', sag: 1 }, { ad: 'Reklam', sag: 1 }, { ad: 'Toplam', sag: 1 }], G.slice().reverse().map(q => [gunU(q.a), TL(q.satis), TL(q.reklam), TL(q.satis + q.reklam)])));

// Oyunu ilk kez açan telefon: RevenueCat sayar, sunucu 15 dakikada bir okur (panel_acilis). Öbür sayılarla oran kurulmaz: aynı telefon olduğu bilinemez.
const SORUN = { anahtar_yok: 'okuma anahtarı daha konmadı', bicim: 'RevenueCat’in cevabı değişmiş', ag: 'RevenueCat’e ulaşılamadı', http_401: 'anahtar kabul edilmedi', http_403: 'anahtarın izni yetmiyor', http_429: 'RevenueCat çok istek olduğunu söyledi' };
// RevenueCat ülke adını İngilizce verir: bayrak ve Türkçe ad için koda çevrilir. Tanınmayan ad olduğu gibi yazılır
const ULKEKOD = (() => { const M = new Map([['Türkiye', 'TR'], ['Czechia', 'CZ'], ['Russian Federation', 'RU'], ["Côte d'Ivoire", 'CI'], ['Hong Kong', 'HK'], ['Macao', 'MO'], ['Myanmar', 'MM'], ['Palestine, State of', 'PS'], ['Congo, The Democratic Republic of the', 'CD'], ['Congo', 'CG'], ['Bosnia and Herzegovina', 'BA'], ['Trinidad and Tobago', 'TT']]); try { const D = new Intl.DisplayNames(['en'], { type: 'region' }); for (let i = 0; i < 676; i++) { const k = String.fromCharCode(65 + Math.floor(i / 26), 65 + i % 26), a = D.of(k); if (a && a !== k && !M.has(a)) M.set(a, k); } } catch { /* eski tarayıcı: adlar İngilizce kalır */ } return M; })();
const ulkeYaz = a => a === 'Diğer' || a === 'Unknown' ? 'Bilinmiyor' : ULKEKOD.has(a) ? ev(ULKEKOD.get(a)) : a;
function ulkeler_(L) {
  const U = H.acilisUlke?.(); if (!U || !U.okundu) return null;
  const sis = L.map(q => q.sistem), M = new Map(); for (const q of U.satir) if (sis.includes(q.sistem)) { const t = M.get(q.ulke) || M.set(q.ulke, { bugun: 0, toplam: 0 }).get(q.ulke); t[q.sistem] = q.toplam; t.bugun += q.bugun; t.toplam += q.toplam; }
  const mg = L.filter(q => q.magaza).map(q => q.sistem), M_ = q => mg.reduce((n, k) => n + (q[k] || 0), 0), T = [...M].sort((a, b) => M_(b[1]) - M_(a[1]) || b[1].toplam - a[1].toplam);   // önce mağazadan gelenler if (!T.length) return null;
  return [tablo([{ ad: 'Hangi ülkeden' }, { ad: 'Bugün', sag: 1 }, ...sis.map(s => ({ ad: MAGAZA[s].ad, sag: 1 }))], T.slice(0, 12).map(([a, q]) => [ulkeYaz(a), q.bugun ? h('b', {}, '+' + S(q.bugun)) : '–', ...sis.map(s => q[s] ? S(q[s]) : '–')])),
    h('p', { class: 'alt', stil: { margin: '10px 0 18px' } }, (T.length > 12 ? `${T.length - 12} ülke daha var, ilk 12’si yazıldı. ` : '') + 'Ülke, telefonun internete bağlandığı yerdir. Oyuncunun oyunda seçtiği ülke değildir.')];
}
function acilislar() {
  const D = H.acilis(), baslik = 'Oyunu ilk kez açan telefon'; if (!D || !D.okundu) return kart('k7', baslik, null, h('p', { class: 'bos' }, 'Bu sayı daha bağlı değil. Bağlanınca oyunu indirip açan herkes, hiçbir soruya cevap vermese de burada kendiliğinden sayılacak.' + (D?.sorun ? ` (${SORUN[D.sorun] || D.sorun})` : '')));
  const L = D.satir.filter(q => !H.sis || q.sistem === H.sis), top = k => L.reduce((a, q) => a + q[k], 0), eski = SIMDI - D.okundu > 3 * 36e5, dn = L.filter(q => !q.magaza && q.deneme), magazali = L.filter(q => q.magaza);
  return h('section', { class: 'kart sayi dev k7' }, h('div', { class: 'ad' }, magazali.length ? 'Mağazadan indirip oyunu açan telefon, bugüne kadar' : 'Deneme sürümünü açan telefon, bugüne kadar'), h('div', { class: 'deger' }, S(magazali.length ? magazali.reduce((a, q) => a + q.toplam, 0) : top('deneme'))),
    tablo([{ ad: 'Telefon' }, { ad: 'Bugün', sag: 1 }, { ad: 'Dün', sag: 1 }, { ad: 'Toplam', sag: 1 }], L.map(q => [h('span', {}, MAGAZA[q.sistem].ad, h('small', {}, q.magaza ? `${gunA(gunT(q.magaza))} gününden beri` : 'mağazada açılmadı, deneme')), h('b', {}, S(q.bugun)), S(q.dun), h('b', {}, S(q.magaza ? q.toplam : q.deneme))])),
    h('p', { class: 'alt', stil: { margin: '14px 0 18px' } }, 'Oyunu indirip açan herkes kendiliğinden sayılır, hiçbir soruya cevap vermesi gerekmez.', L.some(q => q.sistem === 'android') && ' Android’de 1.2 sürümüyle başladı: eski sürümü açan, güncelleyip açınca sayılır.', dn.length > 0 && ' iPhone sayısının içinde bizim denemelerimiz de var.'),
    ulkeler_(L),
    tablo([{ ad: 'Ayrı sayılanlar' }, { ad: 'Level geçti', sag: 1 }, { ad: '“Yes” dedi', sag: 1 }], L.map(q => [MAGAZA[q.sistem].ad, h('span', {}, 'en az ' + S(q.gecen)), S(q.izin)])),
    h('p', { class: 'alt', stil: { marginTop: '14px' } }, '“Yes” dedi: nasıl oynadığını bize göndermeyi kabul etti. Bu iki sayı başka yerden gelir; hangi telefon olduğu bilinmediği için yukarıdakinden çıkarılmaz.'),
    h('p', { class: eski ? 'hata' : 'alt', stil: { marginTop: '10px' } }, `Son okuma: ${neZaman(D.okundu)}.` + (D.sorun ? ` Son deneme olmadı: ${SORUN[D.sorun] || D.sorun}.` : eski ? ' Saatlerdir yenilenmedi, sayı eski olabilir.' : '') + ' Yeni açılış 1-2 saat geç görünebilir. Gün 03.00’te başlar. Silip yeniden kuran iki kez sayılır.'));
}

// Oyuncu hangi reklamdan geldi: uygulama Google Play'den öğrenir, yalnız "YES" diyenden bir kez yollar; panel_kaynak() okur. Yalnız Android
const GELDI = { meta: ['Meta reklamı', 'Facebook, Instagram'], play: ['Reklamsız', 'Google Play’de buldu'], yok: ['Bilinmiyor', ''] };
const geldiYaz = k => { const i = k.indexOf(':'), [a, b] = GELDI[k] || (i > 0 ? [k.slice(i + 1), k.slice(0, i) === 'meta' ? 'Meta reklamı' : k.slice(0, i)] : [k, '']); return h('span', {}, a, b && h('small', {}, b)); };
function hangiReklam() {
  const D = H.geldi?.(); if (!D || H.sis === 'ios') return null;
  const ad = 'Hangi reklamdan geldi', kim = 'Android, yalnız oyun bilgisini göndermeye “Yes” diyenler.';
  if (!D.kisi) return kart('k12', ad, kim, h('p', { class: 'bos' }, 'Sayaç kuruldu, daha kimse sayılmadı. 1.4 sürümünü indirip “Yes” diyen ilk oyuncuyla başlar.'));
  return kart('k12', ad, kim, tablo([{ ad: 'Nereden' }, { ad: 'Bugün', sag: 1 }, { ad: 'Toplam', sag: 1 }, { ad: 'Level geçen', sag: 1, gizle: 1 }, { ad: 'Yine gelen', sag: 1, gizle: 1 }, { ad: 'En ileri level', sag: 1 }], D.satir.map(q => [geldiYaz(q.kaynak), q.bugun ? h('b', {}, '+' + S(q.bugun)) : '–', h('b', {}, S(q.kisi)), S(q.gecen), S(q.donen), q.en ? S(q.en) : '–'])),
    h('p', { class: 'alt', stil: { marginTop: '14px' } }, `${gunA(gunT(D.basladi))} gününden beri ${S(D.kisi)} kişi. Gerçek sayı daha çoktur: “No” diyen ve 1.4’ten önce kuran burada yoktur. Meta, kurulum reklamlarında reklamın adını gizler; onlar tek satırda “Meta reklamı” diye toplanır.`));
}

// Reklam sayfası (/toekart/play/): sayfa kendisi sayar, panel_sayfa() okur. iPhone/Android süzgecine bağlı değil
const DILAD = { en: 'İngilizce', tr: 'Türkçe', de: 'Almanca', es: 'İspanyolca', fr: 'Fransızca', it: 'İtalyanca', pt: 'Portekizce', id: 'Endonezce', ja: 'Japonca', ko: 'Korece' }, TELTUR = { android: 'Android', iphone: 'iPhone', diger: 'Bilgisayar ve diğer' };
function reklamSayfasi() {
  const D = H.sayfa?.(); if (!D) return null;
  const ad = 'Reklam sayfası', oran = q => q.giris ? YZ(Math.min(1, q.google / q.giris)) : '–', adres = h('a', { href: 'https://www.moodzyapp.com/toekart/play/', target: '_blank', rel: 'noopener' }, 'moodzyapp.com/toekart/play');
  if (!D.basladi) return kart('k12', ad, null, h('p', { class: 'bos' }, 'Sayaç kuruldu, daha giren olmadı. Birisi ', adres, ' sayfasını açınca burada görünür.'));
  const kucuk = (baslik, L, isim) => h('div', {}, tablo([{ ad: baslik }, { ad: 'Giriş', sag: 1 }, { ad: 'Google Play’e basan', sag: 1 }], L.slice(0, 10).map(q => [isim(q), S(q.giris), S(q.google)])));
  return h('section', { class: 'kart k12' }, h('header', {}, h('div', {}, h('h2', {}, ad), h('p', {}, 'Instagram reklamından açılan sayfa: ', adres))),
    h('div', { class: 'rs' }, [['Bugün giriş', S(D.bugun.giris), 'dün ' + S(D.dun.giris)], ['Bugün Google Play’e basan', S(D.bugun.google), 'dün ' + S(D.dun.google)], ['Toplam giriş', S(D.toplam.giris), `${gunA(gunT(D.basladi))} gününden beri`], ['Toplam basan', S(D.toplam.google), D.toplam.giris ? `girenlerin ${oran(D.toplam)} kadarı` : '']].map(([a, n, k]) => h('div', {}, h('span', {}, a), h('b', {}, n), h('small', {}, k)))),
    tablo([{ ad: 'Hangi reklamdan' }, { ad: 'Bugün', sag: 1 }, { ad: 'Giriş', sag: 1 }, { ad: 'Basan', sag: 1 }, { ad: 'Oran', sag: 1 }], D.reklam.slice(0, 15).map(q => [q.reklam === 'yok' ? 'Etiketsiz bağlantı' : q.reklam === 'diger' ? 'Diğer' : h('span', {}, q.reklam, q.kaynak !== 'yok' && h('small', {}, q.kaynak)), S(q.bugun), S(q.giris), S(q.google), oran(q)])),
    h('div', { class: 'rsiki' }, kucuk('Hangi dilde', D.dil, q => DILAD[q.dil] || q.dil), kucuk('Hangi telefon', D.tel, q => TELTUR[q.tel] || q.tel)),
    h('p', { class: 'alt', stil: { marginTop: '14px' } }, `Sayı kişi değil, açılış sayısıdır: aynı kişi yarın yeniden açarsa bir daha sayılır. Basan herkes oyunu kurmuş sayılmaz; kuranı Google Play gösterir.` + (D.toplam.instagram ? ` iPhone’dan ${S(D.toplam.instagram)} kez @toekart bağlantısına basıldı.` : '')));
}

// İndirip kayıt olmayan. İndireni yalnız mağaza bilir (oyun izin almadan haber yollamaz): kullanıcı toplamı elle yazar, sunucu aynı güne kadar kayıt olanı sayar, fark burada çıkar.
const MAGAZA = { android: { ad: 'Android', yer: 'Google Play', bos: 'İndirme sayısı daha yazılmadı. Yazınca fark burada çıkar.', nerede: 'Google Play Console’da İstatistikler: Edinme, Kullanıcı edinme, “Yeni kullanıcı sayısı”. Düzenle’ye basıp “Kümülatif”i seç; en son günün sayısını ve o günü buraya yaz.' }, ios: { ad: 'iPhone', yer: 'App Store', bos: 'Oyun App Store’da açılınca indirme sayısını yaz, fark burada çıkar.', nerede: 'App Store Connect’teki “First-Time Downloads” sayısı: oyunu ilk kez indirenler, açıldığı günden beri toplam.' } };
function indirmeler() {
  const D = H.indirme(); if (!D) return kart('k12', 'İndirip kayıt olmayan', null, h('p', { class: 'bos' }, 'Bu kartın raporu sunucuya daha yüklenmedi.'));
  return D.satir.filter(q => !H.sis || q.sistem === H.sis).map(q => {
    const M = MAGAZA[q.sistem], y = q.yazilan, fark = y && y.sayi - y.kayit, tamam = y && fark >= 0, kayit = y ? y.kayit : q.kayit;
    return h('section', { class: 'kart sayi ' + (H.sis ? 'k12' : 'k6') }, h('div', { class: 'ad' }, `${M.ad}: indirip kayıt olmayan`), h('div', { class: 'deger', stil: { marginBottom: '4px' } }, tamam ? S(fark) : '–'),
      h('p', { class: 'alt', stil: { marginBottom: '14px' } }, !y ? M.bos : !tamam ? `Kayıt olan (${S(y.kayit)}) yazdığın indirmeden (${S(y.sayi)}) çok, o yüzden fark hesaplanmadı. Mağazanın sayısı geriden geliyor olabilir; yeni sayıyı yaz.` : y.sayi ? `İndirenlerin ${YZ(fark / y.sayi)} kadarı.` : 'O güne kadar indiren yok.'),
      cubuk([...(y ? [{ ad: 'İndiren', d: y.sayi, m: S(y.sayi) }] : []), { ad: 'Kayıt olan', alt: tamam && y.sayi ? YZ(y.kayit / y.sayi) : null, d: kayit, m: S(kayit), c: '#00b894' }]),
      q.giris && q.kayit > 0 && h('dl', { class: 'giristur' }, [(q.sistem === 'ios' || q.giris.google > 0) && ['Google ile', q.giris.google], (q.sistem === 'ios' || q.giris.apple > 0) && ['Apple ile', q.giris.apple], ['Misafir', q.giris.misafir], ['Bölüm bitiren', q.oynadi]].filter(Boolean).map(([ad, n]) => h('div', {}, h('dt', {}, ad), h('dd', {}, S(n))))),
      q.giris && q.kayit > 0 && !q.oynadi && h('p', { class: 'alt', stil: { marginTop: '8px' } }, 'Kayıt olanların hiçbiri daha bölüm bitirmedi. Mağazanın kendi denemesi de böyle görünür.'),
      h('div', { class: 'indirme' }, h('p', { class: 'alt' }, y ? `${M.yer}, ${gunA(gunT(y.gun))} dahil toplam (${neZaman(y.t)} yazıldı).` + (q.kayit !== y.kayit ? ` Şu an kayıt olan: ${S(q.kayit)}.` : '') : 'Şu ana kadar kayıt olanlar.', q.sistem === 'android' && q.giris && !q.giris.google && ' Google ile giriş Android oyununda daha yok, hepsi misafirdir.', q.sistem === 'ios' && ' TestFlight’tan gelenler' + (q.hesap ? ` ve listeye katılmadan giriş yapan ${S(q.hesap)} kişi` : '') + ' de kayıtlı sayılır.'),
        h('button', { class: 'tus' + (y ? '' : ' koyu'), type: 'button', onclick: () => indirmeSor(q.sistem) }, y ? 'Yeni sayı yaz' : 'Sayıyı yaz')));
  });
}
// iki adım: sayı ve gün, sonra onay. Yazılan silinmez; yanlışsa yenisi yazılır, en son yazılan geçerlidir
function indirmeSor(sistem, dolu) {
  const D = H.indirme(), M = MAGAZA[sistem], eski = D.gecmis.filter(q => q.sistem === sistem), dunku = new Date(Date.parse(D.bugun) - GUN).toISOString().slice(0, 10), not = h('p', { class: 'hata', role: 'alert' }), vazgec = () => h('button', { class: 'tus', type: 'button', onclick: () => $('kutu').close() }, 'Vazgeç');
  const kac = h('input', { name: 'sayi', type: 'text', inputmode: 'numeric', autocomplete: 'off', required: true, maxlength: 13, value: dolu ? S(dolu.sayi) : null }), gun = h('input', { name: 'gun', type: 'date', required: true, min: '2026-12-01', max: D.bugun, value: dolu ? dolu.gun : dunku });
  const ileri = e => { e.preventDefault(); const m = kac.value.trim(); if (!/^(\d{1,9}|\d{1,3}([. ]\d{3}){1,2})$/.test(m)) { not.textContent = 'Yalnız rakam yaz, örneğin 1250.'; kac.focus(); return; } if (!gun.value || gun.value > D.bugun) { not.textContent = 'Bugün ya da daha önceki bir günü seç.'; gun.focus(); return; } onay({ sayi: +m.replace(/\D/g, ''), gun: gun.value }); };
  const onay = Y => {
    const o = eski[0], durum = h('p', { class: 'alt', role: 'status' }, ORNEK ? 'Örnek panel: bu sayı hiçbir yere gitmez.' : 'Yanlış yazarsan yenisini yazman yeter; en son yazdığın geçerli olur.');
    const kaydet = async e => { const b = e.currentTarget; if (ORNEK) V.indirmeler.push({ sistem, ...Y, t: SIMDI }); else { b.disabled = true; durum.textContent = 'Kaydediliyor…'; try { await window.BAGLAN.indirmeYaz(sistem, Y.gun, Y.sayi); } catch (x) { b.disabled = false; durum.textContent = hataSozu(x) + ' Sayı kaydedilmemiş olabilir; Yenile’ye basıp bak.'; return; } } $('kutu').close(); ciz(true); };
    pencere(h('h2', {}, `${M.yer}: ${S(Y.sayi)} kişi`), h('p', { class: 'alt' }, `Oyun açıldığından beri, ${gunA(gunT(Y.gun))} dahil, toplam indiren.`), o && h('p', { class: 'alt' }, `Önceki yazdığın: ${S(o.sayi)} (${gunA(gunT(o.gun))} dahil).`), o && Y.gun >= o.gun && Y.sayi < o.sayi && h('p', { class: 'hata' }, 'Bu sayı öncekinden küçük. Tek günün sayısını değil, toplamı yazdığından emin ol.'), durum,
      h('div', { class: 'dugmeler' }, vazgec(), h('button', { class: 'tus', type: 'button', onclick: () => indirmeSor(sistem, Y) }, 'Düzelt'), h('button', { class: 'tus koyu', type: 'button', onclick: kaydet }, 'Kaydet')));
  };
  pencere(h('h2', {}, `${M.yer} indirme sayısı`), h('p', { class: 'alt' }, M.nerede), h('form', { class: 'yaz', novalidate: true, onsubmit: ileri }, h('label', {}, 'Açıldığından beri toplam kaç kişi', kac), h('label', {}, 'Bu toplam hangi güne kadar (o gün dahil)', gun), not, h('div', { class: 'dugmeler' }, vazgec(), h('button', { class: 'tus koyu', type: 'submit' }, 'Devam'))),
    eski.length > 0 && h('div', { stil: { marginTop: '18px' } }, h('p', { class: 'alt', stil: { marginBottom: '4px' } }, 'Daha önce yazdıkların'), tablo([{ ad: 'Hangi güne kadar' }, { ad: 'Toplam', sag: 1 }, { ad: 'Ne zaman yazdın', sag: 1 }], eski.slice(0, 5).map(q => [gunA(gunT(q.gun)), S(q.sayi), neZaman(q.t)]))));
  kac.focus();
}

// ---------------------------------------------------------------- 2 Leveller
// son: hangi harita (65: sürüm 1.0, 70: güncelleme). İki sürüm aynı numarada başka bölüm oynattığı için hiç toplanmaz; seçilmediyse daha çok kişinin oynadığı açılır
const ls = { tur: 'hepsi', sira: { k: 'no', yon: 1 }, son: null };
function level() {
  const HL = H.haritalar(aralik), iki = HL.length > 1, son = HL.some(q => q.son === ls.son) ? ls.son : HL.slice().sort((a, b) => b.kisi - a.kisi || b.son - a.son)[0]?.son ?? 65;
  const T = H.leveller(aralik, son), N = T.filter(q => q.tur !== 'yaris'), C = H.enCok(T), Y = H.gidenler(aralik, son), YR = H.yarislar(aralik, son), on = new Set(C.map(q => q.no)), VUR = '#257de0', GRI = '#c9ccd1', YAR = '#f47230', deger = (q, k) => k === 'kaldiOran' && q.tur === 'yaris' ? -1 : q[k], GEL = T[0].gelen !== null && T[0].gelen !== undefined;
  if (!YR.length && ls.tur === 'yaris') ls.tur = 'hepsi';
  const surum = iki && h('div', { class: 'secim', role: 'group', 'aria-label': 'Oyunun sürümü' }, HL.map(q => h('button', { type: 'button', 'aria-pressed': String(q.son === son), onclick: () => { ls.son = q.son; ciz(true); } }, HARITA_AD[q.son])));
  const yer = h('div'), liste = () => { const { k, yon } = ls.sira, L = T.filter(q => ls.tur === 'hepsi' || q.tur === ls.tur).sort((a, b) => (deger(a, k) - deger(b, k)) * yon || a.no - b.no);
    yer.replaceChildren(tablo([{ ad: 'Level', k: 'no' }, { ad: 'Oynayan', sag: 1, k: 'bas' }, { ad: 'Geçen', sag: 1, k: 'oran' }, { ad: 'Ort. hata', sag: 1, k: 'hata' }, { ad: 'Yarıda bırakma', sag: 1, k: 'birakOran', gizle: 1 }, { ad: 'Giden', sag: 1, k: 'kaldiOran' }],
      L.map(q => ({ bas: () => levelAc(q), h: [h('span', {}, h('button', { class: 'ic', type: 'button', onclick: e => { e.stopPropagation(); levelAc(q); } }, q.no), h('small', {}, q.ad)), S(q.bas), q.bas ? YZ(q.oran) : '–', q.biten ? S(q.hata, 1) : '–', q.oynanan ? YZ(q.birakOran) : '–', q.bas && q.tur !== 'yaris' ? h('span', { class: on.has(q.no) ? 'en kotu' : null }, YZ(q.kaldiOran), h('span', { class: 'gizle' }, ` (${S(q.kaldi)} kişi)`)) : '–'] })), { sira: ls.sira, sirala: k => { ls.sira = { k, yon: ls.sira.k === k ? -ls.sira.yon : k === 'no' ? 1 : -1 }; liste(); } })); };
  liste();
  const sec = h('div', { class: 'secim', role: 'group', 'aria-label': 'Level türü' }), secCiz = () => sec.replaceChildren(...[['hepsi', 'Hepsi'], ['ezgi', 'Şarkılar'], YR.length && ['yaris', 'Yarışlar'], ['ulke', 'Ülkeler']].filter(Boolean).map(([k, ad]) => h('button', { type: 'button', 'aria-pressed': String(ls.tur === k), onclick: () => { ls.tur = k; secCiz(); liste(); } }, ad))); secCiz();
  const tk = kart('k12', 'Bütün levellar', `“Oynayan”: son ${aralik} günde o levelı en az bir kez başlatan. “Giden”: geçemeden bırakıp dönmeyen. Level 1 hep düşük çıkar, çünkü izin sorusu ilk level geçildikten sonra sorulur; ondan önceki oyun kaydedilmez. Başlığa basınca sıralanır, satıra basınca ayrıntı açılır.`, yer); tk.querySelector('header').append(sec);
  const U = H.ulkeler(aralik, son), onlu = (q, i) => q.no === 1 || q.no % 10 === 0;
  return [bas('Levellar', 'Oyuncular nerede takılıyor ve nerede oyunu bırakıyor.' + (iki ? ' İki sürüm ayrı sayılır, çünkü güncelleme numaraları değiştirdi.' : ''), suzgec(surum, aralikSec())),
    h('div', { class: 'izgara' },
      H.karisik(aralik) && kart('k12', 'Bu sayılara güvenme: iki sürüm karıştı', null, h('p', { class: 'alt' }, 'Güncellemeyi alan oyuncular var ama iki sürümü ayıran rapor sunucuya daha yüklenmedi. Aynı numarada iki ayrı bölüm toplanıyor, adlar da 1.0’ın adları.')),
      kart('k12', 'Oyuncular nerede gidiyor?', `O levelı oynayıp geçemeyen ve en az ${H.KAYIP} gündür dönmeyenler. En az ${H.ESIK} kişinin oynadığı levellar arasından.`,
        C.length ? h('ol', { class: 'gidis' }, C.map(q => h('li', {}, h('button', { type: 'button', onclick: () => levelAc(q) }, h('span', { class: 'no' }, h('small', {}, 'level'), q.no), h('div', {}, h('b', {}, q.ad), h('p', {}, `Oynayan ${S(q.bas)} kişiden ${S(q.kaldi)} kişi geçemeden gitti. Bir turda ortalama ${S(q.hata, 1)} hata yapılıyor, sınır ${q.sinir}.`)), h('span', { class: 'yz' }, YZ(q.kaldiOran), h('small', {}, 'gitti')))))) : h('p', { class: 'bos' }, T.some(q => q.yeter) ? 'Bu aralıkta öne çıkan bir level yok.' : `Daha ${H.ESIK} kişinin oynadığı level yok. Az kişiyle oran yanıltır, o yüzden burada sıralama ve oran grafiği yok; tek tek sayılar aşağıdaki tabloda.`), h('p', { class: 'alt', stil: { marginTop: '10px' } }, !Y.toplam ? `Son ${aralik} günde oynayıp ${H.KAYIP} gündür gelmeyen kimse yok.` : `Son ${aralik} günde oynayıp en az ${H.KAYIP} gündür gelmeyen ${S(Y.toplam)} kişiden ${S(Y.gecemeden)} kişi bir levelı geçemeden, ${S(Y.gecip)} kişi levelı geçtikten sonra${Y.yaris ? `, ${S(Y.yaris)} kişi bonus yarıştan sonra` : ''} gitti. Geçip gidenler zorluktan değil, başka sebepten bırakmış olabilir.`)),
      T.some(q => q.yeter) && grafikKart('k6', 'Geçemeden gidenlerin oranı', `Mavi olanlar en çok kaybettirenler. ${H.ESIK} kişiden azının oynadığı levellar boş bırakıldı.${YR.length ? ' Bonus yarışlar burada yok.' : ''}`, [{ ad: 'oran' }], () => sutun(N.map(q => ({ no: q.no, x: String(q.no), u: `Level ${q.no} · ${q.ad}`, d: [q.yeter ? q.kaldiOran * 100 : 0], c: on.has(q.no) ? VUR : GRI, ust: on.has(q.no) && C[0].no === q.no ? String(q.no) : null, ek: q.yeter ? [{ ad: 'geçemeden gitti', d: S(q.kaldi) }, { ad: 'kişi oynadı', d: S(q.bas) }] : [{ ad: 'kişi oynadı, oran için az', d: S(q.bas) }] })), [{ ad: 'gidenlerin oranı', renk: GRI }], { bic: v => '%' + S(v, v % 1 && v < 10 ? 1 : 0), etiket: onlu, ad: 'Level başına geçemeden giden oranı', bas: q => levelAc(T[q.no - 1]) }), () => tablo([{ ad: 'Level' }, { ad: 'Giden', sag: 1 }, { ad: 'Oran', sag: 1 }], N.filter(q => q.yeter).sort((a, b) => b.kaldiOran - a.kaldiOran).map(q => [`${q.no} · ${q.ad}`, S(q.kaldi), YZ(q.kaldiOran, 1)]))),
      grafikKart(T.some(q => q.yeter) ? 'k6' : 'k12', GEL ? 'Hangi levela kaç kişi geldi' : 'Hangi levelı kaç kişi oynadı', GEL ? `Son ${aralik} günde oynayan ${S(T[0].gelen)} kişiden kaçı o levela ya da daha ilerisine geldi.` : 'Seçili günlerde o levelı en az bir kez başlatan kişi.', YR.length ? [{ ad: 'Şarkı ya da ülke', renk: VUR }, { ad: 'Bonus yarış', renk: YAR }] : [{ ad: 'kişi' }], () => sutun(T.map(q => ({ no: q.no, x: String(q.no), u: `Level ${q.no} · ${q.ad}`, d: [GEL ? q.gelen : q.bas], c: q.tur === 'yaris' ? YAR : null, ek: GEL ? [{ ad: 'kişi bu levelı oynadı', d: S(q.bas) }, { ad: 'kişi geçti', d: S(q.gec) }] : [{ ad: 'geçen', d: S(q.gec) }] })), [{ ad: GEL ? 'kişi buraya ya da ilerisine geldi' : 'kişi başladı', renk: VUR }], { etiket: onlu, ad: GEL ? 'Level başına o levela gelen kişi' : 'Level başına başlayan kişi', bas: q => levelAc(T[q.no - 1]) }), () => tablo([{ ad: 'Level' }, GEL && { ad: 'Gelen', sag: 1 }, { ad: 'Oynayan', sag: 1 }, { ad: 'Geçen', sag: 1 }].filter(Boolean), T.map(q => [`${q.no} · ${q.ad}`, GEL && S(q.gelen), S(q.bas), S(q.gec)].filter(x => x !== false)))),
      tk,
      YR.length > 0 && kart('k12', 'Bonus yarışlar', '3, 8, 13 … numaralı levellar yarıştır; hangi ülkenin yarışı olduğu oyuncunun evine göre değişir. Bitirememek yolu kesmez, sonraki level yine açılır. Bu yüzden yukarıdaki “nerede gidiyor” listesine girmezler.', tablo([{ ad: 'Yarış' }, { ad: 'Başlayan', sag: 1 }, { ad: 'Süresinde bitiren', sag: 1 }, { ad: 'Ort. hata', sag: 1 }, { ad: 'Yarıda bırakma', sag: 1, gizle: 1 }], YR.map(q => [q.ad, S(q.bas), q.bas ? YZ(q.oran) : '–', q.biten ? S(q.hata, 1) : '–', q.oynanan ? YZ(q.birakOran) : '–']))),
      kart('k12', 'Hangi ülke zor geliyor?', 'Her 5. level bir ülke ama hangisinin geleceği oyuncunun evine göre değişir. Burada ülkeler kendi adıyla toplanır; en az geçilen üstte.', tablo([{ ad: 'Ülke' }, { ad: 'Başlayan', sag: 1 }, { ad: 'Geçen', sag: 1 }, { ad: 'Ort. hata', sag: 1 }, { ad: 'Yarıda bırakma', sag: 1, gizle: 1 }], U.map(q => [q.ad, S(q.bas), q.bas ? YZ(q.oran) : '–', q.biten ? S(q.hata, 1) : '–', q.oynanan ? YZ(q.birakOran) : '–'])))),
    kaynak([['Gelen', 'Oyuncunun başlattığı en ileri level; öncekilerden de geçmiş sayılır', 1], ['Oynayan, geçen, hata', 'Level başladı ve level bitti olayları', 1], ['Yarıda bırakma', 'Level bırakıldı olayı', 1], ['Level numarası', 'Aynı olaylara eklenecek bir sayı', 0], ['Baştan mı başlattı, haritaya mı döndü', 'Level bırakıldı olayına ek', 0]], 'Yarıda bırakma, baştan başlatmayı da sayar; tek başına “oyunu bıraktı” demek değildir. ' + (ORNEK ? '“Geçen” kendi geçeni, reklamla ya da jetonla açanı birlikte sayar.' : '“Geçen” yalnız kendi geçendir; reklamla ya da jetonla açanlar level ayrıntısında ayrı yazar.'))];
}
function levelAc(q) {
  const yaris = q.tur === 'yaris', enH = Math.max((q.sinir ?? 0) + 2, ...Object.keys(q.dagilim).map(Number)), son = Math.min(enH, 14), D = Array.from({ length: son + 1 }, (_, i) => i < son ? q.dagilim[i] || 0 : Object.entries(q.dagilim).reduce((a, [k, v]) => a + (+k >= son ? v : 0), 0));
  const g = q.biten ? sutun(D.map((n, i) => ({ x: String(i) + (i === son && enH > son ? '+' : ''), u: `${i}${i === son && enH > son ? ' ya da daha çok' : ''} hata`, d: [n] })), [{ ad: 'tur', renk: '#257de0' }], { yuk: 150, sinir: q.sinir ?? undefined, ad: 'Hata dağılımı' }) : h('p', { class: 'bos' }, 'Bu aralıkta biten tur yok.');
  const B = (ad, d) => h('div', {}, h('dt', {}, ad), h('dd', {}, d));
  pencere(h('h2', {}, `Level ${q.no} · ${q.ad}`), h('p', { class: 'alt' }, `${ORNEK ? 'Örnek veri, son' : 'Son'} ${aralik} gün. ` + (yaris ? 'Hangi ülkenin yarışı olduğu oyuncunun evine göre değişir. Hata sınırı yoktur; bitiremeyen de sonraki levela geçebilir.' : q.tur === 'ulke' ? 'Hangi ülkenin geleceği oyuncunun evine göre değişir.' : `${q.tus} tuşlu şarkı.`)),
    h('dl', { class: 'kunye' }, B('Oynayan', S(q.bas) + ' kişi'), yaris ? [B('Süresinde bitiren', S(q.kendi) + ' kişi'), B('Son oynadığı bu olup dönmeyen', `${S(q.kaldi + q.gecip)} kişi`)] : [B('Kendi geçen', S(q.kendi) + ' kişi'), B('Reklamla ya da jetonla geçen', S(q.yardim) + ' kişi'), B('Geçemeden giden', `${S(q.kaldi)} kişi`), B('Geçip dönmeyen', `${S(q.gecip)} kişi`)], B('Oynanan tur', S(q.oynanan)), B('Yarıda kalan tur', S(q.birak + q.yarim))),
    h('h2', { stil: { fontSize: '15px', marginBottom: '6px' } }, 'Bir turda kaç hata yapılıyor'), g, h('div', { class: 'dugmeler' }, h('button', { class: 'tus koyu', type: 'button', onclick: () => $('kutu').close() }, 'Kapat')));
}

// ---------------------------------------------------------------- 3 Oyuncular
// olayları okunur satıra çevirir; level başlangıcı ile sonu tek satırda birleşir
function akisSatir(L) {
  const R = [], acik = new Map();
  for (const e of L) {
    const q = { t: e.t, p: e.p, s: e.s }; const son = acik.get(e.p);
    if (e.e === 'level_start') { q.m = levelYaz(e) + ': başladı'; q.ek = 'bitirdiği görülmedi'; q.im = '·'; q.no = e.no; acik.set(e.p, q); R.push(q); continue; }
    if (e.e === 'level_end' || e.e === 'level_birak') { const h0 = son && son.no === e.no ? son : (R.push(q), q); acik.delete(e.p); const ad = levelYaz(e) + ': '; h0.ek = null; if (e.e === 'level_end') { const L_ = bolum(e.id, e.no); h0.m = ad + (L_.tur === 'yaris' ? e.success ? 'süresinde bitirdi' : 'süresinde bitiremedi' : e.success ? 'geçti' : 'geçemedi'); h0.ek = (e.hata ? e.hata + ' hata' : 'hatasız') + (e.success ? `, ${e.yildiz} yıldız` : L_.sinir ? ', sınır ' + L_.sinir : ''); h0.im = e.success ? '✓' : '✕'; h0.c = e.success ? 'iyi' : 'kotu'; } else { h0.m = ad + 'yarıda bıraktı'; h0.ek = `${YZ(e.yuzde / 100)} kadarını çaldı, ` + (e.nasil === 'bastan' ? 'baştan başlattı' : 'haritaya döndü'); h0.im = '–'; } continue; }
    const Y = { oyun_hazir: () => ['Oyunu açtı', `${S(e.ms / 1000, 1)} saniyede`, '▸'], ders_bitti: () => ['Nasıl oynandığını öğrendi', null, '✓', 'iyi'], raf_acildi: () => ['Dükkânı açtı', null, '•'], dukkan_acildi: () => ['Gerçek parayla satış ekranını açtı', { tezgah: 'dükkândan', yildiz: 'level kartından, jetonu yetmedi', esya: 'bir parçaya jetonu yetmedi' }[e.nereden], '₺', 'para'], satis_tamam: () => [`Satın aldı: ${urunAd(e.urun)}`, 'gerçek para', '₺', 'para'], esya_alindi: () => [`${e.parca || 'Bir parça'} aldı` + (V.PARCA?.[e.parca] ? ` (${V.PARCA[e.parca][1].toLocaleLowerCase('tr')})` : ''), `${SY(e.fiyat)} jeton, kalan ${SY(e.jeton)}`, '•', 'para'], yildiz_alindi: () => [`${e.no ? 'Level ' + e.no : levelAd(e)} kilidini jetonla açtı`, `10 jeton, kalan ${SY(e.jeton)}`, '•', 'para'], hediye_acildi: () => ['Hediyesini aldı', e.tur === 'oje' ? 'ilk oje' : 'ülke hediyesi', '•'], odul_teklifi: () => ['Reklam teklif edildi', e.yer === 'sakiz' ? 'sakız makinesinde' : `${e.gerek} reklam gerekiyordu`, '•'], odul_izlendi: () => [e.tamam ? 'Reklamı sonuna kadar izledi' : 'Reklamı yarıda kapattı', !e.tamam ? null : ORNEK ? '2 hatası silindi' : e.yer === 'sakiz' ? 'sakız makinesinde' : e.yer === 'sarki' ? 'şarkı sürerken, 2 hatası silindi' : e.acti ? 'level açıldı' : null, e.tamam ? '✓' : '–', e.tamam ? 'iyi' : null], bedava_yardim: () => ['Hatası reklamsız silindi', 'reklamsız modu var', '✓', 'iyi'], siralama_acildi: () => ['Sıralamaya baktı', { genel: 'tüm zamanlar', hafta: 'bu hafta', level: 'level listesi', hiz: 'en yüksek hız' }[e.sekme] || e.sekme, '•'], hata: () => ORNEK ? [V.HATA[e.tip].kapandi ? 'Uygulama çöktü' : 'Küçük bir hata oldu, oyun sürdü', V.HATA[e.tip].ad, '!', 'kotu'] : ['Küçük bir hata oldu, oyun sürdü', e.kod, '!', 'kotu'], coktu: () => ['Uygulama kapandı', telAd(e.tel), '!', 'kotu'], top_cikti: () => ['Sakız makinesinden ödül aldı', e.parca, '•'], deneme_teklifi: () => [e.kabul ? 'Bir parçayı deneyerek oynadı' : 'Deneme teklifini geçti', e.parca, '•'], oturum_bitti: () => ['Oyundan çıktı', SN(e.sn) + ' oynadı', '◂'] }[e.e]?.() || [e.e, null, '•'];
    [q.m, q.ek, q.im, q.c] = Y; if (ORNEK && e.e === 'hata' && son) { if (V.HATA[e.tip].kapandi) son.ek = 'çökme yüzünden yarım kaldı'; } if (e.e === 'oturum_bitti' && son) { son.ek = 'bitirmeden oyunu kapattı'; acik.delete(e.p); } R.push(q);
  }
  return R;
}
const im = q => h('i', { class: 'im ' + (q.c || ''), 'aria-hidden': 'true' }, q.im);
const os = { ara: '', ev: '', son: '', say: 25, sira: { k: 'son', yon: -1 } };
function oyuncu(no) {
  if (no) return oyuncuTek(+no);
  const yer = h('div'), S7 = o => ORNEK ? o.urun.reduce((a, u) => a + V.URUN[u][1], 0) : o.urun.length, D = { '': () => true, bugun: o => gunFark(o.son) === 0, uc: o => gunFark(o.son) < 3, giden: o => o.son < SIMDI - H.KAYIP * GUN, alan: o => o.urun.length > 0 };
  const TP = H.toplam(), tp = o => TP?.M.get(o.no), DG = { son: o => o.son, level: o => o.bitti ? 999 : o.level, jeton: o => o.jeton ?? -1, sure: o => tp(o)?.sure ?? -1, reklam: o => tp(o)?.reklam ?? -1 };
  const liste = () => { const a = os.ara.replace(/\D/g, ''), { k, yon } = os.sira, L = H.oyuncular.filter(o => (!a || String(o.no).includes(a)) && (!os.ev || o.ev === os.ev) && D[os.son](o)).sort((x, y) => (DG[k](x) - DG[k](y)) * yon || y.son - x.son);
    yer.replaceChildren(h('p', { class: 'alt', stil: { marginBottom: '8px' }, role: 'status' }, `${S(L.length)} oyuncu${!ORNEK && H.oyuncular.length >= 500 ? ' (en son oynayan 500 kişi arasından)' : ''}. Sıralamak için başlığa bas.`), L.length ? tablo([{ ad: 'Oyuncu' }, { ad: 'Evi', gizle: 1 }, { ad: 'Telefon', gizle: 1, orta: 1 }, { ad: 'Son oynama', k: 'son' }, { ad: 'Level', sag: 1, k: 'level' }, { ad: 'Toplam süre', sag: 1, k: 'sure' }, { ad: 'Reklam', sag: 1, k: 'reklam' }, { ad: 'Jeton', sag: 1, k: 'jeton', gizle: 1 }, { ad: 'Parça', sag: 1, gizle: 1, orta: 1 }, { ad: ORNEK ? 'Harcadığı' : 'Satın alma', sag: 1, gizle: 1 }], L.slice(0, os.say).map(o => ({ bas: () => location.hash = 'oyuncu/' + o.no, h: [h('a', { class: 'numara', href: '#oyuncu/' + o.no, onclick: e => e.stopPropagation() }, noYaz(o.no)), h('span', {}, evI(o.ev)[0], h('span', { class: evI(o.ev)[0] ? 'gizle' : null, stil: { marginLeft: evI(o.ev)[0] ? '6px' : null } }, evI(o.ev)[1])), SIS[o.sistem], neZaman(o.son), o.bitti ? 'bitirdi' : o.level, tp(o) ? SURE(tp(o).sure) : '–', SY(tp(o)?.reklam), SY(o.jeton), S(o.parca.length), S7(o) ? (ORNEK ? TL(S7(o)) : S(S7(o))) : '–'] })), { sira: os.sira, sirala: k => { os.sira = { k, yon: os.sira.k === k ? -os.sira.yon : -1 }; liste(); } }) : h('p', { class: 'bos' }, H.oyuncular.length ? 'Böyle bir oyuncu yok. Süzgeçleri değiştir.' : 'Daha oyuncu yok. Biri ilk levelı geçip izin sorusuna “Yes” deyince burada görünür.'), L.length > os.say && h('button', { class: 'tus dahasi', type: 'button', onclick: () => { os.say += 50; liste(); } }, 'Daha fazla göster') || ''); };
  liste(); const degis = k => e => { os[k] = e.target.value; os.say = 25; liste(); }, secenek = (L, v) => L.map(([d, ad]) => h('option', { value: d, selected: d === v }, ad));
  return [bas('Oyuncular', 'Her oyuncunun rastgele bir numarası var; adı, e-postası, yeri bilinmez. Birine basınca ne yaptığını sırayla görürsün. Listede yalnız oyun bilgisini göndermeye “Yes” diyenler var; oyunu açan herkesin sayısı Bugün ekranında.', suzgec()),
    h('div', { class: 'suz' }, h('input', { type: 'search', inputmode: 'numeric', placeholder: 'Oyuncu numarası ara', 'aria-label': 'Oyuncu numarası ara', value: os.ara, oninput: degis('ara') }), h('select', { 'aria-label': 'Son oynama', onchange: degis('son') }, secenek([['', 'Herkes'], ['bugun', 'Bugün oynayanlar'], ['uc', 'Son 3 günde oynayanlar'], ['giden', '3 gündür gelmeyenler'], ['alan', 'Satın alanlar']], os.son)), h('select', { 'aria-label': 'Oyuncunun evi', onchange: degis('ev') }, secenek([['', 'Bütün ülkeler'], ...(ORNEK ? Object.keys(V.EV) : [...new Set(H.oyuncular.map(o => o.ev).filter(Boolean))]).map(k => [k, ev(k)]).sort((a, b) => a[1].slice(5).localeCompare(b[1].slice(5), 'tr'))], os.ev))),
    h('div', { class: 'izgara' }, TP ? [toplamKart('Toplam oynama süresi', SURE(TP.sure), TP.kisi ? `${S(TP.kisi)} oyuncunun toplamı. Kişi başı ${SURE(TP.sure / TP.kisi)}.` : 'Daha oyuncu yok.'), toplamKart('İzlenen reklam', S(TP.reklam), TP.kisi ? `Sonuna kadar izlenenler. Kişi başı ${S(TP.reklam / TP.kisi, 1)}.` : 'Daha oyuncu yok.')] : null, kart('k12', null, null, yer)),
    kaynak([['Toplam süre', 'Oyunun ekranda açık olduğu süre; oyuncu her çıktığında eklenir'], ['Reklam', 'Sonuna kadar izlenen reklam; yarıda kapatılan sayılmaz'], ['Numara', 'Sunucu rastgele verir, yalnız “Yes” diyen oyuncuya', 0], ['Evi', 'Oyunda kendi seçtiği ülke; konumdan bulunmaz', 0], ['Son oynama, level', 'Oyunun gönderdiği olaylar', 1], ['Jeton, parçalar', 'Level bitti ve parça alındı olayları', 0]], 'Adım adım kayıt 14 gün saklanır, sonra silinir. Oyuncunun özeti (level, toplam süre, reklam, jeton) 180 gün oynamayınca silinir. Sıralamadaki ad bu numarayla eşleştirilmez.')];
}
const toplamKart = (ad, d, alt) => h('section', { class: 'kart sayi k6' }, h('div', { class: 'ad' }, ad), h('div', { class: 'deger', stil: { marginBottom: '4px' } }, d), h('p', { class: 'alt' }, alt));
function oyuncuTek(no) {
  const o = ORNEK ? HEP.kisiler.get(no) : HEP.kisi(no), geri = h('p', { stil: { marginBottom: '10px' } }, h('a', { href: '#oyuncu' }, '‹ Bütün oyuncular'));
  if (!o) return [geri, bas('Oyuncu bulunamadı', 'Bu numarada bir oyuncu yok ya da kaydı silinmiş.')];
  const L = HEP.kayit(no).filter(e => e.t >= SIMDI - HAM * GUN), R = akisSatir(L), O = new Map(); for (const q of R) (O.get(q.s) || O.set(q.s, []).get(q.s)).push(q); const G = [...O.values()].reverse();
  const B = (ad, d) => h('div', {}, h('dt', {}, ad), h('dd', {}, d)), yer = h('div', { class: 'akis' }); let kac = 4;
  const c = () => yer.replaceChildren(...G.slice(0, kac).flatMap(T => { const a = T[0].t, b = L.filter(e => e.s === T[0].s).pop().t, acilis = L.find(e => e.s === T[0].s && e.surum); return [h('h3', {}, `${gunU(a)}, ${saat(a)}`, h('span', {}, SN((b - a) / 1000) + (ORNEK ? ` · sürüm ${acilis ? acilis.surum : '?'}` : ''))), h('ul', {}, T.map(q => h('li', {}, h('time', {}, saat(q.t)), im(q), h('div', {}, q.m, q.ek && h('span', {}, eksi(q.ek))))))]; }), ...(G.length > kac ? [h('button', { class: 'tus dahasi', type: 'button', onclick: () => { kac += 6; c(); } }, `Daha eskiler (${G.length - kac} oturum)`)] : [])); c();
  const tp = (ORNEK ? HEP.toplam() : HEP.toplam(no))?.M.get(no), basla = L.filter(e => e.e === 'level_start').length, top = ORNEK ? o.urun.reduce((a, u) => a + V.URUN[u][1], 0) : 0, reklamsiz = ORNEK ? o.reklamsiz : o.urun.includes('reklamsiz');
  return [geri, bas(`Oyuncu ${noYaz(no)}`, ORNEK ? 'Örnek oyuncu. Gerçek biri değil.' : 'Kim olduğu bilinmez, yalnız rastgele numarası.'),
    h('div', { class: 'izgara' }, kart('k5', 'Durumu', null, h('dl', { class: 'kunye' }, B('Evi', ev(o.ev)), B('Geldiği level', o.bitti ? haritaNo(o.surum) + ', hepsini geçti' : o.level), B('Toplam oynama süresi', tp ? SURE(tp.sure) : '–'), B('İzlediği reklam', SY(tp?.reklam)), B('Jetonu', SY(o.jeton)), B('İlk oynama', ORNEK ? neZaman(o.ilk) : gunU(o.ilk)), B('Son oynama', neZaman(o.son)), B(`Son ${HAM} günde oynadığı gün`, new Set(L.map(e => gunBasi(e.t))).size), B(`Son ${HAM} günde oynadığı tur`, S(basla)), B('Telefonu', `${telAd(o.tel)} (${SIS[o.sistem]})`), !ORNEK && B('Sürümü', o.surum || '?'), B(ORNEK ? 'Harcadığı' : 'Satın aldıkları', ORNEK ? (top ? TL(top) : 'yok') : o.urun.length ? o.urun.map(urunAd).join(', ') : 'yok')), h('div', { stil: { marginTop: '16px' } }, h('div', { class: 'alt' }, `Aldığı parçalar (${o.parca.length})`), h('div', { class: 'parcalar' }, o.parca.map(p => h('span', { class: 'en' }, p)), reklamsiz && h('span', { class: 'en iyi' }, 'Reklamsız mod')))),
      kart('k7', 'Ne yaptı', `Son ${HAM} gün, en yeni oturum üstte. ${G.length} oturum.`, G.length ? yer : h('p', { class: 'bos' }, `Son ${HAM} günde oynamadı. Adım adım kayıt ${HAM} gün sonra silinir, yalnız yandaki özet kalır.`)))];
}

// ---------------------------------------------------------------- 4 Dükkân ve gelir
function gelir() {
  const G = H.gelir(aralik), G30 = ORNEK ? H.gelir(30) : G, k = (ad, d, alt) => h('section', { class: 'kart sayi k3' }, h('div', { class: 'ad' }, ad), h('div', { class: 'deger', stil: { marginBottom: '4px' } }, d), h('p', { class: 'alt' }, alt));
  const SAT = '#6a4ce2', REK = '#00b894', oran = (a, b) => b ? YZ(a / b, a && a / b < .1 ? 1 : 0) : '–';
  const pt = { hepsi: false }, pyer = h('div'), pc = () => pyer.replaceChildren(cubuk(G.parca.slice(0, pt.hepsi ? 99 : 8).map(q => ({ ad: q.ad, alt: q.tur && `${q.tur}, ${q.fiyat} jeton`, d: q.adet, m: S(q.adet) })), G.parca[0]?.adet), G.parca.length > 8 && !pt.hepsi ? h('button', { class: 'tus dahasi', type: 'button', onclick: () => { pt.hepsi = true; pc(); } }, `Hepsini göster (${G.parca.length})`) : '', G.parca.length ? '' : h('p', { class: 'bos' }, 'Bu aralıkta parça alınmadı.')); pc();
  return [bas('Dükkân ve gelir', 'Ne satılıyor, reklamlar izleniyor mu.', suzgec(aralikSec())),
    h('div', { class: 'izgara' }, G.satis === null ? bagsiz('Satış geliri') : k('Satış geliri', TL(G.satis), 'Mağazanın payı düşülmeden' + (ORNEK ? ', örnek fiyatlarla.' : '.')), G.reklam === null ? bagsiz('Reklam geliri') : k('Reklam geliri', TL(G.reklam), 'Google’ın tahmini; ay sonunda kesinleşir.'), k('Satın alan kişi', S(G.alan), `Oynayan ${S(G.oynayan)} kişinin ${oran(G.alan, G.oynayan)} kadarı.`), k('İzlenen reklam', S(G.tamam), `Sonuna kadar. ${S(G.basladi - G.tamam)} reklam yarıda kapandı.`),
      gelirGrafik('k12', 'Son 30 günün geliri', ORNEK && `Toplam ${TL(G30.satis + G30.reklam)}. Üstteki gün seçiminden etkilenmez.`, G30.gunler),
      kart('k6', 'Gerçek parayla satılanlar', ORNEK ? 'Kaç adet satıldı ve ne kazandırdı.' : 'Oyunun haber verdiği satışlar. Para tutarı satış hizmeti bağlanınca gelecek.', ORNEK ? tablo([{ ad: 'Ürün' }, { ad: 'Fiyat', sag: 1, gizle: 1 }, { ad: 'Adet', sag: 1 }, { ad: 'Gelir', sag: 1 }], G.urun.map(q => [q.ad, S(q.fiyat, 2) + ' TL', S(q.adet), q.adet ? TL(q.tl) : '–'])) : tablo([{ ad: 'Ürün' }, { ad: 'Adet', sag: 1 }], G.urun.map(q => [q.ad, S(q.adet)]))),
      kart('k6', 'Jetonla en çok alınan parçalar', `Toplam ${S(G.esya)} parça alındı. Ayrıca ${S(G.yildiz)} kez 10 jetonla level açıldı.`, pyer),
      kart('k6', 'Reklam teklifi ne oluyor?', 'Geçemeyen oyuncuya “reklam izle, 2 hatan silinsin” denir.', cubuk([{ ad: ORNEK ? 'Teklif edildi' : 'Teklif gören kişi', d: G.teklif, m: S(G.teklif), c: REK }, { ad: ORNEK ? 'İzlemeyi seçti' : 'En az bir reklam açan kişi', alt: oran(G.izleyen, G.teklif), d: G.izleyen, m: S(G.izleyen), c: REK }], G.teklif), h('p', { class: 'alt', stil: { marginTop: '14px' } }, `Bir teklifte birkaç reklam gerekebilir: ${S(G.basladi)} reklam açıldı, ${S(G.tamam)} tanesi (${oran(G.tamam, G.basladi)}) sonuna kadar izlendi.`)),
      kart('k6', 'Dükkândan satın almaya', 'Kaç kişi bir sonraki adıma geçiyor.', cubuk([{ ad: 'Oynadı', d: G.oynayan, m: S(G.oynayan), c: SAT }, { ad: 'Dükkânı açtı', alt: oran(G.raf, G.oynayan), d: G.raf, m: S(G.raf), c: SAT }, { ad: 'Satış ekranını açtı', alt: oran(G.kasa, G.oynayan), d: G.kasa, m: S(G.kasa), c: SAT }, { ad: 'Satın aldı', alt: oran(G.alan, G.oynayan), d: G.alan, m: S(G.alan), c: SAT }], G.oynayan))),
    kaynak([['Satış geliri, ürün adedi', 'Yalnız RevenueCat', 1], ['Reklam geliri', 'Yalnız AdMob', 1], ['Teklif ve izlenen reklam sayısı', 'Oyunun gönderdiği olaylar', 1], ['Satış ekranını açan', 'Oyunun gönderdiği olaylar', 1], ['Dükkânı açan, jetonla alınan parça', 'İki yeni olay', 0]], 'Aynı para iki kez sayılmasın diye oyundan gelen “satın aldı” kaydı para taşımaz, yalnız ne alındığını söyler. Google Analytics’in kendi gelir sayısı panelde kullanılmaz.')];
}

// ---------------------------------------------------------------- 5 Sıralama ve şikâyetler
const sst = { tur: 'genel', say: 20 }, ornekSatir = new Map(V.siralama.map(q => [q.satir, q])), bul = n => ORNEK ? ornekSatir.get(n) : [...V.sikayetler, ...V.kapali, ...(H.sirala('genel') || []), ...(H.sirala('hafta') || [])].find(q => q.satir === n);
const acikSikayet = () => V.sikayetler.filter(q => !q.bitti);
const DURUM = { acik: ['açık', ''], onayli: ['uygun bulundu', 'iyi'], gizli: ['kapalı', 'kotu'], yasak: ['yasaklı', 'kotu'] };
const KARAR = { gizli: ['adını kapat?', 'Listede bu ad yerine PLAYER ve bir sayı görünür. Oyuncunun puanı ve sırası değişmez.', 'Adı kapat', 'ad kapatıldı'], onayli: ['adını aç?', 'Ad listede yeniden herkese görünür. Yeni şikâyetler onu kendiliğinden kapatmaz.', 'Adı aç', 'ad açıldı'], yasak: ['oyuncusunu sıralamadan yasakla?', 'Listede kimse onu görmez ve yeni ad alamaz. Oyunu oynamaya devam eder. Sonra geri açabilirsin.', 'Yasakla', 'yasaklandı'] };
function kararSor(q, yeni) {
  const [soru, ne, dugme] = KARAR[yeni], uyari = h('p', { class: 'alt', role: 'status' }, ORNEK ? 'Örnek panel: bu karar hiçbir yere gitmez.' : 'Karar hemen uygulanır ve “Yapılan işler” listesine yazılır.');
  const uygula = async e => { const b = e.currentTarget; b.disabled = true; uyari.textContent = 'Gönderiliyor…'; try { await window.BAGLAN.karar(q.satir, yeni); $('kutu').close(); ciz(true); } catch (x) { b.disabled = false; uyari.textContent = hataSozu(x) + ' Karar uygulanmamış olabilir; listeyi yenileyip bak.'; } };
  pencere(h('h2', {}, `“${q.ad}” ${soru}`), h('p', { class: 'alt' }, ne), uyari,
    h('div', { class: 'dugmeler' }, h('button', { class: 'tus', type: 'button', onclick: () => $('kutu').close() }, 'Vazgeç'), h('button', { class: 'tus ' + (yeni === 'onayli' ? 'koyu' : 'kirmizi'), type: 'button', onclick: !ORNEK ? uygula : () => { V.islemler.unshift({ t: SIMDI, satir: q.satir, once: q.durum, sonra: yeni }); q.durum = yeni; for (const x of V.sikayetler) if (x.satir === q.satir) x.bitti = true; $('kutu').close(); ciz(true); } }, dugme)));
}
const adBag = q => h('a', { href: '#sira/' + q.satir }, q.ad);
function sira(no) {
  if (no) return siraTek(no);
  const TL_ = H.sirala(sst.tur), L = TL_ || [], hf = sst.tur === 'hafta', B = acikSikayet(), kapali = ORNEK ? V.siralama.filter(q => (q.durum === 'gizli' || q.durum === 'yasak') && !B.some(x => x.satir === q.satir)) : V.kapali;
  const du = q => h('span', { class: 'en ' + DURUM[q.durum][1] }, DURUM[q.durum][0]);
  const sec = h('div', { class: 'secim', role: 'group', 'aria-label': 'Liste' }, [['genel', 'Tüm zamanlar'], ['hafta', 'Bu hafta']].map(([k, ad]) => h('button', { type: 'button', 'aria-pressed': String(sst.tur === k), onclick: () => { sst.tur = k; sst.say = 20; ciz(true); } }, ad)));
  const lk = !TL_ ? kart('k7', 'Ortak liste', null, h('p', { class: 'bos' }, 'Liste raporu sunucuya daha yüklenmedi. Şikâyetler ve ad kapatma çalışır.')) : kart('k7', 'Ortak liste', `${S(L.length)}${!ORNEK && L.length >= 500 ? '+' : ''} oyuncu${H.sis ? ' (' + SIS[H.sis] + ')' : ', iPhone ve Android birlikte'}. ${hf ? 'Pazartesiden beri toplanan PERFECT.' : 'Önce geçilen level, sonra az hata, sonra çok PERFECT.'}`, tablo(hf ? [{ ad: 'Sıra' }, { ad: 'Ad' }, { ad: 'PERFECT', sag: 1 }, { ad: '' , sag: 1 }] : [{ ad: 'Sıra' }, { ad: 'Ad' }, { ad: 'Level', sag: 1 }, { ad: 'Hata', sag: 1 }, { ad: 'PERFECT', sag: 1, gizle: 1 }, { ad: '', sag: 1 }], L.slice(0, sst.say).map((q, i) => { const ad = h('span', {}, h('span', { stil: { marginRight: '6px' } }, evI(q.ev)[0]), adBag(q), ' ', q.durum === 'gizli' && du(q), q.supheli && h('span', { class: 'en' }, 'şüpheli puan')), d = q.durum === 'gizli' ? h('button', { class: 'tus', type: 'button', onclick: () => kararSor(q, 'onayli') }, 'Aç') : h('button', { class: 'tus', type: 'button', onclick: () => kararSor(q, 'gizli') }, 'Kapat'); return hf ? [i + 1, ad, S(q.hafta), d] : [i + 1, ad, q.level, S(q.hata), S(q.perfect), d]; })), !L.length && h('p', { class: 'bos' }, hf ? 'Bu hafta daha puan yok.' : 'Listede daha kimse yok.'), L.length > sst.say && h('button', { class: 'tus dahasi', type: 'button', onclick: () => { sst.say += 40; ciz(true); } }, 'Daha fazla göster')); lk.querySelector('header').append(sec);
  return [bas('Sıralama ve şikâyetler', 'Oyuncuların kendi yazdığı adlar yalnız burada görünür; ada basınca sonuçları açılır. Oyuncular ekranındaki numaralarla eşleştirilmez.', suzgec()),
    h('div', { class: 'izgara' },
      kart('k12', B.length ? `Kararını bekleyen ${B.length} ad` : 'Bekleyen şikâyet yok', '3 ayrı kişi şikâyet ederse ad kendiliğinden kapanır; son söz senindir.', B.length ? tablo([{ ad: 'Ad' }, { ad: 'Şikâyet', sag: 1 }, { ad: 'Son şikâyet', gizle: 1 }, { ad: 'Şu an' }, { ad: '', sag: 1 }], B.map(x => { const q = ORNEK ? bul(x.satir) : x; return [h('b', {}, adBag(q)), S(x.say) + ' kişi', neZaman(x.son), du(q), h('span', { stil: { display: 'inline-flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' } }, h('button', { class: 'tus', type: 'button', onclick: () => kararSor(q, 'onayli') }, 'Ad uygun'), h('button', { class: 'tus kirmizi', type: 'button', onclick: () => kararSor(q, 'gizli') }, q.durum === 'gizli' ? 'Kapalı kalsın' : 'Adı kapat'), h('button', { class: 'tus', type: 'button', onclick: () => kararSor(q, 'yasak') }, 'Yasakla'))]; })) : h('p', { class: 'bos' }, 'Yeni şikâyet gelince burada görünür.')),
      lk,
      h('div', { class: 'k5', stil: { display: 'grid', gap: '14px', alignContent: 'start' } },
        kart('', 'Kapalı adlar', null, kapali.length ? tablo([{ ad: 'Ad' }, { ad: '', sag: 1 }], kapali.map(q => [h('span', {}, adBag(q), ' ', q.durum === 'yasak' && du(q)), h('button', { class: 'tus', type: 'button', onclick: () => kararSor(q, 'onayli') }, 'Geri aç')])) : h('p', { class: 'bos' }, 'Kapalı ad yok.')),
        kart('', 'Yapılan işler', 'Panelden verilen her karar burada kalır.', V.islemler.length ? tablo([{ ad: 'Zaman' }, { ad: 'Ne yapıldı' }], V.islemler.map(x => [neZaman(x.t), `${bul(x.satir)?.ad || 'Oyuncu ' + x.satir}: ${KARAR[x.sonra]?.[3] || x.sonra}`])) : h('p', { class: 'bos' }, 'Daha karar verilmedi.')))),
    kaynak([['Liste, adlar', 'Supabase (iPhone ve Android’in ortak sıralaması)', 1], ['Şikâyetler', 'Oyundaki REPORT NAME düğmesi', 1], ['Karar kaydı', 'Panelin kendi defteri', 1]])];
}

// tek ad: yalnız sıralamanın bildikleri. Süre, reklam, alışveriş burada yok; onlar adsız numarayla tutulur ve bu sayfaya bağlanmaz
const kst = { tur: 'hepsi', sira: { k: 'yer', yon: 1 } }, BOLUM_SIRA = new Map([...V.HARITA[70], ...V.HARITA[65]].filter(q => q?.id).map((q, i) => [q.id, i < 70 && !V.HARITA[65].some(x => x?.id === q.id) ? 500 + i : i]));   // 1.0'daki sıra, sonra güncellemeyle gelen şarkılar
function siraTek(satir) {
  const o = H.siraKisi(satir), geri = h('p', { stil: { marginBottom: '10px' } }, h('a', { href: '#sira' }, '‹ Sıralama'));
  if (!o || o.yok) return [geri, bas('Ayrıntı daha açılamıyor', 'Bu sayfanın raporu sunucuya daha yüklenmedi. Listedeki ad, level, hata ve PERFECT doğru.')];
  if (o.bos) return [geri, bas('Ad bulunamadı', 'Oyuncu sıralamadaki kaydını silmiş olabilir.')];
  const gun = t => { const g = gunFark(t); return !t ? 'yok' : g <= 0 ? 'bugün' : g === 1 ? 'dün' : g < 7 ? g + ' gün önce' : gunU(t); }, HIZ = n => S(n / 10) + ' km/sa', B = (ad, d) => h('div', {}, h('dt', {}, ad), h('dd', {}, d));
  const L = o.bolumler.map(q => ({ ...q, ...bolum(q.id), yer: BOLUM_SIRA.get(q.id) ?? 1e3 + Object.keys(V.ULKE).indexOf(q.id.replace(/^y_/, '')) + (q.id.startsWith('y_') ? 100 : 0) })), hizli = L.some(q => q.hiz), var_ = t => L.some(q => q.tur === t);
  const yer = h('div'), liste = () => { const { k, yon } = kst.sira, D = q => k === 'gecti' ? +q.gecti : q[k] ?? -1;
    yer.replaceChildren(tablo([{ ad: 'Bölüm', k: 'yer' }, { ad: 'Sonuç', k: 'gecti' }, { ad: 'En az hata', sag: 1, k: 'hata' }, { ad: 'En çok PERFECT', sag: 1, k: 'perfect' }, ...(hizli ? [{ ad: 'En yüksek hız', sag: 1, k: 'hiz', gizle: 1 }] : [])],
      L.filter(q => kst.tur === 'hepsi' || q.tur === kst.tur).sort((a, b) => (D(a) - D(b)) * yon || a.yer - b.yer).map(q => [q.ad, h('span', { class: 'en ' + (q.gecti ? 'iyi' : 'kotu') }, q.gecti ? 'geçti' : 'geçemedi'), S(q.hata), S(q.perfect), ...(hizli ? [q.hiz ? HIZ(q.hiz) : '–'] : [])]), { sira: kst.sira, sirala: k => { kst.sira = { k, yon: kst.sira.k === k ? -kst.sira.yon : k === 'yer' || k === 'hata' ? 1 : -1 }; liste(); } })); };
  if (kst.tur !== 'hepsi' && !var_(kst.tur)) kst.tur = 'hepsi'; liste();
  const sec = h('div', { class: 'secim', role: 'group', 'aria-label': 'Bölüm türü' }), secCiz = () => sec.replaceChildren(...[['hepsi', 'Hepsi'], ['ezgi', 'Şarkılar'], ['yaris', 'Yarışlar'], ['ulke', 'Ülkeler']].filter(([k]) => k === 'hepsi' || var_(k)).map(([k, ad]) => h('button', { type: 'button', 'aria-pressed': String(kst.tur === k), onclick: () => { kst.tur = k; secCiz(); liste(); } }, ad))); secCiz();
  const tk = kart('k7', 'Bölüm bölüm en iyi sonucu', `${S(L.length)} bölümde sonucu var, ${S(L.filter(q => q.gecti).length)} tanesini kendi geçti.`, L.length ? yer : h('p', { class: 'bos' }, 'Daha sonuç yollamadı.')); if (L.length) tk.querySelector('header').append(sec);
  const kapali = o.durum === 'gizli' || o.durum === 'yasak';
  return [geri, bas(o.ad, 'Oyuncunun kendi yazdığı ad ve sıralamaya yolladığı sonuçlar.'),
    h('div', { class: 'izgara' }, kart('k5', 'Durumu', null, h('dl', { class: 'kunye' }, B('Ülkesi', ev(o.ev)), B('Telefonu', SIS[o.sistem]), B('Geçtiği level', S(o.level)), B('Toplam hata', S(o.hata)), B('Toplam PERFECT', S(o.perfect)), B('Bu haftaki PERFECT', S(o.hafta)), o.hiz && B('En yüksek hız', HIZ(o.hiz)), B('Listeye katıldı', gun(o.katildi)), B('Son sonuç yolladığı gün', gun(o.son)), B('Adın durumu', DURUM[o.durum][0])),
      o.supheli && h('p', { class: 'alt', stil: { marginTop: '12px' } }, 'Şüpheli puan: bu satırı listede yalnız kendisi görüyor.'),
      h('div', { class: 'dugmeler', stil: { justifyContent: 'flex-start' } }, kapali ? h('button', { class: 'tus', type: 'button', onclick: () => kararSor(o, 'onayli') }, 'Adı aç') : h('button', { class: 'tus kirmizi', type: 'button', onclick: () => kararSor(o, 'gizli') }, 'Adı kapat'), o.durum !== 'yasak' && h('button', { class: 'tus', type: 'button', onclick: () => kararSor(o, 'yasak') }, 'Yasakla'))), tk),
    kaynak([['Ad, ülke', 'Oyuncunun listeye katılırken yazdığı ad ve oyunda seçtiği ülke'], ['Level, hata, PERFECT, hız', 'Sıralamaya yolladığı sonuçların en iyisi'], ['Katıldığı gün, son gün', 'Yalnız gün; saat gösterilmez']], 'Oynama süresi, izlenen reklam ve satın alma burada yoktur. Onlar Oyuncular ekranında, adsız bir numarayla durur; oyuncuya izin sorarken adının içinde olmadığı söylendi.')];
}

// ---------------------------------------------------------------- 6 Hatalar
function hata() {
  const X = H.hatalar(aralik), k = (ad, d, alt) => h('section', { class: 'kart sayi k4' }, h('div', { class: 'ad' }, ad), h('div', { class: 'deger', stil: { marginBottom: '4px' } }, d), h('p', { class: 'alt' }, alt)), [e, y] = X.surum || [], hataAd = q => ORNEK ? V.HATA[q.tip].ad : q.kapandi ? 'Uygulama kapandı' : 'Oyunda küçük hata', kapandi = q => ORNEK ? V.HATA[q.tip].kapandi : q.kapandi;
  const ESKI = '#f47230', YENI = '#257de0', hs = { n: 12 }, yer = h('div'), sonlar = () => yer.replaceChildren(X.sonlar.length ? tablo([{ ad: 'Zaman' }, { ad: 'Ne oldu' }, { ad: 'Telefon' }, { ad: 'Sürüm', gizle: 1 }, { ad: 'Level', sag: 1, gizle: 1 }, { ad: 'Oyuncu', sag: 1 }], X.sonlar.slice(0, hs.n).map(q => [neZaman(q.t), h('span', {}, hataAd(q), h('small', {}, (kapandi(q) ? 'çökme' : 'oyun sürdü') + (q.kod ? ', ' + q.kod : ''))), telAd(q.tel), q.surum || '?', q.no ?? '–', h('a', { href: '#oyuncu/' + q.p }, noYaz(q.p))])) : h('p', { class: 'bos' }, 'Bu aralıkta hata yok.'), X.sonlar.length > hs.n ? h('button', { class: 'tus dahasi', type: 'button', onclick: () => { hs.n += 30; sonlar(); } }, 'Daha fazla göster') : ''); sonlar();
  return [bas('Hatalar', 'Çökme: uygulama kendiliğinden kapandı. Öbür hatalarda oyun sürdü. Yalnız oyun bilgisini göndermeye “Yes” diyenlerden gelir.', suzgec(aralikSec())),
    h('div', { class: 'izgara' }, k('Çökme', S(X.toplam), `Ayrıca oyunun sürdüğü ${S(X.surdu)} küçük hata.`), k('Çökme yaşamayan oyuncu', X.oynayan ? YZ(1 - X.kisi / X.oynayan, 1) : '–', `Oynayan ${S(X.oynayan)} kişiden ${S(X.kisi)} kişi çökme yaşadı.`), ORNEK ? k('1.000 açılışta çökme', y.acilis ? S(y.bin, 1) : '–', `Sürüm ${y.surum}. Önceki sürüm ${e.surum}: ${e.acilis ? S(e.bin, 1) : 'bu aralıkta yok'}.`) : k('1.000 açılışta çökme', X.acilis ? S(X.toplam / X.acilis * 1000, 1) : '–', `Oyun ${S(X.acilis)} kez açıldı.`),
      !ORNEK ? grafikKart('k12', 'Gün gün çökme', `Son ${aralik} gün.` + (X.sinir ? ' Yalnız en yeni 200 hata sayıldı.' : ''), [{ ad: 'Çökme' }], () => sutun(X.gunler.map(q => ({ x: gunK(q.a), u: gunU(q.a), d: [q.d] })), [{ ad: 'çökme', renk: YENI }], { yuk: 140, ad: 'Gün gün çökme sayısı' }), () => tablo([{ ad: 'Gün' }, { ad: 'Çökme', sag: 1 }], X.gunler.slice().reverse().map(q => [gunU(q.a), S(q.d)]))) : grafikKart('k12', 'Gün gün çökme', `Son ${aralik} gün, sürüme göre.`, [{ ad: 'Sürüm 1.0', renk: ESKI }, { ad: 'Sürüm 1.1', renk: YENI }], () => sutun(X.gunler.map(q => ({ x: gunK(q.a), u: gunU(q.a), d: [q.eski, q.yeni] })), [{ ad: 'sürüm 1.0', renk: ESKI }, { ad: 'sürüm 1.1', renk: YENI }], { yuk: 140, enAz: 4, ad: 'Gün gün çökme sayısı' }), () => tablo([{ ad: 'Gün' }, { ad: '1.0', sag: 1 }, { ad: '1.1', sag: 1 }], X.gunler.slice().reverse().map(q => [gunU(q.a), S(q.eski), S(q.yeni)]))),
      kart('k12', 'En sık olanlar', null, !X.T.length ? h('p', { class: 'bos' }, 'Bu aralıkta hata yok.') : tablo([{ ad: 'Hata' }, { ad: 'Kaç kez', sag: 1 }, { ad: 'Kişi', sag: 1 }, { ad: 'En çok hangi telefonda', gizle: 1 }, { ad: 'Son', sag: 1 }], X.T.map(q => [h('span', {}, h('b', {}, q.ad), ' ', h('span', { class: 'en ' + (q.kapandi ? 'kotu' : '') }, q.kapandi ? 'çökme' : 'oyun sürdü'), h('small', {}, q.kod)), S(q.say), S(q.kisi), q.tel.slice(0, 2).map(t => `${telAd(t[0])} (${t[1]})`).join(', '), neZaman(q.son)]))),
      kart('k12', 'Son hatalar', 'Numaraya basınca o oyuncunun hatadan önce ne yaptığını görürsün.', yer)),
    kaynak([['Çökme sayısı, telefon, sürüm', 'Uygulama yeniden açılınca gönderilen kayıt', 0], ['Çökmenin teknik ayrıntısı', 'Firebase Crashlytics (kendi sayfasında açılır)', 1], ['Oyunun sürdüğü hatalar', 'Oyunun yakaladığı hata, kısa metin', 0]], 'Bir çökme ancak oyuncu oyunu yeniden açınca haber verilebilir; hiç dönmeyen oyuncunun son çökmesi burada görünmez, Crashlytics de aynı durumdadır.')];
}

// ---------------------------------------------------------------- hangi kaynak bağlı
// Gerçek panelde panel('baglanti') raporundan: son verinin saati ya da null
const BAG = [['Oyunu açan telefon', 'RevenueCat', 'acilis'], ['Oyuncu hareketleri, iPhone', 'Supabase', 'olay_ios'], ['Oyuncu hareketleri, Android', 'Supabase', 'olay_android'], ['Ortak sıralama', 'Supabase', 'sira'], ['Satış geliri', 'RevenueCat', null], ['Reklam geliri', 'AdMob', null], ['Mağazadaki indirme', 'Google Play, App Store', 'elle']];
function baglantilar() {
  if (ORNEK) return null; const D = window.BAGLAN.baglanti(), elleYazi = () => { const q = H.indirme()?.gecmis[0]; return h('span', {}, h('span', { class: 'en' }, 'elle yazılıyor'), h('small', {}, q ? `son: ${MAGAZA[q.sistem].yer}, ${gunA(gunT(q.gun))} dahil` : 'daha yazılmadı')); };
  return kart('k12', 'Bağlantılar', 'Hangi bilgi nereden geliyor ve en son ne zaman geldi.', tablo([{ ad: 'Bilgi' }, { ad: 'Nereden', gizle: 1 }, { ad: 'Durum' }], BAG.map(([ad, nereden, k]) => [ad, nereden, k === 'elle' ? elleYazi() : k === 'acilis' ? (A => A?.okundu ? h('span', {}, h('span', { class: 'en iyi' }, 'bağlı'), h('small', {}, 'son veri ' + neZaman(A.okundu))) : h('span', { class: 'en kotu' }, 'bağlı değil'))(H.acilis()) : !k ? h('span', { class: 'en kotu' }, 'bağlı değil') : D[k] ? h('span', {}, h('span', { class: 'en iyi' }, 'bağlı'), h('small', {}, 'son veri ' + neZaman(Date.parse(D[k])))) : h('span', {}, h('span', { class: 'en' }, 'bağlı, veri yok'))])));
}

// ---------------------------------------------------------------- giriş (yalnız gerçek panel)
const HATALAR = { ag: 'Sunucuya ulaşılamadı. İnternetini kontrol et.', invalid_credentials: 'E-posta ya da şifre yanlış.', email_not_confirmed: 'Bu hesabın e-postası daha onaylanmamış.', mfa_verification_failed: 'Kod yanlış ya da süresi geçti. Uygulamadaki yeni kodu yaz.', mfa_challenge_expired: 'Kodun süresi geçti. Yeni kodu yaz.', over_request_rate_limit: 'Çok deneme yapıldı. Birkaç dakika bekle.', oturum: 'Girişin süresi doldu. Yeniden gir.', yetki: 'Bu hesabın paneli görme yetkisi yok.', yok: 'Bu ad artık listede yok.', yaz_gun: 'Bu gün kabul edilmedi; bugün ya da daha önceki bir günü seç.', yaz_sayi: 'Bu sayı kabul edilmedi.' };
const hataSozu = x => HATALAR[x?.kod] || `Beklenmeyen bir hata oldu (${x?.kod || 'bilinmiyor'}).`;
const kutuGiris = (baslik, ...ic) => [h('section', { class: 'giris' }, h('h1', {}, baslik), ic)];
// gonder: düğmeye basınca çalışır; hata olursa altında yazar
function form(alanlar, dugme, gonder) {
  const not = h('p', { class: 'uyari', role: 'alert' }), b = h('button', { class: 'tus koyu', type: 'submit' }, dugme);
  return h('form', { onsubmit: async e => { e.preventDefault(); if (b.disabled) return; b.disabled = true; not.textContent = ''; try { await gonder(new FormData(e.target)); ciz(); } catch (x) { b.disabled = false; not.textContent = hataSozu(x); if (x.kod === 'oturum') setTimeout(() => ciz(), 1500); } } }, alanlar.map(([ad, o]) => h('label', {}, ad, h('input', { required: true, ...o }))), not, b);
}
const KODALAN = ['6 haneli kod', { name: 'kod', inputmode: 'numeric', autocomplete: 'one-time-code', pattern: '[0-9 ]{6,7}', maxlength: 7, title: '6 rakam' }], rakam = d => String(d.get('kod')).replace(/\D/g, '');
const cikYap = async () => { await window.BAGLAN.cik(); ciz(); };
const cikis = () => h('button', { class: 'tus', type: 'button', stil: { marginTop: '8px' }, onclick: cikYap }, 'Çıkış');
async function giris(D) {
  const G = window.BAGLAN;
  if (D === 'giris') return kutuGiris('Toe Kart paneli', h('p', {}, 'Yalnız panel hesabıyla girilir.'), form([['E-posta', { name: 'eposta', type: 'email', autocomplete: 'username' }], ['Şifre', { name: 'sifre', type: 'password', autocomplete: 'current-password' }]], 'Devam', d => G.gir(String(d.get('eposta')).trim(), String(d.get('sifre')))));
  if (D === 'kod') return kutuGiris('Telefonundaki kod', h('p', {}, 'Kod uygulamasında “Toe Kart paneli” yazan 6 rakamı yaz.'), form([KODALAN], 'Gir', d => G.kod(rakam(d))), cikis());
  if (D === 'yetkisiz') return kutuGiris('Yetki bekleniyor', h('p', {}, 'Hesabın ve telefon kodun hazır. Bu hesaba paneli görme yetkisi daha verilmedi.'), h('p', {}, 'Hesap numarası: ', h('code', {}, G.hesapNo())), h('button', { class: 'tus koyu', type: 'button', onclick: () => { G.yenidenBak(); ciz(); } }, 'Yeniden dene'), cikis());
  let K; try { K = await G.kur(); } catch (x) { if (x.kod === 'oturum') await G.cik(); return kutuGiris('Olmadı', h('p', {}, hataSozu(x)), h('button', { class: 'tus koyu', type: 'button', onclick: () => ciz() }, 'Yeniden dene'), cikis()); }
  return kutuGiris('Telefonunu bağla', h('p', {}, 'Bir kez yapılır. iPhone’un kamerasıyla bu kareyi okut, Şifreler uygulamasında doğrulama kodu olarak ekle. Sonra çıkan 6 rakamı yaz.'), h('img', { class: 'kare-kod', src: K.resim, alt: 'Kod uygulaması için kare kod', width: 200, height: 200 }),
    h('details', {}, h('summary', {}, 'Kareyi okutamıyorum'), K.bag && h('p', {}, h('a', { href: K.bag }, 'Bu telefondaysan buraya bas')), h('p', {}, 'Ya da uygulamaya bu anahtarı elle yaz: ', h('code', {}, K.gizli))), form([KODALAN], 'Bağla ve gir', d => G.kod(rakam(d))), cikis());
}

// ---------------------------------------------------------------- menü, yol
const EKRAN = { bugun: ['Bugün', 'Bugün', bugun], level: ['Levellar', 'Level', level], oyuncu: ['Oyuncular', 'Oyuncu', oyuncu], gelir: ['Dükkân ve gelir', 'Gelir', gelir], sira: ['Sıralama', 'Sıra', sira], hata: ['Hatalar', 'Hata', hata] };
function pencere(...ic) { const d = $('kutu'); d.replaceChildren(...ic.filter(Boolean)); if (!d.open) d.showModal(); cizimler(); }
$('kutu').addEventListener('click', e => { if (e.target === $('kutu')) $('kutu').close(); }); $('kutu').addEventListener('close', () => ipucu.kapat());
const serit = (b, t) => { const e = document.querySelector('.serit'); e.replaceChildren(h('b', {}, b), h('span', {}, t)); e.classList.toggle('bos-serit', !ORNEK); };
function menu(su) {
  const n = acikSikayet().length;
  $('menu').hidden = false; $('menu').replaceChildren(h('div', { class: 'marka' }, 'Toe Kart', h('small', {}, 'yönetim paneli')), ...Object.entries(EKRAN).map(([a, q]) => h('a', { href: '#' + a, 'aria-current': a === su ? 'page' : null }, simge(a), h('span', { class: 'uzun' }, q[0]), h('span', { class: 'kisa' }, q[1]), a === 'sira' && n > 0 && h('span', { class: 'rozet', 'aria-label': n + ' bekleyen' }, n))),
    ORNEK ? h('a', { class: 'cik', href: 'index.html' }, simge('cik'), 'Gerçek panel') : h('button', { class: 'cik', type: 'button', onclick: cikYap }, simge('cik'), 'Çıkış'));
}
let sirada = 0;
async function ciz(yerinde) {
  const bu = ++sirada, [k, ek] = location.hash.slice(1).split('/'), y = scrollY, su = EKRAN[k] ? k : 'bugun', e = EKRAN[su], no = (su === 'oyuncu' || su === 'sira') && /^\d{1,9}$/.test(ek || '') ? +ek : null, ad = t => { document.title = t + ' · Toe Kart paneli' + (ORNEK ? ' (örnek veri)' : ''); };
  ipucu.kapat(); if ($('kutu').open) $('kutu').close();
  const koy = L => { $('ekran').replaceChildren(...L.filter(Boolean)); cizimler(); };
  const disari = async D => { document.body.classList.add('disarida'); $('menu').hidden = true; $('menu').replaceChildren(); serit('GERÇEK VERİ', 'Giriş yapılmadan hiçbir sayı gösterilmez.'); ad('Giriş'); if (D === 'kur') koy(kutuGiris('Telefonunu bağla', h('p', {}, 'Hazırlanıyor…'))); const L = await giris(D); if (bu === sirada) koy(L); };
  if (!ORNEK) {
    const G = window.BAGLAN; if (G.durum() !== 'tamam') return disari(G.durum());
    if (!G.hazirMi(su, H.sis, aralik, no)) {
      document.body.classList.remove('disarida'); if (!yerinde) koy([bas(e[0], null), h('p', { class: 'bos', role: 'status' }, 'Yükleniyor…')]); serit('GERÇEK VERİ', 'Yükleniyor…');
      try { await G.hazirla(su, H.sis, aralik, no); } catch (x) {
        if (bu !== sirada) return; if (G.durum() !== 'tamam') return disari(G.durum());
        serit('GERÇEK VERİ', 'Alınamadı.'); menu(su); return koy([bas(e[0], null), h('section', { class: 'kart' }, h('p', { class: 'bos', role: 'alert' }, hataSozu(x)), h('button', { class: 'tus koyu', type: 'button', onclick: () => ciz() }, 'Yeniden dene'))]);
      }
      if (bu !== sirada) return;
    }
    SIMDI = V.SIMDI;
  }
  document.body.classList.remove('disarida'); bekleyen = []; koy([...e[2](no), !ORNEK && h('button', { class: 'tus telefonda', type: 'button', onclick: cikYap }, 'Çıkış')]); menu(su); ad(e[0]);
  if (ORNEK) serit('ÖRNEK VERİ', 'Bu sayılar uydurma, gerçek oyuncu yok.'); else serit('GERÇEK VERİ', `${neZaman(SIMDI)} itibarıyla.`);
  if (yerinde) scrollTo(0, y); else scrollTo(0, 0);
}
addEventListener('hashchange', () => ciz()); let bz; addEventListener('resize', () => { clearTimeout(bz); bz = setTimeout(cizimler, 120); });
ciz();
})();
