import { NullApiClient } from './null-api-client.js';

const hosted = window.location.protocol === 'https:' && document.documentElement.dataset.nullHosted === 'true';

export const mode = document.documentElement.dataset.localApi;
export const signInUrl = 'null-itsm-sign-in.html?api=1';
export const dashboardUrl = 'null-itsm-command-center.html?api=1';
export const requestsUrl = 'null-itsm-requests.html?api=1';
export const byId = (id) => document.getElementById(id);

export function createClient() {
  if (mode !== 'enabled') throw new Error('Local API mode is not available.');
  return new NullApiClient({
    baseUrl: hosted ? window.location.origin : 'http://' + window.location.hostname + ':8000',
    onUnauthorized: () => {}, // Each entry point handles its own UI/session state.
  });
}

export async function restoreSession(client) {
  if (!client.getRefreshToken()) return null;
  try {
    // The access token intentionally does not survive a full navigation.
    await client.refreshToken();
    const user = await client.me();
    if (!user?.email || !user?.organization_id) throw new Error('Incomplete session returned by API.');
    client.setOrgContext(user.organization_id);
    return user;
  } catch (error) {
    if ([400, 401, 403].includes(error.status)) {
      client.clearSession();
      return null;
    }
    throw error;
  }
}

export function failureMessage(error, fallback) {
  if (error?.status === 0 && hosted) return 'Could not reach the NULL workspace. Try again shortly.';
  if (error?.status === 0) return 'Could not reach the local API. Check that it is running on port 8000 and try again.';
  if (error?.status === 429) return 'Too many attempts. Wait a minute and try again.';
  if (error?.status === 422) return 'The server could not validate those inputs. Check the form and try again.';
  if (error?.status === 403) return 'Your account does not have access to this action.';
  return fallback;
}
