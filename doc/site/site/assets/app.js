(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // ---------------------------------------------------------------- thème & menu mobile
  $('.theme-btn').addEventListener('click', function () {
    var root = document.documentElement;
    var dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
  });
  $('.menu-btn').addEventListener('click', function () { document.body.classList.toggle('nav-open'); });
  $('main').addEventListener('click', function () { document.body.classList.remove('nav-open'); });

  // Garder la position de défilement du sommaire, sinon centrer la page courante
  var sidebar = $('.sidebar');
  var saved = sessionStorage.getItem('sidebar-scroll');
  var cur = $('.tree a.current');
  if (cur) {
    var top = cur.offsetTop;
    if (saved !== null && top > +saved + 40 && top < +saved + sidebar.clientHeight - 80) sidebar.scrollTop = +saved;
    else sidebar.scrollTop = top - sidebar.clientHeight / 3;
  } else if (saved !== null) sidebar.scrollTop = +saved;
  window.addEventListener('pagehide', function () { sessionStorage.setItem('sidebar-scroll', sidebar.scrollTop); });

  // Mise en évidence de la section courante dans la table des matières
  var tocLinks = $$('.tree .toc a');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var targets = tocLinks.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); }).filter(Boolean);
    var onScroll = function () {
      var y = window.scrollY + 120, active = null;
      targets.forEach(function (t) { if (t.offsetTop <= y) active = t; });
      tocLinks.forEach(function (a) { a.classList.toggle('active', active && a.getAttribute('href') === '#' + active.id); });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Ancre introuvable (ex. #document-fragment vs #documentfragment) : approximation
  if (location.hash && !document.getElementById(decodeURIComponent(location.hash.slice(1)))) {
    var want = decodeURIComponent(location.hash.slice(1)).toLowerCase().replace(/[^a-z0-9]/g, '');
    var hit = $$('[id]').filter(function (el) { return el.id.toLowerCase().replace(/[^a-z0-9]/g, '') === want; })[0];
    if (hit) hit.scrollIntoView();
  }

  // ---------------------------------------------------------------- blocs de code
  var runId = 0, outputs = {};

  window.addEventListener('message', function (e) {
    var d = e.data;
    if (!d || d.__jsinfo === undefined || !outputs[d.__jsinfo]) return;
    var line = document.createElement('div');
    if (d.t === 'error') line.className = 'err';
    else if (d.t === 'warn') line.className = 'warn';
    line.textContent = d.a.join(' ');
    outputs[d.__jsinfo].appendChild(line);
  });

  var HOOK = function (id) {
    return '<script>(function(){var id=' + id + ';' +
      'function f(v){try{if(typeof v==="string")return v;if(v instanceof Error)return String(v);' +
      'if(typeof v==="function"||typeof v==="symbol"||typeof v==="bigint")return String(v)+(typeof v==="bigint"?"n":"");if(v===undefined)return"undefined";' +
      'if(v instanceof Map)return"Map("+v.size+") "+JSON.stringify([...v]);if(v instanceof Set)return"Set("+v.size+") "+JSON.stringify([...v]);' +
      'var s=JSON.stringify(v);return s===undefined?String(v):s}catch(e){return String(v)}}' +
      'function s(t,a){try{parent.postMessage({__jsinfo:id,t:t,a:[].map.call(a,f)},"*")}catch(e){}}' +
      '["log","info","warn","error","debug"].forEach(function(k){var o=console[k];console[k]=function(){s(k,arguments);o.apply(console,arguments)}});' +
      'window.addEventListener("error",function(e){s("error",["Erreur : "+e.message])});' +
      'window.addEventListener("unhandledrejection",function(e){var r=e.reason;s("error",["Erreur (promesse) : "+(r&&r.message||r)])});' +
      '})()<\/script>';
  };

  function codeOf(block) { return $('code', block).textContent; }

  function runJs(block) {
    var old = $('iframe.runner', block); if (old) old.remove();
    var out = $('.out', block);
    out.textContent = '';
    var id = ++runId; outputs[id] = out;
    var code = codeOf(block).replace(/<\/script/gi, '<\\/script');
    var type = /^\s*(import|export)\s/m.test(code) ? ' type="module"' : '';
    var f = document.createElement('iframe');
    f.className = 'runner';
    f.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden';
    f.srcdoc = '<!DOCTYPE html><meta charset="utf-8">' + HOOK(id) + '<script' + type + '>' + code + '<\/script>';
    block.appendChild(f);
    setTimeout(function () {
      if (!out.childNodes.length) out.innerHTML = '<span class="hint">(exécuté — pas de sortie console)</span>';
    }, 1500);
  }

  function runHtml(block) {
    var f = $('iframe.result', block);
    if (!f) {
      f = document.createElement('iframe');
      f.className = 'result';
      f.style.height = (block.dataset.height || 150) + 'px';
      block.insertBefore(f, $('.out', block));
    }
    var out = $('.out', block);
    out.textContent = '';
    var id = ++runId; outputs[id] = out;
    var html = codeOf(block);
    f.srcdoc = HOOK(id) + html;
  }

  function btn(label, cls, fn) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = label; if (cls) b.className = cls;
    b.addEventListener('click', fn);
    return b;
  }

  $$('.code').forEach(function (block) {
    var tools = document.createElement('div');
    tools.className = 'tools';
    var out = document.createElement('div');
    out.className = 'out';
    block.appendChild(out);
    if (block.hasAttribute('data-run')) {
      var isHtml = block.dataset.lang === 'html';
      tools.appendChild(btn('▶ Exécuter', 'run', function () { isHtml ? runHtml(block) : runJs(block); }));
      if (isHtml) tools.appendChild(btn('↗', '', function () {
        var w = window.open('', '_blank');
        if (w) { w.document.write(codeOf(block)); w.document.close(); }
      }));
    }
    tools.appendChild(btn('Copier', '', function (e) {
      var b = e.currentTarget, text = codeOf(block);
      var done = function () { b.textContent = 'Copié ✓'; setTimeout(function () { b.textContent = 'Copier'; }, 1200); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback);
      else fallback();
      function fallback() {
        var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta);
        ta.select(); document.execCommand('copy'); ta.remove(); done();
      }
    }));
    block.insertBefore(tools, block.firstChild);
    if (block.hasAttribute('data-autorun')) runHtml(block);
  });

  // [demo] d'un exercice : exécute le bloc « demo » de la solution sans la dévoiler
  $$('.demo-btn').forEach(function (b) {
    var task = b.closest('.task');
    var block = task && ($('.solution .code[data-demo]', task) || $('.solution .code[data-run]', task));
    if (!block) { b.parentNode.remove(); return; }
    b.addEventListener('click', function () { block.dataset.lang === 'html' ? runHtml(block) : runJs(block); });
  });

  // ---------------------------------------------------------------- onglets [codetabs]
  $$('.codetabs').forEach(function (ct) {
    var buttons = $$('.tabs button', ct), panes = $$(':scope > .pane', ct);
    buttons.forEach(function (b, i) {
      b.addEventListener('click', function () {
        buttons.forEach(function (x, j) { x.classList.toggle('active', i === j); panes[j].classList.toggle('active', i === j); });
      });
    });
  });

  // ---------------------------------------------------------------- navigation clavier
  document.addEventListener('keydown', function (e) {
    var t = e.target;
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    if (e.key === '/') { e.preventDefault(); input.focus(); return; }
    var link = e.key === 'ArrowLeft' ? $('.pager .prev') : e.key === 'ArrowRight' ? $('.pager .next') : null;
    if (link) location.href = link.href;
  });

  // ---------------------------------------------------------------- recherche
  var input = $('.search input'), box = $('.search .results'), loaded = false, sel = -1;
  var norm = function (s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  var escH = function (s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  function load(cb) {
    if (loaded) return cb();
    var s = document.createElement('script');
    s.src = 'assets/search-index.js';
    s.onload = function () {
      window.SEARCH_INDEX.forEach(function (d) { d.nt = norm(d.t); d.nx = norm(d.x); });
      loaded = true; cb();
    };
    document.head.appendChild(s);
  }

  function snippet(d, terms) {
    var i = d.nx.indexOf(terms[0]);
    if (i < 0) return escH(d.x.slice(0, 140)) + (d.x.length > 140 ? '…' : '');
    var start = Math.max(0, i - 60), text = d.x.slice(start, start + 180);
    var nt = norm(text), html = '', pos = 0, re = new RegExp(terms.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|'), 'g'), m;
    while ((m = re.exec(nt))) {
      if (!m[0].length) { re.lastIndex++; continue; }
      html += escH(text.slice(pos, m.index)) + '<em>' + escH(text.slice(m.index, m.index + m[0].length)) + '</em>';
      pos = m.index + m[0].length;
    }
    return (start ? '…' : '') + html + escH(text.slice(pos)) + '…';
  }

  function doSearch() {
    var q = norm(input.value.trim());
    sel = -1;
    if (q.length < 2) { box.hidden = true; return; }
    var terms = q.split(/\s+/).filter(Boolean);
    var res = [];
    window.SEARCH_INDEX.forEach(function (d) {
      var score = 0;
      for (var i = 0; i < terms.length; i++) {
        var t = terms[i], inT = d.nt.indexOf(t) >= 0, inX = d.nx.indexOf(t) >= 0;
        if (!inT && !inX) return;
        if (inT) score += d.nt === q ? 100 : d.nt.indexOf(t) === 0 ? 30 : 20;
        if (inX) score += Math.min(10, d.nx.split(t).length - 1);
      }
      if (d.nt.indexOf(q) >= 0) score += 30;
      res.push({ d: d, s: score });
    });
    res.sort(function (a, b) { return b.s - a.s; });
    box.innerHTML = res.length ? res.slice(0, 40).map(function (r) {
      return '<a href="' + r.d.u + '"><b>' + escH(r.d.t) + '</b>' + (r.d.p ? '<small>' + escH(r.d.p) + '</small>' : '') +
        '<span class="snip">' + snippet(r.d, terms) + '</span></a>';
    }).join('') : '<div class="empty">Aucun résultat</div>';
    box.hidden = false;
  }

  input.addEventListener('focus', function () { load(function () { if (input.value) doSearch(); }); });
  input.addEventListener('input', function () { load(doSearch); });
  input.addEventListener('keydown', function (e) {
    var items = $$('a', box);
    if (e.key === 'Escape') { box.hidden = true; input.blur(); return; }
    if (!items.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items.forEach(function (a, i) { a.classList.toggle('sel', i === sel); });
      items[sel].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      location.href = items[Math.max(sel, 0)].href;
    }
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.search')) box.hidden = true; });
})();
