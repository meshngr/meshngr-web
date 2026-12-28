(function () {
  // Single launch-state constant for App Store CTA badges across all pages.
  var APP_STORE_LAUNCHED = true;
  var APP_STORE_URL = 'https://apps.apple.com/app/meshngr/id6846440189';

  document.querySelectorAll('[data-appstore-cta]').forEach(function (el) {
    var lang = document.documentElement.lang;
    var labels = {
      da: ['Hent i App Store', 'Kommer snart i App Store'],
      de: ['Im App Store laden', 'Bald im App Store'],
      en: ['Download on the App Store', 'Coming soon to the App Store'],
    };
    var pair = labels[lang] || labels.en;
    el.setAttribute('href', APP_STORE_URL);
    var labelEl = el.querySelector('[data-appstore-label]');
    if (labelEl) {
      labelEl.textContent = APP_STORE_LAUNCHED ? pair[0] : pair[1];
    }
  });

  // Accessible mobile menu disclosure (<640px)
  document.querySelectorAll('[data-menu-toggle]').forEach(function (btn) {
    var targetId = btn.getAttribute('aria-controls');
    var panel = targetId ? document.getElementById(targetId) : null;
    if (!panel) return;
    btn.addEventListener('click', function () {
      var expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      panel.classList.toggle('is-open', !expanded);
    });
  });

  // Keyboard Left/Right support on horizontal phone gallery
  document.querySelectorAll('[data-gallery-wrap] .gallery').forEach(function (track) {
    track.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowRight') { ev.preventDefault(); track.scrollBy({ left: 262, behavior: 'smooth' }); }
      if (ev.key === 'ArrowLeft') { ev.preventDefault(); track.scrollBy({ left: -262, behavior: 'smooth' }); }
    });
  });

  var reduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Map Story animation: one-shot play once on scroll into view (stays on final wide frame);
  // static final 1:1 square frame under prefers-reduced-motion.
  document.querySelectorAll('[data-map-story]').forEach(function (card) {
    if (reduced || !('IntersectionObserver' in window)) {
      card.classList.add('is-static');
      return;
    }
    var storyIo = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            card.classList.add('is-playing');
            storyIo.unobserve(card);
          }
        });
      },
      { threshold: 0.25 },
    );
    storyIo.observe(card);
  });

  // Progressive-enhancement scroll reveal: content is visible by default.
  // Only hide below-the-fold sections when JS runs, with generous rootMargin + 1.5s failsafe.
  var revealEls = Array.from(document.querySelectorAll('.reveal'));
  if (reduced || !('IntersectionObserver' in window) || !revealEls.length) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }
  document.documentElement.classList.add('js-reveal');
  var vh = window.innerHeight || 800;
  revealEls.forEach(function (el) {
    if (el.getBoundingClientRect().top < vh * 1.15) {
      el.classList.add('is-visible');
    }
  });
  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01, rootMargin: '0px 0px 120px 0px' },
  );
  revealEls.forEach(function (el) {
    if (!el.classList.contains('is-visible')) io.observe(el);
  });
  setTimeout(function () {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }, 1500);
})();

// Public support board: open accepted bugs + feature requests, exported as public-safe
// JSON (id, title, kind) from the app repo by a GitHub Action. Optional ?demo=1 uses sample data.
(function () {
  var board = document.querySelector('[data-support-board]');
  if (!board) return;

  var docLang = document.documentElement.lang;
  var boardLang = docLang === 'da' || docLang === 'de' ? docLang : 'en';
  var copy =
    boardLang === 'de'
      ? {
          loading: 'Offene Einträge werden geladen…',
          empty: 'Derzeit gibt es keine offenen Fehler oder Wünsche.',
          error: 'Die Liste der offenen Einträge konnte gerade nicht geladen werden.',
          bug: 'Fehler',
          feature: 'Wunsch',
        }
      : boardLang === 'da'
      ? {
          loading: 'Henter åbne sager…',
          empty: 'Der er ingen åbne fejl eller ønsker lige nu.',
          error: 'Listen over åbne sager kunne ikke hentes lige nu.',
          bug: 'Fejl',
          feature: 'Ønske',
        }
      : {
          loading: 'Loading open issues…',
          empty: 'There are no open bugs or feature requests right now.',
          error: 'Could not load the open issues list right now.',
          bug: 'Bug',
          feature: 'Feature',
        };

  function setBoardMessage(text, state) {
    board.innerHTML = '';
    var p = document.createElement('p');
    p.className = 'support-board-status' + (state ? ' support-board-status--' + state : '');
    p.textContent = text;
    board.appendChild(p);
  }

  function renderIssues(items) {
    var filtered = (items || []).filter(function (item) {
      return item && (item.kind === 'bug' || item.kind === 'feature') && item.title;
    });
    if (!filtered.length) {
      setBoardMessage(copy.empty, 'empty');
      return;
    }
    board.innerHTML = '';
    var list = document.createElement('ul');
    list.className = 'support-board-list';
    filtered.forEach(function (item) {
      var li = document.createElement('li');
      li.className = 'support-board-item support-board-item--' + item.kind;
      var row = document.createElement('div');
      row.className = 'support-board-row';
      var badge = document.createElement('span');
      badge.className = 'support-board-kind';
      badge.textContent = copy[item.kind];
      var title = document.createElement('span');
      title.className = 'support-board-title';
      title.textContent = item.title;
      row.appendChild(badge);
      row.appendChild(title);
      li.appendChild(row);
      list.appendChild(li);
    });
    board.appendChild(list);
  }

  setBoardMessage(copy.loading, 'loading');

  var demo =
    typeof URLSearchParams !== 'undefined' &&
    new URLSearchParams(window.location.search).get('demo') === '1';

  if (demo) {
    renderIssues([
      { id: 2, title: 'Sample bug: map pin stays after disconnect', kind: 'bug' },
      { id: 1, title: 'Sample feature: export chat as text', kind: 'feature' },
    ]);
    return;
  }

  fetch('/assets/support-board.json', { cache: 'no-cache' })
    .then(function (res) {
      if (!res.ok) throw new Error('support-board ' + res.status);
      return res.json();
    })
    .then(function (data) {
      renderIssues((data && data.items) || []);
    })
    .catch(function () {
      setBoardMessage(copy.error, 'error');
    });
})();

// Public roadmap: reads /assets/roadmap.json, synced by a GitHub Action from the
// app backlog (public-safe fields only). No GitHub API calls from the browser.
(function () {
  var board = document.querySelector('[data-roadmap-board]');
  if (!board) return;
  var docLang = document.documentElement.lang;
  var lang = docLang === 'da' || docLang === 'de' ? docLang : 'en';
  var copy = {
    en: { loading: 'Loading roadmap…', empty: 'Nothing on the roadmap right now.', error: 'Could not load the roadmap right now.',
      macSoon: 'Coming soon for Mac', platforms: 'Planned platforms', planned: 'Planned features',
      shipped: 'Available now on iPhone', macAvailable: 'Available now on Mac', plannedBadge: 'Planned' },
    da: { loading: 'Henter køreplan…', empty: 'Der er intet på køreplanen lige nu.', error: 'Køreplanen kunne ikke hentes lige nu.',
      macSoon: 'Kommer snart til Mac', platforms: 'Planlagte platforme', planned: 'Planlagte funktioner',
      shipped: 'Klar nu til iPhone', macAvailable: 'Klar nu til Mac', plannedBadge: 'Planlagt' },
    de: { loading: 'Roadmap wird geladen…', empty: 'Derzeit steht nichts auf der Roadmap.', error: 'Die Roadmap konnte gerade nicht geladen werden.',
      macSoon: 'Bald für den Mac', platforms: 'Geplante Plattformen', planned: 'Geplante Funktionen',
      shipped: 'Jetzt für iPhone verfügbar', macAvailable: 'Jetzt für den Mac verfügbar', plannedBadge: 'Geplant' }
  }[lang];

  // Optional translations by GitHub issue number. New or renamed issues use their GitHub title.
  var translations = {
    20: { en: 'Manage your MeshCore helpers over radio', da: 'Administrér dine MeshCore-hjælpere via radio', de: 'Deine MeshCore-Helfer per Funk verwalten' },
    21: { en: 'Update MeshCore mailbox firmware over radio', da: 'Opdatér firmware på MeshCore-postkasser via radio', de: 'Firmware von MeshCore-Briefkästen per Funk aktualisieren' },
    22: { en: 'Update supported MeshCore radios over Bluetooth', da: 'Opdatér understøttede MeshCore-radioer via Bluetooth', de: 'Unterstützte MeshCore-Funkgeräte per Bluetooth aktualisieren' },
    23: { en: 'Connect a radio to your Mac with a USB cable', da: 'Forbind en radio til din Mac med et USB-kabel', de: 'Ein Funkgerät per USB-Kabel mit deinem Mac verbinden' },
    24: { en: 'Flash radio firmware from Meshtastic to MeshCore', da: 'Skift en radios firmware fra Meshtastic til MeshCore', de: 'Firmware eines Funkgeräts von Meshtastic auf MeshCore umstellen' },
    25: { en: 'Android app', da: 'Android-app', de: 'Android-App' },
    26: { en: 'Windows app', da: 'Windows-app', de: 'Windows-App' },
    27: { en: 'Linux app', da: 'Linux-app', de: 'Linux-App' },
    28: { en: 'Support for Meshtastic radios', da: 'Understøttelse af Meshtastic-radioer', de: 'Unterstützung für Meshtastic-Funkgeräte' },
    33: { en: 'Install firmware and switch a radio between MeshCore and Meshtastic from your Mac', da: 'Installér firmware og skift en radio mellem MeshCore og Meshtastic fra din Mac', de: 'Firmware installieren und ein Funkgerät am Mac zwischen MeshCore und Meshtastic umstellen' },
    35: { en: 'Use up to three radios at the same time', da: 'Brug op til tre radioer samtidig', de: 'Bis zu drei Funkgeräte gleichzeitig nutzen' },
    40: { en: 'Meshngr for Mac', da: 'Meshngr til Mac', de: 'Meshngr für den Mac' },
    41: { en: 'Built-in offline maps with street names, contacts and search', da: 'Indbyggede offlinekort med vejnavne, kontakter og søgning', de: 'Integrierte Offline-Karten mit Straßennamen, Kontakten und Suche' }
  };

  function cleanTitle(title) {
    return String(title || '').replace(/^(Story|Epic|Feature|Task|Bug):\s*/i, '').trim();
  }

  function titleFor(item) {
    if (item.title && typeof item.title === 'object') return item.title[lang] || item.title.en || '';
    var title = cleanTitle(item.title);
    var t = translations[item.id];
    if (lang !== 'en' && t && t.en === title && t[lang]) return t[lang];
    return title;
  }

  function msg(text, state) {
    board.textContent = '';
    var p = document.createElement('p');
    p.className = 'support-board-status support-board-status--' + state;
    p.textContent = text;
    board.appendChild(p);
  }

  function group(heading, items, badgeText, done) {
    if (!items.length) return;
    var h = document.createElement('h3');
    h.className = 'roadmap-group-title';
    h.textContent = heading;
    board.appendChild(h);
    var list = document.createElement('ul');
    list.className = 'support-board-list';
    items.forEach(function (item) {
      var li = document.createElement('li');
      li.className = 'support-board-item roadmap-item' + (done ? ' roadmap-item--done' : '');
      li.setAttribute('data-roadmap-id', String(item.id));
      var row = document.createElement('div');
      row.className = 'support-board-row roadmap-row';
      var badge = document.createElement('span');
      badge.className = 'support-board-kind';
      badge.textContent = badgeText;
      var title = document.createElement('span');
      title.className = 'support-board-title roadmap-title';
      title.textContent = titleFor(item);
      row.appendChild(badge);
      row.appendChild(title);
      li.appendChild(row);
      list.appendChild(li);
    });
    board.appendChild(list);
  }

  fetch('/assets/roadmap.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) {
      var items = ((data && data.items) || []).filter(function (i) { return i && titleFor(i); });
      if (!items.length) { msg(copy.empty, 'empty'); return; }

      // Mac-only development can be finished before the Mac app clears Apple review.
      // Close the Mac release issue (#40) only once the Mac app is publicly available.
      var macRelease = items.filter(function (i) { return i.id === 40; })[0];
      var macLive = !!macRelease && macRelease.state === 'closed';
      var groups = { macSoon: [], platforms: [], planned: [], shipped: [], macAvailable: [] };
      var order = [40, 23, 33, 24, 25, 26, 27, 41, 28, 35, 22, 20, 21];
      items = items.slice().sort(function (a, b) {
        var ai = order.indexOf(a.id), bi = order.indexOf(b.id);
        if (ai !== -1 && bi !== -1) return ai - bi;
        if (ai !== -1) return -1;
        if (bi !== -1) return 1;
        return (a.id || 0) - (b.id || 0);
      });

      items.forEach(function (item) {
        var title = typeof item.title === 'string' ? item.title : '';
        var isMac = [23, 24, 33, 40].indexOf(item.id) !== -1 ||
          /\b(mac|macos|mac app store)\b/i.test(title);
        if (isMac) {
          groups[macLive && item.state === 'closed' ? 'macAvailable' : 'macSoon'].push(item);
        } else if (item.state === 'closed' || item.state === 'available') {
          groups.shipped.push(item);
        } else if ([25, 26, 27].indexOf(item.id) !== -1 || item.group === 'platforms') {
          groups.platforms.push(item);
        } else {
          groups.planned.push(item);
        }
      });

      board.textContent = '';
      group(copy.macSoon, groups.macSoon, 'Mac', false);
      group(copy.platforms, groups.platforms, copy.plannedBadge, false);
      group(copy.planned, groups.planned, copy.plannedBadge, false);
      group(copy.shipped, groups.shipped, 'iPhone', false);
      group(copy.macAvailable, groups.macAvailable, 'Mac', false);
    })
    .catch(function () { msg(copy.error, 'error'); });
})();
