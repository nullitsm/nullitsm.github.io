import { mode, byId, createClient, restoreSession, signInUrl, requestsUrl, dashboardUrl, failureMessage } from './local-api-session.js';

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
  const queuePanel = byId('api-queue-panel');
  const queueToggle = byId('api-queue-toggle');
  const queueContent = byId('api-queue-content');
  const queueStatus = byId('api-queue-status');
  const queueBody = byId('api-queue-body');
  const queuePages = byId('api-queue-pages');
  const queueRange = byId('api-queue-range');
  const queuePrevious = byId('api-queue-previous');
  const queueNext = byId('api-queue-next');
  const pageSize = 50;
  let canQueue = false;
  let queueOffset = 0;
  let queueTotal = 0;
  let queueEpoch = 0;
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
  const commentForm = byId('api-ticket-comment-form');
  const commentBody = byId('api-ticket-comment-body');
  const commentVisibility = byId('api-ticket-comment-visibility');
  const commentVisibilityLabel = byId('api-ticket-comment-visibility-label');
  const commentHelp = byId('api-ticket-comment-help');
  const commentStatus = byId('api-ticket-comment-status');
  const postComment = commentForm.querySelector('[type="submit"]');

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
  let canComment = false;
  let canWriteStaffNotes = false;
  let inProgress = false;
  let leaving = false;

  const nav = byId('active-requests-link');
  if (nav) nav.href = requestsUrl;
  const home = document.querySelector("[data-api-home]");
  if (home) home.href = dashboardUrl;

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

  function setCommentMode() {
    const internal = canWriteStaffNotes && commentVisibility.value === 'internal';
    postComment.textContent = internal ? 'Post staff note' : 'Post reply';
    commentHelp.textContent = internal
      ? 'Staff only. The requester cannot see this note.'
      : 'Replies are visible to the requester and staff who can view this ticket.';
  }

  async function loadHistory(id, epoch) {
    activity.hidden = false;
    activityStatus.textContent = 'Loading ticket history…';
    try {
      const history = await client.ticketTimeline(id);
      if (epoch !== detailEpoch || leaving) return;
      if (history?.ticket_id !== id || !Array.isArray(history.entries)) throw new Error('Unexpected history response.');
      const list = document.createDocumentFragment();
      // Older API builds can include a duplicate audit event for comments.
      // Use the canonical comment row, and never display staff notes to a requester.
      const entries = history.entries.filter((entry) => entry.kind === 'comment'
        ? entry.summary?.is_internal === false || (entry.summary?.is_internal === true && canWriteStaffNotes)
        : entry.event_type !== 'commented');
      for (const entry of entries.slice().reverse()) {
        const item = document.createElement('li');
        const title = document.createElement('strong');
        if (entry.kind === 'comment') {
          title.textContent = entry.summary?.is_internal ? 'Staff-only note' : 'Reply';
          if (entry.summary?.is_internal) item.classList.add('staff-note');
        } else {
          title.textContent = Object.hasOwn(eventLabels, entry.event_type) ? eventLabels[entry.event_type] : 'Ticket activity';
        }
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
      activityStatus.textContent = entries.length ? '' : 'No ticket history recorded yet.';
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
    commentForm.hidden = true;
    commentForm.reset();
    commentStatus.textContent = '';
    setCommentMode();
    if (restoreFocus) {
      const trigger = Array.from(listBody.querySelectorAll('button[data-ticket-id]')).find(el => el.dataset.ticketId === lastId);
      (trigger || refresh).focus();
    }
  }

  function hideSession() {
    clearDetail();
    sessionBar.hidden = true;
    queuePanel.hidden = true;
    closeQueue();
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
    queueToggle.disabled = value;
    queuePrevious.disabled = value || queueOffset === 0;
    queueNext.disabled = value || queueOffset + pageSize >= queueTotal;
    submit.disabled = value;
    retry.disabled = value;
    signout.disabled = value;
    close.disabled = value;
    save.disabled = value;
    openAssignment.disabled = value;
    saveAssignment.disabled = value;
    postComment.disabled = value;
    commentBody.disabled = value;
    commentVisibility.disabled = value;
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
      ['First response due', formattedDate(ticket.first_response_due_at)],
      ['First response recorded', formattedDate(ticket.first_response_at)],
      ['Resolution due', formattedDate(ticket.resolution_due_at)],
      ['Resolved', formattedDate(ticket.resolved_at)],
      ['SLA', slaSummary(ticket)],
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
    commentForm.hidden = !canComment;
    commentVisibility.hidden = commentVisibilityLabel.hidden = !canWriteStaffNotes;
    setCommentMode();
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

  function slaSummary(ticket) {
    if (ticket.sla_breached === true) return 'Breach recorded';
    const next = !ticket.first_response_at && formattedDate(ticket.first_response_due_at);
    if (next) return 'Response due ' + next;
    const resolution = !ticket.resolved_at && formattedDate(ticket.resolution_due_at);
    if (resolution) return 'Resolution due ' + resolution;
    return ticket.sla_policy_id || formattedDate(ticket.resolution_due_at) || formattedDate(ticket.first_response_due_at)
      ? 'No breach recorded' : 'No SLA deadline recorded';
  }

  function renderTickets(tickets, target = listBody, queue = false) {
    if (!Array.isArray(tickets)) throw new Error('Expected a list of tickets from the API.');
    const rows = document.createDocumentFragment();
    const date = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });
    for (const ticket of tickets) {
      const row = document.createElement('tr');
      const created = new Date(ticket.created_at);
      const labels = [ticket.number, ticket.title, ticket.category, ticket.priority,
        ticket.status?.replaceAll('_', ' '), ticket.created_at && Number.isFinite(created.getTime()) ? date.format(created) : null];
      if (queue) labels.push(slaSummary(ticket));
      labels.forEach((label, index) => {
        const cell = document.createElement('td');
        if (index === 1 && canRead && typeof ticket.id === 'string' && ticket.id) {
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
      cell.colSpan = queue ? 7 : 6;
      cell.textContent = queue ? 'There are no unassigned requests.' : 'No tickets are visible to your account yet.';
      row.append(cell);
      rows.append(row);
    }
    target.replaceChildren(rows);
  }

  function closeQueue() {
    queueEpoch++;
    queueContent.hidden = true;
    queueToggle.setAttribute('aria-expanded', 'false');
    queueToggle.textContent = 'Open queue';
    queueBody.replaceChildren();
    queueStatus.textContent = '';
    queuePages.hidden = true;
    queueOffset = queueTotal = 0;
  }

  async function loadQueue(offset = queueOffset) {
    if (!canQueue || queueContent.hidden || leaving) return;
    const epoch = ++queueEpoch;
    queueBody.replaceChildren();
    queuePages.hidden = true;
    queueStatus.textContent = 'Loading unassigned requests…';
    try {
      const response = await client.listUnassignedQueue({ limit: pageSize, offset });
      if (epoch !== queueEpoch || leaving) return;
      if (!Array.isArray(response?.tickets) || !Number.isSafeInteger(response.total)
          || response.total < 0 || !Number.isSafeInteger(response.counts?.overdue)
          || response.counts.overdue < 0 || response.offset !== offset) {
        throw new Error('Unexpected queue response.');
      }
      if (offset > 0 && response.total <= offset) {
        await loadQueue(response.total ? Math.floor((response.total - 1) / pageSize) * pageSize : 0);
        return;
      }
      queueOffset = offset;
      queueTotal = response.total;
      renderTickets(response.tickets, queueBody, true);
      queueStatus.textContent = queueTotal + ' unassigned · ' + response.counts.overdue + ' with a recorded SLA breach';
      queueRange.textContent = queueTotal > 0 ? (offset + 1) + '–' + (offset + response.tickets.length) + ' of ' + queueTotal : '';
      queuePages.hidden = queueTotal <= pageSize;
    } catch (err) {
      if (epoch !== queueEpoch || leaving) return;
      if (err.status === 401) return goToSignIn();
      if (err.status === 403) {
        canQueue = false;
        closeQueue();
        queuePanel.hidden = true;
        return;
      }
      queueStatus.textContent = failureMessage(err, 'Could not load the queue. Close and reopen it to try again.');
    } finally {
      if (epoch === queueEpoch && !leaving) {
        queuePrevious.disabled = inProgress || queueOffset === 0;
        queueNext.disabled = inProgress || queueOffset + pageSize >= queueTotal;
      }
    }
  }

  async function loadLists() {
    await Promise.all([loadList(), loadQueue()]);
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
      canQueue = permissions.has('tickets.queue.view') || permissions.has('tickets.queue.manage');
      queuePanel.hidden = !canQueue;
      canComment = permissions.has('tickets:comment');
      canWriteStaffNotes = ['tickets:update', 'tickets:assign', 'tickets:resolve',
        'tickets.update_assigned', 'tickets.assign', 'tickets.resolve'].some(code => permissions.has(code));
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
      await loadLists();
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
      await Promise.all([loadLists(), loadHistory(id, epoch)]);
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
      await Promise.all([loadLists(), loadHistory(id, epoch)]);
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

  commentVisibility.addEventListener('change', setCommentMode);
  commentForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!canComment || inProgress || leaving || !selected?.status || commentForm.hidden) return;
    const body = commentBody.value.trim();
    if (!body) {
      commentStatus.textContent = 'Enter a message before posting.';
      commentBody.focus();
      return;
    }
    if (body.length > 4000) return;
    const id = selected.id;
    const epoch = detailEpoch;
    const internal = canWriteStaffNotes && commentVisibility.value === 'internal';
    setBusy(true);
    commentStatus.textContent = 'Posting…';
    try {
      const saved = await client.postTicketComment(id, body, internal);
      if (epoch !== detailEpoch || leaving) return;
      if (!saved?.id || saved.ticket_id !== id || saved.is_internal !== internal) {
        throw new Error('Unexpected comment response.');
      }
      commentBody.value = '';
      commentStatus.textContent = internal ? 'Staff-only note posted.' : 'Reply posted.';
      await loadHistory(id, epoch);
    } catch (err) {
      if (epoch !== detailEpoch || leaving) return;
      if (err.status === 401) return goToSignIn();
      commentStatus.textContent = (!err.status || err.status >= 500)
        ? 'Could not confirm the post. Reopen this request before trying again.'
        : [403, 404].includes(err.status)
          ? 'You no longer have access to post this message.'
          : failureMessage(err, 'Could not post this message.');
    } finally {
      if (!leaving) setBusy(false);
    }
  });

  queueToggle.addEventListener('click', async () => {
    if (!canQueue || inProgress || leaving) return;
    if (!queueContent.hidden) { closeQueue(); return; }
    queueContent.hidden = false;
    queueToggle.setAttribute('aria-expanded', 'true');
    queueToggle.textContent = 'Close queue';
    await loadQueue(0);
  });
  for (const [button, delta] of [[queuePrevious, -pageSize], [queueNext, pageSize]]) {
    button.addEventListener('click', async () => {
      if (inProgress || leaving || button.disabled) return;
      await loadQueue(queueOffset + delta);
    });
  }

  refresh.addEventListener('click', async () => {
    if (inProgress || leaving) return;
    setBusy(true);
    clearDetail();
    try { await loadLists(); } finally { if (!leaving) setBusy(false); }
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
