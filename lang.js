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
