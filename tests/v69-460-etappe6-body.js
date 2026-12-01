/* Suite 6.9 · 4.6.0 Etappe 6: Reihenfolge der Gruppen, Kurzfassung je Modul, standardmäßig zugeklappte Module, Gesamtpunkte, Auslastung, Spiel getrennt benannt,
   Flow „neu“, P/h mit Ziel-Tempo, System unverändert, ohne Akku-Satz. Aufruf: jsc tests/v69-460-etappe6.js */
var _toasts=[]; toast=function(m){ _toasts.push(String(m)); }; haptik=function(){};
fsliveStumm(); var K=testTag(); S.ui.statGruppeZu={1:false,2:false,3:false,4:false,5:false,6:false}; S.ui.kz6Auf={};
renderStatistikBody(); var h=el('statistikBody').innerHTML;
pruef('Gruppen in der Reihenfolge Heute · Leistung und Geld · Belastung und Erholung · Aufgaben und Routinen · Spiel · System',
  ['1 · Heute','2 · Leistung und Geld','3 · Belastung und Erholung','4 · Aufgaben und Routinen','5 · Spiel','6 · System'].every(function(t,i,a){ return h.indexOf(t)>=0 && (i===0 || h.indexOf(a[i-1])<h.indexOf(t)); }));
pruef('Module Gesamtpunkte und Auslastung neu', F6_GRUPPEN[1].ids.indexOf('gesamtpunkte')>=0 && F6_GRUPPEN[2].ids.indexOf('auslastung')>=0);
['stundenleiter','matrixHeute','readiness','routinen'].forEach(function(id){ pruef('standardmäßig zu: '+id, kz6Auf(id)===false && h.indexOf('kz6 zu" data-stmodul="'+id+'"')>=0); });
pruef('zugeklappt mit Kurzfassung', (h.match(/class="kz6-kurz"/g)||[]).length>=4);
pruef('System unverändert (ohne Hülle)', h.indexOf('data-kz6auf="claude"')<0);
var F=analyseFenster();
pruef('Gesamtpunkte gestapelt mit Ziel und Ø', /<svg/.test(kz6GesamtpunkteHtml(F)) && /Ø Zeitraum ohne heute/.test(kz6GesamtpunkteHtml(F)));
pruef('Auslastung Plan und Ist', /Plan/.test(kz6AuslastungHtml(F)) && /Ist/.test(kz6AuslastungHtml(F)));
pruef('Spiel: Rang, Tempo-Stufe, Outfit getrennt', /Rang/.test(kz6SpielHtml(F,'alle')) && /Tempo-Stufe/.test(kz6SpielHtml(F,'alle')) && /Outfit-Stufe/.test(kz6SpielHtml(F,'alle')));
pruef('Flow zählt „neu“', !/rein oben/.test(f6Flow(F,'alle')));
pruef('P/h mit Ziel-Tempo', f6Leistung(F,'alle').indexOf('nötig ≈')<0);
pruef('Erholung mit Ziel der Gruppe (120 Min. Startwert)', f6ErholungZielMin()===120);
pruef('Kurzfassung Spiel', /Rang/.test(kz6Kurz('spiel', F, 'alle')));
pruef('Formel-Datei 1.2.0', KZ().VERSION==='1.2.0' && KZ().MODULE_KURZFASSUNG.indexOf('readiness')>=0);
pruef('Akku-Satz entfällt', heuteGehtMehrHtml ? String(heuteGehtMehrHtml()).indexOf('Der Akku reicht')<0 : true);
suiteEnde('v69 · 4.6.0 Etappe 6');
