/* ==========================================================================
   NULL ITSM — shared design-system shell renderer
   File: js/null-shell.js  ·  Version 1.0.0  ·  2026-12-08
   --------------------------------------------------------------------------
   Renders the platform shell (charcoal top toolbar, horizontal module nav,
   Pearl contextual sidebar) from a per-page config:

     window.NullShell.render({
       activeModule: 'patching',                 // optional; auto-detected
       modules: [{ id, label, href, icon }],     // optional; 9 defaults
       sidebar: [{ section, collapsible, collapsed,
                   items: [{ label, href, active, badge, badgeTone }] }],
       orgName, userName, userRole,              // shown in sidebar / chip
       notifications: 3,                         // badge count, or
       notifications: [{ title, body, time, tone, href }],  // panel items
       searchPlaceholder, searchHref, onSearch,  // search behaviour
       onSignOut, signOutHref,                   // sign-out behaviour
       contentSelector: '#null-page-content',    // moved into .null-main
       mountSelector: '#null-shell-root'         // optional mount point
     });

   Dependencies: none. It does NOT depend on or modify js/null-api.js, and
   it does not touch the frozen registration-track files. It owns the theme
   UI (same localStorage key "null-itsm-theme" and same
   [data-null-theme-toggle] contract as the per-page theme switcher); pages
   adopting the shell remove their inline null-theme-script and null-theme
   styles — see shell-contract.md. The head boot script that applies the
   stored theme before first paint stays on every page.
   ========================================================================== */
(function () {
  'use strict';

  var VERSION = '1.0.0';
  var THEME_KEY = 'null-itsm-theme';
  var CHOICES = ['light', 'dark', 'system'];
  var LABELS = { light: 'Light', dark: 'Dark', system: 'System' };

  var ICONS = {
    light: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2"/></svg>',
    dark: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    system: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>'
  };

  /* Feather-style stroke icons, same 24x24 line style as the existing nav. */
  var MODULE_ICONS = {
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
    tickets: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 1 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 11v2"/><path d="M13 17v2"/></svg>',
    endpoints: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>',
    patching: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
    vulnerabilities: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    assets: '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/></svg>',
    changes: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 0 1 15.36-6.36L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.36 6.36L3 16"/><path d="M3 21v-5h5"/></svg>',
    analytics: '<svg viewBox="0 0 24 24" aria-hidden="true"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
    admin: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>'
  };

  /* The nine platform modules, in order. Hrefs are the real page files. */
  var DEFAULT_MODULES = [
    { id: 'home', label: 'Command Center', href: 'null-itsm-command-center.html' },
    { id: 'tickets', label: 'Tickets', href: 'null-itsm-tickets.html' },
    { id: 'endpoints', label: 'Endpoints', href: 'null-itsm-endpoints.html' },
    { id: 'patching', label: 'Patching', href: 'null-itsm-patching.html' },
    { id: 'vulnerabilities', label: 'Vulnerabilities', href: 'null-itsm-vulnerabilities.html' },
    { id: 'assets', label: 'Assets / CMDB', href: 'null-itsm-cmdb.html' },
    { id: 'changes', label: 'Changes', href: 'null-itsm-changes.html' },
    { id: 'analytics', label: 'Analytics', href: 'null-itsm-analytics.html' },
    { id: 'admin', label: 'Admin', href: 'null-itsm-platform-settings.html' }
  ];

  /* Default contextual sidebar per module, from the existing page set.
     Pages may override with their own `sidebar` config. */
  var DEFAULT_SIDEBAR = {
    home: [{ section: 'Command Center', items: [
      { label: 'Overview', href: 'null-itsm-command-center.html' }
    ] }],
    tickets: [{ section: 'Service Desk', items: [
      { label: 'Tickets', href: 'null-itsm-tickets.html' },
      { label: 'Ticket Queue', href: 'null-itsm-ticket-queue.html' },
      { label: 'Requests', href: 'null-itsm-requests.html' },
      { label: 'Knowledge Base', href: 'null-itsm-knowledge-base.html' },
      { label: 'Service Catalog', href: 'null-itsm-service-catalog.html' },
      { label: 'Problem Management', href: 'null-itsm-problem-management.html' },
      { label: 'Service Levels', href: 'null-itsm-sla.html' },
      { label: 'Major Incidents', href: 'null-itsm-major-incidents.html' },
        { label: 'On-Call', href: 'null-itsm-on-call.html' },
      { label: 'Workflows', href: 'null-itsm-workflows.html' },
      { label: 'Forms', href: 'null-itsm-forms.html' },
      { label: 'Reporting', href: 'null-itsm-reporting.html' },
      { label: 'Templates', href: 'null-itsm-templates.html' },
      { label: 'Releases', href: 'null-itsm-releases.html' }
    ] }],
    endpoints: [{ section: 'IT Operations', items: [
      { label: 'Endpoints', href: 'null-itsm-endpoints.html' },
      { label: 'Endpoint Groups', href: 'null-itsm-endpoint-groups.html' }
    ] }],
    patching: [{ section: 'Patching', items: [
      { label: 'Patching Overview', href: 'null-itsm-patching.html' }
    ] }],
    vulnerabilities: [{ section: 'Security', items: [
      { label: 'Vulnerabilities', href: 'null-itsm-vulnerabilities.html' }
    ] }],
    assets: [{ section: 'Assets', items: [
      { label: 'Assets / CMDB', href: 'null-itsm-cmdb.html' },
      { label: 'System Manager', href: 'null-itsm-system-manager.html' }
    ] }],
    changes: [{ section: 'Change', items: [
      { label: 'Changes', href: 'null-itsm-changes.html' },
      { label: 'Problem Management', href: 'null-itsm-problem-management.html' }
    ] }],
    analytics: [{ section: 'Analytics', items: [
      { label: 'Reports & Analytics', href: 'null-itsm-analytics.html' }
    ] }],
    admin: [{ section: 'Administration', items: [
      { label: 'Platform Settings', href: 'null-itsm-platform-settings.html' },
      { label: 'Organization Users', href: 'null-itsm-organization-users.html' },
      { label: 'Platform Admin Users', href: 'null-itsm-platform-admin-users.html' },
      { label: 'Platform Audit Logs', href: 'null-itsm-platform-audit-logs.html' },
      { label: 'Tenant Management', href: 'null-itsm-tenant-management.html' },
      { label: 'Assignment Groups', href: 'null-itsm-assignment-groups.html' }
    ] }]
  };

  var BELL_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>';
  var HELP_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
  var CHEV_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';

  /* ------------------------------------------------------------------ utils */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function initials(name) {
    var parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'NU';
    return parts.map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase();
  }

  function currentFile() {
    var p = window.location.pathname.split('/').pop() || '';
    return p.split('?')[0].split('#')[0] || 'null-itsm-command-center.html';
  }

  function fileOf(href) {
    return String(href || '').split('/').pop().split('?')[0].split('#')[0];
  }

  /* ------------------------------------------------------------------ theme */
  var mq = window.matchMedia('(prefers-color-scheme: dark)');
  var themeMenu = null;
  var themeOpenFor = null;
  var themeWired = false;

  function currentChoice() {
    try {
      var v = window.localStorage.getItem(THEME_KEY);
      return CHOICES.indexOf(v) >= 0 ? v : 'light';
    } catch (e) { return 'light'; }
  }

  function resolveDark(choice) {
    return choice === 'dark' || (choice === 'system' && mq.matches);
  }

  function applyTheme(choice) {
    if (CHOICES.indexOf(choice) < 0) choice = 'light';
    var el = document.documentElement;
    el.setAttribute('data-theme', resolveDark(choice) ? 'dark' : 'light');
    el.setAttribute('data-theme-choice', choice);
    try { window.localStorage.setItem(THEME_KEY, choice); } catch (e) { /* private mode */ }
    syncThemeUI(choice);
  }

  function syncThemeUI(choice) {
    var toggles = document.querySelectorAll('[data-null-theme-toggle]');
    for (var i = 0; i < toggles.length; i++) {
      var btn = toggles[i];
      btn.setAttribute('aria-label', 'Theme: ' + LABELS[choice] + ' — change theme');
      btn.setAttribute('title', 'Theme: ' + LABELS[choice]);
      var icon = btn.querySelector('.null-theme-icon');
      if (icon) icon.innerHTML = ICONS[choice];
      var label = btn.querySelector('.null-theme-label');
      if (label) label.textContent = LABELS[choice];
    }
    var menu = document.getElementById('null-theme-menu');
    if (menu) {
      var items = menu.querySelectorAll('[data-theme-choice-item]');
      for (var j = 0; j < items.length; j++) {
        var on = items[j].getAttribute('data-theme-choice-item') === choice;
        items[j].setAttribute('aria-checked', on ? 'true' : 'false');
      }
    }
  }

  function buildThemeMenu() {
    /* Reuse a menu built by an earlier page script instead of duplicating
       the id="null-theme-menu" node. */
    var existing = document.getElementById('null-theme-menu');
    if (existing) { themeMenu = existing; return; }
    themeMenu = document.createElement('div');
    themeMenu.id = 'null-theme-menu';
    themeMenu.className = 'null-theme-menu';
    themeMenu.setAttribute('role', 'menu');
    themeMenu.setAttribute('aria-label', 'Theme');
    themeMenu.hidden = true;
    var html = '';
    for (var i = 0; i < CHOICES.length; i++) {
      var c = CHOICES[i];
      html += '<button type="button" role="menuitemradio" class="null-theme-option" data-theme-choice-item="' + c + '" aria-checked="false">' +
        '<span class="null-theme-option-icon">' + ICONS[c] + '</span>' +
        '<span class="null-theme-option-label">' + LABELS[c] + (c === 'system' ? ' (follows device)' : '') + '</span>' +
        '<span class="null-theme-option-check" aria-hidden="true">&#10003;</span></button>';
    }
    themeMenu.innerHTML = html;
    document.body.appendChild(themeMenu);
    themeMenu.addEventListener('click', function (ev) {
      var opt = ev.target.closest ? ev.target.closest('[data-theme-choice-item]') : null;
      if (!opt) return;
      applyTheme(opt.getAttribute('data-theme-choice-item'));
      closeThemeMenu(true);
    });
  }

  function positionThemeMenu(btn) {
    var r = btn.getBoundingClientRect();
    var mw = (themeMenu && themeMenu.offsetWidth) || 220;
    var left = Math.max(8, Math.min(r.right - mw, window.innerWidth - mw - 8));
    themeMenu.style.left = left + 'px';
    themeMenu.style.top = (r.bottom + 6) + 'px';
  }

  function openThemeMenu(btn) {
    if (!themeMenu) buildThemeMenu();
    themeOpenFor = btn;
    positionThemeMenu(btn);
    themeMenu.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    syncThemeUI(currentChoice());
    var checked = themeMenu.querySelector('[data-theme-choice-item][aria-checked="true"]');
    var first = checked || themeMenu.querySelector('[data-theme-choice-item]');
    if (first) first.focus();
  }

  function closeThemeMenu(restoreFocus) {
    var opener = themeOpenFor;
    if (themeMenu) themeMenu.hidden = true;
    if (opener) opener.setAttribute('aria-expanded', 'false');
    themeOpenFor = null;
    if (restoreFocus && opener && document.contains(opener)) opener.focus();
  }

  function wireTheme() {
    if (themeWired) { syncThemeUI(currentChoice()); return; }
    themeWired = true;
    var toggles = document.querySelectorAll('[data-null-theme-toggle]');
    for (var i = 0; i < toggles.length; i++) {
      (function (btn) {
        if (btn.__nullShellThemeWired) return;
        btn.__nullShellThemeWired = true;
        btn.addEventListener('click', function (ev) {
          ev.stopPropagation();
          if (themeMenu && !themeMenu.hidden && themeOpenFor === btn) { closeThemeMenu(); return; }
          openThemeMenu(btn);
        });
      })(toggles[i]);
    }
    document.addEventListener('click', function (ev) {
      if (themeMenu && !themeMenu.hidden && !themeMenu.contains(ev.target)) closeThemeMenu();
    });
    document.addEventListener('keydown', function (ev) {
      if (!themeMenu || themeMenu.hidden) return;
      if (ev.key === 'Escape') { closeThemeMenu(true); return; }
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        var items = themeMenu.querySelectorAll('[data-theme-choice-item]');
        if (!items.length) return;
        ev.preventDefault();
        var idx = Array.prototype.indexOf.call(items, document.activeElement);
        var next = ev.key === 'ArrowDown'
          ? items[(idx + 1) % items.length]
          : items[(idx - 1 + items.length) % items.length];
        next.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (themeMenu && !themeMenu.hidden && themeOpenFor) positionThemeMenu(themeOpenFor);
    });
    if (mq.addEventListener) mq.addEventListener('change', onSystemChange);
    else if (mq.addListener) mq.addListener(onSystemChange);
    syncThemeUI(currentChoice());
  }

  function onSystemChange() {
    if (currentChoice() === 'system') applyTheme('system');
  }

  /* ------------------------------------------------------- notifications */
  function notifCount(cfg) {
    if (typeof cfg.notifications === 'number') return Math.max(0, cfg.notifications);
    if (Array.isArray(cfg.notifications)) return cfg.notifications.length;
    return 0;
  }

  function setNotifCount(n) {
    var badge = document.getElementById('null-notif-badge');
    if (!badge) return;
    n = Math.max(0, parseInt(n, 10) || 0);
    badge.textContent = String(n);
    badge.hidden = n === 0;
    /* The count lives inside the bell button, whose aria-label would
       otherwise hide it from assistive tech entirely. */
    var bell = document.getElementById('null-shell-bell');
    if (bell) {
      bell.setAttribute('aria-label',
        n === 0 ? 'Notifications' : 'Notifications, ' + n + ' unread');
    }
  }

  function notifPanelHtml(cfg) {
    var items = Array.isArray(cfg.notifications) ? cfg.notifications : [];
    var head = '<div class="np-head">Notifications<span>' +
      (items.length ? esc(items.length) + ' unread' : 'Nothing new') + '</span></div>';
    if (!items.length) {
      return head + '<div class="null-notif-empty">No notifications.</div>';
    }
    var lis = items.map(function (it) {
      var tone = it.tone === 'critical' ? ' is-critical' : (it.tone === 'warn' ? ' is-warn' : '');
      var href = it.href ? esc(it.href) : '#';
      return '<li class="null-notif-item"><a href="' + href + '">' +
        '<span class="dot' + tone + '" aria-hidden="true"></span>' +
        '<span><span class="np-title">' + esc(it.title || '') + '</span>' +
        (it.body ? '<span class="np-body">' + esc(it.body) + '</span>' : '') +
        (it.time ? '<span class="np-time">' + esc(it.time) + '</span>' : '') +
        '</span></a></li>';
    }).join('');
    return head + '<ul class="null-notif-list">' + lis + '</ul>';
  }

  /* ---------------------------------------------------------------- render */
  var rendered = false;
  var activeCfg = null;

  function render(cfg) {
    cfg = cfg || {};
    if (rendered) {
      if (window.console && console.warn) console.warn('[NullShell] render() called twice; shell already exists.');
      return window.NullShell;
    }
    rendered = true;
    activeCfg = cfg;

    var modules = Array.isArray(cfg.modules) && cfg.modules.length ? cfg.modules : DEFAULT_MODULES;
    var file = currentFile();
    var activeModule = cfg.activeModule || null;
    if (!activeModule) {
      for (var m = 0; m < modules.length; m++) {
        if (fileOf(modules[m].href) === file) { activeModule = modules[m].id; break; }
      }
    }
    if (!activeModule) activeModule = 'home';

    var sidebar = Array.isArray(cfg.sidebar) && cfg.sidebar.length
      ? cfg.sidebar
      : (DEFAULT_SIDEBAR[activeModule] || DEFAULT_SIDEBAR.home);

    /* Pages seed placeholder identity values. Until /me resolves
       (or demo state is known) they must read as loading, not as a
       real organization, role, or person. applyShellIdentity in
       js/null-tickets.js replaces them with the signed-in identity;
       labelDemoIdentity below covers demo/down/signed-out. */
    var seedOrg = cfg.orgName === 'NULL Release Test';
    var seedRole = cfg.userRole === 'Service Desk Technician' || !cfg.userRole;
    var userName = cfg.userName || 'Loading user…';
    var userRole = seedRole ? 'Loading role…' : cfg.userRole;
    var orgName = seedOrg ? 'Loading organization…' : (cfg.orgName || '');
    /* Page-neutral default: the shell search is page-local, never a
       global search across tickets, assets, users, and knowledge. */
    var searchPlaceholder = cfg.searchPlaceholder || 'Search this page…';
    var count = notifCount(cfg);
    var hasCritical = Array.isArray(cfg.notifications) &&
      cfg.notifications.some(function (n) { return n.tone === 'critical'; });

    /* --- module nav --- */
    var modHtml = modules.map(function (mod) {
      var icon = mod.icon || MODULE_ICONS[mod.id] || '';
      var isActive = mod.id === activeModule;
      return '<li><a class="null-modnav-item' + (isActive ? ' active' : '') + '"' +
        ' href="' + esc(mod.href) + '"' +
        (isActive ? ' aria-current="page"' : '') +
        ' data-module="' + esc(mod.id) + '">' +
        (icon ? '<span class="ic">' + icon + '</span>' : '') +
        esc(mod.label) + '</a></li>';
    }).join('');

    /* --- contextual sidebar --- */
    var sideHtml = '';
    if (orgName) {
      sideHtml += '<div class="side-org"><div class="org-name">' + esc(orgName) + '</div>' +
        '<div class="org-meta">NULL ITSM</div></div>';
    }
    sideHtml += sidebar.map(function (sec, si) {
      var collapsible = !!sec.collapsible;
      var collapsed = !!sec.collapsed;
      var labelHtml;
      if (collapsible) {
        labelHtml = '<button type="button" class="null-side-label' + (collapsed ? ' closed' : '') + '"' +
          ' data-side-toggle="' + si + '" aria-expanded="' + (collapsed ? 'false' : 'true') + '">' +
          esc(sec.section) + '<span class="chev">' + CHEV_SVG + '</span></button>';
      } else {
        labelHtml = '<div class="null-side-label">' + esc(sec.section) + '</div>';
      }
      var items = (sec.items || []).map(function (it) {
        var isActive = it.active === true ||
          (it.active !== false && fileOf(it.href) === file);
        var badge = '';
        if (it.badge != null && String(it.badge) !== '') {
          var tone = it.badgeTone === 'critical' ? ' is-critical'
            : (it.badgeTone === 'gold' ? ' is-gold' : '');
          badge = '<span class="null-side-badge' + tone + '">' + esc(it.badge) + '</span>';
        }
        var icon = it.icon ? '<span class="ic">' + it.icon + '</span>' : '';
        return '<li><a class="null-side-item' + (isActive ? ' active' : '') + '"' +
          ' href="' + esc(it.href) + '"' +
          (isActive ? ' aria-current="page"' : '') + '>' +
          icon + esc(it.label) + badge + '</a></li>';
      }).join('');
      return '<div class="null-side-section">' + labelHtml +
        '<ul class="null-side-items' + (collapsed ? ' collapsed' : '') + '" data-side-items="' + si + '">' +
        items + '</ul></div>';
    }).join('');

    /* --- user menu --- */
    var userMenuLinks = '';
    if (Array.isArray(cfg.userMenu)) {
      userMenuLinks = cfg.userMenu.map(function (it) {
        return '<a class="um-link" href="' + esc(it.href || '#') + '">' + esc(it.label) + '</a>';
      }).join('');
    }

    var html =
      '<a class="null-skip-link" href="#null-main">Skip to main content</a>' +
      '<div class="null-shell" id="null-shell">' +
        '<header class="null-topbar">' +
          '<button type="button" class="null-menu-btn" id="null-shell-menu-btn" aria-label="Toggle navigation" aria-expanded="false">&#9776;</button>' +
          '<a class="null-brand" href="null-itsm-command-center.html"><span class="wm">NULL<sup>&reg;</sup></span><span class="sub">ITSM</span></a>' +
          '<span class="null-mobile-brand">NULL ITSM</span>' +
          '<div class="null-search"><span aria-hidden="true">&#8981;</span>' +
            '<input id="null-shell-search" type="search" placeholder="' + esc(searchPlaceholder) + '" aria-label="' + esc(searchPlaceholder) + '" /></div>' +
          /* Visible filtered-by chip for pages with no per-page search
             input to mirror the shell term into (cfg.searchFilterChip). */
          '<span id="null-shell-filter-chip" hidden style="display:none;align-items:center;gap:6px;flex:none;max-width:280px;border:1px solid currentColor;border-radius:999px;padding:3px 6px 3px 10px;font-size:12px">' +
            '<span id="null-shell-filter-chip-text" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap"></span>' +
            '<button type="button" id="null-shell-filter-chip-clear" aria-label="Clear search filter" style="border:0;background:none;color:inherit;cursor:pointer;font:inherit;padding:0 4px">&times;</button></span>' +
          '<div class="null-top-actions">' +
            '<button type="button" class="null-icon-btn" id="null-shell-bell" aria-label="' + (count === 0 ? 'Notifications' : 'Notifications, ' + count + ' unread') + '" aria-haspopup="true" aria-expanded="false">' + BELL_SVG +
              '<span class="null-notif-badge' + (hasCritical ? ' is-critical' : '') + '" id="null-notif-badge"' + (count === 0 ? ' hidden' : '') + '>' + esc(count) + '</span></button>' +
            '<button type="button" class="null-icon-btn" id="null-shell-help" aria-label="Help" title="Help centre — Service Desk documentation">' + HELP_SVG + '</button>' +
            '<button type="button" class="null-theme-toggle" data-null-theme-toggle aria-label="Theme: Light — change theme" aria-haspopup="true" aria-expanded="false" title="Theme: Light"><span class="null-theme-icon"></span><span class="null-theme-label">Light</span></button>' +
            '<div class="null-user-wrap">' +
              '<button type="button" class="null-user-chip" id="null-shell-user-chip" aria-haspopup="true" aria-expanded="false">' +
                '<span class="avatar" data-session-avatar>' + esc(initials(userName)) + '</span>' +
                '<span class="who"><b data-session-user>' + esc(userName) + '</b><span class="role">' + esc(userRole) + '</span></span></button>' +
              '<div class="null-user-menu" id="null-shell-user-menu" role="menu" aria-label="Account" hidden>' +
                '<div class="um-head"><b data-session-user>' + esc(userName) + '</b><span>' + esc(userRole) + (orgName ? ' · ' + esc(orgName) : '') + '</span></div>' +
                '<p class="um-note">Signed in to NULL ITSM.</p>' +
                userMenuLinks +
                '<button type="button" class="signout-btn" id="null-shell-sign-out" data-sign-out>Sign out</button>' +
              '</div>' +
            '</div>' +
            '<div class="null-notif-panel" id="null-shell-notif-panel" role="region" aria-label="Notifications" hidden>' + notifPanelHtml(cfg) + '</div>' +
          '</div>' +
        '</header>' +
        '<nav class="null-modnav" aria-label="Modules"><ul class="null-modnav-list">' + modHtml + '</ul></nav>' +
        '<div class="null-body">' +
          '<aside class="null-sidebar" aria-label="Section navigation">' + sideHtml + '</aside>' +
          '<div class="null-sidebar-backdrop" id="null-shell-backdrop" aria-hidden="true"></div>' +
          '<main class="null-main" id="null-main" tabindex="-1"></main>' +
        '</div>' +
      '</div>';

    /* --- mount --- */
    var mount = null;
    if (cfg.mountSelector) mount = document.querySelector(cfg.mountSelector);
    if (!mount) mount = document.querySelector('#null-shell-root');
    if (mount) {
      mount.innerHTML = html;
    } else {
      var tmp = document.createElement('div');
      tmp.innerHTML = html;
      document.body.insertBefore(tmp.firstChild, document.body.firstChild);
    }

    /* --- move the page's own content into .null-main --- */
    var content = null;
    if (cfg.contentSelector) content = document.querySelector(cfg.contentSelector);
    if (!content) content = document.querySelector('#null-page-content');
    if (!content) content = document.querySelector('main');
    var main = document.getElementById('null-main');
    if (content && main && content !== main) {
      main.appendChild(content);
      content.hidden = false;
    }

    wire(cfg);
    wireModalHelper();
    wireTabHelper();
    return window.NullShell;
  }

  function wire(cfg) {
    var shell = document.getElementById('null-shell');

    /* Mobile sidebar toggle */
    var menuBtn = document.getElementById('null-shell-menu-btn');
    var backdrop = document.getElementById('null-shell-backdrop');
    function setSidebarOpen(open) {
      shell.classList.toggle('null-shell--sidebar-open', open);
      if (menuBtn) menuBtn.setAttribute('aria-expanded', String(open));
    }
    if (menuBtn) menuBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setSidebarOpen(!shell.classList.contains('null-shell--sidebar-open'));
    });
    if (backdrop) backdrop.addEventListener('click', function () { setSidebarOpen(false); });

    /* Collapsible sidebar sections */
    var toggles = shell.querySelectorAll('[data-side-toggle]');
    for (var i = 0; i < toggles.length; i++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          var idx = btn.getAttribute('data-side-toggle');
          var list = shell.querySelector('[data-side-items="' + idx + '"]');
          var closed = btn.classList.toggle('closed');
          if (list) list.classList.toggle('collapsed', closed);
          btn.setAttribute('aria-expanded', String(!closed));
        });
      })(toggles[i]);
    }

    /* Search: Enter fires an event, an optional callback, or an optional
       navigation. The shell never invents a search destination. */
    var search = document.getElementById('null-shell-search');
    /* Named filterChip, not chip: wire() later declares var chip for
       the user menu, which would overwrite this in function scope. */
    var filterChip = document.getElementById('null-shell-filter-chip');
    var filterChipText = document.getElementById('null-shell-filter-chip-text');
    function updateChip(q) {
      if (!filterChip || !cfg.searchFilterChip) return;
      if (q) {
        filterChipText.textContent = 'Filtered by "' + q + '"';
        filterChip.hidden = false;
        filterChip.style.display = 'inline-flex';
      } else {
        filterChip.hidden = true;
        filterChip.style.display = 'none';
        filterChipText.textContent = '';
      }
    }
    var chipClear = document.getElementById('null-shell-filter-chip-clear');
    if (chipClear) chipClear.addEventListener('click', function () {
      if (search) search.value = '';
      updateChip('');
      document.dispatchEvent(new CustomEvent('null-shell:search', { detail: { query: '' } }));
      if (search) search.focus();
    });
    if (search) {
      search.addEventListener('keydown', function (ev) {
        if (ev.key !== 'Enter') return;
        var q = search.value.trim();
        updateChip(q);
        document.dispatchEvent(new CustomEvent('null-shell:search', { detail: { query: q } }));
        if (typeof cfg.onSearch === 'function') { cfg.onSearch(q); return; }
        if (cfg.searchHref) {
          window.location.href = cfg.searchHref + '?q=' + encodeURIComponent(q);
        }
      });
    }

    /* Notifications panel */
    var bell = document.getElementById('null-shell-bell');
    var panel = document.getElementById('null-shell-notif-panel');
    if (bell && panel) {
      bell.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = panel.hidden;
        panel.hidden = !open;
        bell.setAttribute('aria-expanded', String(open));
        if (open) {
          var target = panel.querySelector('a[href], button:not([disabled])');
          if (!target) { panel.setAttribute('tabindex', '-1'); target = panel; }
          target.focus();
        }
      });
      document.addEventListener('click', function (e) {
        if (!panel.hidden && !panel.contains(e.target) && !bell.contains(e.target)) {
          panel.hidden = true;
          bell.setAttribute('aria-expanded', 'false');
        }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !panel.hidden) {
          panel.hidden = true;
          bell.setAttribute('aria-expanded', 'false');
          bell.focus();
        }
      });
    }

    /* Help button: opens the Knowledge Base, the Service Desk
       documentation home. Pages may still listen for the event. */
    var help = document.getElementById('null-shell-help');
    if (help) {
      help.addEventListener('click', function () {
        document.dispatchEvent(new CustomEvent('null-shell:help'));
        if (!/null-itsm-knowledge-base\.html$/.test(window.location.pathname)) {
          window.location.href = 'null-itsm-knowledge-base.html';
        }
      });
    }

    /* User chip menu */
    var chip = document.getElementById('null-shell-user-chip');
    var menu = document.getElementById('null-shell-user-menu');
    if (chip && menu) {
      chip.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = menu.hidden;
        menu.hidden = !open;
        chip.setAttribute('aria-expanded', String(open));
        if (open) {
          var target = menu.querySelector('a[href], button:not([disabled])');
          if (target) target.focus();
        }
      });
      document.addEventListener('click', function (e) {
        if (!menu.hidden && !menu.contains(e.target) && !chip.contains(e.target)) {
          menu.hidden = true;
          chip.setAttribute('aria-expanded', 'false');
        }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !menu.hidden) {
          menu.hidden = true;
          chip.setAttribute('aria-expanded', 'false');
          chip.focus();
        }
        if (!menu.hidden && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
          var items = menu.querySelectorAll('a[href], button:not([disabled])');
          if (!items.length) return;
          e.preventDefault();
          var idx = Array.prototype.indexOf.call(items, document.activeElement);
          var next = e.key === 'ArrowDown'
            ? items[(idx + 1) % items.length]
            : items[(idx - 1 + items.length) % items.length];
          next.focus();
        }
      });
    }

    /* Sign out: page callback first, then the existing auth session, then
       the sign-in page. Never invents a session of its own. */
    var signOut = document.getElementById('null-shell-sign-out');
    if (signOut) {
      signOut.addEventListener('click', function (e) {
        e.preventDefault();
        if (typeof cfg.onSignOut === 'function') { cfg.onSignOut(); return; }
        if (window.NULLAuth && typeof window.NULLAuth.signOut === 'function') {
          window.NULLAuth.signOut();
          return;
        }
        window.location.href = cfg.signOutHref || 'null-itsm-sign-in.html';
      });
    }

    /* Theme UI (same key, choices and menu contract as the per-page
       switcher; see shell-contract.md for the adoption note). */
    wireTheme();

    /* The per-page demo access script appends a "View as Platform
       Admin (demo)" switch to the user menu without knowing whether
       a backend is configured. That switch is demo-only: when the API
       bridge is configured (api, down, or signed-out states), remove
       the switch and its demo note and clear the stale flag. The
       inline script runs after render, so sweep a few times. */
    function sweepPlatformDemoSwitch() {
      var B = window.NULLApi;
      var configured = !!(B && typeof B.isConfigured === 'function' && B.isConfigured());
      if (!configured) return;
      try { sessionStorage.removeItem('null-itsm-platform-mode'); } catch (e) {}
      document.querySelectorAll('.um-switch').forEach(function (el) { el.remove(); });
      document.querySelectorAll('.um-note').forEach(function (el) {
        if (/demo view/i.test(el.textContent || '')) el.textContent = 'Signed in to NULL ITSM.';
      });
      document.body.classList.remove('platform-mode');
    }
    [0, 300, 1000, 2500].forEach(function (ms) { setTimeout(sweepPlatformDemoSwitch, ms); });

    /* Escape closes the mobile sidebar too. */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setSidebarOpen(false);
    });
  }

  function setActiveModule(id) {
    var items = document.querySelectorAll('.null-modnav-item');
    for (var i = 0; i < items.length; i++) {
      var on = items[i].getAttribute('data-module') === id;
      items[i].classList.toggle('active', on);
      if (on) items[i].setAttribute('aria-current', 'page');
      else items[i].removeAttribute('aria-current');
    }
  }


  /* ------------------------------------------------- modal behavior */
  /* Every page renders its own dialogs (static .modal-wrap toggled
     .open, JS-inserted [role="dialog"], hidden backdrops) and none of
     them trapped focus, restored focus, or reliably moved focus in.
     aria-modal="true" was asserted but not enforced: Tab walked into
     the page behind every modal. This helper watches for open
     dialogs and supplies the missing behavior centrally: initial
     focus, Tab trap, Escape close, focus restore. It never creates
     or destroys page state; closing uses the page's own close
     control when one exists. */
  var modalOpener = typeof WeakMap === 'function' ? new WeakMap() : null;
  var modalCurrent = null;
  var lastOutsideFocus = null;
  var modalWired = false;

  function dialogVisible(el) {
    if (!el || el.hidden) return false;
    if (el.classList && el.classList.contains('modal-wrap')) {
      return el.classList.contains('open');
    }
    var r = el.getClientRects ? el.getClientRects() : [];
    return r.length > 0;
  }

  function openDialogs() {
    var nodes = document.querySelectorAll('.modal-wrap.open, [role="dialog"], [role="alertdialog"]');
    var out = [];
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      /* A dialog inside a closed wrap is not open; the wrap itself
         is the unit pages toggle. */
      var wrap = el.closest ? el.closest('.modal-wrap') : null;
      if (wrap && wrap !== el && !wrap.classList.contains('open')) continue;
      if (dialogVisible(el)) out.push(el);
    }
    return out;
  }

  function focusablesIn(el) {
    var sel = 'a[href], button:not([disabled]), input:not([disabled]), ' +
      'select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    var nodes = el.querySelectorAll(sel);
    var out = [];
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].offsetParent !== null || nodes[i].getClientRects().length) out.push(nodes[i]);
    }
    return out;
  }

  function modalSync() {
    var open = openDialogs();
    var top = open.length ? open[open.length - 1] : null;
    if (top === modalCurrent) return;
    var previous = modalCurrent;
    modalCurrent = top;
    if (top) {
      if (modalOpener && !modalOpener.has(top)) {
        /* Pages often focus the first field synchronously on open,
           before this observer runs, so activeElement may already be
           inside the dialog. The opener is the last element focused
           outside any dialog. */
        var ae = document.activeElement;
        modalOpener.set(top, (ae && !top.contains(ae)) ? ae : lastOutsideFocus);
      }
      if (!top.contains(document.activeElement)) {
        var items = focusablesIn(top);
        var target = null;
        for (var i = 0; i < items.length; i++) {
          var tag = items[i].tagName;
          if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') { target = items[i]; break; }
        }
        if (!target) target = items[0] || top;
        if (target === top && !top.hasAttribute('tabindex')) top.setAttribute('tabindex', '-1');
        if (target && target.focus) target.focus();
      }
    } else if (previous && modalOpener) {
      var opener = modalOpener.get(previous);
      modalOpener.delete(previous);
      if (opener && opener !== document.body && document.contains(opener) && opener.focus) {
        opener.focus();
      }
    }
  }

  function closeDialog(el) {
    if (el.classList && el.classList.contains('modal-wrap')) {
      el.classList.remove('open');
      return;
    }
    var wrap = el.closest ? el.closest('.modal-wrap') : null;
    if (wrap) { wrap.classList.remove('open'); return; }
    var closer = el.querySelector('[data-close], [aria-label^="Close"], [aria-label^="close"]');
    if (closer) { closer.click(); return; }
    /* Inserted dialog with no close control: hide it rather than
       removing page-owned nodes. */
    el.hidden = true;
  }

  function wireModalHelper() {
    if (modalWired) return;
    modalWired = true;
    document.addEventListener('focusin', function (ev) {
      /* Ignore focus landing inside any open dialog, including the
         synchronous first-field focus before modalCurrent updates. */
      var t = ev.target;
      var inDialog = t.closest &&
        (t.closest('.modal-wrap.open') || t.closest('[role="dialog"]') ||
         t.closest('[role="alertdialog"]'));
      if (!inDialog) lastOutsideFocus = t;
    });
    document.addEventListener('keydown', function (ev) {
      if (!modalCurrent) return;
      if (ev.key === 'Escape') {
        closeDialog(modalCurrent);
        /* Let the page's own Escape handlers also run; closing is
           idempotent and some pages reset state there. */
        setTimeout(modalSync, 0);
      } else if (ev.key === 'Tab') {
        var items = focusablesIn(modalCurrent);
        if (!items.length) { ev.preventDefault(); return; }
        var first = items[0];
        var last = items[items.length - 1];
        var active = document.activeElement;
        if (ev.shiftKey && (active === first || !modalCurrent.contains(active))) {
          ev.preventDefault();
          last.focus();
        } else if (!ev.shiftKey && (active === last || !modalCurrent.contains(active))) {
          ev.preventDefault();
          first.focus();
        }
      }
    }, true);
    if (typeof MutationObserver === 'function') {
      var pending = false;
      var observer = new MutationObserver(function () {
        if (pending) return;
        pending = true;
        setTimeout(function () { pending = false; modalSync(); }, 0);
      });
      observer.observe(document.body, {
        childList: true, subtree: true,
        attributes: true, attributeFilter: ['class', 'hidden']
      });
    }
    modalSync();
  }

  /* --------------------------------------------------------- tab keys */
  /* Pages declare role=tablist/tab but none supplied roving
     tabindex or arrow-key movement, so every tab was a Tab stop
     and arrows did nothing. Central helper: selected tab is the
     one Tab stop, Left/Right/Home/End move and activate. Panels
     are page-owned and keep their own ids; this only fixes the
     tab strip keyboard contract. */
  var tabWired = false;
  var pendingTabKey = null;
  function syncTabStops() {
    document.querySelectorAll('[role="tablist"]').forEach(function (list) {
      var tabs = list.querySelectorAll('[role="tab"]');
      var selected = null;
      tabs.forEach(function (t) {
        if (t.getAttribute('aria-selected') === 'true') selected = t;
      });
      tabs.forEach(function (t, i) {
        t.tabIndex = (selected ? t === selected : i === 0) ? 0 : -1;
        /* Panel semantics where the page's panel is findable by the
           usual id shapes. Unfindable panels stay page-owned and are
           inventoried rather than guessed. */
        var key = t.getAttribute('data-tab') || t.getAttribute('data-view') ||
          t.getAttribute('data-mode') || '';
        if (!key) return;
        var panel = document.getElementById('tab-' + key) ||
          document.getElementById('panel-' + key) ||
          document.getElementById(key + '-panel') ||
          document.getElementById(key + 'Panel') ||
          document.querySelector('[data-panel="' + key + '"]');
        /* Shared re-rendered host: the page points every tab at one
           host with aria-controls. The host is one tabpanel whose
           label follows the selected tab. */
        var shared = false;
        if (!panel && t.getAttribute('aria-controls')) {
          panel = document.getElementById(t.getAttribute('aria-controls'));
          shared = !!panel;
        }
        if (!panel) return;
        if (!t.id) t.id = 'null-tab-' + key;
        if (!panel.id) panel.id = 'tab-' + key;
        if (!panel.getAttribute('role')) panel.setAttribute('role', 'tabpanel');
        if (!shared || t.getAttribute('aria-selected') === 'true' ||
            (!selected && !panel.getAttribute('aria-labelledby'))) {
          panel.setAttribute('aria-labelledby', t.id);
        }
        t.setAttribute('aria-controls', panel.id);
      });
    });
    /* Activating a tab often re-renders the strip, replacing the
       focused node and dropping focus to body. Restore focus to the
       same tab key after a keyboard activation. */
    if (pendingTabKey) {
      var ae = document.activeElement;
      if (!ae || ae === document.body ||
          !(ae.closest && ae.closest('[role="tab"]'))) {
        var again = document.querySelector(
          '[role="tab"][data-tab="' + pendingTabKey + '"],' +
          '[role="tab"][data-view="' + pendingTabKey + '"],' +
          '[role="tab"][data-mode="' + pendingTabKey + '"]');
        if (again && !again.disabled) again.focus();
      }
      pendingTabKey = null;
    }
  }
  function wireTabHelper() {
    if (tabWired) return;
    tabWired = true;
    document.addEventListener('keydown', function (ev) {
      var tab = ev.target && ev.target.closest
        ? ev.target.closest('[role="tab"]') : null;
      if (!tab) return;
      var list = tab.closest('[role="tablist"]');
      if (!list) return;
      var tabs = Array.prototype.filter.call(
        list.querySelectorAll('[role="tab"]'),
        function (t) { return !t.disabled; });
      var idx = tabs.indexOf(tab);
      if (idx < 0) return;
      var next = null;
      if (ev.key === 'ArrowRight') next = tabs[(idx + 1) % tabs.length];
      else if (ev.key === 'ArrowLeft') next = tabs[(idx - 1 + tabs.length) % tabs.length];
      else if (ev.key === 'Home') next = tabs[0];
      else if (ev.key === 'End') next = tabs[tabs.length - 1];
      if (!next) return;
      ev.preventDefault();
      pendingTabKey = next.getAttribute('data-tab') ||
        next.getAttribute('data-view') ||
        next.getAttribute('data-mode') || null;
      next.focus();
      next.click();
      setTimeout(syncTabStops, 0);
    });
    document.addEventListener('click', function (ev) {
      if (ev.target && ev.target.closest && ev.target.closest('[role="tab"]')) {
        setTimeout(syncTabStops, 0);
      }
    });
    if (typeof MutationObserver === 'function') {
      var pending = false;
      var observer = new MutationObserver(function () {
        if (pending) return;
        pending = true;
        setTimeout(function () { pending = false; syncTabStops(); }, 0);
      });
      observer.observe(document.body, {
        childList: true, subtree: true,
        attributes: true, attributeFilter: ['aria-selected']
      });
    }
    syncTabStops();
  }

  /* ------------------------------------------------------- busy guard */
  /* Double-submit guard for mutation controls: disable while the
     request is in flight, re-enable when it settles either way.
     Pages call NullBusy.run(button, promise) or wrap a handler with
     NullBusy.guard(key) for delegated row actions. The API wrappers
     also collapse identical in-flight mutations, so a second click
     cannot create a duplicate even where a control was missed. */
  var busyKeys = {};
  window.NullBusy = {
    run: function (btn, promise) {
      if (btn && 'disabled' in btn) btn.disabled = true;
      var done = function () { if (btn && 'disabled' in btn) btn.disabled = false; };
      if (promise && typeof promise.then === 'function') promise.then(done, done);
      else done();
      return promise;
    },
    guard: function (key) {
      if (busyKeys[key]) return null;
      busyKeys[key] = true;
      return function () { delete busyKeys[key]; };
    },
    isBusy: function (key) { return !!busyKeys[key]; }
  };

  /* Demo/down/signed-out: seeded identity placeholders become an
     explicit demo label instead of loading forever or posing as a
     real organization and role. API mode replaces them via /me. */
  function labelDemoIdentity(state) {
    if (state === 'api') return;
    var org = state === 'down' ? 'Backend unreachable'
      : state === 'signedout' ? 'Sign in to connect'
      : 'Demo workspace';
    document.querySelectorAll('.org-name').forEach(function (el) {
      if (/^Loading organization/.test(el.textContent || '')) el.textContent = org;
    });
    document.querySelectorAll('.who .role').forEach(function (el) {
      if (/^Loading role/.test(el.textContent || '')) el.textContent = 'Demo view';
    });
    var head = document.querySelector('.um-head span');
    if (head && /Loading/.test(head.textContent || '')) {
      head.textContent = 'Demo view · ' + org;
    }
  }

  window.NullShell = {
    version: VERSION,
    render: render,
    labelDemoIdentity: labelDemoIdentity,
    applyTheme: applyTheme,
    themeChoice: currentChoice,
    setNotifCount: setNotifCount,
    setActiveModule: setActiveModule,
    modules: DEFAULT_MODULES,
    defaultSidebar: DEFAULT_SIDEBAR
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      wireModalHelper();
      wireTabHelper();
    });
  } else {
    wireModalHelper();
    wireTabHelper();
  }

  /* Compatibility: existing page code calls window.NULLTopbar.setNotifCount.
     Point it at the shell implementation when nothing else provides it. */
  if (!window.NULLTopbar) window.NULLTopbar = {};
  if (typeof window.NULLTopbar.setNotifCount !== 'function') {
    window.NULLTopbar.setNotifCount = setNotifCount;
  }
})();
