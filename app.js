/* ClipVault landing page — language toggle, sale price/countdown, honest reviews renderer.
   No dependencies, no tracking, no network calls. */
(function () {
  'use strict';

  /* ---------------------------------------------------------------
     1) Language (KO default, EN toggle, ?lang=en, localStorage)
     --------------------------------------------------------------- */
  var META = {
    ko: {
      title: 'ClipVault — 빈칸만 채워 3초 답장, 민감한 메모는 아이폰 안에만',
      desc: '당근·스마트스토어·Etsy·Shopify 셀러와 1인 사업자를 위한 아이폰 앱 ClipVault. {{고객명}}·{{주문번호}} 빈칸만 채워 복사하는 상용구 템플릿과 Face ID 뒤 기기 내 암호화 보관함. 구독 없음·광고 없음·추적 없음. Pro 평생권은 1회 결제입니다.',
      appStoreKr: true
    },
    en: {
      title: 'ClipVault — Fill a reply in 3 seconds. Lock private notes on your iPhone.',
      desc: 'An iPhone app for sellers on Karrot, Naver Smart Store, Etsy, Shopify and solo businesses. Reusable reply templates with fill-in fields, plus an encrypted vault behind Face ID. No subscription, no ads, no tracking. Lifetime Pro is a one-time purchase.',
      appStoreKr: false
    }
  };
  var STORE = {
    kr: 'https://apps.apple.com/kr/app/clipvault/id6833010855',
    us: 'https://apps.apple.com/us/app/clipvault-reply-templates/id6833010855'
  };
  var root = document.documentElement;
  var descEl = document.querySelector('meta[name="description"]');

  /* ---------------------------------------------------------------
     2) Year-end sale price switch + countdown
        SALE_END is the only place to change. It is the moment the price
        scheduled in App Store Connect takes effect in Korea: 2 January 2027,
        00:00 KST (1 January 2027, 15:00 UTC). After it, every [data-price="sale"]
        hides, [data-price="regular"] shows, and the date-only deadline text
        ("1월 1일까지" / "through Jan 1 KST") is derived from the last sale day
        (one moment before SALE_END, read as KST).
     --------------------------------------------------------------- */
  var SALE_END = new Date('2027-01-02T00:00:00+09:00');
  var endKst = new Date(SALE_END.getTime() + 9 * 3600 * 1000); /* read as KST with getUTC* */
  var lastDayKst = new Date(endKst.getTime() - 1); /* the final day the sale is live */
  var LAST_DAY = {
    ko: (lastDayKst.getUTCMonth() + 1) + '월 ' + lastDayKst.getUTCDate() + '일',
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][lastDayKst.getUTCMonth()] + ' ' + lastDayKst.getUTCDate() + ' KST'
  };
  document.querySelectorAll('[data-sale-last-day]').forEach(function (el) {
    el.textContent = LAST_DAY[el.getAttribute('data-sale-last-day')];
  });
  var countdownEl = document.getElementById('countdown');
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function updateSale() {
    var now = new Date();
    var onSale = now.getTime() < SALE_END.getTime();
    document.querySelectorAll('[data-price="sale"]').forEach(function (el) { el.hidden = !onSale; });
    document.querySelectorAll('[data-price="regular"]').forEach(function (el) { el.hidden = onSale; });
    if (!countdownEl) return;
    if (!onSale) { countdownEl.textContent = ''; return; }
    var sec = Math.floor((SALE_END.getTime() - now.getTime()) / 1000);
    var d = Math.floor(sec / 86400);
    var h = Math.floor((sec % 86400) / 3600);
    var m = Math.floor((sec % 3600) / 60);
    var s = sec % 60;
    countdownEl.textContent = 'D-' + d + ' ' + pad(h) + ':' + pad(m) + ':' + pad(s);
  }
  updateSale();
  setInterval(updateSale, 1000);


  function applyLang(lang, persist) {
    lang = lang === 'en' ? 'en' : 'ko';
    root.setAttribute('data-lang', lang);
    root.setAttribute('lang', lang);
    document.title = META[lang].title;
    if (descEl) descEl.setAttribute('content', META[lang].desc);
    var href = META[lang].appStoreKr ? STORE.kr : STORE.us;
    document.querySelectorAll('a[data-href-ko]').forEach(function (a) {
      a.setAttribute('href', href);
    });
    document.querySelectorAll('[data-set-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-set-lang') === lang ? 'true' : 'false');
    });
    if (persist) { try { localStorage.setItem('cv-lang', lang); } catch (e) {} }
    updateSale();
  }

  var params = new URLSearchParams(location.search);
  var q = (params.get('lang') || '').toLowerCase();
  var saved = null;
  try { saved = localStorage.getItem('cv-lang'); } catch (e) {}
  var initial = q === 'en' || q === 'ko' ? q : (saved === 'en' || saved === 'ko' ? saved : 'ko');
  applyLang(initial, false);
  document.querySelectorAll('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () { applyLang(b.getAttribute('data-set-lang'), true); });
  });

  /* ---------------------------------------------------------------
     3) Honest reviews.
        ONLY real, public App Store reviews belong in this array.
        Never add invented quotes, names or ratings. Leave it empty
        until real reviews exist on the App Store listing.
        Entry shape:
          { author: 'App Store nickname', locale: 'ko' | 'en', rating: 1-5,
            date: 'YYYY-MM-DD', text: 'review body copied from App Store',
            sourceUrl: 'https://apps.apple.com/kr/app/clipvault/id6833010855' }
     --------------------------------------------------------------- */
  var REVIEWS = [];
  window.CLIPVAULT_REVIEWS = REVIEWS;

  function renderReviews() {
    var list = document.getElementById('review-list');
    var empty = document.getElementById('reviews-empty');
    if (!list) return;
    if (!REVIEWS || REVIEWS.length === 0) {
      if (empty) empty.hidden = false;
      return;
    }
    if (empty) empty.hidden = true;
    var lang = root.getAttribute('data-lang');
    var frag = document.createDocumentFragment();
    REVIEWS.forEach(function (r) {
      if (!r || !r.text) return;
      var card = document.createElement('article');
      card.className = 'review-card';
      var rating = Math.max(0, Math.min(5, parseInt(r.rating, 10) || 0));
      var stars = document.createElement('div');
      stars.className = 'review-stars';
      stars.setAttribute('aria-label', rating + ' / 5');
      stars.textContent = '★★★★★'.slice(0, rating) + '☆☆☆☆☆'.slice(0, 5 - rating);
      var p = document.createElement('p');
      p.className = 'review-text';
      p.textContent = r.text;
      var meta = document.createElement('div');
      meta.className = 'review-meta';
      var who = document.createElement('span');
      who.textContent = (r.author || (lang === 'en' ? 'App Store user' : 'App Store 사용자')) + (r.date ? ' · ' + r.date : '');
      meta.appendChild(who);
      if (r.sourceUrl) {
        var a = document.createElement('a');
        a.href = r.sourceUrl;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = lang === 'en' ? 'View on App Store' : 'App Store에서 보기';
        meta.appendChild(a);
      }
      card.appendChild(stars);
      card.appendChild(p);
      card.appendChild(meta);
      frag.appendChild(card);
    });
    list.appendChild(frag);
  }
  renderReviews();
})();
