(function () {
  "use strict";

  var WA_NUMBER = "249917142475";
  var MESSAGES = {
    ar: "السلام عليكم، جيتكم من موقع القيصر وداير أستفسر عن نظام لشغلي",
    en: "Hello, I came from the Al-Qaisar website and I would like to ask about a system for my business"
  };

  var PACKAGES = {
    secretary: { min: 300, max: 500, monthlyMin: 30, monthlyMax: 50,
      ar: "ديوان القيصر · سكرتير العملاء الذكي", en: "The Qaisar Diwan · Smart client secretary",
      arText: "يستقبل طلبات عملائك ويرتبها ويجهز مسودة الرد، وما يطلع شيء إلا بموافقتك.",
      enText: "Takes in client requests, organises them and drafts replies. Nothing goes out without your approval." },
    booking: { min: 200, max: 400,
      ar: "موعد القيصر · نظام الحجوزات والمواعيد", en: "Qaisar Appointment · Booking & appointments",
      arText: "حجوزاتك ومواعيدك في مكان واحد، بجدول واضح وبدون رسائل ضائعة.",
      enText: "Bookings and appointments in one place, with a clear schedule and no lost messages." },
    inventory: { min: 150, max: 300,
      ar: "ميزان القيصر · أتمتة المخزون والحسابات", en: "The Qaisar Balance · Inventory & accounting",
      arText: "متابعة الداخل والخارج وملخصات وتقارير واضحة بدل الإدخال اليدوي المتكرر.",
      enText: "In/out tracking with clear summaries and reports instead of repetitive manual entry." },
    custom: { min: 0, max: 0,
      ar: "نظام خاص على مقاس شغلك", en: "A custom system for your work",
      arText: "احكِ لنا المشكلة في استشارة مجانية، ونقترح النطاق والسعر قبل أن نبدأ.",
      enText: "Tell us the problem in a free consultation; we propose scope and price before starting." }
  };

  var selected = {};
  var cadInput = document.getElementById("cadSheets");

  function lang() {
    return document.documentElement.lang === "en" ? "en" : "ar";
  }

  function waLink(text) {
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text);
  }

  function cadRange(sheets) {
    var groups = Math.floor(sheets / 3);
    var rest = sheets % 3;
    return { min: groups * 50 + rest * 20, max: groups * 50 + rest * 25 };
  }

  function money(min, max) {
    if (min === 0 && max === 0) return lang() === "ar" ? "يُحدد بعد الاستشارة المجانية" : "Set after the free consultation";
    if (min === max) return "$" + min;
    return "$" + min + "–" + max;
  }

  function updateBuilder() {
    var l = lang();
    var keys = Object.keys(selected).filter(function (k) { return selected[k]; });
    var sheets = Math.max(0, Math.min(999, parseInt(cadInput.value, 10) || 0));
    var min = 0, max = 0, mMin = 0, mMax = 0;
    var names = [];

    keys.forEach(function (k) {
      var p = PACKAGES[k];
      min += p.min; max += p.max;
      mMin += p.monthlyMin || 0; mMax += p.monthlyMax || 0;
      names.push(l === "ar" ? p.ar : p.en);
    });
    if (sheets > 0) {
      var cad = cadRange(sheets);
      min += cad.min; max += cad.max;
      names.push(l === "ar" ? sheets + " لوحة CAD" : sheets + " CAD sheet" + (sheets === 1 ? "" : "s"));
    }

    var title = document.getElementById("recTitle");
    var text = document.getElementById("recText");
    if (keys.length === 0 && sheets === 0) {
      title.textContent = l === "ar" ? "اختر ما يتعبك أولاً" : "Start by picking what slows you down";
      text.textContent = l === "ar"
        ? "اختر واحدة أو أكثر من الخيارات، وحنوريك أنسب نظام وتقديره هنا طوالي."
        : "Pick one or more options and we will show the best system and its estimate right here.";
    } else if (keys.length === 1 && sheets === 0) {
      var only = PACKAGES[keys[0]];
      title.textContent = l === "ar" ? only.ar : only.en;
      text.textContent = l === "ar" ? only.arText : only.enText;
    } else if (keys.length === 0) {
      title.textContent = l === "ar" ? "مسطرة القيصر · الرسم الهندسي CAD" : "The Qaisar Ruler · CAD drafting";
      text.textContent = l === "ar"
        ? "مخططات ثنائية الأبعاد على AutoCAD، نظيفة ودقيقة، والسعر باللوحة."
        : "Clean, accurate 2D drawings in AutoCAD, priced per sheet.";
    } else {
      title.textContent = names.join(l === "ar" ? " + " : " + ");
      text.textContent = l === "ar"
        ? "مجموعة على مقاس شغلك. ولو كبر النطاق، اسألنا عن الباقة المتكاملة $600–900 والخصم التأسيسي لأول 3 عملاء."
        : "A combination built around your work. If the scope grows, ask about the $600–900 full bundle and the founding discount for our first 3 clients.";
    }

    var hasCustom = !!selected.custom;
    var hasPriced = max > 0;
    var totalEl = document.getElementById("calcTotal");
    if (names.length === 0) {
      totalEl.textContent = l === "ar" ? "اختر أولاً" : "Pick an option first";
      totalEl.removeAttribute("dir");
    } else if (!hasPriced) {
      totalEl.textContent = l === "ar" ? "يُحدد بعد الاستشارة المجانية" : "Set after the free consultation";
      totalEl.removeAttribute("dir");
    } else {
      totalEl.textContent = money(min, max) + (hasCustom ? (l === "ar" ? " + نظام خاص يُحدد بعد الاستشارة المجانية" : " + custom system set after the free consultation") : "");
      totalEl.removeAttribute("dir");
    }
    document.getElementById("calcMonthly").textContent = mMax > 0
      ? (l === "ar" ? "+ " + money(mMin, mMax) + " شهرياً" : "+ " + money(mMin, mMax) + " / month")
      : "";

    var estimate = hasPriced
      ? money(min, max) + (mMax > 0 ? " + " + money(mMin, mMax) + (l === "ar" ? " شهرياً" : "/month") : "")
      : "";
    var msg;
    if (names.length === 0) {
      msg = MESSAGES[l];
    } else if (l === "ar") {
      msg = "السلام عليكم، جيتكم من موقع القيصر واخترت: " + names.join(" + ") + ". " +
            (hasPriced ? "التقدير الظاهر لي " + estimate + ". " : "") +
            (hasCustom ? "تقدير النظام الخاص يُحدد بعد الاستشارة المجانية. " : "") +
            "داير أعرف الخطوة الجاية.";
    } else {
      msg = "Hello, I came from the Al-Qaisar website and I chose: " + names.join(" + ") + ". " +
            (hasPriced ? "The estimate shown was " + estimate + ". " : "") +
            (hasCustom ? "The custom system estimate is to be determined after the free consultation. " : "") +
            "I would like to know the next step.";
    }
    document.getElementById("calcWa").href = waLink(msg);
  }

  function applyLanguage(next) {
    document.documentElement.lang = next;
    document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
    document.title = next === "ar"
      ? "القيصر | Al-Qaisar · ما بنبيع أدوات، بنبني نظام شغل"
      : "Al-Qaisar | القيصر · We build work systems, not tools";
    document.querySelectorAll(".wa-link").forEach(function (a) {
      a.href = waLink(MESSAGES[next]);
    });
    updateBuilder();
  }

  document.getElementById("lang").addEventListener("click", function () {
    applyLanguage(lang() === "ar" ? "en" : "ar");
  });

  document.querySelectorAll(".opt[data-key]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var key = btn.getAttribute("data-key");
      selected[key] = !selected[key];
      btn.classList.toggle("selected", selected[key]);
      btn.setAttribute("aria-pressed", selected[key] ? "true" : "false");
      updateBuilder();
    });
  });

  function setSheets(value) {
    cadInput.value = Math.max(0, Math.min(999, value));
    updateBuilder();
  }
  document.getElementById("cadMinus").addEventListener("click", function () {
    setSheets((parseInt(cadInput.value, 10) || 0) - 1);
  });
  document.getElementById("cadPlus").addEventListener("click", function () {
    setSheets((parseInt(cadInput.value, 10) || 0) + 1);
  });
  cadInput.addEventListener("input", updateBuilder);

  /* Reveal on scroll */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* Animated counters (true page numbers only) */
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("[data-count]").forEach(function (el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (reduceMotion) { el.textContent = target; return; }
    var start = null;
    function tick(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / 1100);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });

  /* Reading progress */
  var bar = document.getElementById("progressBar");
  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  applyLanguage(lang());
})();
