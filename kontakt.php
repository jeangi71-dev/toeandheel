<?php
// Kontaktformular: schickt die Anfrage direkt per E-Mail an den Verein (kein E-Mail-Programm noetig).
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function antwort(int $code, array $daten): void { http_response_code($code); echo json_encode($daten, JSON_UNESCAPED_UNICODE); exit; }
function zeile(string $s, int $max): string { return mb_substr(trim(preg_replace('/[\r\n\t]+/', ' ', $s)), 0, $max); }

if ($_SERVER['REQUEST_METHOD'] !== 'POST') antwort(405, ['ok' => false, 'fehler' => 'Nur POST']);

// Lockfeld gegen Spam-Roboter: Menschen sehen es nicht und lassen es leer
if (!empty($_POST['website'])) antwort(200, ['ok' => true]);

$name      = zeile($_POST['Name'] ?? '', 100);
$erreichbar= zeile($_POST['Erreichbar unter'] ?? '', 150);
$anliegen  = zeile($_POST['Anliegen'] ?? '', 50);
$nachricht = mb_substr(trim($_POST['Nachricht'] ?? ''), 0, 5000);
if ($name === '' || $erreichbar === '') antwort(400, ['ok' => false, 'fehler' => 'Bitte Name und Telefon oder E-Mail angeben.']);

// Einfache Bremse: hoechstens 5 Anfragen pro 10 Minuten je Adresse
$ordner = __DIR__ . '/admin/daten';
if (is_dir($ordner)) {
  $datei = $ordner . '/kontakt-bremse.json';
  $liste = is_file($datei) ? (json_decode((string)file_get_contents($datei), true) ?: []) : [];
  $ip = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . 'toeandheel');
  $jetzt = time();
  foreach ($liste as $k => $zeiten) { $liste[$k] = array_values(array_filter($zeiten, fn($t) => $t > $jetzt - 600)); if (!$liste[$k]) unset($liste[$k]); }
  if (count($liste[$ip] ?? []) >= 5) antwort(429, ['ok' => false, 'fehler' => 'Zu viele Anfragen. Bitte später nochmals versuchen.']);
  $liste[$ip][] = $jetzt;
  @file_put_contents($datei, json_encode($liste), LOCK_EX);
}

// Empfaenger: E-Mail-Adresse aus den Inhalten (Bearbeitungs-Oberflaeche), sonst die bekannte Vereinsadresse
$an = 'toeandheel@gmx.ch';
$inhalte = @json_decode((string)@file_get_contents(__DIR__ . '/inhalte.json'), true);
if (is_array($inhalte)) {
  array_walk_recursive($inhalte, function ($wert, $schluessel) use (&$an) {
    if ($schluessel === 'kontakt_mail' && is_string($wert) && filter_var(trim($wert), FILTER_VALIDATE_EMAIL)) $an = trim($wert);
  });
}

$betreff = 'Anfrage über toeandheel.ch: ' . ($anliegen ?: 'Kontakt') . ' – ' . $name;
$text = "Neue Anfrage über das Kontaktformular auf toeandheel.ch\n\n"
      . "Name: $name\nErreichbar unter: $erreichbar\nAnliegen: $anliegen\n\n"
      . ($nachricht !== '' ? "Nachricht:\n$nachricht\n" : "(keine Nachricht)\n");

$kopf = [
  'From: =?UTF-8?B?' . base64_encode('Toe & Heel Webseite') . '?= <webseite@toeandheel.ch>',
  'MIME-Version: 1.0',
  'Content-Type: text/plain; charset=UTF-8',
  'Content-Transfer-Encoding: 8bit',
];
if (filter_var($erreichbar, FILTER_VALIDATE_EMAIL)) $kopf[] = 'Reply-To: ' . $erreichbar;

$ok = mail($an, '=?UTF-8?B?' . base64_encode($betreff) . '?=', $text, implode("\r\n", $kopf), '-f webseite@toeandheel.ch');
if (!$ok) antwort(500, ['ok' => false, 'fehler' => 'Senden hat nicht geklappt.']);
antwort(200, ['ok' => true]);
