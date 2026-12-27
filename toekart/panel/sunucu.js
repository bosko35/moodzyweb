'use strict';
/* sunucu.js: gerçek panelin veri kaynağı. ornek-veri.js + hesap.js'in yerini tutar: aynı adlarla (VERI, HESAPLA) ama sayılar Supabase'teki panel() raporlarından.
   Giriş: e-posta + şifre, sonra telefondaki 6 haneli kod (aal2). Yetkiye sunucu karar verir (olay.yonetici_mi); buradaki denetimler yalnız hangi ekranın çizileceğini seçer.
   Giriş belgesi yalnız bu sekmenin belleğinde durur (sessionStorage), sekme kapanınca gider. Hiçbir belge ya da şifre konsola yazılmaz. */
(function (kok) {
if (kok.top !== kok.self) { document.documentElement.textContent = 'Panel başka bir sayfanın içinde açılmaz.'; throw new Error('cerceve'); }
const A = kok.AYAR, { GUN, TR, gunBasi, LEVEL, ULKE, URUN, TELAD } = kok.SABIT, YER = 'toekart-panel';

// ---------------------------------------------------------------- ağ
class Hata extends Error { constructor(kod, durum) { super(kod); this.kod = kod; this.durum = durum; } }
async function cagir(yol, govde, belge, yontem = 'POST') {
  let c, m;
  try {
    c = await fetch(A.adres + yol, { method: yontem, credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(20000),
      headers: { apikey: A.anahtar, 'content-type': 'application/json', ...(belge ? { authorization: 'Bearer ' + belge } : {}) }, body: govde === undefined ? undefined : JSON.stringify(govde) });
    m = await c.text();
  } catch { throw new Hata('ag', 0); }
  let j = null; try { j = m ? JSON.parse(m) : null; } catch { /* boş ya da JSON olmayan cevap */ }
  if (!c.ok) throw new Hata(String(j?.error_code || j?.code || j?.error || 'http'), c.status);
  return j;
}

// ---------------------------------------------------------------- oturum. o: {a: giriş belgesi, r: yenileme belgesi, son: biteceği an, f: telefondaki kodun numarası}
let o = null, yetkisiz = false, kurulum = null; try { o = JSON.parse(sessionStorage.getItem(YER)); } catch { /* bozuk kayıt: yeniden giriş */ }
const sakla = q => { o = q; try { q ? sessionStorage.setItem(YER, JSON.stringify(q)) : sessionStorage.removeItem(YER); } catch { /* kayıt kapalıysa bellekte kalır */ } };
const ic = b => { try { return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))); } catch { return {}; } };
const belgele = (j, f) => { if (!j?.access_token) throw new Hata('cevap', 0); sakla({ a: j.access_token, r: j.refresh_token, son: Date.now() + (j.expires_in || 3600) * 1000, f }); };
let yenileyen = null;
const yenile = () => yenileyen ??= (async () => { try { belgele(await cagir('/auth/v1/token?grant_type=refresh_token', { refresh_token: o.r }), o.f); } catch (h) { if (h.durum >= 400 && h.durum < 500 && h.durum !== 429) { sakla(null); onbellek.clear(); throw new Hata('oturum', 401); } throw h; } finally { yenileyen = null; } })();
async function belge() { if (!o) throw new Hata('oturum', 401); if (o.son - Date.now() < 60e3) await yenile(); return o.a; }

async function gir(eposta, sifre) {
  yetkisiz = false; kurulum = null; onbellek.clear();
  const j = await cagir('/auth/v1/token?grant_type=password', { email: eposta, password: sifre }); belgele(j);
  const u = j.user || await cagir('/auth/v1/user', undefined, o.a, 'GET'), f = (u.factors || []).find(q => q.factor_type === 'totp' && q.status === 'verified');
  if (f) sakla({ ...o, f: f.id });
}
// ilk giriş: telefondaki kod uygulamasını bağlama. Yarım kalmış eski deneme varsa silinir.
async function kur() {
  if (kurulum) return kurulum; const b = await belge(), u = await cagir('/auth/v1/user', undefined, b, 'GET');
  if ((u.factors || []).some(q => q.status === 'verified')) throw new Hata('oturum', 401);
  for (const q of u.factors || []) await cagir('/auth/v1/factors/' + encodeURIComponent(q.id), undefined, b, 'DELETE');
  const j = await cagir('/auth/v1/factors', { factor_type: 'totp', friendly_name: 'Toe Kart paneli', issuer: 'Toe Kart paneli' }, b), q = String(j.totp.qr_code || '');
  return kurulum = { id: j.id, gizli: j.totp.secret, bag: /^otpauth:/.test(j.totp.uri) ? j.totp.uri : null, resim: q.startsWith('data:image/') ? q : 'data:image/svg+xml;utf-8,' + encodeURIComponent(q) };
}
async function kod(sayi) {
  const f = kurulum ? kurulum.id : o?.f, b = await belge(); if (!f) throw new Hata('oturum', 401); const y = '/auth/v1/factors/' + encodeURIComponent(f);
  const s = await cagir(y + '/challenge', {}, b); belgele(await cagir(y + '/verify', { challenge_id: s.id, code: sayi }, b), f); kurulum = null; onbellek.clear();
}
async function cik() { const b = o?.a; sakla(null); yetkisiz = false; kurulum = null; onbellek.clear(); if (b) try { await cagir('/auth/v1/logout?scope=local', undefined, b); } catch { /* belge zaten bitmiş olabilir */ } }
const durum = () => !o ? 'giris' : ic(o.a).aal !== 'aal2' ? (o.f ? 'kod' : 'kur') : yetkisiz ? 'yetkisiz' : 'tamam';

// ---------------------------------------------------------------- raporlar
const onbellek = new Map(), anahtar = q => q.join('|');
async function rpc(ad, govde, ikinci) {
  try { return await cagir('/rest/v1/rpc/' + ad, govde, await belge()); }
  catch (h) {
    if (h.durum === 401 && h.kod !== 'oturum' && !ikinci) { await yenile(); return rpc(ad, govde, true); }
    if (h.kod === '42501') { yetkisiz = true; throw new Hata('yetki', 403); }
    throw h;
  }
}
const istek = (rapor, gun = null, sis = '', no = null) => [rapor, gun, sis, no];
async function getir([rapor, gun, sis, no]) {
  if (rapor === 'sikayet') return rpc('panel_sikayet', {});
  if (rapor === 'sira') { try { return await rpc('panel_sira', { p_tablo: gun, p_sistem: sis || null }); } catch (h) { if (h.durum === 404) return null; throw h; } }   // sunucuda daha yoksa ekran bunu yazar
  if (rapor === 'toplam') { try { return await rpc('panel_toplam', { p_sistem: sis || null, p_no: no }); } catch (h) { if (h.durum === 404) return null; throw h; } }
  return rpc('panel', { p_rapor: rapor, ...(gun ? { p_gun: gun } : {}), ...(sis ? { p_sistem: sis } : {}), ...(no ? { p_no: no } : {}) });
}
const GEREK = {
  bugun: (s, g) => [istek('bugun', null, s), istek('gunluk', 30, s), istek('level', 7, s), istek('level', 14, s), istek('hata', 7, s), istek('olay', 7, s), istek('son', null, s), istek('baglanti')],
  level: (s, g) => [istek('level', g, s), istek('level_hata', g, s), istek('ulke', g, s)],
  oyuncu: (s, g, no) => no ? [istek('oyuncular', 30, '', no), istek('oyuncu', null, '', no), istek('toplam', null, '', no)] : [istek('oyuncular', 30, s), istek('toplam', null, s)],
  gelir: (s, g) => [istek('olay', g, s), istek('baglanti')],
  sira: s => [istek('sira', 'genel', s), istek('sira', 'hafta', s)],
  hata: (s, g) => [istek('hata', g, s), istek('olay', g, s)],
};
const gerekli = (e, s, g, no) => [istek('sikayet'), ...GEREK[e](s, g, no)];   // şikâyet sayısı menüdeki kırmızı sayı için hep gerekir
const hazirMi = (...q) => gerekli(...q).every(r => onbellek.has(anahtar(r)));
async function hazirla(...q) {
  const L = gerekli(...q).filter(r => !onbellek.has(anahtar(r))); if (!L.length) return; if (!onbellek.size) V.SIMDI = Date.now();
  await Promise.all(L.map(async r => { const c = await getir(r); onbellek.set(anahtar(r), c); }));
  const S = onbellek.get(anahtar(istek('sikayet'))); if (S) sikayetKoy(S);
}
const al = (...q) => onbellek.get(anahtar(istek(...q)));
const bosalt = () => onbellek.clear();

// ---------------------------------------------------------------- panel.js'in beklediği biçim
const zaman = t => { const n = Date.parse(t); return Number.isFinite(n) ? n : 0; }, gunden = g => zaman(g + 'T00:00:00+03:00'), say = n => Number(n) || 0;
const V = kok.VERI = { ornek: false, SIMDI: Date.now(), GUN, TR, gunBasi, LEVEL, ULKE, URUN, TELAD, siralama: [], sikayetler: [], islemler: [], kapali: [] };
function sikayetKoy(S) {
  V.sikayetler = S.bekleyen.map(q => ({ satir: q.satir, ad: q.ad, durum: q.ad_durum, say: say(q.sikayet), son: zaman(q.son) }));
  V.kapali = S.kapali.map(q => ({ satir: q.satir, ad: q.ad, durum: q.ad_durum })); V.islemler = S.islem.map(q => ({ t: zaman(q.zaman), satir: q.satir, once: q.once, sonra: q.sonra }));
}
function olay(x, no) {
  const lv = x.no ? { no: x.no, id: x.level, tur: x.no % 5 ? 'ezgi' : 'ulke' } : x.level ? { id: x.level, tur: ULKE[x.level] ? 'ulke' : 'ezgi' } : {};
  const ek = { level_end: { success: x.s1, hata: say(x.s2), yildiz: say(x.s3) }, level_birak: { yuzde: say(x.s1), nasil: x.metin }, oyun_hazir: { ms: say(x.s1) }, oturum_bitti: { sn: say(x.s1) }, dukkan_acildi: { nereden: x.metin }, satis_tamam: { urun: x.metin }, esya_alindi: { parca: x.metin, fiyat: x.s1 }, hediye_acildi: { tur: x.metin }, odul_teklifi: { gerek: say(x.s1), yer: x.metin }, odul_izlendi: { tamam: x.s1, acti: x.s2 === 1, yer: x.metin }, siralama_acildi: { sekme: x.metin }, hata: { kod: x.metin }, top_cikti: { parca: x.metin }, deneme_teklifi: { parca: x.metin, kabul: x.s1 } }[x.ad] || {};
  return { t: zaman(x.t), p: no ?? x.kisi, e: x.ad, jeton: x.jeton, tel: x.tel, surum: x.surum, ...lv, ...ek };
}
const kisiYap = q => ({ no: q.no, sistem: q.sistem, ev: q.ev, ilk: gunden(q.ilk), son: zaman(q.son), level: say(q.level), gecilen: say(q.gecilen), bitti: q.bitti === true, jeton: q.jeton, parca: q.parca || [], urun: q.urun || [], surum: q.surum, tel: q.tel });

const KAYIP = 3, ESIK = 100;
function kur_(sis) {
  const bic = q => ({ oynayan: say(q.aktif), yeni: say(q.yeni), geri: say(q.donen), sure: say(q.aktif) ? say(q.sure_sn) / q.aktif : 0, cokme: say(q.cokme), satis: null, reklam: null });
  const bugun = () => {
    const B = al('bugun', null, sis), G = new Map(al('gunluk', 30, sis).map(q => [gunden(q.gun), q])), g = gunBasi(V.SIMDI), simdi = bic(B.simdi);
    return { simdi, dun: bic(B.dun), hafta: bic(B.hafta), gunler: Array.from({ length: 14 }, (_, i) => { const a = g - (13 - i) * GUN, q = G.get(a); return i === 13 ? { a, ...simdi } : { a, oynayan: say(q?.aktif), yeni: say(q?.yeni), geri: say(q?.donen) }; }) };
  };
  const ertesiGun = () => { const d = gunBasi(V.SIMDI) - GUN, q = al('gunluk', 30, sis).find(x => gunden(x.gun) === d); return { yeni: say(q?.yeni), donen: say(q?.g1) }; };
  // "geçen" burada yalnız kendi geçendir: sunucu yardımla açanları ayrı sayar, ikisini toplamak aynı kişiyi iki kez sayabilir
  const satir = (q, ek, dagilim) => { const b = say(q?.kisi), biten = say(q?.biten), tur = say(q?.basladi), birak = say(q?.birakti) + say(q?.bastan), yarim = Math.max(0, tur - biten - birak), kendi = say(q?.kisi_gecti);
    return { ...ek, bas: b, gec: kendi, kendi, yardim: say(q?.yardim), oran: b ? Math.min(1, kendi / b) : 0, hata: biten ? say(q.hata) / biten : 0, oynanan: tur, biten, birak, bastan: say(q?.bastan), yarim, birakOran: tur ? Math.min(1, (birak + yarim) / tur) : 0, kaldi: say(q?.giden), gecip: say(q?.gecip_giden), kaldiOran: b ? Math.min(1, say(q?.giden) / b) : 0, dagilim: dagilim || {}, yeter: b >= ESIK }; };
  const leveller = gun => { const M = new Map(al('level', gun, sis).map(q => [q.no, q])), D = new Map(); for (const q of al('level_hata', gun, sis) || []) { if (!D.has(q.no)) D.set(q.no, {}); D.get(q.no)[say(q.hata)] = say(q.tur); } return LEVEL.slice(1).map(l => satir(M.get(l.no), l, D.get(l.no))); };
  const gidenler = gun => { const L = al('level', gun, sis), t = k => L.reduce((a, q) => a + say(q[k]), 0), a = t('giden'), b = t('gecip_giden'); return { gecemeden: a, gecip: b, toplam: a + b }; };
  const enCok = (T, n = 5) => T.filter(q => q.yeter && q.kaldi >= 3).sort((a, b) => b.kaldiOran - a.kaldiOran).slice(0, n);
  const ulkeler = gun => { const M = new Map(al('ulke', gun, sis).map(q => [q.level, q])); return Object.keys(ULKE).map(id => satir(M.get(id), { id, ad: ULKE[id][0] })).sort((a, b) => (b.bas > 0) - (a.bas > 0) || a.oran - b.oran); };
  const olaySay = gun => { const L = al('olay', gun, sis), f = (ad, d) => L.filter(q => q.ad === ad && (d === undefined || q.deger === d)); return { sayi: (ad, d) => f(ad, d).reduce((a, q) => a + say(q.sayi), 0), kisi: ad => Math.max(0, ...f(ad).map(q => say(q.kisi))), liste: f }; };
  const gelir = gun => { const O = olaySay(gun), urun = Object.entries(URUN).map(([id, [ad]]) => ({ id, ad, fiyat: null, adet: O.sayi('satis_tamam', id), tl: null })), parca = O.liste('esya_alindi').filter(q => q.deger).map(q => ({ ad: q.deger, tur: null, fiyat: null, adet: say(q.sayi) })).sort((x, y) => y.adet - x.adet);
    return { satis: null, reklam: null, oynayan: O.kisi('oyun_hazir'), alan: O.kisi('satis_tamam'), urun: urun.sort((x, y) => y.adet - x.adet), parca, raf: O.kisi('raf_acildi'), kasa: O.kisi('dukkan_acildi'), teklif: O.kisi('odul_teklifi'), izleyen: O.kisi('odul_izlendi'), basladi: O.sayi('odul_izlendi'), tamam: O.sayi('odul_izlendi', '1'), yildiz: O.sayi('yildiz_alindi'), esya: O.sayi('esya_alindi'), gunler: [] }; };
  const hatalar = gun => {
    const O = olaySay(gun), sonlar = al('hata', gun, sis).map(x => { const q = olay(x); return { ...q, kapandi: x.ad === 'coktu', kod: x.kod || '' }; }), M = new Map();
    for (const q of sonlar) { const k = q.e + '|' + q.kod, t = M.get(k) || M.set(k, { ad: q.kapandi ? 'Uygulama kapandı' : 'Oyunda küçük hata', kod: q.kod, kapandi: q.kapandi, L: [] }).get(k); t.L.push(q); }
    const tek = (L, k) => [...L.reduce((m, q) => q[k] ? m.set(q[k], (m.get(q[k]) || 0) + 1) : m, new Map())].sort((x, y) => y[1] - x[1]);
    const T = [...M.values()].map(t => ({ ...t, say: t.L.length, kisi: new Set(t.L.map(q => q.p)).size, tel: tek(t.L, 'tel'), son: t.L[0].t })).sort((x, y) => y.kapandi - x.kapandi || y.say - x.say), a = gunBasi(V.SIMDI) - (gun - 1) * GUN, K = sonlar.filter(q => q.kapandi);
    return { toplam: O.sayi('coktu'), surdu: O.sayi('hata'), kisi: O.kisi('coktu'), oynayan: O.kisi('oyun_hazir'), acilis: O.sayi('oyun_hazir'), T, sonlar, sinir: sonlar.length >= 200, gunler: Array.from({ length: gun }, (_, i) => { const x = a + i * GUN; return { a: x, d: K.filter(q => q.t >= x && q.t < x + GUN).length }; }) };
  };
  const sirala = tur => { const L = al('sira', tur, sis); return L && L.map(q => ({ satir: q.satir, ad: q.ad, ev: ulkeKod(q.bak), sistem: q.sistem, level: say(q.level), hata: say(q.hata), perfect: say(q.perfect), hafta: say(q.hafta), durum: q.ad_durum, supheli: q.gizli === true })); };
  // null: sunucuda daha yok. M: oyuncu numarası → toplam süre (sn) ve sonuna kadar izlenen reklam
  const toplam = (no = null) => { const j = al('toplam', null, no ? '' : sis, no); return j && { kisi: say(j.toplam.kisi), sure: say(j.toplam.sure_sn), reklam: say(j.toplam.reklam), M: new Map(j.oyuncu.map(q => [q.no, { sure: say(q.sure_sn), reklam: say(q.reklam) }])) }; };
  return { sis, KAYIP, ESIK, toplam, bugun, ertesiGun, leveller, gidenler, enCok, ulkeler, gelir, hatalar, sirala,
    get olaylar() { return al('son', null, sis).map(x => olay(x)).sort((a, b) => a.t - b.t); }, get oyuncular() { return al('oyuncular', 30, sis).map(kisiYap); },
    kisi: no => { const q = (al('oyuncular', 30, '', no) || [])[0]; return q && kisiYap(q); },
    // oturum: her "oyunu açtı" yenisini başlatır
    kayit: no => { let s = 0; return (al('oyuncu', null, '', no) || []).map(x => olay(x, no)).map(q => { if (q.e === 'oyun_hazir') s++; return { ...q, s }; }); } };
}
const ulkeKod = b => { const n = Math.floor(say(b) / 4096); if (n < 1 || n > 676) return null; return String.fromCharCode(65 + Math.floor((n - 1) / 26), 65 + (n - 1) % 26); };
const kurulu = {}; kok.HESAPLA = sis => kurulu[sis] ??= kur_(sis);

async function karar(satir, yeni) { const c = await rpc('panel_karar', { p_satir: satir, p_durum: yeni }); for (const k of [...onbellek.keys()]) if (/^(sikayet|sira)\|/.test(k)) onbellek.delete(k); if (c !== 'tamam') throw new Hata('yok', 0); }
kok.BAGLAN = { durum, gir, kur, kod, cik, hazirMi, hazirla, bosalt, karar, baglanti: () => al('baglanti') || {}, hesapNo: () => o ? ic(o.a).sub || '' : '', yenidenBak: () => { yetkisiz = false; onbellek.clear(); } };
})(window);
