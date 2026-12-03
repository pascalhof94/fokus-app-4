/* Büro-App Stufe 1 (03.12.2026) · Lader: holt index.html und nutzt sie als gemeinsame Quelle der Bausteine (eine Ansicht je Funktion über zwei Apps).
   1. Styles der Fokus App vor die eigenen Styles (Kartenzeile, Blatt, Toast sehen gleich aus).
   2. Körper der Fokus App unsichtbar in #fokusHuelle (die Bausteine finden ihre Elemente); Blatt, Hintergrund und Toast liegen sichtbar im Körper.
   3. Das Skript der Fokus App (erstes <script>, wie die Suiten es laden) im Einstieg „buero“ (window.FOKUS_EINSTIEG): eigener Speicher buero1_,
      kein Start der Fokus App, kein Worker und kein Auto-Update der Fokus App.
   4. Danach bausteine/gemeinsam.js, buero/buero.js und buero/mittelteile.js (Etappe 6), dann bueroStart(). */
(function(){
  'use strict';
  const fehler=[];
  addEventListener('error', e=>{ fehler.push(String((e && e.message) || e)); });
  function zeigeFehler(t){ const l=document.getElementById('bueroLaden'); if(l) l.innerHTML='<div class="bu-fehler"><b>Büro startet nicht</b><br>'+String(t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))+'</div>'; }
  function skript(src){ return new Promise((ok, nein)=>{ const s=document.createElement('script'); s.src=src; s.onload=ok; s.onerror=()=>nein(new Error(src+' fehlt')); document.body.appendChild(s); }); }
  async function laden(){
    const res=await fetch('index.html', { cache:'no-cache' });
    if(!res.ok) throw new Error('index.html: Status '+res.status);
    const text=await res.text();
    const doc=new DOMParser().parseFromString(text, 'text/html');
    const erst=document.querySelector('link[rel="stylesheet"]');
    doc.querySelectorAll('head style').forEach(s=>{ const n=document.createElement('style'); n.textContent=s.textContent; n.setAttribute('data-quelle', 'fokus'); document.head.insertBefore(n, erst); });
    const huelle=document.createElement('div'); huelle.id='fokusHuelle'; huelle.hidden=true; huelle.setAttribute('aria-hidden', 'true');
    Array.from(doc.body.childNodes).forEach(n=>{ if(n.nodeName!=='SCRIPT') huelle.appendChild(document.importNode(n, true)); });
    document.body.appendChild(huelle);
    ['backdrop', 'sheet', 'toast', 'ebene3'].forEach(id=>{ const e=huelle.querySelector('#'+id); if(e) document.body.appendChild(e); });
    const m=text.match(/<script>([\s\S]*?)<\/script>/);
    if(!m || m[1].indexOf("window.FOKUS_EINSTIEG==='buero'")<0) throw new Error('index.html kennt den Einstieg „buero“ nicht');
    const vorher=fehler.length, s=document.createElement('script'); s.textContent=m[1]; document.body.appendChild(s);
    if(fehler.length>vorher) throw new Error('Bausteine der Fokus App: '+fehler.slice(vorher).join(' · '));
    if(typeof EINSTIEG==='undefined' || EINSTIEG!=='buero') throw new Error('Einstieg nicht „buero“');
    await skript('bausteine/gemeinsam.js');
    await skript('buero/buero.js');
    await skript('buero/mittelteile.js');
    bueroStart();
  }
  laden().catch(e=>zeigeFehler((e && e.message) || e));
})();
