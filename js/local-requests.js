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
  const detailPanel = byId('api-ticket-detail');
  const heading = byId('api-ticket-heading');
  const close = byId('api-ticket-close');
  const detailStatus = byId('api-ticket-status');
  const fields = byId('api-ticket-fields');
  const facts = byId('api-ticket-facts');
  const number = byId('api-ticket-number');
  const description = byId('api-ticket-description');
  const edit = byId('api-ticket-edit');
  const saveStatus = byId('api-ticket-save-status');
  const save = edit.querySelector('[type="submit"]');
  const assignment = byId('api-ticket-assignment');
  const openAssignment = byId('api-ticket-show-assignment');
  const assignForm = byId('api-ticket-assign-form');
  const technician = byId('api-ticket-technician');
  const saveAssignment = assignForm.querySelector('[type="submit"]');
  const assignmentStatus = byId('api-ticket-assignment-status');
  const activity = byId('api-ticket-activity');
  const activityStatus = byId('api-ticket-activity-status');
  const activityList = byId('api-ticket-activity-list');
  const technicianNames = new Map();
  const states = { unassigned: 'Unassigned', group_assigned: 'Assigned to group', technician_assigned: 'Assigned to technician' };
  const eventLabels = {
    created: 'Request created', status_changed: 'Status changed', priority_changed: 'Priority changed',
    group_assigned: 'Assignment group changed', assigned: 'Technician assigned',
    returned_to_queue: 'Returned to queue', escalated: 'Escalated', resolved: 'Resolved',
    reopened: 'Reopened', commented: 'Comment added',
  };

  const statuses = { open: 'Open', in_progress: 'In progress', pending: 'Pending', resolved: 'Resolved', closed: 'Closed' };
  const priorities = { low: 'Low', medium: 'Medium', high: 'High', critical: 'Critical' };
  let selected = null;
  let detailEpoch = 0;
  let canEdit = false;
  let canAssign = false;
  let canReassign = false;
  let canRead = false;
  let canCreate = false;
  let inProgress = false;
  let leaving = false;

  const nav = byId('active-requests-link');
  if (nav) nav.href = requestsUrl;

  function resetAssignment() {
    assignment.hidden = true;
    assignForm.hidden = true;
    openAssignment.hidden = false;
    openAssignment.setAttribute('aria-expanded', 'false');
    assignForm.reset();
    technician.replaceChildren();
    technicianNames.clear();
    assignmentStatus.textContent = '';
  }

  function canAssignTicket(ticket) {
    return canAssign && (!ticket?.assignee_id || canReassign);
  }

  const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  function formattedDate(value) {
    const parsed = new Date(value);
    return value && Number.isFinite(parsed.getTime()) ? dateTime.format(parsed) : null;
  }

  async function loadHistory(id, epoch) {
    activity.hidden = false;
    activityStatus.textContent = 'Loading ticket history…';
    try {
      const history = await client.ticketTimeline(id);
      if (epoch !== detailEpoch || leaving) return;
      if (history?.ticket_id !== id || !Array.isArray(history.entries)) throw new Error('Unexpected history response.');
      const list = document.createDocumentFragment();
      for (const entry of history.entries.slice().reverse()) {
        const item = document.createElement('li');
        const title = document.createElement('strong');
        title.textContent = entry.kind === 'comment' && entry.summary?.is_internal
          ? 'Internal note'
          : Object.hasOwn(eventLabels, entry.event_type) ? eventLabels[entry.event_type] : 'Ticket activity';
        item.append(title);
        const when = formattedDate(entry.created_at);
        if (when) {
          const time = document.createElement('time');
          time.dateTime = new Date(entry.created_at).toISOString();
          time.textContent = ' · ' + when;
          item.append(time);
        }
        const note = entry.kind === 'comment' ? entry.summary?.body : entry.summary?.reason;
        if (typeof note === 'string' && note) {
          const body = document.createElement('p');
          body.textContent = note;
          item.append(body);
        }
        list.append(item);
      }
      activityList.replaceChildren(list);
      activityStatus.textContent = history.entries.length ? '' : 'No ticket history recorded yet.';
    } catch (err) {
      if (epoch !== detailEpoch || leaving) return;
      if (err.status === 401) return goToSignIn();
      activityList.replaceChildren();
      activityStatus.textContent = 'Could not load ticket history. Reopen this request to try again.';
    }
  }

  function clearDetail(restoreFocus = false) {
    const lastId = selected?.id;
    detailEpoch++;
    selected = null;
    detailPanel.hidden = true;
    fields.hidden = true;
    edit.hidden = true;
    edit.reset();
    facts.replaceChildren();
    description.textContent = '';
    number.textContent = '';
    heading.textContent = 'Request details';
    detailStatus.textContent = '';
    saveStatus.textContent = '';
    resetAssignment();
    activity.hidden = true;
    activityStatus.textContent = '';
    activityList.replaceChildren();
    if (restoreFocus) {
      const trigger = Array.from(listBody.querySelectorAll('button[data-ticket-id]')).find(el => el.dataset.ticketId === lastId);
      (trigger || refresh).focus();
    }
  }

  function hideSession() {
    clearDetail();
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
    close.disabled = value;
    save.disabled = value;
    openAssignment.disabled = value;
    saveAssignment.disabled = value;
  }

  function showDetail(ticket) {
    number.textContent = ticket.number || '';
    heading.textContent = ticket.title || 'Request details';
    const data = [
      ['Status', Object.hasOwn(statuses, ticket.status) ? statuses[ticket.status] : ticket.status],
      ['Priority', Object.hasOwn(priorities, ticket.priority) ? priorities[ticket.priority] : ticket.priority],
      ['Category', ticket.category], ['Source', ticket.source],
      ['Assignment', ticket.assignee_id
        ? technicianNames.get(ticket.assignee_id) || 'Assigned to technician'
        : Object.hasOwn(states, ticket.assignment_state) ? states[ticket.assignment_state] : null],
      ['Submitted', formattedDate(ticket.created_at)],
      ['Updated', formattedDate(ticket.updated_at)],
    ];
    facts.replaceChildren();
    for (const [label, value] of data) {
      if (!value) continue;
      const pair = document.createElement('div');
      const term = document.createElement('dt');
      const def = document.createElement('dd');
      term.textContent = label;
      def.textContent = value;
      pair.append(term, def);
      facts.append(pair);
    }
    description.textContent = ticket.description || 'No description provided.';
    fields.hidden = false;
    edit.hidden = !(canEdit && Object.hasOwn(statuses, ticket.status) && Object.hasOwn(priorities, ticket.priority));
    if (!edit.hidden) {
      edit.elements.status.value = ticket.status;
      edit.elements.priority.value = ticket.priority;
    }
    assignment.hidden = !canAssignTicket(ticket) && !assignmentStatus.textContent;
    openAssignment.hidden = !canAssignTicket(ticket);
    openAssignment.textContent = ticket.assignee_id ? 'Reassign technician' : 'Assign technician';
  }

  async function openDetail(id) {
    if (!canRead || inProgress || leaving) return;
    clearDetail();
    const epoch = detailEpoch;
    selected = { id };
    detailPanel.hidden = false;
    detailStatus.textContent = 'Loading request details…';
    heading.focus();
    try {
      const ticket = await client.getTicket(id);
      if (epoch !== detailEpoch || leaving) return;
      if (ticket?.id !== id) throw new Error('Unexpected ticket response.');
      selected = ticket;
      showDetail(ticket);
      detailStatus.textContent = '';
      void loadHistory(id, epoch);
    } catch (err) {
      if (epoch !== detailEpoch || leaving) return;
      if (err.status === 401) return goToSignIn();
      detailStatus.textContent = [403, 404].includes(err.status)
        ? 'This request is no longer available to your account.'
        : failureMessage(err, 'Could not load request details. Select the request again to retry.');
    }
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
      labels.forEach((label, index) => {
        const cell = document.createElement('td');
        if (index === 1 && typeof ticket.id === 'string' && ticket.id) {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'api-ticket-link';
          button.dataset.ticketId = ticket.id;
          button.setAttribute('aria-controls', 'api-ticket-detail');
          button.textContent = label || 'View request';
          button.addEventListener('click', () => openDetail(ticket.id));
          cell.append(button);
        } else {
          cell.textContent = label || '—';
        }
        row.append(cell);
      });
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
      byId('api-manage-users').hidden = !permissions.has('users:manage');
      canRead = ['tickets:read', 'tickets.view_assigned', 'tickets.view_team', 'tickets.view_organization']
        .some((permission) => permissions.has(permission));
      canCreate = permissions.has('tickets:create');
      canEdit = permissions.has('tickets:update');
      canAssign = permissions.has('tickets.assign') || permissions.has('tickets:assign');
      canReassign = permissions.has('tickets.reassign') || permissions.has('tickets:assign');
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

  close.addEventListener('click', () => clearDetail(true));

  edit.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!canEdit || inProgress || leaving || !selected?.status || edit.hidden) return;
    const id = selected.id;
    const epoch = detailEpoch;
    const form = new FormData(edit);
    const patch = {};
    const status = String(form.get('status') || '');
    const priority = String(form.get('priority') || '');
    if (!Object.hasOwn(statuses, status) || !Object.hasOwn(priorities, priority)) return;
    if (status !== selected.status) patch.status = status;
    if (priority !== selected.priority) patch.priority = priority;
    if (!Object.keys(patch).length) {
      saveStatus.textContent = 'No changes to save.';
      return;
    }
    setBusy(true);
    saveStatus.textContent = 'Saving changes…';
    try {
      const ticket = await client.updateTicket(id, patch);
      if (epoch !== detailEpoch || leaving) return;
      if (ticket?.id !== id) throw new Error('Unexpected ticket response.');
      selected = ticket;
      showDetail(ticket);
      saveStatus.textContent = 'Request updated.';
      await Promise.all([loadList(), loadHistory(id, epoch)]);
    } catch (err) {
      if (epoch !== detailEpoch || leaving) return;
      if (err.status === 401) return goToSignIn();
      if ([403, 404].includes(err.status)) {
        clearDetail();
        const message = byId('api-status');
        message.textContent = 'The request could not be updated with your current access.';
      } else {
        saveStatus.textContent = (!err.status || err.status >= 500)
          ? 'Could not confirm the update. Reopen this request before retrying.'
          : failureMessage(err, 'Could not update this request.');
      }
    } finally {
      if (!leaving) setBusy(false);
    }
  });

  openAssignment.addEventListener('click', async () => {
    if (inProgress || leaving || !selected?.status || !canAssignTicket(selected)) return;
    const id = selected.id;
    const epoch = detailEpoch;
    if (!assignForm.hidden) {
      assignForm.hidden = true;
      openAssignment.setAttribute('aria-expanded', 'false');
      return;
    }
    openAssignment.disabled = true;
    assignmentStatus.textContent = 'Loading eligible technicians…';
    try {
      const choices = await client.eligibleTechnicians(id);
      if (epoch !== detailEpoch || leaving) return;
      if (!Array.isArray(choices)) throw new Error('Unexpected technician response.');
      technician.replaceChildren();
      const prompt = new Option('Choose a technician', '', true, true);
      prompt.disabled = true;
      technician.add(prompt);
      for (const person of choices) {
        if (typeof person.user_id !== 'string' || !person.user_id) continue;
        const label = person.full_name || person.email;
        if (!label) continue;
        technicianNames.set(person.user_id, label);
        if (person.user_id !== selected.assignee_id) technician.add(new Option(label, person.user_id));
      }
      if (selected.assignee_id) showDetail(selected);
      if (technician.options.length === 1) {
        assignmentStatus.textContent = 'No other eligible technicians found for this request.';
        return;
      }
      assignForm.hidden = false;
      openAssignment.setAttribute('aria-expanded', 'true');
      assignmentStatus.textContent = '';
      technician.focus();
    } catch (err) {
      if (epoch !== detailEpoch || leaving) return;
      if (err.status === 401) return goToSignIn();
      assignmentStatus.textContent = failureMessage(err, 'Could not load eligible technicians.');
    } finally {
      if (epoch === detailEpoch && !leaving && !inProgress) openAssignment.disabled = false;
    }
  });

  assignForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (inProgress || leaving || !selected?.status || !canAssignTicket(selected) || assignForm.hidden) return;
    const id = selected.id;
    const epoch = detailEpoch;
    const userId = technician.value;
    if (!technicianNames.has(userId) || userId === selected.assignee_id) return;
    setBusy(true);
    assignmentStatus.textContent = 'Saving assignment…';
    try {
      const ticket = await client.assignTicket(id, userId, assignForm.elements.reason.value.trim());
      if (epoch !== detailEpoch || leaving) return;
      if (ticket?.id !== id || ticket.assignee_id !== userId) throw new Error('Unexpected assignment response.');
      selected = ticket;
      assignmentStatus.textContent = 'Assigned to ' + technicianNames.get(userId) + '.';
      showDetail(ticket);
      assignForm.reset();
      assignForm.hidden = true;
      openAssignment.setAttribute('aria-expanded', 'false');
      await Promise.all([loadList(), loadHistory(id, epoch)]);
    } catch (err) {
      if (epoch !== detailEpoch || leaving) return;
      if (err.status === 401) return goToSignIn();
      assignmentStatus.textContent = (!err.status || err.status >= 500)
        ? 'Could not confirm assignment. Reopen this request before retrying.'
        : failureMessage(err, 'Assignment did not save. Check eligibility and reopen this request.');
    } finally {
      if (!leaving) setBusy(false);
    }
  });

  refresh.addEventListener('click', async () => {
    if (inProgress || leaving) return;
    setBusy(true);
    clearDetail();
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
