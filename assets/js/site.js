/* Çelikerler: başlık, alt bilgi, dil, 3B sahneler, referanslar, evler, küre, haberler, form */
(function () {
  'use strict';
  var D = window.CLK_DATA, I = D.site, C = window.CLK3D, MO = window.CLK_MODEL, $ = function (q, r) { return (r || document).querySelector(q); }, $$ = function (q, r) { return [].slice.call((r || document).querySelectorAll(q)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var safe = function (u) { u = String(u || '').trim(); return /^(https?:\/\/|\.?\/?[\w-]+(\/|\.))/i.test(u) && !/^\w+script:/i.test(u) ? u : ''; };
  var HTML = document.documentElement, Q = new URLSearchParams(location.search), LANG = Q.get('lang');

  /* ---------- dil ---------- */
  try { if (/^(tr|en|ar)$/.test(LANG)) localStorage.setItem('clk-dil', LANG); else LANG = localStorage.getItem('clk-dil'); } catch (e) { }
  if (!/^(tr|en|ar)$/.test(LANG)) LANG = 'tr';
  var W = LANG === 'tr' ? {} : (window.CLK_DIL || {}), ix = LANG === 'en' ? 0 : 1, RTL = LANG === 'ar', YON = RTL ? -1 : 1;
  function t(s) { var k = String(s).replace(/\s+/g, ' ').trim(), v = W[k]; return v ? String(s).replace(/^(\s*)[\s\S]*?(\s*)$/, function (_, a, b) { return a + v[ix] + b; }) : s; }
  window.CLK_T = t;
  HTML.lang = LANG; HTML.dir = RTL ? 'rtl' : 'ltr';
  function translate(root) {
    if (LANG === 'tr') return; var w = document.createTreeWalker(root, 4), n;
    while (n = w.nextNode()) if (n.nodeValue.trim() && !/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) { var v = t(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
    $$('[placeholder],[aria-label],[alt]', root).forEach(function (e) { ['placeholder', 'aria-label', 'alt'].forEach(function (a) { if (e.hasAttribute(a)) e.setAttribute(a, t(e.getAttribute(a))); }); });
  }
  var LOC = LANG === 'ar' ? 'ar-u-nu-latn' : LANG, names; try { names = new Intl.DisplayNames([LANG], { type: 'region' }); } catch (e) { }
  var ulkeAd = function (c) { if (LANG === 'tr' || !names) return c.ad; try { return names.of(c.iso2) || c.ad; } catch (e) { return c.ad; } };
  var al = function (p, k) { return LANG !== 'tr' && p[LANG] && p[LANG][k] || p[k] || ''; };
  var yer = function (s) { return LANG === 'tr' ? s : String(s || '').split(/(, )/).map(function (x) { return t(x); }).join(''); };
  var ton = function (s) { if (!s) return ''; var n = Number(String(s).replace(/\./g, '').replace(/[^\d]/g, '')); return n ? n.toLocaleString(LOC) + ' ' + t('ton') : s; };
  var sayi = function (s) { return LANG === 'tr' ? s : String(s).replace(/\d+(\.\d{3})+/, function (x) { return Number(x.replace(/\./g, '')).toLocaleString(LOC); }); };
  var gun = function (s) { var d = new Date(s + 'T12:00:00'); return isNaN(d) ? s : d.toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' }); };
  var tel = function (s) { return 'tel:' + String(s).replace(/[^\d+]/g, ''); };
  var mres = function (m) { return 'assets/img/m/' + (MO && MO.adlar.indexOf(m) >= 0 ? m : 'kucukfab') + '.webp'; };
  var pres = function (p, n, z) { return 'projeler_data/' + encodeURIComponent(p.id) + '/' + encodeURIComponent(n) + '-' + z + '.webp'; };

  /* ---------- başlık ve alt bilgi ---------- */
  var MENU = [['urunler.html', 'Ürünler'], ['evler.html', 'Evler'], ['tasarla.html', 'Yapını kur'], ['referanslar.html', 'Referanslar'], ['kurumsal.html', 'Kurumsal'], ['haberler.html', 'Haberler'], ['katalog.html', 'Katalog'], ['iletisim.html', 'İletişim']];
  var here = location.pathname.split('/').pop() || 'index.html'; if (!/\.html$/.test(here)) here += '.html';
  var link = function (m) { return '<a href="' + m[0] + '"' + (m[0] === here ? ' aria-current="page"' : '') + '>' + m[1] + '</a>'; };
  var diller = '<div class="dil" role="group" aria-label="Dil">' + [['tr', 'TR'], ['en', 'EN'], ['ar', 'ع']].map(function (l) { return '<button type="button" data-dil="' + l[0] + '" lang="' + l[0] + '" aria-pressed="' + (l[0] === LANG) + '" aria-label="' + { tr: 'Türkçe', en: 'English', ar: 'العربية' }[l[0]] + '">' + l[1] + '</button>'; }).join('') + '</div>';
  var logo = '<img src="assets/img/celikerler-logo.png" width="600" height="133" alt="Çelikerler">', head = $('#ust');
  if (head) {
    head.innerHTML = '<a class="logo" href="index.html" aria-label="Çelikerler anasayfa">' + logo + '</a><nav aria-label="Ana menü">' + MENU.map(link).join('') + '</nav>' + diller + '<a class="d" href="iletisim.html">Teklif alın</a><button type="button" class="mac" aria-expanded="false" aria-controls="cek" aria-label="Menüyü aç"><i></i><i></i></button>';
    var dr = document.createElement('div'); dr.id = 'cek'; dr.inert = true; dr.innerHTML = '<nav aria-label="Mobil menü" style="display:contents">' + MENU.concat([['makineler.html', 'Makine parkuru']]).map(link).join('') + '</nav>' + diller + '<a class="tel" dir="ltr" href="' + tel(I.telefon) + '">' + esc(I.telefon) + '</a>'; head.after(dr);
    var mb = $('.mac', head), menu = function (o) { HTML.classList.toggle('menu', o); mb.setAttribute('aria-expanded', o); mb.setAttribute('aria-label', t(o ? 'Menüyü kapat' : 'Menüyü aç')); dr.inert = !o; };
    mb.onclick = function () { menu(dr.inert); }; addEventListener('keydown', function (e) { if (e.key === 'Escape' && !dr.inert) { menu(false); mb.focus(); } }); matchMedia('(min-width:1181px)').addEventListener('change', function () { menu(false); });
  }
  var foot = $('#alt');
  if (foot) {
    var so = [['facebook', 'Facebook'], ['instagram', 'Instagram'], ['youtube', 'YouTube']].filter(function (x) { return safe(I[x[0]]); }).map(function (x) { return '<a href="' + esc(safe(I[x[0]])) + '" target="_blank" rel="noopener">' + x[1] + '</a>'; }).join('');
    foot.innerHTML = '<div class="kap"><div><section><span class="al">' + logo + '</span><p>Çelik konstrüksiyon, prefabrik ve hafif çelik yapılar, konteyner ve çelik minare.</p></section><nav aria-label="Ürünler"><h2>Ürünler</h2><a href="urunler.html#agir-celik">Ağır çelik yapılar</a><a href="urunler.html#cok-katli">Çok katlı çelik binalar</a><a href="urunler.html#hafif-celik">Hafif çelik evler</a><a href="urunler.html#prefabrik">Prefabrik yapılar</a><a href="urunler.html#konteyner">Yaşam konteynerleri</a><a href="urunler.html#cati-cephe">Çatı ve cephe panelleri</a><a href="urunler.html#celik-minare">Çelik minare</a></nav><nav aria-label="Site"><h2>Site</h2>' + MENU.slice(1).map(link).join('') + '<a href="makineler.html">Makine parkuru</a></nav><section><h2>İletişim</h2><a dir="ltr" style="text-align:start" href="' + tel(I.telefon) + '">' + esc(I.telefon) + '</a><a href="mailto:' + esc(I.eposta) + '">' + esc(I.eposta) + '</a><a href="' + esc(safe(I.harita)) + '" target="_blank" rel="noopener">' + esc(I.adres) + '</a>' + so + '</section></div><p class="son"><span>© ' + new Date().getFullYear() + ' Çelikerler Çelik Konstrüksiyon</span><span>Tüm hakları saklıdır.</span></p></div>';
    /* gizli giriş: alttaki logoya art arda 5 kez tıklamak yönetim sayfasını açar */
    var n5 = 0, tm; $('.al', foot).addEventListener('click', function () { clearTimeout(tm); if (++n5 >= 5) { n5 = 0; location.href = 'yonetim.html'; return; } tm = setTimeout(function () { n5 = 0; }, 700); });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-dil]'); if (!b) return; try { localStorage.setItem('clk-dil', b.dataset.dil); } catch (x) { } var u = new URL(location.href); u.searchParams.delete('lang'); if (b.dataset.dil !== 'tr') u.searchParams.set('lang', b.dataset.dil); if (u.href === location.href) location.reload(); else location.replace(u.href); });
  $$('[data-site]').forEach(function (e) { var k = e.dataset.site, v = I[k] || ''; if (e.tagName === 'A') { e.href = /telefon/i.test(k) ? tel(v) : /eposta/.test(k) ? 'mailto:' + v : safe(v); if (e.dataset.yaz !== undefined) { e.textContent = v; if (/telefon/i.test(k)) e.dir = 'ltr'; } if (!v) e.hidden = true; } else { e.textContent = v; if (/telefon/i.test(k)) e.dir = 'ltr'; } });
  var sy = $('#sayilar'); if (sy) sy.innerHTML = D.sayilar.map(function (x) { return '<li><b dir="ltr">' + esc(sayi(x.deger)) + '</b><span>' + esc(x.ad) + '</span></li>'; }).join('');

  /* ---------- 3B sahneler ---------- */
  var foto = function (n, ad) { return '<img src="assets/img/h/' + n + '.webp" srcset="assets/img/h/' + n + '-s.webp 1000w, assets/img/h/' + n + '.webp 2200w" sizes="(max-width:900px) 100vw, 75vw" decoding="async" alt="' + esc(ad || '') + '" data-f="' + n + '">'; };
  /* üst üste duran fotoğraflar: istenen öne gelir */
  function degis(kutu, n, ad) { var v = $$('img', kutu), i = v.filter(function (x) { return x.dataset.f === n; })[0]; if (!i) { kutu.insertAdjacentHTML('beforeend', foto(n, ad)); i = kutu.lastElementChild; } var ac = function () { if (kutu.dataset.n !== n) return; $$('img', kutu).forEach(function (x) { x.classList.toggle('on', x === i); }); }; kutu.dataset.n = n; if (i.complete && i.naturalWidth) { i.offsetWidth; ac(); } else i.onload = ac; }
  /* giriş: gerçek projelerin fotoğrafları */
  var gr = $('#giris');
  if (gr) {
    var HERO = [['alu', 'Sanayi yapıları', 'urunler.html#agir-celik'], ['apartman', 'Çok katlı binalar', 'urunler.html#cok-katli'], ['pazar', 'Pazar yeri ve AVM', 'urunler.html#agir-celik'], ['villa', 'Hafif çelik evler', 'evler.html'], ['prefabrik', 'Prefabrik yapılar', 'evler.html?sistem=prefabrik'], ['kamp', 'Konteyner', 'evler.html?tur=konteyner'], ['konveyor', 'Enerji ve tesis', 'referanslar.html#cates-konveyor-hatti']];
    var sec = $('.sec', gr), nt0 = $('.model-not', gr), at = -1, zm, elle = false, birak = function () { elle = true; gr.classList.remove('oto'); clearTimeout(zm); };
    var S = C.sahne($('canvas', gr), { kapla: 1, degisti: birak, yer: function (as) { return as > 1 ? { uz: 1.12, off: .05 * YON, up: -.03 } : { uz: .96 }; } });
    sec.innerHTML = HERO.map(function (h, i) { return '<button type="button" data-i="' + i + '">' + h[1] + '</button>'; }).join('');
    var git = function (i) {
      at = (i + HERO.length) % HERO.length; var h = HERO[at]; if (S) S.goster(MO(h[0]));
      $$('button', sec).forEach(function (b, k) { b.setAttribute('aria-pressed', k === at); if (k === at && sec.scrollWidth > sec.clientWidth) sec.scrollTo({ left: b.offsetLeft - 20, behavior: 'smooth' }); });
      nt0.href = h[2]; nt0.innerHTML = '<strong>' + esc(t(h[1])) + '</strong><span>' + t('Ürünü inceleyin') + '</span>'; clearTimeout(zm); if (!elle && !C.sakin) zm = setTimeout(sonraki, 9000);
    };
    var sonraki = function () { if (document.hidden || scrollY > innerHeight * .7 || $('dialog[open]')) { zm = setTimeout(sonraki, 2500); return; } git(at + 1); };
    if (!C.sakin) gr.classList.add('oto'); $('canvas', gr).addEventListener('pointerdown', birak);
    sec.onclick = function (e) { var b = e.target.closest('button'); if (b) { elle = true; gr.classList.remove('oto'); git(+b.dataset.i); } }; git(0);
  }
  /* kaydıkça fotoğrafı değişen bölümler */
  function akis(kutu, parca, f) { var io = new IntersectionObserver(function (L) { L.forEach(function (e) { if (e.isIntersecting) f(e.target); }); }, { rootMargin: innerWidth <= 900 ? '-62% 0px -36% 0px' : '-49% 0px -49% 0px' }); parca.forEach(function (p) { io.observe(p); }); }
  var ur = $('#urunler'); if (ur) { var ps = $$('section', ur), su = C.sahne($('canvas', ur), { kapla: 1, yer: function (as) { return { uz: as > 1.6 ? 1 : 1.03 }; } }), son0 = '', gos = function (p) { if (p.dataset.model !== son0) { son0 = p.dataset.model; if (su) su.goster(MO(son0)); } }; var ilk = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); gos(ilk && ilk.dataset.model ? ilk : ps[0]); akis(ur, ps, gos); }
  var ta = $('#tarihce');
  if (ta) {
    var TA = [['1844', 'Başlangıç', 'Ömer Bey sıcak demircilikle iş hayatına başladı.', 'ocak'], ['1885', 'El aletleri', 'İlk el aletlerinin üretimi başladı.', 'ocak'], ['1915', 'Savaş yılları', '1. Dünya Savaşı’nda Osmanlı ordusunun at arabalarına çelik çember, nal, mıh ve araç gereç yapıldı.', 'ocak'], ['1934', 'Çeliker soyadı', 'Çelikteki ustalığı ve çevikliği nedeniyle Halil Bey’e “Çeliker” soyadı verildi.', 'ocak'], ['1976', 'İlk resmi işletme', 'Durmuş Çeliker ve Refik Çeliker, Kumluca’da ilk resmi işletmeyi açtı.', 'ocak'], ['1999', 'Çelik konstrüksiyon', 'Ramazan Çeliker ve Orhan Çeliker’in girişimiyle çelik konstrüksiyona geçildi.', 'montaj'], ['2003', 'Şirketleşme ve ilk villa', 'Çelikerler Çelik Konstrüksiyon kuruldu, çelik çatı imalatı başladı. İlk çelik villa Amasra’ya yapıldı.', 'h5'], ['2004', 'Minare üretim hattı', 'Yeni hatla bir çelik minarenin üretimi bir günde tamamlanır hale geldi.', 'minare'], ['2007', 'İlk minare ihracatı', 'İlk çelik minaremiz Katar’a gönderildi. Bir yıl sonra İsviçre geldi.', 'minare'], ['2008', 'Yeni tesis', 'Bartın’daki 25.000 m² alana kurulan tesisle üretim kapasitesi üç katına çıktı.', 'vinc'], ['2010', 'Ankara', 'Ankara Bölge Müdürlüğü açıldı.', 'iskele'], ['2011', 'Azerbaycan ve Van', 'Azerbaycan’a ilk ihracat yapıldı. Van depremi için 550 konteyner üretildi.', 'van'], ['2020', 'Doha hangarı', 'Katar’a 820 tonluk hangar.', 'doha'], ['2024', 'Devrekani Kapalı Pazar Yeri', 'Birleşmiş Milletler destekli 2.700 m² pazar yeri teslim edildi.', 'pazar']];
    $('ol', ta).innerHTML = TA.map(function (x, i) { return '<li data-i="' + i + '"' + (i ? '' : ' class="on"') + '><b>' + x[0] + '</b><h3>' + x[1] + '</h3><p>' + x[2] + '</p></li>'; }).join('');
    var tf = $('.foto', ta), goz = function (l) { var x = TA[l.dataset.i]; $$('li', ta).forEach(function (q) { q.classList.toggle('on', q === l); }); $('.buyuk', ta).textContent = x[0]; degis(tf, x[3]); }; goz($('li', ta)); akis(ta, $$('li', ta), goz);
  }
  /* küre */
  var ku = $('#kure');
  if (ku) {
    var A = D.ulkeler.filter(function (c) { return c.acik && MO.konum[c.kod]; }), sk = C.sahne($('canvas', ku), { ortam: 'ocak', don: .05, yer: function (as) { return as > 1.2 ? { off: .42 * YON, uz: 1.02 } : { uz: 1.02, up: 0 }; } }), hd = null, ub = $('.ulke', ku), nt = $('.not', ku);
    if (sk) sk.goster(MO('dunya', { ulke: A.map(function (c) { return c.kod; }) }));
    ub.innerHTML = A.map(function (c) { return '<button type="button" data-u="' + esc(c.kod) + '" aria-pressed="false">' + esc(ulkeAd(c)) + '</button>'; }).join('');
    ub.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; var c = A.filter(function (x) { return x.kod === b.dataset.u; })[0]; $$('button', ub).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); nt.innerHTML = '<strong>' + esc(ulkeAd(c)) + '</strong>' + esc(t(c.aciklama)); if (!sk) return; sk.durdur(true); var h = MO.konum[c.kod][0] * Math.PI / 180 - .42, a0 = sk.aci(); a0 -= Math.round((a0 - h) / 6.28319) * 6.28319; cancelAnimationFrame(hd); var t0 = performance.now(); (function f(n) { var u = C.sakin ? 1 : C.ss(0, 1, (n - t0) / 1100); sk.cevir(a0 + (h - a0) * u); if (u < 1) hd = requestAnimationFrame(f); })(t0); };
  }

  /* ---------- referanslar ---------- */
  function kart(p) { var r = p.resimler && p.resimler[0]; return '<a class="kart" href="referanslar.html#' + encodeURIComponent(p.id) + '" data-proje="' + esc(p.id) + '"><span class="g"><img loading="lazy" decoding="async" width="960" height="720" src="' + (r ? pres(p, r, 's') : mres(p.model)) + '" alt="">' + (p.durum === 'devam' ? '<em>Devam ediyor</em>' : '') + '</span><span class="y"><strong>' + esc(al(p, 'baslik')) + '</strong><b>' + esc(ton(p.tonaj)) + '</b><small>' + esc([yer(p.konum), p.yil].filter(Boolean).join(RTL ? '، ' : ', ')) + '</small></span></a>'; }
  var one = $('#one'); if (one) one.innerHTML = D.projeler.filter(function (p) { return p.oneCikan; }).slice(0, 9).map(kart).join('');
  var gl = $('#galeri');
  if (gl) {
    var CT = []; D.projeler.forEach(function (p) { if (p.kategori && CT.indexOf(p.kategori) < 0) CT.push(p.kategori); }); var cur = '', fl = $('#suz'), low = function (s) { return String(s).toLocaleLowerCase('tr'); };
    fl.innerHTML = '<button type="button" data-c="">Tümü</button>' + CT.map(function (c) { return '<button type="button" data-c="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '<input type="search" placeholder="Proje veya şehir arayın" aria-label="Proje veya şehir arayın">';
    var ara = $('input', fl), liste = function () { var q = low(ara.value.trim()); gl.innerHTML = D.projeler.filter(function (p) { return (!cur || p.kategori === cur) && (!q || low([p.baslik, p.konum, al(p, 'baslik'), yer(p.konum), p.yil].join(' ')).indexOf(q) >= 0); }).map(kart).join('') || '<p class="bos">Aramanıza uyan proje bulunamadı.</p>'; $$('button', fl).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.c === cur); }); translate(gl); belir(gl); };
    fl.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { cur = b.dataset.c; liste(); } }); ara.oninput = liste;
  }
  /* ---------- pencere: canlı model ve bilgi ---------- */
  var dlg, sd, sP;
  function pencere(tur, model, resim, bilgi, etiket) {
    if (!dlg) {
      dlg = document.createElement('dialog'); document.body.append(dlg); dlg.innerHTML = '<div class="sahne"><canvas aria-hidden="true"></canvas><img alt="" hidden><button type="button" class="gcb" hidden></button></div><div class="bilgi"></div><button type="button" class="kpt" aria-label="Kapat">×</button>'; translate(dlg);
      dlg.addEventListener('close', function () { HTML.style.overflow = ''; if (location.hash) history.replaceState(null, '', location.pathname + location.search); });
      dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('.kpt')) return dlg.close(); if (e.target.closest('.gcb')) { gcv = !gcv; gcAyar(); } var b = e.target.closest('.kuc button'); if (b) fot(b.dataset.r); });
    }
    dlg.className = tur; dlg.setAttribute('aria-label', etiket); $('.bilgi', dlg).innerHTML = bilgi; translate($('.bilgi', dlg)); HTML.style.overflow = 'hidden'; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; $('.bilgi', dlg).scrollTop = 0;
    dlg.dataset.m = model; fot(resim || '');
  }
  /* proje modelini gündüz ve gece gösterir */
  var gcv = false;
  function gcAyar() { var b = $('.gcb', dlg), y = /^p-/.test(dlg.dataset.m); b.hidden = !y || !$('.sahne img', dlg).hidden; b.textContent = (window.CLK_T || String)(gcv ? 'Gündüz gör' : 'Gece gör'); if (sd && sd.gece) sd.gece(gcv && y); }
  function fot(r) { var i = $('.sahne img', dlg), n = $('.temsil', dlg); i.hidden = !r; if (n) n.hidden = !!r; if (r) i.src = r; else { if (!sd) sd = C.sahne($('canvas', dlg), { kapla: 1, yer: function () { return { uz: 1.03 }; } }) || { goster: function () { } }; sd.goster(MO(dlg.dataset.m), true); } $$('.kuc button', dlg).forEach(function (b) { b.setAttribute('aria-current', b.dataset.r === r); }); gcAyar(); }
  function projeAc(id) {
    var p = D.projeler.filter(function (x) { return x.id === id; })[0]; if (!p) return false; var R = p.resimler || [];
    pencere('', p.model, R[0] ? pres(p, R[0], 'l') : '', '<h2>' + esc(al(p, 'baslik')) + '</h2><p>' + esc(al(p, 'aciklama')) + '</p><dl>' + [['Çelik', ton(p.tonaj)], ['Konum', yer(p.konum)], ['Yıl', p.yil], ['Alan', p.alan ? sayi(p.alan) + ' m²' : ''], ['Yapılan iş', p.kapsam], ['Durum', p.durum === 'devam' ? 'Devam ediyor' : '']].filter(function (x) { return x[1]; }).map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl>' + (R.length ? '<div class="kuc">' + R.map(function (r) { return '<button type="button" data-r="' + esc(pres(p, r, 'l')) + '"><img src="' + esc(pres(p, r, 's')) + '" alt=""></button>'; }).join('') + '<button type="button" data-r="">3D</button></div>' : '') + '<a class="d" href="iletisim.html?proje=' + encodeURIComponent(p.id) + '">Benzer bir proje için teklif alın</a><p class="temsil">' + (/^p-/.test(p.model) ? 'Model, projenin fotoğraflarına bakılarak hazırlandı; ölçüleri yaklaşıktır.' : 'Model temsilidir. Sürükleyerek çevirebilirsiniz.') + '</p>', al(p, 'baslik')); return true;
  }
  function haberAc(id) { var h = D.haberler.filter(function (x) { return x.id === id; })[0]; if (!h) return false; pencere('hbr', h.model, h.resim ? safe(h.resim) : '', '<small>' + esc(gun(h.tarih)) + '</small><h2>' + esc(al(h, 'baslik')) + '</h2><p>' + esc(al(h, 'metin')) + '</p>' + (h.resim && (h.galeri || []).length ? '<div class="kuc">' + [h.resim].concat(h.galeri).map(safe).filter(Boolean).map(function (r) { return '<button type="button" data-r="' + esc(r) + '"><img loading="lazy" src="' + esc(r) + '" alt=""></button>'; }).join('') + '</div>' : ''), al(h, 'baslik')); return true; }
  document.addEventListener('click', function (e) { var a = e.target.closest('[data-proje],[data-haber]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); if (a.dataset.proje ? projeAc(a.dataset.proje) : haberAc(a.dataset.haber)) if (gl || $('#haberler')) history.replaceState(null, '', location.search + '#' + (a.dataset.proje || a.dataset.haber)); });

  /* ---------- haberler ---------- */
  var HB = (D.haberler || []).slice().sort(function (a, b) { return a.tarih < b.tarih ? 1 : -1; }), hres = function (h) { return h.resim ? safe(h.resim).replace(/\/e1-l\.webp$/, '/e1-s.webp') : mres(h.model); };
  var hkart = function (h) { return '<a class="kart h" href="haberler.html#' + esc(h.id) + '" data-haber="' + esc(h.id) + '"><span class="g"><img loading="lazy" decoding="async" width="960" height="720" src="' + esc(hres(h)) + '" alt=""></span><span class="y"><small>' + esc(gun(h.tarih)) + '</small><strong>' + esc(al(h, 'baslik')) + '</strong></span></a>'; };
  var hl = $('#haberler'); if (hl) hl.innerHTML = HB.map(hkart).join('') || '<p class="bos">Henüz haber yok.</p>';
  var sh = $('#son-haber'); if (sh && HB.length) sh.innerHTML = hkart(HB[0]) + '<div class="hs">' + HB.slice(1, 5).map(function (h) { return '<a href="haberler.html#' + esc(h.id) + '" data-haber="' + esc(h.id) + '"><img loading="lazy" width="960" height="720" src="' + esc(hres(h)) + '" alt=""><span><small>' + esc(gun(h.tarih)) + '</small><strong>' + esc(al(h, 'baslik')) + '</strong></span></a>'; }).join('') + '</div>'; else if (sh) sh.closest('section').hidden = true;
  var mk = $('#makineler'); if (mk) mk.innerHTML = D.makineler.map(function (m) { return '<li><img loading="lazy" width="728" height="369" src="' + esc(safe(m.resim) || mres('makine')) + '" alt=""><strong dir="auto">' + esc(m.ad) + '</strong><span>' + esc(m.tur) + '</span><p>' + esc(m.metin) + '</p></li>'; }).join('');
  var md = $('#medya'); if (md && D.medya.length) { md.hidden = false; $('.hs', md).innerHTML = D.medya.filter(function (m) { return safe(m.url); }).map(function (m) { return '<p><a class="lk" target="_blank" rel="noopener" href="' + esc(safe(m.url)) + '">' + esc(m.baslik) + '</a></p>'; }).join(''); }
  var ek = $('#evler'); if (ek) ek.innerHTML = [['tk-ev-prfe-34/main', 'tek', 'Tek katlı evler', '34 - 147 m²'], ['d-ev-prfed-87/main', 'dubleks', 'Dubleks evler', '87 - 265 m²'], ['vi-ev-prfe-111/main', 'villa', 'Villa', '111 - 139 m²']].map(function (x) { return '<a class="kart" href="evler.html?tur=' + x[1] + '"><span class="g"><img loading="lazy" width="960" height="720" src="assets/img/ev/' + x[0] + '.webp" alt=""></span><span class="y"><strong>' + x[2] + '</strong><b dir="ltr">' + x[3] + '</b></span></a>'; }).join('');

  /* ---------- ev bulucu ---------- */
  var ev = $('#ev');
  if (ev && window.CLK_EVLER) {
    var TUR = { tek: 'Tek katlı ev', dubleks: 'Dubleks ev', villa: 'Villa', konteyner: 'Konteyner' }, tur = TUR[Q.get('tur')] ? Q.get('tur') : 'tek', sis = Q.get('sistem') === 'prefabrik' ? 1 : 0, sel = null, es = $('.sahne', ev), se = C.sahne($('canvas', ev), { kapla: 1, yer: function () { return { uz: .97 }; } }), bak = '3d', rg = $('#alan'), sk2 = $('.sek', ev), si = $('.sis', ev), pl = $('.plan', ev), kodu = function (e) { return e[1][sis] || e[1][0]; };
    sk2.innerHTML = Object.keys(TUR).map(function (k) { return '<button type="button" data-t="' + k + '">' + TUR[k] + '</button>'; }).join(''); si.innerHTML = '<button type="button" data-s="0">Hafif çelik</button><button type="button" data-s="1">Prefabrik</button>';
    var E = function () { return CLK_EVLER.filter(function (e) { return e[0] === tur; }); };
    var dvr = 0, ctr = 0, evm = function (e) { return MO('ev', { alan: e[2], kat: e[0] === 'dubleks' ? 2 : 1, veranda: e[4] || (e[5] ? 5 : 0), villa: 0, duvar: dvr || (sis ? 4 : 17), cati: ctr || (sis ? 18 : 19) }); }, tek = function (e) { var r = $('#ev-teklif'); r.href = r.href.replace(/&(duvar|cati)=\d+/g, '') + (e[0] === 'konteyner' ? '' : (dvr ? '&duvar=' + dvr : '') + (ctr ? '&cati=' + ctr : '')); };
    var renkler = function () { $$('.rnk input', ev).forEach(function (i) { i.checked = +i.value === (i.name === 'duvar' ? dvr || (sis ? 4 : 17) : ctr || (sis ? 18 : 19)); }); };
    $$('.rnk input', ev).forEach(function (i) { i.addEventListener('change', function () { if (i.name === 'duvar') dvr = +i.value; else ctr = +i.value; if (bak !== '3d') { bak = '3d'; goster(sel); } else if (se) se.guncelle(evm(sel)); tek(sel); }); });
    var es1 = $('input[name=saat]', ev), es2 = $('input[name=kes]', ev), esy = function () { var h = +es1.value; $('output[name=osaat]', ev).textContent = ('0' + Math.floor(h)).slice(-2) + ':' + ('0' + Math.round(h % 1 * 60)).slice(-2); if (se) se.saat(h); }; es1.addEventListener('input', esy); es2.addEventListener('input', function () { if (se) se.kesit(1 - es2.value / 100); });
    var goster = function (e) {
      sel = e; var k = e[0] === 'konteyner', yo = function (n) { return 'assets/img/ev/' + e[8][0] + '/' + n + '.webp'; };
      var sf = function (n) { var im = $('.ev-foto img', ev); im.src = yo(n); im.alt = t(bak === 'plan' ? 'Kat planı' : 'Dış görünüş'); $$('.kuc button', es).forEach(function (b) { b.setAttribute('aria-current', b.dataset.n === n); }); };
      var sekme = function (v) {
        if (v === 'foto' && !e[8][1].length) v = '3d'; bak = v; var H = v === 'foto' ? e[8][1] : v === 'plan' ? e[8][2] : [];
        $('.gorsec', ev).innerHTML = [['3d', '3D model'], ['foto', 'Görseller'], ['plan', 'Kat planı']].filter(function (x) { return x[0] !== 'foto' || e[8][1].length; }).map(function (x) { return '<button type="button" data-v="' + x[0] + '" aria-pressed="' + (x[0] === v) + '">' + t(x[1]) + '</button>'; }).join('');
        $('.ev-foto', ev).className = 'ev-foto ' + (v === '3d' ? 'uc' : v === 'plan' ? 'pl' : ''); $('.kuc', es).innerHTML = H.length > 1 ? H.map(function (n) { return '<button type="button" data-n="' + n + '" aria-label="' + t(v === 'plan' ? 'Kat planı' : 'Dış görünüş') + '"><img loading="lazy" src="' + yo(n) + '" alt=""></button>'; }).join('') : ''; if (H.length) sf(H[0]);
      };
      $('.gorsec', ev).onclick = function (v) { var b = v.target.closest('button'); if (b) { sekme(b.dataset.v); if (bak === '3d') dispatchEvent(new Event('resize')); } }; $('.kuc', es).onclick = function (v) { var b = v.target.closest('button'); if (b) sf(b.dataset.n); };
      if (se) se.goster(k ? MO('konteyner', { adet: Math.min(6, Math.max(1, Math.round(e[2] / 21))), kat: 1 }) : evm(e)); sekme(bak); $('.evrenk', ev).hidden = k; renkler();
      $('.ust h1', ev).textContent = e[2].toLocaleString(LOC) + ' m² ' + t(TUR[e[0]]); $('.ust p', ev).textContent = kodu(e) + (k ? '' : ' · ' + t(sis ? 'Prefabrik' : 'Hafif çelik'));
      $('.olcu', ev).innerHTML = [['Kapalı alan', e[3]], ['Veranda', e[4]], ['Balkon', e[5]], ['Banyo ve WC', e[6]], ['Çatı yüzeyi', e[7]]].filter(function (x) { return x[1]; }).map(function (x) { return '<div><b dir="ltr">' + x[1].toLocaleString(LOC) + ' m²</b><small>' + t(x[0]) + '</small></div>'; }).join('');
      $('#ev-teklif').href = 'iletisim.html?konu=' + (k ? 'konteyner' : 'ev') + '&plan=' + encodeURIComponent(kodu(e)); tek(e); $$('button', pl).forEach(function (b) { b.setAttribute('aria-pressed', CLK_EVLER[b.dataset.i] === e); });
    };
    var planlar = function () { var v = +rg.value, L = E().filter(function (e) { return e[2] >= v; }); $('.sag .arl output', ev).textContent = v + ' m²'; pl.innerHTML = L.map(function (e) { return '<button type="button" data-i="' + CLK_EVLER.indexOf(e) + '" aria-pressed="' + (e === sel) + '"><b>' + e[2] + ' m²</b><small>' + esc(kodu(e)) + '</small></button>'; }).join(''); return L; };
    var kur = function (kod) { var L = E(), a = L.map(function (e) { return e[2]; }); rg.min = Math.min.apply(0, a); rg.max = Math.max.apply(0, a); rg.value = rg.min; $('.sag .arl', ev).hidden = rg.min === rg.max; $$('button', sk2).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.t === tur); }); $$('button', si).forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.s === sis); }); si.hidden = tur === 'konteyner'; planlar(); goster(L.filter(function (e) { return e[1].indexOf(kod) >= 0; })[0] || L[L.length >> 1]); };
    sk2.onclick = function (e) { var b = e.target.closest('button'); if (b) { tur = b.dataset.t; kur(); } }; si.onclick = function (e) { var b = e.target.closest('button'); if (b) { sis = +b.dataset.s; var k = kodu(sel), s0 = sel; $$('button', si).forEach(function (x) { x.setAttribute('aria-pressed', +x.dataset.s === sis); }); planlar(); goster(s0); } };
    rg.oninput = planlar; rg.onchange = function () { var L = planlar(); if (L.length && L.indexOf(sel) < 0) goster(L[0]); };
    pl.onclick = function (e) { var b = e.target.closest('button'); if (b) { goster(CLK_EVLER[b.dataset.i]); if (innerWidth <= 900) $('.sahne', ev).scrollIntoView({ behavior: C.sakin ? 'auto' : 'smooth', block: 'start' }); } };
    kur(String(Q.get('plan') || '').toUpperCase()); esy();
  }

  /* ---------- iletişim formu ---------- */
  var fm = $('#form');
  if (fm) {
    var files = [], lst = $('#dos'), drop = $('.birak', fm), inp = $('input[type=file]', fm), snc = $('.sonuc', fm), EXT = /\.(dwg|dxf|ifc|step|stp|pdf|zip|rar|7z|png|jpe?g|webp|docx?|xlsx?)$/i, MAX = 20e6;
    var say = function (k, h) { snc.className = 'sonuc ' + k; snc.innerHTML = h; translate(snc); snc.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    var op = Q.get('konu') && $$('option[data-k]', fm).filter(function (o) { return o.dataset.k === Q.get('konu'); })[0]; if (op) op.selected = true;
    var pr = Q.get('proje') && D.projeler.filter(function (p) { return p.id === Q.get('proje'); })[0]; if (pr) fm.mesaj.value = t('Referans proje:') + ' ' + al(pr, 'baslik') + '\n\n'; else if (/^[A-Z0-9-]{3,20}$/.test(Q.get('plan') || '')) { var RA = { 17: 'Krem', 4: 'Beyaz', 15: 'Kum', 13: 'Gri', 18: 'Antrasit', 19: 'Kiremit', 5: 'Lacivert' }; fm.mesaj.value = t('Plan:') + ' ' + Q.get('plan') + (RA[Q.get('duvar')] ? '\n' + t('Duvar rengi') + ': ' + t(RA[Q.get('duvar')]) : '') + (RA[Q.get('cati')] ? '\n' + t('Çatı rengi') + ': ' + t(RA[Q.get('cati')]) : '') + '\n\n'; }
    $$('option', fm).forEach(function (o) { if (o.value) o.value = o.textContent; });
    var list = function () { lst.innerHTML = files.map(function (f, i) { return '<li><span>' + esc(f.name) + '</span><small>' + (f.size / 1048576).toFixed(1) + ' MB</small><button type="button" data-i="' + i + '" aria-label="Dosyayı kaldır">×</button></li>'; }).join(''); translate(lst); };
    var add = function (L) { var bad = [];[].forEach.call(L, function (f) { var tot = files.reduce(function (a, b) { return a + b.size; }, 0); if (!EXT.test(f.name)) bad.push(f.name + ': ' + t('bu dosya türü kabul edilmiyor')); else if (tot + f.size > MAX) bad.push(f.name + ': ' + t('toplam 20 MB sınırı aşılıyor')); else if (files.length < 12 && !files.some(function (g) { return g.name === f.name && g.size === f.size; })) files.push(f); }); list(); if (bad.length) say('hata', esc(bad.join('; '))); };
    inp.onchange = function () { add(inp.files); inp.value = ''; }; lst.onclick = function (e) { if (e.target.dataset.i) { files.splice(+e.target.dataset.i, 1); list(); } };
    ['dragover', 'dragleave', 'drop'].forEach(function (n) { drop.addEventListener(n, function (e) { e.preventDefault(); drop.classList.toggle('uz', n === 'dragover'); if (n === 'drop') add(e.dataTransfer.files); }); });
    fm.addEventListener('submit', function (e) {
      e.preventDefault(); var b = $('[type=submit]', fm), v = function (k) { return fm[k].value.trim(); };
      var bad = ['ad', 'telefon', 'eposta', 'konu', 'mesaj'].filter(function (k) { var no = !v(k) || k === 'eposta' && !/^\S+@\S+\.\S+$/.test(v(k)); fm[k].setAttribute('aria-invalid', no); return no; });
      if (bad.length) { say('hata', 'Lütfen işaretli alanları kontrol edin.'); fm[bad[0]].focus(); return; }
      var fd = new FormData();['ad', 'telefon', 'eposta', 'konu', 'mesaj', 'web'].forEach(function (k) { fd.append(k, v(k)); }); files.forEach(function (f) { fd.append('dosya[]', f); });
      b.disabled = true; var x = new XMLHttpRequest(), old = b.innerHTML; b.textContent = t('Gönderiliyor');
      var end = function (r) {
        b.disabled = false; b.innerHTML = old; if (r && r.ok) { fm.reset(); files = []; list(); return say('tamam', '<strong>Mesajınız bize ulaştı.</strong> <span>En kısa sürede size döneceğiz.</span>'); } if (r && r.hata) return say('hata', esc(t(r.hata)));
        var m = t('Ad Soyad') + ': ' + v('ad') + '\n' + t('Telefon') + ': ' + v('telefon') + '\n' + t('E-posta') + ': ' + v('eposta') + '\n\n' + v('mesaj'), wa = String(I.whatsapp || '').replace(/\D/g, '');
        say('hata', '<p><strong>Mesaj gönderilemedi.</strong> <span>Yazdıklarınız duruyor, şu yoldan da iletebilirsiniz:</span></p>' + (wa ? '<a target="_blank" rel="noopener" href="https://wa.me/' + wa + '?text=' + encodeURIComponent(m) + '">WhatsApp ile gönder</a>' : '') + '<a href="mailto:' + esc(I.eposta) + '?subject=' + encodeURIComponent(t(v('konu'))) + '&body=' + encodeURIComponent(m) + '">E-posta ile gönder</a>');
      };
      x.upload.onprogress = function (p) { if (files.length && p.lengthComputable) b.textContent = t('Gönderiliyor') + ' %' + Math.round(p.loaded / p.total * 100); };
      x.onload = function () { var r = null; try { r = JSON.parse(x.responseText); } catch (q) { } end(r); }; x.onerror = function () { end(null); };
      try { x.open('POST', 'api.php?is=mesaj'); x.setRequestHeader('X-CLK', '1'); x.send(fd); } catch (q) { end(null); }
    });
  }

  /* ---------- beliriş ---------- */
  var io = 'IntersectionObserver' in window && !C.sakin ? new IntersectionObserver(function (L) { L.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('gor'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -2% 0px' }) : null;
  function belir(r) { if (io) $$('.kart', r).forEach(function (e) { if (!e.classList.contains('gor')) { e.classList.add('bekle'); io.observe(e); } }); }
  if (gl) liste();
  translate(document.body); document.title = t(document.title); belir(document);
  if (location.hash && (gl || hl)) { var hid = decodeURIComponent(location.hash.slice(1)); if (gl) projeAc(hid); else haberAc(hid); }
  window.CLK = { t: t, esc: esc, dil: LANG, rtl: RTL, sayi: sayi, ton: ton, yer: yer, al: al, ceviri: translate };
  document.dispatchEvent(new Event('clk-hazir')); HTML.classList.add('hazir');
})();
