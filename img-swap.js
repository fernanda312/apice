(function(){
  function merge(){['IMG','MEDIA'].forEach(function(v){var p=window[v+'_PARTS'];if(p){window[v]=window[v]||{};Object.keys(p).forEach(function(k){window[v][k]=p[k].join('');});}});}
  function M(){return window.IMG||window.__IMG||null;}
  function dataUriToBlob(u){var p=u.split(','),m=p[0].match(/:(.*?);/)[1],b=atob(p[1]),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new Blob([a],{type:m});}
  var origFetch=window.fetch.bind(window);
  window.fetch=function(u,o){var s=String(u&&u.url||u);var key=s.replace(/^\.?\//,'');
    if(window.MEDIA&&MEDIA[key])return Promise.resolve(new Response(dataUriToBlob(MEDIA[key])));
    var m=M();if(m&&m[key]&&String(m[key]).startsWith('data:'))return Promise.resolve(new Response(dataUriToBlob(m[key])));
    return origFetch(u,o);};
  function sw(el){var m=M();if(!m||!el.getAttribute)return;var s=el.getAttribute('src');
    if(s&&m[s]&&s!==m[s])el.src=m[s];
    var p=el.getAttribute('poster');if(p&&m[p])el.poster=m[p];
    if(el.tagName==='VIDEO'&&s&&window.MEDIA&&MEDIA[s])el.src=MEDIA[s];}
  function scan(){merge();document.querySelectorAll('img[src],video').forEach(sw);}
  new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src','poster']});
  document.addEventListener('DOMContentLoaded',scan);scan();
  /* hero primeiro: o resto das imagens carrega depois, sem travar a abertura */
  var lazy=(window.__IMG_LAZY||[]).slice(),started=false;
  function next(){if(!lazy.length){scan();return;}
    var s=document.createElement('script');s.src=lazy.shift();
    s.onload=s.onerror=function(){scan();next();};
    document.head.appendChild(s);}
  function start(){if(started)return;started=true;next();}
  if(document.readyState==='complete')setTimeout(start,350);
  else window.addEventListener('load',function(){setTimeout(start,350);});
  ['pointerdown','scroll','touchstart'].forEach(function(ev){
    window.addEventListener(ev,start,{once:true,passive:true});});
  setTimeout(start,4000);
})();
