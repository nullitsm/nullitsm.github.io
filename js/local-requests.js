import { mode, byId, createClient, restoreSession, signInUrl, requestsUrl, failureMessage } from './local-api-session.js';

if (mode === 'blocked') {
  byId('api-status').textContent = 'The API-backed Requests page is only available on localhost or 127.0.0.1.';
} else if (mode === 'enabled') {
  initRequests();
}

function initRequests() {
  const client = createClient();
  const status = byId('api-status');
  const sessionBar = byId('api-session-bar');
  const retry = byId('api-retry');
  const listPanel = byId('api-list-panel');
  const listBody = byId('api-request-body');
  const refresh = byId('api-refresh');
  const form = byId('api-request-form');
  const createPanel = byId('api-create-panel');
  const createStatus = byId('api-create-status');
  const submit = form.querySelector('[type="submit"]');
  const signout = byId('api-sign-out');
  let canRead = false;
  let canCreate = false;
  let inProgress = false;
  let leaving = false;

  const nav = byId('active-requests-link');
  if (nav) nav.href = requestsUrl;

  function hideSession() {
    sessionBar.hidden = true;
    createPanel.hidden = true;
    listPanel.hidden = true;
    listBody.replaceChildren();
  }

  function goToSignIn() {
    leaving = true;
    hideSession();
    client.clearSession();
    window.location.replace(signInUrl);
  }

  function setBusy(value) {
    inProgress = value;
    refresh.disabled = value;
    submit.disabled = value;
    retry.disabled = value;
    signout.disabled = value;
  }

  function renderTickets(tickets) {
    if (!Array.isArray(tickets)) throw new Error('Expected a list of tickets from the API.');
    const rows = document.createDocumentFragment();
    const date = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });
    for (const ticket of tickets) {
      const row = document.createElement('tr');
      const created = new Date(ticket.created_at);
      const labels = [ticket.number, ticket.title, ticket.category, ticket.priority,
        ticket.status?.replaceAll('_', ' '), ticket.created_at && Number.isFinite(created.getTime()) ? date.format(created) : null];
      for (const label of labels) {
        const cell = document.createElement('td');
        cell.textContent = label || '—';
        row.append(cell);
      }
      rows.append(row);
    }
    if (!tickets.length) {
      const row = document.createElement('tr');
      const cell = document.createElement('td');
      row.className = 'empty-row';
      cell.colSpan = 6;
      cell.textContent = 'No tickets are visible to your account yet.';
      row.append(cell);
      rows.append(row);
    }
    listBody.replaceChildren(rows);
  }

  async function loadList() {
    if (!canRead || leaving) return;
    status.textContent = 'Loading requests…';
    listBody.replaceChildren();
    try {
      const tickets = await client.listTickets();
      if (leaving) return;
      renderTickets(tickets);
      status.textContent = '';
    } catch (err) {
      if (err.status === 401) return goToSignIn();
      status.textContent = failureMessage(err, 'Could not load requests. Use Refresh to try again.');
    }
  }

  async function start() {
    if (inProgress || leaving) return;
    setBusy(true);
    retry.hidden = true;
    status.textContent = 'Checking your session with the local API…';
    try {
      const user = await restoreSession(client);
      if (!user) return goToSignIn();
      byId('api-identity').textContent = [user.email, user.organization_slug].filter(Boolean).join(' · ');
      sessionBar.hidden = false;
      const permissions = new Set(user.permissions ?? []);
      canRead = ['tickets:read', 'tickets.view_assigned', 'tickets.view_team', 'tickets.view_organization']
        .some((permission) => permissions.has(permission));
      canCreate = permissions.has('tickets:create');
      createPanel.hidden = !canCreate;
      listPanel.hidden = !canRead;
      if (canRead) await loadList();
      else status.textContent = 'Your account does not have permission to list requests.';
    } catch (err) {
      hideSession();
      status.textContent = failureMessage(err, 'Could not verify your session. Try again.');
      retry.hidden = false;
    } finally {
      if (!leaving) setBusy(false);
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!canCreate || inProgress || leaving) return;
    const fields = new FormData(form);
    const title = String(fields.get('title') ?? '').trim();
    if (!title) {
      createStatus.textContent = 'Enter a request title.';
      form.elements.title.focus();
      return;
    }
    setBusy(true);
    createStatus.textContent = 'Creating request…';
    try {
      const ticket = await client.createTicket({
        title,
        description: String(fields.get('description') ?? ''),
        priority: String(fields.get('priority') ?? 'medium'),
      });
      if (!ticket?.id || !ticket?.number) throw new Error('Unexpected create-ticket response.');
      form.reset();
      createStatus.textContent = 'Created request ' + ticket.number + '.';
      await loadList();
    } catch (err) {
      if (err.status === 401) return goToSignIn();
      const couldHaveCommitted = !err.status || err.status >= 500;
      createStatus.textContent = couldHaveCommitted
        ? 'Could not confirm whether the request was created. Check the list before retrying.'
        : failureMessage(err, 'Could not create the request.');
    } finally {
      if (!leaving) setBusy(false);
    }
  });

  refresh.addEventListener('click', async () => {
    if (inProgress || leaving) return;
    setBusy(true);
    try { await loadList(); } finally { if (!leaving) setBusy(false); }
  });
  retry.addEventListener('click', start);
  signout.addEventListener('click', async () => {
    if (inProgress || leaving) return;
    leaving = true;
    hideSession();
    status.textContent = 'Signing out…';
    await client.logout();
    goToSignIn();
  });

  // Never redisplay previously rendered ticket rows from the back/forward cache.
  window.addEventListener('pagehide', hideSession);
  window.addEventListener('pageshow', (event) => { if (event.persisted) window.location.reload(); });
  start();
}
