import { NullApiClient } from './null-api-client.js';

const byId = (id) => document.getElementById(id);
const pageUrl = new URL(window.location.href);
const loopback = pageUrl.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(pageUrl.hostname);
const hosted = pageUrl.protocol === 'https:' && document.documentElement.dataset.nullHosted === 'true';
const signInUrl = '../../null-itsm-sign-in.html?api=1';
const requestsUrl = '../../null-itsm-requests.html?api=1';

function removeInvitationFromAddress() {
  const cleanUrl = new URL(window.location.href);
  cleanUrl.searchParams.delete('token');
  window.history.replaceState(null, '', cleanUrl);
}
function showNotice(message) {
  byId('api-notice-text').textContent = message;
  byId('api-notice').hidden = false;
}
function showInvalid(message) {
  byId('accept-card').hidden = true;
  byId('invalid-text').textContent = message;
  byId('invalid-panel').hidden = false;
}
function showError(id, message) {
  const element = byId(id);
  element.textContent = message;
  element.classList.add('show');
}
function formatDate(iso) {
  const date = new Date(iso);
  return iso && Number.isFinite(date.valueOf()) ? date.toLocaleString() : '—';
}

if (!loopback && !hosted) {
  showNotice('This static preview cannot accept live invitations. Ask your administrator for a link to the backend-connected workspace.');
} else {
  const token = pageUrl.searchParams.get('token');
  for (const link of document.querySelectorAll('a[href="../../null-itsm-sign-in.html"]')) link.href = signInUrl;
  if (token) initInvitation(token);
  else showInvalid('No invitation token was provided. Open the Accept Invitation link from your invitation email.');
}

async function initInvitation(invitationToken) {
  let token = invitationToken;
  const api = new NullApiClient({
    baseUrl: hosted ? pageUrl.origin : `http://${pageUrl.hostname}:8000`,
    onUnauthorized: () => {},
  });
  let invitation;
  try {
    invitation = await api.request(`/api/v1/auth/invitations/${encodeURIComponent(token)}`, {
      auth: false, allowRefresh: false,
    });
  } catch (error) {
    if (error.status === 404 && error.detail === 'Invitation not found') {
      showInvalid('This invitation may have expired, been revoked, or already been used. Ask your administrator to send a new invitation.');
    } else if (error.status === 404) {
      showNotice('The connected server did not expose the invitation endpoint. Ask your administrator to check the NULL API deployment.');
    } else if (hosted) {
      showNotice('Could not reach the NULL workspace to verify this invitation. Try again shortly.');
    } else {
      showNotice('Could not verify the invitation with the local NULL API. Make sure the backend is running on port 8000, then reload.');
    }
    return;
  }

  if (invitation?.status !== 'pending' || typeof invitation.email !== 'string' || !invitation.email) {
    showInvalid('This invitation is not pending. Ask your administrator to send a new invitation if you still need access.');
    return;
  }

  byId('lv-org').textContent = invitation.organization_name || '—';
  byId('lv-name').textContent = invitation.full_name || '—';
  byId('lv-email').textContent = invitation.email;
  byId('lv-roles').textContent = invitation.roles?.join(', ') || '—';
  byId('lv-dept').textContent = [invitation.department, invitation.team].filter(Boolean).join(' / ') || '—';
  byId('lv-exp').textContent = formatDate(invitation.expires_at);
  byId('accept-card').hidden = false;

  let passwordForOptionalMfa = '';
  let acceptedOrgId = null;
  const acceptButton = byId('accept-btn');
  byId('accept-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    if (acceptButton.disabled || !token) return;
    byId('form-error').classList.remove('show');
    const password = byId('pw').value;
    if (password.length < 12) return showError('form-error', 'Your password must be at least 12 characters.');
    if (password !== byId('pw2').value) return showError('form-error', 'The two passwords do not match.');
    acceptButton.disabled = true;
    acceptButton.textContent = 'Accepting invitation…';
    try {
      const result = await api.acceptInvitation(token, invitation.full_name || '', password);
      if (result?.status !== 'ok' || !result.organization_id) throw new Error('Unexpected acceptance response');
      acceptedOrgId = result.organization_id;
      passwordForOptionalMfa = password;
      byId('accept-form').reset();
      token = null;
      removeInvitationFromAddress();
      byId('accept-card').hidden = true;
      byId('success-text').textContent = `You joined ${invitation.organization_name || 'your organization'} as ${invitation.full_name || invitation.email}.`;
      byId('success-panel').hidden = false;
    } catch (error) {
      if ((error.status === 400 && error.detail === 'Invalid or expired invitation')
          || (error.status === 404 && error.detail === 'Invitation not found')) {
        token = null;
        byId('accept-form').reset();
        removeInvitationFromAddress();
        showInvalid('This invitation is no longer active. Ask your administrator to send a new invitation.');
        byId('invalid-panel').tabIndex = -1;
        byId('invalid-panel').focus();
        return;
      }
      acceptButton.disabled = false;
      acceptButton.textContent = 'Complete registration';
      showError('form-error', error.status === 400 || error.status === 404
        ? 'The invitation could not be accepted. It might no longer be active. Ask your administrator for a new invitation if needed.'
        : 'Could not confirm acceptance. Try signing in, or ask your administrator to check the invitation status.');
    }
  });

  const mfaButton = byId('mfa-start');
  mfaButton.addEventListener('click', async () => {
    if (mfaButton.disabled || !acceptedOrgId) return;
    mfaButton.disabled = true;
    mfaButton.textContent = 'Signing you in…';
    const password = passwordForOptionalMfa;
    passwordForOptionalMfa = '';
    try {
      const result = await api.login(invitation.email, password);
      if (result.status === 'org_required') {
        if (!result.organizations?.some((org) => org.id === acceptedOrgId)) throw new Error('Organization is unavailable');
        await api.selectOrganization(result.org_select_token, acceptedOrgId);
      } else if (result.status !== 'ok') {
        throw new Error('Sign in to finish authentication');
      }
      const enrollment = await api.enrollMfa();
      byId('mfa-secret').value = enrollment.secret || '';
      byId('mfa-uri').value = enrollment.otpauth_uri || '';
      byId('mfa-enroll').hidden = false;
      mfaButton.textContent = 'Authenticator setup below';
    } catch {
      mfaButton.textContent = 'Sign in to set up MFA';
      showError('mfa-error', 'The invitation was accepted. Continue to sign-in with your existing password or authenticator, then finish MFA setup.');
    }
  });

  const verifyButton = byId('mfa-verify');
  verifyButton.addEventListener('click', async () => {
    if (verifyButton.disabled) return;
    const code = byId('mfa-code').value.trim();
    byId('mfa-error').classList.remove('show');
    if (!/^\d{6}$/.test(code)) return showError('mfa-error', 'Enter the six-digit code from your authenticator app.');
    verifyButton.disabled = true;
    try {
      const result = await api.verifyMfaEnrollment(code);
      if (result?.mfa_enabled !== true) throw new Error('MFA not confirmed');
      byId('mfa-enroll').hidden = true;
      showError('mfa-ok', 'Two-factor authentication is enabled for your account.');
      window.location.replace(requestsUrl);
    } catch {
      showError('mfa-error', 'That code did not work, or the server could not verify it. Check your authenticator app and try again.');
      verifyButton.disabled = false;
    }
  });

  window.addEventListener('pagehide', () => {
    passwordForOptionalMfa = '';
    byId('accept-form').reset();
    byId('mfa-secret').value = '';
    byId('mfa-uri').value = '';
    byId('mfa-code').value = '';
    byId('mfa-enroll').hidden = true;
  });
}
