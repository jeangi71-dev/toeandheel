<?php
// Einmalig auf dem Server ausfuehren (nur Kommandozeile): php admin/kleinbilder.php
// erstellt fuer alle Fotos in bilder/ die kleine Version in bilder/klein/ (laengste Seite 800 px), falls sie noch fehlt.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require __DIR__ . '/kleinbild.php';
$wurzel = dirname(__DIR__); $n = 0;
foreach (glob($wurzel . '/bilder/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', GLOB_BRACE) as $datei) {
  $name = basename($datei);
  if (preg_match('/^logo/i', $name) || is_file($wurzel . '/bilder/klein/' . $name)) continue;
  kleinbild($datei, $name); $n++;
}
echo "$n kleine Bilder erstellt
";
