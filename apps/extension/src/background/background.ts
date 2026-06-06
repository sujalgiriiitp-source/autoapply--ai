// =============================================
// AutoApply AI — Background Service Worker
// Manages auth tokens, API calls, badge updates
// =============================================

const API_BASE = 'http://localhost:4000/api';

// Badge state per tab
const tabState: Record<number, { fieldCount: number; matched: boolean }> = {};

// ---- Message Handling ----
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.type) {
    case 'FORM_DETECTED': {
      // Update badge when form is detected on a page
      const tabId = sender.tab?.id;
      if (tabId) {
        tabState[tabId] = { fieldCount: message.fieldCount, matched: false };
        chrome.action.setBadgeText({ text: String(message.fieldCount), tabId });
        chrome.action.setBadgeBackgroundColor({ color: '#534AB7', tabId });
      }
      break;
    }

    case 'LOGIN': {
      // Store auth tokens securely
      chrome.storage.local.set({
        accessToken: message.accessToken,
        refreshToken: message.refreshToken,
        user: message.user,
      }, () => {
        sendResponse({ ok: true });
      });
      return true;
    }

    case 'LOGOUT': {
      chrome.storage.local.remove(['accessToken', 'refreshToken', 'user'], () => {
        sendResponse({ ok: true });
      });
      return true;
    }

    case 'GET_AUTH': {
      chrome.storage.local.get(['accessToken', 'user'], (result) => {
        sendResponse({
          isLoggedIn: !!result.accessToken,
          user: result.user || null,
          token: result.accessToken || null,
        });
      });
      return true;
    }

    case 'API_REQUEST': {
      // Proxy API requests through background (avoids CORS issues)
      handleApiRequest(message.endpoint, message.method, message.body)
        .then((data) => sendResponse({ success: true, data }))
        .catch((error) => sendResponse({ success: false, error: error.message }));
      return true;
    }
  }
});

/**
 * Make authenticated API request from background worker.
 */
async function handleApiRequest(
  endpoint: string,
  method: string = 'GET',
  body?: unknown
): Promise<unknown> {
  const { accessToken } = await chrome.storage.local.get(['accessToken']);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (response.status === 401) {
    // Try to refresh token
    const refreshed = await refreshToken();
    if (refreshed) {
      // Retry with new token
      const { accessToken: newToken } = await chrome.storage.local.get(['accessToken']);
      headers['Authorization'] = `Bearer ${newToken}`;
      const retryResponse = await fetch(`${API_BASE}${endpoint}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });
      return retryResponse.json();
    }
    throw new Error('Authentication expired. Please login again.');
  }

  return response.json();
}

/**
 * Refresh the access token using the stored refresh token.
 */
async function refreshToken(): Promise<boolean> {
  try {
    const { refreshToken: token } = await chrome.storage.local.get(['refreshToken']);
    if (!token) return false;

    const response = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: token }),
    });

    if (!response.ok) return false;

    const data = await response.json();
    if (data.success) {
      await chrome.storage.local.set({
        accessToken: data.data.accessToken,
        refreshToken: data.data.refreshToken,
      });
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

// ---- Clean up tab state when tab closes ----
chrome.tabs.onRemoved.addListener((tabId) => {
  delete tabState[tabId];
});

console.log('[AutoApply AI] Background service worker loaded');
