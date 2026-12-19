(function(){
  var root = document.documentElement;
  var btn = document.getElementById('themeBtn');
  if (btn) btn.addEventListener('click', function(){
    var t = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = t;
    try { localStorage.setItem('psTheme', t); } catch(e){}
  });
  var bar = document.getElementById('progress');
  var top = document.getElementById('totop');
  var prose = document.querySelector('.prose');
  function onScroll(){
    var y = window.scrollY || 0;
    if (top) top.classList.toggle('show', y > 600);
    if (bar && prose){
      var r = prose.getBoundingClientRect();
      var total = prose.offsetHeight - window.innerHeight * 0.6;
      var done = Math.min(1, Math.max(0, -r.top / (total || 1)));
      bar.style.width = (done * 100) + '%';
    }
  }
  window.addEventListener('scroll', onScroll, {passive:true}); onScroll();
  if (top) top.addEventListener('click', function(){ window.scrollTo({top:0, behavior:'smooth'}); });
  // 목차 현재 위치 표시
  var links = document.querySelectorAll('.toc a');
  if (links.length && 'IntersectionObserver' in window){
    var map = {};
    links.forEach(function(a){ map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if (e.isIntersecting){ links.forEach(function(a){ a.classList.remove('on'); }); var a = map[e.target.id]; if (a) a.classList.add('on'); }
      });
    }, {rootMargin:'0px 0px -70% 0px'});
    Object.keys(map).forEach(function(id){ var el = document.getElementById(id); if (el) io.observe(el); });
  }
})();
