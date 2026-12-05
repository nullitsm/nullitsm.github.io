import { mode, byId, createClient, restoreSession, signInUrl, requestsUrl, dashboardUrl, failureMessage } from './local-api-session.js';

const count = value => Number.isSafeInteger(value) && value >= 0 ? value : '—';
const text = (node, value) => { node.textContent = value; };
const date = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
const formatDate = value => value && Number.isFinite(Date.parse(value)) ? date.format(new Date(value)) : null;

if (mode === 'blocked') {
  text(byId('cc-api-entry-status'), 'Connected mode is available only on localhost.');
} else if (mode === 'enabled') {
  const client = createClient();
  const home = document.querySelector('[data-screen="home"]');
  const [volume, breakdown, health] = home.querySelectorAll('.grid-home .panel');
  const [, calendar] = home.querySelectorAll('.grid-home2 .panel');
  const kpis = home.querySelectorAll('.kpi');
  const liveStatus = byId('cc-api-status');
  const loginStatus = byId('cc-api-entry-status');
  const menuButton = byId('menuBtn');
  const rowLimit = 5;
  let leaving = false;

  function identifyDashboard() {
    const liveLinks = home.querySelectorAll('a[data-goto]');
    liveLinks[0].href = requestsUrl;
    liveLinks[1].hidden = true;
    const nav = document.querySelector('.side > a[data-cc-live]');
    nav.href = dashboardUrl;
    nav.setAttribute('aria-current', 'page');
    byId('nav-sd').querySelector('[data-cc-live]').href = requestsUrl;
    text(home.querySelector('.cc-title .sub'), 'Connected workspace');
    text(health.querySelector('p'), 'Service health is not connected in this view.');
    text(calendar.querySelector('p'), 'The change calendar is not connected in this view.');
    text(byId('preview-metrics-note'), '— means unavailable. Average resolution time, SLA compliance, and historical trends are not provided by this dashboard.');
  }

  function metric(index, label, value) {
    text(kpis[index].querySelector('.lab'), label);
    text(kpis[index].querySelector('.val'), count(value));
  }

  function assignedMessage(message) {
    const row = byId('assigned-body').insertRow();
    const cell = row.insertCell();
    cell.colSpan = 5;
    cell.className = 'muted';
    text(cell, message);
  }

  function priorityBreakdown(values) {
    const legend = byId('cc-category-legend');
    legend.replaceChildren();
    if (!values) {
      text(legend, 'This breakdown is not available.');
      return;
    }
    for (const label of ['Critical', 'High', 'Medium', 'Low']) {
      const row = document.createElement('div');
      row.className = 'r';
      const name = document.createElement('span');
      const number = document.createElement('b');
      text(name, label);
      text(number, count(values[label.toLowerCase()]));
      row.append(name, number);
      legend.append(row);
    }
  }

  async function showAssigned(userId, total) {
    const body = byId('assigned-body');
    body.replaceChildren();
    if (!Number.isSafeInteger(total) || total === 0) {
      assignedMessage(total === 0 ? 'No open tickets assigned to you.' : 'Assigned ticket data is not available.');
      return;
    }
    assignedMessage('Loading your current assignments…');
    try {
      const openStatuses = ['open', 'in_progress', 'pending'];
      const results = await Promise.all(openStatuses.map(status => client.listAssignedTickets(userId, status, rowLimit)));
      const rows = results.flat().filter(ticket => ticket?.assignee_id === userId && openStatuses.includes(ticket.status))
        .sort((a, b) => (Date.parse(b.created_at) || 0) - (Date.parse(a.created_at) || 0)).slice(0, rowLimit);
      if (leaving) return;
      body.replaceChildren();
      if (!rows.length) {
        assignedMessage('Assignments changed. Reload for the latest counts.');
        return;
      }
      for (const ticket of rows) {
        const row = body.insertRow();
        const response = !ticket.first_response_at && formatDate(ticket.first_response_due_at);
        const resolution = formatDate(ticket.resolution_due_at);
        const sla = ticket.sla_breached ? 'Breach recorded'
          : response ? 'Response due ' + response
          : resolution ? 'Resolution due ' + resolution : '—';
        for (const [index, value] of [ticket.number, ticket.title, ticket.priority, sla, formatDate(ticket.updated_at)].entries()) {
          const cell = row.insertCell();
          if (index === 0) cell.className = 'idcell';
          if (index === 4) cell.className = 'hide-m muted';
          text(cell, value || '—');
        }
      }
    } catch {
      if (leaving) return;
      body.replaceChildren();
      assignedMessage('The assigned ticket list could not load. Reload to try again.');
    }
  }

  function setDrawer(open) {
    document.body.classList.toggle('drawer-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
  }
  menuButton.addEventListener('click', () => setDrawer(!document.body.classList.contains('drawer-open')));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') setDrawer(false); });
  document.querySelector('.maincol').addEventListener('click', event => {
    if (!event.target.closest('#menuBtn')) setDrawer(false);
  });

  byId('signOutBtn').addEventListener('click', async () => {
    if (leaving) return;
    leaving = true;
    document.documentElement.classList.remove('has-session');
    text(loginStatus, 'Signing out…');
    await client.logout();
    location.replace(signInUrl);
  });
  // Reauthorize on bfcache restores rather than showing a previous snapshot.
  window.addEventListener('pagehide', () => {
    leaving = true;
    document.documentElement.classList.remove('has-session');
  });
  window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });

  async function load() {
    let user;
    try {
      user = await restoreSession(client);
    } catch (error) {
      text(loginStatus, failureMessage(error, 'Could not verify your session. Reload to try again.'));
      byId('cc-api-entry-login').hidden = false;
      return;
    }
    if (leaving) return;
    if (!user) { location.replace(signInUrl); return; }

    identifyDashboard();
    const labels = ['Open tickets', 'Resolved in the last 7 days', 'Avg. Resolution Time', 'SLA Compliance'];
    labels.forEach((label, index) => metric(index, label));
    text(byId('assigned-count'), '—');
    assignedMessage('Loading your assignments…');
    text(volume.querySelector('h3'), 'Unassigned queue');
    text(volume.querySelector('p'), 'Loading queue totals…');
    text(breakdown.querySelector('h3'), 'Open tickets by priority');
    priorityBreakdown(null);
    document.querySelectorAll('[data-session-user]').forEach(node => text(node, user.email));
    text(byId('sessionAvatar'), user.email.slice(0, 2).toUpperCase());
    document.querySelectorAll('.user-chip .role,.um-head > span').forEach(node => text(node, user.organization_slug || 'Organization'));
    text(document.querySelector('.um-note'), 'Signed in to the local API.');
    byId('app').classList.add('cc-mode');
    document.documentElement.classList.add('has-session');

    try {
      const dashboard = await client.myDashboard();
      if (leaving) return;
      if (!user.user_id || dashboard?.user_id !== user.user_id || dashboard.organization_id !== user.organization_id ||
          !Array.isArray(dashboard.widgets)) throw new Error('Unexpected dashboard context.');
      const widgets = new Map(dashboard.widgets.map(widget => [widget.key, widget.data]));
      const mine = widgets.get('my_assigned');
      const org = widgets.get('org_overview');
      const team = widgets.get('team_workload');
      const queue = widgets.get('queue_overview');
      metric(0, org ? 'Organization open tickets' : team ? 'Visible team open tickets' : 'My open assignments',
        org ? org.open : team ? team.open : mine?.assigned_open);
      metric(1, org ? 'Organization resolved · 7 days' : 'My assignments resolved · 7 days',
        org ? org.resolved_last_7_days : mine?.resolved_last_7_days);
      text(volume.querySelector('p'), queue && count(queue.unassigned) !== '—' && count(queue.overdue) !== '—'
        ? queue.unassigned + ' unassigned · ' + queue.overdue + ' with a recorded SLA breach'
        : 'Queue totals are not available for this view.');
      priorityBreakdown(org?.by_priority);
      text(byId('assigned-count'), count(mine?.assigned_open));
      text(liveStatus, 'Organization data loaded. Metrics reflect what your account can access.');
      await showAssigned(user.user_id, mine?.assigned_open);
    } catch (error) {
      if (leaving) return;
      if (error.status === 401) {
        client.clearSession();
        location.replace(signInUrl);
        return;
      }
      text(liveStatus, failureMessage(error, 'Could not load organization data. Reload to try again.'));
      text(volume.querySelector('p'), 'Queue totals could not load.');
      byId('assigned-body').replaceChildren();
      assignedMessage('Assigned ticket data could not load.');
    }
  }
  load();
}
