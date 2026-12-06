// Bearbeiten direkt auf der Website (Seiten-Ansicht).
// Zeigt die echte Startseite in einem Rahmen; script.js zeichnet sie mit den Daten von hier (window.toeZeichnen).
// Texte schreibt man direkt hinein, Fotos/Berichte/Laufband öffnen ein Fenster. Gespeichert wird über api.php wie in der Formular-Ansicht.
(function () {
  'use strict';
  var rahmen = document.getElementById('rahmen'), warten = document.getElementById('warten');
  var kSpeichern = document.getElementById('k-speichern'), kZurueck = document.getElementById('k-zurueck'), stand = document.getElementById('stand');
  var meldungFeld = document.getElementById('meldung'), fenster = document.getElementById('fenster');
  var marke = '', d = null, offen = false, laeuft = 0, verlauf = [], doc = null, win = null, meldungZeit;
  var EINZEILIG = { kopf_zeile: 1, knopf_schnuppern: 1, knopf_show: 1, tv_zeile: 1, ferienpass_titel: 1, ort_text: 1, tv_titel: 1 };
  var MEHRZEILIG_FELD = { hinweis: 1, text: 1 };

  // ---------- Helfer ----------
  function h(art, eig, kinder) {
    var e = document.createElement(art), k;
    for (k in (eig || {})) {
      var w = eig[k];
      if (k === 'klasse') e.className = w; else if (k === 'text') e.textContent = w;
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), w);
      else if (w === true) e.setAttribute(k, ''); else if (w !== false && w != null) e.setAttribute(k, w);
    }
    (kinder || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function melden(text, schlecht) {
    meldungFeld.textContent = text; meldungFeld.className = 'meldung' + (schlecht ? ' schlecht' : ''); meldungFeld.hidden = false;
    clearTimeout(meldungZeit); meldungZeit = setTimeout(function () { meldungFeld.hidden = true; }, schlecht ? 7000 : 3500);
  }
  function api(aktion, koerper) {
    var o = { method: koerper ? 'POST' : 'GET', credentials: 'same-origin', headers: { 'X-Marke': marke } };
    if (koerper instanceof FormData) o.body = koerper;
    else if (koerper) { o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(koerper); }
    return fetch('api.php?aktion=' + aktion, o).then(function (r) {
      return r.text().then(function (t) {
        var a; try { a = JSON.parse(t); } catch (e) { throw new Error('keine-antwort'); }
        if (a.marke) marke = a.marke;
        if (!a.ok) { var f = new Error(a.fehler || 'Das hat nicht geklappt.'); f.code = r.status; throw f; }
        return a;
      });
    });
  }
  function fehlerText(e) { return e.message === 'keine-antwort' || e.name === 'TypeError' ? 'Keine Verbindung zum Server. Bitte nochmals versuchen.' : e.message; }
  function zeigeStand() {
    stand.textContent = laeuft ? 'Wird hochgeladen …' : (offen ? 'Noch nicht gespeichert' : 'Alles gespeichert');
    stand.classList.toggle('offen', offen);
    kSpeichern.disabled = !offen || laeuft > 0;
    kZurueck.disabled = !verlauf.length;
  }
  function geaendert() { offen = true; zeigeStand(); }
  window.addEventListener('beforeunload', function (e) { if (offen) { e.preventDefault(); e.returnValue = ''; } });

  // Rückgängig: Stand vor jeder Änderung merken
  function merken() {
    var s = JSON.stringify(d);
    if (verlauf[verlauf.length - 1] !== s) { verlauf.push(s); if (verlauf.length > 60) verlauf.shift(); }
    zeigeStand();
  }
  kZurueck.addEventListener('click', function () {
    if (!verlauf.length) return;
    if (doc && doc.activeElement && doc.activeElement.blur) doc.activeElement.blur();
    var jetzt = JSON.stringify(d), s;
    do { s = verlauf.pop(); } while (s === jetzt && verlauf.length);
    if (s === jetzt) { zeigeStand(); return; }
    d = JSON.parse(s); geaendert(); zeichnen(); melden('Letzte Änderung zurückgenommen.');
  });

  // Weg in den Daten, z. B. "kurse.0.titel"
  function setzen(weg, wert) {
    var t = weg.split('.'), o = d;
    for (var i = 0; i < t.length - 1; i++) o = o[t[i]];
    o[t[t.length - 1]] = wert;
  }

  // ---------- Foto verkleinern und hochladen (wie Formular-Ansicht) ----------
  function verkleinern(datei) {
    if (datei.type === 'application/pdf') return Promise.resolve(datei);
    var laden = window.createImageBitmap
      ? createImageBitmap(datei, { imageOrientation: 'from-image' }).catch(function () { return bildElement(datei); })
      : bildElement(datei);
    return laden.then(function (b) {
      var bb = b.width || b.naturalWidth, hh = b.height || b.naturalHeight, f = Math.min(1, 1800 / Math.max(bb, hh));
      var c = document.createElement('canvas'); c.width = Math.round(bb * f); c.height = Math.round(hh * f);
      var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height);
      return new Promise(function (ok, nein) { c.toBlob(function (bl) { bl ? ok(bl) : nein(new Error('Das Foto konnte nicht gelesen werden.')); }, 'image/jpeg', 0.86); });
    }, function () { throw new Error('«' + datei.name + '» ist kein Foto, das der Browser lesen kann.'); });
  }
  function bildElement(datei) {
    return new Promise(function (ok, nein) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = nein; i.src = URL.createObjectURL(datei); });
  }
  function hochladen(datei) {
    laeuft++; zeigeStand();
    return verkleinern(datei).then(function (bl) {
      var f = new FormData(); f.append('datei', bl, bl === datei ? datei.name : 'foto.jpg');
      return api('hochladen', f);
    }).then(function (a) { laeuft--; zeigeStand(); return a.pfad; }, function (e) { laeuft--; zeigeStand(); throw e; });
  }
  function waehlen(annahme, mehrere, dann) {
    var i = h('input', { type: 'file', accept: annahme, multiple: mehrere });
    i.addEventListener('change', function () { if (i.files.length) dann(Array.prototype.slice.call(i.files)); });
    i.click();
  }
  function vieleHochladen(dateien, ablegen) {
    var fertig = 0, fehler = 0, alle = dateien.length;
    merken();
    return new Promise(function (ok) {
      (function naechste() {
        if (!dateien.length) {
          zeichnen();
          melden(fehler ? fehler + ' von ' + alle + ' Dateien konnten nicht hochgeladen werden.' : (fertig === 1 ? '1 Foto hinzugefügt' : fertig + ' Fotos hinzugefügt') + ' – jetzt noch speichern.', fehler > 0);
          ok(); return;
        }
        var f = dateien.shift();
        stand.textContent = 'Lädt hoch … noch ' + (dateien.length + 1);
        hochladen(f).then(function (p) { ablegen(p); fertig++; geaendert(); }, function () { fehler++; }).then(naechste);
      })();
    });
  }

  // ---------- Fenster ----------
  function oeffneFenster(titel, inhalt, knoepfe, beimSchliessen) {
    document.getElementById('fenster-titel').textContent = titel;
    var ort = document.getElementById('fenster-inhalt'); ort.textContent = '';
    inhalt.forEach(function (e) { if (e) ort.appendChild(e); });
    var reihe = document.getElementById('fenster-knoepfe'); reihe.textContent = '';
    knoepfe.forEach(function (k) { if (k) reihe.appendChild(k); });
    fenster.onclose = function () { if (beimSchliessen) beimSchliessen(); zeichnen(); };
    if (!fenster.open) fenster.showModal();
    var erstes = ort.querySelector('input,textarea'); if (erstes) { erstes.focus(); if (erstes.select) erstes.select(); }
  }
  function schliessen() { fenster.close(); }
  function eingabeFeld(titel, wert, beiEingabe, o) {
    o = o || {};
    var e = o.zeilen ? h('textarea', { rows: o.zeilen }) : h('input', { type: 'text', placeholder: o.platz || '' });
    e.value = wert || '';
    e.addEventListener('input', function () { beiEingabe(e.value); geaendert(); });
    return h('label', {}, [titel, o.hilfe ? h('small', { text: o.hilfe }) : null, e]);
  }
  function knopf(text, klasse, beiKlick) { return h('button', { klasse: 'knopf ' + (klasse || ''), type: 'button', onclick: beiKlick }, [text]); }
  function fertigKnopf() { return knopf('Fertig', 'haupt', schliessen); }
  // Wahl der Form: Rundbogen oben oder eckig. 'standard' = Form, die das Foto ohne Wahl hat
  function formWahl(jetzt, standard, setze) {
    var wert = jetzt || standard, reihe = h('div', { klasse: 'formwahl' });
    [['bogen', '⌒ Rundbogen oben'], ['eckig', '▢ Eckig']].forEach(function (o) {
      var b = knopf(o[1], o[0] === wert ? 'gewaehlt' : '', function () {
        merken(); setze(o[0]); geaendert(); zeichnen();
        Array.prototype.forEach.call(reihe.children, function (x) { x.classList.toggle('gewaehlt', x === b); });
      });
      b.setAttribute('aria-pressed', o[0] === wert ? 'true' : 'false');
      reihe.appendChild(b);
    });
    return h('div', { klasse: 'formfeld' }, ['Form des Fotos', reihe]);
  }
  function bildVorschau(pfad) { return pfad ? h('img', { klasse: 'gross', src: '../' + pfad, alt: '' }) : h('div', { klasse: 'leer', text: 'Noch kein Foto' }); }
  function verschieben(liste, von, nach) {
    if (nach < 0 || nach >= liste.length) return;
    var x = liste.splice(von, 1)[0]; liste.splice(nach, 0, x);
  }

  function fotoFenster(a, n) {
    var album = d.galerie[a], f = album.fotos[n];
    merken();
    oeffneFenster('Foto ' + (n + 1) + ' von ' + album.fotos.length + (album.titel ? ' · ' + album.titel : ''), [
      bildVorschau(f.bild),
      eingabeFeld('Was ist zu sehen?', f.beschreibung, function (w) { f.beschreibung = w; }, { hilfe: 'Für Google und für Menschen, die das Bild nicht sehen können', platz: 'z. B. Tänzerinnen mit roten Schirmen' }),
      formWahl(f.form, n % 5 === 0 ? 'bogen' : 'eckig', function (w) { f.form = w; }),
      h('div', { klasse: 'werkzeuge' }, [
        knopf('◀ Nach vorne', '', function () { if (n > 0) { verschieben(album.fotos, n, n - 1); geaendert(); fotoFenster(a, n - 1); } }),
        knopf('Nach hinten ▶', '', function () { if (n < album.fotos.length - 1) { verschieben(album.fotos, n, n + 1); geaendert(); fotoFenster(a, n + 1); } }),
        knopf('Anderes Foto wählen', '', function () {
          waehlen('image/*', false, function (x) {
            hochladen(x[0]).then(function (p) { f.bild = p; geaendert(); fotoFenster(a, n); melden('Foto ersetzt – jetzt noch speichern.'); }, function (e) { melden(fehlerText(e), true); });
          });
        })
      ])
    ], [
      h('span', { klasse: 'links' }, [knopf('Foto löschen', 'weg', function () {
        if (!confirm('Dieses Foto aus der Galerie entfernen?')) return;
        album.fotos.splice(n, 1); geaendert(); schliessen();
      })]),
      fertigKnopf()
    ]);
  }

  function kursbildFenster(i) {
    var k = d.kurse[i];
    merken();
    oeffneFenster('Foto zum Kurs' + (k.titel ? ' «' + k.titel + '»' : ''), [
      bildVorschau(k.bild),
      eingabeFeld('Was zeigt das Foto?', k.bildtext, function (w) { k.bildtext = w; }, { hilfe: 'Für Google und für Menschen, die das Bild nicht sehen können' }),
      formWahl(k.form, 'eckig', function (w) { k.form = w; }),
      h('div', { klasse: 'werkzeuge' }, [knopf(k.bild ? 'Anderes Foto wählen' : 'Foto wählen', '', function () {
        waehlen('image/*', false, function (x) {
          hochladen(x[0]).then(function (p) { k.bild = p; geaendert(); kursbildFenster(i); }, function (e) { melden(fehlerText(e), true); });
        });
      })])
    ], [
      k.bild ? h('span', { klasse: 'links' }, [knopf('Foto entfernen', 'weg', function () { k.bild = ''; geaendert(); schliessen(); })]) : null,
      fertigKnopf()
    ]);
  }

  function berichtFenster(i) {
    var m = d.medien[i], adr;
    merken();
    adr = eingabeFeld('Link oder Datei', m.adresse, function (w) { m.adresse = w; }, { platz: 'https://… oder PDF hochladen', hilfe: 'Adresse aus dem Browser hineinkopieren – oder unten eine PDF-Datei hochladen' });
    oeffneFenster(m.medium || 'Neuer Bericht', [
      eingabeFeld('Zeitung oder Sender', m.medium, function (w) { m.medium = w; }, { platz: 'z. B. Nidwaldner Zeitung' }),
      eingabeFeld('Titel des Berichts', m.titel, function (w) { m.titel = w; }),
      eingabeFeld('Datum', m.datum, function (w) { m.datum = w; }, { platz: 'z. B. 27. März 2025' }),
      adr,
      h('div', { klasse: 'werkzeuge' }, [
        knopf('PDF oder Bild hochladen', '', function () {
          waehlen('application/pdf,image/*', false, function (x) {
            hochladen(x[0]).then(function (p) { m.adresse = p; adr.querySelector('input').value = p; geaendert(); melden('Datei hochgeladen – jetzt noch speichern.'); }, function (e) { melden(fehlerText(e), true); });
          });
        }),
        knopf('◀ Nach vorne', '', function () { if (i > 0) { verschieben(d.medien, i, i - 1); geaendert(); berichtFenster(i - 1); } }),
        knopf('Nach hinten ▶', '', function () { if (i < d.medien.length - 1) { verschieben(d.medien, i, i + 1); geaendert(); berichtFenster(i + 1); } })
      ])
    ], [
      h('span', { klasse: 'links' }, [knopf('Bericht löschen', 'weg', function () {
        if (!confirm('Diesen Bericht von der Website entfernen?')) return;
        d.medien.splice(i, 1); geaendert(); schliessen();
      })]),
      fertigKnopf()
    ]);
  }

  function laufbandFenster() {
    merken();
    var band = doc.querySelector('.marquee'), jetzt = d.texte.laufband;
    if (!jetzt && band) jetzt = (band.getAttribute('aria-label') || '').replace(/^[^:]*:\s*/, '').split(/\s*,\s*/).filter(Boolean).join('\n');
    oeffneFenster('Laufband unter dem Titel', [
      h('p', { klasse: 'tipp', text: 'Ein Stichwort pro Zeile. Die Sterne dazwischen kommen von selbst.' }),
      eingabeFeld('Stichworte', jetzt, function (w) { d.texte.laufband = w; }, { zeilen: 7 })
    ], [fertigKnopf()]);
  }

  // ---------- Texte direkt auf der Seite ----------
  // Inhalt eines bearbeitbaren Elements zurück in Text: <br> = neue Zeile, gelb hervorgehoben = *Wort*
  function lesen(el) {
    var s = '';
    (function geh(n) {
      Array.prototype.forEach.call(n.childNodes, function (c) {
        if (c.nodeType === 3) s += c.nodeValue;
        else if (c.nodeName === 'BR') s += '\n';
        else if (c.nodeType === 1 && c.classList.contains('hl')) { var t = c.textContent; if (t.trim()) s += '*' + t + '*'; }
        else if (c.nodeType === 1 && (c.nodeName === 'DIV' || c.nodeName === 'P')) { if (s && s.slice(-1) !== '\n') s += '\n'; geh(c); }
        else if (c.nodeType === 1 && c.nodeName !== 'svg' && c.nodeName !== 'SVG') geh(c);
      });
    })(el);
    return s.replace(/ /g, ' ').replace(/\n+$/, '');
  }
  function einzeilig(el) {
    var art = el.getAttribute('data-ed');
    if (art === 't') {
      var k = el.getAttribute('data-t');
      return !!EINZEILIG[k] || el.nodeName === 'A' || !!el.closest('a,label,nav,summary') || /^(menue_|kontakt_|formular_)|_kicker$|_titel\d*$|_name$|_knopf$|_link\d*$|^fuss_zeile$/.test(k);
    }
    if (art === 'f') return !MEHRZEILIG_FELD[el.getAttribute('data-feld').split('.').pop()];
    return true;
  }
  function eintragen(el) {
    var art = el.getAttribute('data-ed'), wert = lesen(el);
    if (!wert && el.innerHTML) el.innerHTML = '';
    if (art === 't') {
      var key = el.getAttribute('data-t');
      d.texte[key] = wert;
      Array.prototype.forEach.call(doc.querySelectorAll('[data-t="' + key + '"]'), function (x) { if (x !== el) x.innerHTML = el.innerHTML; });
    } else if (art === 'f') {
      setzen(el.getAttribute('data-feld'), wert);
    } else if (art === 'l') {
      var ul = el.closest('[data-tl]');
      d.texte[ul.getAttribute('data-tl')] = Array.prototype.map.call(ul.querySelectorAll('[data-ed="l"]'), function (x) { return lesen(x).replace(/\n/g, ' ').trim(); }).filter(Boolean).join('\n');
    } else if (art === 'z') {
      tabelleSchreiben(el.closest('[data-tab]'));
    }
    geaendert();
  }

  // ---------- Tabellen (Werdegang, Erfolge): «links | rechts» pro Zeile ----------
  function zelleText(x) { return lesen(x).replace(/\s*\n\s*/g, ' ').replace(/\|/g, '/').trim(); }
  function tabelleSchreiben(ort) {
    var z = ort.querySelectorAll('[data-zelle]'), zeilen = [];
    for (var i = 0; i + 1 < z.length; i += 2) {
      var a = zelleText(z[i]), b = zelleText(z[i + 1]);
      if (a || b) zeilen.push(b ? a + ' | ' + b : a);
    }
    d.texte[ort.getAttribute('data-tab')] = zeilen.join('\n');
  }
  function zellenVon(ort) { return Array.prototype.slice.call(ort.querySelectorAll('[data-zelle]')); }
  function zelleBearbeitbar(x, platz) { bearbeitbar(x, 'z'); x.setAttribute('data-leer', platz); }
  // Neue leere Zeile nach der Zeile von «nach» (oder am Ende); gespeichert wird erst, wenn etwas drinsteht
  function zeileNeu(ort, nach) {
    var a, b, zellen = zellenVon(ort);
    if (!nach && zellen.length) nach = zellen[zellen.length - 1];
    if (ort.tagName === 'DL') {
      a = doc.createElement('dt'); b = doc.createElement('dd');
      var dd = nach ? (nach.tagName === 'DT' ? nach.nextElementSibling : nach) : null;
      if (dd) { dd.insertAdjacentElement('afterend', b); dd.insertAdjacentElement('afterend', a); } else { ort.appendChild(a); ort.appendChild(b); }
      zelleBearbeitbar(a, 'Jahr'); zelleBearbeitbar(b, 'Was?');
    } else {
      var vorlage = ort.querySelector('li'), li;
      if (vorlage) { li = vorlage.cloneNode(true); } else { li = doc.createElement('li'); li.innerHTML = '<div><strong></strong><small></small></div>'; }
      a = li.querySelector('strong'); b = li.querySelector('small'); a.textContent = ''; b.textContent = '';
      var alt = nach ? nach.closest('li') : null;
      if (alt) alt.insertAdjacentElement('afterend', li); else ort.appendChild(li);
      zelleBearbeitbar(a, 'Titel'); zelleBearbeitbar(b, 'Zusatz');
    }
    a.setAttribute('data-zelle', 'neu'); b.setAttribute('data-zelle', 'neu');
    a.focus();
  }
  function zeileWeg(ort, zelle) {
    var zellen = zellenVon(ort), i = zellen.indexOf(zelle), erste = i - (i % 2);
    if (zellen.length <= 2) return false;
    merken();
    if (ort.tagName === 'DL') { zellen[erste].remove(); zellen[erste + 1].remove(); } else zelle.closest('li').remove();
    tabelleSchreiben(ort); geaendert();
    var vor = zellen[erste - 1] || zellen[erste + 2]; if (vor) setzeCursorAnsEnde(vor);
    return true;
  }

  // ---------- Bilder, Links und Knopf-Texte der festen Stellen ----------
  function bildFenster(k) {
    var img = doc.querySelector('img[data-bild="' + k + '"]'), jetzt = d.texte[k] || (img && img.getAttribute('data-ursprung')) || '';
    merken();
    oeffneFenster('Foto ändern', [
      bildVorschau(jetzt),
      eingabeFeld('Was ist zu sehen?', d.texte[k + '_text'], function (w) { d.texte[k + '_text'] = w; }, { hilfe: 'Für Google und für Menschen, die das Bild nicht sehen können', platz: img ? img.getAttribute('data-ursprung-text') : '' }),
      formWahl(d.texte[k + '_form'], img && img.closest('.arch') ? 'bogen' : 'eckig', function (w) { d.texte[k + '_form'] = w; }),
      h('div', { klasse: 'werkzeuge' }, [knopf('Anderes Foto wählen', '', function () {
        waehlen('image/*', false, function (x) {
          hochladen(x[0]).then(function (p) { d.texte[k] = p; geaendert(); bildFenster(k); melden('Foto ersetzt – jetzt noch speichern.'); }, function (e) { melden(fehlerText(e), true); });
        });
      })])
    ], [
      d.texte[k] ? h('span', { klasse: 'links' }, [knopf('Ursprüngliches Foto', 'weg', function () { d.texte[k] = ''; geaendert(); schliessen(); })]) : null,
      fertigKnopf()
    ]);
  }
  function linkFenster(k) {
    var a = doc.querySelector('[data-link="' + k + '"]'), jetzt = d.texte[k] || (a && a.getAttribute('data-ursprung')) || '';
    merken();
    var hinweis = h('p', { klasse: 'tipp', text: '' });
    function pruefen(w) { hinweis.textContent = !w.trim() || /^https?:\/\/\S+$/i.test(w.trim()) ? '' : 'Die Adresse muss mit https:// beginnen.'; }
    oeffneFenster('Wohin führt der Link?', [
      eingabeFeld('Adresse', jetzt, function (w) { d.texte[k] = w.trim(); pruefen(w); }, { platz: 'https://…', hilfe: 'Seite im Browser öffnen, Adresse oben kopieren und hier einfügen' }),
      hinweis,
      h('div', { klasse: 'werkzeuge' }, [knopf('Link ausprobieren', '', function () {
        var w = (d.texte[k] || jetzt).trim(); if (/^https?:\/\//i.test(w)) window.open(w, '_blank', 'noopener');
      })])
    ], [
      d.texte[k] ? h('span', { klasse: 'links' }, [knopf('Ursprünglicher Link', 'weg', function () { d.texte[k] = ''; geaendert(); schliessen(); })]) : null,
      fertigKnopf()
    ]);
  }
  // Hintergrundfarbe: freie Farbauswahl, Vorschau sofort auf der Seite
  var FARB_VORSCHLAEGE = [['', 'Logo-Rot (ursprünglich)', '#B0000C'], ['#7A0A2A', 'Weinrot'], ['#5B2A86', 'Violett'], ['#1D4E9E', 'Blau'], ['#0F6B75', 'Petrol'], ['#1F7A4A', 'Grün'], ['#B8560C', 'Orange'], ['#3A3A3A', 'Anthrazit']];
  function farbFenster() {
    merken();
    var jetzt = d.texte.hintergrund_farbe || '', wahl = h('input', { type: 'color', value: jetzt || '#B0000C', 'aria-label': 'Farbe frei wählen' });
    var code = h('input', { type: 'text', value: jetzt || '#B0000C', maxlength: 7, 'aria-label': 'Farbcode' });
    wahl.className = 'farbwahl'; code.className = 'farbcode';
    function setze(w, quelle) {
      d.texte.hintergrund_farbe = w; geaendert();
      if (win && win.toeFarbe) win.toeFarbe(w);
      if (quelle !== wahl) wahl.value = w || '#B0000C';
      if (quelle !== code) code.value = w || '#B0000C';
    }
    wahl.addEventListener('input', function () { setze(wahl.value.toUpperCase(), wahl); });
    code.addEventListener('input', function () { var w = code.value.trim(); if (/^#?[0-9A-Fa-f]{6}$/.test(w)) setze(('#' + w.replace('#', '')).toUpperCase(), code); });
    var reihe = h('div', { klasse: 'farbfelder' }, FARB_VORSCHLAEGE.map(function (v) {
      var b = h('button', { type: 'button', klasse: 'farbfeld', title: v[1], 'aria-label': v[1] });
      b.style.background = v[2] || v[0];
      b.addEventListener('click', function () { setze(v[0]); });
      return b;
    }));
    oeffneFenster('Hintergrundfarbe der Website', [
      h('p', { klasse: 'tipp', text: 'Jede Farbe ist möglich: im grossen Feld frei wählen oder einen Vorschlag antippen. Die Seite zeigt die Farbe sofort – erst «Speichern» macht sie öffentlich.' }),
      h('label', {}, ['Farbe frei wählen', h('div', { klasse: 'farbzeile' }, [wahl, code])]),
      h('label', {}, ['Vorschläge', reihe])
    ], [
      h('span', { klasse: 'links' }, [knopf('Ursprüngliches Rot', 'weg', function () { setze(''); })]),
      fertigKnopf()
    ], function () { fenster.classList.remove('farbe'); });
    fenster.classList.add('farbe');   // ohne Abdunkeln, damit man die Seite in der neuen Farbe sieht
  }
  document.getElementById('k-farbe').addEventListener('click', function () { if (d) farbFenster(); });

  function knopfFenster(k) {
    var el = doc.querySelector('[data-t="' + k + '"]');
    merken();
    oeffneFenster('Text auf dem Knopf', [
      eingabeFeld('Text', d.texte[k] || (el ? el.textContent.trim() : ''), function (w) { d.texte[k] = w.trim(); })
    ], [fertigKnopf()]);
  }

  // Gelb hervorheben (nur bei Texten mit data-t, mehrzeilig)
  var gelb = null;
  function gelbZeigen() {
    if (!gelb) return;
    var sel = win.getSelection(), el = sel.rangeCount ? (sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentNode)) : null;
    var feld = el && el.closest ? el.closest('[data-ed="t"]') : null;
    if (!feld || sel.isCollapsed || einzeilig(feld)) { gelb.hidden = true; return; }
    var r = sel.getRangeAt(0).getBoundingClientRect();
    var drin = el.closest('.hl');
    gelb.textContent = drin ? 'Gelb entfernen' : '★ Gelb hervorheben';
    gelb.style.left = Math.max(8, r.left) + 'px'; gelb.style.top = Math.max(8, r.top - 46) + 'px'; gelb.hidden = false;
  }
  function gelbUmschalten() {
    var sel = win.getSelection(); if (!sel.rangeCount) return;
    var el = sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentNode, feld = el.closest('[data-ed="t"]');
    if (!feld) return;
    merken();
    var drin = el.closest('.hl');
    if (drin) {
      while (drin.firstChild) drin.parentNode.insertBefore(drin.firstChild, drin);
      drin.remove();
    } else {
      var r = sel.getRangeAt(0), sp = doc.createElement('span'); sp.className = 'hl';
      try { r.surroundContents(sp); } catch (e) { sp.appendChild(r.extractContents()); r.insertNode(sp); }
      Array.prototype.forEach.call(sp.querySelectorAll('.hl'), function (x) { while (x.firstChild) x.parentNode.insertBefore(x.firstChild, x); x.remove(); });
    }
    feld.normalize(); eintragen(feld); gelb.hidden = true;
  }

  function textEinfuegen(el, text) {
    if (einzeilig(el)) text = text.replace(/\s*\r?\n\s*/g, ' ');
    text.split(/\r?\n/).forEach(function (zeile, i) {
      if (i) doc.execCommand('insertLineBreak');
      if (zeile) doc.execCommand('insertText', false, zeile);
    });
  }

  // ---------- Rahmen vorbereiten ----------
  var STIL = [
    '.reveal{opacity:1!important;transform:none!important;transition:none!important}',
    '[data-ed]{outline:2px dashed rgba(255,214,120,.5);outline-offset:3px;cursor:text;min-width:2em;transition:outline-color .15s}',
    '[data-ed]:hover{outline-color:rgba(255,214,120,1)}',
    '[data-ed]:focus{outline:3px solid #E3337E;outline-offset:4px}',
    '[data-leer]:empty::before{content:attr(data-leer);opacity:.55;font-style:italic}',
    '.course [data-feld]:empty{display:block;min-height:1.2em}',
    '.marquee{cursor:pointer;outline:2px dashed rgba(255,214,120,.5);outline-offset:-5px}.marquee:hover{outline-color:#ffd678}',
    '.marquee .track{animation:none!important}',
    '[data-foto]{cursor:grab;position:relative}[data-foto] button{pointer-events:none}',
    '[data-foto].ed-zieht{opacity:.3}[data-foto].ed-ziel{outline:4px solid #E3337E;outline-offset:3px;border-radius:14px}',
    '[data-foto]::after,[data-kursbild]::after,[data-bericht]::after{content:"✎";position:absolute;top:8px;right:8px;width:32px;height:32px;border-radius:50%;background:#fff;color:#E3337E;display:grid;place-items:center;font:700 17px system-ui;opacity:0;transition:opacity .15s;box-shadow:0 2px 8px rgba(0,0,0,.45);z-index:3}',
    '[data-foto]:hover::after,[data-kursbild]:hover::after,[data-bericht]:hover::after{opacity:1}',
    '[data-kursbild]{cursor:pointer;position:relative}',
    '[data-kursbild]:not(:has(img)){min-height:150px;display:grid;place-items:center;background:rgba(255,255,255,.08);border:3px dashed rgba(255,214,120,.8)}',
    '[data-kursbild]:not(:has(img))::before{content:"Foto wählen";color:#ffd678;font:800 16px system-ui}',
    '[data-bericht]{position:relative;cursor:pointer}',
    'article[data-kurs]{position:relative}',
    '.ed-werk{position:absolute;top:10px;left:10px;display:flex;gap:6px;z-index:4}',
    '.ed-knopf{border:0;border-radius:999px;padding:8px 14px;background:#fff;color:#1b1440;font:700 14px system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.35);line-height:1.1}',
    '.ed-knopf:hover{background:#ffe9f2}.ed-knopf.weg{color:#b01f48}.ed-knopf.rund{width:34px;height:34px;padding:0}',
    '.ed-plus{display:grid;place-items:center;min-height:150px;width:100%;border:3px dashed rgba(255,214,120,.85);border-radius:14px;color:#ffd678;background:rgba(255,255,255,.04);font:800 17px/1.35 system-ui,sans-serif;cursor:pointer;text-align:center;padding:16px}',
    '.ed-plus:hover{background:rgba(255,214,120,.12)}',
    '.ed-albumwerk{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 4px}',
    '.ed-gelb{position:fixed;z-index:99999;border:0;border-radius:10px;padding:9px 14px;background:#E3337E;color:#fff;font:700 14px system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.45);cursor:pointer}',
    'li[data-ed="l"],[data-tl] [data-ed="l"]{display:inline-block}',
    'img[data-bild]{cursor:pointer;outline:3px dashed rgba(255,214,120,.6);outline-offset:-6px;transition:outline-color .15s}img[data-bild]:hover{outline-color:#ffd678;filter:brightness(.92)}',
    '[data-ed-knopf]{outline:2px dashed rgba(255,214,120,.7);outline-offset:3px;cursor:pointer}',
    '[data-ed="z"]{display:block;min-height:1.2em}',
    '.ed-statisch{position:relative;z-index:5;vertical-align:middle;margin:4px 6px;padding:5px 11px;font-size:13px}',
    '.ed-zeile{display:inline-block;margin:10px 0 4px}',
    'details.cv>summary{cursor:text}'
  ].join('\n');

  function vorbereiten() {
    doc = rahmen.contentDocument; win = rahmen.contentWindow;
    var st = doc.createElement('style'); st.textContent = STIL; doc.head.appendChild(st);
    gelb = doc.createElement('button'); gelb.type = 'button'; gelb.className = 'ed-gelb'; gelb.hidden = true; doc.body.appendChild(gelb);
    gelb.addEventListener('mousedown', function (e) { e.preventDefault(); gelbUmschalten(); });
    doc.addEventListener('selectionchange', gelbZeigen);

    win.addEventListener('click', function (e) {
      var t = e.target; if (!t.closest) return;
      function halt() { e.preventDefault(); e.stopPropagation(); }
      var x;
      if ((x = t.closest('[data-ed-aktion]'))) { halt(); aktion(x.getAttribute('data-ed-aktion'), x.getAttribute('data-i'), x); return; }
      if ((x = t.closest('img[data-bild]'))) { halt(); bildFenster(x.getAttribute('data-bild')); return; }
      if ((x = t.closest('[data-ed-knopf]'))) { halt(); knopfFenster(x.getAttribute('data-t')); return; }
      if (t.closest('summary') || (t.closest('label') && t.closest('[data-ed]'))) e.preventDefault();
      if ((x = t.closest('[data-foto]'))) { halt(); var p = x.getAttribute('data-foto').split('.'); fotoFenster(+p[0], +p[1]); return; }
      if ((x = t.closest('[data-kursbild]'))) { halt(); kursbildFenster(+x.getAttribute('data-kursbild')); return; }
      if ((x = t.closest('[data-bericht]'))) { halt(); berichtFenster(+x.getAttribute('data-bericht')); return; }
      if ((x = t.closest('.marquee'))) { halt(); laufbandFenster(); return; }
      var a = t.closest('a');
      if (a && (t.closest('[contenteditable]') || (a.getAttribute('href') || '').charAt(0) !== '#')) e.preventDefault();
    }, true);
    win.addEventListener('submit', function (e) { e.preventDefault(); melden('Das Kontaktformular ist beim Bearbeiten ausgeschaltet.'); }, true);
    var gemerkt = null;
    win.addEventListener('focusin', function (e) { var el = e.target.closest && e.target.closest('[data-ed]'); if (el) { merken(); gemerkt = el; } });
    win.addEventListener('focusout', function () { gemerkt = null; });
    win.addEventListener('input', function (e) {
      var el = e.target.closest && e.target.closest('[data-ed]'); if (!el) return;
      if (gemerkt !== el) { merken(); gemerkt = el; }
      eintragen(el);
    });
    win.addEventListener('keydown', function (e) {
      var el = e.target.closest && e.target.closest('[data-ed]'); if (!el) return;
      if ((e.ctrlKey || e.metaKey) && /^[biu]$/i.test(e.key)) { e.preventDefault(); return; }
      if (e.key === 'Escape') { el.blur(); return; }
      if (el.getAttribute('data-ed') === 'z') {
        var ort = el.closest('[data-tab]'), zs = zellenVon(ort), nr = zs.indexOf(el), paar = nr - (nr % 2);
        if (e.key === 'Enter') { e.preventDefault(); zeileNeu(ort, el); return; }
        if (e.key === 'Backspace' && !zelleText(zs[paar]) && !zelleText(zs[paar + 1] || zs[paar])) { if (zeileWeg(ort, el)) e.preventDefault(); }
        return;
      }
      if (e.key !== 'Enter') {
        if (e.key === 'Backspace' && el.getAttribute('data-ed') === 'l' && !lesen(el)) {
          var li = el.closest('li'), ul = li && li.parentNode;
          if (ul && ul.querySelectorAll('li').length > 1) { e.preventDefault(); var vor = li.previousElementSibling || li.nextElementSibling; li.remove(); eintragen((vor.querySelector('[data-ed]') || vor)); setzeCursorAnsEnde(vor.querySelector('[data-ed]') || vor); }
        }
        return;
      }
      e.preventDefault();
      if (el.getAttribute('data-ed') === 'l') {          // neuer Punkt in der Liste
        var alt = el.closest('li'), neu = alt.cloneNode(true), ziel = neu.querySelector('[data-ed]') || neu;
        ziel.textContent = ''; alt.parentNode.insertBefore(neu, alt.nextSibling); ziel.focus(); return;
      }
      if (einzeilig(el)) { el.blur(); return; }
      doc.execCommand('insertLineBreak');
    });
    win.addEventListener('paste', function (e) {
      var el = e.target.closest && e.target.closest('[data-ed]'); if (!el) return;
      e.preventDefault(); textEinfuegen(el, (e.clipboardData || win.clipboardData).getData('text/plain') || '');
    });
    win.addEventListener('drop', function (e) { if (e.target.closest && e.target.closest('[data-ed]')) e.preventDefault(); }, true);

    // Fotos mit der Maus verschieben (auch in ein anderes Album)
    var ziehe = null;
    win.addEventListener('dragstart', function (e) {
      var li = e.target.closest && e.target.closest('[data-foto]'); if (!li) return;
      ziehe = li.getAttribute('data-foto'); li.classList.add('ed-zieht');
      e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', 'foto');
    });
    win.addEventListener('dragend', function () { ziehe = null; aufraeumen(); });
    function aufraeumen() { Array.prototype.forEach.call(doc.querySelectorAll('.ed-zieht,.ed-ziel'), function (x) { x.classList.remove('ed-zieht', 'ed-ziel'); }); }
    win.addEventListener('dragover', function (e) {
      if (!ziehe) return;
      var li = e.target.closest && e.target.closest('[data-foto],[data-fotos]'); if (!li) return;
      e.preventDefault(); e.dataTransfer.dropEffect = 'move';
      Array.prototype.forEach.call(doc.querySelectorAll('.ed-ziel'), function (x) { if (x !== li) x.classList.remove('ed-ziel'); });
      if (li.hasAttribute('data-foto')) li.classList.add('ed-ziel');
    });
    win.addEventListener('drop', function (e) {
      if (!ziehe) return;
      var ziel = e.target.closest && e.target.closest('[data-foto],[data-fotos]'); if (!ziel) return;
      e.preventDefault();
      var von = ziehe.split('.').map(Number), nach;
      if (ziel.hasAttribute('data-foto')) nach = ziel.getAttribute('data-foto').split('.').map(Number);
      else nach = [+ziel.getAttribute('data-fotos'), d.galerie[+ziel.getAttribute('data-fotos')].fotos.length];
      ziehe = null; aufraeumen();
      if (von[0] === nach[0] && von[1] === nach[1]) return;
      merken();
      // Das gezogene Foto nimmt den Platz des Fotos ein, auf das es fallen gelassen wurde
      var foto = d.galerie[von[0]].fotos.splice(von[1], 1)[0];
      d.galerie[nach[0]].fotos.splice(Math.min(nach[1], d.galerie[nach[0]].fotos.length), 0, foto);
      geaendert(); zeichnen();
    });
  }
  function setzeCursorAnsEnde(el) {
    el.focus(); var r = doc.createRange(); r.selectNodeContents(el); r.collapse(false);
    var s = win.getSelection(); s.removeAllRanges(); s.addRange(r);
  }

  // ---------- Seite zeichnen und mit Bedienelementen versehen ----------
  function dk(text, aktionName, i, klasse, titel) {
    var b = doc.createElement('button'); b.type = 'button'; b.className = 'ed-knopf ' + (klasse || '');
    b.textContent = text; b.setAttribute('data-ed-aktion', aktionName); if (i != null) b.setAttribute('data-i', i);
    if (titel) { b.title = titel; b.setAttribute('aria-label', titel); }
    return b;
  }
  function bearbeitbar(el, art) {
    el.setAttribute('contenteditable', 'true'); el.setAttribute('data-ed', art); el.spellcheck = true;
  }
  function zeichnen() {
    if (!win || !win.toeZeichnen) return;
    Array.prototype.forEach.call(doc.querySelectorAll('.ed-statisch'), function (x) { x.remove(); });
    win.toeZeichnen(d, true);
    Array.prototype.forEach.call(doc.querySelectorAll('[data-t]'), function (el) {
      if (el.closest('button')) { el.setAttribute('data-ed-knopf', '1'); el.title = 'Klicken = Text ändern'; return; }
      bearbeitbar(el, 't');
      if (!el.hasAttribute('data-leer')) el.setAttribute('data-leer', 'Leer lassen = ursprünglicher Text');
    });
    // Bilder, Links, Werdegang
    Array.prototype.forEach.call(doc.querySelectorAll('img[data-bild]'), function (img) { img.title = 'Klicken = Foto ändern'; });
    Array.prototype.forEach.call(doc.querySelectorAll('[data-link]:not([data-link-art])'), function (a) {
      var b = dk('🔗 Link', 'link', null, 'ed-statisch', 'Wohin der Link führt ändern'); b.setAttribute('data-schluessel', a.getAttribute('data-link'));
      a.insertAdjacentElement('afterend', b);
    });
    Array.prototype.forEach.call(doc.querySelectorAll('[data-tab]'), function (ort) {
      Array.prototype.forEach.call(ort.querySelectorAll('[data-zelle]'), function (x) {
        zelleBearbeitbar(x, /\.0$/.test(x.getAttribute('data-zelle')) ? (ort.tagName === 'DL' ? 'Jahr' : 'Titel') : (ort.tagName === 'DL' ? 'Was?' : 'Zusatz'));
      });
      var b = dk('＋ Zeile', 'zeile-neu', null, 'ed-statisch ed-zeile', 'Neue Zeile anhängen · Zeile löschen: beide Felder leeren und nochmals ⌫ drücken');
      b.setAttribute('data-schluessel', ort.getAttribute('data-tab'));
      ort.insertAdjacentElement('afterend', b);
    });
    Array.prototype.forEach.call(doc.querySelectorAll('details.cv'), function (x) { x.open = true; });
    Array.prototype.forEach.call(doc.querySelectorAll('[data-tl] li'), function (li) { bearbeitbar(li.querySelector('span') || li, 'l'); });
    Array.prototype.forEach.call(doc.querySelectorAll('[data-feld]'), function (el) { bearbeitbar(el, 'f'); });
    // Kurse
    Array.prototype.forEach.call(doc.querySelectorAll('article[data-kurs]'), function (a) {
      var i = +a.getAttribute('data-kurs'), w = doc.createElement('div'); w.className = 'ed-werk';
      if (i > 0) w.appendChild(dk('◀', 'kurs-links', i, 'rund', 'Kurs nach vorne'));
      if (i < d.kurse.length - 1) w.appendChild(dk('▶', 'kurs-rechts', i, 'rund', 'Kurs nach hinten'));
      w.appendChild(dk('✕', 'kurs-weg', i, 'rund weg', 'Kurs löschen'));
      a.appendChild(w);
    });
    var karten = doc.querySelector('#angebot .cards');
    if (karten) { var plus = dk('＋ Kurs hinzufügen', 'kurs-neu'); plus.className = 'ed-plus'; karten.appendChild(plus); }
    // Galerie
    var erstes = doc.querySelector('#galerie .gallery-intro');
    if (erstes) {
      var neuAlbum = dk('＋ Neues Album (erscheint zuoberst)', 'album-neu'); var hl = erstes.querySelector('.sec-title');
      var wrap = doc.createElement('div'); wrap.className = 'ed-albumwerk'; wrap.appendChild(neuAlbum);
      if (hl) hl.insertAdjacentElement('afterend', wrap); else erstes.appendChild(wrap);
    }
    Array.prototype.forEach.call(doc.querySelectorAll('[data-album]'), function (k) {
      var i = +k.getAttribute('data-album'), w = doc.createElement('div'); w.className = 'ed-albumwerk';
      if (i > 0) w.appendChild(dk('▲ Album nach oben', 'album-hoch', i));
      if (i < d.galerie.length - 1) w.appendChild(dk('▼ Album nach unten', 'album-runter', i));
      w.appendChild(dk('Album löschen', 'album-weg', i, 'weg'));
      k.appendChild(w);
    });
    Array.prototype.forEach.call(doc.querySelectorAll('[data-fotos]'), function (ul) {
      var li = doc.createElement('li'), b = dk('＋ Fotos hinzufügen\n(mehrere auf einmal möglich)', 'fotos-neu', ul.getAttribute('data-fotos'));
      b.className = 'ed-plus'; b.style.whiteSpace = 'pre-line'; li.appendChild(b); ul.appendChild(li);
    });
    Array.prototype.forEach.call(doc.querySelectorAll('[data-foto]'), function (li) { li.draggable = true; li.title = 'Klicken = ändern · Ziehen = verschieben'; });
    // Medien
    var presse = doc.querySelector('#medien .press');
    if (presse) { var pb = dk('＋ Bericht hinzufügen', 'bericht-neu'); pb.className = 'ed-plus'; presse.appendChild(pb); }
  }

  function aktion(name, i, knopfEl) {
    if (name === 'link') { linkFenster(knopfEl.getAttribute('data-schluessel')); return; }
    if (name === 'zeile-neu') { zeileNeu(doc.querySelector('[data-tab="' + knopfEl.getAttribute('data-schluessel') + '"]'), null); return; }
    i = i == null ? null : +i;
    if (name === 'kurs-neu') {
      merken(); d.kurse.push({ gruppe: '', titel: '', stufe: '', tag: '', zeit: '', hinweis: '', bild: '', bildtext: '' }); geaendert(); zeichnen();
      var neu = doc.querySelector('article[data-kurs="' + (d.kurse.length - 1) + '"] h3'); if (neu) { neu.scrollIntoView({ block: 'center' }); neu.focus(); }
      return;
    }
    if (name === 'kurs-weg') { if (!confirm('Den Kurs «' + (d.kurse[i].titel || 'ohne Namen') + '» löschen?')) return; merken(); d.kurse.splice(i, 1); }
    else if (name === 'kurs-links') { merken(); verschieben(d.kurse, i, i - 1); }
    else if (name === 'kurs-rechts') { merken(); verschieben(d.kurse, i, i + 1); }
    else if (name === 'album-neu') {
      merken(); d.galerie.unshift({ titel: '', text: '', nachweis: '', fotos: [] }); geaendert(); zeichnen();
      var t = doc.querySelector('[data-album="0"] h3'); if (t) { t.scrollIntoView({ block: 'center' }); t.focus(); }
      melden('Neues Album angelegt: Titel schreiben und Fotos hinzufügen.');
      return;
    }
    else if (name === 'album-weg') {
      var al = d.galerie[i];
      if (!confirm('Das Album «' + (al.titel || 'ohne Titel') + '» mit ' + al.fotos.length + ' Fotos löschen?')) return;
      merken(); d.galerie.splice(i, 1);
    }
    else if (name === 'album-hoch') { merken(); verschieben(d.galerie, i, i - 1); }
    else if (name === 'album-runter') { merken(); verschieben(d.galerie, i, i + 1); }
    else if (name === 'fotos-neu') {
      waehlen('image/*', true, function (dateien) { vieleHochladen(dateien, function (p) { d.galerie[i].fotos.push({ bild: p, beschreibung: '' }); }); });
      return;
    }
    else if (name === 'bericht-neu') {
      merken(); d.medien.push({ medium: '', titel: '', datum: '', adresse: '' }); geaendert(); zeichnen(); berichtFenster(d.medien.length - 1);
      return;
    }
    else return;
    geaendert(); zeichnen();
  }

  // ---------- Speichern, Abmelden, Start ----------
  kSpeichern.addEventListener('click', function () {
    if (doc && doc.activeElement && doc.activeElement.blur) doc.activeElement.blur();
    kSpeichern.disabled = true; stand.textContent = 'Wird gespeichert …';
    api('speichern', { inhalte: d }).then(function (a) {
      d = a.inhalte; vorbereitenDaten(); offen = false; verlauf = []; zeichnen(); zeigeStand();
      melden('Gespeichert. Die Änderungen sind jetzt auf der Website.');
    }, function (e) {
      zeigeStand(); melden(fehlerText(e), true);
      if (e.code === 401) { offen = false; location.replace('formular.html?ziel=seite'); }
    });
  });
  document.getElementById('k-abmelden').addEventListener('click', function () {
    if (offen && !confirm('Es gibt Änderungen, die noch nicht gespeichert sind. Trotzdem abmelden?')) return;
    api('abmelden', {}).then(function () { offen = false; location.replace('formular.html'); }, function (e) { melden(fehlerText(e), true); });
  });
  Array.prototype.forEach.call(document.querySelectorAll('.neben a[href="formular.html"]'), function (a) {
    a.addEventListener('click', function (e) { if (offen && !confirm('Es gibt Änderungen, die noch nicht gespeichert sind. Trotzdem wechseln?')) e.preventDefault(); else offen = false; });
  });

  function vorbereitenDaten() {
    ['kurse', 'galerie', 'medien'].forEach(function (k) { if (!Array.isArray(d[k])) d[k] = []; });
    d.galerie.forEach(function (al) { if (!Array.isArray(al.fotos)) al.fotos = []; });
    if (!d.texte || typeof d.texte !== 'object' || Array.isArray(d.texte)) d.texte = {};
  }

  api('stand').then(function (a) {
    if (!a.eingerichtet || !a.drin) { location.replace('formular.html?ziel=seite'); return; }
    return api('laden').then(function (l) {
      d = l.inhalte || {}; vorbereitenDaten();
      rahmen.addEventListener('load', function () {
        vorbereiten(); zeichnen();
        warten.hidden = true; rahmen.hidden = false; zeigeStand();
      });
      rahmen.src = '../?bearbeiten=1&neu=1';
      if (l.schreibbar === false) melden('Achtung: Der Server erlaubt das Speichern noch nicht (Schreibrecht fehlt). Bitte Jeangi melden.', true);
    });
  }).catch(function (e) {
    warten.textContent = 'Die Bearbeitung konnte nicht geladen werden: ' + fehlerText(e);
  });
})();
