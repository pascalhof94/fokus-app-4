/* Suite 6.7 · Hotfix 32.1 (Auftrag 261201 Hotfix 32.1): §1 Farbe füllt den Topf bis zur Fassung, Tank erst, wenn alle Töpfe der offenen Farben voll sind;
   §2 linke Spalte nur mit der Aktionsleiste; §3 früher erledigte Routinen in der Suche durchgestrichen; §4 Version 4.5.11. Aufruf: jsc tests/v67-hotfix32-1.js */
var _toasts=[]; toast=function(m){ _toasts.push(String(m)); }; haptik=function(){}; var confirm=function(){ return true; };
fsliveStumm(); var src=readFile('index.html');
uuid=function(){ return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c){ var r=Math.random()*16|0; return (c==='x' ? r : (r&3|8)).toString(16); }); };
var K=testTag(); S.ui.spezial=null; seiteZeigen('fokus'); var heute=heuteApp(), vor3=anVorTage(heute, 3), tid=aktuelleTagId();
S.meta.karten43=null; S.meta.migrationen=[]; migrationKarten43(); S.fokus={ laeuft:false };

// ══ §1 · Farbtöpfe ══ Kulisse 1 im Cache: Feld 1 Farbe 0 (472 P, Fassung 566), Felder 2 und 3 Farbe 1 (79 und 80 P, Fassung 96)
_kul[1]={ json:{ felder:[{ feld:1, farbe:0, anteil:0 }, { feld:2, farbe:1, anteil:0 }, { feld:3, farbe:1, anteil:0 }], farben:[{ hex:'#7a4a22' }, { hex:'#2a4a7a' }] }, laedt:false,
  punkte:{ 1:472, 2:79, 3:80 }, farbeVon:{ 1:0, 2:1, 3:1 }, maxP:472, hex:['#7a4a22','#2a4a7a'], namen:['Braun','Blau'], topFarben:['#7a4a22','#2a4a7a'] };
function farbStand(gefaerbt, zufluss, toepfe){ var A=ausmalState(); A.kulisse=1; A.gefaerbt=gefaerbt.slice();
  A.toepfe=(toepfe||[{farbe:0,punkte:300},{farbe:0,punkte:250},{farbe:null,punkte:0},{farbe:null,punkte:0},{farbe:null,punkte:0}]).map(function(t){ return Object.assign({}, t); });
  A.aktiverTopf=0; A.stationFarbe=0; A.tank=0; A.verteilt=Math.floor(ausmalW())-zufluss; return A; }
function p(A){ return A.toepfe.map(function(t){ return [t.farbe, Math.round(t.punkte)]; }); }
var Aa=farbStand([2,3], 400); ausmalVerteilen();
pruef('§1 a) nur Farbe 0 offen, Zufluss 400: Topf 0 über 472 bis zur Fassung 566, dann Topf 1 derselben Farbe bis 384; kein Tank; Countdown „✓ malbar“', JSON.stringify(p(Aa).slice(0,2))==='[[0,566],[0,384]]' && Math.round(Aa.tank)===0 && topfCountdown().text==='✓ malbar', JSON.stringify([p(Aa), Aa.tank, topfCountdown().text]));
var Ab=farbStand([], 1000); ausmalVerteilen();
pruef('§1 b) Farbe 0 und 1 offen, Zufluss 1.000: Farbe 0 in Topf 0 und 1 bis 566, dann Farbe 1 in einen leeren Topf bis zur Fassung 96, Rest 322 in den Tank', JSON.stringify(p(Ab).slice(0,3))==='[[0,566],[0,566],[1,96]]' && Ab.toepfe[3].farbe===null && Math.round(Ab.tank)===322, JSON.stringify([p(Ab), Ab.tank]));
var Ac=farbStand([1], 300); ausmalVerteilen();
pruef('§1 c) Farbe 0 ohne offene Felder: bekommt nichts (Töpfe 300 und 250 bleiben), nicht unter den offenen Farben; Farbe 1 bis 96, Rest 204 in den Tank', JSON.stringify(p(Ac).slice(0,3))==='[[0,300],[0,250],[1,96]]' && Math.round(Ac.tank)===204 && !offeneFarben().some(function(f){ return f.i===0; }), JSON.stringify([p(Ac), Ac.tank]));
var Ad=farbStand([], 200, [{farbe:0,punkte:566},{farbe:0,punkte:566},{farbe:1,punkte:96},{farbe:1,punkte:96},{farbe:0,punkte:566}]); ausmalVerteilen();
pruef('§1 d) alle Töpfe voll: Rest 200 in den Tank', Math.round(Ad.tank)===200 && JSON.stringify(p(Ad))==='[[0,566],[0,566],[1,96],[1,96],[0,566]]', JSON.stringify([p(Ad), Ad.tank]));
var Ae=farbStand([], 300, [{farbe:0,punkte:566},{farbe:null,punkte:0},{farbe:null,punkte:0},{farbe:null,punkte:0},{farbe:null,punkte:0}]); Ae.stationFarbe=0; ausmalVerteilen();
pruef('§1 e) gedeckte Farbe mit vollem Topf belegt keinen leeren Topf: Farbe 1 bekommt einen Topf bis 96, Rest 204 in den Tank', JSON.stringify(p(Ae).slice(0,2))==='[[0,566],[1,96]]' && Ae.toepfe[2].farbe===null && Math.round(Ae.tank)===204, JSON.stringify([p(Ae), Ae.tank]));
pruef('§1 Quelle: ausmalVerteilen32, stationSichern32, topfCountdown32 bleiben als abgelöste Fassungen stehen', src.indexOf('const ausmalVerteilen32=ausmalVerteilen;')>=0 && src.indexOf('const stationSichern32=stationSichern;')>=0 && src.indexOf('const topfCountdown32=topfCountdown;')>=0);

// ══ §2 · linke Spalte ══
pruef('§2 f9Rendern: linke Spalte nur f7AktionenHtml; Gruppen-Tipp setzt S.ui.suGruppe nicht mehr', src.indexOf("try{ L.innerHTML=f7AktionenHtml(); }")>=0 && src.indexOf("try{ L.innerHTML=f7SucheStartHtml(); }")<0 && src.indexOf("if((z=d('data-f7gruppe'))){ haptik(6);")>=0 && src.indexOf("if((z=d('data-f7gruppe'))){ S.ui.suGruppe=")<0);

// ══ §3 · Suche: früher erledigte Routinen durchgestrichen ══
function karte(id, titel, extra){ var k=Object.assign(neueKarte({ titel:titel, domain:'privat' }), { id:id, status:'offen', std42:true, art:'routine', rhythmus:{ typ:'taeglich' }, sollMin:5, matrixFeld:'werkzeug', belastung:0 }, extra||{}); S.karten.push(k); return k; }
karte('s321-r1', 'S321 Routine früher erledigt', { status:'erledigt', tagId:vor3+'-1', faelligkeit:vor3, letzteBearbeitung:vor3+'T07:00:00', abschluesse:[{ ts:vor3+'T07:00:00' }] });
karte('s321-a1', 'S321 Aufgabe früher erledigt', { art:'aufgabe', rhythmus:null, status:'erledigt', tagId:vor3+'-1', faelligkeit:vor3, letzteBearbeitung:vor3+'T08:00:00', abschluesse:[{ ts:vor3+'T08:00:00' }] });
saveKarten();
var L=hf32SucheListe('S321'), lr=L.filter(function(o){ return o.k.id==='s321-r1'; })[0], la=L.filter(function(o){ return o.k.id==='s321-a1'; })[0];
pruef('§3 a) mit Eingabe: früher erledigte Routine mit {erl:true, durch:true}; erledigte Aufgabe ohne durch (durchgestrichen über fertig)', !!lr && lr.opt.erl===true && lr.opt.durch===true && !!la && la.opt.erl===true && !la.opt.durch, JSON.stringify([lr && lr.opt, la && la.opt]));
var zr=kartenZeileHtml(lr.k, lr.opt), zn=kartenZeileHtml(lr.k, { erl:true });
pruef('§3 b) Kartenzeile: Klasse durch nur mit der Option, sonst unverändert', /class="kl-z[^"]* durch"/.test(zr) && zn.indexOf(' durch"')<0 && zn===kartenZeileHtml(lr.k, { erl:true }), zr.slice(0, 80));
pruef('§3 Quelle: CSS .kl-z.durch .kl-titel durchgestrichen', src.indexOf('.kl-z.durch .kl-titel{color:#9a9ca2;text-decoration:line-through}')>=0);

// ══ §4 · Version ══
pruef('§4 App 4.5.11 · Build 2026-12-01-71 · sw.js Cache fokus4-v4.5.11-1', APP_VERSION==='4.5.11' && APP_BUILD==='2026-12-01-71' && /const CACHE = 'fokus4-v4\.5\.11-1'/.test(readFile('sw.js')));
suiteEnde('Hotfix 32.1 · Farbe bis zur Fassung, linke Spalte, früher erledigte Routinen (4.5.11)');
