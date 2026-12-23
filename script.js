(function () {
  var root = document.documentElement;
  root.classList.add('js');

  // ---------- language switch ----------
  var titles = {
    ru: 'NEXT AUTO — автосервис в Нови Саде, Сербия · демо-версия',
    sr: 'NEXT AUTO — Autoservis Novi Sad · demo verzija'
  };
  function setLang(l) {
    root.lang = l;
    document.title = titles[l];
    try { localStorage.setItem('na-lang', l); } catch (e) {}
    var url = new URL(location.href);
    url.searchParams.set('lang', l);
    history.replaceState(null, '', url);
  }
  document.querySelectorAll('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.dataset.setLang); });
  });
  document.title = titles[root.lang] || titles.ru;

  // ---------- header background on scroll ----------
  var header = document.querySelector('.header');
  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 20);
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- мобильное меню ----------
  var burger = document.querySelector('.burger');
  var menu = document.getElementById('mobile-menu');
  if (burger && menu) {
    var closeTimer;
    function setMenu(open) {
      clearTimeout(closeTimer);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) {
        menu.hidden = false;
        menu.offsetHeight;                       // перерисовка, чтобы сработала анимация появления
        root.classList.add('menu-open');
      } else {
        root.classList.remove('menu-open');
        closeTimer = setTimeout(function () { menu.hidden = true; }, 250);
      }
    }
    burger.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open')); });
    document.querySelectorAll('#mobile-menu a, .brand').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    matchMedia('(min-width: 1081px)').addEventListener('change', function (e) { if (e.matches) setMenu(false); });
  }

  // ---------- brands marquee: автопрокрутка + ручная (drag / swipe / тачпад / стрелки) ----------
  var mq = document.querySelector('.marquee');
  var track = mq && mq.querySelector('.marquee-track');
  if (track) {
    // два дубля набора, чтобы лента была бесшовной в обе стороны
    for (var k = 0; k < 2; k++) {
      var copy = track.firstElementChild.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      track.appendChild(copy);
    }

    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var BASE = reduce ? 0 : 0.6;     // базовая скорость, px за кадр (60 fps)
    var setW = 0, pos = 0, vel = BASE, hover = false;
    var drag = null;                 // { x, lastX, lastT, moved }

    function measure() {
      setW = track.firstElementChild.offsetWidth;
      if (!pos) pos = setW;          // стартуем со средней копии: есть запас в обе стороны
    }
    function wrap() {
      if (!setW) return;
      while (pos >= setW * 2) pos -= setW;
      while (pos < setW) pos += setW;
    }
    measure();
    addEventListener('resize', measure);
    addEventListener('load', measure);

    var last = performance.now();
    function frame(now) {
      var dt = Math.min(now - last, 50) / 16.67;
      last = now;
      if (!drag) {
        var target = hover ? 0 : BASE;
        vel += (target - vel) * Math.min(1, 0.04 * dt);   // инерция плавно возвращается к базовой скорости
        pos += vel * dt;
      }
      wrap();
      mq.scrollLeft = pos;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    // мышь и палец
    mq.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hover = true; });
    mq.addEventListener('pointerleave', function () { hover = false; });
    mq.addEventListener('pointerdown', function (e) {
      drag = { lastX: e.clientX, lastT: performance.now() };
      vel = 0;
      mq.classList.add('dragging');
      mq.setPointerCapture(e.pointerId);
    });
    mq.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.lastX, t = performance.now();
      pos -= dx;
      vel = -dx / Math.max(1, (t - drag.lastT) / 16.67);   // скорость для инерции после отпускания
      drag.lastX = e.clientX; drag.lastT = t;
    });
    function endDrag() {
      if (!drag) return;
      if (performance.now() - drag.lastT > 80) vel = 0;  // остановились перед отпусканием — без броска
      vel = Math.max(-60, Math.min(60, vel));
      drag = null;
      mq.classList.remove('dragging');
    }
    mq.addEventListener('pointerup', endDrag);
    mq.addEventListener('pointercancel', endDrag);

    // горизонтальный скролл тачпадом / shift+колесо
    mq.addEventListener('wheel', function (e) {
      var d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
      if (!d) return;
      e.preventDefault();
      pos += d;
      vel = 0;
    }, { passive: false });

    // стрелки — ускорение в нужную сторону
    var prev = document.querySelector('.mq-prev'), next = document.querySelector('.mq-next');
    if (prev) prev.addEventListener('click', function () { vel = Math.max(vel, 0) - 28; hover = false; });
    if (next) next.addEventListener('click', function () { vel = Math.min(vel, 0) + 28; hover = false; });
  }

  // ---------- reveal on scroll ----------
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          var t = e.target;
          t.classList.add('in');
          io.unobserve(t);
          // после появления убираем задержку, чтобы hover-эффекты срабатывали сразу
          setTimeout(function () { t.style.transitionDelay = ''; }, 1300);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el, i) {
      // небольшая задержка для элементов в одной сетке
      var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.transitionDelay = Math.min(sib, 6) * 70 + 'ms';
      io.observe(el);
    });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }
})();
