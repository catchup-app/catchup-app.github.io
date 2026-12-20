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
 /* the pixel font has no ⌥ / ⇧, so they are drawn as pixel glyphs in the same style */
 function px(rows,label){var w=rows[0].length,h=rows.length,r='';
  rows.forEach(function(s,y){for(var x=0;x<w;x++)if(s[x]==='#')r+='<rect x="'+x+'" y="'+y+'" width="1.02" height="1.02"/>'});
  return '<svg class="mkg" role="img" aria-label="'+label+'" viewBox="0 0 '+w+' '+h+'" style="height:.6em;width:'+(.6*w/h)+'em;fill:currentColor;vertical-align:baseline;margin:0 .06em" shape-rendering="crispEdges">'+r+'</svg>'}
 var OPT=px(['###..####','...#.....','...#.....','....#....','....#....','.....#...','.....####'],'Option'),
     SHIFT=px(['...#...','..#.#..','.#...#.','##...##','..#.#..','..#.#..','..###..'],'Shift');
 document.querySelectorAll('.hk').forEach(function(e){var t=e.textContent;
  if(t==='Alt+Shift+R')e.innerHTML=OPT+SHIFT+'R';else if(t==='Alt+Q')e.innerHTML=OPT+'Q';else if(t==='Alt')e.innerHTML=OPT});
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
