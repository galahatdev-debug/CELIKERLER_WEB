<?php
/* Çelikerler yönetim ve iletişim servisi. PHP 7.4+. Gizli veriler veri/*.php içinde durur, dışarıdan okunamaz. */
declare(strict_types=1);
ini_set('display_errors', '0');
date_default_timezone_set('Europe/Istanbul');
const KOK = __DIR__, VERI = __DIR__ . '/veri', KORUMA = "<?php exit; ?>\n";
const DOSYA_TUR = '/\.(dwg|dxf|ifc|step|stp|pdf|zip|rar|7z|png|jpe?g|webp|docx?|xlsx?)$/i';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function cevap(array $v, int $kod = 200): void { http_response_code($kod); echo json_encode($v, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE); exit; }
function hata(string $m, int $kod = 400): void { cevap(['ok' => false, 'hata' => $m], $kod); }
function metin($v, int $uz): string { return is_string($v) ? mb_substr(trim(str_replace("\0", '', $v)), 0, $uz) : ''; }

function yaz(string $yol, string $icerik): void {
    $g = $yol . '.' . bin2hex(random_bytes(4)) . '.gecici.php';
    if (file_put_contents($g, $icerik) !== strlen($icerik) || !rename($g, $yol)) { @unlink($g); hata('Sunucu bu klasöre yazamıyor. Klasör izinlerini kontrol edin: ' . basename(dirname($yol)), 500); }
    if (function_exists('opcache_invalidate')) @opcache_invalidate($yol, true);
}
function oku(string $ad, array $yok = []): array {
    $s = @file_get_contents(VERI . "/$ad.php"); if ($s === false) return $yok;
    $p = strpos($s, "\n"); $v = $p === false ? null : json_decode(substr($s, $p + 1), true);
    return is_array($v) ? $v : $yok;
}
/* Kilit altında oku, değiştir, yaz: iki istek birbirinin kaydını silmesin */
function degistir(string $ad, callable $f) {
    $k = fopen(VERI . '/kilit.php', 'c'); if (!$k || !flock($k, LOCK_EX)) hata('Sunucu bu klasöre yazamıyor. Klasör izinlerini kontrol edin: veri', 500);
    $v = oku($ad); $r = $f($v); yaz(VERI . "/$ad.php", KORUMA . json_encode($v, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT | JSON_INVALID_UTF8_SUBSTITUTE));
    flock($k, LOCK_UN); fclose($k); return $r;
}
/* Aynı adresten kısa sürede çok istek gelirse durdur */
function sinir(string $tur, int $en, int $sn, bool $say = true): bool {
    $a = $tur . ':' . substr(hash('sha256', $_SERVER['REMOTE_ADDR'] ?? ''), 0, 16);
    if (!$say) { $v = oku('sinir'); return count(array_filter($v[$a] ?? [], fn($t) => $t > time() - $sn)) >= $en; }
    return degistir('sinir', function (&$v) use ($a, $en) {
        foreach ($v as $k => $l) { $v[$k] = array_values(array_filter($l, fn($t) => $t > time() - 3600)); if (!$v[$k]) unset($v[$k]); }
        $v[$a][] = time(); return count($v[$a]) > $en;
    });
}
function telegram(array $a, string $m): bool {
    if (!function_exists('curl_init')) return false;
    $c = curl_init('https://api.telegram.org/bot' . $a['token'] . '/sendMessage');
    curl_setopt_array($c, [CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 12, CURLOPT_POSTFIELDS => ['chat_id' => $a['chat'], 'text' => mb_substr($m, 0, 4000)]]);
    $r = json_decode((string) curl_exec($c), true); if (empty($r['ok'])) error_log('CLK Telegram gonderilemedi: ' . ($r['description'] ?? curl_error($c))); curl_close($c); return !empty($r['ok']);
}
function telegramDosya(array $a, string $yol, string $ad): void {
    if (!function_exists('curl_init')) return;
    $c = curl_init('https://api.telegram.org/bot' . $a['token'] . '/sendDocument');
    curl_setopt_array($c, [CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 40, CURLOPT_POSTFIELDS => ['chat_id' => $a['chat'], 'document' => new CURLFile($yol, 'application/octet-stream', $ad)]]);
    $r = json_decode((string) curl_exec($c), true); if (empty($r['ok'])) error_log('CLK Telegram dosya gonderilemedi: ' . ($r['description'] ?? curl_error($c))); curl_close($c);
}
function posta(string $kime, string $konu, string $m, string $yanit = ''): bool {
    $h = preg_replace('/^www\.|:\d+$/', '', preg_replace('/[^a-z0-9.:-]/i', '', $_SERVER['HTTP_HOST'] ?? 'celikerler.com'));
    $b = ['From' => "Celikerler Web <web@$h>", 'MIME-Version' => '1.0', 'Content-Type' => 'text/plain; charset=UTF-8', 'Content-Transfer-Encoding' => 'base64'];
    if ($yanit !== '') $b['Reply-To'] = $yanit;
    return @mail($kime, '=?UTF-8?B?' . base64_encode($konu) . '?=', chunk_split(base64_encode($m)), $b);
}
function ayarGoster(array $a): array { /* bot anahtarı tarayıcıya hiç gönderilmez */
    return ['kullanici' => $a['kullanici'] ?? '', 'postalar' => $a['postalar'] ?? [], 'telegram' => array_map(fn($t) => ['ad' => $t['ad'], 'chat' => $t['chat'], 'token' => '', 'var' => true], $a['telegram'] ?? [])];
}
function ozet(string $s, string $tuz, int $tur): string { return hash_pbkdf2('sha256', $s, $tuz, $tur); }
function yedekler(): array { $l = array_map('basename', glob(VERI . '/yedek/site_data-*.js') ?: []); rsort($l); return $l; }

$is = (string) ($_GET['is'] ?? '');
$post = ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST';
if ($post && ($_SERVER['HTTP_X_CLK'] ?? '') !== '1') hata('Geçersiz istek.', 403);
if ($post && empty($_POST) && empty($_FILES) && (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 0 && strpos($_SERVER['CONTENT_TYPE'] ?? '', 'multipart/') === 0) hata('Dosyalar çok büyük.', 413);

/* ---------- herkese açık: iletişim formu ---------- */
if ($is === 'mesaj' && $post) {
    if (metin($_POST['web'] ?? '', 50) !== '') cevap(['ok' => true]); /* robot tuzağı */
    $m = ['no' => bin2hex(random_bytes(6)), 'tarih' => date('Y-m-d H:i'), 'okundu' => false, 'ad' => metin($_POST['ad'] ?? '', 120), 'telefon' => metin($_POST['telefon'] ?? '', 40), 'eposta' => metin($_POST['eposta'] ?? '', 160), 'konu' => metin($_POST['konu'] ?? '', 120), 'mesaj' => metin($_POST['mesaj'] ?? '', 5000), 'dosyalar' => []];
    if ($m['ad'] === '' || $m['telefon'] === '' || $m['mesaj'] === '' || !filter_var($m['eposta'], FILTER_VALIDATE_EMAIL)) hata('Lütfen işaretli alanları kontrol edin.');
    if (sinir('mesaj', 5, 600, false)) hata('Çok fazla mesaj gönderildi. Lütfen biraz sonra tekrar deneyin.', 429);
    sinir('mesaj', 5, 600);
    $f = $_FILES['dosya'] ?? null; $top = 0; $gecerli = [];
    if ($f && is_array($f['name'])) foreach ($f['name'] as $i => $ad) {
        if ($f['error'][$i] === UPLOAD_ERR_NO_FILE) continue;
        if ($f['error'][$i] !== UPLOAD_ERR_OK || ($top += $f['size'][$i]) > 20e6) hata('Dosyalar çok büyük.', 413);
        $ad = mb_substr(preg_replace('/[\x00-\x1f\/\\\\:*?"<>|]+/u', '_', (string) $ad) ?? 'dosya', -120);
        if (!preg_match(DOSYA_TUR, $ad) || count($gecerli) >= 12) hata('bu dosya türü kabul edilmiyor');
        $gecerli[] = [$f['tmp_name'][$i], $ad, $f['size'][$i]];
    }
    foreach ($gecerli as [$tmp, $ad, $boy]) { $k = bin2hex(random_bytes(16)); if (!move_uploaded_file($tmp, VERI . "/ekler/$k.dat")) hata('Sunucu bu klasöre yazamıyor. Klasör izinlerini kontrol edin: ekler', 500); $m['dosyalar'][] = ['k' => $k, 'ad' => $ad, 'boy' => $boy]; }
    degistir('mesajlar', function (&$v) use ($m) { array_unshift($v, $m); $v = array_slice($v, 0, 2000); });
    /* Mesaj artık kayıtlı. Ziyaretçiyi bekletmeden cevap ver, bildirimleri sonra yolla. */
    echo json_encode(['ok' => true]); ignore_user_abort(true); set_time_limit(180);
    if (function_exists('litespeed_finish_request')) litespeed_finish_request(); elseif (function_exists('fastcgi_finish_request')) fastcgi_finish_request();
    $y = "Yeni teklif / iletişim mesajı\n\nAd Soyad: {$m['ad']}\nTelefon: {$m['telefon']}\nE-posta: {$m['eposta']}\nKonu: {$m['konu']}\nTarih: {$m['tarih']}\n" . ($m['dosyalar'] ? 'Dosyalar: ' . implode(', ', array_column($m['dosyalar'], 'ad')) . "\n" : '') . "\n{$m['mesaj']}";
    $a = oku('ayar');
    foreach ($a['postalar'] ?? [] as $p) posta($p['adres'], 'Web sitesi: ' . $m['ad'], $y . ($m['dosyalar'] ? "\n\nDosyalar yönetim panelinde." : ''), $m['eposta']);
    foreach ($a['telegram'] ?? [] as $t) if (telegram($t, $y)) foreach ($m['dosyalar'] as $d) telegramDosya($t, VERI . "/ekler/{$d['k']}.dat", $d['ad']);
    exit;
}

/* ---------- oturum ---------- */
session_name('clkyonetim');
session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'httponly' => true, 'samesite' => 'Strict', 'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off']);
session_start();
$a = oku('ayar');
$giris = !empty($_SESSION['clk']) && isset($a['ozet']) && hash_equals($_SESSION['clk'], hash('sha256', $a['ozet'])) && ($_SESSION['son'] ?? 0) > time() - 7200;
if ($giris) $_SESSION['son'] = time();
if ($is === 'durum') cevap(['ok' => true, 'giris' => $giris]);
if ($is === 'giris' && $post) {
    if (sinir('giris', 8, 900, false)) hata('Çok fazla yanlış deneme. 15 dakika sonra tekrar deneyin.', 429);
    if (!isset($a['ozet'])) hata('Ayar dosyası okunamadı: veri/ayar.php', 500);
    $h = ozet((string) ($_POST['sifre'] ?? ''), $a['tuz'], (int) $a['tur']);
    if (!hash_equals($a['ozet'], $h) || !hash_equals($a['kullanici'], (string) ($_POST['kullanici'] ?? ''))) { sinir('giris', 8, 900); hata('Kullanıcı adı veya şifre yanlış.', 401); }
    session_regenerate_id(true); $_SESSION['clk'] = hash('sha256', $a['ozet']); $_SESSION['son'] = time(); cevap(['ok' => true]);
}
if ($is === 'cikis' && $post) { $_SESSION = []; session_destroy(); cevap(['ok' => true]); }
if (!$giris) hata('Oturum kapalı. Yeniden giriş yapın.', 401);
session_write_close();

/* ---------- yalnız yönetici ---------- */
if ($is === 'oku') cevap(['ok' => true, 'ayar' => ayarGoster($a), 'mesajlar' => oku('mesajlar'), 'yedekler' => yedekler()]);
if ($is === 'yedek') { $n = (string) ($_GET['ad'] ?? ''); if (!in_array($n, yedekler(), true)) hata('Yedek bulunamadı.', 404); cevap(['ok' => true, 'icerik' => file_get_contents(VERI . "/yedek/$n")]); }
if ($is === 'ek') {
    $k = (string) ($_GET['k'] ?? ''); if (!preg_match('/^[a-f0-9]{32}$/', $k) || !is_file(VERI . "/ekler/$k.dat")) hata('Dosya bulunamadı.', 404);
    $ad = 'dosya'; foreach (oku('mesajlar') as $m) foreach ($m['dosyalar'] as $d) if ($d['k'] === $k) $ad = $d['ad'];
    header('Content-Type: application/octet-stream'); header("Content-Disposition: attachment; filename*=UTF-8''" . rawurlencode($ad)); header('Content-Length: ' . filesize(VERI . "/ekler/$k.dat")); readfile(VERI . "/ekler/$k.dat"); exit;
}
if (!$post) hata('Bilinmeyen istek.', 404);

if ($is === 'kaydet') {
    $d = json_decode((string) ($_POST['veri'] ?? ''), true);
    foreach (['site', 'sayilar', 'projeler', 'haberler', 'makineler', 'ulkeler', 'medya'] as $k) if (!is_array($d[$k] ?? null)) hata('Eksik veri, kayıt yapılmadı.');
    if (!count($d['projeler'])) hata('Proje listesi boş, kayıt yapılmadı.');
    foreach (array_merge($d['projeler'], $d['haberler']) as $p) if (!preg_match('/^[a-z0-9-]{1,80}$/', (string) ($p['id'] ?? ''))) hata('Geçersiz proje veya haber adı.');
    $yol = KOK . '/site_data.js';
    $eski = @file_get_contents($yol); if ($eski !== false) { yaz(VERI . '/yedek/site_data-' . (new DateTime())->format('Ymd-His-v') . '.js', $eski); foreach (array_slice(yedekler(), 40) as $x) @unlink(VERI . "/yedek/$x"); }
    yaz($yol, "/* Çelikerler site verisi. Yönetim paneli bu dosyayı kendisi yazar. */\nwindow.CLK_DATA = " . json_encode($d, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT | JSON_HEX_TAG | JSON_INVALID_UTF8_SUBSTITUTE) . ";\n");
    @chmod($yol, 0644); cevap(['ok' => true, 'yedekler' => yedekler()]);
}
if ($is === 'resim') {
    $id = (string) ($_POST['id'] ?? ''); $ad = (string) ($_POST['ad'] ?? ''); $f = $_FILES['dosya'] ?? null;
    if (!preg_match('/^[a-z0-9-]{1,80}$/', $id) || !preg_match('/^[a-z0-9]{1,30}-[sl]$/', $ad)) hata('Geçersiz resim adı.');
    if (!$f || $f['error'] !== UPLOAD_ERR_OK || $f['size'] > 8e6 || !in_array(@getimagesize($f['tmp_name'])[2] ?? 0, [IMAGETYPE_WEBP, IMAGETYPE_JPEG, IMAGETYPE_PNG], true)) hata('Resim yüklenemedi.');
    $k = KOK . "/projeler_data/$id"; if (!is_dir($k) && !@mkdir($k, 0755, true) || !move_uploaded_file($f['tmp_name'], "$k/$ad.webp")) hata('Sunucu bu klasöre yazamıyor. Klasör izinlerini kontrol edin: projeler_data', 500);
    @chmod("$k/$ad.webp", 0644); cevap(['ok' => true]);
}
if ($is === 'katalog') {
    $f = $_FILES['dosya'] ?? null; if (!$f || $f['error'] !== UPLOAD_ERR_OK) hata('Dosya yüklenemedi. Sunucunun yükleme sınırını aşıyor olabilir.', 413);
    if ((string) file_get_contents($f['tmp_name'], false, null, 0, 5) !== '%PDF-') hata('Yalnız PDF yüklenebilir.');
    $ad = 'katalog-' . date('Ymd-His') . '.pdf'; $k = KOK . '/assets/medya'; if (!is_dir($k) && !@mkdir($k, 0755, true) || !move_uploaded_file($f['tmp_name'], "$k/$ad")) hata('Sunucu bu klasöre yazamıyor. Klasör izinlerini kontrol edin: assets/medya', 500);
    @chmod("$k/$ad", 0644); cevap(['ok' => true, 'url' => "assets/medya/$ad"]);
}
if ($is === 'ayar') {
    $y = json_decode((string) ($_POST['veri'] ?? ''), true); if (!is_array($y['telegram'] ?? null) || !is_array($y['postalar'] ?? null)) hata('Eksik veri, kayıt yapılmadı.');
    $r = degistir('ayar', function (&$v) use ($y) {
        if (!isset($v['ozet'])) return 'Ayar dosyası okunamadı: veri/ayar.php';
        $es = []; foreach ($v['telegram'] ?? [] as $t) $es[$t['chat']] = $t['token']; $tg = []; $ps = [];
        foreach ($y['telegram'] as $t) { $c = metin($t['chat'] ?? '', 40); $k = metin($t['token'] ?? '', 100) ?: ($es[metin($t['eski'] ?? $c, 40)] ?? ''); if (!preg_match('/^-?\d{3,20}$/', $c) || !preg_match('/^\d{5,15}:[\w-]{20,}$/', $k)) return 'Telegram bilgisi hatalı: ' . metin($t['ad'] ?? '', 80); $tg[] = ['ad' => metin($t['ad'] ?? '', 80), 'chat' => $c, 'token' => $k]; }
        foreach ($y['postalar'] as $p) { $e = metin($p['adres'] ?? '', 160); if (!filter_var($e, FILTER_VALIDATE_EMAIL)) return 'E-posta adresi hatalı: ' . $e; $ps[] = ['ad' => metin($p['ad'] ?? '', 80), 'adres' => $e]; }
        $v['telegram'] = $tg; $v['postalar'] = $ps; return null;
    });
    if ($r) hata($r); cevap(['ok' => true, 'ayar' => ayarGoster(oku('ayar'))]);
}
if ($is === 'dene') {
    $m = 'Çelikerler yönetim paneli: bu bir deneme bildirimidir.'; $n = (int) ($_POST['sira'] ?? -1);
    if (($_POST['tur'] ?? '') === 'telegram') $ok = isset($a['telegram'][$n]) && telegram($a['telegram'][$n], $m); else $ok = isset($a['postalar'][$n]) && posta($a['postalar'][$n]['adres'], 'Çelikerler deneme', $m);
    $ok ? cevap(['ok' => true]) : hata('Bildirim gönderilemedi. Bilgileri kontrol edin.', 502);
}
if ($is === 'mesaj-durum') {
    $no = (string) ($_POST['no'] ?? ''); $sil = ($_POST['sil'] ?? '') === '1'; $ok = ($_POST['okundu'] ?? '1') === '1';
    $ek = degistir('mesajlar', function (&$v) use ($no, $sil, $ok) { $ek = []; foreach ($v as $i => $m) if ($m['no'] === $no) { if ($sil) { $ek = $m['dosyalar']; unset($v[$i]); } else $v[$i]['okundu'] = $ok; } $v = array_values($v); return $ek; });
    foreach ($ek as $d) if (preg_match('/^[a-f0-9]{32}$/', $d['k'])) @unlink(VERI . "/ekler/{$d['k']}.dat");
    cevap(['ok' => true]);
}
if ($is === 'sifre') {
    $yeni = (string) ($_POST['yeni'] ?? ''); $kul = metin($_POST['kullanici'] ?? '', 60); if (mb_strlen($yeni) < 10 || $kul === '') hata('Yeni şifre en az 10 karakter olmalı.');
    if (!hash_equals($a['ozet'], ozet((string) ($_POST['eski'] ?? ''), $a['tuz'], (int) $a['tur']))) hata('Şu anki şifre yanlış.', 403);
    degistir('ayar', function (&$v) use ($yeni, $kul) { if (!isset($v['ozet'])) return; $v['kullanici'] = $kul; $v['tuz'] = bin2hex(random_bytes(16)); $v['tur'] = 210000; $v['ozet'] = ozet($yeni, $v['tuz'], 210000); });
    cevap(['ok' => true]);
}
hata('Bilinmeyen istek.', 404);
