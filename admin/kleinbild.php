<?php
// kleine Version fuer Galerie-Kacheln (laengste Seite 800 px) in bilder/klein/ – das Handy muss sonst beim Scrollen 1600-px-Fotos verkleinern und ruckelt
function kleinbild(string $quelle, string $name): void {
  $wurzel = defined('WURZEL') ? WURZEL : dirname(__DIR__);
  if (!function_exists('imagecreatetruecolor')) return;
  $info = @getimagesize($quelle); if (!$info) return;
  $q = $info[2] === IMAGETYPE_JPEG ? @imagecreatefromjpeg($quelle) : ($info[2] === IMAGETYPE_PNG ? @imagecreatefrompng($quelle) : (function_exists('imagecreatefromwebp') && $info[2] === IMAGETYPE_WEBP ? @imagecreatefromwebp($quelle) : false));
  if (!$q) return;
  $dir = $wurzel . '/bilder/klein'; if (!is_dir($dir)) @mkdir($dir, 0755);
  $f = min(1, 800 / max($info[0], $info[1])); $b = max(1, (int)round($info[0] * $f)); $h = max(1, (int)round($info[1] * $f));
  $art = strtolower(pathinfo($name, PATHINFO_EXTENSION));   // gleicher Dateiname wie das Original, nur im Ordner klein/
  $z = imagecreatetruecolor($b, $h);
  if ($art === 'png' || $art === 'webp') { imagealphablending($z, false); imagesavealpha($z, true); } else { imagefill($z, 0, 0, imagecolorallocate($z, 255, 255, 255)); }
  imagecopyresampled($z, $q, 0, 0, 0, 0, $b, $h, $info[0], $info[1]);
  $ziel = $dir . '/' . $name;
  $ok = $art === 'png' ? imagepng($z, $ziel, 8) : ($art === 'webp' ? (function_exists('imagewebp') && imagewebp($z, $ziel, 80)) : imagejpeg($z, $ziel, 80));
  if ($ok) @chmod($ziel, 0644);
  imagedestroy($q); imagedestroy($z);
}
