(function () {
  // Sanftes Einblenden beim Scrollen
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Handy-Menü nach dem Antippen schliessen
  var check = document.getElementById('nav-check');
  if (check) {
    document.querySelectorAll('nav.main a').forEach(function (a) {
      a.addEventListener('click', function () { check.checked = false; });
    });
  }

  // Knöpfe «Schnupperstunde» / «Show buchen» wählen das Anliegen vor
  var anliegen = document.getElementById('anliegen');
  document.querySelectorAll('[data-anliegen]').forEach(function (a) {
    a.addEventListener('click', function () {
      if (!anliegen) return;
      anliegen.value = a.dataset.anliegen === 'show' ? 'Show buchen' : 'Schnuppern';
    });
  });

  // Kontaktformular: öffnet das E-Mail-Programm mit fertigem Text
  var form = document.getElementById('kontakt-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = new FormData(form);
      var betreff = 'Anfrage: ' + f.get('Anliegen');
      var text = 'Name: ' + f.get('Name') + '\n' +
        'Erreichbar unter: ' + f.get('Erreichbar unter') + '\n' +
        'Anliegen: ' + f.get('Anliegen') + '\n\n' + (f.get('Nachricht') || '');
      window.location.href = 'mailto:toeandheel@gmx.ch?subject=' +
        encodeURIComponent(betreff) + '&body=' + encodeURIComponent(text);
    });
  }

  // Galerie: Bild in gross mit Blättern, Tastatur und Wischen
  var box = document.getElementById('lightbox');
  if (!box || !box.showModal) return;
  var img = document.getElementById('lb-img');
  var count = document.getElementById('lb-count');
  var list = [];
  var pos = 0;

  function show(i) {
    pos = (i + list.length) % list.length;
    img.src = list[pos].dataset.full;
    img.alt = list[pos].querySelector('img').alt;
    count.textContent = (pos + 1) + ' / ' + list.length;
  }

  // ein Klick auf irgendein Galerie-Foto (auch später nachgeladene) öffnet die Grossansicht
  document.addEventListener('click', function (e) {
    var knopf = e.target.closest ? e.target.closest('[data-gallery] button') : null;
    if (!knopf) return;
    list = Array.prototype.slice.call(knopf.closest('[data-gallery]').querySelectorAll('button'));
    show(list.indexOf(knopf));
    box.showModal();
  });

  box.querySelector('.lb-close').addEventListener('click', function () { box.close(); });
  box.querySelector('.lb-prev').addEventListener('click', function () { show(pos - 1); });
  box.querySelector('.lb-next').addEventListener('click', function () { show(pos + 1); });
  box.addEventListener('click', function (e) {
    if (e.target === box || e.target.classList.contains('lb-inner')) box.close();
  });
  box.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(pos - 1);
    if (e.key === 'ArrowRight') show(pos + 1);
  });
  var startX = null;
  box.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(pos + (dx < 0 ? 1 : -1));
    startX = null;
  }, { passive: true });
})();

// Steppgeräusch beim Logo: echte Aufnahme von Stepptänzern (ton/steppen4.wav)
// Browser spielen Ton erst, nachdem die Person einmal geklickt, getippt oder eine Taste gedrückt hat. Das lässt sich nicht umgehen;
// deshalb wird hier alles so vorbereitet, dass der Ton ab diesem ersten Moment sofort und zuverlässig da ist.
(function () {
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  var ctx = null, roh = null, aufnahme = null, entschluesseln = null, letzter = 0, wartet = null;

  // Tondatei schon beim Öffnen der Seite holen (das ist ohne Klick erlaubt)
  var holen = fetch('ton/steppen4.wav')
    .then(function (r) { return r.arrayBuffer(); })
    .then(function (d) { roh = d; })
    .catch(function () {});

  function vorbereiten() {
    if (!ctx) { try { ctx = new AC(); } catch (e) { return; } }
    if (ctx.state === 'suspended') { ctx.resume().catch(function () {}); }
    if (!aufnahme && !entschluesseln) {
      entschluesseln = holen.then(function () {
        if (!roh) throw new Error('keine Tondatei');
        return ctx.decodeAudioData(roh.slice(0));
      }).then(function (bild) { aufnahme = bild; })
        .catch(function () { entschluesseln = null; });
    }
  }
  function bereit() { return !!ctx && ctx.state === 'running' && !!aufnahme; }

  function abspielen(verzug) {
    letzter = Date.now();
    var quelle = ctx.createBufferSource(); quelle.buffer = aufnahme;
    var laut = ctx.createGain(); laut.gain.value = 0.9;
    quelle.connect(laut); laut.connect(ctx.destination);
    quelle.start(ctx.currentTime + (verzug || 0));
  }

  function steppen(verzug) {
    if (Date.now() - letzter < 900) return;
    vorbereiten();
    if (bereit()) { abspielen(verzug); return; }
    // Ton wacht gerade auf oder wird noch geladen: bis zu 2 Sekunden lang nachfassen, dann einmal spielen
    if (wartet) return;
    var versuche = 0;
    wartet = setInterval(function () {
      versuche++;
      if (bereit()) { clearInterval(wartet); wartet = null; if (Date.now() - letzter >= 900) abspielen(0); }
      else if (versuche > 25) { clearInterval(wartet); wartet = null; }
    }, 80);
  }

  // Erste Berührung der Seite, egal wo: Ton freischalten
  ['pointerdown', 'pointerup', 'mousedown', 'click', 'keydown', 'touchstart', 'touchend'].forEach(function (ev) {
    window.addEventListener(ev, vorbereiten, { passive: true, capture: true });
  });

  var ziele = document.querySelectorAll('.site-head .logo, footer .brand img');
  ziele.forEach(function (el) {
    el.addEventListener('mouseenter', function () { steppen(0.34); });
    el.addEventListener('click', function () { steppen(0); });
    el.addEventListener('touchend', function () { steppen(0); }, { passive: true });
  });
})();

// Logo-Bewegung: zufällig eine andere bei jedem Darüberfahren (Maus) oder Antippen (Finger); oben elf, unten fünf.
// Der Effekt hängt an der Klasse «aktiv», nie an :hover, weil ein Handy «Maus darüber» nach dem Antippen nicht mehr loslässt.
(function () {
  function einrichten(traeger, bild, vorsatz, arten) {
    if (!traeger || !bild) return;
    var letzte = -1, uhr = null, zuletztGetippt = 0;
    function waehlen() {
      var i;
      do { i = Math.floor(Math.random() * arten.length); } while (i === letzte && arten.length > 1);
      letzte = i;
      arten.forEach(function (a) { bild.classList.remove(vorsatz + a); });
      bild.classList.add(vorsatz + arten[i]);
    }
    function an() { waehlen(); traeger.classList.add('aktiv'); }
    function aus() { traeger.classList.remove('aktiv'); }
    function tippen() {
      var jetzt = Date.now();
      if (jetzt - zuletztGetippt < 350) return;   // derselbe Tipp kommt als mehrere Ereignisse
      zuletztGetippt = jetzt;
      clearTimeout(uhr);
      traeger.classList.remove('aktiv');
      void bild.offsetWidth;                      // Bewegung sicher neu starten
      an();
      uhr = setTimeout(aus, 2000);
    }
    function istMaus(e) { return e.pointerType === 'mouse'; }

    waehlen();
    if (window.PointerEvent) {
      traeger.addEventListener('pointerenter', function (e) { if (istMaus(e)) { clearTimeout(uhr); an(); } });
      traeger.addEventListener('pointerleave', function (e) { if (istMaus(e)) aus(); });
      traeger.addEventListener('pointerup', function (e) { if (!istMaus(e)) tippen(); });
    } else {
      traeger.addEventListener('mouseenter', an);
      traeger.addEventListener('mouseleave', aus);
    }
    traeger.addEventListener('touchend', tippen, { passive: true });
    traeger.addEventListener('click', function (e) { if (e.pointerType && e.pointerType !== 'mouse') tippen(); });
  }

  var kopf = document.querySelector('.site-head .logo');
  einrichten(kopf, kopf && kopf.querySelector('.logo-mark'), 'bw-',
    ['ruhig', 'huepf', 'pendel', 'pirouette', 'herz', 'seite', 'muenze', 'ferse', 'licht', 'pudding', 'verbeugung']);
  var fuss = document.querySelector('footer .brand img');
  einrichten(fuss, fuss, 'fw-', ['pendel', 'herz', 'pirouette', 'huepf', 'pudding']);
})();

// Bühnen-Version: ein Scheinwerfer über dem Foto der Tänzerin; sein Lichtkegel läuft im Foto weiter (ein Strahl, ein Takt)
(function () {
  var fx = document.querySelector('.hero .stage-fx');
  var bogen = document.querySelector('.hero-visual .arch');
  if (!fx || !bogen) return;
  var kegel = fx.querySelectorAll('.beam'), lampen = fx.querySelectorAll('.traverse i');
  if (kegel.length < 5 || lampen.length < 5) return;
  var LINSE = 53, farben = ['', '', '#FFE7C2', '#FF7AB6'];

  function ausrichten() {
    var f = fx.getBoundingClientRect(), b = bogen.getBoundingClientRect();
    if (!f.width || !b.width) return;
    var n = innerWidth < 700 ? 2 : 3;                 // am Handy der mittlere, sonst der vierte Scheinwerfer
    for (var i = 2; i <= 3; i++) {                    // den jeweils anderen an seinen normalen Platz zurück
      if (i !== n) { lampen[i].style.left = ''; kegel[i].style.removeProperty('--x'); }
    }
    var x = ((b.left + b.width / 2 - f.left) / f.width * 100).toFixed(2) + '%';
    lampen[n].style.left = x;
    kegel[n].style.setProperty('--x', x);
    var oy = (f.top + LINSE) - b.top;                 // Linse liegt so viele Pixel über der Oberkante des Fotos
    var stil = getComputedStyle(kegel[n]);
    bogen.style.setProperty('--oy', oy.toFixed(1) + 'px');
    bogen.style.setProperty('--dauer', stil.animationDuration.split(',')[0]);
    bogen.style.setProperty('--verzug', stil.animationDelay.split(',')[0]);
    bogen.style.setProperty('--fc', farben[n]);
    bogen.style.setProperty('--fleck', (Math.tan(13 * Math.PI / 180) * (b.height * 0.84 - oy)).toFixed(1) + 'px');
    angleichen(kegel[n]);
  }

  // beide Bewegungen auf denselben Startzeitpunkt legen
  function angleichen(strahl) {
    if (!strahl.getAnimations || !document.getAnimations) return;
    var vorbild = strahl.getAnimations()[0];
    if (!vorbild || vorbild.startTime === null) return;
    document.getAnimations().forEach(function (a) {
      var e = a.effect;
      if (e && e.target === bogen && (e.pseudoElement === '::after' || e.pseudoElement === '::before')) {
        try { a.startTime = vorbild.startTime; } catch (err) {}
      }
    });
  }

  ausrichten();
  window.addEventListener('load', ausrichten);
  window.addEventListener('resize', ausrichten);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ausrichten);
  setTimeout(ausrichten, 600);
  setTimeout(ausrichten, 2000);
})();

// Inhalte aus inhalte.json: Kurse, Galerie und Medienberichte lassen sich über die Bearbeitungs-Oberfläche ändern.
// Was fest in der Seite steht, bleibt als Reserve stehen, falls die Datei einmal nicht geladen werden kann.
(function () {
  if (!document.getElementById('galerie') || !window.fetch) return;
  function el(art, klasse, inhalt) { var e = document.createElement(art); if (klasse) e.className = klasse; if (inhalt) e.textContent = inhalt; return e; }
  function pfad(w) { return String(w || '').replace(/^\/+/, ''); }           // immer relativ, damit es unter jeder Adresse stimmt
  function zeit(t) { return String(t || '').replace(/ Uhr$/, '\u00a0Uhr'); }
  var farben = ['var(--tomato)', 'var(--night)', 'var(--mustard)'];

  // ed = Bearbeitungsansicht (admin/): leere Felder trotzdem zeigen und jede Stelle mit ihrem Platz in den Daten markieren
  var ed = false;
  function feld(eltern, art, klasse, wert, ort, leer) {
    if (!wert && !ed) return null;
    var e = el(art, klasse, wert);
    if (ed) { e.setAttribute('data-feld', ort); e.setAttribute('data-leer', leer); }
    eltern.appendChild(e); return e;
  }

  function kurse(liste) {
    var ort = document.querySelector('#angebot .cards');
    if (!ort || !liste || (!liste.length && !ed)) return;
    // Kartenfarben der jeweiligen Gestaltung übernehmen (stehen an den fest eingebauten Karten)
    var eigene = Array.prototype.map.call(ort.querySelectorAll('.course'), function (c) { return c.style.getPropertyValue('--c'); }).filter(Boolean);
    if (eigene.length) farben = eigene;
    ort.textContent = '';
    liste.forEach(function (k, i) {
      var a = el('article', 'course'), p = 'kurse.' + i + '.'; a.style.setProperty('--c', farben[i % farben.length]);
      if (ed) a.setAttribute('data-kurs', i);
      if (k.bild || ed) {
        var b = el('div', 'pic'); a.appendChild(b); formSetzen(b, k.form);
        if (k.bild) { var im = el('img'); im.src = pfad(k.bild); im.alt = k.bildtext || ''; im.loading = 'lazy'; b.appendChild(im); }
        if (ed) b.setAttribute('data-kursbild', i);
      }
      var t = el('div', 'body');
      feld(t, 'p', 'who', k.gruppe, p + 'gruppe', 'Für wen?');
      if (ed) feld(t, 'h3', '', k.titel, p + 'titel', 'Name des Kurses'); else t.appendChild(el('h3', '', k.titel));
      feld(t, 'span', 'chip', k.stufe, p + 'stufe', 'Stufe');
      feld(t, 'p', 'when', k.tag, p + 'tag', 'Tag');
      feld(t, 'p', 'time', ed ? k.zeit : zeit(k.zeit), p + 'zeit', 'Zeit');
      feld(t, 'p', 'note', k.hinweis, p + 'hinweis', 'Hinweis');
      a.appendChild(t); ort.appendChild(a);
    });
  }

  function galerie(alben) {
    var ort = document.querySelector('#galerie .wrap');
    if (!ort || !alben || (!alben.length && !ed)) return;
    var marke = ort.querySelector('.kicker'), titel = ort.querySelector('.sec-title');
    var markeText = marke ? marke.textContent : 'Galerie', titelHtml = titel ? titel.innerHTML : 'Galerie';
    ort.textContent = '';
    function kopfteil() {
      var k = el('div', 'gallery-intro');
      k.appendChild(el('span', 'kicker', markeText));
      var h = el('h2', 'sec-title'); h.id = 'galerie-title'; h.innerHTML = titelHtml; h.setAttribute('data-t', 'galerie_titel'); k.appendChild(h);
      return k;
    }
    if (!alben.length) ort.appendChild(kopfteil());
    alben.forEach(function (a, i) {
      var kopf = i === 0 ? kopfteil() : el('div', 'gallery-intro'), p = 'galerie.' + i + '.';
      if (ed) kopf.setAttribute('data-album', i);
      feld(kopf, 'h3', '', a.titel, p + 'titel', 'Titel des Albums');
      feld(kopf, 'p', '', a.text, p + 'text', 'Text zum Album');
      feld(kopf, 'p', 'credit', a.nachweis, p + 'nachweis', 'Wer hat fotografiert?');
      ort.appendChild(kopf);
      var liste = el('ul', 'gallery'); liste.setAttribute('data-gallery', '');
      if (ed) liste.setAttribute('data-fotos', i);
      (a.fotos || []).forEach(function (f, n) {
        if (!f || !f.bild) return;
        var li = el('li'), knopf = el('button'), im = el('img');
        if (ed) li.setAttribute('data-foto', i + '.' + n);
        formSetzen(li, f.form);
        knopf.type = 'button'; knopf.setAttribute('data-full', pfad(f.bild));
        im.src = pfad(f.bild); im.alt = f.beschreibung || a.titel || 'Foto'; im.loading = 'lazy'; im.decoding = 'async';
        knopf.appendChild(im); li.appendChild(knopf); liste.appendChild(li);
      });
      ort.appendChild(liste);
    });
  }

  function medien(liste) {
    var ort = document.querySelector('#medien .press');
    if (!ort || !liste) return;
    ort.textContent = '';
    liste.forEach(function (m, i) {
      if (!ed && !m.medium && !m.titel) return;
      var a = el('a');
      if (m.adresse) { a.href = /^https?:/.test(m.adresse) ? m.adresse : pfad(m.adresse); a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      if (ed) a.setAttribute('data-bericht', i);
      a.appendChild(el('p', 'outlet', m.medium || (ed ? 'Neuer Bericht' : '')));
      if (m.titel) a.appendChild(el('p', 'title', m.titel));
      if (m.datum) a.appendChild(el('p', 'date', m.datum));
      if (m.adresse || ed) a.appendChild(el('p', 'go', m.adresse ? 'Zum Bericht \u2192' : 'Link fehlt noch'));
      ort.appendChild(a);
    });
  }

  // Freie Texte: Stellen mit data-t="schlüssel" (ein Text) und data-tl="schlüssel" (Liste, eine Zeile pro Punkt).
  // Zeilenumbruch im Text = neue Zeile, *Wort* = hervorgehoben. Leere Angaben lassen den festen Text stehen.
  // Tabellen: <ul class="career"> (Stern, fetter Titel, kleiner Zusatz) oder <dl> (Jahr, Text)
  function tabelleLesen(ort) {
    if (ort.tagName === 'DL') {
      return Array.prototype.map.call(ort.querySelectorAll('dt'), function (dt) {
        var dd = dt.nextElementSibling; return [dt.textContent.trim(), dd && dd.tagName === 'DD' ? dd.textContent.trim() : ''];
      });
    }
    return Array.prototype.map.call(ort.querySelectorAll(':scope > li'), function (li) {
      var s = li.querySelector('strong'), k = li.querySelector('small');
      return [s ? s.textContent.trim() : li.textContent.trim(), k ? k.textContent.trim() : ''];
    });
  }
  function tabelleZeichnen(ort, zeilen) {
    var stern = ort.querySelector('svg.star');
    ort.textContent = '';
    zeilen.forEach(function (z, i) {
      var a, b;
      if (ort.tagName === 'DL') {
        a = el('dt', '', z[0]); b = el('dd', '', z[1]);
        ort.appendChild(a); ort.appendChild(b);
      } else {
        var li = document.createElement('li'), box = document.createElement('div');
        if (stern) li.appendChild(stern.cloneNode(true));
        a = el('strong', '', z[0]); b = el('small', '', z[1]);
        box.appendChild(a); box.appendChild(b); li.appendChild(box); ort.appendChild(li);
        if (ed) li.setAttribute('data-zeile', i);
      }
      if (ed) { a.setAttribute('data-zelle', i + '.0'); b.setAttribute('data-zelle', i + '.1'); }
    });
  }
  window.toeTabelleLesen = tabelleLesen;
  // Form eines Fotos: 'bogen' = Rundbogen oben, 'eckig' = abgerundetes Rechteck, leer = wie vorgesehen
  function formSetzen(rahmen, w) {
    if (!rahmen) return;
    rahmen.classList.toggle('form-bogen', w === 'bogen'); rahmen.classList.toggle('form-eckig', w === 'eckig');
  }
  function sicher(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function texte(t) {
    if (!t) return;
    Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (e) {
      var w = t[e.getAttribute('data-t')];
      if (typeof w !== 'string' || !w.trim()) return;
      e.innerHTML = sicher(w.trim()).replace(/\*([^*\n]+)\*/g, '<span class="hl">$1</span>').replace(/\r?\n/g, '<br>');
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-tl]'), function (ul) {
      var w = t[ul.getAttribute('data-tl')], muster = ul.querySelector('li');
      if (typeof w !== 'string' || !muster) return;
      var zeilen = w.split(/\r?\n/).map(function (z) { return z.trim(); }).filter(Boolean);
      if (!zeilen.length) return;
      ul.textContent = '';
      zeilen.forEach(function (z) {
        var li = muster.cloneNode(true), ziel = li.querySelector('span') || li;
        ziel.textContent = z; ul.appendChild(li);
      });
    });
    // Links (data-link="schlüssel"): Adresse aus den Texten; Telefon/E-Mail ergeben sich aus der angezeigten Nummer bzw. Adresse
    Array.prototype.forEach.call(document.querySelectorAll('[data-link]'), function (a) {
      var w = t[a.getAttribute('data-link')], art = a.getAttribute('data-link-art');
      if (!a.hasAttribute('data-ursprung')) a.setAttribute('data-ursprung', a.getAttribute('href') || '');
      if (typeof w !== 'string' || !w.trim()) { a.href = a.getAttribute('data-ursprung'); return; }
      w = w.trim();
      if (art === 'tel') { var nr = w.replace(/[^\d+]/g, ''); if (nr) a.href = 'tel:' + nr; return; }
      if (art === 'mail') { if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(w)) a.href = 'mailto:' + w; return; }
      if (/^https?:\/\//i.test(w) || /^medien\/[\w.\-]+$/.test(w)) a.href = w;
    });
    // Bilder (data-bild="schlüssel"): Pfad unter bilder/, Beschreibung unter schlüssel_text
    Array.prototype.forEach.call(document.querySelectorAll('img[data-bild]'), function (img) {
      var k = img.getAttribute('data-bild'), w = t[k], b = t[k + '_text'];
      if (!img.hasAttribute('data-ursprung')) { img.setAttribute('data-ursprung', img.getAttribute('src')); img.setAttribute('data-ursprung-text', img.alt); }
      w = typeof w === 'string' && /^bilder\/[\w.\-]+$/.test(w.trim()) ? w.trim() : img.getAttribute('data-ursprung');
      if (img.getAttribute('src') !== w) { img.removeAttribute('width'); img.removeAttribute('height'); img.src = w; }
      img.alt = typeof b === 'string' && b.trim() ? b.trim() : img.getAttribute('data-ursprung-text');
      formSetzen(img.closest('.arch') || img.parentNode, t[k + '_form']);
    });
    // Tabellen (data-tab="schlüssel"): eine Zeile pro Eintrag, «links | rechts» (Werdegang: Jahr | Text; Erfolge: Titel | Zusatz)
    Array.prototype.forEach.call(document.querySelectorAll('[data-tab]'), function (ort) {
      var w = t[ort.getAttribute('data-tab')];
      if (typeof w !== 'string' || !w.trim()) { if (ed) tabelleZeichnen(ort, tabelleLesen(ort)); return; }
      tabelleZeichnen(ort, w.split(/\r?\n/).map(function (z) { return z.trim(); }).filter(Boolean).map(function (z) {
        var i = z.indexOf('|'); return i < 0 ? [z, ''] : [z.slice(0, i).trim(), z.slice(i + 1).trim()];
      }));
    });
    // Laufband: ein Stichwort pro Zeile, dazwischen Sterne (beide Hälften gleich, damit es nahtlos läuft)
    Array.prototype.forEach.call(document.querySelectorAll('[data-laufband]'), function (band) {
      var w = t[band.getAttribute('data-laufband')];
      if (typeof w !== 'string') return;
      var woerter = w.split(/\r?\n/).map(function (z) { return z.trim(); }).filter(Boolean);
      if (!woerter.length) return;
      var stern = band.querySelector('svg.star');
      band.setAttribute('aria-label', 'Musikstile: ' + woerter.join(', '));
      Array.prototype.forEach.call(band.querySelectorAll('.group > span'), function (sp) {
        sp.textContent = '';
        woerter.forEach(function (z) {
          sp.appendChild(document.createTextNode(z + ' '));
          if (stern) sp.appendChild(stern.cloneNode(true));
          sp.appendChild(document.createTextNode(' '));
        });
      });
      band._basis = null;
    });
    laufbandFuellen();
  }

  // Laufband füllt jede Breite: Jede Hälfte wird so oft wiederholt, bis sie mindestens so breit ist wie der Bildschirm
  // (sonst bleibt rechts eine Lücke, z. B. stark herausgezoomt). Die Dauer wächst mit, damit das Tempo gleich bleibt.
  function laufbandFuellen() {
    Array.prototype.forEach.call(document.querySelectorAll('.marquee'), function (band) {
      var spans = band.querySelectorAll('.group > span'), track = band.querySelector('.track');
      if (!spans.length || !track) return;
      if (!band._basis) band._basis = spans[0].innerHTML;
      Array.prototype.forEach.call(spans, function (s) { s.innerHTML = band._basis; });
      var b = spans[0].getBoundingClientRect().width, w = band.getBoundingClientRect().width;
      if (!b || !w) return;
      var n = Math.max(1, Math.ceil(w / b));
      if (n > 1) Array.prototype.forEach.call(spans, function (s) { s.innerHTML = new Array(n + 1).join(band._basis); });
      track.style.animationDuration = (32 * n) + 's';
    });
  }
  try { laufbandFuellen(); } catch (e) {}
  addEventListener('load', function () { try { laufbandFuellen(); } catch (e) {} });
  // Unter Maus oder Finger läuft das Band langsam weiter (statt anzuhalten); Tempo wird weich angepasst, ohne Sprung.
  function laufbandTempo(band, ziel) {
    var tr = band.querySelector('.track'); if (!tr || !tr.getAnimations) return;
    tr.getAnimations().forEach(function (a) {
      var von = a.playbackRate, t0 = performance.now();
      (function schritt(t) {
        var f = Math.min(1, (t - t0) / 450), r = von + (ziel - von) * (1 - Math.pow(1 - f, 3));
        if (a.updatePlaybackRate) a.updatePlaybackRate(r); else a.playbackRate = r;
        if (f < 1) requestAnimationFrame(schritt);
      })(t0);
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll('.marquee'), function (band) {
    band.addEventListener('pointerenter', function () { laufbandTempo(band, 0.25); });
    band.addEventListener('pointerleave', function () { laufbandTempo(band, 1); });
    band.addEventListener('pointercancel', function () { laufbandTempo(band, 1); });
  });
  var laufbandZeit;
  addEventListener('resize', function () { clearTimeout(laufbandZeit); laufbandZeit = setTimeout(function () { try { laufbandFuellen(); } catch (e) {} }, 200); });

  // Hintergrundfarbe (texte.hintergrund_farbe, z. B. "#1E3A8A"): Die roten Hintergründe aus buehne.css («Ueberarbeitung 5»)
  // werden auf den gewählten Farbton umgefärbt. Helle Übergänge bleiben hell, dunkle bleiben dunkel (weisse Schrift bleibt lesbar).
  // Leer = Farben aus buehne.css. Bei Änderungen an «Ueberarbeitung 5» diese Vorlage mitziehen.
  var FARB_BASIS = '#B0000C';
  var FARB_VORLAGE = ':root{--stage:#4E0005;--stage-deep:#300003;--stage-lift:#770008}body{background:#300003}.site-head,nav.main,footer{background:#300003}' +
    '.hero{background:linear-gradient(180deg,#4E0005 0%,#770008 60%,#820009 100%)}.marquee{background:#820009}' +
    '.angebot{background:linear-gradient(180deg,#820009 0,#92000A 260px,#B0000C 100%)}' +
    '.angebot::before{background:radial-gradient(ellipse 46% 56% at -6% 46%,rgba(255,24,39,.50),rgba(255,24,39,.16) 45%,transparent 72%),radial-gradient(ellipse 46% 56% at 106% 58%,rgba(255,124,133,.48),rgba(255,124,133,.15) 45%,transparent 72%)}' +
    '.showgruppe{background:linear-gradient(180deg,#B0000C 0,#B3000C 240px,#B2000C 70%,#B1000C 100%)}' +
    '.kursleitung{background:linear-gradient(180deg,#B1000C 0,#D5241A calc(var(--ueb) * 0.27),#DE7048 calc(var(--ueb) * 0.53),#E8B985 calc(var(--ueb) * 0.78),#F0D8AE var(--ueb),#F5E6C8 100%)}' +
    '.galerie{background:linear-gradient(180deg,#F5E6C8 0,#EBCB98 calc(var(--ueb) * 0.23),#D9734D calc(var(--ueb) * 0.49),#CF2A26 calc(var(--ueb) * 0.74),#890009 var(--ueb),#4F0005 100%)}' +
    '.galerie::after{background:radial-gradient(ellipse 34% 46% at 24% 50%,rgba(255,124,133,.34),transparent 70%),radial-gradient(ellipse 30% 40% at 52% 42%,rgba(255,24,39,.26),transparent 70%),radial-gradient(ellipse 34% 46% at 80% 56%,rgba(120,220,210,.16),transparent 70%)}' +
    '.medien{background:linear-gradient(180deg,#4F0005 0,#8C0009 calc(var(--ueb) * 0.26),#D3402C calc(var(--ueb) * 0.52),#E6A372 calc(var(--ueb) * 0.76),#F1D6AA var(--ueb),#F7EAD0 100%)}' +
    '.feature{background:radial-gradient(ellipse 80% 50% at 0% 0%,rgba(255,24,39,.3),transparent 70%),linear-gradient(160deg,#870009 0%,#4E0005 100%)}' +
    '.kontakt{background:linear-gradient(180deg,#F7EAD0 0,#ECC891 calc(var(--ueb) * 0.23),#DB7350 calc(var(--ueb) * 0.49),#CC2A22 calc(var(--ueb) * 0.74),#7F0008 var(--ueb),#300003 100%)}' +
    '.kontakt::after{background:radial-gradient(ellipse 44% 38% at 28% 68%,rgba(255,24,39,.30),transparent 72%),radial-gradient(ellipse 38% 34% at 76% 70%,rgba(255,196,150,.22),transparent 72%)}' +
    '.page{background:radial-gradient(circle 420px at 88% 16%,rgba(255,24,39,.20),transparent 70%),radial-gradient(circle 420px at 6% 62%,rgba(255,93,104,.24),transparent 70%),linear-gradient(180deg,#4E0005 0%,#92000A 42%,#6B0007 82%,#300003 100%)}' +
    '.kursleitung details.cv,.kursleitung .quote,.medien .press a{background:#FFF8EA}';
  function zuHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, h = 0, s = 0, d;
    if (max !== min) {
      d = max - min; s = l > .5 ? d / (2 - max - min) : d / (max + min);
      h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60;
    }
    return [h, s, l];
  }
  function zuRgb(h, s, l) {
    h = ((h % 360) + 360) % 360 / 360;
    if (!s) return [l, l, l].map(function (v) { return Math.round(v * 255); });
    var q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    function f(x) { x = (x + 1) % 1; return x < 1 / 6 ? p + (q - p) * 6 * x : x < .5 ? q : x < 2 / 3 ? p + (q - p) * (2 / 3 - x) * 6 : p; }
    return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map(function (v) { return Math.max(0, Math.min(255, Math.round(v * 255))); });
  }
  function hexRgb(x) { return [parseInt(x.slice(1, 3), 16), parseInt(x.slice(3, 5), 16), parseInt(x.slice(5, 7), 16)]; }
  function farbCss(ziel) {
    var b = zuHsl.apply(null, hexRgb(FARB_BASIS)), z = zuHsl.apply(null, hexRgb(ziel));
    var dreh = z[0] - b[0], satz = b[1] ? z[1] / b[1] : 1, hell = z[2] / b[2];
    function um(r, g, bl) {
      var c = zuHsl(r, g, bl), dh = ((c[0] - b[0] + 540) % 360) - 180;
      if (c[1] < 0.08 || Math.abs(dh) > 40) return [r, g, bl];           // nur die Rot-Töne umfärben (Türkis/Pfirsich bleiben)
      var l = c[2] < .6 ? Math.min(.5, c[2] * hell) : c[2];              // Dunkles folgt der Helligkeit, Helles bleibt hell
      return zuRgb(c[0] + dreh, Math.min(1, c[1] * satz), l);
    }
    function hx(n) { return (n < 16 ? '0' : '') + n.toString(16); }
    // Akzentfarben (Knöpfe, Überschriften-Zeilen, Kursrahmen, Plakette, Hervorhebungen) im gleichen Farbabstand mitdrehen:
    // Beim Logo-Rot ergibt das genau die Farben aus buehne.css (Gold-Knöpfe, Weinrot-Kästen). Helligkeit bleibt, damit die Schrift lesbar bleibt.
    var akzentSatz = Math.max(0.4, Math.min(1.2, satz));
    function akzent(x) {
      var c = zuHsl.apply(null, hexRgb(x)), n = zuRgb(c[0] + dreh, Math.min(1, c[1] * akzentSatz), c[2]);
      return '#' + hx(n[0]) + hx(n[1]) + hx(n[2]);
    }
    var AKZENTE = { '--magenta': '#E8C583', '--magenta-deep': '#7A0010', '--magenta-shadow': '#3A0008', '--amber': '#E8C583', '--amber-deep': '#A9843F', '--turq': '#F3B49A', '--violet': '#8B6CF0', '--wein': '#5A0010' };   // = Werte aus buehne.css (Ueberarbeitung 2 und 6)
    var wurzel = ':root{' + Object.keys(AKZENTE).map(function (k) { return k + ':' + akzent(AKZENTE[k]); }).join(';') + '}';
    return wurzel + FARB_VORLAGE.replace(/#([0-9A-Fa-f]{6})\b/g, function (m) {
      var c = um.apply(null, hexRgb(m)); return '#' + hx(c[0]) + hx(c[1]) + hx(c[2]);
    }).replace(/rgba\((\d+),(\d+),(\d+),([\d.]+)\)/g, function (m, r, g, bl, a) {
      var c = um(+r, +g, +bl); return 'rgba(' + c.join(',') + ',' + a + ')';
    });
  }
  function hintergrund(w) {
    var st = document.getElementById('toe-farbe');
    w = typeof w === 'string' ? w.trim() : '';
    if (!/^#[0-9A-Fa-f]{6}$/.test(w)) { if (st) st.remove(); return; }
    if (!st) { st = document.createElement('style'); st.id = 'toe-farbe'; document.head.appendChild(st); }
    st.textContent = farbCss(w);
  }
  window.toeFarbe = hintergrund;
  // Zuletzt gesehene Farbe sofort setzen, damit beim Laden nicht kurz Rot aufblitzt
  try { if (!/[?&]bearbeiten/.test(location.search)) hintergrund(localStorage.getItem('toe-farbe') || ''); } catch (e) {}

  function alles(d, bearbeiten) {
    ed = !!bearbeiten;
    try {
      var fb = (d.texte || {}).hintergrund_farbe || '';
      hintergrund(fb);
      if (!ed) localStorage.setItem('toe-farbe', fb);
    } catch (e) {}
    try { texte(d.texte); } catch (e) {}
    try { kurse(d.kurse); } catch (e) {}
    try { galerie(d.galerie); } catch (e) {}
    try { medien(d.medien); } catch (e) {}
  }

  // Blinzelnde Sterne: einzelne Sterne über dem ruhigen Sternenhimmel (Showgruppe, Galerie, Kontakt),
  // jeder mit eigenem Takt – sie blitzen kurz auf und werden wieder schwach, wie echte Sterne. Stil in buehne.css «Ueberarbeitung 8».
  function sterne() {
    var FARBEN = ['255,255,255', '255,255,255', '255,236,200', '255,214,160', '255,200,225'];
    ['.showgruppe', '.galerie', '.kontakt'].forEach(function (sel) {
      var sec = document.querySelector(sel); if (!sec || sec.querySelector(':scope > .sternenhimmel')) return;
      var himmel = document.createElement('div'); himmel.className = 'sternenhimmel'; himmel.setAttribute('aria-hidden', 'true');
      var anzahl = Math.min(130, Math.max(18, Math.round(sec.offsetWidth * sec.offsetHeight / 16000)));
      for (var i = 0; i < anzahl; i++) {
        var s = document.createElement('i'), gross = Math.random() < 0.16;
        s.className = gross ? 'stern glitzer' : 'stern';
        s.style.left = (Math.random() * 100).toFixed(2) + '%';
        s.style.top = (8 + Math.random() * 84).toFixed(2) + '%';
        s.style.setProperty('--g', (gross ? 3 + Math.random() * 1.5 : 1.4 + Math.random() * 1.6).toFixed(1) + 'px');
        s.style.setProperty('--f', FARBEN[Math.floor(Math.random() * FARBEN.length)]);
        s.style.setProperty('--d', (2.4 + Math.random() * 4.2).toFixed(2) + 's');
        s.style.setProperty('--v', (-Math.random() * 7).toFixed(2) + 's');
        himmel.appendChild(s);
      }
      sec.insertBefore(himmel, sec.firstChild);
    });
  }
  try { sterne(); } catch (e) {}

  // Galerie: ein Scheinwerfer strahlt schräg von rechts herein, neigt sich langsam auf und ab; im Licht schweben kleine Herzen.
  // Stil in buehne.css «Ueberarbeitung 17». Herzen fest verteilt (gleiche Zufallsfolge bei jedem Besuch).
  function seitenlicht() {
    var sec = document.querySelector('.galerie');
    if (!sec || sec.querySelector(':scope > .seitenlicht')) return;
    var HERZ = 'M12 21s-7-4.4-9.5-9C.8 8.6 2.6 4.5 6.5 4.5c2.2 0 3.6 1.3 4.5 2.6.9-1.3 2.3-2.6 4.5-2.6 3.9 0 5.7 4.1 4 7.5C19 16.6 12 21 12 21z';
    var FARBEN = ['#FFC7D6', '#FFE7C2', '#FFFFFF', '#FF9FBA'];
    var anzahl = innerWidth < 700 ? 12 : 26, z = 7, h = '';
    function zufall() { z = (z * 9301 + 49297) % 233280; return z / 233280; }
    for (var k = 0; k < anzahl; k++) {
      var r1 = zufall(), r2 = zufall(), r3 = zufall();
      var y = 110 + (k + r1 * .8) / anzahl * 620, g = Math.round(12 + r3 * 20);
      h += '<i style="left:' + Math.round((r2 * 2 - 1) * y * .3) + 'px;top:' + Math.round(y) + 'px;--d:' + (7 + r1 * 4).toFixed(2) + 's;--v:' + (-k * 1.2).toFixed(1) + 's">' +
        '<svg viewBox="0 0 24 24" width="' + g + '" height="' + g + '"><path d="' + HERZ + '" fill="' + FARBEN[k % 4] + '"/></svg></i>';
    }
    var box = document.createElement('div');
    box.className = 'seitenlicht'; box.setAttribute('aria-hidden', 'true');
    box.innerHTML = '<div class="rohr"></div><div class="schelle"></div><div class="arm"><div class="kegel"></div>' + h + '<div class="lampe"></div><div class="linse"></div></div>';
    sec.insertBefore(box, sec.firstChild);
  }
  try { seitenlicht(); } catch (e) {}

  // Galerie: Herzfalter. Zwei Herzen treiben im Licht zufällig zusammen, werden zu einem Falter (Körper und Fühler wachsen),
  // er schwirrt kurz und fliegt mit Herzchen-Spur davon (mal nach oben, mal nach unten). Erst wenn die Galerie im Bild ist,
  // danach selten (alle 25–40 s). Farben zufällig. Stil in buehne.css «Ueberarbeitung 22».
  function herzfalter() {
    var sec = document.querySelector('.galerie');
    if (!sec || !window.IntersectionObserver || window.parent !== window) return;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var NS = 'http://www.w3.org/2000/svg';
    var HERZ = 'M12 21s-7-4.4-9.5-9C.8 8.6 2.6 4.5 6.5 4.5c2.2 0 3.6 1.3 4.5 2.6.9-1.3 2.3-2.6 4.5-2.6 3.9 0 5.7 4.1 4 7.5C19 16.6 12 21 12 21z';
    var FARBEN = [
      { punkt: '#ffffff', grad: [['#ffffff', .95], ['#FFE6F0', .5], ['#FFB8D0', .28]], rand: '#ffffff', spur: '#ffffff' },
      { punkt: '#FF8FB1', grad: [['#ffffff', .95], ['#FFB8CC', .7], ['#FF6F9A', .55]], rand: '#FFE0EA', spur: '#FFC7D6' },
      { punkt: '#F0B850', grad: [['#FFFBEF', .95], ['#FFE2A0', .72], ['#F0B850', .55]], rand: '#FFF1D0', spur: '#FFE2A0' },
      { punkt: '#B48CFF', grad: [['#ffffff', .95], ['#E3CCFF', .68], ['#B48CFF', .5]], rand: '#F3EAFF', spur: '#E3CCFF' },
      { punkt: '#8CC8FF', grad: [['#ffffff', .95], ['#CDEBFF', .68], ['#8CC8FF', .5]], rand: '#EAF6FF', spur: '#CDEBFF' }
    ];
    var SC = 1.95, ROT = 84, DAUER = 11, T_TREFF = 2.1, T_SCHWIRR = 3.1, T_WEG = 5.8, T_FLUG = 4.4;
    function mini(x, y, gr, farbe, op, rot) {
      return '<path d="' + HERZ + '" transform="translate(' + (+x).toFixed(1) + ' ' + (+y).toFixed(1) + ') rotate(' + Math.round(rot || 0) + ') scale(' + (gr / 20).toFixed(3) + ') translate(-12 -12.8)" fill="' + farbe + '" opacity="' + op + '"/>';
    }
    var randPunkte = null;
    function kante() {
      if (randPunkte) return randPunkte;
      var sv = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
      p.setAttribute('d', HERZ); sv.appendChild(p); sv.style.cssText = 'position:absolute;width:0;height:0';
      document.body.appendChild(sv);
      var L = p.getTotalLength(), alle = [], out = [];
      for (var i = 0; i < 300; i++) { var q = p.getPointAtLength(L * i / 300); if (Math.hypot(q.x - 12, q.y - 21) > 6) alle.push(q); }
      for (i = 0; i < 11; i++) { var r = alle[Math.round(i * (alle.length - 1) / 10)]; out.push([12 + (r.x - 12) * .9, 12 + (r.y - 12) * .9]); }
      sv.remove();
      return (randPunkte = out);
    }
    function fluegel(F) {
      var h = '<path d="' + HERZ + '" fill="url(#hf-g)" stroke="' + F.rand + '" stroke-width="' + (.7 / SC).toFixed(3) + '" stroke-linejoin="round"/>' +
        '<path d="' + HERZ + '" transform="translate(12 13.6) scale(.62) translate(-12 -13.6)" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="' + (.5 / SC / .62).toFixed(3) + '"/>';
      kante().forEach(function (p, i) { h += mini(p[0], p[1], (i % 2 ? .85 : 1) * 3 / SC, '#ffffff', .9); });
      h += mini(7.6, 10, 3.4 / SC, F.punkt, .85, -90) + mini(16.4, 10, 3.4 / SC, F.punkt, .85, -90);
      return '<g class="hf-fl"><g transform="rotate(' + ROT + ') scale(' + SC + ') translate(-12 -20.3)">' + h + '</g></g>';
    }
    function klemme(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
    function weich(x) { x = klemme(x); return x * x * (3 - 2 * x); }
    function zurueck(x) { x = klemme(x); var c = 2.38; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }
    function cr(p, u) {
      var n = p.length - 1, s = Math.min(Math.max(u, 0) * n, n - 1e-6), i = Math.floor(s), t = s - i;
      var a = p[Math.max(i - 1, 0)], b = p[i], c = p[i + 1], d = p[Math.min(i + 2, n)];
      function f(a, b, c, d) { return .5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t); }
      return { x: f(a.x, b.x, c.x, d.x), y: f(a.y, b.y, c.y, d.y) };
    }
    function zz(a, b) { return a + Math.random() * (b - a); }

    var laeuft = false, letztes = -1e9, timer = null, sichtbar = false, richtungHoch = Math.random() < .5;

    function treffpunkt() {
      // ein Herz im Lichtkegel, das gerade gut im Bild ist; sonst die Mitte des Kegels
      var W = innerWidth, H = innerHeight, kand = [];
      sec.querySelectorAll('.seitenlicht i').forEach(function (i) {
        var r = i.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
        if (r.width && x > 70 && x < W - 70 && y > H * .18 && y < H * .72) kand.push({ x: x, y: y, el: i });
      });
      if (kand.length) return kand[Math.floor(Math.random() * kand.length)];
      var s = sec.getBoundingClientRect();
      return { x: W * .6, y: Math.min(Math.max(s.top + 160, H * .3), H * .6) };
    }

    function starte() {
      if (laeuft || !sichtbar) return;
      if (document.hidden) { plane(4); return; }
      laeuft = true;
      var W = innerWidth, H = innerHeight, S = Math.min(1, Math.max(.6, W / 1400));
      var tp = treffpunkt(), M = { x: tp.x + scrollX, y: tp.y + scrollY };
      if (tp.el) tp.el.style.visibility = 'hidden';
      var F = FARBEN[Math.floor(Math.random() * FARBEN.length)];
      richtungHoch = !richtungHoch;
      // Die zwei Herzen kommen von zufälligen Seiten auf geschwungenen Wegen, eins etwas früher
      function anflugPlan() {
        var w = zz(-1.2, 1.3), d = zz(70, 120);
        return { x: Math.cos(w) * d, y: Math.sin(w) * d, cx: zz(-50, 60), cy: zz(-60, 50), rot: zz(-150, 40), spaet: zz(0, .55), ph: zz(0, 6) };
      }
      var A = [anflugPlan(), anflugPlan()];
      var sw = { ax: zz(26, 40), ay: zz(12, 22), f: zz(.45, .62) };
      function schwirr(t) {
        var tau = Math.max(t - T_SCHWIRR, 0), r = weich(tau / .7);
        return { x: M.x + S * r * sw.ax * Math.sin(2 * Math.PI * sw.f * tau),
                 y: M.y + S * r * (sw.ay * Math.sin(4 * Math.PI * sw.f * tau + .6) - 10 * weich(tau / 1.2)) };
      }
      var P0 = schwirr(T_WEG), E = richtungHoch ? { x: zz(.15, .85) * W + scrollX, y: scrollY - 140 } : { x: zz(.1, .9) * W + scrollX, y: scrollY + H + 140 };
      var dx = E.x - P0.x, dy = E.y - P0.y, L = Math.hypot(dx, dy), px = -dy / L, py = dx / L, pts = [P0];
      for (var i = 1; i <= 4; i++) {
        var f = i / 5, off = zz(-1, 1) * (i === 1 ? .06 : .14) * W, x = P0.x + dx * f + px * off;
        pts.push({ x: Math.min(Math.max(x, scrollX + 30), scrollX + W - 30), y: P0.y + dy * f + py * off });
      }
      pts.push(E);
      var seed = zz(0, 10);
      function flugU(t) { var p = klemme((t - T_WEG) / T_FLUG), u = p < .2 ? p * p / .4 : p - .1; return u / .9; }
      function pos(t) {
        if (t <= T_WEG) return schwirr(t);
        var q = cr(pts, flugU(t)); q.y += 2 * S * Math.sin(2 * Math.PI * 3.5 * t) * klemme((t - T_WEG) * 2); return q;
      }
      function winkel(t) {
        if (t <= T_WEG) { var a = schwirr(t), b = schwirr(t + .02); return Math.max(-28, Math.min(28, (b.x - a.x) * 4 / S)); }
        var u = Math.max(flugU(t), .002), c = cr(pts, u), d = cr(pts, u + .015);
        var w = Math.atan2(d.y - c.y, d.x - c.x) * 180 / Math.PI + 90; if (w > 180) w -= 360;
        return w * weich((t - T_WEG) / .7);
      }

      var pop = '';
      for (i = 0; i < 9; i++) { var wi = i / 9 * Math.PI * 2 - Math.PI / 2; pop += mini(Math.cos(wi) * 16, Math.sin(wi) * 16, i % 2 ? 3.4 : 4.4, F.spur, 1, wi * 57.3 + 90); }
      var svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('class', 'herzfalter'); svg.setAttribute('aria-hidden', 'true');
      svg.innerHTML = '<defs><radialGradient id="hf-g" gradientUnits="userSpaceOnUse" cx="12" cy="20.3" r="19">' +
        F.grad.map(function (x, j) { return '<stop offset="' + [0, .55, 1][j] + '" stop-color="' + x[0] + '" stop-opacity="' + x[1] + '"/>'; }).join('') +
        '</radialGradient><radialGradient id="hf-b"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".4" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
        '<filter id="hf-l" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>' +
        '<g class="hf-spur"></g><circle class="hf-blitz" r="34" fill="url(#hf-b)" opacity="0"/>' +
        '<g class="hf-pop" opacity="0" filter="url(#hf-l)">' + pop + '</g>' +
        '<g class="hf-falter" opacity="0" filter="url(#hf-l)"><g class="hf-r">' + fluegel(F) + '</g><g transform="scale(-1 1)"><g class="hf-l">' + fluegel(F) + '</g></g>' +
        '<g class="hf-k"><path d="M-.6 -9.2 C -2.5 -15 -5.5 -19.5 -8 -22 M.6 -9.2 C 2.5 -15 5.5 -19.5 8 -22" fill="none" stroke="#FFF4E8" stroke-width=".6" stroke-linecap="round"/>' +
        mini(-8, -22.3, 2.6, '#FFF4E8', 1) + mini(8, -22.3, 2.6, '#FFF4E8', 1) +
        '<ellipse cx="0" cy="7" rx="1.4" ry="8" fill="#FFF4E8"/><ellipse cx="0" cy="-3" rx="1.9" ry="4" fill="#FFF4E8"/><circle cx="0" cy="-8" r="1.7" fill="#FFF4E8"/></g></g>';
      document.body.appendChild(svg);
      var el = { f: svg.querySelector('.hf-falter'), s: [svg.querySelector('.hf-r'), svg.querySelector('.hf-l')], fl: svg.querySelectorAll('.hf-fl'),
        k: svg.querySelector('.hf-k'), pop: svg.querySelector('.hf-pop'), b: svg.querySelector('.hf-blitz'), spur: svg.querySelector('.hf-spur') };
      el.b.setAttribute('cx', M.x); el.b.setAttribute('cy', M.y);

      var t0 = null;
      function bild(now) {
        if (t0 === null) t0 = now;
        var t = (now - t0) / 1000;
        if (t > DAUER) { svg.remove(); if (tp.el) tp.el.style.visibility = ''; laeuft = false; letztes = Date.now(); plane(zz(25, 40)); return; }
        // 1) Herzen treiben zusammen und klopfen leise
        el.s.forEach(function (g, j) {
          var a = A[j], e = weich((t - a.spaet) / (T_TREFF - a.spaet)), r = 1 - e;
          var bx = r * r * a.x + 2 * r * e * a.cx, by = r * r * a.y + 2 * r * e * a.cy;
          var wob = Math.sin(t * 2.7 + a.ph) * 7 * r, klopf = t < T_TREFF ? 1 + .07 * Math.max(0, Math.sin(2 * Math.PI * 1.3 * t + a.ph)) : 1;
          g.setAttribute('transform', 'translate(' + (bx + wob * .5).toFixed(1) + ' ' + (by + wob).toFixed(1) + ') rotate(' + ((-ROT + a.rot) * Math.pow(r, .8)).toFixed(1) + ') scale(' + (klopf * (.78 + .22 * e)).toFixed(3) + ')');
        });
        // 2) Funkeln beim Treffen
        var b = klemme((t - T_TREFF + .05) / .5), pp = klemme((t - T_TREFF) / .8);
        el.b.setAttribute('opacity', (t < T_TREFF - .05 ? 0 : Math.sin(Math.PI * b) * .9).toFixed(3));
        el.b.setAttribute('r', (34 * S).toFixed(1));
        el.pop.setAttribute('opacity', (t < T_TREFF ? 0 : 1 - weich(pp)).toFixed(3));
        el.pop.setAttribute('transform', 'translate(' + M.x + ' ' + M.y + ') scale(' + (S * (.4 + 1.8 * Math.sqrt(pp))).toFixed(3) + ')');
        // 3) Körper und Fühler wachsen
        el.k.setAttribute('transform', 'scale(' + Math.max(0, zurueck((t - T_TREFF) / .55)).toFixed(3) + ')');
        el.k.setAttribute('opacity', t < T_TREFF ? 0 : 1);
        var q = pos(t), u = flugU(t), gross = S * (richtungHoch ? 1 - .25 * u : 1 + .3 * u);
        var op = t > DAUER - .9 ? 1 - weich((t - DAUER + .9) / .5) : weich(t / .5);
        el.f.setAttribute('opacity', op.toFixed(3));
        el.f.setAttribute('transform', 'translate(' + q.x.toFixed(1) + ' ' + q.y.toFixed(1) + ') rotate(' + (t < T_SCHWIRR ? 0 : winkel(t)).toFixed(1) + ') scale(' + gross.toFixed(3) + ')');
        // 4) Flügel: zweimal schüchtern, dann schwirren und fliegen
        var sx = 1;
        if (t > T_TREFF + .35 && t <= T_SCHWIRR) sx = 1 - .75 * (.5 - .5 * Math.cos(2 * Math.PI * 2 * (t - T_TREFF - .35)));
        else if (t > T_SCHWIRR) {
          var gleit = t > T_WEG ? weich((Math.sin(t * 1.4 + seed) - .55) / .3) : 0;
          sx = Math.max(.08, 1 - .88 * (1 - .8 * gleit) * (.5 - .5 * Math.cos(2 * Math.PI * 7 * (t - T_SCHWIRR))));
        }
        for (var j = 0; j < el.fl.length; j++) el.fl[j].setAttribute('transform', 'scale(' + sx.toFixed(3) + ' 1)');
        // Herzchen-Spur
        var h = '';
        if (t > T_SCHWIRR + .3) for (var k = 1; k <= 12; k++) {
          var tk = t - k * .06; if (tk < T_SCHWIRR + .3) break;
          var pk = pos(tk), jx = Math.sin(k * 12.9898 + seed) * 4.5 * S, jy = Math.cos(k * 78.233 + seed) * 4.5 * S;
          h += mini(pk.x + jx, pk.y + 8 * S + jy, (4.6 - k * .2) * S, F.spur, ((1 - k / 13) * .85 * op).toFixed(3), jx * 8);
        }
        el.spur.innerHTML = h;
        requestAnimationFrame(bild);
      }
      requestAnimationFrame(bild);
    }
    function plane(sek) { clearTimeout(timer); timer = setTimeout(starte, sek * 1000); }
    new IntersectionObserver(function (es) {
      es.forEach(function (x) {
        var war = sichtbar;
        sichtbar = x.isIntersecting && x.intersectionRect.height >= Math.min(x.boundingClientRect.height * .3, innerHeight * .5);
        if (sichtbar && !war && !laeuft && Date.now() - letztes > 15000) plane(1.2);
      });
    }, { threshold: [0, .1, .2, .3, .4, .5, .6] }).observe(sec);
  }
  try { herzfalter(); } catch (e) {}

  // Medien: das Tele-1-Bild sieht aus wie ein Fernsehbild (Bildzeilen, Rauschen, Senderzeichen, Namensbalken unten).
  // Sender, Titel und Datum kommen aus den bearbeitbaren Texten (tv_zeile, tv_titel). Stil: buehne.css «Ueberarbeitung 20».
  function sendebild() {
    var f = document.querySelector('.medien .feature'), pic = f && f.querySelector('.pic');
    if (!pic || pic.querySelector('.tv-fx')) return;
    var fx = document.createElement('div');
    fx.className = 'tv-fx'; fx.setAttribute('aria-hidden', 'true');
    fx.innerHTML = '<div class="tv-zeilen"></div><div class="tv-rausch"></div><div class="tv-rand"></div>' +
      '<div class="tv-sender"></div><div class="tv-marke">Sendung</div><div class="tv-balken"><b></b><small></small></div>';
    pic.appendChild(fx);
    function fuellen() {
      var zeile = (f.querySelector('.date') || {}).textContent || '', teile = zeile.split('·');
      fx.querySelector('.tv-sender').textContent = (teile[0] || '').trim();
      fx.querySelector('b').textContent = ((f.querySelector('h3') || {}).textContent || '').trim();
      fx.querySelector('small').textContent = (teile.slice(1).join('·') || '').trim();
    }
    fuellen();
    if (window.MutationObserver) new MutationObserver(fuellen).observe(f.querySelector('.body'), { childList: true, subtree: true, characterData: true });
  }
  try { sendebild(); } catch (e) {}

  // In der Bearbeitungsansicht (Seite steckt im Rahmen von admin/) zeichnet admin/seite.js mit seinen eigenen Daten
  if (window.parent !== window && /[?&]bearbeiten\b/.test(location.search)) {
    window.toeZeichnen = alles;
    return;
  }
  fetch('inhalte.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error('nicht geladen'); return r.json(); })
    .then(function (d) { alles(d, false); })
    .catch(function () {});
})();
