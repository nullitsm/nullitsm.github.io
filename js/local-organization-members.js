import { byId, createClient, failureMessage, mode, restoreSession, signInUrl } from './local-api-session.js';

if (mode) void start();

async function start() {
  const notice = byId('api-org-status');
  if (mode !== 'enabled') {
    notice.textContent = 'API mode is only available on the local development site. No member data was loaded.';
    return;
  }

  const client = createClient();
  const dialog = byId('api-org-remove');
  const errorBox = byId('api-org-remove-error');
  const confirm = byId('api-org-remove-confirm');
  const cancel = byId('api-org-remove-cancel');
  const reason = byId('api-org-remove-reason');
  const rows = byId('api-org-member-rows');
  let members = [];
  let selected = null;
  let submitting = false;
  let trigger;
  let orgId;
  let currentUserId;
  let roleLookup = new Map();

  function cell(row, value) {
    const el = row.insertCell();
    el.textContent = value;
    return el;
  }

  function renderMembers() {
    rows.replaceChildren();
    for (const member of members) {
      const row = rows.insertRow();
      const label = member.full_name || member.email;
      const self = member.user_id === currentUserId;
      cell(row, label + (self ? ' (you)' : ''));
      cell(row, member.email);
      cell(row, member.is_owner ? 'Organization owner' : (roleLookup.get(member.user_id) || '—'));
      const removed = member.status === 'deactivated';
      cell(row, removed ? 'Removed' : member.status.charAt(0).toUpperCase() + member.status.slice(1));
      const action = cell(row, '');
      if (member.is_owner) action.textContent = 'Owner protected';
      else if (removed) action.textContent = 'Already removed';
      else if (['active', 'suspended', 'expired'].includes(member.status)) {
        const remove = document.createElement('button');
        remove.className = 'btn-ghost api-remove-trigger';
        remove.type = 'button';
        remove.textContent = 'Remove';
        remove.setAttribute('aria-label', 'Remove ' + label);
        remove.addEventListener('click', () => {
          selected = member;
          trigger = remove;
          reason.value = '';
          errorBox.textContent = '';
          byId('api-org-remove-person').textContent = 'Remove ' + label + ' (' + member.email + ')?'
            + (self ? ' This is your account and you will be signed out.' : '');
          dialog.showModal();
          cancel.focus();
        });
        action.append(remove);
      } else action.textContent = 'Not available';
    }
  }

  async function loadMembers() {
    const next = await client.listMembers(orgId);
    if (!Array.isArray(next)) throw new Error('Invalid membership list.');
    members = next;
    // Read role labels from the actual users API. If unavailable, do not
    // invent roles or use them as local authorization for removal.
    try {
      const users = await client.listUsers();
      if (Array.isArray(users)) roleLookup = new Map(users.map((user) => [
        user.id ?? user.user_id, Array.isArray(user.roles) ? user.roles.join(', ') : '',
      ]));
    } catch {}
    renderMembers();
    byId('api-org-table').hidden = !members.length;
    byId('api-org-boundary').hidden = !members.length;
  }

  cancel.addEventListener('click', () => { if (!submitting) dialog.close(); });
  dialog.addEventListener('cancel', (event) => { if (submitting) event.preventDefault(); });
  dialog.addEventListener('close', () => {
    if (trigger?.isConnected) trigger.focus();
    selected = null;
  });

  byId('api-org-remove-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!selected || submitting || !orgId) return;
    const member = selected;
    submitting = true;
    confirm.disabled = cancel.disabled = reason.disabled = true;
    errorBox.textContent = '';
    let result;
    try {
      result = await client.request(
        '/api/v1/organizations/' + encodeURIComponent(orgId) + '/members/' + encodeURIComponent(member.user_id) + '/remove',
        { method: 'POST', body: { reason: reason.value.trim() || null } },
      );
      if (result?.user_id !== member.user_id || result.membership_status !== 'deactivated') {
        errorBox.textContent = 'The server response did not confirm removal. Reload to check membership status before retrying.';
        return;
      }
    } catch (error) {
      if (error?.status === 400 && typeof error.detail === 'string') {
        errorBox.textContent = error.detail;
      } else {
        errorBox.textContent = failureMessage(error, 'Could not confirm removal. Reload to check membership status before retrying.');
      }
      return;
    } finally {
      submitting = false;
      confirm.disabled = cancel.disabled = reason.disabled = false;
    }

    dialog.close();
    if (member.user_id === currentUserId) {
      client.clearSession();
      location.replace(signInUrl);
      return;
    }
    const recovery = Array.isArray(result.tickets_created) ? result.tickets_created.length : 0;
    const summary = (member.full_name || member.email) + ' was removed from this organization.'
      + (recovery ? ' Recovery tickets created: ' + recovery + '.' : '');
    // Reflect only the confirmed response first. If list refresh fails,
    // keep the confirmed status and make the stale list explicit.
    members = members.map((entry) => entry.user_id === member.user_id
      ? { ...entry, status: result.membership_status } : entry);
    renderMembers();
    notice.textContent = summary;
    notice.tabIndex = -1;
    notice.focus();
    try { await loadMembers(); }
    catch { notice.textContent = summary + ' Could not refresh the rest of the list. Reload to retry.'; }
  });

  byId('api-org-signout').addEventListener('click', async () => {
    await client.logout();
    location.replace(signInUrl);
  });

  // Do not restore previously rendered membership data from the browser history.
  window.addEventListener('pagehide', () => {
    rows.replaceChildren();
    byId('api-org-table').hidden = true;
    byId('api-org-identity').textContent = '';
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) location.reload();
  });

  try {
    const user = await restoreSession(client);
    if (!user) {
      location.replace(signInUrl);
      return;
    }
    orgId = user.organization_id;
    currentUserId = user.id ?? user.user_id;
    byId('api-org-navigation').hidden = false;
    const identity = byId('api-org-identity');
    identity.textContent = 'Signed in as ' + (user.full_name || user.email);
    identity.hidden = false;
    if (!user.permissions?.includes('users:manage')) {
      notice.textContent = 'You do not have permission to manage organization memberships.';
      return;
    }
    await loadMembers();
    notice.textContent = members.length ? '' : 'No memberships found for this organization.';
  } catch (error) {
    notice.textContent = failureMessage(error, 'Could not load organization memberships. Reload to try again.');
  }
}
