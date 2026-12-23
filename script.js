(function () {
  var root = document.documentElement;
  root.classList.add('js');

  // ---------- language switch ----------
  var titles = {
    ru: 'NEXT AUTO — Автосервис в Сербии в Нови Саде · демо-версия',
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
  var band = document.querySelector('.photo-band-img');
  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 20);
    if (band) {
      var r = band.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) {
        band.style.transform = 'translateY(' + ((r.top - innerHeight / 2) * -0.12).toFixed(1) + 'px)';
      }
    }
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- brands marquee: duplicate set for seamless loop ----------
  var track = document.querySelector('.marquee-track');
  if (track) {
    var copy = track.firstElementChild.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    track.appendChild(copy);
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
