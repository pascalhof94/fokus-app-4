/* ══════════════════════════════════════════════════════════════════════
   Büro-App Stufe 1 (03.12.2026) · Entwurfsstand auf dem Zweig buero-app-stufe1
   Grundlage: Wissen_Context b73400a1 „Büro-App (virtuelles Büro) · Definition“, Gesamtdokument 261202 (Abschnitte 02, 03, 04, 08, 09),
   Mockups v11.1 (Arbeitsansicht, Zielbild) und v15 (allgemeine Arbeitsansicht, Abteilungs-Leiste).
   Läuft nach buero/laden.js: die Funktionen der Fokus App (index.html, Einstieg „buero“) und bausteine/gemeinsam.js sind geladen;
   buero/mittelteile.js liefert die sechs Mittelteile Marketing (BU_MT).
   Stufe 1: kein Tracking, keine Führung. Die Büro-App liest den Stand des führenden Geräts nur (GET /api/app/stand) und hält ihn im Speicher;
   sie schreibt nur Entscheidungen, Vorschläge und Chat-Nachrichten über die Werkzeuge des Dienstes (FSLive.senden mit sofort, wie Gelesen-Meldungen).
   Etappe 4: Hülle (Warteschlange · Mittelteil · Wer macht was und Chat, Kopfleiste, Hauptknopf, Ablauf-Leiste).
   Etappe 5: Vorschläge (Kartenzeile, Termin, Nachricht, Aktion, Auftrag) mit anhaken, anpassen, entfernen, „nur das freigeben“, Kommentar.
   Etappe 6: allgemeine Arbeitsansicht aus den Feldern der Postfach-Karte, Abteilungs-Leiste.
   ══════════════════════════════════════════════════════════════════════ */
'use strict';

const BUERO_VERSION = '0.4.0';   // Stufe 1 · Etappe 4–6
const BUERO_ZIEL_STANDARD = 'https://localhost:9444';   // Stufe 1: Test-Dienst der Büro-App (focussystem_buero); in den Einstellungen änderbar
const BU = { stand:null, standFehler:'', standTs:0, laedt:false,
  liste:[], fertig:{}, akt:null, d:{}, fehler:'', listeLaedt:false,
  f:{ abt:null, kanal:'alle', status:'alle', agent:null }, ansicht:'liste',
  kanaele:null, chatTabellen:null, chat:{}, nurTest:false, gebaut:false };

function buEsc(s){ return GB.hx(s); }
function buAt(s){ return GB.at(s); }
function buLies(k, standard){ try{ const v=localStorage.getItem(PREFIX+'buero_'+k); return v==null ? standard : JSON.parse(v); }catch(e){ return standard; } }
function buSchreib(k, v){ try{ localStorage.setItem(PREFIX+'buero_'+k, JSON.stringify(v)); }catch(e){} }

/* ── Abteilungen, Agenten, Kanäle (Mockup v15; Chat-Kanäle aus FocusSystem gehen vor) ───────────── */
const BU_ABT=[
  { n:'Marketing', s:'📣', aus:1, leit:'Marketing-Leitung' },
  { n:'Sales', s:'🤝', leit:'Sales-Leitung' }, { n:'Finanzen', s:'💶', leit:'Finanz-Leitung' }, { n:'DEV', s:'💻', leit:'DEV-Leitung' },
  { n:'Geschäftsführung', s:'👔', leit:'Geschäftsführung (du)' }, { n:'Automatisierungen', s:'🤖', leit:'Leitung Automatisierungen' },
  { n:'Erfassung', s:'📥', leit:'Leitung Erfassung' }, { n:'Management', s:'📋', leit:'Management-Leitung' },
  { n:'HOFtech', s:'🏭', leit:'HOFtech-Leitung' }, { n:'Trainerstab', s:'🎯', leit:'Leitung Trainerstab' }];
const BU_AGENT={
  'Marketing-Leitung':['ML','#c9792f','Marketing'], 'Marketing-Agent':['ML','#c9792f','Marketing'],
  'Projekt-Agent LinkedIn Marketing':['LI','#1d5fa8','Marketing'], 'Projekt-Agent ATN Social Media':['SM','#c2477a','Marketing'],
  'Projekt-Agent ATN Quotation Landing Page DE':['LP','#d9822b','Marketing'], 'Produkt-Manager':['PM','#2aa198','Marketing'],
  'Pipeline-Agent':['PA','#2f8a6a','Sales'], 'Projekt-Agent TMP Allianz':['TA','#4f8a5b','Sales'], 'Projekt-Agent Gemeinsamer Vertrieb AICommunity':['AC','#b0703a','Sales'],
  'Finanz-Agent':['FA','#3a7fb0','Finanzen'], 'Projekt-Agent Fokus App':['FX','#5f6fd0','Automatisierungen'], 'Prozesskarten-Agent':['PK','#3aa0a0','Automatisierungen'],
  'Organisations-Agent':['OA','#8a8a3a','Automatisierungen'], 'Erfassungs-Agent':['EA','#6a7f9a','Erfassung'], 'HOFtech-Agent':['HT','#9a6a3a','HOFtech'],
  'Projekt-Agent Mentoring':['ME','#7a6ab0','Management'], 'Tagesplaner':['TP','#5a8ad0','Geschäftsführung'], 'Scoring-Agent':['SC','#a08a3a','Geschäftsführung'],
  'Trainer':['TR','#3aa776','Trainerstab'], 'Projekt-Agent PENELOPE':['PE','#b05a8a','DEV'], 'Projekt-Agent HAWK':['HA','#5a6ab0','DEV'] };
const BU_MARKETING=/^(Marketing-Leitung|Marketing-Agent|Kanal-Wächter|Produkt-Manager|Projekt-Agent (LinkedIn Marketing|ATN Social Media|ATN Quotation Landing Page DE))/;
const BU_SYM={ LinkedIn:['Li','li'], Nextcloud:['Nc','nc'], Skoopenet:['Sk','sk'], FocusSystem:['FS','fs'], Kalender:['Kal','gc'], Produktpipeline:['PP','pp'], 'Agenten-Auftrag':['AA','doc'], Sitzung:['Si','doc'] };
const BU_ST={ neu:['Neu','p-neu'], frei:['Zur Freigabe','p-frei'], ueber:['Zu überarbeiten','p-ueber'], ok:['Freigegeben','p-ok'] };
const BU_BLOECKE=[['Aufwachen & Tagesplanung','08:45','09:45'],['Fokus 1','09:45','12:45'],['Senke','12:45','14:30'],['Fokus 2','14:30','17:00'],['Overload','',''],['Erholung','17:00','19:00']];   // Standardzeiten (Mockup v10), Stufe 1 ohne Tagesplan
const BU_ART_REIHE=[['Aufgabenkarten · du machst',v=>v.art==='Karte neu'||v.art==='Änderung'],['Termin · Agent trägt ein',v=>v.art==='Termin'],['Nachrichten · du sendest',v=>v.art==='Nachricht'],['Auf der Plattform · du machst',v=>v.art==='Aktion'],['Aufträge an andere Agenten',v=>v.art==='Auftrag']];
const BU_GRUENDE={ post:['passt nicht zur Zielgruppe','Aussage nicht belegbar','Thema schon gepostet'], m3:['kein zweiter Kunde','Markt zu eng','zu viel Neuentwicklung'],
  egal:['kein Bedarf','keine Zeit','passt nicht zur Zielgruppe'], allg:['passt nicht','schon erledigt','falsche Annahme des Agenten'] };

function buAbtVon(agent){
  const a=String(agent||'');
  const k=(BU.kanaele||[]).find(r=>r.Agent===a); if(k && Array.isArray(k.Abteilung) && k.Abteilung[0]) return k.Abteilung[0].anzeige;
  if(BU_AGENT[a]) return BU_AGENT[a][2];
  if(BU_MARKETING.test(a)) return 'Marketing';
  return 'Geschäftsführung';
}
function buAv(agent, opt){
  opt=opt||{}; const a=String(agent||''), m=BU_AGENT[a] || (/^Kanal-Wächter/.test(a) ? ['KW','#5b6b86'] : [a.replace(/[^A-ZÄÖÜ]/g,'').slice(0,2)||'AG','#5b6b86']);
  return '<span class="bu-av'+(opt.k?' bu-avk':'')+'" style="background:'+m[1]+'" title="'+buAt(a)+'">'+buEsc(m[0])+'</span>';
}
function buSym(kanal){ const s=BU_SYM[kanal]||[String(kanal||'?').slice(0,2),'doc']; return '<span class="bu-sym bu-s-'+s[1]+'">'+buEsc(s[0])+'</span>'; }
function buKurzAgent(a){ return String(a||'').replace(/^Projekt-Agent /,'PA ').replace(/^Kanal-Wächter /,'KW '); }

/* ── Start ───────────────────────────────────────────────────────────── */
function bueroStart(){
  try{ document.title='Büro'; }catch(e){}
  // Schreibwege: die Büro-App führt in Stufe 1 nie. Ihre Schreibvorgänge (Entscheidungen, Vorschläge, Chat) gehen wie die Gelesen-Meldungen
  // ohne Führungsregel sofort an den Dienst (Hotfix 31 §4.4); der Spiegel der gemeinsamen Schlüssel bleibt beim führenden Gerät.
  const senden0=FSLive.senden;
  FSLive.senden=function(werkzeug, args, opt){ return senden0(werkzeug, args, Object.assign({}, opt||{}, { sofort:true })); };
  try{ if(!localStorage.getItem(PREFIX+'fslive_adresse')) FSLive.adresseSetzen(BUERO_ZIEL_STANDARD); }catch(e){}
  try{ BU.nurTest=/[?&]test=1\b/.test(location.search); BU.nur=new URLSearchParams(location.search).get('nur') || ''; }catch(e){}   // Abnahme: nur TEST-Einträge (?test=1), nur ein Satz (?nur=…)
  // Eigener Service Worker (sw-buero.js, scope ./buero, Caches buero1-…); der Worker der Fokus App bleibt unberührt
  try{ if('serviceWorker' in navigator && location.protocol.indexOf('http')===0) navigator.serviceWorker.register('./sw-buero.js', { scope:'./buero' }).catch(()=>{}); }catch(e){}
  BU.f=Object.assign(BU.f, buLies('filter', {}), { agent:null });
  DB.laden().catch(()=>{}).then(()=>{
    try{ const ui=DB.get('ui', null); if(ui && typeof ui==='object') Object.assign(S.ui, ui); }catch(e){}
    const l=el('bueroLaden'), a=el('bueroApp'); if(l) l.hidden=true; if(a) a.hidden=false;
    buKlicksBinden();
    buAlles();
    buStandLaden();
    buLaden();
  });
}

/* ── Stand des führenden Geräts nur lesen (GET /api/app/stand?ab=0), im Speicher halten ── */
const BU_STAND_SCHLUESSEL=['karten','unteraufgaben','stapel','ordner','gruppen','vorlagen','settings','tag','historie','routinenGruppen','tagesketten','belohnung','meta'];
async function buStandLaden(){
  if(BU.laedt || !FSLive.gekoppelt()) return;
  BU.laedt=true;
  try{
    const d=await FSLive.appLesen('stand?ab=0');
    const s=(d && d.schluessel) || {};
    BU_STAND_SCHLUESSEL.forEach(k=>{ if(!Object.prototype.hasOwnProperty.call(s, k) || s[k]==null) return; S[k]=(k==='settings') ? settingsMerge(s[k]) : (k==='meta' ? Object.assign({ wohlstand:0, seeded:false }, s[k]) : s[k]); });
    BU.stand={ fuehrend:d ? d.fuehrend : null, standNr:d ? d.stand_nr : 0, karten:(S.karten||[]).length };
    BU.standFehler=''; BU.standTs=Date.now();
  }catch(e){ BU.standFehler=(e && e.message) || 'Fehler'; }
  BU.laedt=false; buKopf();
}

/* ── Daten: Warteschlange (Postfach offen), Eintrag mit Basiert auf, Vorschlägen und Chat ───────── */
const BU_LISTENFELDER=['Titel','Agent','Kanal','Art','Status','Entscheidung','Mittelteil','Dringlichkeit','Geld-Score','Wortlaut','Absender','Eingang am','Fassung'];
async function buLaden(){
  if(!FSLive.gekoppelt()){ BU.fehler='nicht gekoppelt'; buAlles(); return; }
  BU.listeLaedt=true; buListe();
  try{
    const d=await FSLive.lesen('datensaetze_auflisten', { tabelle:'Postfach', felder:BU_LISTENFELDER, filter:[{ feld:'Status', operator:'gleich', wert:'offen' }], limit:100 });
    // Karten-Vorschläge „Neu: …“ (Art Plan) und Tagespläne gibt Pascal in der Fokus App frei (ein Freigabeweg); die Büro-App zeigt Eingänge und Hinweise.
    let l=((d && d.datensaetze) || []).filter(r=>r.Art!=='Plan' && r.Art!=='Tagesplan');
    if(BU.nurTest) l=l.filter(r=>/\bTEST\b/.test(String(r.Titel||'')));
    if(BU.nur) l=l.filter(r=>String(r.Titel||'').indexOf(BU.nur)>=0);
    Object.keys(BU.fertig).forEach(id=>{ if(!l.some(x=>x.id===id)) l.push(BU.fertig[id]); });
    BU.liste=l; BU.fehler='';
  }catch(e){ BU.fehler=(e && e.message) || 'Fehler'; }
  BU.listeLaedt=false;
  if(!BU.kanaele) await buKanaeleLaden();
  if(!BU.f.abt || (BU.f.abt!=='alle' && !BU.liste.some(r=>buAbtVon(r.Agent)===BU.f.abt))) BU.f.abt=BU.liste.some(r=>buAbtVon(r.Agent)==='Marketing') ? 'Marketing' : 'alle';
  if(!BU.akt || !BU.liste.some(r=>r.id===BU.akt)){ const s=buSichtbar().find(r=>!buFertig(r)); BU.akt=s ? s.id : null; }
  buAlles();
  if(BU.akt) buDetail(BU.akt);
}
async function buKanaeleLaden(){
  try{ const d=await FSLive.lesen('datensaetze_auflisten', { tabelle:'Chat-Kanäle', felder:['Kanal','Agent','Abteilung','Tabelle','Bereich','Aktiv'], limit:100 }); BU.kanaele=(d && d.datensaetze) || []; }catch(e){ BU.kanaele=[]; }
  try{ const d=await FSLive.lesen('schema_lesen', {}); BU.chatTabellen=((d && d.tabellen) || []).map(t=>t.tabelle).filter(n=>/^Chat · /.test(n)); }catch(e){ BU.chatTabellen=[]; }
}
function buJson(t, std){ try{ const o=JSON.parse(String(t||'')); return o && typeof o==='object' ? o : std; }catch(e){ return std; } }
async function buDetail(id, neu){
  if(BU.d[id] && !neu){ buAlles(); return; }
  try{
    const p=await FSLive.lesen('datensatz_lesen', { tabelle:'Postfach', id });
    const ids=(x)=>(Array.isArray(x) ? x : []).map(v=>v.id);
    const [bez, vs]=await Promise.all([
      Promise.all(ids(p['Basiert auf']).map(i=>FSLive.lesen('datensatz_lesen', { tabelle:'Postfach · Basiert auf', id:i }).catch(()=>null))),
      Promise.all(ids(p['Vorschläge']).map(i=>FSLive.lesen('datensatz_lesen', { tabelle:'Postfach · Vorschläge', id:i }).catch(()=>null)))]);
    BU.d[id]=buEintrag(p, bez.filter(Boolean), vs.filter(Boolean));
  }catch(e){ toast('Eintrag: '+((e && e.message) || 'Fehler')); return; }
  if(BU.akt===id){ buAlles(); buChatLaden(id); }
}
/* Eintrag fürs Zeichnen: Arbeitsfelder (Mittelteil) oder Felder der Postfach-Karte (allgemeine Ansicht) */
function buEintrag(p, bez, vs){
  const af=buJson(p.Arbeitsfelder, null);
  const e={ id:p.id, p, mt:p.Mittelteil || null, fassung:Number(p.Fassung)||1, quelle:'agent', af, ausgang:'ja', grund:'', anf:'', anfAuf:false,
    bez:bez.sort((a,b)=>(a.Position||0)-(b.Position||0)).map(b=>({ bezug:b.Bezug, kanal:b.Kanal, wortlaut:b.Wortlaut, datum:b.Datum ? String(b.Datum).slice(0,10).split('-').reverse().join('.') : '' })),
    vs:vs.sort((a,b)=>(a.Position||0)-(b.Position||0)).map(v=>({ id:v.id, titel:v.Titel, art:v.Art, wer:v.Wer, kanal:v.Kanal, an:v.Angehakt!==false && !v.Entfernt, weg:!!v.Entfernt,
      frei:v['Freigegeben am'] ? String(v['Freigegeben am']).slice(11,16) : '', a:buJson(v.Angaben, {}), komm:v.Kommentar ? { t:v.Kommentar, modus:v['Kommentar-Modus']==='neu vorlegen' ? 'vorlegen' : 'frei' } : null,
      offen:false, du:false, geaendert:false })) };
  if(af){
    (af.gruppen||[]).forEach(g=>(g.f||[]).forEach(f=>{ if(f.fehlt && GB.wertLeer(f)) f.st='fehlt'; }));
    buPruefungBezug(e);
  }else{
    e.allg=true;
    const z=(l, w)=>({ id:l, label:l, typ:'anzeige', wert:w==null || w==='' ? '—' : String(w) });
    e.af={ art:p.Art || 'Eingang', unter:[p.Kanal, p.Absender].filter(Boolean).join(' · '), kette:['Eingang','Zur Freigabe','Freigegeben','Agent setzt um'], ist:1,
      gruppen:[{ t:'Prüfung', f:[{ id:'bezug', label:'Basiert auf', typ:'bezug', wert:e.bez, breit:1 }, z('Begründung', p['Begründung']), z('Sicherheit %', p['Sicherheit %']), z('Dringlichkeit', p.Dringlichkeit), z('Geld-Score', p['Geld-Score'])] },
        { t:'Entwurf', f:[{ id:'entwurf', label:'Entwurf des Agenten', typ:'lang', muss:1, breit:1, pruefe:1, wert:String(p['Output/Entwurf'] || p.Antwortentwurf || '') }] },
        { t:'Deine Angaben', f:[{ id:'anpassung', label:'Pascals Anpassung', typ:'lang', muss:0, breit:1, wert:String(p['Pascals Anpassung'] || ''), platzhalter:'Was soll der Agent anders machen? (optional)' }] }],
      erstellt:[], chat:[] };
    e.af.gruppen[1].f[0].st=e.af.gruppen[1].f[0].wert.trim() ? '' : 'fehlt';
  }
  return e;
}
/* „Basiert auf“ oben in der Prüfung (Gesamtdokument 03) */
function buPruefungBezug(e){
  const g=e.af.gruppen=e.af.gruppen||[];
  if(g.some(x=>(x.f||[]).some(f=>f.typ==='bezug'))) return;
  const f={ id:'bezug', label:'Basiert auf', typ:'bezug', wert:e.bez, breit:1 };
  const pr=g.find(x=>/Prüfung|Einordnung|Entscheidungsgrundlage/.test(x.t));
  if(pr) pr.f.unshift(f); else g.unshift({ t:'Prüfung', f:[f] });
}
function buCur(){ return BU.akt ? BU.d[BU.akt] || null : null; }
function buAlleFelder(e){ return ((e && e.af && e.af.gruppen) || []).flatMap(g=>g.f||[]); }
function buFeld(e, id){ return buAlleFelder(e).find(f=>f.id===id); }

/* ── Status, Sortierung, Filter der Warteschlange ──────────────────── */
function buStatus(r){
  if(BU.fertig[r.id] || r.Status==='erledigt') return 'ok';
  const e=BU.d[r.id];
  if(e && e.wartet) return 'ueber';
  if(r.Entscheidung==='angepasst') return 'ueber';
  if(e && (e.quelle==='du' || e.vs.some(v=>v.frei))) return 'frei';
  return (Number(r.Fassung)||1)>1 || r.Entscheidung ? 'frei' : 'neu';
}
function buFertig(r){ return buStatus(r)==='ok'; }
const buDringend=r=>(Number(r.Dringlichkeit)||0)>=70;
function buSortiert(){ return BU.liste.slice().sort((a,b)=>((buDringend(b)&&!buFertig(b)?1:0)-(buDringend(a)&&!buFertig(a)?1:0)) || ((buFertig(a)?1:0)-(buFertig(b)?1:0)) || ((Number(b['Geld-Score'])||0)-(Number(a['Geld-Score'])||0))); }
const buInAbt=r=>BU.f.abt==='alle' || buAbtVon(r.Agent)===BU.f.abt;
const buInAgent=r=>!BU.f.agent || r.Agent===BU.f.agent;
const buInKanal=r=>BU.f.kanal==='alle' || r.Kanal===BU.f.kanal;
const buInStatus=r=>BU.f.status==='alle' || buStatus(r)===BU.f.status;
function buSichtbar(){ return buSortiert().filter(r=>buInAbt(r) && buInAgent(r) && buInKanal(r) && buInStatus(r)); }
function buFilter(k, v){ BU.f[k]=v; if(k==='abt'){ BU.f.agent=null; BU.f.kanal='alle'; } buSchreib('filter', { abt:BU.f.abt, kanal:BU.f.kanal, status:BU.f.status });
  if(!buSichtbar().some(r=>r.id===BU.akt)){ const s=buSichtbar().find(r=>!buFertig(r)) || buSichtbar()[0]; BU.akt=s ? s.id : null; if(BU.akt) buDetail(BU.akt); }
  buAlles(); }

/* ── Gerüst und Zeichnen ─────────────────────────────────────────────── */
function buGeruest(){
  const a=el('bueroApp'); if(!a) return;
  a.innerHTML='<div class="bu-app bu-a-'+BU.ansicht+'" id="buApp">'+
    '<div class="bu-kopf" id="buKopf"></div>'+
    '<div class="bu-abtleiste"><span class="bu-abtl">Abteilungen</span><div class="bu-abts" id="buAbts"></div></div>'+
    '<div class="bu-felder" id="buFelder">'+
      '<div class="bu-feld bu-links"><div class="bu-lkopf"><div class="bu-h3">Wartet auf dich · nach Kanal filtern</div><div id="buAgf"></div><div class="bu-tabs" id="buTabs"></div><div class="bu-tabs" id="buStTabs"></div></div><div class="bu-liste" id="buListe"></div></div>'+
      '<div class="gb-trenner" data-gb-trenner="l"></div>'+
      '<div class="bu-feld bu-mitte" id="buMitte"></div>'+
      '<div class="gb-trenner" data-gb-trenner="r"></div>'+
      '<div class="bu-feld bu-rechts"><div class="bu-erstellt"><div class="bu-h3">Wer macht was · bei Freigabe <span class="bu-zahl" id="buEzahl">0</span></div><div id="buErstellt"></div></div>'+
        '<div class="bu-chat"><div class="bu-h3" style="margin-bottom:6px">Chat mit dem Agenten</div><div class="bu-verlauf" id="buChat"></div>'+
        '<div class="bu-chatan"><select class="bu-an" id="buChatAn"></select></div>'+GB.eingabeHtml('buchat')+'</div></div>'+
    '</div>'+
    '<div class="bu-leiste" id="buLeiste"></div>'+
    '<div class="bu-mnav" id="buMnav"></div></div>';
  GB.spalten(el('buFelder'), { schluessel:'buero', std:{ l:300, r:370 } });
  GB.binden(a, buGbHandler());
  BU.gebaut=true;
}
function buAlles(){
  if(!BU.gebaut) buGeruest();
  const app=el('buApp'); if(app) app.className='bu-app bu-a-'+BU.ansicht;
  buKopf(); buAbts(); buListe(); buMitte(); buRechts(); buKette(); buMnav();
}
function buZustandText(){ const z=FSLive.zustand(); return { grau:'nicht gekoppelt', rot:'Dienst nicht erreichbar', gelb:'sendet …', gruen:'verbunden' }[z] || z; }

/* Kopfleiste „Abteilung › Agent › Kanal“, rechts das Team (Leitung goldener Ring) */
function buKopf(){
  const k=el('buKopf'); if(!k) return;
  const r=BU.liste.find(x=>x.id===BU.akt), abt=r ? buAbtVon(r.Agent) : (BU.f.abt && BU.f.abt!=='alle' ? BU.f.abt : 'Büro'), A=BU_ABT.find(x=>x.n===abt) || { s:'🏢' };
  const seg=(sym, b, s)=>'<div class="bu-seg">'+sym+'<div><b>'+buEsc(b)+'</b><small>'+buEsc(s||'')+'</small></div></div>', pf='<span class="bu-pf">›</span>';
  const pfad=r ? seg('<span class="bu-abtsym">'+A.s+'</span>', abt, 'Abteilung')+pf+seg(buAv(r.Agent), r.Agent, r.Agent===(A.leit||'') ? 'Leitung' : 'Agent')+pf+seg(buSym(r.Kanal), r.Kanal || '—', 'Kanal')
                : seg('<span class="bu-abtsym">'+A.s+'</span>', abt, BU.listeLaedt ? 'lädt …' : 'nichts ausgewählt');
  const team=BU.liste.filter(x=>buAbtVon(x.Agent)===abt).map(x=>x.Agent).filter((x,i,l)=>l.indexOf(x)===i);
  if(A.leit && BU_AGENT[A.leit] && team.indexOf(A.leit)<0) team.unshift(A.leit);
  team.sort((a,b)=>(b===A.leit)-(a===A.leit));
  const offen=a=>BU.liste.filter(x=>x.Agent===a && !buFertig(x)).length;
  const z=FSLive.zustand();
  k.innerHTML='<div class="bu-pfadoben">'+pfad+'</div><div class="bu-sp"></div>'+
    '<div class="bu-team">'+team.map(a=>'<button type="button" class="bu-tm'+(a===A.leit?' bu-leit':'')+(r && a===r.Agent?' bu-akt':'')+'" data-bu-agent="'+buAt(a)+'" title="'+buAt(a)+(a===A.leit?' · Leitung':'')+'">'+buAv(a)+(offen(a)?'<i>'+offen(a)+'</i>':'')+'</button>').join('')+'</div>'+
    '<button type="button" class="bu-verb" data-bueinst="1" title="'+buAt(buZustandText()+' · '+FSLive.adresse())+'"><span class="bu-punkt '+z+'"></span><span class="bu-verbt">Büro '+buEsc(BUERO_VERSION)+'</span> ⚙︎</button>';
}
/* Abteilungs-Leiste als Einstieg mit Zahlen je Abteilung, Marketing „ausgebaut“ (Mockup v15) */
function buAbts(){
  const b=el('buAbts'); if(!b) return;
  const z=n=>BU.liste.filter(r=>buAbtVon(r.Agent)===n && !buFertig(r)).length, dr=n=>BU.liste.some(r=>buAbtVon(r.Agent)===n && buDringend(r) && !buFertig(r));
  b.innerHTML='<button type="button" class="bu-abtk'+(BU.f.abt==='alle'?' bu-on':'')+'" data-bu-abt="alle">Alle <i>'+BU.liste.filter(r=>!buFertig(r)).length+'</i></button>'+
    BU_ABT.map(a=>'<button type="button" class="bu-abtk'+(BU.f.abt===a.n?' bu-on':'')+(a.aus?' bu-aus':'')+(dr(a.n)?' bu-dr':'')+'" data-bu-abt="'+buAt(a.n)+'">'+a.s+' '+buEsc(a.n)+' <i>'+z(a.n)+'</i></button>').join('');
}
/* Warteschlange: Kanal-Filter mit Zählern, darunter Status; Filter auf einen Agenten „nur … · alle zeigen“ */
function buListe(){
  const t=el('buTabs'), st=el('buStTabs'), l=el('buListe'), agf=el('buAgf'); if(!l) return;
  const basis=buSortiert().filter(r=>buInAbt(r) && buInAgent(r));
  const kanaele=basis.map(r=>r.Kanal).filter((x,i,a)=>x && a.indexOf(x)===i);
  t.innerHTML=['alle'].concat(kanaele).map(k=>'<button type="button" class="bu-tab'+(BU.f.kanal===k?' bu-on':'')+'" data-bu-kanal="'+buAt(k)+'">'+(k==='alle'?'Alle':buEsc(k))+'<i>'+basis.filter(r=>(k==='alle'||r.Kanal===k) && buInStatus(r)).length+'</i></button>').join('');
  st.innerHTML=['alle','neu','frei','ueber','ok'].map(s=>'<button type="button" class="bu-tab bu-tabst'+(BU.f.status===s?' bu-on':'')+'" data-bu-status="'+s+'">'+(s==='alle'?'Alle Stände':BU_ST[s][0])+'<i>'+basis.filter(r=>buInKanal(r) && (s==='alle'||buStatus(r)===s)).length+'</i></button>').join('');
  agf.innerHTML=BU.f.agent ? '<div class="bu-agf">'+buAv(BU.f.agent, { k:1 })+'<span>nur '+buEsc(buKurzAgent(BU.f.agent))+'</span><button type="button" class="bu-kn bu-klein" data-bu-agent="">alle zeigen</button></div>' : '';
  const s=buSichtbar();
  l.innerHTML=(BU.fehler ? '<div class="bu-leer">Dienst: '+buEsc(BU.fehler)+' · <button type="button" class="bu-kn bu-klein" data-bueinst="1">Verbindung</button></div>' : '')+
    (BU.listeLaedt && !BU.liste.length ? '<div class="bu-leer">lädt …</div>' : '')+
    (!BU.listeLaedt && !BU.fehler && !s.length ? '<div class="bu-leer">Nichts wartet in diesem Filter.</div>' : '')+
    s.map(r=>{ const stt=buStatus(r);
      return '<button type="button" class="bu-eintrag'+(r.id===BU.akt?' bu-on':'')+(stt==='ok'?' bu-erledigt':'')+'" data-bu-eintrag="'+r.id+'">'+
        '<div class="bu-z1">'+buSym(r.Kanal)+buAv(r.Agent, { k:1 })+'<span>'+buEsc(buKurzAgent(r.Agent))+'</span><span class="bu-sp"></span><span>'+buEsc(buZeit(r['Eingang am']))+'</span></div>'+
        '<div class="bu-t">'+buEsc(r.Titel)+'</div>'+(r.Wortlaut ? '<div class="bu-kurz bu-zu">'+buEsc(r.Wortlaut)+'</div>' : '')+
        '<div class="bu-z3"><span class="bu-pill bu-'+BU_ST[stt][1]+'">'+BU_ST[stt][0]+'</span>'+(buDringend(r) && stt!=='ok' ? '<span class="bu-pill bu-p-dr">dringend</span>' : '')+
        (r.Mittelteil ? '' : '<span class="bu-pill bu-p-allg">allgemein</span>')+'<span class="bu-geld">Geld-Score '+buEsc(r['Geld-Score']==null ? '—' : r['Geld-Score'])+'</span></div></button>'; }).join('');
}
function buZeit(iso){ if(!iso) return ''; const d=new Date(iso); if(isNaN(d)) return ''; const h=new Date(); const gleich=d.toDateString()===h.toDateString();
  return gleich ? String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0') : String(d.getDate()).padStart(2,'0')+'.'+String(d.getMonth()+1).padStart(2,'0')+'.'; }

/* ── Mitte ───────────────────────────────────────────────────────────── */
function buMt(e){ return e && e.mt && typeof BU_MT!=='undefined' ? BU_MT[e.mt] || null : null; }
function buNur(e){ return !!BU.fertig[e.id] || !!e.wartet; }
function buMitte(){
  const m=el('buMitte'); if(!m) return;
  const e=buCur();
  if(m.dataset.akt!==String(BU.akt)){ m.scrollTop=0; m.dataset.akt=String(BU.akt); m.classList.remove('bu-vsan'); }
  if(!BU.akt){ m.innerHTML='<div class="bu-leer bu-leergross">Links einen Eintrag wählen.</div>'; return; }
  if(!e){ m.innerHTML='<div class="bu-leer bu-leergross">Eintrag lädt …</div>'; return; }
  const af=e.af, r=e.p, nur=buNur(e), mt=buMt(e);
  const schritte=(af.schritte||[]).map((s,i)=>'<span class="bu-schritt'+(i<(af.sf||0)?' bu-f':'')+(i===(af.sf||0)?' bu-ist':'')+'"><span class="bu-bx">'+(i<(af.sf||0)?'✓':'')+'</span>'+buEsc(s)+'</span>').join('');
  let h='<div class="bu-mkopf"><div id="buWo">'+buEsc(af.art||r.Art||'Eingang')+' · '+buEsc(buKurzAgent(r.Agent))+(r['Eingang am'] ? ' · Eingang '+buEsc(buZeit(r['Eingang am'])) : '')+(r.Absender ? ' · von '+buEsc(r.Absender) : '')+'</div>'+
    '<h1>'+buEsc(r.Titel)+'</h1><div class="bu-unter">'+buEsc(af.unter||'')+'</div>'+(schritte ? '<div class="bu-schritte">'+schritte+'</div>' : '')+
    '<div class="bu-legende"><span><i></i>Vorschlag Agent</span><span><i style="border-color:#e6b450"></i>von dir geändert</span><span><i style="border-color:#6aa6e8"></i>neu vom Agenten</span><span><i style="border-color:#b07de0"></i>Kommentar offen</span><span><i style="border:2px dashed #e06c6c"></i>Muss fehlt</span></div></div>';
  h+='<div class="bu-minhalt" id="buInhalt">';
  if(e.allg) h+='<div class="bu-allg">🧩 <span><b>Allgemeine Ansicht.</b> '+buEsc(buAbtVon(r.Agent))+' hat noch keinen eigenen Mittelteil. Gebaut aus den Feldern der Postfach-Karte; Hülle, Liste, Chat und Freigabe sind dieselben wie in Marketing.</span></div>';
  h+=mt && mt.eingang ? mt.eingang(e) : buEingangHtml(e);
  (af.gruppen||[]).forEach(g=>{ h+='<div class="bu-gruppe"><h4>'+buEsc(g.t)+'</h4><div class="gb-raster">'+(g.f||[]).map(f=>buFeldHtml(e, f, nur)).join('')+'</div></div>'; });
  if(e.vs.length) h+=buVorschlaegeHtml(e);
  h+=buFreizeileHtml(e)+'</div>';
  if(mt && mt.vorschau) h+='<div class="bu-vs" id="buVs"></div>';
  m.innerHTML=h;
  GB.alleGroessen(m);
  if(m.classList.contains('bu-vsan') && mt && mt.vorschau) mt.vorschau(e);
}
function buEingangHtml(e){
  const r=e.p;
  if(!r.Wortlaut && !r['Begründung']) return '';
  return '<div class="bu-block"><h4>'+buSym(r.Kanal)+' Eingang'+(r.Absender ? ' · '+buEsc(r.Absender) : '')+'<span class="bu-sp"></span><span class="bu-fassung'+(e.quelle==='du'?' bu-du':'')+'">Fassung '+e.fassung+'</span></h4>'+
    (r.Wortlaut ? '<div class="bu-zitat">'+buEsc(r.Wortlaut)+'</div>' : '')+(r['Begründung'] && !e.allg ? '<div class="bu-begr"><b>Einschätzung des Agenten:</b> '+buEsc(r['Begründung'])+'</div>' : '')+'</div>';
}
function buFeldHtml(e, f, nur){
  const g=Object.assign({}, f);
  if(f.pruefe && !nur){ const p=GB.pruefText(f.wert); g.beleg=p.h+(f.beleg ? ' · '+f.beleg : ''); g.belegRot=!p.ok; g.belegOk=p.ok; }
  return GB.feldHtml(g, { fassung:e.fassung, nurLesen:nur, symbol:k=>buSym(k) });
}

/* ── Vorschläge (Gesamtdokument 03): Reihenfolge Aufgabenkarten · Termin · Nachrichten · Aktionen · Aufträge ── */
function buVorschlaegeHtml(e){
  let h='<div class="bu-block bu-vsblock"><h4>Vorschläge des Agenten · '+e.vs.filter(v=>v.an && !v.weg).length+' von '+e.vs.filter(v=>!v.weg).length+' angehakt<span class="bu-sp"></span><span class="bu-hinw">anhaken · ✎ anpassen · 🗑 entfernen · Kommentar</span></h4>';
  BU_ART_REIHE.forEach(([t, fn])=>{ const l=e.vs.filter(fn); if(!l.length) return; h+='<div class="bu-vsub">'+buEsc(t)+'</div>'+l.map(v=>buVorschlagHtml(e, v)).join(''); });
  return h+'</div>';
}
function buBlockZeit(name){ const b=BU_BLOECKE.find(x=>x[0]===name); return b && b[1] ? b[1]+'–'+b[2] : (name==='Overload' ? 'Puffer' : ''); }
function buKarteZeile(e, v){
  const a=v.a||{}, zusatz=[a.block ? a.block+(a.von ? ' · '+a.von : (buBlockZeit(a.block) ? ' · '+buBlockZeit(a.block) : '')) : '', a.datum || '', a.prio!=null ? 'Prio '+a.prio : ''].filter(Boolean).join(' · ');
  const k={ id:'vs-'+v.id, titel:(v.art==='Änderung' ? '✎ ' : '')+v.titel, std42:true, domain:'dfm', sollMin:Number(a.minuten)||0, soll:Number(a.minuten)||0, projekt:a.projekt || a.abteilung || '', prio:a.prio, belastung:v.art==='Karte neu' ? 0 : null };
  let z='';
  try{ z=kartenZeileHtml(k, { live:true, subs:[], zusatz:buEsc(zusatz) }); }catch(x){ z=''; }   // Kartenzeile der Fokus App (eine Ansicht je Funktion)
  if(!z) z='<div class="gb-ak"><span class="gb-ak-play">▶</span><div class="gb-ak-m"><div class="gb-ak-t">'+buEsc(v.titel)+'</div><div class="gb-ak-s">'+buEsc(zusatz)+'</div></div></div>';
  const chips=['<span>'+(v.art==='Änderung' ? 'Änderung an bestehender Karte' : 'Neue Karte · Postfach „Neu: …“')+'</span>', a.projekt ? '<span>'+buEsc(a.projekt)+'</span>' : (a.abteilung ? '<span>'+buEsc(a.abteilung)+'</span>' : ''),
    a.minuten ? '<span>'+buEsc(a.minuten)+' Min</span>' : '', a.block ? '<span>'+buEsc(a.block)+(buBlockZeit(a.block) ? ' · '+buEsc(buBlockZeit(a.block)) : '')+'</span>' : '',
    a.datum ? '<span class="bu-ak-d">'+buEsc(a.datum)+'</span>' : '', a.vorher ? '<span class="bu-vorher">'+buEsc(a.vorher)+'</span>' : '', a.hinweis ? '<span class="gb-konf">'+buEsc(a.hinweis)+'</span>' : ''].join('');
  return '<div class="bu-kzeile'+(v.art==='Änderung'?' bu-aend':'')+'">'+z+'<div class="gb-chips">'+chips+'</div></div>';
}
function buEv(e){ return e.af && e.af.eingang && e.af.eingang.bloecke ? e.af.eingang : null; }
function buVorschlagHtml(e, v){
  const nur=buNur(e);
  if(v.weg) return '<div class="bu-vk bu-weg"><span style="flex:1"><s>'+buEsc(v.titel)+'</s> · entfernt</span>'+(v.frei || nur ? '' : '<button type="button" class="bu-kn bu-klein" data-bu-vweg="'+v.id+'" data-w="0">rückgängig</button>')+'</div>';
  const a=v.a||{}; let k='';
  if(v.art==='Karte neu' || v.art==='Änderung') k=buKarteZeile(e, v);
  if(v.art==='Termin'){ const ev=buEv(e); k=GB.terminHtml({ titel:v.titel, datumText:a.datum, von:a.von, bis:a.bis, kalender:a.kalender }, ev ? { bloecke:ev.bloecke } : {}); }
  if(v.art==='Nachricht'){ const p=GB.pruefText(a.text);
    k='<div class="bu-ak bu-msg">'+buSym(v.kanal)+'<div class="bu-ak-m"><div class="bu-ak-tag">'+buEsc(v.kanal)+' · an '+buEsc(a.an||'')+' · du sendest</div><div class="bu-ak-t">'+buEsc(v.titel)+'</div>'+
      '<textarea class="gb-auto" rows="2"'+(v.frei||nur?' disabled':'')+' data-bu-vtext="'+v.id+'">'+buEsc(a.text||'')+'</textarea><div class="gb-beleg '+(p.ok?'gb-gruen':'gb-rot')+'" id="buChk_'+v.id+'">'+p.h+'</div></div></div>'; }
  if(v.art==='Aktion') k='<div class="bu-ak bu-skm">'+buSym(v.kanal)+'<div class="bu-ak-m"><div class="bu-ak-tag">Auf der Plattform · '+buEsc(v.kanal)+' · du machst</div><div class="bu-ak-t">'+buEsc(v.titel)+'</div><div class="bu-ak-s">'+buEsc(a.text||'')+'</div></div></div>';
  if(v.art==='Auftrag') k='<div class="bu-ak bu-auf">'+buAv(a.ziel||'')+'<div class="bu-ak-m"><div class="bu-ak-tag">Agenten-Auftrag · an '+buEsc(a.ziel||'')+' · Agent macht</div><div class="bu-ak-t">'+buEsc(v.titel)+'</div><div class="bu-ak-s">'+buEsc(a.text||'')+'</div></div></div>';
  let edit='';
  if(v.offen && !v.frei && !nur && v.art!=='Nachricht'){
    const opts=Array.isArray(a.opts) ? a.opts : [];
    if(v.art==='Termin') edit='<div class="bu-vedit"><div class="bu-lbl">Zeit</div><div class="gb-opts">'+opts.map(o=>'<button type="button" class="bu-bchip'+((a.von+'–'+a.bis)===o?' bu-on':'')+'" data-bu-vset="'+v.id+'" data-k="zeit" data-w="'+buAt(o)+'">'+buEsc(o)+'</button>').join('')+'</div></div>';
    else if(v.art==='Aktion' || v.art==='Auftrag') edit='<div class="bu-vedit"><div class="bu-lbl">Text</div><textarea class="gb-auto" rows="2" data-bu-vatext="'+v.id+'">'+buEsc(a.text||'')+'</textarea></div>';
    else edit='<div class="bu-vedit"><div class="bu-lbl">Titel</div><input value="'+buAt(v.titel)+'" data-bu-vtitel="'+v.id+'">'+
      '<div class="bu-lbl">Block</div><div class="gb-opts">'+BU_BLOECKE.map(([b, x, y])=>'<button type="button" class="bu-bchip'+(a.block===b?' bu-on':'')+'" data-bu-vset="'+v.id+'" data-k="block" data-w="'+buAt(b)+'">'+buEsc(b)+' · '+(x ? x+'–'+y : 'Puffer')+'</button>').join('')+'</div>'+
      '<div class="bu-lbl">Dauer · Prio</div><div class="gb-opts">'+[5,15,30,45,60,90,120].map(m=>'<button type="button" class="bu-bchip'+(Number(a.minuten)===m?' bu-on':'')+'" data-bu-vset="'+v.id+'" data-k="minuten" data-w="'+m+'">'+m+' Min</button>').join('')+
        [1,2,3,4,5].map(p=>'<button type="button" class="bu-bchip'+(Number(a.prio)===p?' bu-on':'')+'" data-bu-vset="'+v.id+'" data-k="prio" data-w="'+p+'">Prio '+p+'</button>').join('')+'</div>'+
      (opts.length ? '<div class="bu-lbl">Datum</div><div class="gb-opts">'+opts.map(d=>'<button type="button" class="bu-bchip'+(a.datum===d?' bu-on':'')+'" data-bu-vset="'+v.id+'" data-k="datum" data-w="'+buAt(d)+'">'+buEsc(d)+'</button>').join('')+'</div>' : '')+'</div>';
  }
  const komm=GB.kommentarHtml(v.komm, v.id, { nurLesen:!!v.frei || nur });
  const ctl=v.frei ? '<span class="bu-freiok">✓ freigegeben '+buEsc(v.frei)+'</span>' : (nur ? '' :
    (v.art==='Nachricht' ? '' : '<button type="button" class="gb-ki" title="anpassen" data-bu-voffen="'+v.id+'">✎</button>')+'<button type="button" class="gb-ki" title="entfernen" data-bu-vweg="'+v.id+'" data-w="1">🗑</button><button type="button" class="bu-kn bu-klein" data-bu-vnur="'+v.id+'">nur das freigeben</button>');
  return '<div class="bu-vk2'+(v.an?'':' bu-aus')+(v.du?' bu-du':'')+(v.komm?' bu-komm':'')+(v.frei?' bu-frei':'')+'" id="buVk_'+v.id+'"><input type="checkbox" class="bu-vchk"'+(v.an?' checked':'')+(v.frei||nur?' disabled':'')+' data-bu-van="'+v.id+'" aria-label="anhaken">'+
    '<div class="bu-vmitte"><div class="bu-vkopf">'+buEsc(v.wer||'')+' · '+buEsc(v.art)+'</div>'+k+edit+komm+'</div><div class="bu-vka2">'+ctl+'</div></div>';
}
function buVv(e, id){ return e ? e.vs.find(v=>v.id===id) : null; }
function buDu(e){ if(e.quelle!=='du'){ e.quelle='du'; e.fassung++; } }
function buVGeaendert(e, v){ v.du=true; v.geaendert=true; buDu(e); }
const buOffenV=e=>e.vs.filter(v=>v.an && !v.weg && !v.frei);

/* ── Hauptknopf mit Fassung und Stand; Ausgänge je Mittelteil ─────────── */
function buZaehle(e){
  const k=buAlleFelder(e).filter(f=>f.komm), vk=e.vs.filter(v=>v.komm && !v.frei && !v.weg);
  return { frei:k.filter(f=>f.komm.modus==='frei').length+vk.filter(v=>v.komm.modus==='frei').length,
    vor:k.filter(f=>f.komm.modus==='vorlegen').length+vk.filter(v=>v.komm.modus==='vorlegen').length,
    fehlt:buAlleFelder(e).filter(f=>f.muss && f.typ!=='anzeige' && f.typ!=='bezug' && (f.st==='fehlt' || GB.wertLeer(f))) };
}
function buSperreZahl(e){ const f=buAlleFelder(e).find(f=>f.pruefe && !GB.pruefText(f.wert).ok); if(f) return f;
  const v=e.vs.find(v=>v.art==='Nachricht' && v.an && !v.weg && !v.frei && !GB.pruefText((v.a||{}).text).ok); return v ? { id:null, v, label:v.titel } : null; }
function buMtName(e){ const mt=buMt(e); return (mt && mt.haupt) || 'Freigeben'; }
function buHauptLabel(e){
  const z=buZaehle(e), stand='Fassung '+e.fassung+' · '+(e.quelle==='du' ? 'Stand von dir' : 'Stand vom Agenten');
  if(BU.fertig[e.id]) return { t:'✓ Erledigt', s:BU.fertig[e.id].Entscheidung || 'freigegeben', aus:true };
  if(e.wartet) return { t:'⏳ Warte auf Fassung '+(e.fassung+1), s:'Agent arbeitet an deinen Kommentaren', aus:true };
  if(e.sendet) return { t:'… wird gespeichert', s:stand, aus:true };
  if(z.vor) return { t:'Änderung anfordern', s:z.vor+' Kommentar'+(z.vor>1?'e':'')+' · neu vorlegen · '+stand, anf:true };
  if(z.fehlt.length) return { t:buMtName(e)+' gesperrt', s:'Muss fehlt: '+z.fehlt[0].label, sperre:z.fehlt[0].id };
  const zahl=buSperreZahl(e); if(zahl) return { t:buMtName(e)+' gesperrt', s:'Mögliche interne Zahl: '+zahl.label, sperre:zahl.id || '', sperreV:zahl.v ? zahl.v.id : '' };
  const mt=buMt(e); if(mt && mt.sperre){ const s=mt.sperre(e); if(s) return s; }
  if(e.vs.length){ const n=buOffenV(e).length, m=e.vs.filter(v=>!v.weg && !v.frei).length, f=e.vs.filter(v=>v.frei).length;
    return { t:'Ausgewählte freigeben · '+n+' von '+m, s:stand+(f ? ' · '+f+' schon freigegeben' : '')+(z.frei ? ' · '+z.frei+' Kommentar'+(z.frei>1?'e':'')+' bei Freigabe' : '') }; }
  return { t:buMtName(e), s:stand+(z.frei ? ' · '+z.frei+' Kommentar'+(z.frei>1?'e':'')+' bei Freigabe' : '') };
}
function buHauptHtml(e){ const l=buHauptLabel(e); return '<button type="button" class="bu-kn bu-haupt'+(l.aus?' bu-wartet':'')+(l.sperre!=null?' bu-gesperrt':'')+(l.anf?' bu-anfk':'')+'" id="buHaupt" data-bu-haupt="1"><span>'+buEsc(l.t)+'</span><small>'+buEsc(l.s)+'</small></button>'; }
function buHaupt(){ const e=buCur(), b=el('buHaupt'); if(e && b) b.outerHTML=buHauptHtml(e); buRechts(); buKette(); }
function buAusgaenge(e){ const mt=buMt(e); return (mt && mt.ausgaenge) || (e.allg ? 'allg' : 'egal'); }
function buNeinName(aus){ return aus==='post' || aus==='allg' ? 'Ablehnen' : aus==='m3' ? 'Nicht aufnehmen' : 'Egal'; }
function buFreizeileHtml(e){
  const fertig=!!BU.fertig[e.id], aus=buAusgaenge(e), nein=buNeinName(aus), anpassen=aus==='m3' ? 'Überarbeiten' : 'Anpassen';
  let h='<div class="bu-freizeile" id="buFreizeile">'+buHauptHtml(e);
  if(!fertig && !e.wartet){
    h+='<button type="button" class="bu-kn bu-zweit" data-bu-anpassen="1">'+anpassen+'</button>'+
      '<div class="bu-egal'+(e.menue?' bu-auf':'')+'"><button type="button" class="bu-kn bu-nein" data-bu-menue="1">'+nein+' ▾</button><div class="bu-menue">'+
      ((e.af && e.af.gruende) || BU_GRUENDE[aus] || BU_GRUENDE.egal).map(g=>'<button type="button" data-bu-grund="'+buAt(g)+'">'+buEsc(g)+'</button>').join('')+
      '<label>Eigener Grund <input data-bu-grundtext="1" placeholder="… (Enter)"></label></div></div>';
    if(aus==='allg') h+='<button type="button" class="bu-kn" data-bu-besprechen="1">Besprechen</button>';
  }
  h+='</div>';
  if(e.grund && !fertig) h+='<div class="bu-neinbox"><b>'+buEsc(nein)+'</b> · Grund: '+buEsc(e.grund)+'<div class="bu-hinw">Bei „'+buEsc(nein)+'“ fallen alle Vorschläge weg; der Agent setzt nichts um.</div><div class="bu-r"><button type="button" class="bu-kn" data-bu-grund="">abbrechen</button><button type="button" class="bu-kn bu-nein" data-bu-neinok="1">'+buEsc(nein)+' bestätigen</button></div></div>';
  if(e.anfAuf && !fertig) h+='<div class="bu-anf bu-auf"><textarea class="gb-auto" rows="3" data-bu-anftext="1" placeholder="Was soll der Agent ändern? Er legt eine neue Fassung vor. (wächst mit)">'+buEsc(e.anf)+'</textarea><div class="bu-r"><button type="button" class="bu-kn" data-bu-anpassen="0">abbrechen</button><button type="button" class="bu-kn bu-zweit" data-bu-anfordern="1">Änderung anfordern</button></div></div>';
  return h;
}

/* ── Rechts: Wer macht was (Agent macht nach Freigabe · Du machst) und Chat ── */
function buWerListe(e){
  if(e.vs.length) return e.vs.filter(v=>!v.weg && v.an).map(v=>({ wer:v.wer==='Agent macht' ? 'a' : 'd', s:v.kanal,
    t:(v.art==='Karte neu' ? 'Postfach-Karte „Neu: '+v.titel+'“' : v.art==='Änderung' ? 'Postfach-Karte „Änderung: '+v.titel+'“' : v.titel), m:v.frei ? '✓ '+v.frei : v.art, vid:v.id }));
  const er=(e.ausgang==='nein' && e.af.erstelltNein) ? e.af.erstelltNein : (e.af.erstellt||[]);
  const kn={ fs:'FocusSystem', nc:'Nextcloud', li:'LinkedIn', sk:'Skoopenet', gc:'Kalender' };
  return er.map(x=>({ wer:x.w==='d' ? 'd' : 'a', s:kn[x.s] || x.s, t:x.t, m:x.m, feld:x.feld, neu:x.neu }));
}
function buRechts(){
  const e=buCur(), b=el('buErstellt'), z=el('buEzahl'); if(!b) return;
  if(!e){ b.innerHTML='<div class="bu-hinw">—</div>'; if(z) z.textContent='0'; buChat(); return; }
  const l=buWerListe(e); if(z) z.textContent=String(l.length);
  const zeile=x=>'<div class="bu-ez"'+(x.feld ? ' data-bu-springe="'+buAt(x.feld)+'"' : (x.vid ? ' data-bu-springev="'+x.vid+'"' : ''))+'>'+buSym(x.s)+'<span class="bu-et">'+buEsc(x.t)+'</span>'+(x.neu ? '<span class="bu-neu">neu</span>' : '')+'<span class="bu-em">'+buEsc(x.m||'')+'</span></div>';
  const ag=l.filter(x=>x.wer==='a'), du=l.filter(x=>x.wer==='d');
  b.innerHTML=(ag.length ? '<div class="bu-werk">'+buAv(e.p.Agent, { k:1 })+'Agent macht <i>nach Freigabe</i></div>'+ag.map(zeile).join('') : '')+
    (du.length ? '<div class="bu-werk"><span class="bu-du-ic">du</span>Du machst</div>'+du.map(zeile).join('') : '')+(l.length ? '' : '<div class="bu-hinw">Nichts weiter zu tun.</div>');
  buChat();
}
function buChatTabelle(agent){
  const a=String(agent||''); const k=(BU.kanaele||[]).find(r=>r.Agent===a && r.Tabelle); if(k) return k.Tabelle;
  if((BU.chatTabellen||[]).indexOf('Chat · '+a)>=0) return 'Chat · '+a;
  if(BU_MARKETING.test(a)) return 'Chat · Marketing-Leitung';   // Kanal-Wächter und Produkt-Manager haben keinen eigenen Chat; die Leitung hört mit
  return null;
}
async function buChatLaden(id){
  const e=BU.d[id]; if(!e) return;
  const tabs=[buChatTabelle(e.p.Agent), BU_MARKETING.test(String(e.p.Agent||'')) ? 'Chat · Marketing-Leitung' : null].filter((x,i,a)=>x && a.indexOf(x)===i);
  const zeilen=[];
  for(const t of tabs){
    try{ const d=await FSLive.lesen('datensaetze_auflisten', { tabelle:t, felder:['Text','Von','Gespräch','Art','Zeitstempel'], filter:[{ feld:'Gespräch', operator:'gleich', wert:'postfach-'+id }], limit:100 });
      ((d && d.datensaetze) || []).forEach(r=>zeilen.push({ a:r.Von, t:r.Text, ts:r.Zeitstempel || r.erstellt_am, ich:r.Von==='Pascal' })); }catch(x){}
  }
  zeilen.sort((a,b)=>String(a.ts).localeCompare(String(b.ts)));
  BU.chat[id]=zeilen; if(BU.akt===id) buChat();
}
function buChat(){
  const c=el('buChat'), an=el('buChatAn'); if(!c) return;
  const e=buCur();
  if(!e){ c.innerHTML=''; if(an) an.innerHTML=''; return; }
  const hin=((e.af && e.af.chat) || []).map(x=>'<div class="bu-bl"><div class="bu-wer">'+buAv(x.a, { k:1 })+buEsc(buKurzAgent(x.a))+' · Hinweis</div>'+buEsc(x.t)+(x.feld && buFeld(e, x.feld) ? '<div class="bu-bezug"><span class="bu-fref" data-bu-springe="'+buAt(x.feld)+'">@'+buEsc(buFeld(e, x.feld).label)+'</span></div>' : '')+'</div>').join('');
  const z=(BU.chat[e.id]||[]).map(x=>'<div class="bu-bl'+(x.ich?' bu-ich':'')+'"><div class="bu-wer">'+(x.ich ? 'du' : buAv(x.a, { k:1 })+buEsc(buKurzAgent(x.a)))+' · '+buEsc(buZeit(x.ts))+'</div>'+buEsc(x.t)+'</div>').join('');
  c.innerHTML=hin+z || '<div class="bu-hinw">Noch kein Gespräch zu diesem Eintrag.</div>';
  c.scrollTop=c.scrollHeight;
  if(an){ const wahl=[e.p.Agent]; if(BU_MARKETING.test(String(e.p.Agent||'')) && e.p.Agent!=='Marketing-Leitung') wahl.push('Marketing-Leitung');
    const alt=an.value; an.innerHTML=wahl.map(a=>'<option value="'+buAt(a)+'">an '+buEsc(buKurzAgent(a))+(buChatTabelle(a) ? '' : ' (kein Chat-Kanal)')+'</option>').join(''); if(wahl.indexOf(alt)>=0) an.value=alt; }
}
function buChatSenden(text){
  const e=buCur(); if(!e) return false;
  const an=(el('buChatAn') && el('buChatAn').value) || e.p.Agent, tab=buChatTabelle(an);
  if(!tab){ toast('Für „'+an+'“ gibt es keinen Chat-Kanal'); return false; }
  const ts=new Date().toISOString(), felder={ Text:text, Von:'Pascal', 'Gespräch':'postfach-'+e.id, Art:'Nachricht', Anlass:'Postfach', Status:'offen', Zeitstempel:ts };
  if(!(BU.chat[e.id]||[]).length) felder['Gesprächstitel']='📮 '+String(e.p.Titel||'').slice(0,58);
  (BU.chat[e.id]=BU.chat[e.id]||[]).push({ a:'Pascal', t:text, ts, ich:true }); buChat();
  FSLive.senden('datensatz_anlegen', { tabelle:tab, felder }).then(()=>buChatLaden(e.id)).catch(x=>toast('Chat: '+((x && x.message) || 'Fehler')));
  return true;
}

/* Ablauf-Leiste unten mit Prozent */
function buKette(){
  const l=el('buLeiste'); if(!l) return;
  const e=buCur(); if(!e){ l.innerHTML=''; return; }
  const k=e.af.kette || ['Eingang','Zur Freigabe','Freigegeben','Agent setzt um'];
  let ist=Number(e.af.ist)||1; if(BU.fertig[e.id]) ist=Math.max(ist+1, k.length-2); if(e.wartet) ist=Math.max(1, ist-1);
  const p=BU.fertig[e.id] ? 100 : Math.min(99, Math.round(ist/(k.length-1)*90+(e.quelle==='du'?5:0)));
  l.innerHTML='<div class="bu-kette">'+k.map((s,i)=>'<span class="'+(i<ist?'bu-fertig':i===ist?'bu-ist':'')+'">'+(i<ist?'✓ ':'')+buEsc(s)+'</span>').join('<em>→</em>')+'</div><div class="bu-prozent"><div class="bu-balken"><span style="width:'+p+'%"></span></div><b>'+p+' %</b></div>';
}
/* Handy: eine Fläche zur Zeit (Liste · Eintrag · Wer macht was und Chat) */
function buMnav(){
  const n=el('buMnav'); if(!n) return;
  const e=buCur(), offen=BU.liste.filter(r=>!buFertig(r) && buInAbt(r)).length;
  n.innerHTML=[['liste','☰ Liste · '+offen],['mitte','◧ Eintrag'],['rechts','💬 Wer · Chat']].map(([k,t])=>'<button type="button" class="'+(BU.ansicht===k?'bu-on':'')+'" data-bu-ansicht="'+k+'"'+(k!=='liste' && !e?' disabled':'')+'>'+buEsc(t)+'</button>').join('');
}

/* ── Schreiben (nur focussystem_buero über den Dienst der Adresse; nichts wird gesendet) ── */
// FSLive.senden liefert {sofort:true, antwort} nur bei Erfolg; eine Ablehnung (4xx) oder fehlende Verbindung kommt als {wartend:true} zurück.
function buSchreibe(werkzeug, args){ return FSLive.senden(werkzeug, args).then(r=>{ if(r && r.sofort) return r.antwort || {};
  throw new Error(FSLive.zustand()==='rot' ? 'Dienst nicht erreichbar – wird nachgeschickt' : 'vom Dienst abgelehnt'); }); }
function buAnpassungText(e, extra){
  const z=[];
  buAlleFelder(e).forEach(f=>{
    if(f.st==='du' && f.typ!=='anzeige' && f.id!=='anpassung') z.push(f.label+': '+(Array.isArray(f.wert) ? f.wert.join(', ') : String(f.wert)));
    if(f.komm) z.push('Kommentar zu „'+f.label+'“ ('+GB.MODUS[f.komm.modus]+'): '+f.komm.t);
  });
  const mt=buMt(e); if(mt && mt.anpassung){ const x=mt.anpassung(e); if(x) z.push(x); }
  const an=buFeld(e, 'anpassung'); if(an && String(an.wert||'').trim()) z.unshift(String(an.wert).trim());
  if(extra) z.unshift(extra);
  return z.join('\n');
}
async function buVorschlaegeSchreiben(e){
  for(const v of e.vs){
    if(v.frei) continue;
    if(!v.geaendert && !v.kommGeaendert && !v.anGeaendert) continue;
    const felder={ Angehakt:!!v.an && !v.weg, Entfernt:!!v.weg };
    if(v.geaendert){ felder.Titel=v.titel; felder.Angaben=JSON.stringify(v.a||{}); }
    if(v.kommGeaendert){ felder.Kommentar=v.komm ? v.komm.t : null; felder['Kommentar-Modus']=v.komm ? GB.MODUS[v.komm.modus] : null; }
    await buSchreibe('datensatz_aendern', { tabelle:'Postfach · Vorschläge', id:v.id, felder });
    v.geaendert=v.kommGeaendert=v.anGeaendert=false;
  }
}
async function buEntscheiden(e, felder, opt){
  opt=opt||{};
  if(e.sendet) throw new Error('läuft schon');
  e.sendet=true; buHaupt();
  try{
    await buVorschlaegeSchreiben(e);
    const f=Object.assign({}, felder);
    if(e.quelle==='du'){ f.Fassung=e.fassung; if(!e.allg) f.Arbeitsfelder=JSON.stringify(e.af); }
    if(opt.ids) f['Vorschläge freigeben']=opt.ids;
    const r=await buSchreibe('datensatz_aendern', { tabelle:'Postfach', id:e.id, felder:f });
    e.sendet=false;
    return r || {};
  }catch(x){ e.sendet=false; buHaupt(); toast('Nicht gespeichert: '+((x && x.message) || 'Fehler')); throw x; }
}
function buAbschluss(e, ent, text){
  const r=BU.liste.find(x=>x.id===e.id);
  BU.fertig[e.id]=Object.assign({}, r || e.p, { Status:'erledigt', Entscheidung:ent });
  toast(text);
  buAlles();
  setTimeout(buWeiter, 900);
}
/* Nach der Freigabe öffnet sich der nächste offene Eintrag im Filter */
function buWeiter(){
  const s=buSichtbar(), o=s.find(r=>!buFertig(r) && r.id!==BU.akt) || buSortiert().find(r=>!buFertig(r) && r.id!==BU.akt && buInAbt(r));
  if(o){ BU.akt=o.id; buDetail(o.id); }
  buAlles();
}
async function buFreigeben(){
  const e=buCur(); if(!e || BU.fertig[e.id] || e.wartet || e.sendet) return;
  const l=buHauptLabel(e);
  if(l.anf){ await buAnfordern(); return; }
  if(l.sperre!=null){ if(l.sperreV) buSpringeV(l.sperreV); else if(l.sperre) GB.springe(l.sperre, el('buMitte')); toast(l.s); return; }
  const mt=buMt(e), anp=buAnpassungText(e), basis=Object.assign({ Entscheidung:'freigegeben', Status:'erledigt' }, anp ? { 'Pascals Anpassung':anp } : {});
  if(e.vs.length){
    const ids=buOffenV(e).map(v=>v.id);
    if(!ids.length && !e.vs.some(v=>v.frei)){ toast('Nichts ausgewählt'); return; }
    const r=await buEntscheiden(e, basis, { ids });
    const vs=(r && r.vorschlaege) || {};
    buAbschluss(e, 'freigegeben', 'Freigegeben · '+(vs.freigegeben!=null ? vs.freigegeben : ids.length)+' von '+e.vs.filter(v=>!v.weg && !v.frei).length+' Vorschlägen'+(vs.karten && vs.karten.length ? ' · '+vs.karten.length+' Postfach-Karte'+(vs.karten.length>1?'n':'')+' „Neu: …“' : ''));
    return;
  }
  await buEntscheiden(e, basis);
  buAbschluss(e, 'freigegeben', (mt && mt.fertigText) || 'Freigegeben');
}
/* „nur das freigeben“: genau dieser Vorschlag; der Eintrag bleibt offen, bis alle angehakten freigegeben sind */
async function buNurDas(id){
  const e=buCur(), v=buVv(e, id); if(!e || !v || v.frei || e.sendet) return;
  if(v.art==='Nachricht' && !GB.pruefText((v.a||{}).text).ok){ toast('Mögliche interne Zahl in der Nachricht – bitte entfernen'); return; }
  if(v.komm && v.komm.modus==='vorlegen'){ toast('Kommentar „neu vorlegen“ offen – erst Änderung anfordern'); return; }
  if(!v.an){ v.an=true; v.anGeaendert=true; }
  const r=await buEntscheiden(e, {}, { ids:[id] });
  const vs=(r && r.vorschlaege) || {};
  if(vs.abgewiesen && vs.abgewiesen.length){ toast('Abgewiesen: '+vs.abgewiesen[0].grund); return; }
  v.frei=new Date().toTimeString().slice(0,5);
  toast('Freigegeben: '+v.titel+(vs.karten && vs.karten.length ? ' · Postfach-Karte „'+vs.karten[0].titel+'“' : ''));
  if(!buOffenV(e).length){
    const anp=buAnpassungText(e);
    await buEntscheiden(e, Object.assign({ Entscheidung:'freigegeben', Status:'erledigt' }, anp ? { 'Pascals Anpassung':anp } : {}), { ids:[] });
    buAbschluss(e, 'freigegeben', 'Alles zu „'+e.p.Titel+'“ erledigt');
    return;
  }
  buAlles();
}
/* Änderung anfordern (Kommentar „neu vorlegen“ oder Anpassen): Entscheidung „angepasst“, der Eintrag bleibt offen */
async function buAnfordern(){
  const e=buCur(); if(!e || e.sendet) return;
  const z=buZaehle(e), text=String(e.anf||'').trim();
  if(!z.vor && !text){ e.anfAuf=true; buMitte(); toast('Schreib, was der Agent ändern soll – oder einen Kommentar „neu vorlegen“ am Feld'); return; }
  const vk=e.vs.filter(v=>v.komm && v.komm.modus==='vorlegen' && !v.frei).map(v=>'Vorschlag „'+v.titel+'“ (neu vorlegen): '+v.komm.t);
  const anp=[buAnpassungText(e, text), vk.join('\n')].filter(Boolean).join('\n');
  await buEntscheiden(e, { Entscheidung:'angepasst', 'Pascals Anpassung':anp });
  e.wartet=true; e.anfAuf=false;
  toast('Änderung angefordert – der Agent legt Fassung '+(e.fassung+1)+' vor');
  buAlles(); setTimeout(buWeiter, 900);
}
/* Ablehnen · Nicht aufnehmen · Egal mit Grund */
async function buNeinOk(){
  const e=buCur(); if(!e || e.sendet) return; if(!e.grund){ toast('Bitte einen Grund wählen'); return; }
  const aus=buAusgaenge(e), egal=aus==='egal';
  const felder=egal ? { Entscheidung:'egal', 'Egal-Grund':e.grund, Status:'erledigt' } : { Entscheidung:'abgelehnt', Ablehnungsgrund:e.grund, Status:'erledigt' };
  const anp=buAnpassungText(e); if(anp) felder['Pascals Anpassung']=anp;
  e.vs.forEach(v=>{ if(!v.frei && v.an){ v.an=false; v.anGeaendert=true; } });
  await buEntscheiden(e, felder, e.vs.length ? { ids:[] } : {});
  buAbschluss(e, felder.Entscheidung, (aus==='m3' ? 'Nicht aufgenommen' : egal ? 'Egal' : 'Abgelehnt')+' · Grund: '+e.grund);
}
function buSpringeV(id){ const x=el('buVk_'+id); if(!x) return; x.scrollIntoView({ behavior:'smooth', block:'center' }); x.classList.add('bu-blink'); setTimeout(()=>x.classList.remove('bu-blink'), 1200); }

/* ── Ereignisse der Bausteine (Feld, Kommentar, Eingabe) ─────────────── */
function buGbHandler(){
  const h={
    wert(id, v){ const e=buCur(), f=buFeld(e, id); if(!f) return; f.wert=v; if(f.st!=='du') f.st='du'; buDu(e);
      const b=document.getElementById('gbf_'+id); if(b){ b.classList.remove('gb-neu','gb-fehlt'); b.classList.add('gb-du'); }
      if(f.pruefe){ const p=GB.pruefText(v), x=document.querySelector('[data-gb-beleg="'+CSS.escape(id)+'"]'); if(x){ x.textContent=p.h+(f.beleg ? ' · '+f.beleg : ''); x.classList.toggle('gb-rot', !p.ok); x.classList.toggle('gb-gruen', p.ok); } }
      const mt=buMt(e); if(mt && mt.feldGeaendert) mt.feldGeaendert(e, f);
      buHaupt(); },
    waehle(id, o){ const e=buCur(), f=buFeld(e, id); if(!f) return; if(f.typ==='mehr'){ const l=Array.isArray(f.wert) ? f.wert.slice() : []; const i=l.indexOf(o); if(i>=0) l.splice(i,1); else l.push(o); f.wert=l; } else f.wert=o;
      if(f.st!=='du') f.st='du'; buDu(e); const mt=buMt(e); if(mt && mt.feldGeaendert) mt.feldGeaendert(e, f); buMitte(); buRechts(); buKette(); },
    neueOpt(id, v){ const e=buCur(), f=buFeld(e, id); if(!f) return; f.opts=(f.opts||[]); if(f.opts.indexOf(v)<0) f.opts.push(v); h.waehle(id, v); },
    kommAuf(id){ const e=buCur(), f=buFeld(e, id); if(!f) return; f.offen=!f.offen; buMitte(); },
    komm(id, k){ const e=buCur(), f=buFeld(e, id); if(!f) return; f.komm=k; f.offen=false; buDu(e); buMitte(); buRechts(); buKette(); },
    vkomm(id, t){ const e=buCur(), v=buVv(e, id); if(!v) return; v.komm=t.trim() ? { t, modus:(v.komm && v.komm.modus) || 'frei' } : null; v.kommGeaendert=true;
      const x=el('buVk_'+id); if(x) x.classList.toggle('bu-komm', !!v.komm); buHaupt(); },
    vkmodus(id, m){ const e=buCur(), v=buVv(e, id); if(!v) return; if(!v.komm || !v.komm.t){ toast('Erst den Kommentar schreiben'); return; } v.komm={ t:v.komm.t, modus:m }; v.kommGeaendert=true; buMitte(); buRechts(); },
    vorschau(id){ const e=buCur(), mt=buMt(e); if(mt && mt.vorschauAuf) mt.vorschauAuf(e, id); else toast('Vorschau: Fassung '+(e ? e.fassung : 1)); },
    bezug(){ toast('Bezug ändern: schreib dem Agenten im Chat, worauf sich der Eingang bezieht'); const t=document.querySelector('[data-gb-eingabe="buchat"]'); if(t) t.focus(); },
    senden(id, v){ if(id==='buchat') return buChatSenden(v); return false; }
  };
  return h;
}

/* ── Klicks ──────────────────────────────────────────────────────────── */
function buKlicksBinden(){
  document.addEventListener('click', ev=>{
    const t=ev.target; if(!t || !t.closest) return;
    let x;
    if(t.closest('[data-bueinst]')){ buEinstellungen(); return; }
    if(t.closest('[data-buadresse]')){ try{ FSLive.adresseSetzen(el('buAdresse').value); toast('Adresse gespeichert'); closeSheet(); BU.d={}; buStandLaden(); buLaden(); }catch(y){ toast(String(y.message||y)); } return; }
    if(t.closest('[data-bukoppeln]')){ Promise.resolve(FSLive.koppeln()).then(()=>{ closeSheet(); buStandLaden(); buLaden(); }); return; }
    if(!t.closest('#bueroApp')) return;
    if((x=t.closest('[data-bu-abt]'))){ buFilter('abt', x.getAttribute('data-bu-abt')); return; }
    if((x=t.closest('[data-bu-kanal]'))){ buFilter('kanal', x.getAttribute('data-bu-kanal')); return; }
    if((x=t.closest('[data-bu-status]'))){ buFilter('status', x.getAttribute('data-bu-status')); return; }
    if((x=t.closest('[data-bu-agent]'))){ const a=x.getAttribute('data-bu-agent'); if(a && BU.f.abt!=='alle' && buAbtVon(a)!==BU.f.abt) BU.f.abt=buAbtVon(a); BU.ansicht='liste'; buFilter('agent', a && BU.f.agent!==a ? a : null); return; }
    if((x=t.closest('[data-bu-eintrag]'))){ BU.akt=x.getAttribute('data-bu-eintrag'); BU.ansicht='mitte'; if(BU.d[BU.akt]) buChatLaden(BU.akt); buDetail(BU.akt); buAlles(); return; }
    if((x=t.closest('[data-bu-ansicht]'))){ BU.ansicht=x.getAttribute('data-bu-ansicht'); buAlles(); return; }
    if((x=t.closest('[data-bu-springe]'))){ if(BU.ansicht==='rechts'){ BU.ansicht='mitte'; buAlles(); } GB.springe(x.getAttribute('data-bu-springe'), el('buMitte')); return; }
    if((x=t.closest('[data-bu-springev]'))){ if(BU.ansicht==='rechts'){ BU.ansicht='mitte'; buAlles(); } buSpringeV(x.getAttribute('data-bu-springev')); return; }
    const e=buCur(); if(!e) return;
    if(t.closest('[data-bu-haupt]')){ buFreigeben().catch(()=>{}); return; }
    if((x=t.closest('[data-bu-anpassen]'))){ e.anfAuf=x.getAttribute('data-bu-anpassen')==='1' ? !e.anfAuf : false; e.menue=false; buMitte(); const a=document.querySelector('[data-bu-anftext]'); if(a){ a.scrollIntoView({ block:'center' }); a.focus(); } return; }
    if(t.closest('[data-bu-anfordern]')){ buAnfordern().catch(()=>{}); return; }
    if(t.closest('[data-bu-menue]')){ e.menue=!e.menue; buMitte(); return; }
    if((x=t.closest('[data-bu-grund]'))){ e.grund=x.getAttribute('data-bu-grund'); e.menue=false; e.ausgang=e.grund ? 'nein' : 'ja'; buMitte(); buRechts(); const n=document.querySelector('.bu-neinbox'); if(n) n.scrollIntoView({ block:'center' }); return; }
    if(t.closest('[data-bu-neinok]')){ buNeinOk().catch(()=>{}); return; }
    if(t.closest('[data-bu-besprechen]')){ BU.ansicht='rechts'; buAlles(); const c=document.querySelector('[data-gb-eingabe="buchat"]'); if(c){ c.value='Lass uns „'+String(e.p.Titel||'')+'“ besprechen: '; GB.groesse(c); c.focus(); } return; }
    if((x=t.closest('[data-bu-voffen]'))){ const v=buVv(e, x.getAttribute('data-bu-voffen')); if(v){ v.offen=!v.offen; buMitte(); } return; }
    if((x=t.closest('[data-bu-vweg]'))){ const v=buVv(e, x.getAttribute('data-bu-vweg')); if(v){ v.weg=x.getAttribute('data-w')==='1'; v.anGeaendert=true; buDu(e); buMitte(); buRechts(); buKette(); } return; }
    if((x=t.closest('[data-bu-vnur]'))){ buNurDas(x.getAttribute('data-bu-vnur')).catch(()=>{}); return; }
    if((x=t.closest('[data-bu-vset]'))){ const v=buVv(e, x.getAttribute('data-bu-vset')); if(!v) return; const k=x.getAttribute('data-k'), w=x.getAttribute('data-w');
      v.a=Object.assign({}, v.a||{});
      if(k==='zeit'){ const m=w.split('–'); v.a.von=m[0]; v.a.bis=m[1]; }
      else if(k==='block'){ v.a.block=w; const b=BU_BLOECKE.find(y=>y[0]===w); v.a.von=b && b[1] ? b[1] : ''; }
      else v.a[k]=(k==='minuten' || k==='prio') ? Number(w) : w;
      buVGeaendert(e, v); buMitte(); buRechts(); buKette(); return; }
    const mt=buMt(e); if(mt && mt.klick) mt.klick(e, t);
  });
  document.addEventListener('change', ev=>{
    const t=ev.target; if(!t || !t.getAttribute) return; const e=buCur(); if(!e) return;
    const id=t.getAttribute('data-bu-van'); if(id){ const v=buVv(e, id); if(v){ v.an=t.checked; v.anGeaendert=true; buDu(e); const x=el('buVk_'+id); if(x) x.classList.toggle('bu-aus', !v.an); buHaupt(); } return; }
    const mt=buMt(e); if(mt && mt.aendern) mt.aendern(e, t);
  });
  document.addEventListener('input', ev=>{
    const t=ev.target; if(!t || !t.getAttribute) return; const e=buCur(); if(!e) return;
    let id;
    if((id=t.getAttribute('data-bu-vtext'))){ const v=buVv(e, id); if(!v) return; v.a=Object.assign({}, v.a, { text:t.value }); buVGeaendert(e, v); GB.groesse(t); const p=GB.pruefText(t.value), c=el('buChk_'+id); if(c){ c.textContent=p.h; c.className='gb-beleg '+(p.ok?'gb-gruen':'gb-rot'); } buHaupt(); return; }
    if((id=t.getAttribute('data-bu-vatext'))){ const v=buVv(e, id); if(!v) return; v.a=Object.assign({}, v.a, { text:t.value }); buVGeaendert(e, v); buHaupt(); return; }
    if((id=t.getAttribute('data-bu-vtitel'))){ const v=buVv(e, id); if(!v) return; v.titel=t.value; buVGeaendert(e, v); buRechts(); return; }
    if(t.getAttribute('data-bu-anftext')!=null){ e.anf=t.value; return; }
  });
  document.addEventListener('keydown', ev=>{
    const t=ev.target; if(!t || !t.getAttribute || t.getAttribute('data-bu-grundtext')==null || ev.key!=='Enter') return;
    const e=buCur(), v=t.value.trim(); if(!e || !v) return; ev.preventDefault(); e.grund=v; e.menue=false; e.ausgang='nein'; buMitte(); buRechts();
  });
  window.addEventListener('focus', ()=>{ if(FSLive.gekoppelt() && Date.now()-BU.standTs>60000) buStandLaden(); });
}

/* ── Einstellungen: Ziel des Dienstes (konfigurierbar) und Kopplung über dieselbe Funktion wie die Fokus App ── */
function buEinstellungen(){
  const h='<div class="field"><label>Adresse des Dienstes</label><input type="text" id="buAdresse" value="'+buEsc(FSLive.adresse())+'" autocapitalize="off" autocorrect="off" spellcheck="false"></div>'+
    '<p class="d">Stufe 1: Test-Dienst '+buEsc(BUERO_ZIEL_STANDARD)+' gegen focussystem_buero. Gerät '+buEsc(String(FSLive.geraet()).slice(0,8))+'… · '+buEsc(buZustandText())+'</p>'+
    '<p class="d">Büro '+buEsc(BUERO_VERSION)+' · '+(BU.stand ? 'Stand gelesen: '+BU.stand.karten+' Karten · führend '+buEsc(String(BU.stand.fuehrend||'—').slice(0,16)) : (BU.standFehler ? 'Stand: '+buEsc(BU.standFehler) : 'Stand noch nicht gelesen'))+'</p>';
  openSheet('⚙︎ Büro · Verbindung', h, '<button class="btn" data-buadresse="1" style="flex:1">Adresse speichern</button>'+(FSLive.gekoppelt() ? '' : '<button class="btn prim" data-bukoppeln="1" style="flex:1">Koppeln</button>'));
}
