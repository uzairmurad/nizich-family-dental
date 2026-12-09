/* Nizich Family Dental (Juneau, AK) demo — vanilla JS */
(function () {
  var d = document, root = d.documentElement;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  root.classList.add('js');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function pad(n) { return String(n).padStart(2, '0'); }
  function iso(dt) { return dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate()); }
  function parse(v) { var p = v.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function akNow() { return new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Anchorage' })); }
  function lbl(t) { var h = Math.floor(t / 60), m = t % 60; return (h % 12 || 12) + ':' + pad(m) + ' ' + (h >= 12 ? 'PM' : 'AM'); }
  /* Office hours: Mon–Fri 8:00 AM – 5:00 PM, Sat–Sun closed */
  var HOURS = { 1: [480, 1020], 2: [480, 1020], 3: [480, 1020], 4: [480, 1020], 5: [480, 1020] };
  function slotsFor(dt) { var h = HOURS[dt.getDay()]; if (!h) return []; var out = [], now = akNow(), today = iso(dt) === iso(now), nm = now.getHours() * 60 + now.getMinutes() + 60;
    for (var t = h[0]; t <= h[1] - 60; t += 30) { if (today && t <= nm) continue; out.push(t); } return out; }
  function today0() { var t = akNow(); t.setHours(0, 0, 0, 0); return t; }
  function bookable(dt) { var t = today0(), mx = new Date(t); mx.setDate(mx.getDate() + 90); return dt >= t && dt <= mx && slotsFor(dt).length > 0; }

  /* Header / menu / progress */
  var hdr = $('#hdr');
  function onScroll() { if (hdr) hdr.classList.toggle('is-solid', scrollY > 30); var p = $('#progress'); if (p) p.style.transform = 'scaleX(' + (scrollY / Math.max(1, root.scrollHeight - innerHeight)) + ')'; }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  var menu = $('#menu');
  $$('[data-menu]').forEach(function (b) { b.addEventListener('click', function () { var o = !menu.classList.contains('is-open'); menu.classList.toggle('is-open', o); $$('[data-menu]').forEach(function (x) { x.setAttribute('aria-expanded', o); }); d.body.style.overflow = o ? 'hidden' : ''; }); });
  $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { menu.classList.remove('is-open'); d.body.style.overflow = ''; }); });

  /* Reveal + counters */
  function count(el) { var to = parseFloat(el.getAttribute('data-count')), t0 = performance.now(); if (reduce) { el.textContent = to; return; }
    (function tick(t) { var k = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); })(t0); }
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; e.target.classList.add('in'); io.unobserve(e.target); if (e.target.hasAttribute('data-count')) count(e.target); }); }, { rootMargin: '0px 0px -8% 0px' }) : null;
  $$('[data-reveal],[data-count]').forEach(function (el) { io ? io.observe(el) : (el.classList.add('in'), el.hasAttribute('data-count') && count(el)); });

  /* Pointer glow on glass cards */
  $$('[data-glow]').forEach(function (el) { el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); }); });

  /* Open status */
  function status() { var n = akNow(), w = n.getDay(), m = n.getHours() * 60 + n.getMinutes(), h = HOURS[w], open = h && m >= h[0] && m < h[1], txt;
    if (open) txt = 'Open now · until ' + lbl(h[1]); else if (h && m < h[0]) txt = 'Opens today at 8:00 AM'; else txt = 'Closed · opens ' + (w === 5 || w === 6 ? 'Monday' : 'tomorrow') + ' 8:00 AM';
    $$('[data-open]').forEach(function (el) { $('[data-open-text]', el).textContent = txt; el.classList.toggle('is-open', !!open); });
    $$('[data-day-row]').forEach(function (r) { r.classList.toggle('is-today', +r.getAttribute('data-day-row') === w); }); }
  status(); setInterval(status, 30000);

  /* Video modal */
  var vm = $('#vmodal');
  if (vm) { var v = $('video', vm);
    $$('[data-video]').forEach(function (b) { b.addEventListener('click', function () { vm.hidden = false; d.body.style.overflow = 'hidden'; try { v.currentTime = 0; v.play(); } catch (e) {} $('[data-vclose]', vm).focus(); }); });
    function close() { vm.hidden = true; d.body.style.overflow = ''; try { v.pause(); } catch (e) {} }
    $$('[data-vclose]', vm).forEach(function (c) { c.addEventListener('click', close); }); vm.addEventListener('click', function (e) { if (e.target === vm) close(); }); d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !vm.hidden) close(); }); }

  /* Service category tabs */
  $$('[data-cats]').forEach(function (bar) { $$('button', bar).forEach(function (b) { b.addEventListener('click', function () {
    var f = b.getAttribute('data-c'); $$('button', bar).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    $$('[data-cat]').forEach(function (c) { c.hidden = f !== 'all' && c.getAttribute('data-cat') !== f; }); }); }); });

  /* FAQ */
  $$('[data-faq]').forEach(function (g) { $$('details', g).forEach(function (dt) { dt.addEventListener('toggle', function () { if (dt.open) $$('details', g).forEach(function (o) { if (o !== dt) o.open = false; }); }); }); });

  /* Appointment form: month calendar + time slots */
  $$('form[data-appt]').forEach(function (form) {
    var dateIn = $('input[name="date"]', form), timeIn = $('input[name="time"]', form), cal = $('[data-cal]', form), title = $('[data-cal-title]', form);
    var slots = $('[data-slots]', form), sel = $('[data-selected]', form), errBox = $('[data-err]', form);
    var t0 = today0(), first = new Date(t0.getFullYear(), t0.getMonth(), 1), m = 0;
    function render() {
      var base = new Date(first.getFullYear(), first.getMonth() + m, 1), y = base.getFullYear(), mo = base.getMonth(), days = new Date(y, mo + 1, 0).getDate();
      title.textContent = base.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      var h = '<div class="mb-2 grid grid-cols-7 text-center text-[11px] font-semibold uppercase tracking-wider text-ink/40">' + ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div><div class="grid grid-cols-7 gap-1.5">';
      for (var i = 0; i < base.getDay(); i++) h += '<span></span>';
      for (var dd = 1; dd <= days; dd++) { var dt = new Date(y, mo, dd), k = iso(dt), ok = bookable(dt);
        h += '<button type="button" class="cday' + (k === iso(t0) ? ' is-today' : '') + '" data-d="' + k + '" aria-pressed="' + (k === dateIn.value) + '" ' + (ok ? '' : 'disabled') + ' aria-label="' + dt.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + (ok ? '' : ', unavailable') + '">' + dd + '</button>'; }
      cal.innerHTML = h + '</div>';
      $$('[data-d]', cal).forEach(function (b) { b.addEventListener('click', function () { pick(b.getAttribute('data-d')); }); });
      $('[data-prev]', form).disabled = m === 0; $('[data-next]', form).disabled = m >= 3;
    }
    function renderSlots() {
      slots.innerHTML = '';
      if (!dateIn.value) { slots.innerHTML = '<p class="col-span-full rounded-xl bg-white px-4 py-3 text-sm text-ink/55">Select a date to see available times.</p>'; return; }
      var s = slotsFor(parse(dateIn.value));
      [['Morning', s.filter(function (t) { return t < 720; })], ['Afternoon', s.filter(function (t) { return t >= 720; })]].forEach(function (g) {
        if (!g[1].length) return; var p = d.createElement('p'); p.className = 'col-span-full mt-1 text-[11px] font-semibold uppercase tracking-[.2em] text-ink/40'; p.textContent = g[0]; slots.appendChild(p);
        g[1].forEach(function (t) { var b = d.createElement('button'); b.type = 'button'; b.className = 'tslot'; b.textContent = lbl(t); b.setAttribute('aria-pressed', timeIn.value === lbl(t));
          b.addEventListener('click', function () { timeIn.value = lbl(t); $$('.tslot', slots).forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); upd(); err(''); }); slots.appendChild(b); });
      });
    }
    function upd() { sel.textContent = dateIn.value ? parse(dateIn.value).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + (timeIn.value ? ' · ' + timeIn.value : ' · pick a time') : 'No date selected yet'; }
    function pick(k) { if (dateIn.value !== k) timeIn.value = ''; dateIn.value = k; render(); renderSlots(); upd(); err(''); }
    $('[data-prev]', form).addEventListener('click', function () { m = Math.max(0, m - 1); render(); });
    $('[data-next]', form).addEventListener('click', function () { m = Math.min(3, m + 1); render(); });
    function err(t) { errBox.textContent = t; errBox.hidden = !t; }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!dateIn.value) { err('Please choose a date on the calendar.'); return; }
      if (!timeIn.value) { err('Please choose a time.'); return; }
      if (!form.reportValidity()) return; err('');
      var n = $('[data-done]', form); $('[data-done-when]', n).textContent = parse(dateIn.value).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) + ' at ' + timeIn.value;
      $('[data-done-what]', n).textContent = $('select[name="service"]', form).value;
      var dt = parse(dateIn.value), nm = $('input[name="name"]', form).value || 'Guest';
      $$('[data-t-day]', n).forEach(function (e) { e.textContent = dt.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(); });
      $$('[data-t-date]', n).forEach(function (e) { e.textContent = dt.getDate(); });
      $$('[data-t-month]', n).forEach(function (e) { e.textContent = dt.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }).toUpperCase(); });
      $$('[data-t-time]', n).forEach(function (e) { e.textContent = timeIn.value; });
      $$('[data-t-name]', n).forEach(function (e) { e.textContent = nm; });
      $$('[data-t-code]', n).forEach(function (e) { e.textContent = 'NFD-' + dateIn.value.replace(/-/g, '').slice(2) + '-' + timeIn.value.replace(/[^0-9]/g, ''); });
      n.hidden = false; n.classList.remove('is-in'); void n.offsetWidth; n.classList.add('is-in'); n.focus(); n.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
    render(); renderSlots(); upd();
    var q = new URLSearchParams(location.search).get('service'); if (q) { $$('select[name="service"] option', form).forEach(function (o) { if (o.getAttribute('data-key') === q) o.selected = true; }); }
  });
  /* Word-by-word headline reveal */
  $$('[data-words]').forEach(function (h) { var html = h.innerHTML.trim().split(/(<[^>]+>)/).map(function (part) { return part.charAt(0) === '<' ? part : part.split(/(\s+)/).map(function (w) { return /^\s+$/.test(w) || !w ? w : '<span class="w"><span>' + w + '</span></span>'; }).join(''); }).join('');
    h.innerHTML = html; $$('.w > span', h).forEach(function (s, i) { s.style.transitionDelay = (i * 0.06) + 's'; }); requestAnimationFrame(function () { setTimeout(function () { h.classList.add('in'); }, 120); }); });
  /* Parallax */
  function px() { $$('[data-parallax]').forEach(function (el) { if (reduce) return; var r = el.getBoundingClientRect(); el.style.transform = 'translate3d(0,' + ((r.top + r.height / 2 - innerHeight / 2) * -(+el.getAttribute('data-parallax'))).toFixed(1) + 'px,0)'; }); }
  addEventListener('scroll', px, { passive: true }); px();
  /* Magnetic buttons */
  if (!reduce && matchMedia('(pointer:fine)').matches) $$('[data-magnet]').forEach(function (b) {
    b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + (e.clientX - r.left - r.width / 2) * .18 + 'px,' + (e.clientY - r.top - r.height / 2) * .3 + 'px)'; });
    b.addEventListener('pointerleave', function () { b.style.transform = ''; }); });
  /* Hero video toggle */
  $$('[data-vtoggle]').forEach(function (b) { var v = d.getElementById(b.getAttribute('data-vtoggle')); if (!v) return;
    function sync() { $('[data-ic-play]', b).hidden = !v.paused; $('[data-ic-pause]', b).hidden = v.paused; b.setAttribute('aria-label', v.paused ? 'Play background video' : 'Pause background video'); }
    b.addEventListener('click', function () { v.paused ? v.play() : v.pause(); sync(); }); v.addEventListener('play', sync); v.addEventListener('pause', sync); if (reduce) { try { v.pause(); } catch (e) {} } sync(); });
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
  /* Countdown to the next opening (events-style) */
  function nextOpen() { var n = akNow(), m = n.getHours() * 60 + n.getMinutes(), h = HOURS[n.getDay()];
    if (h && m >= h[0] && m < h[1]) { var c = new Date(n); c.setHours(Math.floor(h[1] / 60), h[1] % 60, 0, 0); return { open: true, at: c, now: n }; }
    for (var k = 0; k < 8; k++) { var dt = new Date(n); dt.setDate(dt.getDate() + k); var hh = HOURS[dt.getDay()]; if (!hh) continue; dt.setHours(Math.floor(hh[0] / 60), hh[0] % 60, 0, 0); if (dt > n) return { open: false, at: dt, now: n }; } }
  var cds = $$('[data-countdown]');
  function tick() { var o = nextOpen(); if (!o) return; var s = Math.max(0, Math.floor((o.at - o.now) / 1000)), parts = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
    cds.forEach(function (c) { Object.keys(parts).forEach(function (k) { var e = $('[data-cd-' + k + ']', c); if (e) e.textContent = pad(parts[k]); });
      var l = $('[data-cd-label]', c); if (l) l.textContent = o.open ? 'Open now · closes in' : 'Doors open in';
      var w = $('[data-cd-when]', c); if (w) w.textContent = o.open ? 'Today until ' + lbl(o.at.getHours() * 60 + o.at.getMinutes()) : o.at.toLocaleDateString('en-US', { weekday: 'long' }) + ' · ' + lbl(o.at.getHours() * 60 + o.at.getMinutes()); }); }
  if (cds.length) { tick(); setInterval(tick, 1000); }

  /* Lineup: floating photo follows the cursor */
  $$('[data-lineup]').forEach(function (list) { var f = $('[data-float]', list); if (!f || !matchMedia('(pointer:fine)').matches) return; var fi = $('img', f), x = 0, y = 0, tx = 0, ty = 0, raf;
    function loop() { x += (tx - x) * .14; y += (ty - y) * .14; f.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%) rotate(' + ((tx - x) * .04).toFixed(2) + 'deg)'; raf = requestAnimationFrame(loop); }
    list.addEventListener('mousemove', function (e) { var r = list.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; });
    list.addEventListener('mouseenter', function () { f.classList.add('on'); if (!raf) loop(); });
    list.addEventListener('mouseleave', function () { f.classList.remove('on'); cancelAnimationFrame(raf); raf = null; });
    $$('[data-img]', list).forEach(function (row) { row.addEventListener('mouseenter', function () { fi.src = row.getAttribute('data-img'); }); }); });

  /* 3D tilt (tickets, cards) */
  if (!reduce && matchMedia('(pointer:fine)').matches) $$('[data-tilt]').forEach(function (el) {
    el.addEventListener('mousemove', function (e) { var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5; el.style.transform = 'perspective(900px) rotateX(' + (-py * 8).toFixed(2) + 'deg) rotateY(' + (px * 10).toFixed(2) + 'deg)'; });
    el.addEventListener('mouseleave', function () { el.style.transform = ''; }); });

  /* Review rail: auto-advance */
  $$('[data-rail]').forEach(function (r) { if (reduce) return; var paused = false; r.addEventListener('mouseenter', function () { paused = true; }); r.addEventListener('mouseleave', function () { paused = false; });
    setInterval(function () { if (paused || r.getBoundingClientRect().top > innerHeight) return; var c = r.firstElementChild; if (!c) return; var w = c.getBoundingClientRect().width + 20; r.scrollTo({ left: r.scrollLeft + w >= r.scrollWidth - r.clientWidth - 4 ? 0 : r.scrollLeft + w, behavior: 'smooth' }); }, 3800); });
  /* Back to top */
  var tt = d.getElementById('totop'); if (tt) { tt.addEventListener('click', function () { scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
    addEventListener('scroll', function () { tt.classList.toggle('is-on', scrollY > 900); }, { passive: true }); }
})();
