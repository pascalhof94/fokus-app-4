/* ══════════════════════════════════════════════════════════════════════
   Büro-App Stufe 1 · Etappe 6 · Mittelteile Marketing nach Mockup v11.1 (Zielbild) und den Einzel-Mockups
   (LinkedIn-Kontakt v3, Annahmen v5, Post-Draft v7/v8.1, Nextcloud-Nachricht v9/v10, Skoopenet-Event v11, Produkt M3 v8).
   Je Mittelteil: Eingang (oben in der Mitte), Ausgänge (Hauptknopf-Name, Anpassen/Überarbeiten, Ablehnen/Nicht aufnehmen/Egal),
   bei Post-Draft die Vorschau als Post. Die Felder der Prüfung und die Vorschläge zeichnet buero/buero.js aus den Arbeitsfeldern.
   Räume, Firma, Schreibtisch, Zoom und Grafik sind nicht Teil von Stufe 1.
   ══════════════════════════════════════════════════════════════════════ */
'use strict';

function buUmsch(name, wahl, ist){ return '<span class="bu-umsch">'+wahl.map(([k, t])=>'<button type="button" class="'+(ist===k?'bu-on':'')+'" data-bu-umsch="'+name+'" data-w="'+buAt(k)+'">'+buEsc(t)+'</button>').join('')+'</span>'; }
function buWv(e, id){ const f=buFeld(e, id); return f ? f.wert : ''; }
function buFassungChip(e){ return '<span class="bu-fassung'+(e.quelle==='du'?' bu-du':'')+'">Fassung '+e.fassung+(e.quelle==='du'?' · von dir':'')+'</span>'; }
function buEingangKopf(e, titel){ return '<h4>'+buSym(e.p.Kanal)+' '+buEsc(titel)+'<span class="bu-sp"></span>'+buFassungChip(e)+'</h4>'; }
function buZitatBlock(e, titel){
  const r=e.p;
  return '<div class="bu-block">'+buEingangKopf(e, titel)+(r.Wortlaut ? '<div class="bu-zitat">'+buEsc(r.Wortlaut)+'</div>' : '')+
    (r['Begründung'] ? '<div class="bu-zug"><b>Agent:</b> '+buEsc(r['Begründung'])+'</div>' : '')+'</div>';
}

/* ── Post-Draft von RiSe ─────────────────────────────────────────────── */
function buPostText(e){ const t=buWv(e, 'tags'); return [buWv(e, 'hook'), buWv(e, 'post'), buWv(e, 'cta'), (Array.isArray(t) && t.length ? t.join(' ') : '')].filter(Boolean).join('\n\n'); }
function buBefundOk(e, b){ const f=buFeld(e, b.feld); return !!b.ok || !!(f && f.st!=='fehlt' && !GB.wertLeer(f)); }
function buPostUeberHtml(e){ const t=buWv(e, 'tags');
  return '<div class="bu-ueber"><span class="bu-h">'+buEsc(buWv(e, 'hook'))+'</span>\n\n'+buEsc(buWv(e, 'post'))+'\n\n'+buEsc(buWv(e, 'cta'))+(Array.isArray(t) && t.length ? '\n\n<span class="bu-lptags">'+buEsc(t.join(' '))+'</span>' : '')+'</div>'; }
function buBefundeHtml(e){ const g=(e.af.eingang && e.af.eingang.befunde) || [];
  return g.map(b=>{ const ok=buBefundOk(e, b), f=buFeld(e, b.feld);
    return '<div class="bu-befund"><span class="bu-i '+(ok?'bu-ok':'bu-nein')+'">'+(ok?'✓':'!')+'</span><div class="bu-sp">'+buEsc(b.t)+'</div>'+(f ? '<span class="bu-fref" data-bu-springe="'+buAt(b.feld)+'">@'+buEsc(f.label)+'</span>' : '')+'</div>'; }).join(''); }
function buPostEingang(e){
  const g=e.af.eingang || {}, s=e.sicht || g.sicht || 'ueber', offen=(g.befunde||[]).filter(b=>!buBefundOk(e, b)).length;
  const inhalt=s==='orig' ? '<div class="bu-zitat">'+buEsc(g.original||'')+'</div>' : s==='de' ? '<div class="bu-zitat">'+buEsc(g.de||'')+'</div><div class="bu-hinw">Deutsche Fassung zum Lesen · die Übersetzungen starten erst nach der Freigabe.</div>' : '<div id="buUeber">'+buPostUeberHtml(e)+'</div>';
  return '<div class="bu-block">'+buEingangKopf(e, 'Draft von RiSe')+'<div class="bu-pfad">📄 '+buEsc(g.datei||'')+'</div>'+
    '<div class="bu-vsleiste" style="margin-top:8px">'+buUmsch('post', [['ueber','Überarbeitet'],['orig','Original EN'],['de','Deutsch']], s)+'<span class="bu-sp"></span>'+
    '<button type="button" class="bu-kn bu-klein" data-bu-vsauf="1">👁 Vorschau als Post</button></div>'+inhalt+
    '<div class="bu-h3" style="margin-top:12px">Was geändert · '+((g.befunde||[]).length-offen)+' von '+(g.befunde||[]).length+' erledigt</div><div id="buBefunde">'+buBefundeHtml(e)+'</div></div>';
}
function buPostVorschau(e){
  const v=el('buVs'); if(!v) return;
  const sp=e.vsSprache || 'EN', ger=e.vsGeraet || 'desktop', wo=buWv(e, 'wo') || 'Unternehmensseite DFM', pers=wo==='Pascal persönlich';
  const g=e.af.eingang || {}, offen=(g.befunde||[]).filter(b=>!buBefundOk(e, b));
  const sperre=buAlleFelder(e).find(f=>f.pruefe && !GB.pruefText(f.wert).ok);
  let text='', leer='';
  if(sp==='EN') text=buPostText(e); else if(sp==='DE') text=g.de || ''; else leer='Übersetzung '+sp+' startet nach der Freigabe und kommt als eigene Freigabe zurück.';
  const lines=String(text).split('\n'), tagZeile=lines.length && /^#/.test(lines[lines.length-1]) ? lines.pop() : '';
  const lp=leer ? '<div class="bu-lpleer">'+buEsc(leer)+'</div>' :
    '<div class="bu-lp" style="width:'+(ger==='handy' ? 360 : 555)+'px"><div class="bu-lpk"><div class="bu-lpav'+(pers?' bu-rund':'')+'">'+(pers?'PH':'DFM')+'</div><div><b>'+(pers?'Pascal Hof':'DFM Europe')+'</b><small>'+(pers?'Geschäftsführer · DFM Europe':'Unternehmensseite')+'</small><small>'+buEsc(buWv(e, 'wann')||'')+' · 🌐</small></div><span class="bu-lpfolg">+ Folgen</span></div>'+
    '<div class="bu-lptext'+(e.vsMehr?'':' bu-zu')+'">'+buEsc(lines.join('\n').trim())+(tagZeile ? '\n\n<span class="bu-lptags">'+buEsc(tagZeile)+'</span>' : '')+'</div>'+
    '<button type="button" class="bu-lpmehr" data-bu-lpmehr="1">'+(e.vsMehr?'weniger':'… mehr')+'</button>'+
    (buWv(e, 'bild') && buWv(e, 'bild')!=='ohne Bild' ? '<div class="bu-lpbild">🖼 '+buEsc(buWv(e, 'bild'))+'</div>' : '')+
    '<div class="bu-lpakt"><span>👍 Gefällt mir</span><span>💬 Kommentieren</span><span>↗ Teilen</span></div></div>';
  v.innerHTML='<div class="bu-vsleiste"><button type="button" class="bu-kn bu-klein" data-bu-vszu="1">← zurück zur Arbeitsfläche</button>'+
    buUmsch('vsp', [['EN','EN'],['DE','DE'],['FR','FR'],['VI','VI']], sp)+buUmsch('vger', [['desktop','Desktop'],['handy','Handy']], ger)+'<span class="bu-sp"></span>'+
    '<span class="bu-vsstand">Fassung '+e.fassung+' · '+(e.quelle==='du'?'Stand von dir':'Stand vom Agenten')+'</span></div>'+
    (offen.length || sperre ? '<div class="bu-vsband">'+(sperre ? '⚠ Mögliche interne Zahl in „'+buEsc(sperre.label)+'“ – Freigabe gesperrt. ' : '')+(offen.length ? 'Offen: '+offen.map(b=>buEsc(b.t)).join(' · ') : '')+'</div>' : '')+
    '<div class="bu-vsbuehne">'+lp+'</div>';
}

/* ── Skoopenet-Event ─────────────────────────────────────────────────── */
function buEvTag(t){ const m=String(t||'').match(/^(\S+)\s+(\d{1,2})\./); return m ? { wt:m[1].toUpperCase(), d:m[2] } : { wt:'', d:'' }; }
function buEvEingang(e){
  const g=e.af.eingang || {}, s=e.sicht || g.sicht || 'einl', tn=g.teilnehmende || [], d=buEvTag(g.tag);
  let inhalt='';
  if(s==='einl') inhalt='<div class="bu-evk"><div class="bu-evd"><small>'+buEsc(d.wt)+'</small><b>'+buEsc(d.d)+'</b></div><div><div class="bu-evt">'+buEsc(g.titel||'')+'</div>'+
    '<dl class="bu-zeilen" style="margin-top:6px"><dt>Wann</dt><dd>'+buEsc((g.tag||'')+' · '+(g.von||'')+'–'+(g.bis||''))+'</dd><dt>Wo</dt><dd>'+buEsc(g.ort||'')+'</dd><dt>Veranstalter</dt><dd>'+buEsc(g.veranstalter||'')+'</dd><dt>Thema</dt><dd>'+buEsc(g.thema||'')+'</dd><dt>Zusagen</dt><dd>'+buEsc(g.zusagen||'')+' · '+buEsc(g.zielgruppe||0)+' passen zur Zielgruppe</dd></dl></div></div>'+
    (e.p['Begründung'] ? '<div class="bu-zug"><b>Marketing-Leitung:</b> '+buEsc(e.p['Begründung'])+'</div>' : '');
  if(s==='tn') inhalt='<div class="bu-hinw" style="margin:0 0 6px">Anhaken = gezielt ansprechen; die Namen gehen in die Vorbereitungs-Karte.</div>'+tn.map((p, i)=>'<label class="bu-tnz'+(p.an?' bu-tan':'')+'"><input type="checkbox" data-bu-tn="'+i+'"'+(p.an?' checked':'')+(p.partner||buNur(e)?' disabled':'')+'>'+
    '<div class="bu-sp"><b>'+buEsc(p.n)+'</b> · '+buEsc(p.r||'')+'<div class="bu-hinw" style="margin:0">'+buEsc(p.f||'')+' · '+buEsc(p.deal||'')+'</div></div>'+
    (p.zg!=null ? '<span class="bu-zgp" style="--p:'+Number(p.zg)+'%">'+buEsc(p.zg)+' %</span>' : '<span class="bu-pill bu-p-ok">Partner</span>')+'</label>').join('');
  if(s==='kal') inhalt=GB.tagKalenderHtml({ titel:g.titel, von:g.von, bis:g.bis }, g.bloecke || []);
  return '<div class="bu-block">'+buEingangKopf(e, 'Einladung · '+(e.p.Absender||'Skoopenet'))+
    '<div class="bu-vsleiste">'+buUmsch('ev', [['einl','Einladung'],['tn','Teilnehmende ('+(g.zusagen||tn.length)+' · '+(g.zielgruppe||0)+' Zielgruppe)'],['kal','Kalender '+(g.tag||'')]], s)+'</div>'+inhalt+'</div>';
}
function buEvNamen(e){ return ((e.af.eingang && e.af.eingang.teilnehmende) || []).filter(p=>p.an && !p.partner).map(p=>p.n); }
function buEvVorbereitung(e){
  const v=e.vs.find(x=>x.a && x.a.teilnehmende); if(!v || v.frei) return;
  const n=buEvNamen(e), t='Vorbereitung Stammtisch: Gesprächsziele für '+(n.length ? n.join(', ') : 'die Zielgruppe');
  if(v.titel!==t){ v.titel=t; buVGeaendert(e, v); }
}

/* ── Produkt M3 ──────────────────────────────────────────────────────── */
function buM3Eingang(e){
  const g=e.af.eingang || {}, s=e.sicht || g.sicht || 'profil';
  let inhalt='';
  if(s==='profil') inhalt='<div class="bu-m3g"><div><h5>Was es kann</h5><ul>'+(g.kann||[]).map(x=>'<li>'+buEsc(x)+'</li>').join('')+'</ul></div><div><h5>Nutzen</h5><ul>'+(g.nutzen||[]).map(x=>'<li>'+buEsc(x)+'</li>').join('')+'</ul></div></div>';
  if(s==='markt') inhalt='<table class="bu-m3t"><tr><th>Anbieter</th><th>Angebot</th><th>Preis</th><th>Quelle</th></tr>'+(g.markt||[]).map(r=>'<tr>'+r.map((x, i)=>'<td>'+(i===3 ? '<span class="bu-q '+(x==='unabhängig'?'bu-qu':'bu-qs')+'">'+buEsc(x)+'</span>' : buEsc(x))+'</td>').join('')+'</tr>').join('')+'</table><div class="bu-hinw">Preise nur intern · Selbstdarstellung und unabhängige Quelle getrennt.</div>';
  if(s==='module') inhalt='<table class="bu-m3t"><tr><th>Modul</th><th>Capability</th><th>Stand</th></tr>'+(g.module||[]).map(r=>'<tr><td>'+buEsc(r[0])+'</td><td>'+buEsc(r[1])+'</td><td><span class="bu-q '+(/^besteht/.test(r[2])?'bu-qu':'bu-qs')+'">'+buEsc(r[2])+'</span></td></tr>').join('')+'</table>';
  if(s==='stufen') inhalt=(g.stufen||[]).map(r=>'<div class="bu-befund"><span class="bu-i '+(r[2]==='ok'?'bu-ok':r[2]==='ist'?'bu-ist':'bu-sp2')+'">'+(r[2]==='ok'?'✓':r[2]==='ist'?'●':'○')+'</span><div class="bu-sp"><b>'+buEsc(r[0])+'</b> · '+buEsc(r[1])+'</div></div>').join('');
  return '<div class="bu-block">'+buEingangKopf(e, 'Produkt · Entscheidung M3')+'<div class="bu-pfad">📄 '+buEsc(g.datei||'')+'</div>'+
    '<div class="bu-vsleiste" style="margin-top:8px">'+buUmsch('m3', [['profil','Profil (M2)'],['markt','Marktbild'],['module','Module ('+(g.module||[]).length+')'],['stufen','Stufen M1–M7']], s)+'</div>'+inhalt+
    (e.p['Begründung'] ? '<div class="bu-zug"><b>Produkt-Manager:</b> '+buEsc(e.p['Begründung'])+'</div>' : '')+'</div>';
}

/* ── Gemeinsame Klicks der Mittelteile ───────────────────────────────── */
function buMtKlick(e, t){
  let x;
  if((x=t.closest('[data-bu-umsch]'))){ const n=x.getAttribute('data-bu-umsch'), w=x.getAttribute('data-w');
    if(n==='vsp'){ e.vsSprache=w; e.vsMehr=false; BU_MT['Post-Draft'].vorschau(e); return true; }
    if(n==='vger'){ e.vsGeraet=w; BU_MT['Post-Draft'].vorschau(e); return true; }
    e.sicht=w; buMitte(); return true; }
  if(t.closest('[data-bu-vsauf]')){ const m=el('buMitte'); if(m){ m.classList.add('bu-vsan'); m.scrollTop=0; } BU_MT['Post-Draft'].vorschau(e); return true; }
  if(t.closest('[data-bu-vszu]')){ const m=el('buMitte'); if(m) m.classList.remove('bu-vsan'); return true; }
  if(t.closest('[data-bu-lpmehr]')){ e.vsMehr=!e.vsMehr; BU_MT['Post-Draft'].vorschau(e); return true; }
  return false;
}

const BU_MT={
  'LinkedIn-Kontakt':{ haupt:'Freigeben', ausgaenge:'egal', eingang:e=>buZitatBlock(e, 'Nachricht von '+(e.p.Absender||'')), klick:buMtKlick,
    fertigText:'Freigegeben · der Agent legt Deal und Karte an, du sendest die Antwort' },
  'Annahme':{ haupt:'Freigeben', ausgaenge:'egal', eingang:e=>buZitatBlock(e, 'Annahme · '+(e.p.Absender||'')), klick:buMtKlick,
    fertigText:'Freigegeben · Erstnachricht als Unteraufgabe, du sendest' },
  'Post-Draft':{ haupt:'Freigeben', ausgaenge:'post', eingang:buPostEingang, vorschau:buPostVorschau, klick:buMtKlick,
    vorschauAuf:e=>{ const m=el('buMitte'); if(m){ m.classList.add('bu-vsan'); m.scrollTop=0; } buPostVorschau(e); },
    feldGeaendert:e=>{ const u=el('buUeber'); if(u) u.innerHTML=buPostUeberHtml(e); const b=el('buBefunde'); if(b) b.innerHTML=buBefundeHtml(e); },
    fertigText:'Freigegeben · Übersetzungen DE · FR · VI kommen einzeln zur Freigabe' },
  'Nextcloud-Nachricht':{ haupt:'Freigeben', ausgaenge:'egal', eingang:e=>buZitatBlock(e, 'Nachricht · '+(e.p.Absender||'')), klick:buMtKlick },
  'Skoopenet-Event':{ haupt:'Freigeben', ausgaenge:'egal', eingang:buEvEingang, klick:buMtKlick,
    aendern:(e, t)=>{ const i=t.getAttribute('data-bu-tn'); if(i==null) return; const p=((e.af.eingang||{}).teilnehmende||[])[Number(i)]; if(!p) return;
      p.an=t.checked; buDu(e); buEvVorbereitung(e); buMitte(); buRechts(); buKette(); },
    anpassung:e=>{ const n=buEvNamen(e); return n.length ? 'Gezielt ansprechen: '+n.join(', ') : ''; } },
  'Produkt M3':{ haupt:'Aufnehmen', ausgaenge:'m3', eingang:buM3Eingang, klick:buMtKlick,
    fertigText:'Aufgenommen · Pipeline-Stufe M4, Briefing an RiSe sendest du' }
};
