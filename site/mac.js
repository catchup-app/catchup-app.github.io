/* macOS download buttons (a.mac).
   Until the first CatchUp-mac release with CatchUp-mac.dmg exists they stay greyed out with "Coming soon".
   They turn on by themselves as soon as GitHub reports that release. To turn them on by hand, set READY=true. */
(function(){
var READY=false;
var DMG='https://github.com/Lskate/CatchUp-mac/releases/latest/download/CatchUp-mac.dmg';
var p=(navigator.userAgentData&&navigator.userAgentData.platform)||navigator.platform||'';
var isMac=/mac/i.test(p)&&!(navigator.maxTouchPoints>1); // iPad reports MacIntel too
var html=document.documentElement;
if(isMac)html.classList.add('os-mac');
function on(){
 html.classList.add('mac-ready');
 document.querySelectorAll('a.mac').forEach(function(a){a.href=DMG;a.removeAttribute('aria-disabled');a.removeAttribute('tabindex')});
 if(!isMac)return;
 /* a Mac visitor: the single header button downloads the dmg, and in pairs the Mac button comes first and is the main one */
 document.querySelectorAll('a.hdl').forEach(function(a){a.classList.remove('dl');a.href=DMG});
 document.querySelectorAll('.dlrow').forEach(function(r){var m=r.querySelector('a.mac'),w=r.querySelector('a.dl');if(!m||!w)return;
  r.insertBefore(m,w);m.classList.remove('light');w.classList.add('light')});
}
function check(){
 if(READY){on();return}
 fetch('https://api.github.com/repos/Lskate/CatchUp-mac/releases/latest').then(function(r){return r.ok?r.json():null}).then(function(r){
  if(r&&(r.assets||[]).some(function(a){return a.name==='CatchUp-mac.dmg'}))on();
 }).catch(function(){});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',check);else check();
})();
