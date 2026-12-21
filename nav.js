(function(){var b=document.querySelector('.sb-menu'),d=document.getElementById('sb-drop');if(!b||!d)return;
b.addEventListener('click',function(){b.setAttribute('aria-expanded',d.classList.toggle('open'))});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&d.classList.contains('open')){d.classList.remove('open');b.setAttribute('aria-expanded','false');b.focus()}})})();
