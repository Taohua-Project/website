(function () {
  'use strict';

  var LANGS = ['zh', 'en', 'fr', 'es', 'ru', 'ar', 'ko', 'ja'];
  var LANG_KEY = 'taohua-lang';
  var LANG_META = {
    zh: { name: '中文', flag: 'cn' },
    en: { name: 'English', flag: 'gb' },
    fr: { name: 'Français', flag: 'fr' },
    es: { name: 'Español', flag: 'es' },
    ru: { name: 'Русский', flag: 'ru' },
    ar: { name: 'العربية', flag: 'sa' },
    ja: { name: '日本語', flag: 'jp' },
    ko: { name: '한국어', flag: 'kr' }
  };

  var OG_LOCALE = {
    zh: 'zh_CN', en: 'en_US', fr: 'fr_FR', es: 'es_ES',
    ru: 'ru_RU', ar: 'ar_AR', ja: 'ja_JP', ko: 'ko_KR'
  };

  /* ---------- 语言 ---------- */
  function resolveLang() {
    try {
      var q = new URLSearchParams(location.search).get('lang');
      if (q && LANGS.indexOf(q) >= 0) return q;
    } catch (e) {}
    try {
      var l = localStorage.getItem(LANG_KEY);
      if (l && LANGS.indexOf(l) >= 0) return l;
    } catch (e) {}
    return 'zh';
  }

  function dictOf(lang) {
    return (window.I18N && window.I18N[lang]) || {};
  }

  function applyLang(lang) {
    var dict = dictOf(lang);
    document.querySelectorAll('[data-t]:not(meta)').forEach(function (el) {
      var k = el.getAttribute('data-t');
      if (dict[k]) el.textContent = dict[k];
    });
    document.querySelectorAll('meta[data-t]').forEach(function (el) {
      var k = el.getAttribute('data-t');
      if (dict[k]) el.setAttribute('content', dict[k]);
    });
    document.querySelectorAll('[data-h]').forEach(function (el) {
      var k = el.getAttribute('data-h');
      if (dict[k]) el.innerHTML = dict[k];
    });
    document.documentElement.lang = (lang === 'zh') ? 'zh-CN' : lang;
    document.documentElement.dir = (lang === 'ar') ? 'rtl' : 'ltr';
    var banner = document.getElementById('mtBanner');
    if (banner) banner.hidden = (lang === 'zh');
    var ogLocale = document.getElementById('ogLocale');
    if (ogLocale) ogLocale.setAttribute('content', OG_LOCALE[lang] || 'zh_CN');
  }

  function flagUrl(code) { return 'https://flagcdn.com/w40/' + code + '.png'; }

  function buildLangSelect(lang) {
    var host = document.getElementById('lang');
    if (!host || host.tagName !== 'DIV') return;
    host.classList.add('lang-select');
    host.innerHTML = '';
    var meta = LANG_META[lang] || LANG_META.zh;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'lang-toggle';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.innerHTML = '<img class="lang-flag" src="' + flagUrl(meta.flag) + '" alt=""><span class="lang-label">' + meta.name + '</span><svg class="lang-caret" width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 4l3 3 3-3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var menu = document.createElement('ul');
    menu.className = 'lang-menu';
    LANGS.forEach(function (l) {
      var li = document.createElement('li');
      if (l === lang) li.className = 'on';
      li.setAttribute('role', 'option');
      li.innerHTML = '<img src="' + flagUrl(LANG_META[l].flag) + '" alt=""><span>' + LANG_META[l].name + '</span>';
      li.addEventListener('click', function () {
        try { localStorage.setItem(LANG_KEY, l); } catch (e) {}
        location.search = '?lang=' + l;
      });
      menu.appendChild(li);
    });
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      host.classList.toggle('open');
    });
    document.addEventListener('click', function () { host.classList.remove('open'); });
    host.appendChild(btn);
    host.appendChild(menu);
  }

  var LANG = resolveLang();
  try { localStorage.setItem(LANG_KEY, LANG); } catch (e) {}
  applyLang(LANG);
  buildLangSelect(LANG);

  if (LANG !== 'zh') {
    document.querySelectorAll('a[href$=".html"]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (h && h.indexOf('?') === -1 && h.indexOf('://') === -1) {
        a.setAttribute('href', h + '?lang=' + LANG);
      }
    });
  }


  var closeBtn = document.getElementById('mtClose');
  if (closeBtn) {
    closeBtn.addEventListener('click', function () {
      var b = document.getElementById('mtBanner');
      if (b) b.hidden = true;
    });
  }

  /* ---------- 目录导轨 ---------- */
  document.querySelectorAll('.doc[data-toc]').forEach(function (doc) {
    var rail = doc.parentElement.querySelector('.rail-nav');
    if (!rail) return;
    var heads = Array.prototype.slice.call(doc.querySelectorAll('h2'));
    if (!heads.length) return;
    heads.forEach(function (h, i) {
      if (!h.id) h.id = 'sec-' + i;
      var a = document.createElement('a');
      a.href = '#' + h.id;
      a.textContent = h.textContent.trim();
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var y = h.getBoundingClientRect().top + window.pageYOffset - 88;
        window.scrollTo({ top: y, behavior: 'smooth' });
      });
      rail.appendChild(a);
    });
    var items = rail.querySelectorAll('a');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          items.forEach(function (l) {
            l.classList.toggle('on', l.getAttribute('href') === '#' + en.target.id);
          });
        });
      }, { rootMargin: '-92px 0px -68% 0px' });
      heads.forEach(function (h) { io.observe(h); });
    }
  });

  /* ---------- 标记计算器 ---------- */
  var calc = document.getElementById('markCalc');
  if (calc) {
    var dict = dictOf(LANG);
    var vals = {};
    var out = document.getElementById('calcOut');
    var markEl = document.getElementById('calcMark');
    var gradeEl = document.getElementById('calcGrade');
    var dimsEl = document.getElementById('calcDims');
    var discEl = document.getElementById('calcDisc');
    var metaEl = document.getElementById('calcMeta');
    var basisEl = document.getElementById('calcBasis');
    var secValI = document.getElementById('secValI');
    var secValD = document.getElementById('secValD');
    var barI = document.getElementById('barI');
    var barD = document.getElementById('barD');
    var barINum = document.getElementById('barINum');
    var barDNum = document.getElementById('barDNum');
    var recordsEl = document.getElementById('calcRecords');
    var levelName = function (n) { return dict['lv.' + n] || ('AIL-' + n); };
    var dimI = 'I';
    var dimD = 'D';
    var prefix = dict['calc.prefix'] || '桃花';

    function get(dim) {
      var m = 0;
      if (dim === 'i') { m = Math.max(vals.i1 || 0, vals.i2 || 0, vals.i3 || 0); }
      if (dim === 'd') { m = Math.max(vals.d4 || 0, vals.d5 || 0); }
      return m;
    }

    function render() {
      var need = ['i1','i2','i3','d4','d5'];
      var filled = need.filter(function (k) { return vals[k] !== undefined; });
      var i = get('i'), d = get('d');
      if (vals.e6 === 3 && d < 3) d = 3; // 实质性编辑计入起草维度
      var n = Math.max(i, d);
      var mark = prefix + '·AIL-' + n + '｜' + levelName(n);
      if (n > 0) mark += '｜' + dimI + i + '·' + dimD + d;
      markEl.textContent = mark;
      gradeEl.textContent = 'AIL-' + n + ' ' + levelName(n);
      dimsEl.textContent = dimI + i + '·' + dimD + d;
      if (secValI) secValI.textContent = 'I' + i;
      if (secValD) secValD.textContent = 'D' + d;
      if (barI) { barI.style.width = (i / 5 * 100) + '%'; barI.classList.toggle('hi', i >= d && i > 0); }
      if (barD) { barD.style.width = (d / 5 * 100) + '%'; barD.classList.toggle('hi', d >= i && d > 0); }
      if (barINum) barINum.textContent = i;
      if (barDNum) barDNum.textContent = d;
      if (recordsEl) recordsEl.innerHTML = 'PR <b>' + (vals.pr === 1 ? '✓' : '—') + '</b> &nbsp;·&nbsp; HCR <b>' + (vals.hcr === 1 ? '✓' : '—') + '</b>';
      if (basisEl) {
        var basisLabel = dict['ap.calc.basis'] || '综合等级取较高者：';
        var basisRel = i > d ? ('I' + i + ' > D' + d) : (d > i ? ('D' + d + ' > I' + i) : ('I' + i + ' = D' + d));
        basisEl.textContent = basisLabel + basisRel + ' → AIL-' + n;
      }
      var disc;
      if (n === 0) {
        disc = dict['disc.zero'] || '本文未使用生成式人工智能。';
      } else {
        disc = (dict['disc.i'] || '构思与研究I') + i + '；' + (dict['disc.d'] || '起草与成文D') + d + '。';
        if (vals.e6 === 1) disc += (dict['disc.e1'] || '编辑与校验：机械性。');
        if (vals.e6 === 2) disc += (dict['disc.e2'] || '编辑与校验：辅助性。');
        if (vals.e6 === 3) disc += (dict['disc.e3'] || '编辑与校验：实质性生成性（计入起草维度）。');
        disc += (dict['disc.tail'] || '作者完成其余内容。');
      }
      discEl.textContent = disc;
      metaEl.textContent = '<meta name="taohua-ail" content="AIL-' + n + '">\n' +
        '<meta name="taohua-ail-ideation" content="' + i + '">\n' +
        '<meta name="taohua-ail-drafting" content="' + d + '">\n' +
        '<meta name="taohua-pr" content="' + (vals.pr === 1 ? 'true' : 'false') + '">\n' +
        '<meta name="taohua-hcr" content="' + (vals.hcr === 1 ? 'true' : 'false') + '">';
      out.hidden = false;
    }

    calc.querySelectorAll('.calc-options').forEach(function (group) {
      var q = group.getAttribute('data-q');
      var pfx = q.charAt(0) === 'i' ? 'I' : (q.charAt(0) === 'd' ? 'D' : '');
      if (pfx) group.querySelectorAll('button').forEach(function (b) {
        b.setAttribute('data-code', pfx + b.getAttribute('data-v'));
      });
      group.addEventListener('click', function (e) {
        var btn = e.target.closest('button');
        if (!btn) return;
        group.querySelectorAll('button').forEach(function (b) {
          b.classList.toggle('on', b === btn);
        });
        vals[group.getAttribute('data-q')] = parseInt(btn.getAttribute('data-v'), 10);
        render();
      });
    });

    function copyText(text, btn, okText) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          var old = btn.textContent;
          btn.textContent = okText;
          setTimeout(function () { btn.textContent = old; }, 1500);
        });
      }
    }
    var cp = document.getElementById('calcCopy');
    if (cp) cp.addEventListener('click', function () { copyText(markEl.textContent, cp, dict['ap.calc.copied'] || '已复制'); });
    var cpd = document.getElementById('calcCopyDisc');
    if (cpd) cpd.addEventListener('click', function () { copyText(discEl.textContent, cpd, dict['ap.calc.copied'] || '已复制'); });
    var cpm = document.getElementById('calcCopyMeta');
    if (cpm) cpm.addEventListener('click', function () { copyText(metaEl.textContent, cpm, dict['ap.calc.copied'] || '已复制'); });

    var reset = document.getElementById('calcReset');
    if (reset) reset.addEventListener('click', function () {
      vals = {};
      calc.querySelectorAll('.calc-options button').forEach(function (b) { b.classList.remove('on'); });
      out.hidden = true;
    });
  }


  /* ---------- 参与站点徽标（代码生成） ---------- */
  var BADGE_SITE = 'https://taohua.kfdzcoffee.cn';
  var SERIF_STACK = "'Noto Serif SC','Songti SC','Noto Naskh Arabic',SimSun,Georgia,serif";
  var LOGO_DATA = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjAgMTIwIj48ZyB0cmFuc2Zvcm09InJvdGF0ZSgtMTQgNjAgNjApIj48ZyBmaWxsPSIjYzI2MDdkIiBzdHJva2U9IiNmZGYzZjciIHN0cm9rZS13aWR0aD0iMS41Ij48Y2lyY2xlIGN4PSI2MCIgY3k9IjM1LjUiIHI9IjE4LjUiLz48Y2lyY2xlIGN4PSI4My4zIiBjeT0iNTIuNCIgcj0iMTguNSIvPjxjaXJjbGUgY3g9Ijc0LjQiIGN5PSI3OS44IiByPSIxOC41Ii8+PGNpcmNsZSBjeD0iNDUuNiIgY3k9Ijc5LjgiIHI9IjE4LjUiLz48Y2lyY2xlIGN4PSIzNi43IiBjeT0iNTIuNCIgcj0iMTguNSIvPjwvZz48Y2lyY2xlIGN4PSI2MCIgY3k9IjYwIiByPSI5IiBmaWxsPSIjZmRmNmVhIi8+PGcgZmlsbD0iI2RkYTA1NiI+PGNpcmNsZSBjeD0iNjAiIGN5PSI1NS44IiByPSIxLjciLz48Y2lyY2xlIGN4PSI2NC4yIiBjeT0iNTguOSIgcj0iMS43Ii8+PGNpcmNsZSBjeD0iNjIuNiIgY3k9IjYzLjciIHI9IjEuNyIvPjxjaXJjbGUgY3g9IjU3LjQiIGN5PSI2My43IiByPSIxLjciLz48Y2lyY2xlIGN4PSI1NS44IiBjeT0iNTguOSIgcj0iMS43Ii8+PC9nPjwvZz48L3N2Zz4=';   /* 内嵌形式：不依赖本站图片 */
  var BADGE_LANGS = [
    ['zh', '中文'], ['en', 'English'], ['fr', 'Français'], ['es', 'Español'],
    ['ru', 'Русский'], ['ar', 'العربية'], ['ja', '日本語'], ['ko', '한국어']
  ];
  var BADGE_TEXT = {
    zh: '本站是桃花计划参与站点',
    en: 'This site takes part in the Taohua Project',
    fr: 'Ce site participe au Projet Taohua',
    es: 'Este sitio participa en el Proyecto Taohua',
    ru: 'Этот сайт участвует в проекте Taohua',
    ar: 'هذا الموقع مشارك في مشروع تاوهوا',
    ja: '当サイトは桃花プロジェクトの参加サイトです',
    ko: '이 사이트는 타오화 프로젝트 참여 사이트입니다'
  };
  var BADGE_LINK = {
    zh: '桃花计划', en: 'Taohua Project', fr: 'Projet Taohua',
    es: 'Proyecto Taohua', ru: 'Taohua', ar: 'مشروع تاوهوا',
    ja: '桃花プロジェクト', ko: '타오화 프로젝트'
  };

  function logoImg(lang, size, mode) {
    var src = (mode === 'external') ? BADGE_SITE + '/logo.svg' : LOGO_DATA;
    return '<img src="' + src + '" alt="' + BADGE_LINK[lang] + '" width="' + size + '" height="' + size +
      '" style="display:block;border:0">';
  }

  function brandLink(lang) {
    /* 链接文字包一层 span：部分博客主题会给「内部无子元素的外链」插入图标 */
    return '<a href="' + BADGE_SITE + '/" target="_blank" rel="noopener"' +
      ' style="color:#b0556f;text-decoration:none;border-bottom:1px solid #e6c9d3">' +
      '<span>' + BADGE_LINK[lang] + '</span></a>';
  }

  function badgeSnippet(lang, mode) {
    var parts = BADGE_TEXT[lang].split(BADGE_LINK[lang]);
    var body = parts[0] + brandLink(lang) + (parts[1] || '');
    return '<div style="text-align:center;margin:24px 0">' +
      '<span dir="' + (lang === 'ar' ? 'rtl' : 'ltr') + '" style="display:inline-flex;align-items:center;gap:14px;' +
      'padding:13px 24px;border:1px solid #e3d6c5;border-radius:9px;background:#fdfaf4;' +
      'font-size:16px;line-height:1.5;font-family:' + SERIF_STACK + ';color:#4a3a3e;letter-spacing:.03em">' +
      logoImg(lang, 34, mode) + '<span>' + body + '</span></span></div>';
  }

  function markSnippet(lang, mode) {
    var d = dictOf(lang);
    var mark = d['ap.mark'] || '桃花·AIL-3｜AI协同写作｜I2·D3';
    return '<div style="text-align:center;margin:24px 0">' +
      '<span dir="' + (lang === 'ar' ? 'rtl' : 'ltr') + '" style="display:inline-flex;align-items:center;gap:10px;' +
      'padding:11px 20px;border:1px solid #e3d6c5;border-radius:9px;background:#fdfaf4;' +
      'font-size:14.5px;line-height:1.6;font-family:' + SERIF_STACK + ';color:#6d4a55;letter-spacing:.04em">' +
      logoImg(lang, 22, mode) + '<span>' + mark + '</span>' +
      '<span style="color:#d3c2b1">｜</span>' + brandLink(lang) +
      '</span></div>';
  }

  var badgeDemo = document.getElementById('badgeDemo');
  if (badgeDemo) {
    var langBar = document.getElementById('badgeLangs');
    var modeBar = document.getElementById('badgeModes');
    var preview = document.getElementById('badgePreview');
    var codeEl = document.getElementById('badgeCode');
    var copyBtn = document.getElementById('badgeCopy');
    var curLang = 'zh';
    var curMode = 'inline';

    function paint(lang) {
      curLang = lang;
      var html = badgeSnippet(lang, curMode);
      preview.innerHTML = html;
      codeEl.textContent = html;
      var mp = document.getElementById('markPreview');
      var mc = document.getElementById('markCode');
      if (mp && mc) { var m = markSnippet(lang, curMode); mp.innerHTML = m; mc.textContent = m; }
      Array.prototype.forEach.call(langBar.querySelectorAll('button'), function (b) {
        b.classList.toggle('on', b.getAttribute('data-lang') === lang);
      });
      if (modeBar) Array.prototype.forEach.call(modeBar.querySelectorAll('button'), function (b) {
        b.classList.toggle('on', b.getAttribute('data-mode') === curMode);
      });
    }

    BADGE_LANGS.forEach(function (pair) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-lang', pair[0]);
      b.textContent = pair[1];
      b.addEventListener('click', function () { paint(pair[0]); });
      langBar.appendChild(b);
    });

    if (modeBar) {
      [['inline', 'ap.badge.inline'], ['external', 'ap.badge.external']].forEach(function (pair) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('data-mode', pair[0]);
        b.setAttribute('data-t', pair[1]);
        b.textContent = dictOf(LANG)[pair[1]] || pair[0];
        b.addEventListener('click', function () { curMode = pair[0]; paint(curLang); });
        modeBar.appendChild(b);
      });
    }

    paint('zh');

    if (copyBtn) copyBtn.addEventListener('click', function () {
      var txt = codeEl.textContent;
      var done = function () {
        var old = copyBtn.textContent;
        copyBtn.textContent = dictOf(LANG)['ap.badge.copied'] || '已复制';
        copyBtn.classList.add('done');
        setTimeout(function () { copyBtn.textContent = old; copyBtn.classList.remove('done'); }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(done, done);
      } else {
        var ta = document.createElement('textarea');
        ta.value = txt;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
        done();
      }
    });
  }

/* ---------- 开屏标志动画 ---------- */
  var stage = document.getElementById('splashMark');
  var splashSvg = stage ? stage.querySelector('.mark') : null;
  function replayMark() {
    if (!splashSvg) return;
    var nodes = splashSvg.querySelectorAll('.mark-spin, .mark-solid, .mark-sketch circle');
    Array.prototype.forEach.call(nodes, function (n) { n.style.animation = 'none'; });
    splashSvg.getBoundingClientRect();
    Array.prototype.forEach.call(nodes, function (n) { n.style.animation = ''; });
  }
  if (stage) {
    stage.addEventListener('mouseenter', replayMark);
    stage.addEventListener('click', replayMark);
  }
  var brand = document.querySelector('.brand');
  if (brand && stage) brand.addEventListener('mouseenter', replayMark);
})();
