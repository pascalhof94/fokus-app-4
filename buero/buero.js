/* ══════════════════════════════════════════════════════════════════════
   Büro-App Stufe 1 (03.12.2026) · Entwurfsstand auf dem Zweig buero-app-stufe1
   Grundlage: Wissen_Context b73400a1 „Büro-App (virtuelles Büro) · Definition“, Gesamtdokument 261202 (Abschnitte 02, 03, 04, 08, 09).
   Läuft nach buero/laden.js: die Funktionen der Fokus App (index.html, Einstieg „buero“) und bausteine/gemeinsam.js sind geladen.
   Stufe 1: kein Tracking, keine Führung. Die Büro-App liest den Stand des führenden Geräts nur (GET /api/app/stand) und hält ihn im Speicher;
   sie schreibt nur Entscheidungen und Chat-Nachrichten über die Werkzeuge des Dienstes (FSLive.senden mit sofort, wie Gelesen-Meldungen).
   ══════════════════════════════════════════════════════════════════════ */
'use strict';

const BUERO_VERSION = '0.1.0';   // Stufe 1 · Etappe 1
const BUERO_ZIEL_STANDARD = 'https://localhost:9444';   // Stufe 1: Test-Dienst der Büro-App (focussystem_buero); in den Einstellungen änderbar
const BU = { stand:null, standFehler:'', standTs:0, laedt:false };

function buEsc(s){ return esc(s); }
function buLies(k, standard){ try{ const v=localStorage.getItem(PREFIX+'buero_'+k); return v==null ? standard : JSON.parse(v); }catch(e){ return standard; } }
function buSchreib(k, v){ try{ localStorage.setItem(PREFIX+'buero_'+k, JSON.stringify(v)); }catch(e){} }

/* ── Start ───────────────────────────────────────────────────────────── */
function bueroStart(){
  try{ document.title='Büro'; }catch(e){}
  // Schreibwege: die Büro-App führt in Stufe 1 nie. Ihre Schreibvorgänge (Entscheidungen, Chat) gehen wie die Gelesen-Meldungen
  // ohne Führungsregel sofort an den Dienst (Hotfix 31 §4.4); der Spiegel der gemeinsamen Schlüssel bleibt beim führenden Gerät.
  const senden0=FSLive.senden;
  FSLive.senden=function(werkzeug, args, opt){ return senden0(werkzeug, args, Object.assign({}, opt||{}, { sofort:true })); };
  try{ if(!localStorage.getItem(PREFIX+'fslive_adresse')) FSLive.adresseSetzen(BUERO_ZIEL_STANDARD); }catch(e){}
  // Eigener Service Worker (sw-buero.js, scope ./buero, Caches buero1-…); der Worker der Fokus App bleibt unberührt
  try{ if('serviceWorker' in navigator && location.protocol.indexOf('http')===0) navigator.serviceWorker.register('./sw-buero.js', { scope:'./buero' }).catch(()=>{}); }catch(e){}
  DB.laden().catch(()=>{}).then(()=>{
    try{ const ui=DB.get('ui', null); if(ui && typeof ui==='object') Object.assign(S.ui, ui); }catch(e){}
    const l=el('bueroLaden'), a=el('bueroApp'); if(l) l.hidden=true; if(a) a.hidden=false;
    buKlicksBinden();
    buZeichnen();
    buStandLaden();
  });
}

/* ── Stand des führenden Geräts nur lesen (GET /api/app/stand?ab=0), im Speicher halten ── */
const BU_STAND_SCHLUESSEL=['karten','unteraufgaben','stapel','ordner','gruppen','vorlagen','settings','tag','historie','routinenGruppen','tagesketten','belohnung','meta'];
async function buStandLaden(){
  if(BU.laedt || !FSLive.gekoppelt()){ buZeichnen(); return; }
  BU.laedt=true;
  try{
    const d=await FSLive.appLesen('stand?ab=0');
    const s=(d && d.schluessel) || {};
    BU_STAND_SCHLUESSEL.forEach(k=>{ if(!Object.prototype.hasOwnProperty.call(s, k) || s[k]==null) return; S[k]=(k==='settings') ? settingsMerge(s[k]) : (k==='meta' ? Object.assign({ wohlstand:0, seeded:false }, s[k]) : s[k]); });
    BU.stand={ fuehrend:d ? d.fuehrend : null, standNr:d ? d.stand_nr : 0, karten:(S.karten||[]).length };
    BU.standFehler=''; BU.standTs=Date.now();
  }catch(e){ BU.standFehler=(e && e.message) || 'Fehler'; }
  BU.laedt=false; buZeichnen();
}

/* ── Zeichnen ────────────────────────────────────────────────────────── */
function buZustandText(){ const z=FSLive.zustand(); return { grau:'nicht gekoppelt', rot:'Dienst nicht erreichbar', gelb:'sendet …', gruen:'verbunden' }[z] || z; }
function buZeichnen(){
  const a=el('bueroApp'); if(!a) return;
  const z=FSLive.zustand();
  a.innerHTML='<div class="bu-start"><div class="bu-kopf"><img src="buero/icon.svg" alt="" width="40" height="40"><div><b>Büro</b><small>Stufe 1 · Entwurfsstand · '+buEsc(BUERO_VERSION)+'</small></div>'+
    '<button type="button" class="bu-ein" data-bueinst="1" aria-label="Einstellungen">⚙︎</button></div>'+
    '<div class="bu-zeile"><span class="bu-punkt '+z+'"></span>'+buEsc(buZustandText())+' · '+buEsc(FSLive.adresse())+'</div>'+
    '<div class="bu-zeile">'+(BU.stand ? 'Stand gelesen: '+BU.stand.karten+' Karten · führend '+buEsc(String(BU.stand.fuehrend||'—').slice(0,16)) : (BU.standFehler ? 'Stand: '+buEsc(BU.standFehler) : (BU.laedt ? 'Stand wird gelesen …' : 'Stand noch nicht gelesen')))+'</div></div>';
}

/* ── Einstellungen: Ziel des Dienstes (konfigurierbar) und Kopplung über dieselbe Funktion wie die Fokus App ── */
function buEinstellungen(){
  const h='<div class="field"><label>Adresse des Dienstes</label><input type="text" id="buAdresse" value="'+buEsc(FSLive.adresse())+'" autocapitalize="off" autocorrect="off" spellcheck="false"></div>'+
    '<p class="d">Stufe 1: Test-Dienst '+buEsc(BUERO_ZIEL_STANDARD)+' gegen focussystem_buero. Gerät '+buEsc(String(FSLive.geraet()).slice(0,8))+'… · '+buEsc(buZustandText())+'</p>';
  openSheet('⚙︎ Büro · Verbindung', h, '<button class="btn" data-buadresse="1" style="flex:1">Adresse speichern</button>'+(FSLive.gekoppelt() ? '' : '<button class="btn prim" data-bukoppeln="1" style="flex:1">Koppeln</button>'));
}

function buKlicksBinden(){
  document.addEventListener('click', e=>{
    const t=e.target; if(!t || !t.closest) return;
    if(t.closest('[data-bueinst]')){ buEinstellungen(); return; }
    if(t.closest('[data-buadresse]')){ try{ FSLive.adresseSetzen(el('buAdresse').value); toast('Adresse gespeichert'); closeSheet(); buStandLaden(); }catch(x){ toast(String(x.message||x)); } return; }
    if(t.closest('[data-bukoppeln]')){ Promise.resolve(FSLive.koppeln()).then(()=>{ closeSheet(); buStandLaden(); }); return; }
  });
}
