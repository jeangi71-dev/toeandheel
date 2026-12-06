<?php
// Bearbeitung der Website Toe & Heel – geschützter Teil auf dem Server.
// Keine Datenbank: Inhalte stehen in ../inhalte.json, Fotos in ../bilder, Berichte in ../medien.
// Das Passwort liegt nur als Prüfwert (Hash) in daten/zugang.php; der Ordner daten/ ist von aussen gesperrt.
declare(strict_types=1);

const WURZEL   = __DIR__ . '/..';
const DATEN    = __DIR__ . '/daten';
const INHALTE  = WURZEL . '/inhalte.json';
const ZUGANG   = DATEN . '/zugang.php';
const STARTCODE = DATEN . '/startcode.txt';
const VERSUCHE = DATEN . '/versuche.json';
const SICHERUNGEN = DATEN . '/sicherungen';
const MAX_FOTO = 8 * 1024 * 1024;      // nach dem Verkleinern im Browser sind Fotos viel kleiner
const MAX_PDF  = 15 * 1024 * 1024;
const MAX_SEITE = 1800;

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');

function antwort(array $d, int $code = 200): void { http_response_code($code); echo json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit; }
function fehler(string $text, int $code = 400): void { antwort(['ok' => false, 'fehler' => $text], $code); }

if (!is_dir(DATEN)) @mkdir(DATEN, 0750, true);
if (!is_dir(SICHERUNGEN)) @mkdir(SICHERUNGEN, 0750, true);

$https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
session_name('th_bearbeiten');
session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $https, 'httponly' => true, 'samesite' => 'Strict']);
session_start();
if (empty($_SESSION['marke'])) $_SESSION['marke'] = bin2hex(random_bytes(24));
// Nach 2 Stunden ohne Tätigkeit automatisch abmelden
if (!empty($_SESSION['drin']) && time() - (int)($_SESSION['zuletzt'] ?? 0) > 7200) { $_SESSION = ['marke' => bin2hex(random_bytes(24))]; session_regenerate_id(true); }
$_SESSION['zuletzt'] = time();

$drin = !empty($_SESSION['drin']);
$aktion = (string)($_GET['aktion'] ?? '');
$post = $_SERVER['REQUEST_METHOD'] === 'POST';
$eingabe = [];
if ($post && stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') === 0) {
  $roh = file_get_contents('php://input', false, null, 0, 2 * 1024 * 1024);
  $eingabe = json_decode($roh ?: '', true);
  if (!is_array($eingabe)) fehler('Die Angaben konnten nicht gelesen werden.');
}

// Schutz vor fremden Seiten: jede Änderung braucht die Marke aus der Sitzung und muss von dieser Adresse kommen.
function pruefeMarke(): void {
  $m = (string)($_SERVER['HTTP_X_MARKE'] ?? '');
  if (!hash_equals((string)$_SESSION['marke'], $m)) fehler('Die Sitzung ist abgelaufen. Bitte die Seite neu laden.', 403);
  $herkunft = (string)($_SERVER['HTTP_ORIGIN'] ?? '');
  if ($herkunft !== '' && parse_url($herkunft, PHP_URL_HOST) !== explode(':', (string)($_SERVER['HTTP_HOST'] ?? ''))[0]) fehler('Nicht erlaubt.', 403);
}

function zugangLesen(): ?string { if (!is_file(ZUGANG)) return null; $z = include ZUGANG; return is_array($z) && !empty($z['hash']) ? (string)$z['hash'] : null; }
function zugangSchreiben(string $passwort): void {
  $inhalt = "<?php return " . var_export(['hash' => password_hash($passwort, PASSWORD_DEFAULT), 'seit' => date('c')], true) . ";\n";
  if (file_put_contents(ZUGANG, $inhalt, LOCK_EX) === false) fehler('Das Passwort konnte nicht gespeichert werden (Schreibrecht fehlt).', 500);
  @chmod(ZUGANG, 0640);
}
function passwortGut(string $p): ?string {
  if (mb_strlen($p) < 10) return 'Das Passwort braucht mindestens 10 Zeichen.';
  if (mb_strlen($p) > 200) return 'Das Passwort ist zu lang.';
  return null;
}

// Sperre gegen Durchprobieren: nach 6 falschen Versuchen 15 Minuten Pause (für alle, da es nur ein Konto gibt).
function versuche(): array { $v = @json_decode((string)@file_get_contents(VERSUCHE), true); $v = is_array($v) ? $v : []; return array_values(array_filter($v, fn($t) => is_int($t) && $t > time() - 900)); }
function gesperrt(): bool { return count(versuche()) >= 6; }
function fehlversuch(): void { $v = versuche(); $v[] = time(); @file_put_contents(VERSUCHE, json_encode($v), LOCK_EX); sleep(1); }
function versucheLeeren(): void { @file_put_contents(VERSUCHE, '[]', LOCK_EX); }

function anmelden(): void { session_regenerate_id(true); $_SESSION['drin'] = true; $_SESSION['marke'] = bin2hex(random_bytes(24)); $_SESSION['zuletzt'] = time(); }

// ---------- Inhalte prüfen: nur bekannte Felder, nur Text, nur erlaubte Dateipfade ----------
function txt($w, int $max): string { $s = is_string($w) ? $w : (is_numeric($w) ? (string)$w : ''); $s = str_replace("\0", '', $s); $s = preg_replace('/\r\n?/', "\n", $s); return trim(mb_substr($s, 0, $max)); }
function form($w): string { return in_array($w, ['bogen', 'eckig'], true) ? $w : ''; }
function bildpfad($w): string { $s = txt($w, 200); return preg_match('~^bilder/[A-Za-z0-9][A-Za-z0-9._-]*\.(jpe?g|png|webp)$~i', $s) && strpos($s, '..') === false && is_file(WURZEL . '/' . $s) ? $s : ''; }
function adresse($w): string {
  $s = txt($w, 600);
  if (preg_match('~^https?://[^\s<>"\']+$~i', $s)) return $s;
  if (preg_match('~^medien/[A-Za-z0-9][A-Za-z0-9._-]*\.(pdf|jpe?g|png|webp)$~i', $s) && strpos($s, '..') === false) return $s;
  return '';
}
function liste($w, int $max): array { return is_array($w) ? array_slice(array_values($w), 0, $max) : []; }

function inhaltePruefen(array $d): array {
  $aus = ['kurse' => [], 'galerie' => [], 'medien' => [], 'texte' => []];
  foreach (liste($d['kurse'] ?? null, 30) as $k) {
    if (!is_array($k)) continue;
    $e = ['gruppe' => txt($k['gruppe'] ?? '', 60), 'titel' => txt($k['titel'] ?? '', 120), 'stufe' => txt($k['stufe'] ?? '', 120), 'tag' => txt($k['tag'] ?? '', 80),
          'zeit' => txt($k['zeit'] ?? '', 80), 'hinweis' => txt($k['hinweis'] ?? '', 300), 'bild' => bildpfad($k['bild'] ?? ''), 'bildtext' => txt($k['bildtext'] ?? '', 200), 'form' => form($k['form'] ?? '')];
    if ($e['titel'] === '') fehler('Bei einem Kurs fehlt der Titel.');
    $aus['kurse'][] = $e;
  }
  foreach (liste($d['galerie'] ?? null, 40) as $a) {
    if (!is_array($a)) continue;
    $e = ['titel' => txt($a['titel'] ?? '', 160), 'text' => txt($a['text'] ?? '', 1500), 'nachweis' => txt($a['nachweis'] ?? '', 200), 'fotos' => []];
    foreach (liste($a['fotos'] ?? null, 200) as $f) {
      if (!is_array($f)) continue;
      $b = bildpfad($f['bild'] ?? ''); if ($b === '') continue;
      $e['fotos'][] = ['bild' => $b, 'beschreibung' => txt($f['beschreibung'] ?? '', 200), 'form' => form($f['form'] ?? '')];
    }
    if ($e['titel'] === '' && !$e['fotos']) continue;
    $aus['galerie'][] = $e;
  }
  foreach (liste($d['medien'] ?? null, 60) as $m) {
    if (!is_array($m)) continue;
    $e = ['medium' => txt($m['medium'] ?? '', 120), 'titel' => txt($m['titel'] ?? '', 200), 'datum' => txt($m['datum'] ?? '', 60), 'adresse' => adresse($m['adresse'] ?? '')];
    if ($e['medium'] === '') fehler('Bei einem Medienbericht fehlt der Name der Zeitung oder des Senders.');
    if ($e['adresse'] === '') fehler('Bei «' . $e['medium'] . '» fehlt der Link oder die Datei zum Bericht.');
    $aus['medien'][] = $e;
  }
  if (is_array($d['texte'] ?? null)) {
    foreach ($d['texte'] as $schluessel => $wert) {
      if (!is_string($schluessel) || !preg_match('/^[a-z][a-z0-9_]{1,40}$/', $schluessel) || count($aus['texte']) >= 300) continue;
      $aus['texte'][$schluessel] = txt($wert, 4000);
    }
  }
  return $aus;
}

require_once __DIR__ . '/kleinbild.php';
function dateiname(string $vorsatz, string $endung): string { return $vorsatz . '-' . date('Ymd-His') . '-' . bin2hex(random_bytes(3)) . '.' . $endung; }

// ---------- Abläufe ----------
switch ($aktion) {

  case 'stand':
    antwort(['ok' => true, 'eingerichtet' => zugangLesen() !== null, 'drin' => $drin, 'marke' => $_SESSION['marke']]);

  case 'einrichten':   // Erstes Passwort festlegen – nur mit dem einmaligen Startcode
    if (!$post) fehler('Nicht erlaubt.', 405); pruefeMarke();
    if (zugangLesen() !== null) fehler('Die Bearbeitung ist bereits eingerichtet.');
    if (gesperrt()) fehler('Zu viele Versuche. Bitte in 15 Minuten nochmals probieren.', 429);
    $code = is_file(STARTCODE) ? trim((string)file_get_contents(STARTCODE)) : '';
    if ($code === '' || !hash_equals($code, trim((string)($eingabe['startcode'] ?? '')))) { fehlversuch(); fehler('Der Startcode stimmt nicht.', 403); }
    $p = (string)($eingabe['passwort'] ?? ''); if ($f = passwortGut($p)) fehler($f);
    zugangSchreiben($p); @unlink(STARTCODE); versucheLeeren(); anmelden();
    antwort(['ok' => true, 'marke' => $_SESSION['marke']]);

  case 'anmelden':
    if (!$post) fehler('Nicht erlaubt.', 405); pruefeMarke();
    if (gesperrt()) fehler('Zu viele falsche Versuche. Bitte in 15 Minuten nochmals probieren.', 429);
    $hash = zugangLesen(); if ($hash === null) fehler('Die Bearbeitung ist noch nicht eingerichtet.');
    if (!password_verify((string)($eingabe['passwort'] ?? ''), $hash)) { fehlversuch(); fehler('Das Passwort stimmt nicht.', 403); }
    versucheLeeren(); anmelden();
    antwort(['ok' => true, 'marke' => $_SESSION['marke']]);

  case 'abmelden':
    if (!$post) fehler('Nicht erlaubt.', 405); pruefeMarke();
    $_SESSION = []; session_regenerate_id(true); $_SESSION['marke'] = bin2hex(random_bytes(24));
    antwort(['ok' => true, 'marke' => $_SESSION['marke']]);
}

if (!$drin) fehler('Bitte zuerst anmelden.', 401);

switch ($aktion) {

  case 'laden':
    $d = json_decode((string)@file_get_contents(INHALTE), true);
    antwort(['ok' => true, 'inhalte' => is_array($d) ? $d : new stdClass(), 'schreibbar' => is_writable(INHALTE) && is_writable(WURZEL . '/bilder')]);

  case 'speichern':
    if (!$post) fehler('Nicht erlaubt.', 405); pruefeMarke();
    if (!is_array($eingabe['inhalte'] ?? null)) fehler('Es wurden keine Inhalte übermittelt.');
    $neu = inhaltePruefen($eingabe['inhalte']);
    // Texte, die diese Bearbeitung nicht kennt, bleiben erhalten
    $alt = json_decode((string)@file_get_contents(INHALTE), true);
    if (is_array($alt['texte'] ?? null)) $neu['texte'] += array_filter($alt['texte'], 'is_string');
    $json = json_encode($neu, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($json === false) fehler('Die Inhalte konnten nicht gespeichert werden.', 500);
    if (is_file(INHALTE)) {
      @copy(INHALTE, SICHERUNGEN . '/inhalte-' . date('Ymd-His') . '.json');
      $alte = glob(SICHERUNGEN . '/inhalte-*.json') ?: []; sort($alte);
      foreach (array_slice($alte, 0, max(0, count($alte) - 40)) as $weg) @unlink($weg);   // die letzten 40 Stände behalten
    }
    $tmp = INHALTE . '.neu';
    if (file_put_contents($tmp, $json . "\n", LOCK_EX) === false || !rename($tmp, INHALTE)) fehler('Speichern nicht möglich (Schreibrecht fehlt).', 500);
    antwort(['ok' => true, 'inhalte' => $neu]);

  case 'hochladen':    // Foto (im Browser bereits verkleinert) oder Bericht als PDF
    if (!$post) fehler('Nicht erlaubt.', 405); pruefeMarke();
    $d = $_FILES['datei'] ?? null;
    if (!is_array($d) || ($d['error'] ?? 1) !== UPLOAD_ERR_OK || !is_uploaded_file($d['tmp_name'])) fehler('Die Datei ist nicht angekommen. Ist sie vielleicht zu gross?');
    $kopf = (string)file_get_contents($d['tmp_name'], false, null, 0, 8);
    if (strncmp($kopf, '%PDF-', 5) === 0) {
      if ($d['size'] > MAX_PDF) fehler('Die PDF-Datei ist zu gross (höchstens 15 MB).');
      $name = dateiname('bericht', 'pdf');
      if (!move_uploaded_file($d['tmp_name'], WURZEL . '/medien/' . $name)) fehler('Die Datei konnte nicht gespeichert werden.', 500);
      @chmod(WURZEL . '/medien/' . $name, 0644);
      antwort(['ok' => true, 'pfad' => 'medien/' . $name]);
    }
    if ($d['size'] > MAX_FOTO) fehler('Das Foto ist zu gross.');
    $info = @getimagesize($d['tmp_name']);
    $arten = [IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png', IMAGETYPE_WEBP => 'webp'];
    if (!$info || !isset($arten[$info[2]])) fehler('Bitte ein Foto (JPG, PNG oder WebP) oder ein PDF wählen.');
    if ($info[0] > 12000 || $info[1] > 12000) fehler('Das Foto hat zu viele Bildpunkte.');
    $endung = $arten[$info[2]]; $name = dateiname('foto', $endung === 'png' ? 'png' : 'jpg'); $ziel = WURZEL . '/bilder/' . $name;
    $fertig = false;
    if (function_exists('imagecreatetruecolor')) {    // neu abspeichern: entfernt versteckte Zusätze und begrenzt die Grösse
      $q = $info[2] === IMAGETYPE_JPEG ? @imagecreatefromjpeg($d['tmp_name']) : ($info[2] === IMAGETYPE_PNG ? @imagecreatefrompng($d['tmp_name']) : (function_exists('imagecreatefromwebp') ? @imagecreatefromwebp($d['tmp_name']) : false));
      if ($q) {
        $f = min(1, MAX_SEITE / max($info[0], $info[1])); $b = max(1, (int)round($info[0] * $f)); $h = max(1, (int)round($info[1] * $f));
        $z = imagecreatetruecolor($b, $h);
        if ($endung === 'png') { imagealphablending($z, false); imagesavealpha($z, true); } else { imagefill($z, 0, 0, imagecolorallocate($z, 255, 255, 255)); }
        imagecopyresampled($z, $q, 0, 0, 0, 0, $b, $h, $info[0], $info[1]);
        $fertig = $endung === 'png' ? imagepng($z, $ziel, 8) : imagejpeg($z, $ziel, 84);
        imagedestroy($q); imagedestroy($z);
      }
    }
    if (!$fertig) {
      if ($endung === 'webp') { $name = preg_replace('/\.jpg$/', '.webp', $name); $ziel = WURZEL . '/bilder/' . $name; }
      if (!move_uploaded_file($d['tmp_name'], $ziel)) fehler('Das Foto konnte nicht gespeichert werden.', 500);
    }
    @chmod($ziel, 0644);
    kleinbild($ziel, $name);
    antwort(['ok' => true, 'pfad' => 'bilder/' . $name]);

  case 'passwort':
    if (!$post) fehler('Nicht erlaubt.', 405); pruefeMarke();
    if (gesperrt()) fehler('Zu viele falsche Versuche. Bitte in 15 Minuten nochmals probieren.', 429);
    if (!password_verify((string)($eingabe['alt'] ?? ''), (string)zugangLesen())) { fehlversuch(); fehler('Das bisherige Passwort stimmt nicht.', 403); }
    $p = (string)($eingabe['neu'] ?? ''); if ($f = passwortGut($p)) fehler($f);
    zugangSchreiben($p); anmelden();
    antwort(['ok' => true, 'marke' => $_SESSION['marke']]);
}

fehler('Unbekannter Ablauf.', 404);
