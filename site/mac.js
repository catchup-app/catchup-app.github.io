/* macOS download buttons (a.mac).
   Until the first CatchUp-mac release with CatchUp-mac.dmg exists they stay greyed out with "Coming soon".
   They turn on by themselves as soon as GitHub reports that release. To turn them on by hand, set READY=true. */
(function(){
var READY=true;
var DMG='https://github.com/Lskate/CatchUp-mac/releases/latest/download/CatchUp-mac.dmg';
var p=(navigator.userAgentData&&navigator.userAgentData.platform)||navigator.platform||'';
var isMac=/mac/i.test(p)&&!(navigator.maxTouchPoints>1); // iPad reports MacIntel too
var html=document.documentElement;
if(isMac){
 html.classList.add('os-mac');
 /* the same hotkeys on a Mac use Option instead of Alt; marked with .hk on the home page */
 document.querySelectorAll('.hk').forEach(function(e){e.textContent=e.textContent.replace('Alt+Shift+R','Option+Shift+R').replace('Alt+Q','Option+Q').replace(/^Alt$/,'Option')});
}
function on(){
 html.classList.add('mac-ready');
 document.querySelectorAll('a.mac').forEach(function(a){a.href=DMG;a.removeAttribute('aria-disabled');a.removeAttribute('tabindex')});
 if(!isMac)return;
 /* a Mac visitor: the single header button downloads the dmg. The colours stay the same for everyone:
    Windows red, macOS white (the owner's choice) */
 document.querySelectorAll('a.hdl').forEach(function(a){a.classList.remove('dl');a.href=DMG});
}
function check(){
 if(READY){on();return}
 fetch('https://api.github.com/repos/Lskate/CatchUp-mac/releases/latest').then(function(r){return r.ok?r.json():null}).then(function(r){
  if(r&&(r.assets||[]).some(function(a){return a.name==='CatchUp-mac.dmg'}))on();
 }).catch(function(){});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',check);else check();
})();
