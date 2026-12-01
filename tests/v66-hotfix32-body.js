/* Suite 6.6 · Hotfix 32 (Auftrag 261201 Etappen 4.6.0, Etappe 1): §1 Farbtöpfe — gedeckt erst, wenn EIN Topf das günstigste offene Feld füllen kann;
   §2 Freigabe von Infokarten — Thema statt Block, Fälligkeit = Deadline sonst leer; §3 Suche — flache Liste in fester Reihenfolge; §4 Version 4.5.10.
   Aufruf: jsc tests/v66-hotfix32.js */
var _toasts=[]; toast=function(m){ _toasts.push(String(m)); }; haptik=function(){}; var confirm=function(){ return true; };
fsliveStumm(); var src=readFile('index.html');
uuid=function(){ return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c){ var r=Math.random()*16|0; return (c==='x' ? r : (r&3|8)).toString(16); }); };
var K=testTag(); S.ui.spezial=null; S.ui.tkWahl=null; seiteZeigen('fokus'); var heute=heuteApp(), vor3=anVorTage(heute, 3), in5=anVorTage(heute, -5), tid=aktuelleTagId();
S.meta.karten43=null; S.meta.migrationen=[]; migrationKarten43(); S.fokus={ laeuft:false };
function karte(id, titel, extra){ var k=Object.assign(neueKarte({ titel:titel, domain:'dfm' }), { id:id, status:'offen', std42:true, art:'aufgabe', sollMin:30, matrixFeld:'ziel', projekt:'Projekt P', prio:null, belastung:0 }, extra||{}); S.karten.push(k); return k; }

// ══ §1 · Farbtöpfe ══
// Kulisse 1 im Cache: Feld 1 Farbe 0 (472 P), Feld 2 Farbe 1 (100 P); Fassung je Topf = größtes offenes Feld × 1,2
_kul[1]={ json:{ felder:[{ feld:1, farbe:0, anteil:0 }, { feld:2, farbe:1, anteil:0 }], farben:[{ hex:'#7a4a22' }, { hex:'#2a4a7a' }] }, laedt:false, punkte:{ 1:472, 2:100 }, farbeVon:{ 1:0, 2:1 }, maxP:472, hex:['#7a4a22','#2a4a7a'], namen:['Braun','Blau'], topFarben:['#7a4a22','#2a4a7a'] };
function farbStand(gefaerbt, zufluss){ var A=ausmalState(); A.kulisse=1; A.gefaerbt=gefaerbt.slice(); A.toepfe=[{farbe:0,punkte:300},{farbe:0,punkte:250},{farbe:null,punkte:0},{farbe:null,punkte:0},{farbe:null,punkte:0}];
  A.aktiverTopf=0; A.stationFarbe=0; A.tank=0; A.verteilt=Math.floor(ausmalW())-zufluss; return A; }
var A1=farbStand([2], 400);
pruef('§1 a) Töpfe 300 + 250, günstigstes Feld 472: Bedarf 172, nicht gedeckt (vorher: Summe 550 → gedeckt)', farbBedarf(0)===172 && farbeGedeckt(0)===false && farbBedarf31(0)===-78, JSON.stringify([farbBedarf(0), farbeGedeckt(0), farbBedarf31(0)]));
ausmalVerteilen();
pruef('§1 b) Zufluss 400: Topf 0 bis zur Fassung 566, Rest 134 in Topf 1 derselben Farbe (Hotfix 32.1 §1), kein Tank, Countdown „✓ malbar“', Math.round(A1.toepfe[0].punkte)===566 && Math.round(A1.toepfe[1].punkte)===384 && Math.round(A1.tank)===0 && topfCountdown().text==='✓ malbar' && farbeGedeckt(0)===true, JSON.stringify([A1.toepfe, A1.tank, topfCountdown().text]));   // seit Hotfix 32.1 (vorher: Topf 0 bis 472, Rest 228 in den Tank)
var A2=farbStand([], 400); ausmalVerteilen();
pruef('§1 c) Farbe 1 noch offen: Zufluss 400 reicht nur für Farbe 0 (Topf 0 bis 566, Topf 1 bis 384, Hotfix 32.1 §1); Farbe 1 bekommt nichts', Math.round(A2.toepfe[0].punkte)===566 && Math.round(A2.toepfe[1].punkte)===384 && !A2.toepfe.some(function(t){ return t.farbe===1; }) && Math.round(A2.tank)===0, JSON.stringify([A2.toepfe, A2.stationFarbe, A2.tank]));   // seit Hotfix 32.1 (vorher: Farbe 1 bis 100)
farbStand([1], 0);
pruef('§1 d) keine offenen Felder in Farbe 0: gedeckt, Bedarf 0, nicht unter den offenen Farben (ausgegraut wie bisher)', farbeGedeckt(0)===true && farbBedarf(0)===0 && !offeneFarben().some(function(f){ return f.i===0; }));
pruef('§1 Quelle: farbBedarf31 und farbeGroessterBedarf31 bleiben als abgelöste Fassungen stehen', src.indexOf('const farbBedarf31=farbBedarf;')>=0 && src.indexOf('const farbeGroessterBedarf31=farbeGroessterBedarf;')>=0 && /function farbBedarf\(c\)\{\n  const A=ausmalState\(\), D=ausmalDaten\(A\.kulisse\); if\(!D \|\| c==null\) return 0;\n  let b=0;/.test(src));

// ══ §2 · Freigabe von Infokarten ══
function pf(id, text){ var r={ id:id, Titel:'Neu: '+id, Agent:'Trainer', Art:'Entwurf', Status:'offen', Quelle:'Test', erstellt_am:heute+'T09:00:00', 'Output/Entwurf':text }; F7.lager.postfach={ ts:Date.now(), daten:(F7.lager.postfach && F7.lager.postfach.daten||[]).concat([r]) }; F12.pf[id]={ ts:Date.now(), r:r }; return r; }
pf('pf-info', 'Aufgabe: Info Lieferbedingungen\n- Kartenart: info\n- Familie: DFM\n- Projekt: Projekt P\n- Block: fokus1 · 10:00');
hf29Zuordnen(null, { modus:'freigabe', pfId:'pf-info' }); var hI=hf29ZuordnenHtml(), fI=hf29ZuordnenFussHtml();
pruef('§2 a) Infokarte: Blatt nur mit Thema-Wahl (k43ProjektOderAbteilungHtml), keine Blöcke, keine Kette, kein Tag, kein Anheften', hf32IstInfoFreigabe(HF29.zu) && hI.indexOf('data-hf32thema="projekt"')>=0 && hI.indexOf('data-hf29ziel')<0 && hI.indexOf('data-hf29neuekette')<0 && hI.indexOf('data-hf29pinwahl')<0 && hI.indexOf('Oder auf einen anderen Tag')<0 && hI.indexOf('data-bind=')<0);
pruef('§2 b) Fuß: nur „Abbrechen“ und „✅ Freigeben“', fI.indexOf('Abbrechen')>=0 && fI.indexOf('✅ Freigeben')>=0 && fI.indexOf('Ablehnen')<0 && fI.indexOf('disabled')<0, fI);
pruef('§2 c) Vorbelegung aus der Postfach-Karte: Projekt P', HF29.zu.thema && HF29.zu.thema.projekt==='Projekt P' && HF29.zu.thema.abteilung===null, JSON.stringify(HF29.zu.thema));
HF29.zu.thema={ projekt:null, abteilung:null }; var okLeer=hf29ZuordnenGo();
pruef('§2 d) DFM-Infokarte ohne Projekt und Abteilung: nicht freigegeben, keine Karte', okLeer===false && !(S.meta.postfachKarten||{})['pf-info'] && _toasts.indexOf('Thema fehlt — Projekt oder Abteilung wählen')>=0);
HF29.zu.thema={ projekt:null, abteilung:'Vertrieb' }; var okI=hf29ZuordnenGo(); var mI=(S.meta.postfachKarten||{})['pf-info'], kI=mI ? S.karten.filter(function(x){ return x.id===mI.karteId; })[0] : null;
var blockI=(S.tagesketten||[]).some(function(c){ return c && c.art==='block' && (c.karten||[]).indexOf(kI && kI.id)>=0; });
pruef('§2 e) Freigeben: Infokarte angelegt, Abteilung Vertrieb, ohne Projekt, Fälligkeit leer, in keinem Block', okI===true && !!kI && istInfoKarte(kI) && kI.abteilung==='Vertrieb' && !kI.projekt && kI.faelligkeit===null && !blockI && HF29.zu===null, JSON.stringify(kI && { art:kI.art, abteilung:kI.abteilung, projekt:kI.projekt, faelligkeit:kI.faelligkeit, blockI:blockI }));
pf('pf-info2', 'Aufgabe: Info mit Deadline\n- Kartenart: info\n- Familie: DFM\n- Abteilung: Vertrieb\n- Deadline: '+in5.slice(8,10)+'.'+in5.slice(5,7)+'.'+in5.slice(0,4));
hf29Zuordnen(null, { modus:'freigabe', pfId:'pf-info2' }); var okI2=hf29ZuordnenGo(); var mI2=(S.meta.postfachKarten||{})['pf-info2'], kI2=mI2 ? S.karten.filter(function(x){ return x.id===mI2.karteId; })[0] : null;
pruef('§2 f) Infokarte mit Deadline: Fälligkeit = Deadline der Postfach-Karte', okI2===true && !!kI2 && kI2.faelligkeit===in5, JSON.stringify(kI2 && kI2.faelligkeit));
pf('pf-aufgabe', 'Aufgabe: Normale Aufgabe\n- Kartenart: aufgabe\n- Familie: DFM\n- Projekt: Projekt P\n- Block: fokus1 · 10:00');
hf29Zuordnen(null, { modus:'freigabe', pfId:'pf-aufgabe' }); var hA=hf29ZuordnenHtml(), fA=hf29ZuordnenFussHtml();
pruef('§2 g) Aufgabe: Blatt wie bisher mit Blöcken und „Ablehnen“', !hf32IstInfoFreigabe(HF29.zu) && hA.indexOf('data-hf29ziel')>=0 && fA.indexOf('Ablehnen')>=0 && hA.indexOf('data-hf32thema')<0);
closeSheet(); HF29.zu=null;

// ══ §3 · Suche ══
S.karten=S.karten.filter(function(k){ return !/^s3-/.test(k.id); });
karte('s3-a1', 'S3 A überfällig Prio 2', { faelligkeit:vor3, prio:2 }); karte('s3-a2', 'S3 B überfällig Prio 5', { faelligkeit:vor3, prio:5 });
karte('s3-a3', 'S3 C heute ohne Prio', { faelligkeit:heute }); karte('s3-a4', 'S3 D heute Prio 4', { faelligkeit:heute, prio:4 });
karte('s3-a5', 'S3 E Zukunft Prio 1', { faelligkeit:in5, prio:1 }); karte('s3-a6', 'S3 F ohne Datum Prio 5', { faelligkeit:null, prio:5 });
karte('s3-a7', 'S3 G wartet', { faelligkeit:heute, prio:3, wartetAuf:'Lieferant', wartetSeit:heute });
karte('s3-i1', 'S3 Info', { art:'info', faelligkeit:null });
karte('s3-e1', 'S3 heute erledigt', { status:'erledigt', tagId:tid, letzteBearbeitung:heute+'T09:00:00' });
karte('s3-e2', 'S3 früher erledigt', { status:'erledigt', tagId:vor3+'-1', faelligkeit:vor3, letzteBearbeitung:vor3+'T15:00:00', abschluesse:[{ ts:vor3+'T15:00:00' }] });
saveKarten();
var L0=hf32SucheListe('').map(function(o){ return o.k.id; }).filter(function(id){ return /^s3-/.test(id); });
pruef('§3 a) ohne Eingabe: Aufgaben nach Deadline und Prio, dann Infokarte, dann heute erledigt; früher Erledigtes nicht', JSON.stringify(L0)===JSON.stringify(['s3-a2','s3-a1','s3-a4','s3-a7','s3-a3','s3-a5','s3-a6','s3-i1','s3-e1']), JSON.stringify(L0));
var L1=hf32SucheListe('S3').map(function(o){ return o.k.id+(o.opt && o.opt.erl ? ':erl' : ''); });
pruef('§3 b) mit Eingabe: dieselbe Reihenfolge, danach früher erledigt, erledigte mit {erl:true}', JSON.stringify(L1)===JSON.stringify(['s3-a2','s3-a1','s3-a4','s3-a7','s3-a3','s3-a5','s3-a6','s3-i1','s3-e1:erl','s3-e2:erl']), JSON.stringify(L1));
S.ui.suFrage=''; renderSuche(); var h0=el('suBody').innerHTML;
pruef('§3 c) ohne Eingabe: Aktionsleiste oben, „＋ Karte erstellen“ unten, keine Schnellauswahl, keine Gruppen, keine Sortier-Auswahl', h0.indexOf('data-f7akt=')>=0 && h0.indexOf('data-f7neukarte')>=0 && h0.indexOf('data-f7platz')<0 && h0.indexOf('data-f7gruppe')<0 && h0.indexOf('kl-grk')<0 && h0.indexOf('kl-sort')<0 && h0.indexOf('data-klliste')<0 && h0.indexOf('data-klkarte="s3-a2"')>=0);
S.ui.suFrage='S3'; renderSuche(); var h1=el('suBody').innerHTML; S.ui.suFrage='';
pruef('§3 d) mit Eingabe: flache Liste ohne Gruppenköpfe, „＋ Karte erstellen“ unten', h1.indexOf('kl-grk')<0 && h1.indexOf('data-klgruppe')<0 && h1.indexOf('data-f7neukarte')>=0 && h1.indexOf('data-klkarte="s3-e2"')>=0 && h1.indexOf('data-klkarte="s3-e2"')>h1.indexOf('data-klkarte="s3-e1"'));
pruef('§3 Quelle: renderSuche31 bleibt als abgelöste Fassung, f7SucheStartHtml ruft f7AktionenHtml', src.indexOf('const renderSuche31=renderSuche;')>=0 && /function f7SucheStartHtml\(\)\{\n  const q=f7Schnellplaetze\(\), gr=f7Gruppen\(\);\n  let h=f7AktionenHtml\(\);/.test(src));

// ══ §4 · Version ══
pruef('§4 App 4.5.11 · Build 2026-12-01-71 · sw.js Cache fokus4-v4.5.11-1', APP_VERSION==='4.5.11' && APP_BUILD==='2026-12-01-71' && /const CACHE = 'fokus4-v4\.5\.11-1'/.test(readFile('sw.js')));
suiteEnde('Hotfix 32 · Farbtöpfe, Freigabe von Infokarten, Suche (4.5.10)');
