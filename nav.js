(function(){var b=document.querySelector('.sb-menu'),d=document.getElementById('sb-drop');if(!b||!d)return;
b.addEventListener('click',function(){b.setAttribute('aria-expanded',d.classList.toggle('open'))});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&d.classList.contains('open')){d.classList.remove('open');b.setAttribute('aria-expanded','false');b.focus()}})})();
// Where the visitor came from (?utm_source=badge), kept for this tab and passed on to the console at sign-up.
(function(){var s=new URLSearchParams(location.search).get('utm_source')||'',ok=/^[a-z0-9-]{1,32}$/;
try{if(ok.test(s))sessionStorage.setItem('src',s);else s=sessionStorage.getItem('src')||''}catch(e){}
if(ok.test(s))document.querySelectorAll('a[href="https://console.embra.cloud/"]').forEach(function(a){a.href+='?utm_source='+s})})();
