/* Çevrilen katalog: solda metin, sağda o sayfanın yapısı canlı olarak kurulur. Projeler site_data.js'ten gelir. */
(function () {
  'use strict';
  var D = window.CLK_DATA, X = window.CLK, C = window.CLK3D, MO = window.CLK_MODEL, I = D.site, esc = X.esc, t = X.t, $ = function (q, r) { return (r || document).querySelector(q); }, Y = X.rtl ? -1 : 1;
  var p = function (s) { return '<p>' + s + '</p>'; }, dl = function (L) { L = L.filter(function (x) { return x[1]; }); return L.length ? '<dl>' + L.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd dir="auto">' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl>' : ''; };
  /* ---- sayfalar ---- */
  var A = D.ulkeler.filter(function (c) { return c.acik && MO.konum[c.kod]; }), dunya = ['dunya', { ulke: A.map(function (c) { return c.kod; }) }], S = [];
  function ekle(id, ad, model, html, sinif, foto, hep) { if (foto) { html = '<img class="k-foto" src="' + foto + '" alt="">' + html; sinif = (sinif || '') + ' fo'; } S.push({ id: id, ad: ad, m: model.pop ? model : [model], h: html, c: sinif || '', g: /^p-/.test(model), f: foto, r: hep || [] }); }
  ekle('kapak', 'Kapak', dunya, '<span class="k-logo"><img src="assets/img/celikerler-logo.png" width="600" height="133" alt="Çelikerler"></span><h2>Kalite, sağlam işlerin ortak dilidir.</h2>' + p('Sayfayı çevirin, yapısı kurulsun.'), 'kapak');
  ekle('hakkimizda', 'Hakkımızda', 'ors', '<h2>Demirci ocağından çelik fabrikasına</h2>' + p('Bartın Kumluca’da sıcak demircilikle başladık. 1934’te çelikteki ustalık aileye soyadını verdi: Çeliker.') + p('Geçmişten gelen tecrübemizi bugünün makineleriyle birleştiriyoruz. Cami kubbesi ve minare, prefabrik ve çelik ev, ağır sanayi yapısı, konteyner ve şantiye yapıları üretiyor; vinç ve nakliyeyi de kendimiz yapıyoruz.'), '', 'assets/img/h/ocak-s.webp');
  ekle('vizyon', 'Vizyon', 'vinc', '<h2>Vizyon</h2>' + p('Çelik konstrüksiyon ve prefabrik yapılar üreten, uluslararası pazarda bilinen, ulusal pazarda lider, Türkiye sanayi sektöründe ilk 1000 şirket arasında yer alan firma olmak.') + '<h2>Misyon</h2>' + p('Katma değeri yüksek, yenilikçi, güvenilen, çevre dostu, uygun maliyetli ve kaliteli çelik yapılar tasarlamak, üretmek ve inşa ederek bölgede ilk akla gelen firma olmak.'));
  ekle('makineler', 'Makine parkuru', 'makine', '<h2>Makine parkuru</h2>' + p('Profiller burada delinir, kesilir ve bükülür; şantiyeye montaja hazır gider.') + '<dl>' + D.makineler.slice(0, 8).map(function (m) { return '<div><dt>' + esc(m.tur) + '</dt><dd dir="auto">' + esc(m.ad) + '</dd></div>'; }).join('') + '</dl>');
  [['agir-celik', 'Ağır çelik yapılar', 'abrc', 'Fabrika, depo, hangar ve büyük açıklıklı her yapı. Tasarımı, üretimi ve montajı aynı ekipten çıkar.', 'urunler.html#agir-celik', 'assets/img/h/celik-s.webp'], ['hafif-celik', 'Hafif çelik evler', 'dubleks', 'Galvanizli hafif çelik taşıyıcı üzerine kurulan, birden fazla kata çıkabilen evler.', 'evler.html', 'assets/img/h/h5-s.webp'], ['prefabrik', 'Prefabrik yapılar', 'prefabrik', 'Fabrikada hazırlanıp yerinde kısa sürede kurulan ekonomik yapılar.', 'evler.html?sistem=prefabrik', 'assets/img/ev/tk-ev-prfe-34/main.webp'], ['konteyner', 'Yaşam konteynerleri', 'kamp', 'Tek başına veya yan yana birleştirilerek kullanılır. Sökülmeden taşınır, istenirse paketlenip az yer kaplayarak depolanır.', 'evler.html?tur=konteyner', 'assets/img/h/kamp-s.webp'], ['cati-cephe', 'Çatı ve cephe panelleri', 'panel', 'Çatıyı ve cepheyi kaplayan, ısı yalıtımını içinde taşıyan paneller. Hepsinin faydalı genişliği 1.000 mm; dolgu olarak PUR, PIR, taş yünü ve membran seçilebilir.', 'urunler.html#cati-cephe', 'assets/img/h/cephe-s.webp'], ['celik-minare', 'Çelik minare', 'minare', '2004’te kurulan üretim hattında imal edilir. İlk çelik minaremizi 2007’de Katar’a, ardından 2008’de İsviçre’ye gönderdik.', 'urunler.html#celik-minare', 'assets/img/h/minare.webp']].forEach(function (u) { ekle(u[0], u[1], u[2], '<h2>' + u[1] + '</h2>' + p(u[3]) + '<a class="lk" href="' + u[4] + '">Ürünü inceleyin</a>', '', u[5]); });
  D.projeler.forEach(function (q) {
    var ad = X.al(q, 'baslik'), r = q.resimler && q.resimler[0], fo = r && 'projeler_data/' + encodeURIComponent(q.id) + '/' + encodeURIComponent(r) + '-s.webp';
    ekle(q.id, ad, q.model, '<h2>' + esc(ad) + '</h2>' + (q.tonaj ? '<strong class="ton">' + esc(X.ton(q.tonaj)) + '</strong>' : '') + p(esc(X.al(q, 'aciklama'))) + dl([['Konum', X.yer(q.konum)], ['Yıl', q.yil], ['Alan', q.alan ? X.sayi(q.alan) + ' m²' : ''], ['Yapılan iş', t(q.kapsam)], ['Durum', q.durum === 'devam' ? t('Devam ediyor') : '']]), '', fo, (q.resimler || []).map(function (r) { return 'projeler_data/' + encodeURIComponent(q.id) + '/' + encodeURIComponent(r) + '-l.webp'; }));
  });
  ekle('ulkeler', 'Bartın’dan dünyaya', dunya, '<h2>Bartın’dan dünyaya</h2><ul class="k-ulke">' + A.map(function (c) { var n = c.ad; if (X.dil !== 'tr') try { n = new Intl.DisplayNames([X.dil], { type: 'region' }).of(c.iso2) || n; } catch (e) { } return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>');
  ekle('iletisim', 'İletişim', 'kapi', '<h2>Projenizi anlatın, çeliğini biz kuralım.</h2>' + dl([['Telefon', I.telefon], ['E-posta', I.eposta], ['Satış', I.eposta2], ['Fabrika', I.adres]]) + '<a class="d" href="iletisim.html">Teklif alın</a>');

  /* ---- kitap ---- */
  var K = $('#kitap'), sol = $('.k-sol', K), sag = $('.k-sag', K), cv = $('canvas', K), no = $('.k-no'), rg = $('.k-git input'), ser = $('.k-serit'), at = -1, bekleyen = null, donen = false, son = S.length - 1;
  var sc = C.sahne(cv, { kapla: 1, yer: function (as) { return { uz: as > 1.5 ? .87 : as > 1.2 ? 1.02 : 1.14, up: as > 1.2 ? 0 : .01 }; } });
  var tek = function () { return matchMedia('(max-width:900px)').matches; };
  /* fotoğrafla karşılaştır: üstte gerçek fotoğraf, altta dönen model */
  var kb = document.createElement('button'), kf = document.createElement('button'), ki = new Image(), ks = document.createElement('span'), kar = false, kn = 0, kc = -1;
  kb.type = kf.type = 'button'; kb.className = 'k-kar'; kf.className = 'k-kf'; kf.setAttribute('aria-label', t('Sonraki fotoğraf')); ki.alt = ''; ki.decoding = 'async'; kf.append(ki, ks); if (sc) sag.append(kf, kb);
  ki.onload = function () { ki.classList.toggle('dik', ki.naturalHeight > ki.naturalWidth); };
  /* gece görünüşü */
  var kg = document.createElement('button'), gc = false; kg.type = 'button'; kg.className = 'k-kar k-gc'; if (sc) sag.append(kg);
  function gece() { var y = at >= 0 && S[at].g; kg.hidden = !y; kg.textContent = t(gc ? 'Gündüz gör' : 'Gece gör'); kg.setAttribute('aria-pressed', gc); sag.classList.toggle('koyu', gc && y); if (sc) sc.gece(gc && y); }
  kg.onclick = function () { gc = !gc; gece(); };
  function karsi() { var R = at < 0 ? [] : S[at].r, a = kar && R.length > 0 && !tek(); kn = R.length ? kn % R.length : 0; kb.hidden = !R.length; kb.textContent = t(kar ? 'Yalnız modeli göster' : 'Fotoğrafla karşılaştır'); kb.setAttribute('aria-pressed', kar); kf.hidden = !a; sag.classList.toggle('kars', a); K.classList.toggle('karsi', a); if (a) { if (ki.getAttribute('src') !== R[kn]) ki.src = R[kn]; ks.textContent = (kn + 1) + ' / ' + R.length; kf.disabled = R.length < 2; if (R[kn + 1]) new Image().src = R[kn + 1]; } if (sc) sc.yenile(); }
  kb.onclick = function () { kar = !kar; karsi(); }; kf.onclick = function () { kn++; karsi(); }; addEventListener('resize', karsi);
  function yaprak(i) { var d = document.createElement('div'); d.className = 'k-yz ' + S[i].c; d.innerHTML = S[i].h + '<span class="k-n">' + (i * 2 + 1) + '</span>'; X.ceviri(d); return d; }
  function model(i) { var m = S[i].m, k = m[0], g = 'assets/img/m/' + (MO.adlar.indexOf(k) >= 0 ? k : 'kucukfab') + '.webp'; if (sc) sc.goster(MO(k, m[1]), true); else sag.style.background = 'url(' + g + ') center/cover'; $('.k-n', sag).textContent = i * 2 + 2; if (kc !== i) kn = 0; kc = i; at = i; karsi(); gece(); }
  function durum() {
    no.textContent = (at + 1) + ' / ' + S.length; rg.value = at; rg.setAttribute('aria-valuetext', t(S[at].ad)); $('.k-geri').disabled = !at; $('.k-ileri').disabled = at === son; K.style.setProperty('--o', at / son);
    [].forEach.call(ser.children, function (b, i) { b.setAttribute('aria-current', i === at); }); var b = ser.children[at]; if (b && !ser.hidden) ser.scrollTo({ left: b.offsetLeft - (ser.clientWidth - b.clientWidth) / 2, behavior: C.sakin ? 'auto' : 'smooth' });
    history.replaceState(null, '', location.search + (at ? '#' + S[at].id : location.pathname.split('/').pop())); if (!at && !location.search) history.replaceState(null, '', location.pathname);
    $('.k-duyur').textContent = t(S[at].ad);
  }
  function git(i) {
    i = Math.max(0, Math.min(son, i)); if (donen) { bekleyen = i; return; } if (i === at) return;
    if (at < 0 || C.sakin) { at = i; sol.replaceChildren(yaprak(i)); model(i); durum(); return; }
    var ileri = i > at, bir = tek(), y = document.createElement('div'), on = document.createElement('div'), ar = document.createElement('div'), eski = sol.firstChild; donen = true;
    y.className = 'k-yaprak'; on.className = 'k-on'; ar.className = 'k-ar'; y.append(on, ar);
    var foto = function () {
      var c = document.createElement('canvas'), b; if (!sc) return c; sc.foto(c); if (!sag.classList.contains('kars')) return c;
      b = document.createElement('canvas'); b.width = c.width; b.height = c.height * 2; var x = b.getContext('2d'), w = ki.naturalWidth, h = ki.naturalHeight, k = Math[h > w ? 'min' : 'max'](b.width / w, c.height / h); x.fillStyle = '#dfe6f2'; x.fillRect(0, 0, b.width, c.height); if (w) { x.save(); x.beginPath(); x.rect(0, 0, b.width, c.height); x.clip(); x.drawImage(ki, (b.width - w * k) / 2, (c.height - h * k) / 2, w * k, h * k); x.restore(); } x.drawImage(c, 0, c.height); return b;
    };
    if (bir) { /* telefonda bütün sayfa döner */
      var bos = document.createElement('div'); bos.className = 'k-bos'; if (ileri) on.append(foto(), eski.cloneNode(true)); else on.append(bos, yaprak(i));
    } else if (ileri) { on.append(foto()); ar.append(yaprak(i)); } else { ar.append(eski.cloneNode(true)); }
    K.append(y);
    var a0 = ileri ? 0 : -180, a1 = ileri ? -180 : 0, sure = bir ? 700 : 950, bas = performance.now(), hedef = i;
    if (ileri) { model(i); if (bir) sol.replaceChildren(yaprak(i)); } else if (!bir) sol.replaceChildren(yaprak(i));
    (function adim(n) {
      var u = Math.min(1, Math.max(0, (n - bas) / sure)), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, a = a0 + (a1 - a0) * e, g = Math.sin(e * Math.PI);
      y.style.transform = 'rotateY(' + a * Y + 'deg) skewY(' + (-g * 2.2 * Y * (ileri ? 1 : -1)) + 'deg)'; y.style.setProperty('--g', g);
      if (u < 1) return requestAnimationFrame(adim);
      if (!ileri) { model(hedef); if (bir) sol.replaceChildren(yaprak(hedef)); } else if (!bir) sol.replaceChildren(yaprak(hedef));
      y.remove(); donen = false; if (bekleyen !== null) { var b = bekleyen; bekleyen = null; git(b); }
    })(bas);
    at = i; durum();
  }
  rg.max = son; ser.innerHTML = S.map(function (s, i) { return '<button type="button" data-i="' + i + '"><img loading="lazy" width="160" height="120" src="' + (s.f || 'assets/img/m/' + (MO.adlar.indexOf(s.m[0]) >= 0 ? s.m[0] : 'kucukfab') + '.webp') + '" alt=""><span>' + esc(t(s.ad)) + '</span></button>'; }).join('');
  $('.k-geri').onclick = function () { git(at - 1); }; $('.k-ileri').onclick = function () { git(at + 1); }; rg.onchange = function () { git(+rg.value); }; rg.oninput = function () { no.textContent = (+rg.value + 1) + ' / ' + S.length; };
  ser.onclick = function (e) { var b = e.target.closest('button'); if (b) { git(+b.dataset.i); $('.k-ic').click(); } };
  $('.k-ic').onclick = function () { ser.hidden = !ser.hidden; this.setAttribute('aria-expanded', !ser.hidden); durum(); };
  var tam = $('.k-tam'), kap = $('.katalog'); if (!document.fullscreenEnabled) tam.hidden = true; tam.onclick = function () { if (document.fullscreenElement) document.exitFullscreen(); else kap.requestFullscreen(); };
  /* tanıtım: fuar ekranı için kendi kendine çevrilen katalog; sayfa döner, yapı kurulur, gece olur. Dokununca durur. */
  var ot = $('.k-oto'), oz = 0, os = false, uy = null;
  function dur() { if (!os) return; os = false; clearTimeout(oz); if (uy) { uy.release().catch(function () { }); uy = null; } kap.classList.remove('oto'); ot.setAttribute('aria-pressed', false); ot.textContent = t('Tanıtım'); gc = false; kar = false; gece(); karsi(); }
  function sonra(f, s) { clearTimeout(oz); oz = setTimeout(function () { if (!os) return; if (document.hidden) return sonra(f, 1500); f(); }, s); }
  function tur() { gc = false; kar = false; gece(); karsi(); git(at === son ? 0 : at + 1); sonra(function () { if (S[at].r.length) { kar = true; karsi(); return sonra(gecelik, 5000); } gecelik(); }, 7500); }
  function gecelik() { if (!S[at].g) return sonra(tur, 1500); kar = false; karsi(); gc = true; gece(); sonra(tur, 5000); }
  ot.onclick = function (e) { e.stopPropagation(); if (os) return dur(); os = true; ot.setAttribute('aria-pressed', true); ot.textContent = t('Durdur'); kap.classList.add('oto'); if (!ser.hidden) $('.k-ic').click(); if (document.fullscreenEnabled && !document.fullscreenElement) kap.requestFullscreen().catch(function () { }); sonra(tur, 2500); if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (k) { if (os) uy = k; else k.release(); }).catch(function () { }); };
  ['pointerdown', 'keydown'].forEach(function (n) { addEventListener(n, function (e) { if (os && e.target !== ot) dur(); }, true); });
  document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement) dur(); });
  addEventListener('keydown', function (e) { if (/INPUT|TEXTAREA|SELECT/.test(e.target.nodeName) || e.ctrlKey || e.altKey || e.metaKey) return; var y = { ArrowRight: Y, ArrowLeft: -Y, PageDown: 1, PageUp: -1 }[e.key]; if (y) { e.preventDefault(); git((bekleyen === null ? at : bekleyen) + y); } });
  /* metin sayfasında parmakla kaydırma */
  var x0 = null; sol.addEventListener('touchstart', function (e) { x0 = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true }); sol.addEventListener('touchend', function (e) { if (!x0) return; var dx = e.changedTouches[0].clientX - x0[0], dy = e.changedTouches[0].clientY - x0[1]; x0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.6) git(at + (dx < 0 ? 1 : -1) * Y); });
  var bul = function () { var h = decodeURIComponent(location.hash.slice(1)); return S.findIndex(function (s) { return s.id === h; }); };
  addEventListener('hashchange', function () { var i = bul(); if (i >= 0) git(i); });
  git(Math.max(0, bul())); window.CLK_KATALOG = { git: git, sayfa: function () { return at; }, donuyor: function () { return donen; }, adet: S.length };
})();
