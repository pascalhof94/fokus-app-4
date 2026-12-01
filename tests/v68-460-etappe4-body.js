/* Suite 6.8 · 4.6.0 Etappe 4: §1 Formel-Datei eingebettet und genutzt (Last, ACWR immer heute, Monotonie, Schlafschuld, P/h, Prognose C); §2 Ziele aus einer
   Quelle; §3 Erholung nur über die Statistik-Gruppe; §4 Akku nur messen; §5 keine Tagesbilanz aus der App; §6 Farbpunkte; §7 Schlafschuld-Reset; §8 Formate;
   §9 altes Statistik-Gerüst im Archiv. Aufruf: jsc tests/v68-460-etappe4.js */
var _toasts=[]; toast=function(m){ _toasts.push(String(m)); }; haptik=function(){};
fsliveStumm(); var src=readFile('index.html');
var K=testTag(); var heute=heuteApp(), tid=aktuelleTagId();

// §1 Formel-Datei
pruef('§1 Kennzahlen eingebettet, Version 1.2.0 (Etappe 6)', KZ() && KZ().VERSION==='1.2.0' && /kennzahlen\.js · eingebettete Kopie/.test(src));
pruef('§1 Quelle ohne Dienst: eingebettet', KZ46.quelle==='eingebettet');
pruef('§1 Archiv der alten Rechnungen', typeof ARCHIV_460_E4.anLast==='function' && typeof ARCHIV_460_E4.f4Monotonie==='function' && typeof ARCHIV_460_E4.tagesprognose43==='function');
// Testtage: drei Tage Historie mit Buchungen (Arbeit 1000 P, Erholung 300 P über die Gruppe)
var kA=S.karten.find(function(k){ return k.domain==='dfm'; }) || S.karten[0];
var kE={ id:'kz46-erh', titel:'ADHS-Erholung', domain:'privat', status:'offen', statistikGruppe:'Erholung', art:'routine', std42:true }; S.karten.push(kE);
[1,2,3].forEach(function(i){ var d=anVorTage(heute,i), t='t46-'+i; S.historie.push({ tagId:t, datum:d, startTs:d+'T06:00:00.000Z', endeTs:d+'T22:00:00.000Z', punkteBilanz:1300, luecke:false });
  S.intraday.push({ ts:d+'T10:00:00.000Z', tagId:t, kartenId:kA.id, typ:'timer', minuten:60, punkte:1000, domaene:'dfm' });
  S.intraday.push({ ts:d+'T12:00:00.000Z', tagId:t, kartenId:kE.id, typ:'timer', minuten:90, punkte:300, domaene:'privat' }); });
KZ46.cache.key=null;
pruef('§1 Tageslast = Buchungen ohne Erholung', kz46Tageslast(anVorTage(heute,1))===1000, kz46Tageslast(anVorTage(heute,1)));
pruef('§1 anLast/e4Tageslast lesen dieselbe Last', anLast({ datum:anVorTage(heute,2) }, 'alle')===1000 && e4Tageslast({ datum:anVorTage(heute,2) })===1000);
pruef('§1 ACWR immer heute (zu wenige Tage → leer)', acwrHeuteWert()===null);
pruef('§1 P/h der Formel-Datei je Tag', tagesRateDetail(anVorTage(heute,1), 'dfm').rate===1000);
var t43=tagesprognose43(); pruef('§1 Prognose Variante C', t43.variante==='C');
pruef('§1 Schlafschuld aus der Formel-Datei (keine Nacht → 0, fehlende Nächte gezählt)', schlafZustand().schuldStd===0 && schlafZustand().schuldFehlend>=1);
// §2 Ziele
pruef('§2 Werktag-Ziele aus ziele() (Startwerte §5.1)', zielTag('dfm','2026-12-01')===5830 && zielTag('privat','2026-12-01')===2950);
pruef('§2 privatZielDynamisch entfällt (liest das Gruppenziel)', privatZielDynamisch('2026-12-01')===2950);
// §3 Erholung
pruef('§3 Erholung über die Gruppe', kz46IstErholung(kE) && !kz46IstErholung(kA) && erholungsKarte(kE));
pruef('§3 Erholungspunkte des Tags nur aus der Gruppe', e4ErholungPunkteTag('t46-1')===300, e4ErholungPunkteTag('t46-1'));
pruef('§3 Schlaf ist nie Erholung', !kz46IstErholung({ rolle:'schlafen', statistikGruppe:'Erholung' }));
// §4 Akku
S.meta.akkuMessungen46=[{ ts:jetztIso(), tagId:tid, akku:62, kid:null }];
pruef('§4 akkuLive = letzte Messung ohne Drift', akkuLive()===62);
pruef('§4 Reichweite entfällt', akkuReichweite()==='–');
pruef('§4 Regler im Abschluss-Dialog', /Wo stehe ich\?/.test(kz46AkkuReglerHtml({ akku46:60 })));
// §5 Tagesbilanz
pruef('§5 f11TagesbilanzSenden sendet nicht', (function(){ var n=0, alt=FSLive.senden; FSLive.senden=function(){ n++; return Promise.resolve({}); }; f11TagesbilanzSenden({ datum:heute }); FSLive.senden=alt; return n===0; })());
// §6 Farbpunkte
pruef('§6 Farbpunkte = Minuten × Schwelle ÷ 60', Math.round(kz46Farbpunkte('t46-1', null))===Math.round(150*leistungsSchwelle(kz46TempoStufe('t46-1'))/60));
pruef('§6 e4FarbeTag ohne Aufteilung', e4FarbeTag('t46-1').warm===0 && e4FarbeTag('t46-1').farbpunkte>0);
// §7 Reset
pruef('§7 Schlaf-Bereich mit Knopf', /data-kz46reset/.test(kz46SchlafHtml()));
// §8 Formate
pruef('§8 fmtProzent', fmtProzent(55.6)==='56 %' && fmtProzent(null)==='—');
pruef('§8 hMin → fmtDauer', hMin(145)==='2 Std. 25 Min.' && tZeitKurz(45)==='45 Min.');
pruef('§8 fmtUhrX ohne Selbstaufruf', fmtUhrX(8.75)==='08:45 Uhr');
pruef('§8 k43Uhr mit „Uhr“', /Uhr$/.test(k43Uhr('2026-12-01T07:44:00.000Z')));
pruef('§8 keine Beschriftung „Schlafschuld 7 Tage“', src.indexOf('Schlafschuld 7 Tage')<0);
// §9 Archiv
pruef('§9 altes Gerüst im Archiv am Skriptende', src.indexOf('ARCHIV · abgelöst durch F6, 4.6.0')>src.indexOf('function updateCheck') && typeof stmTag==='function');
suiteEnde('v68 · 4.6.0 Etappe 4');
