// =============================================
// AutoApply AI — Popup Script
// Mini dashboard + Fill Form button
// =============================================

const WEB_APP_URL = 'http://localhost:3000';

interface AuthState {
  isLoggedIn: boolean;
  user: { phone: string; email?: string } | null;
  token: string | null;
}

interface FormStatus {
  fieldsDetected: number;
  matchesFound: number;
  hasScanned: boolean;
  url: string;
}

const app = document.getElementById('app')!;

// ---- Initialize ----
async function init() {
  const auth = await getAuth();

  if (!auth.isLoggedIn) {
    renderLogin();
  } else {
    renderDashboard(auth);
  }
}

// ---- Auth ----
function getAuth(): Promise<AuthState> {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ type: 'GET_AUTH' }, (response) => {
      resolve(response || { isLoggedIn: false, user: null, token: null });
    });
  });
}

// ---- Render Login ----
function renderLogin() {
  app.innerHTML = `
    <div class="login-section">
      <h2>Login to AutoApply</h2>
      <p>Enter your credentials to start filling forms</p>
      <div id="login-error"></div>
      <input type="text" id="loginPhone" placeholder="Phone or Email" />
      <input type="password" id="loginPass" placeholder="Password" />
      <button id="loginBtn">Login</button>
      <div class="link">
        No account? <a href="${WEB_APP_URL}/register" target="_blank">Sign up free</a>
      </div>
    </div>
  `;

  document.getElementById('loginBtn')!.addEventListener('click', handleLogin);
}

async function handleLogin() {
  const phone = (document.getElementById('loginPhone') as HTMLInputElement).value;
  const pass = (document.getElementById('loginPass') as HTMLInputElement).value;
  const errorEl = document.getElementById('login-error')!;
  const btn = document.getElementById('loginBtn') as HTMLButtonElement;

  if (!phone || !pass) {
    errorEl.innerHTML = '<div class="error-msg">Please enter phone/email and password</div>';
    return;
  }

  btn.textContent = 'Logging in...';
  btn.disabled = true;

  try {
    const response = await fetch('http://localhost:4000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phoneOrEmail: phone, password: pass }),
    });

    const data = await response.json();

    if (data.success) {
      // Store tokens via background
      chrome.runtime.sendMessage({
        type: 'LOGIN',
        accessToken: data.data.accessToken,
        refreshToken: data.data.refreshToken,
        user: data.data.user,
      });

      // Reload popup
      init();
    } else {
      errorEl.innerHTML = `<div class="error-msg">${data.error?.message || 'Login failed'}</div>`;
      btn.textContent = 'Login';
      btn.disabled = false;
    }
  } catch {
    errorEl.innerHTML = '<div class="error-msg">Cannot connect to server. Is the API running?</div>';
    btn.textContent = 'Login';
    btn.disabled = false;
  }
}

// ---- Render Dashboard ----
async function renderDashboard(auth: AuthState) {
  // Get form status from content script
  let formStatus: FormStatus = { fieldsDetected: 0, matchesFound: 0, hasScanned: false, url: '' };

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id) {
      formStatus = await new Promise((resolve) => {
        chrome.tabs.sendMessage(tab.id!, { type: 'GET_STATUS' }, (response) => {
          resolve(response || formStatus);
        });
      });
    }
  } catch {
    // Content script not loaded on this page
  }

  const hasForm = formStatus.fieldsDetected > 0;

  app.innerHTML = `
    <div class="content">
      <div class="profile-card">
        <div class="name">${auth.user?.phone || 'User'}</div>
        <div class="phone">${auth.user?.email || ''}</div>
        <div class="progress">
          <div class="progress-fill" style="width: 80%"></div>
        </div>
        <div class="progress-label">
          <span>Profile</span>
          <span>80%</span>
        </div>
      </div>

      <div class="form-status ${hasForm ? '' : 'no-form'}">
        ${hasForm ? `
          <div class="count">${formStatus.fieldsDetected}</div>
          <h3>Form fields detected</h3>
          <p>Ready to match with your profile</p>
        ` : `
          <h3>📄 No form detected</h3>
          <p>Navigate to a page with a form (scholarship portal, job application, etc.)</p>
        `}
      </div>

      ${hasForm ? `
        <button class="fill-btn" id="fillBtn">
          ✨ Match & Fill Form
        </button>
        <div class="no-submit-notice">
          🔒 Review before submitting — we never auto-submit
        </div>
      ` : ''}

      <div class="quick-links">
        <a class="quick-link" href="${WEB_APP_URL}/dashboard" target="_blank">
          <span class="emoji">📊</span>
          Dashboard
        </a>
        <a class="quick-link" href="${WEB_APP_URL}/profile" target="_blank">
          <span class="emoji">👤</span>
          Profile
        </a>
        <a class="quick-link" href="${WEB_APP_URL}/documents" target="_blank">
          <span class="emoji">📄</span>
          Documents
        </a>
        <a class="quick-link" href="${WEB_APP_URL}/scholarships" target="_blank">
          <span class="emoji">🎯</span>
          Scholarships
        </a>
      </div>
    </div>
  `;

  // Fill button handler
  if (hasForm) {
    document.getElementById('fillBtn')!.addEventListener('click', handleFill);
  }
}

// ---- Handle Fill ----
async function handleFill() {
  const btn = document.getElementById('fillBtn') as HTMLButtonElement;
  btn.textContent = '🔄 Matching fields...';
  btn.disabled = true;

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;

    // Step 1: Match fields with profile
    const matchResult = await new Promise<{ matches: unknown[]; total: number; matched: number }>((resolve) => {
      chrome.tabs.sendMessage(tab.id!, { type: 'MATCH_FIELDS' }, (response) => {
        resolve(response || { matches: [], total: 0, matched: 0 });
      });
    });

    if (matchResult.matched === 0) {
      btn.textContent = '❌ No matches found';
      btn.disabled = false;
      setTimeout(() => {
        btn.textContent = '✨ Match & Fill Form';
        btn.disabled = false;
      }, 2000);
      return;
    }

    // Step 2: Fill matched fields
    const fillResult = await new Promise<{ filled: number }>((resolve) => {
      chrome.tabs.sendMessage(tab.id!, { type: 'FILL_FORM' }, (response) => {
        resolve(response || { filled: 0 });
      });
    });

    btn.textContent = `✅ Filled ${fillResult.filled}/${matchResult.total} fields!`;
    btn.style.background = 'linear-gradient(135deg, #22C55E, #16A34A)';

    setTimeout(() => {
      btn.textContent = '✨ Match & Fill Form';
      btn.style.background = '';
      btn.disabled = false;
    }, 3000);

  } catch (error) {
    console.error('[AutoApply] Fill error:', error);
    btn.textContent = '❌ Error — try again';
    btn.disabled = false;
  }
}

// ---- Start ----
init();
