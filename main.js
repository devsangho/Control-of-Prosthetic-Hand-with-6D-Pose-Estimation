(function () {
  'use strict';
  var still = matchMedia('(prefers-reduced-motion: reduce)');

  // Runs start/stop from three facts: the user's choice, visibility on screen, and the tab.
  function player(target, button, start, stop) {
    var wanted = !still.matches, seen = false;
    function apply() {
      button.textContent = wanted ? 'Pause' : 'Play';
      if (wanted && seen && !document.hidden) start(); else stop();
    }
    button.hidden = false;
    button.addEventListener('click', function () { wanted = !wanted; apply(); });
    document.addEventListener('visibilitychange', apply);
    still.addEventListener('change', function () { wanted = !still.matches; apply(); });
    new IntersectionObserver(function (e) {
      seen = e[e.length - 1].isIntersecting; apply();
    }, { threshold: 0.1 }).observe(target);
    apply();
    return { off: function () { wanted = false; apply(); } };
  }

  var video = document.getElementById('hero-video');
  var hero = player(document.getElementById('hero-footage'), document.getElementById('hero-toggle'),
    function () {
      var p = video.play();
      // Autoplay refused: show Play. An abort only means we paused first.
      if (p) p.catch(function (e) { if (e.name === 'NotAllowedError') hero.off(); });
    },
    function () { video.pause(); });

  var fig = document.getElementById('tilt');
  var part = function (n) { return fig.querySelector('[data-t="' + n + '"]'); };
  var room = part('room'), camMug = part('cam-mug'), arc = part('cam-arc'), frame = part('frame');
  var MUG = 28, SWING = 17, PERIOD = 7000, R = 124;
  var t = PERIOD * Math.asin(12 / SWING) / (2 * Math.PI), last = 0, raf = 0;

  function draw() {
    var head = SWING * Math.sin(2 * Math.PI * t / PERIOD), a = MUG - head, r = a * Math.PI / 180;
    room.setAttribute('transform', 'rotate(' + -head + ')');
    camMug.setAttribute('transform', 'rotate(' + a + ')');
    frame.setAttribute('transform', 'rotate(' + head + ')');
    arc.setAttribute('d', 'M0 ' + -R + ' A' + R + ' ' + R + ' 0 0 1 ' + R * Math.sin(r) + ' ' + -R * Math.cos(r));
  }
  function tick(now) {
    t += Math.min(now - last, 60); last = now; draw(); raf = requestAnimationFrame(tick);
  }
  player(fig, document.getElementById('tilt-toggle'),
    function () { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } },
    function () { cancelAnimationFrame(raf); raf = 0; });

  var copy = document.getElementById('copy');
  if (navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener('click', function () {
      navigator.clipboard.writeText(document.getElementById('bib').textContent).then(
        function () { copy.textContent = 'Copied'; },
        function () { copy.textContent = 'Copy failed'; });
      setTimeout(function () { copy.textContent = 'Copy'; }, 1800);
    });
  }
})();
