(function(){
  var $ = function(id){ return document.getElementById(id); };
  var HANGUL = /[\uAC00-\uD7A3]/;
  function v(id){ var e = $(id); return e ? e.value.trim() : ''; }
  function escH(s){ return s.replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function parseAuthors(){
    return v('c_authors').split(/\n+/).map(function(l){ return l.trim(); }).filter(Boolean).map(function(l){
      if (HANGUL.test(l)) return {ko:true, full:l.replace(/\s*,\s*/, '')};
      var last, first;
      if (l.indexOf(',') > -1){ var p = l.split(','); last = p[0].trim(); first = p.slice(1).join(' ').trim(); }
      else { var w = l.split(/\s+/); last = w.pop(); first = w.join(' '); }
      return {ko:false, last:last, first:first};
    });
  }
  function initials(first){
    return first.split(/\s+/).filter(Boolean).map(function(part){
      return part.split('-').map(function(h){ return h.charAt(0).toUpperCase() + '.'; }).join('-');
    }).join(' ');
  }
  function apaName(a){ return a.ko ? a.full : (a.last + (a.first ? ', ' + initials(a.first) : '')); }
  function apaAuthors(as){
    if (!as.length) return '';
    var ko = as.every(function(a){ return a.ko; });
    var n = as.map(apaName);
    if (ko) return n.join(', ');
    if (n.length === 1) return n[0];
    if (n.length <= 20) return n.slice(0, -1).join(', ') + ', & ' + n[n.length-1];
    return n.slice(0, 19).join(', ') + ', . . . ' + n[n.length-1];
  }
  function mlaAuthors(as){
    if (!as.length) return '';
    var f = function(a, inv){ return a.ko ? a.full : (inv ? a.last + (a.first ? ', ' + a.first : '') : (a.first ? a.first + ' ' : '') + a.last); };
    if (as.length === 1) return f(as[0], true);
    if (as.length === 2) return f(as[0], true) + ', and ' + f(as[1], false);
    return f(as[0], true) + ', et al';
  }
  function inText(as, year, style){
    if (!as.length) return '';
    var nm = function(a){ return a.ko ? a.full : a.last; };
    var ko = as[0].ko;
    if (style === 'apa'){
      var s;
      if (as.length === 1) s = nm(as[0]);
      else if (as.length === 2) s = ko ? nm(as[0]) + ', ' + nm(as[1]) : nm(as[0]) + ' & ' + nm(as[1]);
      else s = nm(as[0]) + (ko ? ' 외' : ' et al.');
      return '(' + s + ', ' + (year || 'n.d.') + ')';
    }
    if (as.length === 1) return '(' + nm(as[0]) + ')';
    if (as.length === 2) return '(' + nm(as[0]) + (ko ? ', ' : ' and ') + nm(as[1]) + ')';
    return '(' + nm(as[0]) + (ko ? ' 외' : ' et al.') + ')';
  }
  function doi(){
    var d = v('c_doi'); if (!d) return '';
    if (/^https?:\/\//i.test(d) && !/doi\.org/i.test(d)) return d;
    d = d.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').replace(/^doi:\s*/i, '');
    return 'https://doi.org/' + d;
  }
  function end(s){ s = s.trim(); return /[.?!]$/.test(s) ? s : s + '.'; }
  function I(s){ return s ? '<i>' + escH(s) + '</i>' : ''; }
  var MONTH_EN = ['Jan.','Feb.','Mar.','Apr.','May','June','July','Aug.','Sept.','Oct.','Nov.','Dec.'];
  function mlaDate(d){ if (!d) return ''; var p = d.split('-'); if (p.length < 3) return d; return parseInt(p[2],10) + ' ' + MONTH_EN[parseInt(p[1],10)-1] + ' ' + p[0]; }
  function build(){
    var t = v('c_type'), as = parseAuthors(), y = v('c_year'), title = v('c_title'), cont = v('c_container'),
        vol = v('c_vol'), iss = v('c_issue'), pg = v('c_pages').replace(/-/g, '–'), pub = v('c_publisher'), ed = v('c_edition'),
        deg = v('c_degree'), uni = v('c_uni'), url = v('c_url'), acc = v('c_accessed'), D = doi();
    var A = apaAuthors(as), M = mlaAuthors(as), link = D || url, apa = '', mla = '';
    var apaHead = (A ? end(A) + ' ' : '') + '(' + (y || 'n.d.') + '). ';
    if (t === 'journal'){
      apa = apaHead + escH(end(title)) + ' ' + I(cont) + (vol ? ', ' + I(vol) : '') + (iss ? '(' + escH(iss) + ')' : '') + (pg ? ', ' + escH(pg) : '') + '.' + (link ? ' ' + escH(link) : '');
      mla = (M ? escH(end(M)) + ' ' : '') + '“' + escH(end(title)) + '” ' + I(cont) + (vol ? ', vol. ' + escH(vol) : '') + (iss ? ', no. ' + escH(iss) : '') + (y ? ', ' + escH(y) : '') + (pg ? ', pp. ' + escH(pg) : '') + '.' + (link ? ' ' + escH(link.replace(/^https:\/\//,'')) + '.' : '');
    } else if (t === 'book'){
      apa = apaHead + I(title) + (ed ? ' (' + escH(ed) + ')' : '') + '. ' + (pub ? escH(end(pub)) : '') + (link ? ' ' + escH(link) : '');
      mla = (M ? escH(end(M)) + ' ' : '') + I(title) + '. ' + (ed ? escH(ed) + ', ' : '') + (pub ? escH(pub) + ', ' : '') + escH(y) + '.';
    } else if (t === 'thesis'){
      var ko = HANGUL.test(title);
      var degLabel = ko ? deg : ({'박사학위논문':'Doctoral dissertation','석사학위논문':"Master's thesis"}[deg] || deg);
      apa = apaHead + I(title) + ' [' + escH(degLabel) + (uni ? ', ' + escH(uni) : '') + ']. ' + (cont ? escH(end(cont)) : '') + (link ? ' ' + escH(link) : '');
      var mdeg = ko ? deg : ({'박사학위논문':'PhD dissertation','석사학위논문':'MA thesis'}[deg] || deg);
      mla = (M ? escH(end(M)) + ' ' : '') + I(title) + '. ' + escH(y) + '. ' + (uni ? escH(uni) + ', ' : '') + escH(mdeg) + '.';
    } else {
      apa = (A ? end(A) + ' ' : (cont ? escH(end(cont)) + ' ' : '')) + '(' + (y || 'n.d.') + '). ' + I(title) + '. ' + (A && cont ? escH(end(cont)) + ' ' : '') + escH(url || D);
      mla = (M ? escH(end(M)) + ' ' : '') + '“' + escH(end(title)) + '” ' + I(cont) + (y ? ', ' + escH(y) : '') + (url ? ', ' + escH(url.replace(/^https?:\/\//,'')) : '') + '.' + (acc ? ' Accessed ' + mlaDate(acc) + '.' : '');
    }
    if (!title && !as.length){ apa = mla = ''; }
    $('out_apa').innerHTML = apa; $('out_mla').innerHTML = mla;
    $('out_apa_in').textContent = inText(as, y, 'apa'); $('out_mla_in').textContent = inText(as, y, 'mla') + (pg && as.length ? '  ※ MLA는 인용한 쪽수를 이름 뒤에 붙입니다. 예: (Kim 125)' : '');
    var warn = [];
    if (!as.length) warn.push('저자를 입력하세요.'); if (!title) warn.push('제목을 입력하세요.'); if (!y) warn.push('연도가 없으면 APA는 n.d.로 표기됩니다.');
    $('c_warn').textContent = warn.join(' ');
  }
  function toggle(){
    var t = v('c_type');
    document.querySelectorAll('[data-for]').forEach(function(el){ el.hidden = el.dataset.for.split(' ').indexOf(t) < 0; });
    var lab = {journal:'학술지명', book:'(사용 안 함)', thesis:'수록 DB(예: RISS)', web:'사이트·기관명'}[t];
    $('l_container').textContent = lab; build();
  }
  document.querySelectorAll('#citeForm input, #citeForm textarea, #citeForm select').forEach(function(el){ el.addEventListener('input', build); });
  $('c_type').addEventListener('change', toggle);
  document.querySelectorAll('[data-copy]').forEach(function(b){
    b.addEventListener('click', function(){
      var el = $(b.dataset.copy), html = el.innerHTML, text = el.textContent;
      var done = function(){ var o = b.textContent; b.textContent = '복사됨'; setTimeout(function(){ b.textContent = o; }, 1400); };
      if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write){
        navigator.clipboard.write([new ClipboardItem({'text/html': new Blob([html], {type:'text/html'}), 'text/plain': new Blob([text], {type:'text/plain'})})]).then(done, function(){ navigator.clipboard.writeText(text).then(done); });
      } else if (navigator.clipboard){ navigator.clipboard.writeText(text).then(done); }
    });
  });
  $('c_sample').addEventListener('click', function(){
    $('c_type').value = 'journal'; $('c_authors').value = 'Kim, Minji\nLee, Jihoon'; $('c_year').value = '2024';
    $('c_title').value = 'Smartphone dependence and sleep quality in adolescents'; $('c_container').value = 'Journal of Adolescent Health';
    $('c_vol').value = '74'; $('c_issue').value = '2'; $('c_pages').value = '123-130'; $('c_doi').value = '10.1000/example.2024.001'; toggle();
  });
  toggle();
})();
