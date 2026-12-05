import { mode, byId, createClient, restoreSession, requestsUrl, failureMessage } from './local-api-session.js';

if (mode) {
  const note = byId('api-signin-note');
  if (mode === 'blocked') {
    note.textContent = 'API sign-in is only available on localhost or 127.0.0.1.';
  } else {
    initSignIn(note);
  }
}

async function initSignIn(note) {
  const client = createClient();
  const form = byId('signin-form');
  const error = byId('form-error');
  const button = byId('signin-btn');
  const buttonLabel = byId('signin-label');
  const email = byId('username');
  const password = byId('password');
  const code = byId('mfa-code');
  const organization = byId('organization');
  const newPassword = byId('new-password');
  const restart = byId('restart-signin');
  const inputs = [email, password, code, organization, newPassword];
  const fieldIds = ['username-field', 'password-field', 'mfa-field', 'organization-field', 'new-password-field'];
  const views = {
    login: { fields: [0, 1], action: 'Sign In', label: 'Local API sign-in. Use an account from your local NULL server.' },
    mfa: { fields: [2], action: 'Verify code', label: 'Enter the six-digit code from your authenticator app.' },
    organization: { fields: [3], action: 'Continue', label: 'Choose the organization you want to open.' },
    password: { fields: [4], action: 'Change password', label: 'Set a new password to continue.' },
  };
  let stage = 'login';
  let challenge = null;
  let busy = false;
  let leaving = false;
  email.type = 'email';
  email.placeholder = 'Work email';
  byId('username-label').textContent = 'Work email';

  function setError(message = '') {
    error.textContent = message;
    error.classList.toggle('show', Boolean(message));
  }

  function show(nextStage) {
    stage = nextStage;
    const view = views[stage];
    inputs.forEach((input, index) => {
      const active = view.fields.includes(index);
      byId(fieldIds[index]).hidden = !active;
      input.disabled = !active;
      input.required = active;
    });
    restart.hidden = stage === 'login';
    buttonLabel.textContent = view.action;
    note.textContent = view.label;
    inputs[view.fields[0]].focus();
  }

  function finish() {
    // Tab storage may be denied even after valid credentials. Don't loop.
    if (!client.accessToken || !client.getRefreshToken()) {
      return client.logout().then(() => {
        throw new Error('The browser could not retain the API session.');
      });
    }
    challenge = null;
    leaving = true;
    window.location.replace(requestsUrl);
  }

  async function next(result) {
    switch (result?.status) {
      case 'ok':
        return finish();
      case 'mfa_required':
        if (!result.mfa_token) break;
        challenge = result.mfa_token;
        code.value = '';
        return show('mfa');
      case 'org_required':
        if (!result.org_select_token || !result.organizations?.length) break;
        challenge = result.org_select_token;
        organization.replaceChildren(new Option('Select an organization', ''));
        for (const org of result.organizations) {
          organization.append(new Option(org.name || org.slug || org.id, org.id));
        }
        return show('organization');
      case 'password_change_required':
        if (!result.password_change_token) break;
        challenge = result.password_change_token;
        newPassword.value = '';
        return show('password');
      case 'no_org':
        challenge = null;
        client.clearSession();
        return setError('Your account is not in an organization. Ask your organization administrator for an invitation.');
    }
    setError('The server did not return a supported sign-in step.');
  }

  restart.addEventListener('click', () => {
    if (busy) return;
    challenge = null;
    code.value = '';
    password.value = '';
    newPassword.value = '';
    setError();
    show('login');
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy || leaving || !form.reportValidity()) return;
    if (stage === 'mfa' && !/^\d{6}$/.test(code.value.trim())) {
      setError('Enter a six-digit authenticator code.');
      code.focus();
      return;
    }
    busy = true;
    button.disabled = true;
    restart.disabled = true;
    button.classList.add('loading');
    setError();
    try {
      if (stage === 'login') {
        client.clearSession();
        const secret = password.value;
        password.value = '';
        await next(await client.login(email.value.trim(), secret));
      } else if (stage === 'mfa') {
        await next(await client.mfaChallenge(challenge, code.value.trim()));
      } else if (stage === 'organization') {
        await client.selectOrganization(challenge, organization.value);
        await finish();
      } else {
        const secret = newPassword.value;
        newPassword.value = '';
        const result = await client.request('/api/v1/auth/password-change', {
          method: 'POST', auth: false, allowRefresh: false,
          body: { password_change_token: challenge, new_password: secret },
        });
        if (result?.status !== 'ok') throw new Error('Unexpected API password-change response.');
        challenge = null;
        show('login');
        note.textContent = 'Password changed. Sign in again with your new password.';
      }
    } catch (err) {
      const fallback = err.status === 401 && stage === 'login' ? 'Invalid email or password.'
        : stage === 'mfa' ? 'Could not verify that code. Try a current code or restart sign-in.'
        : stage === 'password' ? 'Could not change your password. Check your password policy or restart sign-in.'
        : stage === 'organization' ? 'Could not open that organization. Choose again or restart sign-in.'
        : !err.status && err.message.includes('could not retain') ? err.message
        : 'Could not sign in. Try again.';
      setError(failureMessage(err, fallback));
    } finally {
      if (!leaving) {
        busy = false;
        button.disabled = false;
        restart.disabled = false;
        button.classList.remove('loading');
      }
    }
  });

  if (client.getRefreshToken()) {
    try {
      if (await restoreSession(client)) {
        window.location.replace(requestsUrl);
        return;
      }
    } catch (err) {
      show('login');
      document.documentElement.dataset.apiReady = 'true';
      setError(failureMessage(err, 'Could not restore your session. Try signing in again.'));
      return;
    }
  }
  document.documentElement.dataset.apiReady = 'true';
  show('login');
}
