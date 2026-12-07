// Bearbeitungsseite Toe & Heel: Anmelden, Kurse / Galerie / Medien / Texte ändern, Fotos hochladen.
// Spricht nur mit api.php im selben Ordner. Fotos werden schon hier im Browser verkleinert (längste Seite 1800 Punkte).
(function () {
  'use strict';
  var buehne = document.getElementById('buehne');
  var leiste = document.getElementById('speicherleiste'), stand = document.getElementById('speicher-stand'), kSpeichern = document.getElementById('k-speichern');
  var kopfKnoepfe = document.getElementById('kopf-knoepfe'), meldungFeld = document.getElementById('meldung');
  var marke = '', d = null, offen = false, zurSeite = true, reiter = 'kurse', laeuft = 0, meldungZeit;

  // Welche Texte bearbeitet werden können (Schlüssel = data-t / data-tl in index.html)
  var TEXTE = [
    ['Ganz oben', [['kopf_zeile', 'Kleine Zeile über dem Titel'], ['kopf_titel', 'Grosser Titel', 'Wörter zwischen zwei Sternchen werden farbig, z. B. *Stepptanzen!*', 2], ['kopf_text', 'Text unter dem Titel', '', 3], ['knopf_schnuppern', 'Knopf links (rosa)', 'Führt zum Kontaktformular'], ['knopf_show', 'Knopf «Show buchen»', 'Gilt für beide Knöpfe dieser Art (oben und bei der Showgruppe)'], ['laufband', 'Laufband unter dem Titel', 'Ein Stichwort pro Zeile – die Sterne dazwischen kommen von selbst', 5]]],
    ['Kurse', [['kurse_titel', 'Titel', 'Neue Zeile = Zeilenumbruch im Titel', 2], ['kurse_text', 'Text unter dem Titel', '', 3], ['ferienpass_titel', 'Kasten links: Titel'], ['ferienpass_text', 'Kasten links: Text', '', 2], ['ort_text', 'Trainingsort']]],
    ['Showgruppe', [['show_titel', 'Titel', '', 2], ['show_text', 'Text', '', 3], ['show_anlaesse', 'Anlässe', 'Ein Anlass pro Zeile', 5], ['show_punkte', 'Aufzählung mit Sternen', 'Ein Punkt pro Zeile', 4]]],
    ['Kursleitung', [['leitung_text', 'Text unter dem Namen', '', 3], ['leitung_zitat', 'Zitat', '', 3]]],
    ['Galerie und Medien', [['galerie_titel', 'Titel der Galerie', '', 2], ['medien_titel', 'Titel «Medien»', '', 2], ['tv_zeile', 'Fernsehbeitrag: Sender und Datum'], ['tv_titel', 'Fernsehbeitrag: Titel'], ['tv_text', 'Fernsehbeitrag: Text', '', 4]]],
    ['Kontakt', [['kontakt_titel', 'Titel', '', 2], ['kontakt_text', 'Text', '', 3]]]
  ];

  // ---------- Helfer ----------
  function h(art, eigenschaften, kinder) {
    var e = document.createElement(art), k;
    for (k in (eigenschaften || {})) {
      var w = eigenschaften[k];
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
  function geaendert() { offen = true; zeigeStand(); }
  function zeigeStand() {
    leiste.classList.toggle('offen', offen);
    stand.textContent = laeuft ? 'Foto wird hochgeladen …' : (offen ? 'Noch nicht gespeichert' : 'Alles gespeichert');
    kSpeichern.disabled = !offen || laeuft > 0;
  }
  window.addEventListener('beforeunload', function (e) { if (offen) { e.preventDefault(); e.returnValue = ''; } });

  // ---------- Foto verkleinern und hochladen ----------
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

  // ---------- Bausteine ----------
  function feld(obj, schluessel, titel, o) {
    o = o || {};
    var e = o.zeilen ? h('textarea', { rows: o.zeilen }) : h('input', { type: 'text' });
    e.value = obj[schluessel] || '';
    if (o.platz) e.placeholder = o.platz;
    e.addEventListener('input', function () { obj[schluessel] = e.value; geaendert(); if (o.beiEingabe) o.beiEingabe(e.value); });
    return h('label', { klasse: o.breit ? 'breit' : '' }, [titel, o.hilfe ? h('small', { text: o.hilfe }) : null, e]);
  }
  function listenKnoepfe(liste, i, name) {
    return [
      h('button', { klasse: 'knopf symbol', type: 'button', title: 'Nach oben', 'aria-label': 'Nach oben', disabled: i === 0, onclick: function () { tauschen(liste, i, i - 1); } }, ['↑']),
      h('button', { klasse: 'knopf symbol', type: 'button', title: 'Nach unten', 'aria-label': 'Nach unten', disabled: i === liste.length - 1, onclick: function () { tauschen(liste, i, i + 1); } }, ['↓']),
      h('button', { klasse: 'knopf klein weg', type: 'button', onclick: function () { if (confirm('«' + name + '» wirklich entfernen?')) { liste.splice(i, 1); geaendert(); zeichnen(); } } }, ['Entfernen'])
    ];
  }
  function tauschen(liste, a, b) { var t = liste[a]; liste[a] = liste[b]; liste[b] = t; geaendert(); zeichnen(); }

  // ---------- Reiter ----------
  function kurse() {
    var teile = [h('p', { klasse: 'einleitung', text: 'Die Kurse erscheinen auf der Website in dieser Reihenfolge.' })];
    d.kurse.forEach(function (k, i) {
      var titel = h('h3', { text: k.titel || 'Neuer Kurs' });
      var bild = k.bild ? h('img', { src: '../' + k.bild, alt: '' }) : h('div', { klasse: 'leer', text: 'Kein Foto' });
      teile.push(h('section', { klasse: 'karte' }, [
        h('div', { klasse: 'karte-kopf' }, [titel].concat(listenKnoepfe(d.kurse, i, k.titel || 'Kurs'))),
        h('div', { klasse: 'bildfeld' }, [bild, h('div', {}, [
          h('button', { klasse: 'knopf klein', type: 'button', onclick: function () {
            waehlen('image/*', false, function (f) { hochladen(f[0]).then(function (p) { k.bild = p; geaendert(); zeichnen(); }, function (e) { melden(fehlerText(e), true); }); });
          } }, [k.bild ? 'Anderes Foto wählen' : 'Foto wählen'])
        ])]),
        h('div', { klasse: 'felder' }, [
          feld(k, 'titel', 'Titel', { beiEingabe: function (w) { titel.textContent = w || 'Neuer Kurs'; } }),
          feld(k, 'gruppe', 'Für wen', { platz: 'z. B. Kinder' }),
          feld(k, 'stufe', 'Stufe', { platz: 'z. B. Ab 9 Jahren · Anfänger' }),
          feld(k, 'tag', 'Tag', { platz: 'z. B. Mittwochs' }),
          feld(k, 'zeit', 'Zeit', { platz: 'z. B. 18.15–19.00 Uhr' }),
          feld(k, 'bildtext', 'Was zeigt das Foto?', { hilfe: 'Für Menschen, die das Bild nicht sehen können' }),
          feld(k, 'hinweis', 'Hinweis', { breit: true, zeilen: 2 })
        ])
      ]));
    });
    teile.push(h('button', { klasse: 'knopf dazu', type: 'button', onclick: function () { d.kurse.push({ gruppe: '', titel: '', stufe: '', tag: '', zeit: '', hinweis: '', bild: '', bildtext: '' }); geaendert(); zeichnen(); } }, ['+ Kurs hinzufügen']));
    return teile;
  }

  function galerie() {
    var teile = [h('p', { klasse: 'einleitung', text: 'Jedes Album hat einen Titel, einen kurzen Text und beliebig viele Fotos. Fotos vom Handy werden automatisch verkleinert.' })];
    d.galerie.forEach(function (a, i) {
      var titel = h('h3', { text: a.titel || 'Neues Album' });
      var fotos = h('ul', { klasse: 'fotos' }, a.fotos.map(function (f, n) {
        var eingabe = h('input', { type: 'text', placeholder: 'Was ist zu sehen?', 'aria-label': 'Beschreibung des Fotos' });
        eingabe.value = f.beschreibung || '';
        eingabe.addEventListener('input', function () { f.beschreibung = eingabe.value; geaendert(); });
        return h('li', {}, [
          h('img', { src: '../' + f.bild, alt: '', loading: 'lazy' }), eingabe,
          h('div', { klasse: 'reihe' }, [
            h('button', { klasse: 'knopf symbol', type: 'button', title: 'Nach vorne', 'aria-label': 'Nach vorne', disabled: n === 0, onclick: function () { tauschen(a.fotos, n, n - 1); } }, ['←']),
            h('button', { klasse: 'knopf symbol', type: 'button', title: 'Nach hinten', 'aria-label': 'Nach hinten', disabled: n === a.fotos.length - 1, onclick: function () { tauschen(a.fotos, n, n + 1); } }, ['→']),
            h('button', { klasse: 'knopf symbol weg', type: 'button', title: 'Foto entfernen', 'aria-label': 'Foto entfernen', onclick: function () { a.fotos.splice(n, 1); geaendert(); zeichnen(); } }, ['✕'])
          ])
        ]);
      }));
      var knopf = h('button', { klasse: 'knopf', type: 'button', onclick: function () {
        waehlen('image/*', true, function (dateien) {
          var fertig = 0, fehler = 0;
          knopf.disabled = true;
          (function naechste() {
            if (!dateien.length) { knopf.disabled = false; zeichnen(); melden(fehler ? fehler + ' Foto(s) konnten nicht hochgeladen werden.' : fertig + (fertig === 1 ? ' Foto' : ' Fotos') + ' hinzugefügt – jetzt noch speichern.', fehler > 0); return; }
            var f = dateien.shift(); knopf.textContent = 'Lädt hoch … noch ' + (dateien.length + 1);
            hochladen(f).then(function (p) { a.fotos.push({ bild: p, beschreibung: '' }); fertig++; geaendert(); }, function () { fehler++; }).then(naechste);
          })();
        });
      } }, ['+ Fotos hinzufügen']);
      teile.push(h('section', { klasse: 'karte' }, [
        h('div', { klasse: 'karte-kopf' }, [titel].concat(listenKnoepfe(d.galerie, i, a.titel || 'Album'))),
        h('div', { klasse: 'felder' }, [
          feld(a, 'titel', 'Titel', { beiEingabe: function (w) { titel.textContent = w || 'Neues Album'; } }),
          feld(a, 'nachweis', 'Wer hat fotografiert?', { platz: 'z. B. Fotos: Martin Ziegler PHOTO' }),
          feld(a, 'text', 'Text', { breit: true, zeilen: 3 })
        ]),
        fotos, knopf
      ]));
    });
    teile.push(h('button', { klasse: 'knopf dazu', type: 'button', onclick: function () { d.galerie.unshift({ titel: '', text: '', nachweis: '', fotos: [] }); geaendert(); zeichnen(); window.scrollTo(0, 0); } }, ['+ Neues Album (erscheint zuoberst)']));
    return teile;
  }

  function medien() {
    var teile = [h('p', { klasse: 'einleitung', text: 'Berichte aus Zeitung, Radio und Fernsehen. Entweder einen Link einfügen oder den Bericht als PDF hochladen.' })];
    d.medien.forEach(function (m, i) {
      var titel = h('h3', { text: m.medium || 'Neuer Bericht' });
      var adr = feld(m, 'adresse', 'Link oder Datei', { breit: true, platz: 'https://…' });
      teile.push(h('section', { klasse: 'karte' }, [
        h('div', { klasse: 'karte-kopf' }, [titel].concat(listenKnoepfe(d.medien, i, m.medium || 'Bericht'))),
        h('div', { klasse: 'felder' }, [
          feld(m, 'medium', 'Zeitung oder Sender', { beiEingabe: function (w) { titel.textContent = w || 'Neuer Bericht'; } }),
          feld(m, 'datum', 'Datum', { platz: 'z. B. 27. März 2025' }),
          feld(m, 'titel', 'Titel des Berichts', { breit: true }),
          adr
        ]),
        h('button', { klasse: 'knopf klein', type: 'button', onclick: function () {
          waehlen('application/pdf,image/*', false, function (f) { hochladen(f[0]).then(function (p) { m.adresse = p; adr.querySelector('input').value = p; geaendert(); melden('Datei hochgeladen – jetzt noch speichern.'); }, function (e) { melden(fehlerText(e), true); }); });
        } }, ['PDF oder Bild hochladen'])
      ]));
    });
    teile.push(h('button', { klasse: 'knopf dazu', type: 'button', onclick: function () { d.medien.push({ medium: '', titel: '', datum: '', adresse: '' }); geaendert(); zeichnen(); } }, ['+ Bericht hinzufügen']));
    return teile;
  }

  function texte() {
    var teile = [h('p', { klasse: 'tipp', text: 'Hier stehen die Texte der Website. Einfach überschreiben und unten auf «Speichern» tippen. Ein leeres Feld zeigt wieder den ursprünglichen Text.' })];
    TEXTE.forEach(function (g) {
      teile.push(h('h3', { klasse: 'gruppe-titel', text: g[0] }));
      teile.push(h('section', { klasse: 'karte' }, g[1].map(function (f) { return feld(d.texte, f[0], f[1], { hilfe: f[2], zeilen: f[3] || 0 }); })));
    });
    return teile;
  }

  var REITER = [['kurse', 'Kurse', kurse], ['galerie', 'Galerie', galerie], ['medien', 'Medien', medien], ['texte', 'Texte', texte]];
  function zeichnen() {
    var y = window.scrollY, jetzt = REITER.filter(function (r) { return r[0] === reiter; })[0];
    buehne.textContent = '';
    buehne.appendChild(h('div', { klasse: 'reiter', role: 'tablist' }, REITER.map(function (r) {
      return h('button', { type: 'button', role: 'tab', 'aria-selected': String(r[0] === reiter), onclick: function () { reiter = r[0]; zeichnen(); window.scrollTo(0, 0); } }, [r[1]]);
    })));
    jetzt[2]().forEach(function (t) { buehne.appendChild(t); });
    window.scrollTo(0, y); zeigeStand();
  }

  // ---------- Anmelden ----------
  function tor(titel, text, felder, knopfText, senden) {
    var fehler = h('p', { klasse: 'fehler', hidden: true }), knopf = h('button', { klasse: 'knopf haupt', type: 'submit' }, [knopfText]);
    var form = h('form', { klasse: 'tor', onsubmit: function (e) {
      e.preventDefault(); fehler.hidden = true; knopf.disabled = true;
      senden(form).then(null, function (f) { fehler.textContent = fehlerText(f); fehler.hidden = false; }).then(function () { knopf.disabled = false; });
    } }, [h('h2', { text: titel }), h('p', { text: text })].concat(felder, [fehler, knopf]));
    kopfKnoepfe.hidden = true; leiste.hidden = true;
    buehne.textContent = ''; buehne.appendChild(form);
    var erstes = form.querySelector('input'); if (erstes) erstes.focus();
  }
  function eingabe(titel, name, auto, mehr) { var i = h('input', { type: name === 'startcode' ? 'text' : 'password', name: name, autocomplete: auto, required: true }); return h('label', {}, [titel, mehr ? h('small', { text: mehr }) : null, i]); }

  function zeigeAnmelden() {
    tor('Anmelden', 'Bitte gib das Passwort für die Bearbeitung ein.', [eingabe('Passwort', 'passwort', 'current-password')], 'Anmelden', function (f) {
      return api('anmelden', { passwort: f.passwort.value }).then(oeffnen);
    });
  }
  function zeigeEinrichten() {
    tor('Willkommen', 'Lege einmalig dein eigenes Passwort fest. Den Startcode hast du von Jeangi bekommen.', [
      eingabe('Startcode', 'startcode', 'off'),
      eingabe('Dein neues Passwort', 'passwort', 'new-password', 'Mindestens 10 Zeichen. Niemandem weitergeben.'),
      eingabe('Passwort wiederholen', 'passwort2', 'new-password')
    ], 'Passwort festlegen', function (f) {
      if (f.passwort.value !== f.passwort2.value) return Promise.reject(new Error('Die beiden Passwörter sind nicht gleich.'));
      return api('einrichten', { startcode: f.startcode.value, passwort: f.passwort.value }).then(oeffnen);
    });
  }
  function oeffnen() {
    return api('laden').then(function (a) {
      d = a.inhalte || {};
      ['kurse', 'galerie', 'medien'].forEach(function (k) { if (!Array.isArray(d[k])) d[k] = []; });
      d.galerie.forEach(function (al) { if (!Array.isArray(al.fotos)) al.fotos = []; });
      if (!d.texte || typeof d.texte !== 'object' || Array.isArray(d.texte)) d.texte = {};
      // Kam die Person von der Seiten-Ansicht (nur zum Anmelden), geht es dorthin zurück
      // Nach dem Anmelden immer in die Seiten-Ansicht (Standard); die Formular-Ansicht bleibt nur offen,
      // wenn man schon angemeldet war und sie bewusst geoeffnet hat oder beim Speichern neu anmelden musste.
      if (zurSeite || /[?&]ziel=seite(&|$)/.test(location.search)) { location.replace("./"); return; }
      offen = false; kopfKnoepfe.hidden = false; leiste.hidden = false; zeichnen();
      if (a.schreibbar === false) melden('Achtung: Der Server erlaubt das Speichern noch nicht (Schreibrecht fehlt). Bitte Jeangi melden.', true);
    });
  }

  kSpeichern.addEventListener('click', function () {
    kSpeichern.disabled = true; stand.textContent = 'Wird gespeichert …';
    api('speichern', { inhalte: d }).then(function (a) {
      var y = window.scrollY; d = a.inhalte; offen = false; zeichnen(); window.scrollTo(0, y);
      melden('Gespeichert. Die Änderungen sind jetzt auf der Website.');
    }, function (e) {
      zeigeStand(); melden(fehlerText(e), true);
      if (e.code === 401) { zurSeite = false; zeigeAnmelden(); }
    });
  });
  document.getElementById('k-abmelden').addEventListener('click', function () {
    if (offen && !confirm('Es gibt Änderungen, die noch nicht gespeichert sind. Trotzdem abmelden?')) return;
    api('abmelden', {}).then(function () { offen = false; d = null; zurSeite = true; zeigeAnmelden(); }, function (e) { melden(fehlerText(e), true); });
  });

  // Passwort ändern
  var pw = document.getElementById('pw-fenster'), pwFehler = document.getElementById('pw-fehler');
  document.getElementById('k-passwort').addEventListener('click', function () { document.getElementById('pw-form').reset(); pwFehler.hidden = true; pw.showModal(); });
  document.getElementById('pw-zu').addEventListener('click', function () { pw.close(); });
  document.getElementById('pw-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var alt = document.getElementById('pw-alt').value, neu = document.getElementById('pw-neu').value;
    if (neu !== document.getElementById('pw-neu2').value) { pwFehler.textContent = 'Die beiden neuen Passwörter sind nicht gleich.'; pwFehler.hidden = false; return; }
    api('passwort', { alt: alt, neu: neu }).then(function () { pw.close(); melden('Das Passwort ist geändert.'); }, function (f) { pwFehler.textContent = fehlerText(f); pwFehler.hidden = false; });
  });

  // ---------- Start ----------
  api('stand').then(function (a) {
    zurSeite = !a.drin;
    if (!a.eingerichtet) zeigeEinrichten(); else if (a.drin) return oeffnen(); else zeigeAnmelden();
  }).catch(function () {
    buehne.textContent = '';
    buehne.appendChild(h('div', { klasse: 'tor' }, [h('h2', { text: 'Noch nicht verfügbar' }), h('p', { text: 'Die Bearbeitung funktioniert erst, wenn die Website beim neuen Anbieter liegt.' })]));
  });
})();
