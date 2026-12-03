/* ══════════════════════════════════════════════════════════════════════
   Gemeinsame Bausteine (Büro-App Stufe 1, Etappe 2 · 03.12.2026)
   Gesamtdokument 261202 Abschnitt 03 und „Für beide Apps“ aus Abschnitt 02. Eine Quelle für Fokus App und Büro-App.
   In der Fokus App in Stufe 1 NICHT eingeschaltet: index.html lädt diese Datei nicht; die Büro-App lädt sie nach index.html (buero/laden.js).
   Alle Klassen tragen den Präfix gb- (keine Überschneidung mit den Klassen der Fokus App).

   Bausteine (Namensraum GB):
     GB.feldHtml(f, opt)          Feld-Baustein: Bezeichnung, Muss/Kann, Wert (wächst mit), Beleg, Chips (einfach/mehrfach), „+ neu“,
                                  Rahmenfarbe (Vorschlag neutral · von dir gelb · neu vom Agenten blau · Kommentar lila · Muss fehlt rot gestrichelt),
                                  💬 mit „bei Freigabe umsetzen“ · „neu vorlegen“; Typ „bezug“ = Basiert auf (Kanal, Wortlaut, Datum).
     GB.kommentarHtml(k, id)      Kommentarfeld an jedem Vorschlag: immer sichtbar, wächst mit, Modus „bei Freigabe umsetzen“ · „neu vorlegen“.
     GB.terminHtml(t, opt)        Termin-Baustein: Titel, Datum und Uhrzeit, Kalender 🤖 Claude Timeblocking, Konflikt-Prüfung (rot).
     GB.konflikte(t, bloecke)     Konflikt-Prüfung eines Termins gegen Blöcke und Termine ({name, von, bis} je 'HH:MM').
     GB.tagKalenderHtml(t, bl)    Kalender des Tages mit der Überschneidung rot schraffiert.
     GB.mehrHtml(text, id)        „Texte nie abschneiden“: zweizeilig mit „mehr ▾ / weniger ▴“.
     GB.eingabeHtml(id, opt)      Texteingabe ohne Grenze: wächst mit, Enter sendet, Shift+Enter neue Zeile, „n Zeichen · keine Grenze“.
     GB.groesse(t)                Textfeld auf seinen Inhalt wachsen lassen.
     GB.spalten(raster, opt)      Ziehbare Spaltenbreiten je Gerät gespeichert; Doppelklick = Standardbreite.
     GB.pruefText(t)              Prüfung auf interne Zahlen (Preise, Umsätze, Margen, Prozente) für Partner-Nachrichten.
     GB.binden(root, h)           Ein Ereignis-Binder für alle Bausteine; h liefert die Rückrufe (wert, waehle, neueOpt, komm, kommAuf,
                                  vorschau, bezug, senden, vkomm, vkmodus).
   ══════════════════════════════════════════════════════════════════════ */
'use strict';

const GB = (function(){
  const hx = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const at = s => hx(s).replace(/"/g, '&quot;');
  const MODUS = { frei:'bei Freigabe umsetzen', vorlegen:'neu vorlegen' };

  /* ── Texteingaben wachsen mit ─────────────────────────────────────── */
  function groesse(t){ if(!t || !t.style) return; t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; }
  function alleGroessen(root){ (root || document).querySelectorAll('textarea.gb-auto').forEach(groesse); }

  /* ── Prüfung auf interne Zahlen (Kern §4: keine Preise, Umsätze, Margen in Partner-Nachrichten) ── */
  const ZAHL = /(€|\bEUR\b|\bUSD\b|\bmargins?\b|\bMarge\b|\bprices?\b|\bPreis\w*|\brevenue\b|\bUmsatz\b|daily rate|Tagessatz|\d+\s?%|\d+\s?k\b|\d{1,3}\.\d{3})/i;
  function pruefText(t){
    const m = String(t == null ? '' : t).match(ZAHL);
    return m ? { ok:false, h:'⚠ Mögliche interne Zahl: „' + hx(m[0]) + '“ – gehört nicht in Partner-Nachrichten. Freigabe gesperrt.' }
             : { ok:true, h:'✓ Prüfung interne Zahlen: nichts gefunden' };
  }

  /* ── Texte nie abschneiden ────────────────────────────────────────── */
  function mehrHtml(text, id, opt){
    opt = opt || {};
    const roh = opt.html ? String(text == null ? '' : text) : hx(text);
    return '<div class="gb-kurz gb-zu" id="gbm_' + at(id) + '">' + roh + '</div><button type="button" class="gb-mehr" data-gb-mehr="' + at(id) + '">mehr ▾</button>';
  }

  /* ── Feld-Baustein ────────────────────────────────────────────────── */
  function wertLeer(f){ return Array.isArray(f.wert) ? !f.wert.length : !String(f.wert == null ? '' : f.wert).trim(); }
  function feldHtml(f, opt){
    opt = opt || {};
    if(f.typ === 'bezug') return bezugHtml(f, opt);
    const cls = ['gb-fb', f.st === 'du' ? 'gb-du' : '', f.st === 'neu' ? 'gb-neu' : '', f.st === 'fehlt' ? 'gb-fehlt' : '', f.komm ? 'gb-komm' : '', f.breit ? 'gb-breit' : ''].join(' ');
    const id = at(f.id), nur = !!opt.nurLesen;
    let w = '';
    if(f.typ === 'text') w = '<textarea class="gb-auto" rows="1"' + (nur ? ' disabled' : '') + ' data-gb-wert="' + id + '" placeholder="' + at(f.platzhalter || '') + '">' + hx(f.wert) + '</textarea>';
    if(f.typ === 'lang') w = '<textarea class="gb-auto gb-lang"' + (nur ? ' disabled' : '') + ' data-gb-wert="' + id + '" placeholder="' + at(f.platzhalter || '') + '">' + hx(f.wert) + '</textarea>';
    if(f.typ === 'anzeige') w = '<div class="gb-anzeige">' + hx(f.wert) + '</div>';
    if(f.typ === 'eins' || f.typ === 'mehr'){
      const v = f.typ === 'mehr' ? ((f.wert || []).length ? (f.wert || []).map(hx).join(' · ') : '<span class="gb-leise">nichts gewählt</span>')
                                 : (f.wert ? hx(f.wert) : '<span class="gb-rot">bitte wählen</span>');
      w = '<div class="gb-wahl">' + v + '</div>';
    }
    const an = o => f.typ === 'mehr' ? (f.wert || []).indexOf(o) >= 0 : f.wert === o;
    let opts = '';
    if(f.opts && !nur) opts = '<div class="gb-opts">' + f.opts.map(o => '<button type="button" class="gb-opt' + (an(o) ? ' gb-on' : '') + '" data-gb-opt="' + id + '" data-wert="' + at(o) + '">' + hx(o) + '</button>').join('') +
      '<span class="gb-opt gb-plus" data-gb-plus="' + id + '">+ neu</span></div>';
    else if(f.typ === 'text' && !nur && f.plus !== false) opts = '<div class="gb-opts"><span class="gb-opt gb-plus" data-gb-plus="' + id + '">+ Option</span></div>';
    const komm = f.komm ? '<div class="gb-kommzeile"><span class="gb-m">' + hx(MODUS[f.komm.modus] || f.komm.modus) + '</span><span class="gb-sp">' + hx(f.komm.t) + '</span>' +
      (nur ? '' : '<button type="button" class="gb-ki gb-kilila" data-gb-kweg="' + id + '" title="Kommentar entfernen">✕</button>') + '</div>' : '';
    const box = f.offen && !nur ? '<div class="gb-kommbox"><textarea class="gb-auto" data-gb-ktext="' + id + '" placeholder="Kurzer Kommentar zu „' + at(f.label) + '“ … (wächst mit)">' + hx(f.komm ? f.komm.t : '') + '</textarea>' +
      '<div class="gb-modi">' + ['frei', 'vorlegen'].map(m => '<button type="button" class="' + (((f.komm && f.komm.modus) || 'frei') === m ? 'gb-on' : '') + '" data-gb-modus="' + m + '">' + MODUS[m] + '</button>').join('') +
      '<span class="gb-sp"></span><button type="button" class="gb-speichern" data-gb-kspeichern="' + id + '">Speichern</button></div></div>' : '';
    const stand = f.st === 'du' ? '<span class="gb-stand gb-st-du">von dir</span>' : (f.st === 'neu' ? '<span class="gb-stand gb-st-neu">neu · Fassung ' + hx(opt.fassung || 1) + '</span>' : '');
    const beleg = f.beleg ? '<div class="gb-beleg' + (f.belegRot ? ' gb-rot' : (f.belegOk ? ' gb-gruen' : '')) + '" data-gb-beleg="' + id + '">' + (f.belegHtml ? f.beleg : hx(f.beleg)) + '</div>' : '';
    return '<div class="' + cls + '" id="gbf_' + id + '" data-gb-feld="' + id + '"><div class="gb-fk"><b>' + hx(f.label) + '</b><span class="gb-tag ' + (f.muss ? 'gb-t-muss' : 'gb-t-kann') + '">' + (f.muss ? 'MUSS' : 'KANN') + '</span>' + stand +
      '<span class="gb-sp"></span>' + (f.vorschau ? '<button type="button" class="gb-ki" title="Vorschau" data-gb-vorschau="' + id + '">👁</button>' : '') +
      (nur ? '' : '<button type="button" class="gb-ki" title="Kommentar" data-gb-kauf="' + id + '">💬</button>') + '</div>' +
      '<div class="gb-fw">' + w + '</div>' + beleg + opts + komm + box + '</div>';
  }
  /* Basiert auf: Kanal, Wortlaut, Datum, Bezug; ohne Bezug „neuer Eingang ohne Bezug“ */
  function bezugHtml(f, opt){
    const l = Array.isArray(f.wert) ? f.wert : [];
    const sym = opt.symbol || (k => '<span class="gb-sym">' + hx(String(k || '').slice(0, 2)) + '</span>');
    return '<div class="gb-fb gb-breit gb-bezf" id="gbf_' + at(f.id) + '" data-gb-feld="' + at(f.id) + '"><div class="gb-fk"><b>' + hx(f.label || 'Basiert auf') + '</b><span class="gb-tag gb-t-kann">Prüfung</span><span class="gb-sp"></span>' +
      (opt.nurLesen ? '' : '<span class="gb-opt gb-plus" data-gb-bezug="' + at(f.id) + '">Bezug ändern</span>') + '</div>' +
      (l.length ? l.map(b => '<div class="gb-bz">' + sym(b.kanal) + '<div class="gb-sp"><div class="gb-bzk">' + hx(b.bezug || b.kanal || '') + '</div><div class="gb-bzt">' + hx(b.wortlaut || '') + '</div></div><span class="gb-bzd">' + hx(b.datum || '') + '</span></div>').join('')
                : '<div class="gb-hinw">Keine Nachfrage gefunden – neuer Eingang ohne Bezug.</div>') + '</div>';
  }

  /* ── Kommentarfeld an jedem Vorschlag (immer sichtbar, wächst mit) ── */
  function kommentarHtml(k, id, opt){
    opt = opt || {};
    const m = (k && k.modus) || 'frei';
    if(opt.nurLesen) return k ? '<div class="gb-kommzeile"><span class="gb-m">' + hx(MODUS[m]) + '</span>' + hx(k.t) + '</div>' : '';
    return '<div class="gb-vkomm"><textarea class="gb-auto" rows="1" data-gb-vkomm="' + at(id) + '" placeholder="💬 Kommentar, wenn die Auswahl nicht reicht … (wächst mit)">' + hx(k ? k.t : '') + '</textarea>' +
      '<div class="gb-modi gb-modi-senkrecht">' + ['frei', 'vorlegen'].map(x => '<button type="button" class="' + (m === x ? 'gb-on' : '') + '" data-gb-vkmodus="' + at(id) + '" data-m="' + x + '">' + MODUS[x] + '</button>').join('') + '</div></div>';
  }

  /* ── Termin-Baustein ──────────────────────────────────────────────── */
  const minuten = s => { const m = String(s || '').match(/(\d{1,2}):(\d{2})/); return m ? (+m[1]) * 60 + (+m[2]) : null; };
  function konflikte(t, bloecke){
    const a = minuten(t && t.von), b = minuten(t && t.bis);
    if(a == null || b == null) return [];
    return (bloecke || []).filter(x => { const v = minuten(x.von), z = minuten(x.bis); return v != null && z != null && v < b && a < z && x.konflikt !== false; })
      .map(x => ({ name:x.name, von:x.von, bis:x.bis, ab:Math.max(a, minuten(x.von)), bisM:Math.min(b, minuten(x.bis)) }));
  }
  function terminHtml(t, opt){
    opt = opt || {};
    const k = konflikte(t, opt.bloecke);
    const neu = t.agneu ? ' · <span class="gb-st-neu2">neu</span>' : '';
    const zeit = (t.datumText || t.datum || '') + (t.von ? ' · ' + t.von + (t.bis ? '–' + t.bis : '') : '');
    return '<div class="gb-ak gb-ak-kal"><span class="gb-ak-play">📅</span><div class="gb-ak-m"><div class="gb-ak-tag">Kalender · ' + hx(t.kalender || '🤖 Claude Timeblocking') + neu + '</div>' +
      '<div class="gb-ak-t">' + hx(t.titel) + '</div><div class="gb-ak-s">' + hx(zeit) + '</div>' +
      (k.length ? '<div class="gb-chips">' + k.map(x => '<span class="gb-konf">⚠ überschneidet ' + hx(x.name) + ' ' + hx(x.von) + '–' + hx(x.bis) + '</span>').join('') + '</div>' : (opt.bloecke ? '<div class="gb-chips"><span class="gb-okchip">✓ kein Konflikt mit Blöcken und Terminen</span></div>' : '')) +
      '</div></div>';
  }
  function tagKalenderHtml(t, bloecke){
    const all = (bloecke || []).concat(t && t.von ? [{ name:t.titel, von:t.von, bis:t.bis, ev:true }] : []);
    const ms = all.map(x => [minuten(x.von), minuten(x.bis)]).filter(x => x[0] != null && x[1] != null);
    if(!ms.length) return '';
    const h0 = Math.max(0, Math.floor(Math.min(...ms.map(x => x[0])) / 60)), h1 = Math.min(24, Math.ceil(Math.max(...ms.map(x => x[1])) / 60));
    const y = m => ((m / 60) - h0) * 34;
    let s = '<div class="gb-kal"><div class="gb-kals">';
    for(let h = h0; h <= h1; h++) s += '<div style="top:' + y(h * 60) + 'px">' + h + ':00</div>';
    s += '</div><div class="gb-kalf" style="height:' + (y(h1 * 60) + 4) + 'px">';
    (bloecke || []).forEach(b => { const v = minuten(b.von), z = minuten(b.bis); if(v == null || z == null) return; s += '<div class="gb-kb ' + (b.erholung ? 'gb-kb-e' : 'gb-kb-b') + '" style="top:' + y(v) + 'px;height:' + (y(z) - y(v)) + 'px">' + hx(b.name) + ' · ' + hx(b.von) + '–' + hx(b.bis) + '</div>'; });
    if(t && t.von && t.bis){
      s += '<div class="gb-kb gb-kb-ev" style="top:' + y(minuten(t.von)) + 'px;height:' + (y(minuten(t.bis)) - y(minuten(t.von))) + 'px">' + hx(t.titel) + ' ' + hx(t.von) + '–' + hx(t.bis) + '</div>';
      konflikte(t, bloecke).forEach(k => { s += '<div class="gb-kb gb-kb-ue" style="top:' + y(k.ab) + 'px;height:' + (y(k.bisM) - y(k.ab)) + 'px"></div>'; });
    }
    return s + '</div></div><div class="gb-hinw">Rot schraffiert: Überschneidung. Blöcke aus dem Tagesplan (Standardzeiten).</div>';
  }

  /* ── Texteingabe ohne Grenze ─────────────────────────────────────── */
  function eingabeHtml(id, opt){
    opt = opt || {};
    return '<div class="gb-eing"><textarea class="gb-auto gb-chatauto" rows="2" data-gb-eingabe="' + at(id) + '" placeholder="' + at(opt.platzhalter || 'Nachricht … beliebig lang, wächst mit (Enter = senden, Shift+Enter = neue Zeile)') + '"></textarea>' +
      '<button type="button" class="gb-senden" data-gb-senden="' + at(id) + '" aria-label="Senden">↑</button></div><div class="gb-zeichen" data-gb-zeichen="' + at(id) + '">0 Zeichen · keine Grenze</div>';
  }

  /* ── Ziehbare Spaltenbreiten je Gerät ─────────────────────────────── */
  function spalten(raster, opt){
    if(!raster) return;
    opt = opt || {};
    const std = Object.assign({ l:280, r:370 }, opt.std || {}), min = Object.assign({ l:200, r:260, mitte:360 }, opt.min || {});
    const schl = (typeof PREFIX !== 'undefined' ? PREFIX : '') + 'spalten_' + (opt.schluessel || 'standard');
    let w = Object.assign({}, std);
    try{ const g = JSON.parse(localStorage.getItem(schl) || 'null'); if(g && typeof g === 'object') w = Object.assign(w, g); }catch(e){}
    const setz = () => { raster.style.setProperty('--gb-l', w.l + 'px'); raster.style.setProperty('--gb-r', w.r + 'px'); };
    const sich = () => { try{ localStorage.setItem(schl, JSON.stringify(w)); }catch(e){} };
    setz();
    raster.querySelectorAll('[data-gb-trenner]').forEach(t => {
      if(t._gb) return; t._gb = 1;
      t.addEventListener('pointerdown', ev => {
        ev.preventDefault(); try{ t.setPointerCapture(ev.pointerId); }catch(e){}
        t.classList.add('gb-zieht'); document.body.classList.add('gb-zieht');
        const x0 = ev.clientX, st = Object.assign({}, w), seite = t.getAttribute('data-gb-trenner');
        const mv = e => { const d = e.clientX - x0, max = raster.clientWidth - min.mitte - 14;
          if(seite === 'l') w.l = Math.max(min.l, Math.min(max - w.r, st.l + d)); else w.r = Math.max(min.r, Math.min(max - w.l, st.r - d)); setz(); };
        const up = () => { t.classList.remove('gb-zieht'); document.body.classList.remove('gb-zieht'); t.removeEventListener('pointermove', mv); t.removeEventListener('pointerup', up); sich(); };
        t.addEventListener('pointermove', mv); t.addEventListener('pointerup', up);
      });
      t.addEventListener('dblclick', () => { const s = t.getAttribute('data-gb-trenner'); w[s] = std[s]; setz(); sich(); });
    });
    return { breiten:() => Object.assign({}, w), standard:() => { w = Object.assign({}, std); setz(); sich(); } };
  }

  /* ── Ein Ereignis-Binder für alle Bausteine ───────────────────────── */
  function binden(root, h){
    if(!root || root._gbGebunden) return; root._gbGebunden = 1;
    const ruf = (n, ...a) => { if(h && typeof h[n] === 'function') return h[n](...a); };
    root.addEventListener('input', e => {
      const t = e.target; if(!t || !t.getAttribute) return;
      if(t.classList && t.classList.contains('gb-auto')) groesse(t);
      let id;
      if((id = t.getAttribute('data-gb-wert')) != null) ruf('wert', id, t.value, t);
      else if((id = t.getAttribute('data-gb-vkomm')) != null) ruf('vkomm', id, t.value, t);
      else if((id = t.getAttribute('data-gb-eingabe')) != null){ const z = root.querySelector('[data-gb-zeichen="' + id + '"]'); if(z) z.textContent = t.value.length + ' Zeichen · keine Grenze'; ruf('tippt', id, t.value); }
      else if(t.getAttribute('data-gb-feldwert') != null) ruf('feldwert', t.getAttribute('data-gb-feldwert'), t.value, t);
    });
    root.addEventListener('keydown', e => {
      const t = e.target; if(!t || !t.getAttribute) return;
      const id = t.getAttribute('data-gb-eingabe');
      if(id != null && e.key === 'Enter' && !e.shiftKey && !e.isComposing){ e.preventDefault(); senden(id); }
      const p = t.getAttribute('data-gb-neuopt');
      if(p != null && e.key === 'Enter'){ e.preventDefault(); const v = t.value.trim(); t.value = ''; if(v) ruf('neueOpt', p, v); }
    });
    root.addEventListener('focusout', e => {
      const t = e.target; if(!t || !t.getAttribute) return;
      const p = t.getAttribute('data-gb-neuopt'); if(p != null && t.value.trim()){ const v = t.value.trim(); t.value = ''; ruf('neueOpt', p, v); }
    });
    function senden(id){
      const t = root.querySelector('[data-gb-eingabe="' + id + '"]'); if(!t) return;
      const v = t.value.trim(); if(!v) return;
      if(ruf('senden', id, v) === false) return;
      t.value = ''; groesse(t); const z = root.querySelector('[data-gb-zeichen="' + id + '"]'); if(z) z.textContent = '0 Zeichen · keine Grenze';
    }
    root.addEventListener('click', e => {
      const t = e.target; if(!t || !t.closest) return;
      let x;
      if((x = t.closest('[data-gb-mehr]'))){ e.stopPropagation(); const k = root.querySelector('#gbm_' + CSS.escape(x.getAttribute('data-gb-mehr'))); if(k){ k.classList.toggle('gb-zu'); x.textContent = k.classList.contains('gb-zu') ? 'mehr ▾' : 'weniger ▴'; } return; }
      if((x = t.closest('[data-gb-opt]'))){ ruf('waehle', x.getAttribute('data-gb-opt'), x.getAttribute('data-wert')); return; }
      if((x = t.closest('[data-gb-plus]'))){ const id = x.getAttribute('data-gb-plus'); x.outerHTML = '<span class="gb-opt gb-plus"><input data-gb-neuopt="' + at(id) + '" placeholder="neue Option (Enter)"></span>'; const i = root.querySelector('[data-gb-neuopt="' + CSS.escape(id) + '"]'); if(i) i.focus(); return; }
      if((x = t.closest('[data-gb-kauf]'))){ ruf('kommAuf', x.getAttribute('data-gb-kauf')); return; }
      if((x = t.closest('[data-gb-modus]'))){ x.parentNode.querySelectorAll('[data-gb-modus]').forEach(b => b.classList.remove('gb-on')); x.classList.add('gb-on'); return; }
      if((x = t.closest('[data-gb-kspeichern]'))){ const id = x.getAttribute('data-gb-kspeichern'), box = x.closest('.gb-kommbox');
        const tx = box ? box.querySelector('[data-gb-ktext]') : null, mo = box ? box.querySelector('[data-gb-modus].gb-on') : null;
        const v = tx ? tx.value.trim() : ''; ruf('komm', id, v ? { t:v, modus:mo ? mo.getAttribute('data-gb-modus') : 'frei' } : null); return; }
      if((x = t.closest('[data-gb-kweg]'))){ ruf('komm', x.getAttribute('data-gb-kweg'), null); return; }
      if((x = t.closest('[data-gb-vkmodus]'))){ ruf('vkmodus', x.getAttribute('data-gb-vkmodus'), x.getAttribute('data-m')); return; }
      if((x = t.closest('[data-gb-vorschau]'))){ ruf('vorschau', x.getAttribute('data-gb-vorschau')); return; }
      if((x = t.closest('[data-gb-bezug]'))){ ruf('bezug', x.getAttribute('data-gb-bezug')); return; }
      if((x = t.closest('[data-gb-senden]'))){ senden(x.getAttribute('data-gb-senden')); return; }
    });
  }

  /* Springen zu einem Feld (Feld-Marke @Feld, Hinweise, Wer macht was) */
  function springe(id, root){
    const el = (root || document).querySelector('#gbf_' + CSS.escape(id)); if(!el) return false;
    el.scrollIntoView({ behavior:'smooth', block:'center' }); el.classList.add('gb-blink'); setTimeout(() => el.classList.remove('gb-blink'), 1200); return true;
  }

  return { hx, at, MODUS, groesse, alleGroessen, pruefText, mehrHtml, feldHtml, bezugHtml, wertLeer, kommentarHtml, terminHtml, konflikte, tagKalenderHtml,
           eingabeHtml, spalten, binden, springe, minuten };
})();
if(typeof window !== 'undefined') window.GB = GB;
