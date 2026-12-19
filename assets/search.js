(function(){
  var box = document.getElementById('sq'), out = document.getElementById('sres'), info = document.getElementById('sinfo');
  var data = null;
  function esc(s){ return s.replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function hl(s, ts){ var r = esc(s); ts.forEach(function(t){ if (!t) return; var re = new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'); r = r.replace(re, function(m){ return '<mark>' + m + '</mark>'; }); }); return r; }
  function run(){
    var q = box.value.trim(); var ts = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!ts.length){ out.innerHTML = ''; info.textContent = '사이트 이름, 기능, 상황(예: 무료 원문, 학위논문, 인용)을 입력해 보세요.'; return; }
    var res = [];
    data.forEach(function(d){
      var T = d.t.toLowerCase(), K = (d.k + ' ' + d.d).toLowerCase(), X = d.x.toLowerCase(), sc = 0, all = true;
      ts.forEach(function(t){ var s = 0; if (T.indexOf(t) > -1) s += 10; if (K.indexOf(t) > -1) s += 4; if (X.indexOf(t) > -1) s += 1; if (!s) all = false; sc += s; });
      if (all && sc) res.push([sc + (d.p || 0), d]);
    });
    res.sort(function(a, b){ return b[0] - a[0]; });
    info.textContent = '“' + q + '” 검색 결과 ' + res.length + '건';
    out.innerHTML = res.slice(0, 40).map(function(r){ var d = r[1];
      return '<li><a href="' + d.u + '"><small>' + esc(d.k) + '</small><b>' + hl(d.t, ts) + '</b><span>' + hl(d.d, ts) + '</span></a></li>'; }).join('') ||
      '<li class="none">결과가 없습니다. 단어를 줄이거나 다른 표현(예: 영어 이름, 한글 이름)으로 검색해 보세요. <a href="/#catalog">전체 카탈로그</a>에서 찾아볼 수도 있습니다.</li>';
  }
  fetch('/assets/search-index.json').then(function(r){ return r.json(); }).then(function(j){
    data = j; var q = new URLSearchParams(location.search).get('q') || ''; box.value = q; run();
    box.addEventListener('input', function(){ run(); history.replaceState(null, '', box.value ? '?q=' + encodeURIComponent(box.value) : location.pathname); });
  });
})();
