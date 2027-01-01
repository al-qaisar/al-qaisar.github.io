(function () {
  var messages = {
    ar: 'السلام عليكم، جيتكم من موقع القيصر وداير أستفسر عن نظام لشغلي',
    en: 'Hello, I came from the Al-Qaisar website and I would like to ask about a system for my business'
  };

  function updateWhatsAppLinks() {
    var lang = document.documentElement.lang === 'en' ? 'en' : 'ar';
    var links = document.querySelectorAll('a[href*="wa.me/"]');
    links.forEach(function (link) {
      var url = new URL(link.href);
      url.searchParams.set('text', messages[lang]);
      link.href = url.toString();
    });
  }

  var button = document.getElementById('lang');
  if (button) {
    button.addEventListener('click', function () {
      var root = document.documentElement;
      var english = root.lang !== 'en';
      root.lang = english ? 'en' : 'ar';
      root.dir = english ? 'ltr' : 'rtl';
      history.replaceState(null, '', english ? '#en' : location.pathname + location.search);
      updateWhatsAppLinks();
    });
  }

  updateWhatsAppLinks();
})();

(function () {
  var root = document.documentElement;
  function lang() { return root.lang === 'en' ? 'en' : 'ar'; }

  // Reading progress
  var bar = document.getElementById('progressBar');
  function progress() {
    if (!bar) return;
    var max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (max > 0 ? Math.min(100, scrollY / max * 100) : 0) + '%';
  }
  addEventListener('scroll', progress, { passive: true }); progress();

  // Scroll reveal + true-number counters
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function count(el) {
    var target = Number(el.dataset.count || 0);
    if (reduced) { el.textContent = target; return; }
    var start = performance.now();
    (function tick(now) {
      var p = Math.min(1, (now - start) / 900);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        e.target.querySelectorAll('[data-count]').forEach(count);
        if (e.target.dataset.count) count(e.target);
        io.unobserve(e.target);
      });
    }, { threshold: .12 });
    document.querySelectorAll('.reveal,.hero-stats').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
    document.querySelectorAll('[data-count]').forEach(count);
  }

  // Problem finder (existing packages and prices only)
  var recs = {
    secretary: { ar: ['سكرتير العملاء الذكي', 'يستقبل الطلبات ويرتبها ويجهز مسودة الرد، وما يطلع شيء إلا بموافقتك.', '$300–500 + $30–50 شهرياً'], en: ['Smart client secretary', 'It collects and organises requests and drafts replies. Nothing goes out without your approval.', '$300–500 + $30–50/month'] },
    booking: { ar: ['نظام الحجوزات والمواعيد', 'حجوزاتك ومواعيدك في مكان واحد، بدون دفاتر ولا رسائل ضائعة.', '$200–400'], en: ['Booking and appointments', 'Bookings and appointments in one place, with no notebooks or lost messages.', '$200–400'] },
    inventory: { ar: ['أتمتة المخزون والحسابات', 'متابعة الداخل والخارج وملخصات واضحة بدل الإدخال اليدوي المتكرر.', '$150–300'], en: ['Inventory and accounting automation', 'Track ins and outs with clear summaries instead of repetitive manual entry.', '$150–300'] },
    cad: { ar: ['الرسم الهندسي CAD', 'مخططات ثنائية الأبعاد على AutoCAD بدقة ونظافة.', '$20–25 للوحة أو $50 لكل 3'], en: ['CAD drafting', 'Clean, accurate 2D drawings in AutoCAD.', '$20–25 per sheet or $50 for 3'] },
    custom: { ar: ['نظام خاص لشغلك', 'احكِ لنا المشكلة في استشارة مجانية، ونقترح النطاق والسعر قبل البدء.', 'استشارة مجانية'], en: ['A custom system', 'Tell us the problem in a free consultation. We propose scope and price before starting.', 'Free consultation'] }
  };
  var recBox = document.getElementById('recBox');
  var chosen = null;
  function renderRec() {
    if (!recBox) return;
    if (!chosen) {
      recBox.innerHTML = lang() === 'en' ? 'Choose one above and your best starting point will appear here.' : 'اختار واحدة فوق، وأنسب بداية ليك حتظهر هنا.';
      return;
    }
    var r = recs[chosen][lang()];
    recBox.innerHTML = '<strong></strong><br><span></span><br><span class="price-line"></span>';
    recBox.querySelector('strong').textContent = r[0];
    recBox.querySelectorAll('span')[0].textContent = r[1];
    recBox.querySelector('.price-line').textContent = r[2];
  }
  document.querySelectorAll('[data-rec]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      chosen = btn.dataset.rec;
      document.querySelectorAll('[data-rec]').forEach(function (b) { b.classList.toggle('active', b === btn); });
      renderRec();
    });
  });
  renderRec();

  // Estimate calculator (page prices only; CAD bundle $50 per 3 sheets)
  var totalEl = document.getElementById('calcTotal');
  var monthlyEl = document.getElementById('calcMonthly');
  var calcWa = document.getElementById('calcWa');
  function money(n) { return '$' + n.toLocaleString('en-US'); }
  function calc() {
    if (!totalEl) return;
    var min = 0, max = 0, mMin = 0, mMax = 0, names = [];
    document.querySelectorAll('.calc:checked').forEach(function (box) {
      min += Number(box.dataset.min); max += Number(box.dataset.max);
      mMin += Number(box.dataset.monthlyMin || 0); mMax += Number(box.dataset.monthlyMax || 0);
      names.push(box.parentElement.textContent.replace(/\s+/g, ' ').trim());
    });
    var sheets = Math.max(0, Math.min(999, Number((document.getElementById('cadSheets') || {}).value || 0)));
    if (sheets) {
      var bundles = Math.floor(sheets / 3), rest = sheets % 3;
      var cadMin = bundles * 50 + rest * 20;
      var cadMax = Math.min(bundles * 50 + rest * 25, Math.ceil(sheets / 3) * 50);
      if (sheets < 3) cadMax = sheets * 25;
      min += cadMin; max += Math.max(cadMin, cadMax);
      names.push('CAD x ' + sheets);
    }
    totalEl.textContent = min === max ? money(min) : money(min) + '–' + money(max).slice(1);
    monthlyEl.textContent = mMax ? (lang() === 'en' ? '+ ' + money(mMin) + '–' + mMax + '/month' : '+ ' + money(mMin) + '–' + mMax + ' شهرياً') : '';
    if (calcWa) {
      var msg = lang() === 'en'
        ? 'Hello, I used the Al-Qaisar estimate calculator. My estimate is ' + totalEl.textContent + (monthlyEl.textContent ? ' ' + monthlyEl.textContent : '') + '. I would like to discuss the scope.'
        : 'السلام عليكم، استخدمت حاسبة تقدير القيصر. تقديري ' + totalEl.textContent + (monthlyEl.textContent ? ' ' + monthlyEl.textContent : '') + '. داير أناقش النطاق معاكم.';
      calcWa.href = 'https://wa.me/249917142475?text=' + encodeURIComponent(msg);
      calcWa.dataset.customWa = '1';
    }
  }
  document.querySelectorAll('.calc,#cadSheets').forEach(function (el) { el.addEventListener('input', calc); el.addEventListener('change', calc); });
  calc();

  // Re-render language-dependent widgets after toggle
  var langBtn = document.getElementById('lang');
  if (langBtn) langBtn.addEventListener('click', function () { setTimeout(function () { renderRec(); calc(); }, 0); });
})();
