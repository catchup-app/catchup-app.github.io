(function(){
var root=document.documentElement;
function isRu(){return root.classList.contains('ru')}
function mark(){document.querySelectorAll('.langsw button').forEach(function(x){x.classList.toggle('on',(x.dataset.l==='ru')===isRu())})}
document.querySelectorAll('.langsw button').forEach(function(b){b.addEventListener('click',function(){
  var ru=b.dataset.l==='ru';root.classList.toggle('ru',ru);root.lang=ru?'ru':'en';try{localStorage.setItem('lang',b.dataset.l)}catch(e){}mark();rebuild()})});
mark();

/* logo letters hop on hover, like on the main page */
var bw=document.querySelector('header .brand .bw');
if(bw){var last=bw.lastElementChild;document.querySelector('header .brand').addEventListener('mouseenter',function(){bw.classList.remove('play');void bw.offsetWidth;bw.classList.add('play')});
 last.addEventListener('animationend',function(){bw.classList.remove('play')})}

/* "On this page": the current section (h2) and its subsections (h3); on pages without h3 — all h2 */
var toc=document.querySelector('.toc ul'),tocFor=null;
function visible(el){return el.offsetParent!==null}
function txt(h){return h.innerText.trim()}
function heads(sel){return [].filter.call(document.querySelectorAll(sel),visible)}
function current(sel){var cur=null;heads(sel).forEach(function(h){if(h.getBoundingClientRect().top<140)cur=h});return cur}
function buildToc(force){if(!toc)return;
 var h2s=heads('article h2[id]'),hasSub=heads('article h3[id]').length>0,sec=hasSub?(current('article h2[id]')||h2s[0]):null,key=sec?sec.id:'all';
 if(!force&&key===tocFor)return;tocFor=key;toc.innerHTML='';
 var list=[];
 if(!sec)list=h2s;else{list.push(sec);for(var n=sec.nextElementSibling;n&&n.tagName!=='H2';n=n.nextElementSibling){if(n.tagName==='H3'&&n.id&&visible(n))list.push(n)}}
 list.forEach(function(h){var li=document.createElement('li');if(h.tagName==='H3')li.className='sub';var a=document.createElement('a');a.href='#'+h.id;a.textContent=txt(h);li.appendChild(a);toc.appendChild(li)})}
function spy(){buildToc(false);var c3=current('article h2[id],article h3[id]'),c2=current('article h2[id]');
 if(toc)toc.querySelectorAll('a').forEach(function(a){a.classList.toggle('on',!!c3&&a.getAttribute('href')==='#'+c3.id)});
 document.querySelectorAll('.side a[href^="#"]').forEach(function(a){a.classList.toggle('on',!!c2&&a.getAttribute('href')==='#'+c2.id)})}
function rebuild(){tocFor=null;spy()}
addEventListener('scroll',spy,{passive:true});rebuild();
/* in-page links: our own short scroll that re-aims every frame, so late layout changes can't make it stop short */
var reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches,anim=0;
function goTo(id,push){var el=document.getElementById(id);if(!el)return;cancelAnimationFrame(anim);
 var off=84,start=scrollY,t0=performance.now(),dur=reduceMotion?0:420;
 function target(){return Math.max(0,Math.min(el.getBoundingClientRect().top+scrollY-off,document.documentElement.scrollHeight-innerHeight))}
 if(push)history.pushState(null,'','#'+id);
 (function step(now){var k=dur?Math.min(1,(now-t0)/dur):1,e=1-Math.pow(1-k,3);scrollTo(0,start+(target()-start)*e);
  if(k<1)anim=requestAnimationFrame(step);else{scrollTo(0,target());spy()}})(t0)}
document.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(!a||e.button||e.ctrlKey||e.metaKey||e.shiftKey)return;
 var id=decodeURIComponent(a.getAttribute('href').slice(1));if(!id||!document.getElementById(id))return;e.preventDefault();goTo(id,true)});
addEventListener('popstate',function(){if(location.hash)goTo(decodeURIComponent(location.hash.slice(1)),false)});

/* release info: the newest installer for every download button, and the release notes page */
var box=document.getElementById('releases');
fetch('https://api.github.com/repos/Lskate/CatchUp/releases?per_page=100').then(function(r){return r.ok?r.json():[]}).then(function(rs){
 rs=rs.filter(function(r){return !r.draft});
 var latest=rs[0];if(latest){var setup=(latest.assets||[]).find(function(a){return /Setup\.exe$/i.test(a.name)});
  if(setup)document.querySelectorAll('a.dl').forEach(function(a){a.href=setup.browser_download_url})}
 if(!box)return;
 if(!rs.length){box.innerHTML='<p class="loading"><a href="https://github.com/Lskate/CatchUp/releases">GitHub Releases</a></p>';return}
 box.innerHTML=rs.map(function(r,i){var d=new Date(r.published_at);
  var date=d.toLocaleDateString(isRu()?'ru-RU':'en-US',{year:'numeric',month:'long',day:'numeric'});
  var id='v'+r.tag_name.replace(/^v/,'').replace(/\./g,'-');
  return '<section class="rel"><div class="meta"><h2 id="'+id+'">'+esc(r.tag_name.replace(/^v/,''))+'</h2>'+(i===0?'<span class="tag">latest</span>':'')+(r.prerelease?'<span class="tag">pre-release</span>':'')+
   '<time datetime="'+r.published_at+'">'+date+'</time> · <a href="'+r.html_url+'">GitHub</a></div>'+md(stripTitle(r.body||''))+'</section>'}).join('');
 rebuild();
}).catch(function(){if(box)box.innerHTML='<p class="loading"><a href="https://github.com/Lskate/CatchUp/releases">GitHub Releases</a></p>'});

function esc(s){return s.replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function stripTitle(s){return s.replace(/^\s*##\s+CatchUp[^\n]*\n/,'')}
/* tiny Markdown for release notes: headings, lists, bold, code, links, fenced code, rules */
function inline(s){s=esc(s);
 s=s.replace(/`([^`]+)`/g,'<code>$1</code>');
 s=s.replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>');
 s=s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,'<a href="$2">$1</a>');
 return s}
function md(src){var out=[],lines=src.replace(/\r/g,'').split('\n'),i=0,list=false,para=[];
 function flush(){if(para.length){out.push('<p>'+inline(para.join(' '))+'</p>');para=[]}}
 function endList(){if(list){out.push('</ul>');list=false}}
 for(;i<lines.length;i++){var l=lines[i];
  if(/^```/.test(l)){flush();endList();var code=[];for(i++;i<lines.length&&!/^```/.test(lines[i]);i++)code.push(lines[i]);out.push('<pre>'+esc(code.join('\n'))+'</pre>');continue}
  var h=l.match(/^(#{2,4})\s+(.*)/);if(h){flush();endList();var n=Math.min(4,h[1].length+1);out.push('<h'+n+'>'+inline(h[2])+'</h'+n+'>');continue}
  if(/^\s*---+\s*$/.test(l)){flush();endList();out.push('<hr>');continue}
  var li=l.match(/^\s*[-*]\s+(.*)/);if(li){flush();if(!list){out.push('<ul>');list=true}out.push('<li>'+inline(li[1])+'</li>');continue}
  if(!l.trim()){flush();endList();continue}
  endList();para.push(l.trim())}
 flush();endList();return out.join('')}
})();
