# Toe & Heel Hergiswil – Website (toeandheel.ch)

- Neubau der Vereins-Website (vorher Jimdo, Mitgliedschaft gekündigt). Gewählte Gestaltung: Variante C «Showtime» (Nachtblau, Tomatenrot, Senfgelb, Creme; Bebas Neue + Archivo; Bögen, Sterne, Laufband). Stand 23.11.2026.
- Reine statische Seite ohne Baukasten: index.html (alles auf einer Seite), impressum.html, datenschutz.html, styles.css, script.js. Keine Bibliotheken, keine Cookies, keine Auswertung, keine Fremd-Schriften (Schriften liegen in schrift/). Why: läuft bei jedem Anbieter, kein Cookie-Hinweis nötig.
- Bilder in bilder/ (b01 = Logo, b14–b27 Show 2025 von Martin Ziegler PHOTO, b28–b30 Tanzfestival von Roberto Conciatori – Bildnachweis nie entfernen). Medienberichte als Dateien in medien/.
- Inhalte stammen wörtlich von der alten Seite; nichts erfinden (keine Preise, Zitate, Zahlen).
- Kontaktformular öffnet das E-Mail-Programm (mailto), es gibt keinen Server.
- Offen: Anbieter für die neue Seite und Umzug der Adresse toeandheel.ch; Zeit Irischer Stepptanz (alte Seite nennt 19.15 und 19.10 Uhr).
- Bildschirmfotos zur Prüfung: Chrome ohne Fenster mit --force-prefers-reduced-motion, sonst bleiben Einblend-Effekte unsichtbar.

## Stand 23.11.2026 (Abend)
- Online zur Ansicht (GitHub Pages, Projekt jeangi71-dev/toeandheel): Startseite = «Showtime» (index.html + styles.css), zweite Variante «Bühne im Scheinwerferlicht» = buehne.html + buehne.css (noindex). Beide teilen script.js, Bilder, Ton. Welche Variante die Startseite wird, ist noch nicht entschieden. logo-vorschau.html ist nur eine Auswahlhilfe für Logo-Bewegungen.
- Nach jeder Änderung an styles.css, buehne.css oder script.js die Versionsnummer im Link (?v=…) in den HTML-Dateien erhöhen, sonst zeigt der Browser die alte Fassung.
- Logo: bilder/logo.png (rund freigestellt aus dem Vereinslogo, 1:1, nicht neu zeichnen). In der Kopfzeile wächst es beim Darüberfahren und zeigt zufällig eine von elf Bewegungen (Nummern 2–12 aus logo-vorschau.html; Klassen bw-… in beiden CSS, Auswahl in script.js). Der Effekt hängt an der Klasse «aktiv» am Logo-Link, nicht an :hover – am Handy setzt das Skript sie nach dem Antippen für 2 Sekunden, sonst bleibt das Logo gross stehen. Der «Stepp-Kipper» wurde auf Wunsch entfernt – nicht wieder einbauen.
- Logo-Ton: ton/steppen4.wav = vom Kunden gewählter Ausschnitt (ab Sekunde 3,685, 1,55 s) aus der Aufnahme «tap dance practice» (Freesound-Gemeinschaft). Kein künstlich erzeugter Ton. Browser spielen ihn erst nach dem ersten Klick auf die Seite.
- Bühnen-Variante, Wünsche des Kunden: Lichtkegel nur im Kopf und immer mit sichtbarem Scheinwerfer (Traverse); keine Kegel «aus dem Nichts», keine gezeichneten Lichtpunkte, keine Lichtflecken. Weiche Ränder nur über conic-gradient (clip-path + blur ergibt harte Kanten). Kein kräftiges Gelb, kein Türkis; Farbfamilie Aubergine/Violett/Magenta/Rosé mit Champagner-Gold als Akzent. Abschnitte gehen fliessend ineinander über (jeder beginnt mit der Endfarbe des vorherigen). Grössen richten sich nach Breite und Höhe des Bildschirms.
- Kontakt-Titel heisst «Komm vorbei und schnuppere».
- Umzug: Adresse toeandheel.ch ist bei Jimdo registriert, Abo läuft bis Ende Dezember 2026. Der Kunde holt den Transfercode; empfohlen wurde Infomaniak (Alternative Hostpoint). Danach Adresse bei GitHub Pages eintragen.
- Werkzeuge im Projekt: .claude/skills/web-design-guidelines (Vercel) und playwright-cli (zum Durchklicken der echten Seite; lokale Dateien kann es nicht öffnen).
- Impressum und Datenschutz gibt es je Version: impressum.html/datenschutz.html (Showtime, styles.css) und buehne-impressum.html/buehne-datenschutz.html (Bühne, buehne.css, noindex). Die Bühnen-Dateien sind Kopien mit umgestellten Verweisen – bei Textänderungen immer beide Paare anpassen. Kein Verweis darf von einer Version in die andere führen (Wunsch des Kunden, 24.11.2026).
- Fassungsnummer: version.json, «var hier=…» und «Fassung …» in allen sechs HTML-Dateien sowie die ?v=-Nummern gemeinsam erhöhen; die Seiten laden sich dann auf dem Gerät von selbst frisch. Die Angabe «Fassung …» in der Fusszeile ist nur für die Testphase.
- Logo-Ton: Browser spielen ihn erst nach dem ersten Klick, Tipp oder Tastendruck auf der Seite (nicht umgehbar); die Aufnahme wird vorab geladen.
- Selber bearbeiten (Stand 24.11.2026): Kurse, Galerie und Medienberichte stehen in inhalte.json und werden von script.js in beide Versionen eingesetzt (das feste HTML bleibt nur als Reserve). Bearbeitet wird über Pages CMS (app.pagescms.org, Einstellungen in .pages.yml, Anmeldung mit GitHub; laut Anleitung lassen sich Mitarbeitende auch per E-Mail einladen). Neue bearbeitbare Bereiche: Feld in inhalte.json + .pages.yml + Einsetz-Funktion in script.js ergänzen.
- Hochgeladene Fotos verkleinert GitHub automatisch (.github/workflows/fotos-verkleinern.yml, Skript .github/fotos-verkleinern.mjs: längste Seite 1800 px, dreht Handy-Fotos richtig, Logo ausgenommen) und stösst danach die Bereitstellung neu an. Vor lokaler Arbeit immer zuerst «git pull», weil GitHub und die Bearbeitungs-Oberfläche selbst Änderungen speichern.

## Stand 05.12.2026 – Entscheid «Bühne», Umzug zu Infomaniak, eigene Bearbeitungsseite
- Entscheid des Kunden: Die Version «Bühne im Scheinwerferlicht» ist die Website. «Showtime» (styles.css, alte index.html), die doppelten Textseiten und logo-vorschau.html sind entfernt. Es gibt nur noch index.html, impressum.html, datenschutz.html mit buehne.css. Frühere Hinweise auf «beide Versionen» gelten nicht mehr.
- Umzug: Website UND Adresse kommen zu Infomaniak (der Kunde hat dort schon ein Paket mit dummkopf.ch; toeandheel.ch soll dessen Platz einnehmen). GitHub Pages bleibt nur bis zum Umzug die Vorschau. Den Umzug macht Claude zusammen mit dem Kunden; Passwörter und Transfercode gibt der Kunde selbst ein.
- Bearbeiten für Nicole (Schwester des Kunden) ohne GitHub und ohne Datenbank: Ordner admin/ (früher bearbeiten/; index.html, bearbeiten.css, bearbeiten.js, api.php). Braucht PHP, läuft also erst bei Infomaniak (auf GitHub Pages zeigt die Seite «Noch nicht verfügbar»). Anmeldung mit einem Passwort; nur der Prüfwert liegt in admin/daten/zugang.php. Erstes Passwort legt Nicole selbst fest – mit einem einmaligen Startcode in admin/daten/startcode.txt, den Claude beim Einrichten auf den Server legt (wird danach gelöscht). admin/daten/ ist per .htaccess gesperrt und steht in .gitignore; dort liegen auch die letzten 40 Sicherungen von inhalte.json.
- Bearbeitbar: Kurse, Galerie (Alben und Fotos), Medienberichte (Link oder PDF) und freie Texte. Freie Texte = Stellen mit data-t="schlüssel" (ein Text) bzw. data-tl="schlüssel" (Liste, eine Zeile pro Punkt) in index.html, Werte in inhalte.json unter «texte»; Zeilenumbruch = neue Zeile, *Wort* = hervorgehoben; leeres Feld = fester Text der Seite. Neuer bearbeitbarer Text: data-t setzen, Wert in inhalte.json, Eintrag in TEXTE in bearbeiten.js. Der Werdegang (Liste mit Jahreszahlen) ist bewusst nicht bearbeitbar.
- Fotos werden im Browser auf 1800 Punkte verkleinert und auf dem Server nochmals neu gespeichert (Namen foto-Datum-….jpg, Berichte bericht-….pdf). api.php lässt nur bekannte Felder, reinen Text und Pfade in bilder/ bzw. medien/ zu. bilder/ und medien/ sperren per .htaccess jede Programmausführung.
- Nach dem Umzug gilt: inhalte.json, bilder/ und medien/ auf dem Server sind die Wahrheit (Nicole ändert dort). Beim Hochladen neuer Programmdateien diese drei nie überschreiben; vorher vom Server holen und ins Projekt übernehmen. Pages CMS (.pages.yml) und die GitHub-Foto-Verkleinerung sind dann überflüssig und können entfernt werden.
- Fassungsnummer steht jetzt in drei HTML-Dateien und version.json (zuletzt 31).
- Prüfen ohne PHP am PC: Probe-Server mit Node, der api.php nachahmt (nur Oberfläche). Der echte Server-Teil (api.php) ist noch NICHT mit echtem PHP getestet – beim Einrichten bei Infomaniak als Erstes prüfen (Anmelden, falsches Passwort, Speichern, Foto, PDF, gesperrter Ordner daten/).

## Stand 06.12.2026 – Hosting bei Infomaniak eingerichtet (berichtigt Zeilen oben)
- Berichtigung: Bei Infomaniak gab es vorher KEIN Hosting, nur die Adressen dummkopf.ch (Website selbst läuft bei Lovable) und scharz-service.ch. Beide bleiben unverändert.
- Neu bestellt im Konto des Kunden (Jean-Claude): «Web Hosting 1» (Nr. 867363), 30 Tage gratis bis 05.01.2027, danach CHF 141.50 pro Jahr (automatische Verlängerung 02.01.2027). Ohne E-Mail-Paket, ohne «Renewal Warranty», ohne «Domain Plus». Später auf Nicole/den Verein übertragbar (Produktübertragung, Inhaberwechsel).
- Website «toeandheel.ch» im Hosting angelegt: leeres Projekt, Apache + PHP 8.4 (GD, fileinfo vorhanden). Ordner auf dem Server: `~/sites/toeandheel.ch`. Die von Infomaniak angelegten `.htaccess` und `.user.ini` dort NICHT überschreiben.
- Hochladen: SSH/SFTP `3f2e5a_toeandheel@3f2e5a.ftp.infomaniak.com` mit dem Schlüssel `~/.ssh/toeandheel_infomaniak` auf dem Laptop (kein Kennwort nötig; das Kennwort des Zugangs kennt nur der Kunde). Befehl: `tar czf - index.html impressum.html datenschutz.html buehne.css script.js version.json admin schrift ton | ssh -i ~/.ssh/toeandheel_infomaniak 3f2e5a_toeandheel@3f2e5a.ftp.infomaniak.com 'cd sites/toeandheel.ch && tar xzf -'`. Sobald Nicole bearbeitet: `inhalte.json`, `bilder/`, `medien/` und `admin/daten/` NIE mehr von hier überschreiben (vorher vom Server holen).
- Ansehen, solange der Name noch bei Jimdo liegt: `curl --resolve toeandheel.ch:80:185.176.225.67 http://toeandheel.ch/` (im Browser erst nach der Übertragung).
- api.php am 06.12.2026 auf dem echten Server geprüft, alles in Ordnung: ohne Anmeldung gesperrt (401), ohne Schutzmarke/fremde Herkunft abgewiesen (403), Startcode falsch/richtig, Startcode wird gelöscht, Laden, Speichern (unerlaubter Bildpfad und fremde Felder fallen weg, Sicherung wird angelegt), Foto und PDF hochladen, PHP-Datei und gefälschtes Foto abgewiesen, PHP in bilder/ und medien/ gesperrt, Ordner daten/ von aussen gesperrt, Passwort ändern, Abmelden, Sperre nach 6 Fehlversuchen (429). Probe-Daten danach entfernt; es gibt noch KEIN Passwort und KEINEN Startcode auf dem Server.
- Noch offen: (1) Transfercode von Jimdo (holt Nicole), dann im Infomaniak-Shop «toeandheel.ch → Übertragen» (gratis, Code tippt der Kunde selbst ein; dauert meist unter einer Stunde, danach zeigt der Name auf Infomaniak). (2) Danach SSL-Zertifikat im Hosting einschalten, https prüfen. (3) Startcode in `admin/daten/startcode.txt` anlegen und Nicole geben. (4) Datenschutztext «Speicherort» auf Infomaniak (Schweiz) ändern, Angabe «Fassung …» entfernen, `.pages.yml` und GitHub-Foto-Ablauf entfernen. (5) Jimdo läuft Ende Dezember 2026 aus.

## Stand 06.12.2026 abends – Name zu Infomaniak übertragen
- toeandheel.ch ist zu Infomaniak übertragen (Beleg 8637017, CHF 0.00; Code hat der Kunde selbst eingetippt). Inhaber: Jean-Claude Bühler, Namensserver ns11/ns12.infomaniak.ch, Zone zeigt mit und ohne www auf das Hosting (185.176.225.67). Kein «Domain Plus», keine E-Mail (der Verein nutzt GMX).
- Verlängerung (geprüft 06.12.2026 in Buchhaltung → Abonnements): Automatische Verlängerung ist bei beiden schon eingerichtet, Zahlungsmittel Twint (Standardzahlung). Hosting: nächste Verlängerung 22.12.2026, CHF 141.50/Jahr inkl. MwSt. Name toeandheel.ch: nächste Verlängerung 23.12.2026, CHF 10.70/Jahr inkl. MwSt. Die orange Angabe «Läuft ab am 05./06.01.2027» in der Liste ist nur das Ende der laufenden Periode. Ende Dezember 2026 prüfen, ob beide Abbuchungen geklappt haben.
- Datenschutztext nennt jetzt Infomaniak (Schweiz) als Speicherort; Fassung 32. Pages CMS (`.pages.yml`) und der GitHub-Foto-Ablauf (`.github/`) sind entfernt – bearbeitet wird nur noch über `admin/` auf dem Server.

## Stand 06.12.2026 mittags – https und Startcode
- Kostenloses Zertifikat (Let's Encrypt) für toeandheel.ch und www.toeandheel.ch installiert, gültig bis 06.03.2027; Infomaniak erneuert es selbst. Die ersten zwei Versuche scheiterten, weil die grossen Auskunftsdienste noch die alte Jimdo-Adresse zwischengespeichert hatten. Abhilfe: den Zwischenspeicher bei Google (dns.google/cache) und Cloudflare (one.one.one.one/purge-cache) für toeandheel.ch und www leeren, danach klappte es sofort.
- Umleitung: In der `.htaccess` im Serverordner (nicht im Projekt) steht am Ende der Abschnitt «HTTPS (Toe & Heel)»: alles auf https://toeandheel.ch (ohne www), `/.well-known/` ausgenommen, damit die Zertifikatserneuerung weiter funktioniert. Die alte Fassung liegt daneben als `.htaccess.vor-https`.
- Startcode für Nicole liegt in `admin/daten/startcode.txt` (von aussen 403). Er verschwindet, sobald sie unter https://toeandheel.ch/admin/ ihr Passwort festlegt. Den Code selbst nicht in Projektdateien schreiben.

## Stand 06.12.2026 – Bearbeitungsseite heisst jetzt /admin/
- Wunsch des Kunden: Der Ordner `bearbeiten/` heisst jetzt `admin/` (im Projekt und auf dem Server; Inhalt, `daten/`, Startcode und Sicherungen unverändert). Adresse für Nicole: https://toeandheel.ch/admin/. Die alte Adresse /bearbeiten/ leitet per `.htaccess` (Abschnitt «HTTPS (Toe & Heel)») auf /admin/ um. Dateinamen im Ordner (bearbeiten.js, bearbeiten.css) bleiben gleich.
- Hochladen jetzt mit `admin` statt `bearbeiten` im tar-Befehl; `admin/daten/` nie überschreiben.

## Stand 06.12.2026 – Knöpfe und Laufband bearbeitbar (Fassung 33)
- Wunsch des Kunden: Nicole kann unter Texte → «Ganz oben» auch die Knöpfe ändern: `knopf_schnuppern` (rosa Knopf) und `knopf_show` (gilt für beide «Show buchen»-Knöpfe). Das Laufband unter dem Titel ist `laufband` (ein Stichwort pro Zeile; script.js setzt die Sterne dazwischen und füllt beide Hälften gleich, `data-laufband` in index.html).
- Weiterhin fest: Menü, Werdegang, Telefon/E-Mail, Impressum, Datenschutz (Empfehlung: so lassen, dort geht leicht etwas kaputt).
- Nicole hat am 06.12.2026 ihr Passwort festgelegt (zugang.php vorhanden, Startcode gelöscht). Ab jetzt ist inhalte.json auf dem Server die Wahrheit: vor jeder Änderung vom Server holen; neue Schlüssel nur hochladen, wenn die Prüfsumme der Serverdatei unverändert ist (sonst die Schlüssel in die Serverfassung einfügen).

## Stand 06.12.2026 – Bearbeiten direkt auf der Startseite (Fassung 34, Variante B)
- Wunsch des Kunden: Nicole bearbeitet nur am PC, direkt auf der Seite. https://toeandheel.ch/admin/ zeigt oben eine Leiste (Rückgängig, Stand, Speichern, Formular-Ansicht, Website ansehen, Abmelden) und darunter die echte Startseite im Rahmen (`../?bearbeiten=1`). Ohne Anmeldung geht es zu `formular.html?ziel=seite` (Anmelden) und danach zurück.
- Dateien: `admin/index.html` + `admin/seite.js` + `admin/seite.css` (Seiten-Ansicht); die bisherige Formular-Ansicht heisst `admin/formular.html` (bearbeiten.js/css, bleibt als Ausweg). Gleiche Schnittstelle `admin/api.php`, gleiche inhalte.json.
- script.js: im Rahmen mit `?bearbeiten` lädt es keine Daten selbst, sondern stellt `window.toeZeichnen(daten, true)` bereit; dann tragen Kurse, Alben, Fotos, Berichte `data-kurs`/`data-feld`/`data-album`/`data-foto`/`data-bericht` und leere Felder erscheinen mit Platzhalter. Öffentlich (ohne Rahmen) unverändert.
- Bedienung: Text anklicken und tippen (Einfügen wird zu reinem Text, Auswahl → Knopf «gelb» = `*…*`); Foto anklicken = Fenster (gross, «Was ist zu sehen?», nach vorne/hinten, anderes Foto, löschen); Fotos mit der Maus ziehen (auch in ein anderes Album); Laufband anklicken = Fenster; Kurse ◀ ▶ ✕ und «＋ Kurs hinzufügen», Alben ▲ ▼ löschen, «＋ Neues Album», «＋ Fotos hinzufügen» (mehrere), «＋ Bericht hinzufügen». Rückgängig merkt bis 60 Schritte.
- Berichte ohne Medium und Titel erscheinen öffentlich nicht; ohne Link sind sie kein Link (kein «Zum Bericht»).
- Testen am Laptop: Probe-Server, der api.php nachahmt (stand/laden/speichern/hochladen), auf einer Kopie des Projekts – nie gegen die echte inhalte.json testen.

## Stand 06.12.2026 – Übergabe an Nicole verschoben auf Februar 2027
- Nicole hat ein eigenes Infomaniak-Konto (Organisation «Toe&Heel Hergiswil»). Dort ist noch nichts bestellt.
- Das Webhosting in Jean-Claudes Konto ist noch in der Gratis-Testphase und lässt sich deshalb nicht übertragen («Produkte in der Testphase können nicht übertragen werden»). Ein neues Webhosting für toeandheel.ch in Nicoles Konto lehnt der Shop ab, solange Name und Hosting bei Jean-Claude liegen.
- Entscheid: Jean-Claude bezahlt im Dezember das erste Jahr (automatische Verlängerung, Twint). Nach seinen Ferien im Februar 2027 werden Webhosting und Name toeandheel.ch per «Produktübertragung» an Nicoles Konto übertragen – ohne Umzug der Dateien. scharz-service.ch und dummkopf.ch bleiben bei Jean-Claude.
- Nachtrag 06.12.2026: Auch Nicoles Zugriff auf Jean-Claudes Infomaniak-Konto (Einladung) entfällt vorerst – alles zur Übergabe passiert im Februar 2027.

## Stand 06.12.2026 – Hintergrund Rot (Fassung 36, vorher Weinrot in Fassung 35)
- Wunsch von Nicole: Hintergrund im Rot des Logos statt Violett, aber nicht grell. Gewählt: Variante «B – Weinrot» (dunkel, ruhig). Umgesetzt als Block «Ueberarbeitung 5» am Ende von buehne.css: nur Hintergründe (Abschnitte, Kopf, Fuss, Laufband, Medien-Kasten, Textseiten, --stage-Variablen). Scheinwerfer, Fotos, Schrift, Knöpfe unverändert.
- Die Farben entstanden per Farbton-Verschiebung der bisherigen Violett-Töne Richtung Logo-Rot (Farbton ca. 4°, Sättigung etwas gesenkt). Bei weiteren Farbwünschen diesen Block anpassen, nicht die älteren Überarbeitungen.
- Fassung 36: Auf Wunsch «mehr Rot» gilt jetzt Variante C (Farbton ca. 358°, Sättigung ×1,3, gleich dunkel). Erzeugt mit der Farbton-Verschiebung aus den Violett-Tönen; Block «Ueberarbeitung 5» am Ende von buehne.css.
- Fassung 37: nochmals «mehr Rot» – jetzt Variante D (Farbton ca. 356°, Sättigung ×1,6, gleich dunkel).
- Fassung 38: nochmals «mehr Rot» – Variante E (Farbton ca. 356°, Sättigung ×2,2, dunkle Töne 18 % heller; Skript rot-machen im Verlauf der Sitzung).

## Stand 06.12.2026 – Alles bearbeitbar und Hintergrundfarbe frei wählbar (Fassung 39)
- Wunsch: «Es muss alles zum Bearbeiten sein.» Alle festen Stellen der Startseite tragen Markierungen in index.html: `data-t` (Text, auch Menü, Überschriften, Kontakt, Formular-Beschriftungen, Fusszeile), `data-bild` (Foto; Beschreibung unter `<schlüssel>_text`), `data-link` (Adresse; mit `data-link-art="tel"/"mail"` ergibt sich der Link aus dem angezeigten Text), `data-tab` (Werdegang/Erfolge, eine Zeile pro Eintrag «links | rechts»). script.js `texte()` setzt alles; leer = ursprünglicher Inhalt (Bild/Link merken sich das Original in `data-ursprung`).
- Seiten-Ansicht (admin/seite.js): Foto anklicken = Fenster «Foto ändern»; Knopf «🔗 Link» neben Links = Adresse ändern; Tabellen-Zellen direkt beschreiben, Enter = neue Zeile, «＋ Zeile», leere Zeile mit ⌫ löschen; Text auf dem Senden-Knopf per Fenster. Der Werdegang ist beim Bearbeiten immer aufgeklappt.
- api.php erlaubt jetzt bis 300 Text-Schlüssel à 4000 Zeichen.
- Hintergrundfarbe: Knopf «🎨 Farbe» oben in der Seiten-Ansicht (freie Farbauswahl + Vorschläge, Vorschau sofort). Gespeichert als `texte.hintergrund_farbe` (#RRGGBB). script.js färbt die Rot-Töne aus «Ueberarbeitung 5» per Farbton/Sättigung/Helligkeit auf die Wahl um (helle Übergänge bleiben hell); Vorlage `FARB_VORLAGE` in script.js muss bei Änderungen an «Ueberarbeitung 5» mitgezogen werden. Leer = Rot aus buehne.css. Letzte Farbe liegt im Browser (localStorage `toe-farbe`), damit beim Laden nichts aufblitzt.
- Fassung 40: Mit der Hintergrundfarbe drehen auch die Akzentfarben mit (--magenta, --magenta-deep, --magenta-shadow, --amber, --amber-deep, --turq, --violet → Knöpfe, Überschriften-Zeilen, Kursrahmen, Plakette, Hervorhebungen, Plus im Werdegang). Gleicher Farbabstand wie beim Logo-Rot (Pink = Hintergrund −21°, Gold = +42°), Helligkeit bleibt (lesbar); bei Logo-Rot ergeben sich exakt die bisherigen Werte. Scheinwerfer bleiben bunt.
- Fassung 41: Nicole wählt für Knöpfe und Kästen Variante «B – Gold» (Block «Ueberarbeitung 6» am Ende von buehne.css): Hauptknopf gold mit dunkelroter Schrift, «Show buchen» creme, Kasten Trainingsort dunkelweinrot (--wein), Flieder → Pfirsich, feiner Goldrand an den Kästen. Dieselben Werte stehen in script.js (AKZENTE), damit die freie Hintergrundfarbe sie mitdreht.

## Stand 06.12.2026 – Form pro Foto (Fassung 42)
- In jedem Foto-Fenster der Seiten-Ansicht (Galerie, Kursfoto, feste Fotos) gibt es «Form des Fotos»: «⌒ Rundbogen oben» oder «▢ Eckig». Gespeichert als `form` ('bogen'/'eckig', leer = wie vorgesehen) bei Galerie-Fotos und Kursen bzw. `texte.<bildschlüssel>_form`. script.js setzt am Rahmen die Klasse form-bogen/form-eckig, CSS in buehne.css «Ueberarbeitung 7». Ohne Wahl gilt die alte Regel (Galerie: jedes 5. Foto ab dem ersten mit Bogen; Titel/Showgruppe/Kursleitung mit Bogen).
- Bearbeitung: [data-ed] setzt keine eigene Eckenrundung mehr (die runde Plakette «Ab 9 Jahren» war in der Bearbeitung eckig).

## Stand 06.12.2026 – Sterne blinzeln (Fassung 43)
- Wunsch: Sterne sollen sichtbar blinzeln «wie echt». script.js `sterne()` legt in Showgruppe, Galerie und Kontakt je 18–70 einzelne Sterne (.sternenhimmel .stern, Anzahl nach Fläche) mit Zufallsort, Grösse, warmer/weisser Farbe, eigenem Takt (2,4–6,6 s) und Start; ca. jeder 6. ist ein «Glitzer»-Stern mit feinem Kreuz. CSS «Ueberarbeitung 8»: kurz hell aufblitzen, dann wieder schwach. Der alte, ruhige Sternenhimmel (Pseudo-Elemente) bleibt darunter. Bei «Bewegung reduzieren» stehen die Sterne still.

## Stand 06.12.2026 – Galerie-Fotos mit Goldrand (Fassung 44)
- Wunsch: Galerie-Fotos hatten kaum Schatten. Gewählt Variante «A – Feiner Goldrand»: 1,5 px Goldlinie (--amber) und weicher dunkler Schatten nach unten. CSS «Ueberarbeitung 9» am Ende von buehne.css.

## Scheinwerfer schwenken mit (Version 45, 06.12.2026)
- Die Scheinwerfer an der Traverse (`.hero .traverse i`) kippen im gleichen Takt wie ihr Lichtkegel (`.hero .beam`). Beide nutzen `@keyframes schwenken` mit `--dauer`/`--verzug` je Nummer und drehen um die Halterung an der Traverse (Strahler `transform-origin:50% 26%`, Kegel `50% -26px`). Der Kegel im Foto dreht um denselben Punkt (`--oy + 214px`). buehne.css «Ueberarbeitung 10». Variante A «Mitschwenken», gewählt von Jeangi; B (auf der Schiene fahren) und C (Lichtshow) wurden verworfen.
- Why: Bisher bewegte sich nur das Licht, die Strahler standen still, und das wirkte unnatürlich.

## Sterne überall gleich (Version 46, 06.12.2026)
- Sterne in Galerie und Kontakt sind jetzt fast über die ganze Höhe sichtbar. Ausgeblendet werden nur der helle Übergang oben (bis 150–320 px) und ein weicher Rand unten. Showgruppe zeigt sie von 12 bis 90 %. Neue Obergrenze 130 Sterne pro Bereich (ein Stern je 16 000 px²), so sind hohe Bereiche wie die Galerie gleich dicht. buehne.css «Ueberarbeitung 11».
- Why: Weiter unten sah man die Sterne kaum funkeln. Grund war ein schmaler Maskenstreifen (38–70 %) und die alte Grenze von 70 Sternen.

## Echte Bühnenstrahler (Version 47, 06.12.2026)
- Die Scheinwerfer im Kopf zeigen `strahler.svg`, Variante C «Stufenlinse mit Klappen»: schwarzes Gehäuse mit Kühlrippen, Bügel, Klemme an der Traverse und Torblenden. Gewählt von Jeangi aus A PAR-Kanne, B Profilscheinwerfer und C. Masse bei 54 px Breite: Drehpunkt 27.5 px, Linse 44.75 px. Die Kegel beginnen bei 53 px und drehen um -17 px. script.js `LINSE = 53`, der Foto-Kegel dreht um `--oy + 223px`. buehne.css «Ueberarbeitung 12». Wer die Grösse ändert, muss diese Zahlen mitrechnen.
- Why: Die alten Lampen wirkten wie Hängelampen zu Hause, nicht wie Bühnenstrahler.

## Laufband füllt jede Breite (Version 48, 06.12.2026)
- `laufbandFuellen()` in script.js wiederholt den Inhalt jeder Laufband-Hälfte, bis sie mindestens so breit ist wie der Bildschirm. Das passiert beim Laden, nach dem Einlesen der Texte und bei jeder Grössenänderung. Die Dauer wird mit der Wiederholungszahl multipliziert (32 s × n), damit das Tempo gleich bleibt.
- Why: Stark herausgezoomt oder auf sehr breiten Bildschirmen endete das Band mitten im Bild.

## Helle Bereiche in Champagner (Version 49, 06.12.2026)
- Kursleitung und Medien sowie die Übergänge zu Galerie und Kontakt sind Champagner (#F5E6C8 / #F7EAD0) statt fast weiss. Das Rot läuft über Orange und Gold dorthin. Die Kästen darin (Werdegang, Zitat, Presseberichte) sind #FFF8EA. Gewählt von Jeangi, Variante A aus Champagner, Honiggold und Roségold. buehne.css «Ueberarbeitung 13». Dieselben Verläufe stehen in script.js `FARB_VORLAGE`, sonst überschreibt eine gewählte Hintergrundfarbe sie wieder.
- Bei einer frei gewählten Hintergrundfarbe bleibt Champagner gleich, weil die Farbwahl nur Rottöne umfärbt. Nur die Zwischentöne im Übergang drehen mit.

## Laufband bremst statt anzuhalten (Version 50, 06.12.2026)
- Unter Maus oder Finger hält das Laufband nicht mehr an. Es bremst in etwa 0,45 s weich auf ein Viertel des Tempos ab und beschleunigt beim Verlassen wieder: `laufbandTempo` in script.js über `updatePlaybackRate`, buehne.css «Ueberarbeitung 14». Mit «Bewegung reduzieren» steht es weiterhin still.
- Why: Jeangi störte das Anhalten. Gewählt hat er «langsamer» statt «immer weiter» oder «so lassen».

## Mehr Luft unter den Strahlern (Version 51, 06.12.2026)
- Der Kopf hat oben `padding-top: clamp(108px, 14vh, 136px)` (vorher 64–92 px), buehne.css «Ueberarbeitung 15». So hängen die Strahler frei über «Stepptanz · Hergiswil». Variante B (+44 px), gewählt von Jeangi. Am Handy (375×812) bleiben die Knöpfe ohne Scrollen sichtbar.

## Kegel im Foto so breit wie der Strahl (Version 52, 06.12.2026)
- `.hero-visual .arch::after` hat 58 statt 46 Grad (from 151deg, die Mitte bleibt senkrecht), kräftigere Ränder, `opacity:.72` und `mix-blend-mode:screen` wie die Kegel draussen. buehne.css «Ueberarbeitung 16».
- Why: Bei gleichem Winkel wirkte der Kegel im Foto schmaler, weil die weichen Ränder auf dem dunklen Vorhang verschwanden.

## Galerie: Seitenlicht mit Herzen (Version 53, 06.12.2026)
- In «Momente auf der Bühne» hängt rechts ein Scheinwerfer (`strahler.svg`) und strahlt schräg nach links unten (48°). Das Licht ist schwach (opacity .3). Darin schweben 26 kleine Herzen in Rosé, Creme, Weiss und Pink nach unten und wiegen sich, am Handy sind es 12. Der Strahler neigt sich in 22 s langsam um ±9° auf und ab, die Herzen machen die Bewegung mit. Am Handy ist er steiler (22°) und kleiner, damit das Licht nicht quer durch den Text läuft. Aufbau: script.js `seitenlicht()`, Stil: buehne.css «Ueberarbeitung 17». Die Galerie-Inhalte (`.galerie > .wrap`) liegen darüber.
- Gewählt von Jeangi: zuerst «schräg von rechts», dann Variante 3 «viele kleine Herzen», dazu der Wunsch, dass sich der Strahler langsam auf und ab bewegt.

## Galerie-Strahler am Rohr (Version 54, 06.12.2026)
- Der Galerie-Strahler hängt jetzt an einem schwarzen Rohr, das von oben aus der Decke kommt und nach oben weich ausblendet. Am Strahler sitzt eine kleine Schelle. Der Strahler ist 1,5-mal so gross und strahlt höher nach links (68° statt 48°). Am Handy steht er bei 30°, ist kleiner (0,7) und sitzt etwas tiefer, damit das Rohr sichtbar bleibt. Rohr und Schelle baut script.js `seitenlicht()` (`.rohr`, `.schelle`), der Stil steht in buehne.css «Ueberarbeitung 18». Die Lage steuern `--sl-x` und `--sl-y`.
- Why: Jeangi fand, der Strahler hänge «in der Luft». Gewählt hat er Variante B «Rohr von oben» statt Wandarm oder Traverse.
- Version 55 (06.12.2026): Das Rohr ist nur noch etwa halb so lang (100 px, am Handy 72 px, `--sl-rohr`) und blendet oben weich aus, statt bis zur Decke zu reichen. Stil: buehne.css «Ueberarbeitung 19». Gewählt von Jeangi: Variante B «halb so lang».

## Medien: Tele-1-Bild als Fernsehbild (Version 56, 06.12.2026)
- Das Bild bei «Unterwegs in Hergiswil» sieht aus wie ein laufendes Fernsehbild: feine Bildzeilen, die langsam durchlaufen, leichtes Rauschen und ein dunkler Rand. Oben rechts steht das Senderzeichen, oben links «Sendung». Unten fährt ein roter Namensbalken mit Titel und Datum ein. Beim Erscheinen geht das Bild an wie ein alter Fernseher: zuerst ein heller Strich, der sich dann öffnet.
- Sender, Titel und Datum kommen aus den bearbeitbaren Texten (`tv_zeile` vor bzw. nach «·», `tv_titel`). Sie passen sich also an, wenn Nicole die Texte ändert. Das Bild selbst bleibt austauschbar (`tv_bild`).
- Aufbau: script.js `sendebild()` (`.tv-fx`), Stil: buehne.css «Ueberarbeitung 20». Am Handy ist der Balken kleiner. Bei «Bewegung reduzieren» steht alles still.
- Gewählt von Jeangi: Variante C «Sendebild ohne Gerät», statt Röhren- oder Flachbildfernseher.

## Kontaktformular: «Show buchen» vorgewählt (Version 57, 06.12.2026)
- Im Feld «Anliegen» steht «Show buchen» zuoberst und ist vorgewählt, danach «Schnuppern» und «Kurs». Die Knöpfe «Schnupperstunde anfragen» und «Show buchen» wählen das passende Anliegen weiterhin selbst vor (script.js). Wunsch von Jeangi.

## Kurs-Kacheln und Kontaktformular in Champagner (Version 58, 06.12.2026)
- Die drei Kurs-Kacheln (Angebot) und das Kontaktformular sind nicht mehr weiss, sondern haben einen warmen Verlauf von Creme zu Gold (#FFF6E4 → #F6E3BC) mit feinem goldenem Rand. Die Eingabefelder sind hell-creme (#FFFBF2) mit goldenem Rand. Stil: buehne.css «Ueberarbeitung 21». Die Farbwahl im Admin ändert diese Töne nicht, weil sie nur Rottöne umfärbt.
- Gewählt von Jeangi: Variante A «Champagner», statt dunklem Bordeaux oder rotem Glas.

## Herzfalter in der Galerie (v59, 06.12.2026) – in v60 wieder entfernt
- Entfernt am 06.12.2026: Der wiederkehrende Falter störte (Wunsch). Keine wiederkehrenden Figuren mehr, die über die Seite fliegen. Code liegt in Commit 57efb48, falls je gewünscht.
- `herzfalter()` in script.js, Stil buehne.css «Ueberarbeitung 22». Zwei Herzen treiben im Lichtkegel von zufälligen Seiten auf geschwungenen Wegen zusammen (eins etwas früher, klopfen leise), berühren sich mit den Spitzen (Funkeln), dazwischen wachsen Körper und Fühler: jedes Herz ist ein Flügel (Licht-Herzfalter, Vorschau-Variante E). Er schlägt zweimal schüchtern, schwirrt kurz und fliegt mit Herzchen-Spur weg, abwechselnd nach oben und nach unten über die Seite.
- Farben zufällig: Licht, Rosa, Gold, Flieder, Himmelblau. Grösse: Massstab 0,6–1 je nach Fensterbreite (bewusst kleiner als in der Vorschau, Wunsch).
- Erst wenn die Galerie im Bild ist (1,2 s danach), danach höchstens alle 25–40 s, nach Verlassen frühestens 15 s später wieder. Nicht bei «Bewegung reduzieren» und nicht in der Bearbeitungsansicht. Eigenes SVG (`.herzfalter`, z-index 40, unter der Kopfleiste) wird nach jedem Flug entfernt.
- Abgelehnt: Seifenblasen-Herz, Traumherzen quer über die Seite, Falter mit normalen Flügelformen, zu «offizielles» symmetrisches Zusammentreffen.

- Ebenfalls abgelehnt (06.12.2026): Steppspuren beim Scrollen und Scheinwerfer, der die Galerie-Fotos absucht (als Vorschau gezeigt). Applaus-Knopf, lebende Fotos und Vorhang-Überschriften wurden nicht gewählt.

## Herzen-Strahl breiter (v61, 06.12.2026)
- Variante A gewählt: Kegel 56 statt 40 Grad (buehne.css «Ueberarbeitung 22»), Herzen in seitenlicht() breiter gestreut (y * 0.42 statt 0.3), mehr Herzen (PC 42 statt 26, Handy 20 statt 12), Strahl-Länge 640. B (72°, 60 Herzen) und C (90°, 85 Herzen) waren zu viel.

## Herzen-Strahl ruhiger (v62/v63, 06.12.2026)
- Wunsch: v61 wirkte unruhig. Jetzt: Kegel heller (opacity .44, «Ueberarbeitung 23»), Herzen bleiben im Kegel und häufen sich zur Mitte (zwei Zufallszahlen addiert, Streuung 0.36), meist klein (11–18 px), nur jedes sechste gross (20–28 px), weiter weg von der Lampe schwächer, etwas langsamer. PC 36, Handy 20 Herzen.
- v64: Kegel 70 Grad mit breitem hellem Kern und weiter nach unten sichtbar («Ueberarbeitung 24»), weil die unteren Herzen ausserhalb des Lichts lagen.
- v66: Herzen farbiger – Farben Rosa #FFB3C8, sanftes Gold #FFD98F, Weiss, kräftiges Rosa #FF8FB0, Champagner #FFE3A6, Pfirsich #FFC2A6 (FARBEN in seitenlicht, k % 6); weisser Schein schwächer («Ueberarbeitung 25»), damit die Farben durchkommen. Gold nur sanft, nicht fest golden (Wunsch).
- v67: Strahl schwenkt etwas schneller, 15 statt 22 Sekunden pro Richtung («Ueberarbeitung 26»). Wunsch: «ein bisschen, nicht zu schnell».
- v68: Herzen werden mit Abstand zur Lampe grösser (Faktor 0,7 bei der Lampe bis 1,3 am Ende, wie in echt), dafür nach unten nur noch leicht schwächer (−30 %).

- Fusszeile als Bühne (v69, 06.12.2026): Oben strahlt der Scheinwerfer, unten liegt die Bühnenkante aus dunklem Holz mit kleinen Rampenlichtern, die sanft nach oben leuchten und atmen (buehne.css Block 27, footer::before/::after). Bewusst schlicht, nicht kitschig. Nicht gewählt: Holzboden mit Lichtfleck, nur Lichtfleck; Licht hinter dem Logo (Schein, Strahlenkranz, Spot, Glanz).

- Bühne verbessert (v70, 06.12.2026, Variante 2): In jeder Fusszeile (index, impressum, datenschutz) stehen <div class="boden"> (schmaler Holzboden in Perspektive über der Kante) und <div class="rampe"> mit 9 Lampen (Metallgehäuse, eigener Atem-Takt per --p; am Handy nur 5). Stile buehne.css Block 28; die Punkt-Lämpchen aus Block 27 (footer::after) sind abgeschaltet. Nicht gewählt: nur Lampen (1), zusätzlich warmes Licht auf Kontakt/Logo (3).

- Decke über den Strahlern (v71, 06.12.2026, Variante 3 «schlicht dunkel»): Kein gelber Strich mehr unter der Kopfleiste (.site-head border-bottom 0). Im Hero eine dunkle Bühnendecke (.hero .stage-fx::before, 70 px, am Handy 46 px) mit feinen Seilen; die fünf Strahler hängen an einer dünnen schwarzen Stange (.hero .traverse top 50 px, Handy 26 px). buehne.css Block 29. Abgelehnt: Samtblende (gerade, Bögen, Girlanden, mit Goldkante/Fransen/Quasten), Alu-Traverse, Sternenhimmel, Stangen in die Tiefe, Bühnenportal.

- Strahler-Stange höher (v72, 06.12.2026, Variante 3): .hero .traverse top 14 px (Handy 6 px), Strahler scale .82 – damit sie «Stepptanz · Hergiswil» nicht berühren. buehne.css Block 30.

- Kopfleiste weich auslaufend (21.11/06.12.2026, v73/v74): .site-head::after 18 px Verlauf statt harter Kante; dunkles Deckenfeld 50 px (Handy 36), Strahler-Stange top 10 px (Handy 6), Hero padding-top clamp(96px,12.5vh,120px). Why: beim Scrollen schnitt die Kante hart ab, Text wirkte nicht mittig.
- Kante unter Kopfleiste weicher (06.12.2026, v75): .site-head::after 46 px (Handy 34) mit mehrstufigem Verlauf. Why: 18 px wirkten beim Scrollen noch zu hart.
- Goldschein unter Kopfleiste (06.12.2026, v76, Variante 2): .site-head::after 50 px (Handy 36) = radialer Goldschein in der Mitte + dunkler Verlauf. Keine harte Goldkante mehr. Why: Nutzer vermisste die gelbe Kante, wollte aber nur einen Schein, der beim Scrollen hervorkommt.
- Goldschein nur beim Scrollen (06.12.2026, v77, ersetzt v76): script.js setzt html.gescrollt ab scrollY>6; .site-head::after 14 px (Handy 12), gleichmaessig ueber die ganze Breite, schwach (Gold .26 → 0 ueber dunklem Hauch), blendet in .35 s ein. Zuoberst kein Schein. Why: mittiger Schein war zu stark, ragte in die Fotos und vergilbte sie.
- Goldschein nach oben ins Band (06.12.2026, v78, ersetzt v76/v77): .site-head inset box-shadow (feine Goldlinie 1 px + Schein 14 px nach oben), immer an; darunter .site-head::after nur dunkler weicher Auslauf 30 px (Handy 24), kein Gold nach unten. Das Skript html.gescrollt bleibt, wird aber nicht mehr gebraucht. Why: Schein nach unten vergilbte Fotos; Nutzer wollte das Band selbst von unten nach oben leuchten lassen.
- Lampenstange an der Bandkante (06.12.2026, v79): .hero .traverse top -6px (auch Handy) – die Stange liegt direkt unter der goldenen Bandkante, kein doppelter Strich mehr. Why: Band und Stange sollen eine Linie bilden.
- Stange sichtbarer (06.12.2026, v80): .hero .traverse top -4px, ::before 8 px helles Metall (#c9c9d2→#141418) mit feinem Goldlicht; dunkler Auslauf unter dem Band schwaecher (.45 statt .75), damit die Stange nicht verschwindet. Why: in v79 lag die Stange unter dem dunklen Auslauf und war unsichtbar.
- Stange matt schwarz (06.12.2026, v81, ersetzt Silber aus v80): ::before #3c3c42→#202024→#0d0d10 mit feiner heller Oberkante (inset 1 px) und Schatten; Lage/Groesse wie v80. Why: Silber gefiel nicht.
- Glitzer-Sterne am Bogen (06.12.2026, v82, Variante 3): index.html hat neben .hero-star drei weitere svg.hero-star (glitzer-b/-c/-d, 22/16/12 px, rechts oben, links unten, rechts ganz oben); alle funkeln per @keyframes hero-glitzer mit eigenem Takt (kurz hell, leicht gedreht, Goldschein). Bewegung reduzieren = ruhig. Why: der starre Stern wirkte unpassend.
- Glitzer-Sterne nie im Foto (06.12.2026, v83/v84): Bogen = Halbkreis oben + Rechteck; glitzer-b 95%/22% (in der Ecke rechts oben ausserhalb der Rundung), glitzer-c links -5%/70%, Handy 3%/16% (links oben ausserhalb der Rundung, sonst ueber dem Bildschirmrand). Per Skript auf Computer, Tablet, Handy geprueft: alle frei. Why: ein Stern lag im Foto – Sterne duerfen das Foto nie ueberdecken.
- Rampenlicht weich (06.12.2026, v85, Block 41): Licht der Bodenlampen nur nach oben (span::after unten per mask-image weich ausgeblendet, kein Fleck hinter/unter der Lampe), Lampen leuchten selbst (Lichtpunkt oben im Gehaeuse ::before), durchgehender warmer Schein ueber dem Boden (.rampe::before). Why: Licht war unten flach abgeschnitten und wirkte kantig.
- Sterne am Bogen natuerlich (06.12.2026, v86, Block 42, ersetzt v82–v84): statt SVG-Sternen vier <i class="stern … bogen-stern sN"> wie die Hintergrundsterne (stern-blinzeln, unregelmaessige Takte 3.9–7.3 s), zwei groessere mit Kreuz (glitzer, 6 und 4.5 px), zwei kleine. Alle ausserhalb des Fotos (per Skript Computer/Handy geprueft). Why: die funkelnden SVG-Sterne wirkten kuenstlich und zu regelmaessig.
- Sterne am Bogen ruhig (06.12.2026, v87, Block 43): kein Aufblitzen/Groesserwerden mehr, nur langsames Glimmen (Deckkraft .45–.95, 8–12 s je Stern), feines stilles Kreuz bei den zwei grossen. Why: blinzelnde Sterne wirkten unruhig.
- Stern oben links am Bogen (06.12.2026, v88, Block 44): .s1 schrumpft ganz langsam bis fast unsichtbar (scale .12, Deckkraft .25) und waechst wieder (14 s, @keyframes bogen-atmen). Why: Wunsch des Nutzers, der Kreis soll fast verschwinden und langsam groesser werden.
- Lichtkegel fest an der Lampe (06.12.2026, v89, Block 45): .hero .beam top 40px, transform-origin 50% -35px = gleicher Drehpunkt wie der Strahler (y 5 px: traverse -4 + i 9 + Ursprung 0), Kegelspitze in der Linse. Wer Stange/Lampen verschiebt oder skaliert, muss beam top und transform-origin nachziehen (Drehpunkt Lampe = Drehpunkt Kegel). Why: Licht wanderte beim Schwenken in der Lampe und begann unterhalb.
- Kegel im Foto (06.12.2026, v90–91): gleiche Spitze (--oy = Linse, script.js LINSE = 40), gleicher Drehpunkt (--oy − 35 px) und gleicher Winkel (157 Grad, 46 Grad breit) wie der Scheinwerfer darueber; nach dem Einblenden des Fotos (rise) misst script.js neu. Bei Aenderungen an Strahler/Kegel oben immer LINSE und Block 46 nachziehen. Why: Strahl im Foto lief sonst nicht fliessend weiter.
- Bogen-Foto ohne Sterne (06.12.2026, v92): die vier Glitzer-Sterne am Foto (bogen-stern s1–s4) sind entfernt – Wunsch. CSS-Bloecke 42–44 bleiben wirkungslos stehen. Nicht wieder einbauen.
- Sterne unter dem Laufband (06.12.2026, v93–94): script.js sterne() legt den Sternenhimmel auch im Bereich Kurse (.angebot) an, Sterne dort ab 1 % statt 8 % Hoehe, Rand oben nur 40 px (Block 47) – damit die Sterne gleich unter dem Laufband beginnen. Why: Wunsch, wie in den anderen Bereichen.
- Keine Sterne ueber der Buehne unten (06.12.2026, v95–96): Kontakt ohne blinkende Sterne (script.js sterne() nur .angebot/.showgruppe/.galerie) und ohne festen Sternenhimmel (.kontakt::before display:none, Block 48). Why: unten ist die Buehne, Sterne gehoeren nur ins Rot weiter oben.
- Scheinwerfer warm (06.12.2026, v97, Variante A «Bernstein»): Kegel/Strahler oben #FFB46B, #FF8A5C, #FFE7C2, #FFC98A, #FF9E7A (Block 49); Kegel im Foto folgt per script.js farben (Handy #FFE7C2, sonst #FFC98A). Kein Pink/Violett/Blau mehr bei den Scheinwerfern. Why: kuehle Farben passten nicht zum roten Hintergrund.
- Scheinwerfer gedaempft (06.12.2026, v98, Block 50): Kegel oben opacity .40 (Mitte .28), Kegel im Foto .52, Lichtfleck .75. Why: warme Farben wirkten zu grell.
- Scheinwerfer-Farben (06.12.2026, v99, Block 51, ersetzt Farben aus Block 49): Orange #FFA05A, Koralle #FF6F61, Warmweiss #FFE2B0, Kupfer #D9785F, Honiggold #FFC870. Ueber dem Foto (PC 4., Handy 3.) immer Kupfer, damit das Foto nicht zu stark beleuchtet ist; script.js farben = Kupfer. Why: Farben waren fast gleich, Foto zu hell.
- Scheinwerfer-Farben (06.12.2026, v100, Variante F, Block 52 – ersetzt Block 49/51): Gold #FFD58A, Flieder #E2C6FF (opacity .55), Warmweiss #FFE2B0, gedaempftes Gold #E9C27E ueber dem Foto (PC 4., Handy 3.), Honig #FFCB7A; script.js farben = #E9C27E. Why: Rottoene verschwammen mit dem roten Hintergrund, helle Toene wirken wie Licht; Flieder als sanfter Farbtupfer.
- Strahler ganz rechts (06.12.2026, v101, Block 53): Blau #7FB2FF, opacity .6 statt Honig. Farben jetzt: Gold, Flieder, Warmweiss, gedaempftes Gold (ueber Foto), Blau. Why: die zwei rechten waren gleichfarbig.
