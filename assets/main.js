(function () {
  // mobile menu
  var btn = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open);
    btn.querySelector('.menu-word').textContent = open ? 'Close' : 'Menu';
  }
  btn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); btn.focus(); }
  });

  // the header gets a shadow as soon as the page is scrolled
  var top = document.querySelector('.top'), film = document.querySelector('.film');
  var paint = function () { top.classList.toggle('solid', scrollY > 60); };
  addEventListener('scroll', paint, { passive: true });
  paint();
  if (film) {
    // landmark film: a still picture first, the film after the page has loaded
    var vid = film.querySelector('video'), hold = film.querySelector('.hold'), name = film.querySelector('.spot-name');
    var spots = [].slice.call(film.querySelectorAll('[data-at]')), LEN = 3, wanted = !matchMedia('(prefers-reduced-motion:reduce)').matches && !(navigator.connection && navigator.connection.saveData);
    var show = function (n, part) {
      spots.forEach(function (b, i) { b.style.setProperty('--p', i === n ? part : 0); if (i === n) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      name.textContent = spots[n].dataset.name;
    };
    var play = function (from) {
      if (!vid.src) vid.src = matchMedia('(max-width:760px) and (orientation:portrait)').matches ? vid.dataset.small : vid.dataset.big;
      if (from !== undefined) vid.currentTime = from;
      wanted = true;
      vid.play().catch(function () { wanted = false; mark(); });
    };
    var mark = function () { hold.classList.toggle('off', !wanted); hold.setAttribute('aria-label', wanted ? 'Pause the film' : 'Play the film'); };
    var tick = function () {
      if (vid.src) { var t = (vid.currentTime + .3) % (spots.length * LEN), n = Math.floor(t / LEN); show(n, (t - n * LEN) / LEN); }
      if (!vid.paused) requestAnimationFrame(tick);
    };
    vid.addEventListener('playing', function () { vid.classList.add('on'); tick(); });
    vid.addEventListener('seeked', tick);
    hold.addEventListener('click', function () { if (wanted) { wanted = false; vid.pause(); } else play(); mark(); });
    spots.forEach(function (b, i) { b.addEventListener('click', function () { play(i * LEN + .35); mark(); }); });
    new IntersectionObserver(function (e) { if (!vid.src) return; if (!e[0].isIntersecting) vid.pause(); else if (wanted) play(); }).observe(film);
    show(0, 0); mark();
    if (wanted) { if (document.readyState === 'complete') play(); else addEventListener('load', function () { if (wanted) play(); }); }
  }

  // our work: arrows for the sliding row
  document.querySelectorAll('.arrows').forEach(function (box) {
    var rail = document.getElementById(box.dataset.for), b = box.querySelectorAll('button');
    var step = function () { return rail.children[1].offsetLeft - rail.children[0].offsetLeft; };
    var ends = function () { b[0].disabled = rail.scrollLeft < 8; b[1].disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 8; };
    b[0].addEventListener('click', function () { rail.scrollBy({ left: -step(), behavior: 'smooth' }); });
    b[1].addEventListener('click', function () { rail.scrollBy({ left: step(), behavior: 'smooth' }); });
    rail.addEventListener('scroll', ends, { passive: true });
    addEventListener('resize', ends);
    ends();
  });

  // results page diagram
  var page1 = document.querySelector('.page1');
  document.querySelectorAll('.toggle [data-show]').forEach(function (b, i, all) {
    b.addEventListener('click', function () {
      all.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      page1.dataset.show = b.dataset.show;
    });
  });

  // home: SEO or Google Ads prices, and the filter above our work
  function choose(btns, fn) {
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        fn(b);
      });
    });
  }
  var sw = document.querySelectorAll('[data-plans] button');
  if (sw.length) {
    var showPlans = function (b) { document.querySelectorAll('#pricing .plans').forEach(function (p) { p.hidden = !p.classList.contains(b.dataset.p); }); };
    choose(sw, showPlans);
    showPlans(sw[0]);
  }
  choose(document.querySelectorAll('.filter button'), function (b) {
    document.querySelector('.works').classList.toggle('some', !!b.dataset.f);
    document.querySelectorAll('.job').forEach(function (j) { j.hidden = !!b.dataset.f && j.dataset.kind.split(' ').indexOf(b.dataset.f) < 0; });
  });

  // Google Ads budget calculator
  var calc = document.querySelector('.calc');
  if (calc) {
    var val = function (id) { return Math.max(0, parseFloat(document.getElementById(id).value) || 0); };
    var out = function (id, t) { document.getElementById(id).textContent = t; };
    var run = function () {
      var spend = val('c-spend'), cpc = val('c-cpc'), rate = Math.min(100, val('c-rate'));
      var clicks = cpc ? spend / cpc : 0, leads = clicks * rate / 100;
      out('o-clicks', Math.round(clicks).toLocaleString('en-GB'));
      out('o-leads', leads && leads < 10 ? leads.toFixed(1).replace('.0', '') : Math.round(leads).toLocaleString('en-GB'));
      out('o-cost', leads ? '£' + (spend / leads).toLocaleString('en-GB', { maximumFractionDigits: spend / leads < 10 ? 2 : 0 }) : 'n/a');
    };
    calc.addEventListener('input', run);
    run();
  }

  // forms: keep the ad click details with the enquiry, show errors sent back by send.php
  var q = new URLSearchParams(location.search);
  document.querySelectorAll('.form').forEach(function (f) {
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'gclid'].forEach(function (k) {
      if (!q.get(k)) return;
      var h = document.createElement('input');
      h.type = 'hidden'; h.name = k; h.value = q.get(k);
      f.appendChild(h);
    });
    // a plan chosen on the pricing page
    var plan = (q.get('plan') || '').slice(0, 60);
    if (/^(SEO|Google Ads) [A-Za-z]+$/.test(plan)) {
      var pick = f.querySelector('input[name=service][value="' + (plan.indexOf('SEO') === 0 ? 'SEO' : 'Google Ads') + '"]');
      pick.checked = true;
      var hp = document.createElement('input');
      hp.type = 'hidden'; hp.name = 'plan'; hp.value = plan;
      f.appendChild(hp);
      var note = f.querySelector('.form-plan');
      note.textContent = 'You picked the ' + plan + ' plan. We will check it fits before you pay anything.';
      note.hidden = false;
    }
    var msg = { missing: 'Please add your name and a valid email address, then send the form again.',
                failed: 'Sorry, your request did not go through. Please email or WhatsApp us instead.' }[q.get('error')];
    if (msg) {
      var box = f.querySelector('.form-error');
      box.textContent = msg; box.hidden = false;
      f.scrollIntoView({ block: 'center' });
    }
  });
})();

// cookie choice: Google tags start with consent denied (see the head of each page)
(function () {
  var bar = document.querySelector('.cookies');
  if (!bar) return;
  var saved = null;
  try { saved = localStorage.getItem('cookies'); } catch (e) {}
  function show(on) { bar.hidden = !on; document.body.classList.toggle('asking', on); }
  if (!saved) show(true);
  bar.addEventListener('click', function (e) {
    var b = e.target.closest('[data-choice]');
    if (!b) return;
    var c = b.dataset.choice === 'yes' ? 'granted' : 'denied';
    try { localStorage.setItem('cookies', b.dataset.choice); } catch (e) {}
    gtag('consent', 'update', { ad_storage: c, ad_user_data: c, ad_personalization: c, analytics_storage: c });
    dataLayer.push({ event: 'cookie_choice', cookies: c });
    show(false);
  });
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-cookies]')) { show(true); bar.querySelector('button').focus(); }
  });
})();