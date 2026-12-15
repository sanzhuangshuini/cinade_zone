/*
  gallery / about_contact 共用的侧边栏（统一在这一个文件里管理）
  页面里只需要在原来放 <nav> 的位置写一行：
    <script src="../js_scripts/subpage_nav.js"></script>
  这个文件负责三件事：
    1. 在脚本所在的位置生成 <nav id="navbar">（样式在 css_styles/style.css 的 body.subpage #navbar）
    2. 给当前所在栏目的链接加 .active
    3. 电脑端鼠标靠近导航词时，词被轻轻推开，离开后缓动回位（手机端、触屏、减少动态效果时不启用）
  要增删导航项，只改下面的 ITEMS。
*/
(function () {
  var script = document.currentScript;
  if (!script) return;

  // 站点根目录：本脚本在 <根>/js_scripts/ 下，所以往上一级就是根
  var root = new URL('../', script.src);

  // section：用来判断当前页属于哪个栏目（空字符串 = 首页）
  var ITEMS = [
    { label: 'HOME', path: 'index.html', section: '' },
    { label: 'GALLERY', path: 'gallery/index.html', section: 'gallery' },
    { label: 'ABOUT & CONTACT', path: 'about_contact/index.html', section: 'about_contact' }
  ];
  var SECTIONS = ITEMS.map(function (i) { return i.section; }).filter(Boolean);

  function sectionOf(pathname) {
    var parts = pathname.split('/').filter(Boolean);
    if (parts.length && parts[parts.length - 1].indexOf('.') !== -1) parts.pop();
    for (var i = parts.length - 1; i >= 0; i--) {
      if (SECTIONS.indexOf(parts[i]) !== -1) return parts[i];
    }
    return '';
  }

  var current = sectionOf(location.pathname);

  var nav = document.createElement('nav');
  nav.id = 'navbar';
  ITEMS.forEach(function (item) {
    var a = document.createElement('a');
    a.href = new URL(item.path, root).href;
    a.textContent = item.label;
    if (item.section === current) a.classList.add('active');
    nav.appendChild(a);
  });
  script.parentNode.insertBefore(nav, script);

  // ---------- 鼠标推开 ----------
  // 推力以词“原本的位置”到鼠标的距离算：太远不动，中间最大，正好在词上回到 0，所以仍然点得到
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  var mobile = matchMedia('(max-width: 768px)');   // 手机宽度下导航是斜排底栏，不推开
  var words = Array.prototype.map.call(nav.querySelectorAll('a'), function (el) {
    return { el: el, x: 0, y: 0, tx: 0, ty: 0 };
  });
  var R = 170;    // 影响半径（px）
  var MAX = 34;   // 最大位移（px）
  var mx = -9999, my = -9999;

  addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; });
  document.addEventListener('mouseleave', function () { mx = my = -9999; });

  function tick() {
    var off = mobile.matches;
    words.forEach(function (w) {
      var r = w.el.getBoundingClientRect();
      var cx = r.left + r.width / 2 - w.x;   // 减去当前位移 = 原本的位置
      var cy = r.top + r.height / 2 - w.y;
      var dx = cx - mx, dy = cy - my;
      var d = Math.hypot(dx, dy);
      if (!off && d < R && d > 0.5) {
        var push = MAX * Math.sin(Math.PI * d / R);
        w.tx = dx / d * push;
        w.ty = dy / d * push;
      } else {
        w.tx = w.ty = 0;
      }
      w.x += (w.tx - w.x) * 0.12;
      w.y += (w.ty - w.y) * 0.12;
      w.el.style.setProperty('--dx', w.x.toFixed(2) + 'px');
      w.el.style.setProperty('--dy', w.y.toFixed(2) + 'px');
    });
    requestAnimationFrame(tick);
  }
  tick();
})();
