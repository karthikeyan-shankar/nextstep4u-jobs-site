/* jobs.nextstep4u.in — reads the public job board API of nextstep4u.in.
 *
 * The data comes from GET /api/jobs and GET /api/jobs/:slug. On this host Caddy
 * forwards exactly those two paths to the Nextstep4u app, so the browser sees
 * one origin and no CORS is needed. Listings are entered and verified in the
 * Nextstep4u admin (superadmin.nextstep4u.in/jobs.html); this site only shows
 * what is PUBLISHED there.
 */
(function () {
  'use strict';

  var API = (window.JOBS_API || '/api').replace(/\/$/, '');
  var MAIN = 'https://nextstep4u.in';
  var LEVELS = ['SSLC', 'HSC', 'ITI', 'DIPLOMA', 'DEGREE', 'PG'];

  /* ── language ─────────────────────────────────────────── */
  var T = {
    en: {
      eyebrow: 'Verified from official notifications',
      h1: 'Government job openings, <em>checked before they are posted</em>',
      lead: 'TNPSC, TNUSRB, SSC, Railway, Bank and more. Every listing links to its official notification, with the real closing date.',
      open: 'Open now', soon: 'Closing in 7 days', orgs: 'Recruiting bodies',
      search: 'Search post, department or board', all: 'All',
      allCat: 'All categories', allBoard: 'All boards', allState: 'All states',
      closingSoon: 'Closing in 7 days', clear: 'Clear filters',
      showing: function (n, t) { return n === t ? n + (n === 1 ? ' opening' : ' openings') : n + ' of ' + t + ' openings'; },
      org: 'Organisation', vac: 'Vacancies', edu: 'Qualification', age: 'Age', pay: 'Pay', fee: 'Fee', loc: 'Location',
      daysLeft: function (d) { return d === 0 ? 'Closes today' : d === 1 ? '1 day left' : d + ' days left'; },
      closed: 'Closed', opens: function (s) { return 'Opens ' + s; }, noDate: 'Date to be announced',
      teach: 'We teach this', years: 'yrs', free: 'No fee',
      emptyH: 'No openings on the board right now',
      emptyP: 'New openings are added as soon as an official notification is released and checked. Come back soon.',
      noMatchH: 'Nothing matches these filters', noMatchP: 'Try another qualification or clear the filters.',
      errH: 'Could not load the openings', errP: 'Please check your connection and try again.', retry: 'Try again',
      toMain: 'Prepare with Nextstep4u', back: '← All openings',
      apply: 'Apply on the official site', applyShort: 'Apply', notif: 'Official notification (PDF)',
      share: 'Share on WhatsApp', copied: 'Link copied',
      about: 'About this post', details: 'Key details', dates: 'Important dates',
      released: 'Notification released', appOpen: 'Applications open', appClose: 'Last date to apply', exam: 'Exam date',
      verified: function (s) { return 'Checked against the notification on ' + s + '.'; },
      always: 'Always confirm dates and eligibility in the official notification before you apply.',
      teachH: 'Prepare for this exam', teachP: 'Nextstep4u has a course for this post — mock tests, PYQs and daily practice.', teachBtn: 'See the course',
      daysToGo: 'days to apply', notFoundH: 'This opening is not on the board', notFoundP: 'It may have closed or been removed.',
      footNote: 'A free service from Nextstep4u. We are not a recruiting body; we only link to official notifications.',
      vacancies: function (n) { return n.toLocaleString('en-IN') + (n === 1 ? ' post' : ' posts'); }
    },
    ta: {
      eyebrow: 'அதிகாரப்பூர்வ அறிவிப்புகளிலிருந்து சரிபார்க்கப்பட்டது',
      h1: 'அரசு வேலைவாய்ப்புகள், <em>சரிபார்த்த பின்னரே வெளியீடு</em>',
      lead: 'TNPSC, TNUSRB, SSC, ரயில்வே, வங்கி மற்றும் பல. ஒவ்வொரு அறிவிப்புக்கும் அதிகாரப்பூர்வ இணைப்பும், சரியான கடைசி தேதியும் உண்டு.',
      open: 'தற்போது திறந்துள்ளவை', soon: '7 நாளில் முடிவடைபவை', orgs: 'தேர்வு வாரியங்கள்',
      search: 'பதவி, துறை அல்லது வாரியத்தைத் தேடுங்கள்', all: 'அனைத்தும்',
      allCat: 'அனைத்து பிரிவுகள்', allBoard: 'அனைத்து வாரியங்கள்', allState: 'அனைத்து மாநிலங்கள்',
      closingSoon: '7 நாளில் முடிவடைபவை', clear: 'வடிகட்டிகளை நீக்கு',
      showing: function (n, t) { return n === t ? n + ' வேலைவாய்ப்புகள்' : t + ' இல் ' + n + ' வேலைவாய்ப்புகள்'; },
      org: 'நிறுவனம்', vac: 'காலியிடங்கள்', edu: 'கல்வித் தகுதி', age: 'வயது', pay: 'சம்பளம்', fee: 'கட்டணம்', loc: 'இடம்',
      daysLeft: function (d) { return d === 0 ? 'இன்றே கடைசி நாள்' : d + ' நாள் உள்ளது'; },
      closed: 'முடிந்தது', opens: function (s) { return s + ' முதல்'; }, noDate: 'தேதி அறிவிக்கப்படவில்லை',
      teach: 'எங்களிடம் பயிற்சி உண்டு', years: 'வயது', free: 'கட்டணம் இல்லை',
      emptyH: 'தற்போது எந்த வேலைவாய்ப்பும் இல்லை',
      emptyP: 'அதிகாரப்பூர்வ அறிவிப்பு வெளியாகி சரிபார்த்தவுடன் புதிய வேலைவாய்ப்புகள் இங்கே சேர்க்கப்படும்.',
      noMatchH: 'இந்த வடிகட்டிகளுக்கு எதுவும் இல்லை', noMatchP: 'வேறு கல்வித் தகுதியைத் தேர்வு செய்யுங்கள் அல்லது வடிகட்டிகளை நீக்குங்கள்.',
      errH: 'வேலைவாய்ப்புகளை ஏற்ற முடியவில்லை', errP: 'இணைய இணைப்பைச் சரிபார்த்து மீண்டும் முயலுங்கள்.', retry: 'மீண்டும் முயல்க',
      toMain: 'Nextstep4u-இல் தயாராகுங்கள்', back: '← அனைத்து வேலைவாய்ப்புகள்',
      apply: 'அதிகாரப்பூர்வ தளத்தில் விண்ணப்பிக்க', applyShort: 'விண்ணப்பிக்க', notif: 'அதிகாரப்பூர்வ அறிவிப்பு (PDF)',
      share: 'WhatsApp-இல் பகிர்க', copied: 'இணைப்பு நகலெடுக்கப்பட்டது',
      about: 'இந்தப் பதவி பற்றி', details: 'முக்கிய விவரங்கள்', dates: 'முக்கிய தேதிகள்',
      released: 'அறிவிப்பு வெளியீடு', appOpen: 'விண்ணப்பம் தொடக்கம்', appClose: 'விண்ணப்பிக்க கடைசி நாள்', exam: 'தேர்வு நாள்',
      verified: function (s) { return s + ' அன்று அறிவிப்புடன் சரிபார்க்கப்பட்டது.'; },
      always: 'விண்ணப்பிக்கும் முன் அதிகாரப்பூர்வ அறிவிப்பில் தேதிகளையும் தகுதியையும் உறுதி செய்யுங்கள்.',
      teachH: 'இந்தத் தேர்வுக்குத் தயாராகுங்கள்', teachP: 'இந்தப் பதவிக்கு Nextstep4u-இல் பயிற்சி உள்ளது — மாதிரித் தேர்வுகள், முந்தைய வினாக்கள், தினசரி பயிற்சி.', teachBtn: 'பயிற்சியைப் பார்க்க',
      daysToGo: 'நாட்கள் உள்ளன', notFoundH: 'இந்த வேலைவாய்ப்பு இப்போது இல்லை', notFoundP: 'இது முடிந்திருக்கலாம் அல்லது நீக்கப்பட்டிருக்கலாம்.',
      footNote: 'Nextstep4u வழங்கும் இலவச சேவை. நாங்கள் தேர்வு வாரியம் அல்ல; அதிகாரப்பூர்வ அறிவிப்புகளுக்கு மட்டுமே இணைப்பு தருகிறோம்.',
      vacancies: function (n) { return n.toLocaleString('en-IN') + ' பணியிடங்கள்'; }
    }
  };

  var lang = 'en';
  try { lang = localStorage.getItem('jobs-lang') || ''; } catch (e) { lang = ''; }
  if (lang !== 'en' && lang !== 'ta') lang = /^ta\b/i.test(navigator.language || '') ? 'ta' : 'en';
  function t(k) { return T[lang][k]; }

  /* ── helpers ──────────────────────────────────────────── */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function safeUrl(u) { return typeof u === 'string' && /^https?:\/\//i.test(u) ? u : null; }
  function $(s, r) { return (r || document).querySelector(s); }
  function rupees(minor) { return '₹' + Math.round(minor / 100).toLocaleString('en-IN'); }
  function fmtDate(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d)) return '';
    return d.toLocaleDateString(lang === 'ta' ? 'ta-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
  }
  function title(j) { return lang === 'ta' && j.titleTa ? j.titleTa : j.titleEn; }
  function altTitle(j) { return lang === 'ta' ? (j.titleEn !== j.titleTa ? j.titleEn : '') : (j.titleTa && j.titleTa !== j.titleEn ? j.titleTa : ''); }
  function qual(j) { return (lang === 'ta' ? j.qualificationTa || j.qualificationEn : j.qualificationEn) || j.qualificationLevel || ''; }
  function pay(j) {
    if (j.payMinMinor && j.payMaxMinor && j.payMaxMinor !== j.payMinMinor) return rupees(j.payMinMinor) + ' – ' + rupees(j.payMaxMinor);
    if (j.payMinMinor || j.payMaxMinor) return rupees(j.payMinMinor || j.payMaxMinor);
    return j.payNote || '';
  }
  function age(j) {
    if (j.ageMin != null && j.ageMax != null) return j.ageMin + '–' + j.ageMax + ' ' + t('years');
    if (j.ageMax != null) return '≤ ' + j.ageMax + ' ' + t('years');
    if (j.ageMin != null) return j.ageMin + '+ ' + t('years');
    return '';
  }
  function badge(j) {
    var d = j.daysLeft;
    if (d != null) {
      if (d < 0) return { cls: 'closed', text: t('closed') };
      return { cls: d <= 3 ? 'urgent' : d <= 7 ? 'soon' : '', text: t('daysLeft')(d) };
    }
    if (j.applicationsOpenAt && new Date(j.applicationsOpenAt) > new Date()) return { cls: '', text: t('opens')(fmtDate(j.applicationsOpenAt)) };
    return { cls: 'closed', text: t('noDate') };
  }
  function getJSON(path) {
    return fetch(API + path, { headers: { Accept: 'application/json' } }).then(function (r) {
      if (r.status === 404) { var e = new Error('404'); e.status = 404; throw e; }
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }
  function applyStatic() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-t]').forEach(function (el) {
      var v = t(el.getAttribute('data-t'));
      if (typeof v === 'string') el.innerHTML = v;
    });
    document.querySelectorAll('[data-t-ph]').forEach(function (el) { el.placeholder = t(el.getAttribute('data-t-ph')); });
    document.querySelectorAll('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === lang)); });
  }
  function setupLang(rerender) {
    document.querySelectorAll('.lang button').forEach(function (b) {
      b.addEventListener('click', function () {
        lang = b.dataset.lang;
        try { localStorage.setItem('jobs-lang', lang); } catch (e) { /* private mode */ }
        applyStatic();
        rerender();
      });
    });
    applyStatic();
  }
  function stateBox(icon, h, p, btn) {
    return '<div class="state"><div class="ico">' + icon + '</div><h3>' + esc(h) + '</h3><p>' + esc(p) + '</p>' + (btn || '') + '</div>';
  }
  var ICON_BRIEF = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>';
  var ICON_SEARCH = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  var ICON_WARN = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/></svg>';

  /* ── list page ────────────────────────────────────────── */
  function listPage() {
    var all = null, failed = false;
    var params = new URLSearchParams(location.search);
    var f = {
      q: params.get('q') || '',
      edu: LEVELS.indexOf(params.get('edu')) >= 0 ? params.get('edu') : '',
      cat: params.get('cat') || '', board: params.get('board') || '', state: params.get('state') || '',
      soon: params.get('soon') === '1'
    };
    var listEl = $('#list'), countEl = $('#count');
    var qEl = $('#q'), soonEl = $('#soon');
    qEl.value = f.q; soonEl.checked = f.soon;

    function syncUrl() {
      var p = new URLSearchParams();
      if (f.q) p.set('q', f.q);
      if (f.edu) p.set('edu', f.edu);
      if (f.cat) p.set('cat', f.cat);
      if (f.board) p.set('board', f.board);
      if (f.state) p.set('state', f.state);
      if (f.soon) p.set('soon', '1');
      var s = p.toString();
      history.replaceState(null, '', location.pathname + (s ? '?' + s : ''));
    }
    function options(sel, key, allKey) {
      var vals = [];
      (all || []).forEach(function (j) { if (j[key] && vals.indexOf(j[key]) < 0) vals.push(j[key]); });
      vals.sort();
      sel.innerHTML = '<option value="">' + esc(t(allKey)) + '</option>' + vals.map(function (v) {
        return '<option' + (v === f[sel.dataset.f] ? ' selected' : '') + '>' + esc(v) + '</option>';
      }).join('');
      sel.hidden = vals.length < 2;
    }
    function chips() {
      var have = {};
      (all || []).forEach(function (j) { if (j.qualificationLevel) have[j.qualificationLevel] = 1; });
      var lv = LEVELS.filter(function (l) { return have[l] || l === f.edu; });
      $('#edu').innerHTML = ['<button class="chip" data-edu="" aria-pressed="' + !f.edu + '">' + esc(t('all')) + '</button>']
        .concat(lv.map(function (l) { return '<button class="chip" data-edu="' + l + '" aria-pressed="' + (f.edu === l) + '">' + l + '</button>'; })).join('');
    }
    function matches(j) {
      if (f.edu && j.qualificationLevel !== f.edu) return false;
      if (f.cat && j.category !== f.cat) return false;
      if (f.board && j.board !== f.board) return false;
      if (f.state && j.state !== f.state) return false;
      if (f.soon && !(j.daysLeft != null && j.daysLeft >= 0 && j.daysLeft <= 7)) return false;
      if (f.q) {
        var hay = [j.titleEn, j.titleTa, j.organisation, j.board, j.category, j.location, j.state, j.qualificationEn].concat(j.tags || []).join(' ').toLowerCase();
        var words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
        for (var i = 0; i < words.length; i++) if (hay.indexOf(words[i]) < 0) return false;
      }
      return true;
    }
    function card(j) {
      var b = badge(j), facts = [];
      if (j.vacancyCount) facts.push([t('vac'), t('vacancies')(j.vacancyCount)]);
      if (qual(j)) facts.push([t('edu'), qual(j)]);
      if (age(j)) facts.push([t('age'), age(j)]);
      if (pay(j)) facts.push([t('pay'), pay(j)]);
      if (facts.length < 4 && (j.location || j.state)) facts.push([t('loc'), j.location || j.state]);
      var tags = [];
      if (j.weTeach) tags.push('<span class="tag teach">✓ ' + esc(t('teach')) + '</span>');
      if (j.board) tags.push('<span class="tag">' + esc(j.board) + '</span>');
      if (j.category) tags.push('<span class="tag">' + esc(j.category) + '</span>');
      return '<article class="card"><div class="card-top"><div><div class="org">' + esc(j.organisation) + '</div>' +
        '<h2><a href="/job/' + encodeURIComponent(j.slug) + '">' + esc(title(j)) + '</a></h2></div>' +
        '<span class="days ' + b.cls + '">' + esc(b.text) + '</span></div>' +
        (facts.length ? '<dl class="facts">' + facts.slice(0, 4).map(function (x) { return '<div><dt>' + esc(x[0]) + '</dt><dd title="' + esc(x[1]) + '">' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl>' : '') +
        (tags.length ? '<div class="card-foot">' + tags.join('') + '</div>' : '') + '</article>';
    }
    function render() {
      if (failed) {
        countEl.textContent = '';
        listEl.innerHTML = stateBox(ICON_WARN, t('errH'), t('errP'), '<button class="btn ghost" id="retry">' + esc(t('retry')) + '</button>');
        $('#retry').onclick = load;
        return;
      }
      if (!all) return;
      chips();
      options($('#cat'), 'category', 'allCat');
      options($('#board'), 'board', 'allBoard');
      options($('#state'), 'state', 'allState');
      var open = all.filter(function (j) { return j.daysLeft == null || j.daysLeft >= 0; });
      $('#s-open').textContent = open.length;
      $('#s-soon').textContent = open.filter(function (j) { return j.daysLeft != null && j.daysLeft <= 7; }).length;
      var orgs = {}; all.forEach(function (j) { orgs[j.board || j.organisation] = 1; });
      $('#s-orgs').textContent = Object.keys(orgs).length;

      var shown = all.filter(matches);
      var filtered = f.q || f.edu || f.cat || f.board || f.state || f.soon;
      $('#clear').hidden = !filtered;
      countEl.textContent = all.length ? t('showing')(shown.length, all.length) : '';
      // An empty board shows one honest message, not zeros and dead filters.
      $('.stats').hidden = !all.length;
      $('.filters').hidden = !all.length;
      if (!all.length) {
        listEl.innerHTML = stateBox(ICON_BRIEF, t('emptyH'), t('emptyP'), '<a class="btn primary" href="' + MAIN + '">' + esc(t('toMain')) + '</a>');
      } else if (!shown.length) {
        listEl.innerHTML = stateBox(ICON_SEARCH, t('noMatchH'), t('noMatchP'), '<button class="btn ghost" data-clear>' + esc(t('clear')) + '</button>');
      } else {
        listEl.innerHTML = shown.map(card).join('');
      }
    }
    function load() {
      failed = false;
      listEl.innerHTML = '<div class="skel"></div><div class="skel"></div><div class="skel"></div>';
      getJSON('/jobs?limit=100').then(function (d) {
        all = (d && d.jobs) || [];
        // Closing soonest first; no-date and not-yet-open after; closed last.
        all.sort(function (a, b) {
          var ka = a.daysLeft == null ? 9999 : a.daysLeft < 0 ? 99999 : a.daysLeft;
          var kb = b.daysLeft == null ? 9999 : b.daysLeft < 0 ? 99999 : b.daysLeft;
          return ka - kb || String(b.publishedAt).localeCompare(String(a.publishedAt));
        });
        render();
      }).catch(function () { failed = true; render(); });
    }
    function clearAll() {
      f = { q: '', edu: '', cat: '', board: '', state: '', soon: false };
      qEl.value = ''; soonEl.checked = false;
      syncUrl(); render();
    }

    var timer;
    qEl.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () { f.q = qEl.value.trim(); syncUrl(); render(); }, 120);
    });
    soonEl.addEventListener('change', function () { f.soon = soonEl.checked; syncUrl(); render(); });
    document.querySelectorAll('select[data-f]').forEach(function (s) {
      s.addEventListener('change', function () { f[s.dataset.f] = s.value; syncUrl(); render(); });
    });
    $('#edu').addEventListener('click', function (e) {
      var b = e.target.closest('[data-edu]');
      if (!b) return;
      f.edu = b.dataset.edu; syncUrl(); render();
    });
    document.addEventListener('click', function (e) { if (e.target.closest('[data-clear]')) clearAll(); });
    $('#clear').addEventListener('click', clearAll);

    setupLang(render);
    load();
  }

  /* ── detail page ──────────────────────────────────────── */
  function detailPage() {
    var m = location.pathname.match(/^\/job\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/);
    var slug = m ? m[1] : new URLSearchParams(location.search).get('slug');
    var root = $('#detail'), job = null, err = null;

    function jsonLd(j) {
      var types = { 'full-time': 'FULL_TIME', full_time: 'FULL_TIME', permanent: 'FULL_TIME', regular: 'FULL_TIME', 'part-time': 'PART_TIME', part_time: 'PART_TIME', contract: 'CONTRACTOR', contractual: 'CONTRACTOR', temporary: 'TEMPORARY', apprentice: 'INTERN', apprenticeship: 'INTERN', internship: 'INTERN' };
      var ld = {
        '@context': 'https://schema.org', '@type': 'JobPosting',
        title: j.titleEn,
        description: (j.summaryEn || j.titleEn + ' — ' + j.organisation).replace(/\n/g, '<br>'),
        datePosted: j.publishedAt || undefined,
        validThrough: j.applicationsCloseAt || undefined,
        employmentType: types[String(j.employmentType || '').toLowerCase()] || undefined,
        hiringOrganization: { '@type': 'Organization', name: j.organisation },
        jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: j.location || undefined, addressRegion: j.state || undefined, addressCountry: 'IN' } },
        totalJobOpenings: j.vacancyCount || undefined,
        directApply: false,
        url: location.origin + '/job/' + j.slug
      };
      if (j.payMinMinor || j.payMaxMinor) {
        ld.baseSalary = { '@type': 'MonetaryAmount', currency: 'INR', value: { '@type': 'QuantitativeValue', minValue: j.payMinMinor ? j.payMinMinor / 100 : undefined, maxValue: j.payMaxMinor ? j.payMaxMinor / 100 : undefined, unitText: 'MONTH' } };
      }
      var s = document.getElementById('ld') || document.createElement('script');
      s.type = 'application/ld+json'; s.id = 'ld';
      s.textContent = JSON.stringify(ld).replace(/</g, '\\u003c');
      document.head.appendChild(s);
    }
    function render() {
      if (err) {
        var nf = err.status === 404 || !slug;
        root.innerHTML = '<div class="detail"><div style="grid-column:1/-1">' +
          stateBox(nf ? ICON_SEARCH : ICON_WARN, t(nf ? 'notFoundH' : 'errH'), t(nf ? 'notFoundP' : 'errP'),
            '<a class="btn primary" href="/">' + esc(t('back').replace('← ', '')) + '</a>') + '</div></div>';
        return;
      }
      if (!job) { root.innerHTML = '<div class="detail"><div class="skel" style="height:420px"></div><div class="skel"></div></div>'; return; }
      var j = job, b = badge(j);
      document.title = title(j) + ' — ' + j.organisation + ' | Nextstep4u Jobs';
      var md = document.querySelector('meta[name="description"]');
      if (md) md.content = j.titleEn + ' at ' + j.organisation + (j.applicationsCloseAt ? '. Last date ' + fmtDate(j.applicationsCloseAt) : '') + '. Official notification, eligibility, pay and dates.';

      var kv = [];
      kv.push([t('org'), j.organisation]);
      if (j.vacancyCount) kv.push([t('vac'), t('vacancies')(j.vacancyCount), j.vacancyDetail]);
      if (qual(j)) kv.push([t('edu'), qual(j)]);
      if (age(j)) kv.push([t('age'), age(j), j.ageNote]);
      if (pay(j)) kv.push([t('pay'), pay(j), j.payMinMinor || j.payMaxMinor ? j.payNote : null]);
      if (j.feeMinor != null) kv.push([t('fee'), j.feeMinor === 0 ? t('free') : rupees(j.feeMinor), j.feeNote]);
      else if (j.feeNote) kv.push([t('fee'), j.feeNote]);
      if (j.location || j.state) kv.push([t('loc'), [j.location, j.state].filter(Boolean).join(', ')]);

      var dates = [
        [t('released'), j.notificationReleasedAt],
        [t('appOpen'), j.applicationsOpenAt],
        [t('appClose'), j.applicationsCloseAt, true],
        [t('exam'), j.examDate]
      ].filter(function (d) { return d[1]; });

      var summary = lang === 'ta' ? j.summaryTa || j.summaryEn : j.summaryEn || j.summaryTa;
      var apply = safeUrl(j.applicationUrl), notif = safeUrl(j.notificationUrl);
      var shareText = title(j) + ' — ' + j.organisation + (j.applicationsCloseAt ? ' (' + t('appClose') + ': ' + fmtDate(j.applicationsCloseAt) + ')' : '') + '\n' + location.origin + '/job/' + j.slug;
      var tags = [];
      if (j.board) tags.push('<span class="tag">' + esc(j.board) + '</span>');
      if (j.category) tags.push('<span class="tag">' + esc(j.category) + '</span>');
      (j.tags || []).forEach(function (x) { tags.push('<span class="tag">' + esc(x) + '</span>'); });

      root.innerHTML =
        '<div class="crumb"><a href="/">' + esc(t('back')) + '</a></div>' +
        '<div class="detail"><div>' +
          '<div class="d-head"><div class="org">' + esc(j.organisation) + '</div><h1>' + esc(title(j)) + '</h1>' +
          (altTitle(j) ? '<p class="alt">' + esc(altTitle(j)) + '</p>' : '') +
          (tags.length ? '<div class="row">' + tags.join('') + '</div>' : '') + '</div>' +
          '<section class="panel"><h2>' + esc(t('details')) + '</h2><dl class="kv">' + kv.map(function (x) {
            return '<div><dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + (x[2] ? '<small>' + esc(x[2]) + '</small>' : '') + '</dd></div>';
          }).join('') + '</dl></section>' +
          (summary ? '<section class="panel"><h2>' + esc(t('about')) + '</h2><p>' + esc(summary) + '</p></section>' : '') +
          (dates.length ? '<section class="panel"><h2>' + esc(t('dates')) + '</h2><ol class="timeline">' + dates.map(function (d) {
            return '<li' + (d[2] && j.daysLeft != null && j.daysLeft >= 0 && j.daysLeft <= 7 ? ' class="now"' : '') + '><b>' + esc(fmtDate(d[1])) + '</b><span>' + esc(d[0]) + '</span></li>';
          }).join('') + '</ol></section>' : '') +
        '</div><aside class="side">' +
          '<div class="panel">' +
            (j.daysLeft != null && j.daysLeft >= 0
              ? '<div class="big-days ' + b.cls + '">' + j.daysLeft + '</div><div class="note" style="margin:4px 0 14px">' + esc(t('daysToGo')) + (j.applicationsCloseAt ? ' · ' + esc(fmtDate(j.applicationsCloseAt)) : '') + '</div>'
              : '<p style="margin:0 0 14px"><span class="days ' + b.cls + '">' + esc(b.text) + '</span></p>') +
            '<div style="display:grid;gap:10px">' +
              (apply ? '<a class="btn primary" href="' + esc(apply) + '" target="_blank" rel="noopener nofollow">' + esc(t('apply')) + ' ↗</a>' : '') +
              (notif ? '<a class="btn ghost" href="' + esc(notif) + '" target="_blank" rel="noopener nofollow">' + esc(t('notif')) + '</a>' : '') +
              '<a class="btn wa" href="https://wa.me/?text=' + encodeURIComponent(shareText) + '" target="_blank" rel="noopener">' + esc(t('share')) + '</a>' +
            '</div>' +
            '<p class="note">' + (j.sourceVerifiedAt ? esc(t('verified')(fmtDate(j.sourceVerifiedAt))) + ' ' : '') + esc(t('always')) + '</p>' +
          '</div>' +
          (j.weTeach ? '<div class="panel teach-box"><h2>' + esc(t('teachH')) + '</h2><p>' + esc(t('teachP')) + '</p><a class="btn primary" style="margin-top:14px" href="' + MAIN + '">' + esc(t('teachBtn')) + '</a></div>' : '') +
        '</aside></div>' +
        // Phones: the apply box sits below the details, so keep the action in reach.
        ((apply || notif) ? '<div class="mbar"><div><b class="' + b.cls + '">' + esc(b.text) + '</b>' +
          (j.applicationsCloseAt ? '<span>' + esc(fmtDate(j.applicationsCloseAt)) + '</span>' : '') + '</div>' +
          '<a class="btn primary" href="' + esc(apply || notif) + '" target="_blank" rel="noopener nofollow">' + esc(apply ? t('applyShort') : 'PDF') + ' ↗</a></div>' : '');
    }

    setupLang(render);
    render();
    if (!slug) { err = { status: 404 }; render(); return; }
    getJSON('/jobs/' + encodeURIComponent(slug)).then(function (j) { job = j; jsonLd(j); render(); })
      .catch(function (e) { err = e; render(); });
  }

  var page = document.body.getAttribute('data-page');
  if (page === 'list') listPage();
  else if (page === 'detail') detailPage();
})();
