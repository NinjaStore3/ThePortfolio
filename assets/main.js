// Header: mobile menu, shadow once scrolled, highlight the section in view.
(function () {
  var top = document.querySelector('.top');
  if (!top) return;
  var toggle = top.querySelector('.top__toggle');
  var links = Array.prototype.slice.call(top.querySelectorAll('.top__nav a[href^="#"]'));

  function setOpen(open) {
    top.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Κλείσιμο μενού' : 'Άνοιγμα μενού');
  }
  if (toggle) {
    toggle.addEventListener('click', function () { setOpen(!top.classList.contains('is-open')); });
    links.forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && top.classList.contains('is-open')) { setOpen(false); toggle.focus(); } });
    document.addEventListener('click', function (e) { if (top.classList.contains('is-open') && !top.contains(e.target)) setOpen(false); });
  }

  function onScroll() {
    top.classList.toggle('is-scrolled', window.scrollY > 8);
    if (window.scrollY < 120) links.forEach(function (a) { a.classList.remove('is-active'); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if ('IntersectionObserver' in window) {
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove('is-active'); });
        var link = byId[entry.target.id];
        if (link && !link.classList.contains('top__menu-cta')) link.classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (sec) { observer.observe(sec); });
  }
})();

// Logo: replay the "drag the dot into an underline" animation on hover (once per hover).
(function () {
  var brand = document.querySelector('.top .brand');
  var logo = brand && brand.querySelector('.logo');
  if (!logo || !window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var busy = true;
  logo.addEventListener('animationstart', function () { busy = true; });
  logo.addEventListener('animationend', function (e) { if (e.target.classList.contains('logo__home')) busy = false; });
  brand.addEventListener('mouseenter', function () {
    if (busy) return;
    logo.classList.add('was-hovered');  // no start delay on replays
    logo.classList.toggle('is-replay');   // switching keyframe names restarts the animation
  });
})();

// Portfolio lightbox: opens a demo's full-page screenshot with Desktop / Mobile tabs.
(function () {
  var dialog = document.querySelector('.lb');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.work'));
  if (!dialog || !cards.length || typeof dialog.showModal !== 'function') return;

  var img = dialog.querySelector('.lb__img');
  var title = dialog.querySelector('#lb-title');
  var type = dialog.querySelector('#lb-type');
  var openLink = dialog.querySelector('.lb__open');
  var body = dialog.querySelector('.lb__body');
  var tabs = Array.prototype.slice.call(dialog.querySelectorAll('[role="tab"]'));
  var index = 0;
  var view = 'desktop';

  function render() {
    var card = cards[index];
    var slug = card.dataset.slug;
    type.textContent = card.dataset.type;
    title.textContent = card.dataset.name;
    openLink.href = 'demos/' + slug + '/';
    dialog.dataset.view = view;
    tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t.dataset.view === view)); });
    img.alt = card.dataset.type + ' ' + card.dataset.name + ', ολόκληρη η σελίδα (' + (view === 'desktop' ? 'υπολογιστής' : 'κινητό') + ')';
    var src = 'assets/shots/' + slug + '-' + view + '.webp';
    if (img.getAttribute('src') !== src) {
      dialog.classList.add('is-loading');
      img.src = src;
    }
    body.scrollTop = 0;
  }

  var opener = null;
  function open(i) {
    opener = document.activeElement;
    index = i;
    view = 'desktop';
    render();
    dialog.showModal();
    document.documentElement.classList.add('lb-lock');
  }

  function step(dir) {
    index = (index + dir + cards.length) % cards.length;
    render();
  }

  img.addEventListener('load', function () { dialog.classList.remove('is-loading'); });
  img.addEventListener('error', function () { dialog.classList.remove('is-loading'); });

  cards.forEach(function (card, i) {
    card.addEventListener('click', function () { open(i); });
  });
  tabs.forEach(function (t) {
    t.addEventListener('click', function () { view = t.dataset.view; render(); });
  });
  dialog.querySelector('.lb__close').addEventListener('click', function () { dialog.close(); });
  dialog.querySelector('.lb__nav--prev').addEventListener('click', function () { step(-1); });
  dialog.querySelector('.lb__nav--next').addEventListener('click', function () { step(1); });
  dialog.addEventListener('close', function () {
    document.documentElement.classList.remove('lb-lock');
    (opener && opener.focus ? opener : cards[index]).focus({ preventScroll: true });
  });
  // click on the dark backdrop closes
  dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
  });
})();

// Interest form: sent to Web3Forms with fetch so the visitor stays on the page.
// Without JS the form still posts normally and Web3Forms redirects back (redirect field).
(function () {
  var form = document.querySelector('.cform');
  if (!form) return;

  // Links from the service pages arrive as /?paketo=…#epikoinonia and preselect that choice.
  var wanted = new URLSearchParams(window.location.search).get('paketo');
  if (wanted) form.querySelectorAll('input[name="Πακέτο"]').forEach(function (r) { if (r.value === wanted) r.checked = true; });

  // "Θέλω το Βασικό / Πλήρες" preselect the package in the form.
  document.querySelectorAll('[data-paketo]').forEach(function (a) {
    a.addEventListener('click', function () {
      form.querySelectorAll('input[name="Πακέτο"]').forEach(function (r) { r.checked = r.value === a.dataset.paketo; });
    });
  });

  if (!window.fetch) return;
  var send = form.querySelector('.cform__send');
  var status = form.querySelector('.cform__status');
  var label = send.textContent;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (send.disabled) return;
    var data = {};
    new FormData(form).forEach(function (value, key) {
      if (key !== 'redirect' && String(value).trim() !== '') data[key] = value;
    });
    send.disabled = true;
    send.textContent = 'Αποστολή…';
    status.textContent = '';
    fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(data)
    })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (res.success !== true) throw new Error(res.message || 'not sent');
        var done = form.querySelector('.cform__done');
        form.classList.add('is-sent');
        done.hidden = false;
        // Google Ads «lead» conversion: only here, after Web3Forms answered success (see assets/tags.js).
        if (typeof window.siteTrack === 'function') window.siteTrack('lead');
        done.focus();
      })
      .catch(function (err) {
        if (window.console) console.warn('Form not sent:', err && err.message);
        status.textContent = 'Κάτι πήγε στραβά και το μήνυμα δεν στάλθηκε. Δοκιμάστε ξανά ή πάρτε μας τηλέφωνο στο 211 218 6538.';
      })
      .then(function () { send.disabled = false; send.textContent = label; });
  });
})();

// Hero showcase: a browser and a phone scroll through one demo at a time.
// The chips pick the business type; it moves on by itself every ~9.5s.
(function () {
  var stage = document.querySelector('.stage');
  if (!stage) return;
  var chips = Array.prototype.slice.call(document.querySelectorAll('.stage__chips .chip'));
  var screens = stage.querySelector('.stage__screens');
  var browser = stage.querySelector('.stage__browser');
  var desk = stage.querySelector('.stage__desk');
  var mob = stage.querySelector('.stage__mob');
  var url = stage.querySelector('.stage__url b');
  var caption = stage.querySelector('.stage__caption');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cards = {};
  document.querySelectorAll('.work').forEach(function (c) { cards[c.dataset.slug] = c; });

  var HOLD = 1200, SCROLL = 7000, END = 1300;
  var index = 0, anims = [], token = 0, hovered = false, inView = true;

  function src(slug, kind) { return 'assets/shots/' + slug + '-' + kind + '-hero.webp'; }
  function decoded(img) { return img.decode ? img.decode().catch(function () {}) : Promise.resolve(); }
  function preload(slug) {
    return Promise.all(['desktop', 'mobile'].map(function (k) { var im = new Image(); im.src = src(slug, k); return decoded(im); }));
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function stop() { anims.forEach(function (a) { a.cancel(); }); anims = []; }
  function halted() { return hovered || !inView || document.hidden; }
  function sync() {
    var h = halted();
    anims.forEach(function (a) {
      if (h && a.playState === 'running') a.pause();
      else if (!h && a.playState === 'paused') a.play();
    });
  }
  function scrollDistance(img) { return Math.max(0, img.getBoundingClientRect().height - img.parentNode.clientHeight); }

  function run() {
    stop();
    if (reduce || !desk.animate) return;
    var opts = { duration: SCROLL, delay: HOLD, easing: 'cubic-bezier(.45, 0, .55, 1)', fill: 'forwards' };
    [desk, mob].forEach(function (img) {
      anims.push(img.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(' + (-scrollDistance(img)) + 'px)' }], opts));
    });
    var bar = chips[index].querySelector('i').animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: HOLD + SCROLL + END, fill: 'forwards' });
    bar.onfinish = function () { show((index + 1) % chips.length); };
    anims.push(bar);
    sync();
  }

  function centerChip(chip) {
    var row = chip.parentNode;
    if (row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({ left: chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
  }

  function show(i) {
    var mine = ++token;
    var slug = chips[i].dataset.slug;
    var card = cards[slug];
    stop();
    chips.forEach(function (c, j) {
      c.classList.toggle('is-on', j === i);
      c.setAttribute('aria-pressed', String(j === i));
      c.querySelector('i').style.transform = '';
    });
    centerChip(chips[i]);
    screens.classList.add('is-switching');
    Promise.all([preload(slug), wait(260)]).then(function () {
      if (mine !== token) return;
      index = i;
      desk.src = src(slug, 'desktop');
      mob.src = src(slug, 'mobile');
      url.textContent = slug;
      if (card) {
        desk.alt = card.dataset.name.replace(/[«»]/g, '') + ', ' + card.dataset.type.toLowerCase() + ': η σελίδα σε υπολογιστή';
        caption.textContent = card.dataset.type + ' ' + card.dataset.name;
      }
      return Promise.all([decoded(desk), decoded(mob)]);
    }).then(function () {
      if (mine !== token) return;
      screens.classList.remove('is-switching');
      run();
      preload(chips[(i + 1) % chips.length].dataset.slug);
    });
  }

  chips.forEach(function (chip, i) {
    chip.addEventListener('click', function () { if (i !== index || !anims.length) show(i); });
  });
  browser.addEventListener('click', function () {
    var card = cards[chips[index].dataset.slug];
    if (card) card.click();
  });
  if (window.matchMedia('(hover: hover)').matches) {
    screens.addEventListener('mouseenter', function () { hovered = true; sync(); });
    screens.addEventListener('mouseleave', function () { hovered = false; sync(); });
  }
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) { inView = entries[0].isIntersecting; sync(); }).observe(stage);
  }

  Promise.all([decoded(desk), decoded(mob)]).then(function () {
    run();
    preload(chips[1].dataset.slug);
  });
})();

// Sample cards: on hover the whole page scrolls inside the card's browser window.
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.querySelectorAll('.work .browser__view[data-full]').forEach(function (view) {
    view.closest('.work').addEventListener('mouseenter', function () {
      if (view.querySelector('.browser__full')) return;
      var img = new Image();
      img.className = 'browser__full';
      img.alt = '';
      img.onload = function () { img.classList.add('is-ready'); };
      img.src = view.dataset.full;
      view.appendChild(img);
    });
  });
})();

// Samples: show the first 4; the «Δείτε άλλα» button brings in the rest with a staggered entrance.
// Without JS every sample stays visible.
(function () {
  var grid = document.getElementById('works-grid');
  var wrap = document.querySelector('.works__more');
  if (!grid || !wrap) return;
  var SHOW = 4;
  var items = Array.prototype.slice.call(grid.children);
  if (items.length <= SHOW) return;
  var btn = wrap.querySelector('.more-btn');
  wrap.querySelector('.more-btn__count').textContent = items.length - SHOW;
  grid.classList.add('is-collapsed');
  wrap.hidden = false;
  btn.addEventListener('click', function () {
    var extra = items.slice(SHOW);
    extra.forEach(function (li, i) { li.classList.add('is-new'); li.style.setProperty('--d', (i * 90) + 'ms'); li.classList.remove('reveal'); });
    grid.classList.remove('is-collapsed');
    btn.setAttribute('aria-expanded', 'true');
    btn.classList.add('is-gone');
    setTimeout(function () { wrap.hidden = true; }, 300);
    var first = extra[0].querySelector('.work');
    if (first) first.focus({ preventScroll: true });
  });
})();

// Sections fade up as they scroll into view. Only elements that start below the
// fold get hidden, so nothing visible on load ever disappears.
(function () {
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var items = Array.prototype.slice.call(document.querySelectorAll(
    '.section-head, .works__grid > li, .ba__wrap, .how__steps > li, .scores, .plans__grid > *, .faq details, .about__text, .about__values > li, .contact__intro, .cform'
  )).filter(function (el) { return el.getBoundingClientRect().top > window.innerHeight; });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -6% 0px' });
  items.forEach(function (el) {
    var i = Array.prototype.indexOf.call(el.parentNode.children, el);
    el.style.setProperty('--rd', (i % 2) * 90 + 'ms');
    el.classList.add('reveal');
    io.observe(el);
  });
})();

// Pause the hero's looping animations (notifications, doodles) while it is off screen.
(function () {
  var hero = document.querySelector('.hero');
  if (!hero || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (entries) {
    hero.classList.toggle('is-off', !entries[0].isIntersecting);
  }).observe(hero);
})();

// Hero showcase: with a mouse, the browser and phone tilt slightly towards the pointer.
(function () {
  var hero = document.querySelector('.hero');
  var screens = hero && hero.querySelector('.stage__screens');
  if (!screens || window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var cur = { x: .5, y: .5 }, target = { x: .5, y: .5 }, running = false;

  function frame() {
    cur.x += (target.x - cur.x) * .08;
    cur.y += (target.y - cur.y) * .08;
    screens.style.setProperty('--rx', ((cur.y - .5) * -5).toFixed(2) + 'deg');
    screens.style.setProperty('--ry', ((cur.x - .5) * 7).toFixed(2) + 'deg');
    if (Math.abs(target.x - cur.x) + Math.abs(target.y - cur.y) > .002) requestAnimationFrame(frame);
    else running = false;
  }
  function go() { if (!running) { running = true; requestAnimationFrame(frame); } }

  hero.addEventListener('pointermove', function (e) {
    var r = hero.getBoundingClientRect();
    target.x = (e.clientX - r.left) / r.width;
    target.y = (e.clientY - r.top) / r.height;
    go();
  });
  hero.addEventListener('pointerleave', function () { target.x = target.y = .5; go(); });
})();

// Before / after slider: drag (or use the arrow keys) to compare the old site with the new one.
// The first time it scrolls into view it nudges left and right to show it can be dragged.
(function () {
  var frame = document.querySelector('.ba__frame');
  if (!frame) return;
  var range = frame.querySelector('.ba__range');
  var touched = false;
  function set(v) { frame.style.setProperty('--pos', v + '%'); }
  range.addEventListener('input', function () { touched = true; set(range.value); });
  range.addEventListener('pointerdown', function () { touched = true; frame.classList.add('is-dragging'); });
  window.addEventListener('pointerup', function () { frame.classList.remove('is-dragging'); });
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (entries) {
    if (!entries[0].isIntersecting) return;
    io.disconnect();
    var keys = [[0, 50], [700, 28], [1500, 72], [2200, 50]], start = null;
    function step(now) {
      if (touched) return;
      if (start === null) start = now;
      var t = now - start + 400, i = 1;
      while (i < keys.length - 1 && t > keys[i][0]) i++;
      var a = keys[i - 1], b = keys[i], k = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0])));
      k = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      var v = a[1] + (b[1] - a[1]) * k;
      set(v.toFixed(1)); range.value = Math.round(v);
      if (t < keys[keys.length - 1][0]) requestAnimationFrame(step);
    }
    setTimeout(function () { requestAnimationFrame(step); }, 300);
  }, { threshold: .5 });
  io.observe(frame);
})();

// Lighthouse rings fill up and the numbers count up when they scroll into view.
(function () {
  var box = document.querySelector('.scores');
  if (!box || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  var nums = Array.prototype.slice.call(box.querySelectorAll('b[data-to]'));
  box.classList.add('is-ready');
  nums.forEach(function (b) { b.textContent = '0'; });
  var io = new IntersectionObserver(function (entries) {
    if (!entries[0].isIntersecting) return;
    io.disconnect();
    requestAnimationFrame(function () { box.classList.add('is-on'); });
    var start = performance.now();
    (function tick(now) {
      var k = Math.min(1, (now - start) / 1600);
      var e = 1 - Math.pow(1 - k, 3);
      nums.forEach(function (b) { b.textContent = Math.round(e * Number(b.dataset.to)); });
      if (k < 1) requestAnimationFrame(tick);
    })(start);
  }, { threshold: .4 });
  io.observe(box);
})();

// «Πώς δουλεύουμε»: a line draws itself through the three steps as you scroll
// (across on wide screens, down the left side on phones) and each step lights up when reached.
(function () {
  var flow = document.querySelector('.how__flow');
  if (!flow) return;
  var line = flow.querySelector('.how__line');
  var fill = line.querySelector('i');
  var items = Array.prototype.slice.call(flow.querySelectorAll('.how__steps > li'));
  var badges = items.map(function (li) { return li.querySelector('.how__n'); });
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pts = [], vertical = false, len = 0, queued = false;

  function measure() {
    pts = badges.map(function (b) {
      var li = b.parentNode;
      return { x: li.offsetLeft + b.offsetLeft + b.offsetWidth / 2, y: li.offsetTop + b.offsetTop + b.offsetHeight / 2 };
    });
    if (pts.length < 2) return;
    vertical = Math.abs(pts[0].y - pts[1].y) > 4;
    var a = pts[0], z = pts[pts.length - 1];
    len = vertical ? z.y - a.y : z.x - a.x;
    line.classList.toggle('is-vertical', vertical);
    line.style.left = a.x + 'px';
    line.style.top = a.y + 'px';
    line.style.width = vertical ? '' : len + 'px';
    line.style.height = vertical ? len + 'px' : '';
    update();
  }

  function update() {
    queued = false;
    if (!pts.length) return;
    var vh = window.innerHeight;
    var startY = flow.getBoundingClientRect().top + pts[0].y;
    var p = reduce ? 1 : vertical ? (vh * .62 - startY) / len : (vh * .78 - startY) / (vh * .32);
    p = Math.max(0, Math.min(1, p));
    var drawn = p * len;
    fill.style[vertical ? 'height' : 'width'] = drawn.toFixed(1) + 'px';
    line.classList.toggle('is-done', p >= 1);
    items.forEach(function (li, i) {
      var at = vertical ? pts[i].y - pts[0].y : pts[i].x - pts[0].x;
      li.classList.toggle('is-lit', drawn >= at - 2);
    });
  }

  window.addEventListener('scroll', function () {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener('resize', measure);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(flow);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  measure();
})();

// «Δείτε πώς χτίζεται ένα site»: while the section is on screen, a sample site builds itself in
// five steps and starts over (wireframe → colours and fonts → photos and text → call / map / hours
// → phone version). It pauses when the section scrolls away.
(function () {
  var sec = document.querySelector('.build');
  if (!sec || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  sec.classList.add('build--play');
  var steps = Array.prototype.slice.call(sec.querySelectorAll('.build__steps li'));
  var fill = sec.querySelector('.build__bar i');
  var site = sec.querySelector('.bs');
  var call = sec.querySelector('.bs__call');
  var cursor = sec.querySelector('.bs__cursor');
  // how long each step stays on screen (ms); index 0 is the empty browser before step 1
  var HOLD = [500, 1900, 2000, 2000, 2900, 4200];
  var current = 0, timer = null, tapTimer = null, playing = false;

  function tap() {
    var a = site.getBoundingClientRect(), b = call.getBoundingClientRect();
    cursor.style.setProperty('--cx', ((b.left + b.width * .55 - a.left) / a.width * 100).toFixed(2) + '%');
    cursor.style.setProperty('--cy', ((b.top + b.height * .45 - a.top) / a.height * 100).toFixed(2) + '%');
    cursor.classList.add('is-moving');
    tapTimer = setTimeout(function () { sec.classList.add('is-tapped'); }, 850);
  }

  function show(s) {
    current = s;
    for (var i = 1; i <= 5; i++) sec.classList.toggle('is-s' + i, s >= i);
    steps.forEach(function (li, i) {
      li.classList.toggle('is-on', i + 1 === Math.max(1, s));
      li.classList.toggle('is-done', i + 1 < s);
    });
    fill.style.transform = 'scaleX(' + s / 5 + ')';
    clearTimeout(tapTimer);
    if (s === 4) tap();
    else if (s < 4) { cursor.classList.remove('is-moving'); sec.classList.remove('is-tapped'); }
  }

  function next() {
    if (current < 5) {
      sec.classList.remove('is-rewind'); // in case it was paused halfway through a rewind
      show(current + 1);
      timer = setTimeout(next, HOLD[current]);
      return;
    }
    // fade the finished site out, reset it while hidden, then build it again
    sec.classList.add('is-rewind');
    timer = setTimeout(function () {
      show(0);
      timer = setTimeout(function () {
        sec.classList.remove('is-rewind');
        timer = setTimeout(next, HOLD[0]);
      }, 1100);
    }, 550);
  }

  new IntersectionObserver(function (entries) {
    var visible = entries[0].isIntersecting;
    if (visible && !playing) { playing = true; timer = setTimeout(next, current ? HOLD[current] : 300); }
    else if (!visible && playing) { playing = false; clearTimeout(timer); }
  }, { threshold: 0.4 }).observe(sec.querySelector('.build__scene'));
})();

// «Και κάτι παραπάνω»: three tabs (social, video, AI). In the social tab, picking 8 / 12 / 20 posts fills
// the month's calendar; in the AI tab a booking chat with the digital front desk plays on a loop.
// Without JS all three panels stay visible, one under the other.
(function () {
  var sec = document.querySelector('.svc');
  if (!sec) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tabs = Array.prototype.slice.call(sec.querySelectorAll('[role="tab"]'));
  var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
  var pill = sec.querySelector('.svc__pill');
  var current = 0, inView = false;

  // --- social calendar ---
  var cal = sec.querySelector('.cal');
  var days = cal ? Array.prototype.slice.call(cal.querySelectorAll('.p')) : [];
  var count = cal && cal.querySelector('.cal__count');
  var tiers = Array.prototype.slice.call(sec.querySelectorAll('[data-posts]'));
  var REELS = { 8: 0, 12: 2, 20: 4 };
  function setTier(n) {
    var k = 0;
    days.forEach(function (d) {
      var on = +d.dataset.t <= n;
      if (on !== d.classList.contains('is-on')) d.style.setProperty('--dl', (k++ * 30) + 'ms');
      d.classList.toggle('is-on', on);
    });
    count.textContent = n + ' posts' + (REELS[n] ? ' · ' + REELS[n] + ' reels' : '');
    tiers.forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.posts === n)); });
  }
  tiers.forEach(function (b) { b.addEventListener('click', function () { setTier(+b.dataset.posts); }); });

  // --- AI chat ---
  var chat = sec.querySelector('.chat');
  var msgs = chat ? Array.prototype.slice.call(chat.querySelectorAll('.msg')) : [];
  var typing = chat && chat.querySelector('.typing');
  // [what to show, how long to wait after it]: a number is a message, 't' the typing dots, 'end' the fade-out
  var STEPS = [[0, 1000], ['t', 1300], [1, 1700], [2, 900], ['t', 1400], [3, 900], [4, 3800], ['end', 700]];
  var step = 0, timer = null, playing = false;
  function show(i) { msgs[i].classList.add('is-shown'); }
  function run() {
    var s = STEPS[step];
    typing.classList.toggle('is-shown', s[0] === 't');
    if (typeof s[0] === 'number') show(s[0]);
    if (s[0] === 'end') chat.classList.add('is-fading');
    timer = setTimeout(function () {
      step = (step + 1) % STEPS.length;
      if (step === 0) {
        chat.classList.remove('is-fading');
        msgs.forEach(function (m) { m.classList.remove('is-shown'); });
      }
      run();
    }, s[1]);
  }
  function syncChat() {
    if (!chat || reduce) return;
    var should = inView && panels[current].contains(chat);
    if (should && !playing) { playing = true; chat.classList.add('is-play'); timer = setTimeout(run, 400); }
    else if (!should && playing) { playing = false; clearTimeout(timer); }
  }

  // --- tabs ---
  function movePill() {
    var t = tabs[current];
    if (!t.offsetWidth) return;
    pill.style.width = t.offsetWidth + 'px';
    pill.style.transform = 'translateX(' + t.offsetLeft + 'px)';
  }
  function select(i, focus) {
    current = i;
    tabs.forEach(function (t, j) {
      var on = j === i;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      panels[j].hidden = !on;
    });
    var p = panels[i];
    p.classList.remove('is-entering');
    void p.offsetWidth;
    p.classList.add('is-entering');
    if (focus) tabs[i].focus();
    movePill();
    syncChat();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { if (i !== current) select(i); });
    t.addEventListener('keydown', function (e) {
      var k = e.key, n = tabs.length, to = null;
      if (k === 'ArrowRight') to = (current + 1) % n;
      else if (k === 'ArrowLeft') to = (current - 1 + n) % n;
      else if (k === 'Home') to = 0;
      else if (k === 'End') to = n - 1;
      if (to !== null) { e.preventDefault(); select(to, true); }
    });
  });

  sec.classList.add('svc--js');
  select(0);
  panels[0].classList.remove('is-entering');
  requestAnimationFrame(function () { pill.classList.add('is-ready'); });
  window.addEventListener('resize', movePill);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(movePill);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      inView = entries[0].isIntersecting;
      sec.classList.toggle('is-off', !inView);
      syncChat();
    }, { threshold: 0.15 }).observe(sec);
  }
})();
