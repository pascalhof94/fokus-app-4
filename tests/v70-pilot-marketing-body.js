/* Suite 7.0 · 4.6.1 Pilot Marketing Etappe 5: §5.1 Knopf zur Sitzung (Kanal, Karte, Entscheidungskarte; online/offline/nicht bereit),
   §5.2 Entscheidungskarte Art „Eingang“ (Blöcke, Karte anlegen · Nur speichern · Egal), §5.3 Sortierung, Filter mit Zähler, Durcharbeiten,
   Einstellung engine43.kanalwaechter. Aufruf: jsc tests/v70-pilot-marketing.js */
var _toasts=[]; toast=function(m){ _toasts.push(String(m)); }; haptik=function(){};
fsliveStumm(); var K=testTag();
var _offen=[]; window.open=function(u){ _offen.push(String(u)); return null; };
var LINK='https://claude.ai/code/session_TESTpm';
function stand(online, bereit){ F7.lager.pmSitzung={ ts:Date.now(), fehler:'', daten:{ bereit:bereit!==false, online:!!online, link:online ? LINK : null, sitzung:'📣 Marketing TEST',
  agenten:[{ name:'Marketing-Leitung', abteilung:'Marketing' },{ name:'Kanal-Wächter LinkedIn', abteilung:'Marketing' },{ name:'Kanal-Wächter Nextcloud', abteilung:'Marketing' },{ name:'Pipeline-Agent', abteilung:'Sales' }] } }; }
function ohneRoute(){ F7.lager.pmSitzung={ ts:Date.now(), fehler:'404', daten:null }; }
function knoten(attrs){ var n={ dataset:{}, classList:{ contains:function(){ return false; } } }; Object.keys(attrs).forEach(function(a){ n.dataset[a.replace(/^data-/,'').replace(/-([a-z])/g,function(x,c){ return c.toUpperCase(); })]=attrs[a]; });
  n.closest=function(sel){ var a=String(sel).replace(/^\[|\]$/g,''); return attrs.hasOwnProperty(a) ? n : null; }; return n; }
function klick(attrs){ var e={ target:knoten(attrs), stopPropagation:function(){}, stopImmediatePropagation:function(){}, preventDefault:function(){} }; return f7Klick(e); }
function gesendet(w){ return _gesendet.filter(function(x){ return x.werkzeug===w; }); }

// Daten: Chat-Kanal Marketing-Leitung (vorher Marketing-Agent), vier offene Postfach-Karten
var KAN={ id:'kan-mkt', Kanal:'Marketing-Leitung', Agent:'Marketing-Leitung', Abteilung:[{ id:'abt-mkt', anzeige:'Marketing' }], Rolle:'Abteilungs-Agent Marketing' };
F7.lager.chatKanaele={ ts:Date.now(), fehler:'', daten:[KAN] };
var EID='a0000000-0000-4000-8000-000000000e01';
var PF=[
  { id:EID, Titel:'LinkedIn: Anfrage Muster GmbH', Agent:'Kanal-Wächter LinkedIn', Art:'Eingang', Status:'offen', Dringlichkeit:40, 'Geld-Score':120, 'Sicherheit %':80, Begründung:'Kontaktanfrage mit Bezug zu ATN', erstellt_am:'2026-12-02T08:00:00Z',
    'Output/Entwurf':'Karte: Antwort an Muster GmbH\n- Block: fokus1 · 10:00\n- Soll: 15\n- Prio: 2\n- Projekt: LinkedIn Marketing' },
  { id:'a0000000-0000-4000-8000-000000000e02', Titel:'Dringend: Frist morgen', Agent:'Pipeline-Agent', Art:'Dringend', Status:'offen', Dringlichkeit:90, 'Geld-Score':0, erstellt_am:'2026-12-02T09:00:00Z', 'Output/Entwurf':'Bitte heute antworten.' },
  { id:'a0000000-0000-4000-8000-000000000e03', Titel:'Nextcloud: Draft von RiSe', Agent:'Kanal-Wächter Nextcloud', Art:'Eingang', Status:'offen', Dringlichkeit:10, 'Geld-Score':300, erstellt_am:'2026-12-02T07:00:00Z', 'Output/Entwurf':'Draft liegt bereit.' },
  { id:'a0000000-0000-4000-8000-000000000e04', Titel:'Info Pipeline', Agent:'Pipeline-Agent', Art:'Info', Status:'offen', Dringlichkeit:60, 'Geld-Score':0, erstellt_am:'2026-12-02T06:00:00Z', 'Output/Entwurf':'Zur Kenntnis.' }
];
function postfachSetzen(){ F7.lager.postfach={ ts:Date.now(), fehler:'', daten:PF.map(function(r){ return Object.assign({}, r); }) }; }
postfachSetzen();
PM.pf[EID]={ ts:Date.now(), r:Object.assign({}, PF[0], { Kanal:'LinkedIn', Absender:'Erika Muster, Muster GmbH', 'Eingang am':'2026-12-02T07:55:00Z', Wortlaut:'Hallo, wir interessieren uns für ATN und hätten gern einen Termin. Viele Grüße', 'Schon gespeichert':'Person Erika Muster angelegt', Antwortentwurf:'Hello Erika, thanks for reaching out.' }) };
F7.lager.ueberarbeiten={ ts:Date.now(), fehler:'', daten:[] };

// ── Einstellung (Etappe 4) ──
pruef('Einstellung engine43.kanalwaechter: Standard 30 Min. bis 20:00', DEFAULT_SETTINGS.engine43.kanalwaechter.taktMin===30 && DEFAULT_SETTINGS.engine43.kanalwaechter.bis==='20:00');
pruef('Einstellung im Schema als flache Felder (Takt, Bis)', EINST_SCHEMA.engine43.kanalwaechterTaktMin.p==='engine43.kanalwaechter.taktMin' && EINST_SCHEMA.engine43.kanalwaechterBis.t==='uhrzeit');

// ── §5.1 (a) Kanal Marketing-Leitung ──
ohneRoute();
var basis=f12KanalZeileHtml(KAN, 'Marketing');
pruef('nicht bereit (Route fehlt, Betriebsdienst): Kanal-Zeile unverändert', basis.indexOf('pm-kanal')<0 && basis.indexOf('data-f12kanal="kan-mkt"')>=0);
stand(true);
var zon=f12KanalZeileHtml(KAN, 'Marketing');
pruef('online: Kanal öffnet die Sitzung (↗ Sitzung Marketing)', zon.indexOf('data-pmsitzung="kanal"')>=0 && zon.indexOf('↗ Sitzung Marketing')>=0 && zon.indexOf('data-f12kanal="kan-mkt"')>=0);
_offen=[]; _gesendet.length=0;
pruef('online: Tipp auf den Kanal öffnet den Link', klick({ 'data-pmsitzung':'kanal', 'data-f12kanal':'kan-mkt' })===true && _offen[0]===LINK);
pruef('Kanal ohne Karte: keine Meldung an den Dienst', gesendet('app:sitzung').length===0);
stand(false);
var zoff=f12KanalZeileHtml(KAN, 'Marketing');
pruef('offline: Kanal grau mit Hinweis, Tipp öffnet den App-Chat', zoff.indexOf('pm-kanal aus')>=0 && zoff.indexOf('Sitzung offline – Chat in der App')>=0 && zoff.indexOf('data-pmsitzung')<0);
var ANDERER={ id:'kan-x', Kanal:'Pipeline-Agent', Agent:'Pipeline-Agent', Abteilung:[{ id:'abt-s', anzeige:'Sales' }] };
pruef('anderer Kanal bleibt unverändert', f12KanalZeileHtml(ANDERER, 'Sales').indexOf('pm-kanal')<0);
// Auftrag Marketing-Leitung §3.6: der alte Name gilt weiter, bis der Betrieb umgeschaltet ist
pruef('Kanal mit altem Namen Marketing-Agent ist ebenfalls der Sitzungs-Kanal', pmIstSitzungsKanal({ Agent:'Marketing-Agent' })===true && pmIstSitzungsKanal({ Agent:'Marketing-Leitung' })===true && pmIstSitzungsKanal(ANDERER)===false);

// ── §5.1 (b) 💬 an einer Karte der Abteilung Marketing ──
var mk=neueKarte({ titel:'TEST Marketing-Karte', domain:'dfm', faelligkeit:heuteApp() }); mk.id='k-pm-1'; mk.abteilung='Marketing'; mk.airtableId='b0000000-0000-4000-8000-0000000000k1'.replace('k1','01'); S.karten.push(mk);
stand(true); _offen=[]; _gesendet.length=0;
f12KartenChat('k-pm-1');
var m1=gesendet('app:sitzung')[0];
pruef('online: 💬 an der Karte meldet „Pascal kommt“ mit der Karte und öffnet den Link', _offen[0]===LINK && m1 && m1.args.karte===mk.airtableId);
pruef('Beschriftung am Karten-Chat online', hf26ChatLabel(mk)==='↗ In Sitzung Marketing');
stand(false); _offen=[]; _toasts=[];
f12KartenChat('k-pm-1');
pruef('offline: Hinweis und App-Chat statt Sitzung', _offen.length===0 && _toasts.indexOf('Sitzung offline – Chat in der App')>=0);
pruef('Beschriftung am Karten-Chat offline', hf26ChatLabel(mk)==='Sitzung offline – Chat in der App');
var ak=neueKarte({ titel:'TEST andere Karte', domain:'dfm', faelligkeit:heuteApp() }); ak.id='k-pm-2'; S.karten.push(ak);
stand(true); _offen=[];
f12KartenChat('k-pm-2');
pruef('Karte ohne Marketing: App-Chat wie bisher', _offen.length===0);

// ── §5.2 Entscheidungskarte ──
stand(true);
F15.karte={ id:EID, optionen:[], text:'', datei:null, ausKette:false, nurLesen:false, seit:Date.now() };
var h=f15KarteHtml();
['Kanal','Absender','Eingang am','Dringlichkeit','ID','erstellt'].forEach(function(f){ pruef('Kopf: '+f, h.indexOf('<small>'+f+'</small>')>=0); });
pruef('Kopf zeigt Kanal LinkedIn, Absender und ID', h.indexOf('LinkedIn')>=0 && h.indexOf('Muster GmbH')>=0 && h.indexOf(EID.slice(0,8))>=0);
pruef('Einordnung mit Sicherheit %', h.indexOf('Einordnung · Sicherheit 80 %')>=0 && h.indexOf('Kontaktanfrage mit Bezug zu ATN')>=0);
pruef('Wortlaut zugeklappt (Anfang, ▾)', h.indexOf('Wortlaut ▾')>=0 && h.indexOf('data-pmwort')>=0);
klick({ 'data-pmwort':EID });
pruef('Wortlaut aufklappbar (▴, ganzer Text)', f15KarteHtml().indexOf('Wortlaut ▴')>=0 && f15KarteHtml().indexOf('Viele Grüße')>=0);
pruef('schon gespeichert', h.indexOf('Schon gespeichert')>=0 && h.indexOf('Person Erika Muster angelegt')>=0);
pruef('Kartenentwurf mit Block und Minuten, Tipp öffnet die Bearbeitung', h.indexOf('Kartenentwurf')>=0 && h.indexOf('data-pmentwurf="'+EID+'"')>=0 && h.indexOf('<small>Minuten</small>15')>=0 && h.indexOf('<small>Block</small>Fokus 1 10:00')>=0 && h.indexOf('<small>Prio</small>2')>=0);
pruef('Antwortentwurf mit 📋 Kopieren', h.indexOf('Antwortentwurf')>=0 && h.indexOf('data-pmkopie="'+EID+'"')>=0);
pruef('Knöpfe Karte anlegen · Nur speichern · Egal ▾ · In Sitzung Marketing besprechen', h.indexOf('data-f15ent="freigegeben">Karte anlegen')>=0 && h.indexOf('data-pment="nur gespeichert"')>=0 && h.indexOf('Egal ▾')>=0 && h.indexOf('data-pmsitzung="pf"')>=0);
pruef('ohne Knöpfe freigeben · anpassen · ablehnen', h.indexOf('↻ Senden')<0 && h.indexOf('✕ Ablehnen')<0);
_offen=[]; _gesendet.length=0;
klick({ 'data-pmsitzung':'pf', 'data-pmid':EID, 'data-f16kchat':EID });
var m2=gesendet('app:sitzung')[0];
pruef('(c) online: Besprechen meldet die Postfach-Karte und öffnet den Link', _offen[0]===LINK && m2 && m2.args.postfach===EID);
stand(false);
var hoff=f15KarteHtml();
pruef('(c) offline: Knopf grau mit Hinweis, führt in den App-Chat zur Karte', hoff.indexOf('pm-sb grau')>=0 && hoff.indexOf('Sitzung offline – Chat in der App')>=0 && hoff.indexOf('data-pmsitzung')<0 && hoff.indexOf('data-f16kchat="'+EID+'"')>=0);
stand(true);
// Karte „Draft: …“ (Art Info/Feedback) behält die bestehenden Knöpfe
F15.karte={ id:PF[3].id, optionen:[], text:'', datei:null, ausKette:false, nurLesen:false, seit:Date.now() };
pruef('andere Art: bestehende Knöpfe freigeben · anpassen · ablehnen', f15KarteHtml().indexOf('↻ Senden')>=0 && f15KarteHtml().indexOf('Karte anlegen')<0);

// Weg 1: Nur speichern
F15.karte={ id:EID, optionen:[], text:'', datei:null, ausKette:false, nurLesen:false, seit:Date.now() }; _gesendet.length=0;
klick({ 'data-pment':'nur gespeichert' });
var w1=gesendet('datensatz_aendern').filter(function(x){ return x.args.id===EID; })[0];
pruef('Weg „Nur speichern“: Entscheidung nur gespeichert, Status erledigt', w1 && w1.args.felder.Entscheidung==='nur gespeichert' && w1.args.felder.Status==='erledigt');
pruef('Weg „Nur speichern“: keine Aufgabe angelegt', !(S.meta.postfachKarten||{})[EID]);
// Weg 2: Egal mit Schnellgrund und Absender-Regel
postfachSetzen(); F15.karte={ id:EID, optionen:[], text:'', datei:null, ausKette:false, nurLesen:false, seit:Date.now() }; _gesendet.length=0;
klick({ 'data-pmegal':EID });
pruef('Egal ▾ öffnet das Blatt mit drei Gründen und Häkchen', PM.egal && PM.egal.id===EID && pmEgalHtml().indexOf('Werbung')>=0 && pmEgalHtml().indexOf('kein Bedarf')>=0 && pmEgalHtml().indexOf('schon erledigt')>=0 && pmEgalHtml().indexOf('Absender-Regel anlegen')>=0);
klick({ 'data-pmgrund':'Werbung' }); el('pmRegel').checked=true;
klick({ 'data-pmegalgo':'1' });
var w2=gesendet('datensatz_aendern').filter(function(x){ return x.args.id===EID; })[0];
pruef('Weg „Egal“: Entscheidung egal, Egal-Grund, Absender-Regel anlegen', w2 && w2.args.felder.Entscheidung==='egal' && w2.args.felder['Egal-Grund']==='Werbung' && w2.args.felder['Absender-Regel anlegen']===true);
pruef('Weg „Egal“: keine Aufgabe angelegt', !(S.meta.postfachKarten||{})[EID]);
// Weg 3: Karte anlegen = bestehende Freigabe (Kartenentwurf → Block-Zuordnung wie „Neu: …“)
postfachSetzen(); f15KarteOeffnen(EID); HF29.zu=null;
klick({ 'data-f15ent':'freigegeben' });
pruef('Weg „Karte anlegen“: bestehende Freigabe mit Block-Zuordnung', HF29.zu && HF29.zu.modus==='freigabe' && HF29.zu.pfId===EID);
HF29.zu=null;

// ── §5.3 Sortierung, Filter, Durcharbeiten ──
postfachSetzen();
var ids=f15KetteKarten().map(function(r){ return r.id.slice(-3); }).join(',');
pruef('Sortierung: Dringend · Geld-Score · Dringlichkeit', ids==='e02,e03,e01,e04', ids);
pruef('Kette nennt die Sortierung', f15KetteZeilenHtml().indexOf('Sortiert: Dringend · Geld-Score · Dringlichkeit')>=0);
PM.filter='alle'; PM.kanal=null;
var fh=pmFilterHtml();
pruef('Filter je Abteilung mit Zähler', fh.indexOf('data-pmfilter="alle"')>=0 && /data-pmfilter="Marketing">Marketing <span class="n">2</.test(fh) && /data-pmfilter="Sales">Sales <span class="n">2</.test(fh));
klick({ 'data-pmfilter':'Marketing' });
pruef('Filter Marketing: nur Karten der Abteilung', pmListe().map(function(r){ return r.id.slice(-3); }).join(',')==='e03,e01');
pruef('Filter je Kanal innerhalb der Abteilung', pmFilterHtml().indexOf('data-pmkanal="Kanal-Wächter LinkedIn"')>=0);
klick({ 'data-pmkanal':'Kanal-Wächter LinkedIn' });
pruef('Filter Kanal LinkedIn', pmListe().length===1 && pmListe()[0].id===EID);
klick({ 'data-pmkanal':'' });
var PZ=f16PostfachDaten(); PZ.offen=true;
var fl=f16FreigabenHtml(PZ);
pruef('Liste gefiltert mit Knopf Durcharbeiten', fl.indexOf('▶ Durcharbeiten · 2 Karten')>=0 && fl.indexOf('Dringend: Frist morgen')<0 && fl.indexOf('Nextcloud: Draft von RiSe')>=0);
// Durcharbeiten: eine Karte nach der anderen, nach jeder Entscheidung die nächste
klick({ 'data-pmdurch':'1' });
pruef('Durcharbeiten öffnet die erste Karte des Filters', PM.durch && F15.karte && F15.karte.id===PF[2].id && F15.karte.ausKette && e1Art()==='agentenkarte');
klick({ 'data-pment':'nur gespeichert' });
pruef('nach der Entscheidung die nächste Karte', F15.karte && F15.karte.id===EID && e1Art()==='agentenkarte');
klick({ 'data-pment':'nur gespeichert' });
pruef('nach der letzten Karte: Ende, Ansicht zu', !PM.durch && !F15.karte && _toasts.indexOf('✓ Alles durchgearbeitet')>=0);
PM.filter='alle';

// Postfach-Liste fragt Geld-Score an
var _args=null, _lesen=FSLive.lesen; FSLive.lesen=function(w, a){ if(w==='datensaetze_auflisten' && a && a.tabelle==='Postfach') _args=a; return Promise.resolve({ datensaetze:[] }); };
f7LagerLeeren('postfach'); f7Postfach(); warten();
pruef('Postfach-Liste liest Geld-Score', _args && _args.felder.indexOf('Geld-Score')>=0 && _args.felder.indexOf('Kanal')<0);
FSLive.lesen=_lesen;

// 4.6.2 · Etappe 6 · Logbuch an jeder Postfach-Karte (Pascal 02.12.2026)
postfachSetzen();
var _lesenL=FSLive.lesen, _logArgs=null, _gek=FSLive.gekoppelt; FSLive.gekoppelt=function(){ return true; };
FSLive.lesen=function(w, a){ if(w==='datensatz_lesen' && a && a.logbuch) _logArgs=a; return Promise.resolve({ id:a.id, logbuch:[
  { zeit:'2026-12-02T08:00:00Z', wer:'Sitzung Marketing', aktion:'angelegt' },
  { zeit:'2026-12-02T09:00:00Z', wer:'Dienst Postfach · weitere Nachricht vor der Entscheidung', aktion:'geändert', feld:'Wortlaut', vorher:'erste <Nachricht>', nachher:'zweite Nachricht' },
  { zeit:'2026-12-02T09:05:00Z', wer:'Pascal (Fokus App)', aktion:'geändert', feld:'Dringlichkeit', nachher:80 } ] }); };
f15KarteOeffnen(EID);
var lz=f15KarteHtml();
pruef('Logbuch zugeklappt an der Entscheidungskarte, vor der Knopfleiste, ohne Laden', lz.indexOf('data-pmlog="'+EID+'"')>=0 && lz.indexOf('data-pmlog')<lz.indexOf('f15-knoepfe') && !_logArgs);
klick({ 'data-pmlog':EID }); warten();
var la=f15KarteHtml();
pruef('Aufklappen lädt datensatz_lesen mit logbuch:true', _logArgs && _logArgs.tabelle==='Postfach' && _logArgs.id===EID && _logArgs.logbuch===true);
pruef('Logbuch zeigt Zahl, jüngste zuerst, Wer und Feld', la.indexOf('Logbuch · 3')>=0 && la.indexOf('Pascal (Fokus App)')<la.indexOf('Sitzung Marketing') && la.indexOf('<b>Dringlichkeit</b>')>=0);
pruef('Textfeld mit altem Wert (maskiert), Zahlfeld ohne', la.indexOf('erste &lt;Nachricht&gt;')>=0 && (la.match(/pm-logv/g)||[]).length===1);
var PI=PF[3]; f15KarteOeffnen(PI.id); var li=f15KarteHtml();
pruef('Logbuch auch an Karten anderer Art (Info)', li.indexOf('data-pmlog="'+PI.id+'"')>=0);
FSLive.lesen=function(){ return Promise.resolve({ id:'x' }); }; PM.log={}; PM.logAuf[EID]=true; f15KarteOeffnen(EID); f15KarteHtml(); warten();
pruef('Dienst ohne Logbuch: klarer Hinweis statt Laden ohne Ende', f15KarteHtml().indexOf('Der Dienst liefert noch kein Logbuch.')>=0);
FSLive.lesen=_lesenL; FSLive.gekoppelt=_gek; F15.karte=null;
// ── Auftrag Marketing-Leitung §5.4: Unteraufgabe der Rolle sitzung-marketing kommt über den Abgleich (🔄 Automatisch), Bonus nach Karten-Standard 4.2 ──
var uaK=Object.assign(neueKarte({ titel:'TEST Marketing-Karte UA', domain:'dfm' }), { id:'k-pm-ua', status:'offen', std42:true, art:'aufgabe', abteilung:'Marketing', matrixFeld:'werkzeug', sollMin:60, prio:4 }); S.karten.push(uaK);
var nUa=(S.unteraufgaben||[]).length, nAuto=(S.meta.automatisch||[]).length;
hf44Anwenden([{ bereich:'dfm', tabelle:'unteraufgaben', art:'unteraufgabe', familie:'dfm', dbId:'ua-pm-1', appId:'ua-pm-1', zeitpunkt:new Date().toISOString(), akteur:'Sitzung Marketing', quelle:'agent',
  felder:[{ feld:'eltern', neu:'k-pm-ua' }], karte:{ id:'ua-pm-1', titel:'TEST Schritt der Marketing-Leitung', sollMin:20, bonusPunkte:null, optional:false, entfernt:false, eltern:'k-pm-ua' } }]);
var uaN=(S.unteraufgaben||[]).find(function(u){ return u.id==='ua-pm-1'; });
pruef('§5.4 Unteraufgabe der Sitzung übernommen (App-ID = id, Minuten aus FocusSystem)', (S.unteraufgaben||[]).length===nUa+1 && !!uaN && uaN.parentId==='k-pm-ua' && uaN.sollMin===20);
pruef('§5.4 Bonus setzt die App mit hf27UaVorschlagPunkte (Karten-Standard 4.2: e42Bonus der Karte), markiert ungeprüft', uaN && uaN.bonusPunkte===hf27UaVorschlagPunkte(uaK) && uaN.bonusPunkte===e42Bonus(uaK) && uaN.ungeprueft===true);
pruef('§5.4 Eintrag „erstellt“ unter 🔄 Automatisch mit Akteur Sitzung Marketing (Rückgängig möglich)', (S.meta.automatisch||[]).length===nAuto+1 && S.meta.automatisch.some(function(e){ return e.appId==='ua-pm-1' && e.art==='erstellt' && e.unteraufgabe===true && e.akteur==='Sitzung Marketing' && e.quelle==='agent'; }));
suiteEnde('v70 · 4.6.2 Pilot Marketing Etappe 5 und 6');
