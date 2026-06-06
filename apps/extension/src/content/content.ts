// =============================================
// AutoApply AI — Content Script (Form Detector)
// Core engine: detects forms, matches fields, fills values
// =============================================

const API_BASE = 'http://localhost:4000/api';

interface DetectedField {
  element: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
  label: string;
  type: string;
  id: string;
  name: string;
  placeholder: string;
  index: number;
}

interface FieldMatch {
  fieldIndex: number;
  profileKey: string;
  value: string;
  confidence: number;
  matchMethod: string;
}

class FormDetector {
  fields: DetectedField[] = [];
  matches: FieldMatch[] = [];

  /**
   * Scan the DOM for all visible form fields.
   * Extracts labels using priority chain: aria-label → label[for] → parent label → placeholder → name → id
   */
  scan(): DetectedField[] {
    this.fields = [];
    const inputs = document.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
      'input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=reset]):not([type=image]):not([type=file]), select, textarea'
    );

    let index = 0;
    inputs.forEach((input) => {
      // Skip invisible elements
      const rect = input.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;
      
      const label = this.extractLabel(input);
      if (label) {
        this.fields.push({
          element: input,
          label,
          type: input.type || (input.tagName === 'SELECT' ? 'select' : 'text'),
          id: input.id || '',
          name: input.name || '',
          placeholder: input.placeholder || '',
          index: index++,
        });
      }
    });

    return this.fields;
  }

  /**
   * Extract the most descriptive label for an input element.
   */
  extractLabel(input: HTMLElement): string | null {
    // 1. aria-label
    if (input.getAttribute('aria-label')) {
      return input.getAttribute('aria-label')!.trim();
    }

    // 2. label[for="id"]
    if (input.id) {
      const label = document.querySelector(`label[for="${input.id}"]`);
      if (label && label.textContent) {
        return label.textContent.trim();
      }
    }

    // 3. Parent <label> element
    const parentLabel = input.closest('label');
    if (parentLabel) {
      const text = parentLabel.textContent || '';
      // Remove the input's own value from the label text
      const cleaned = text.replace((input as HTMLInputElement).value || '', '').trim();
      if (cleaned) return cleaned;
    }

    // 4. Preceding sibling or nearby text
    const prev = input.previousElementSibling;
    if (prev && (prev.tagName === 'LABEL' || prev.tagName === 'SPAN' || prev.tagName === 'DIV')) {
      const text = prev.textContent?.trim();
      if (text && text.length < 100) return text;
    }

    // 5. Placeholder
    if ((input as HTMLInputElement).placeholder) {
      return (input as HTMLInputElement).placeholder;
    }

    // 6. name attribute
    if ((input as HTMLInputElement).name) {
      // Convert camelCase/snake_case to words
      return (input as HTMLInputElement).name
        .replace(/([A-Z])/g, ' $1')
        .replace(/[_-]/g, ' ')
        .trim();
    }

    // 7. id attribute
    if (input.id) {
      return input.id.replace(/([A-Z])/g, ' $1').replace(/[_-]/g, ' ').trim();
    }

    return null;
  }

  /**
   * Get the stored auth token from chrome.storage
   */
  async getToken(): Promise<string | null> {
    return new Promise((resolve) => {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        chrome.storage.local.get(['accessToken'], (result) => {
          resolve(result.accessToken || null);
        });
      } else {
        // Fallback for dev
        resolve(localStorage.getItem('accessToken'));
      }
    });
  }

  /**
   * Send detected fields to backend for AI matching.
   */
  async matchWithProfile(): Promise<FieldMatch[]> {
    const token = await this.getToken();
    if (!token) {
      console.log('[AutoApply] Not logged in — skipping match');
      return [];
    }

    try {
      const response = await fetch(`${API_BASE}/forms/match`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fields: this.fields.map((f) => ({
            label: f.label,
            type: f.type,
            name: f.name,
            index: f.index,
          })),
          formUrl: window.location.href,
          formTitle: document.title,
        }),
      });

      if (!response.ok) {
        console.error('[AutoApply] Match API error:', response.status);
        return [];
      }

      const data = await response.json();
      this.matches = data.data?.matches || [];
      return this.matches;
    } catch (error) {
      console.error('[AutoApply] Match error:', error);
      return [];
    }
  }

  /**
   * Fill matched fields with simulated user input.
   * Uses native value setter to work with React/Angular/Vue forms.
   */
  fill(matches?: FieldMatch[]): number {
    const toFill = matches || this.matches;
    let filledCount = 0;

    toFill.forEach((match) => {
      if (match.confidence < 0.5) return;

      const field = this.fields[match.fieldIndex];
      if (!field || !field.element) return;

      const element = field.element;

      try {
        if (element.tagName === 'SELECT') {
          // For select elements, find matching option
          const select = element as HTMLSelectElement;
          const options = Array.from(select.options);
          const matchingOption = options.find(
            (opt) =>
              opt.value.toLowerCase() === match.value.toLowerCase() ||
              opt.textContent?.toLowerCase().includes(match.value.toLowerCase())
          );
          if (matchingOption) {
            select.value = matchingOption.value;
            select.dispatchEvent(new Event('change', { bubbles: true }));
            filledCount++;
          }
        } else {
          // For input/textarea — simulate real user input
          const nativeInputSetter = Object.getOwnPropertyDescriptor(
            element.tagName === 'TEXTAREA'
              ? window.HTMLTextAreaElement.prototype
              : window.HTMLInputElement.prototype,
            'value'
          )?.set;

          if (nativeInputSetter) {
            nativeInputSetter.call(element, match.value);
          } else {
            (element as HTMLInputElement).value = match.value;
          }

          // Dispatch events to trigger React/Angular change handlers
          element.dispatchEvent(new Event('input', { bubbles: true }));
          element.dispatchEvent(new Event('change', { bubbles: true }));
          element.dispatchEvent(new Event('blur', { bubbles: true }));
          filledCount++;
        }

        // Visual highlight — green border
        element.style.border = '2px solid #1D9E75';
        element.style.backgroundColor = '#E1F5EE';
        element.style.transition = 'all 0.3s ease';
      } catch (error) {
        console.error(`[AutoApply] Fill error for field ${match.profileKey}:`, error);
      }
    });

    return filledCount;
  }

  /**
   * Remove all fill highlights from fields.
   */
  clearHighlights(): void {
    this.fields.forEach((field) => {
      field.element.style.border = '';
      field.element.style.backgroundColor = '';
    });
  }
}

// ---- Injected UI (FAB & Review Panel Side Drawer) ----

function injectFABAndPanel() {
  // Check if FAB already exists
  if (document.getElementById('autoapply-fab')) return;

  // Create FAB
  const fab = document.createElement('button');
  fab.id = 'autoapply-fab';
  fab.innerHTML = `
    ✨
    <span class="badge">${detector.fields.length}</span>
  `;
  document.body.appendChild(fab);

  // Create Review Panel container
  const panel = document.createElement('div');
  panel.id = 'autoapply-review-panel';
  panel.innerHTML = `
    <div class="panel-header">
      <h2><span class="logo">A</span> AutoApply Review</h2>
      <button class="close-btn">✕</button>
    </div>
    <div class="panel-body" style="padding: 20px; overflow-y: auto; height: calc(100% - 150px);">
      <div style="padding: 40px 20px; text-align: center; color: #6B6B6B;">
        Click below to match form fields with your profile details.
      </div>
    </div>
    <div class="panel-footer">
      <button class="fill-btn">✨ Match & Fill</button>
      <div class="no-submit-notice">🔒 Review before submitting — we never auto-submit</div>
    </div>
  `;
  document.body.appendChild(panel);

  const closeBtn = panel.querySelector('.close-btn')!;
  const fillBtn = panel.querySelector('.fill-btn') as HTMLButtonElement;
  const panelBody = panel.querySelector('.panel-body')!;

  // Toggle panel
  fab.addEventListener('click', () => {
    panel.classList.toggle('open');
    if (panel.classList.contains('open') && detector.matches.length === 0) {
      triggerMatchingFlow(panelBody, fillBtn);
    }
  });

  closeBtn.addEventListener('click', () => {
    panel.classList.remove('open');
  });

  // Listen to inputs
  panel.addEventListener('input', (e) => {
    const target = e.target as HTMLInputElement;
    if (target.classList.contains('match-value')) {
      const matchItem = target.closest('.match-item');
      const index = parseInt(matchItem?.getAttribute('data-index') || '-1', 10);
      const match = detector.matches.find((m) => m.fieldIndex === index);
      if (match) {
        match.value = target.value;
      }
    }
  });

  // Fill button handler
  fillBtn.addEventListener('click', async () => {
    if (detector.matches.length === 0) {
      await triggerMatchingFlow(panelBody, fillBtn);
      return;
    }

    fillBtn.disabled = true;
    fillBtn.textContent = '🔄 Auto-filling fields...';

    const filled = detector.fill();
    fillBtn.textContent = `✅ Filled ${filled} fields!`;
    fillBtn.style.background = 'linear-gradient(135deg, #22C55E, #16A34A)';

    setTimeout(() => {
      fillBtn.textContent = '✨ Match & Fill';
      fillBtn.style.background = '';
      fillBtn.disabled = false;
      panel.classList.remove('open');
    }, 2000);
  });
}

async function triggerMatchingFlow(panelBody: Element, fillBtn: HTMLButtonElement) {
  panelBody.innerHTML = `
    <div style="padding: 60px 20px; text-align: center; color: #6B6B6B;">
      <div style="width: 32px; height: 32px; border: 3px solid #1D9E75; border-top-color: transparent; border-radius: 50%; animation: autoapply-spin 0.8s linear infinite; margin: 0 auto 16px auto;"></div>
      Matching fields with your profile...
    </div>
  `;
  fillBtn.disabled = true;

  // Add CSS animation for spin to head of document
  if (!document.getElementById('autoapply-spin-style')) {
    const style = document.createElement('style');
    style.id = 'autoapply-spin-style';
    style.textContent = `@keyframes autoapply-spin { to { transform: rotate(360deg); } }`;
    document.head.appendChild(style);
  }

  const matches = await detector.matchWithProfile();
  fillBtn.disabled = false;

  renderMatches(panelBody, fillBtn);
}

function renderMatches(panelBody: Element, fillBtn: HTMLButtonElement) {
  if (detector.matches.length === 0) {
    panelBody.innerHTML = `
      <div style="padding: 40px 20px; text-align: center; color: #9CA3AF;">
        <span style="font-size: 32px; display: block; margin-bottom: 8px;">🔍</span>
        No matches found.<br/>
        <a href="http://localhost:3000/profile" target="_blank" style="color: #1D9E75; font-weight: 600; text-decoration: underline;">Complete your profile details</a>.
      </div>
    `;
    fillBtn.textContent = '✨ Match & Fill';
    return;
  }

  let bodyHtml = '';
  detector.matches.forEach((match) => {
    const field = detector.fields[match.fieldIndex];
    if (!field) return;

    let confidenceClass = 'low';
    let confidenceLabel = 'Low Match';
    if (match.confidence >= 0.8) {
      confidenceClass = 'high';
      confidenceLabel = 'High Match';
    } else if (match.confidence >= 0.5) {
      confidenceClass = 'medium';
      confidenceLabel = 'Medium Match';
    }

    bodyHtml += `
      <div class="match-item" data-index="${match.fieldIndex}">
        <div class="match-label">${field.label}</div>
        <input type="text" class="match-value" value="${match.value}" />
        <span class="confidence ${confidenceClass}">${confidenceLabel} (${Math.round(match.confidence * 100)}%)</span>
      </div>
    `;
  });

  panelBody.innerHTML = bodyHtml;
  fillBtn.textContent = '✨ Auto-Fill Form';
}

// ---- Content Script Entry Point ----

const detector = new FormDetector();
let hasScanned = false;

/**
 * Auto-scan when page loads (if forms detected).
 */
function autoScan() {
  if (hasScanned) return;

  const forms = document.querySelectorAll('form');
  const inputs = document.querySelectorAll('input, select, textarea');

  // Only scan if there are meaningful form inputs
  if (forms.length > 0 || inputs.length > 3) {
    const fields = detector.scan();
    if (fields.length > 0) {
      hasScanned = true;
      console.log(`[AutoApply] Detected ${fields.length} form fields`);

      // Inject Review Panel & FAB button into page
      injectFABAndPanel();

      // Notify the popup/background about detected fields
      if (typeof chrome !== 'undefined' && chrome.runtime) {
        chrome.runtime.sendMessage({
          type: 'FORM_DETECTED',
          fieldCount: fields.length,
          url: window.location.href,
          title: document.title,
        });
      }
    }
  }
}

// Run scan after page loads
if (document.readyState === 'complete') {
  setTimeout(autoScan, 1000);
} else {
  window.addEventListener('load', () => setTimeout(autoScan, 1000));
}

// Watch for dynamically loaded forms (SPA support)
const observer = new MutationObserver(() => {
  if (!hasScanned) {
    setTimeout(autoScan, 500);
  }
});
observer.observe(document.body, { childList: true, subtree: true });

// ---- Listen for messages from popup/background ----
if (typeof chrome !== 'undefined' && chrome.runtime) {
  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    switch (message.type) {
      case 'SCAN_FORM': {
        hasScanned = false;
        const fields = detector.scan();
        sendResponse({ fields: fields.length, labels: fields.map((f) => f.label) });
        break;
      }

      case 'MATCH_FIELDS': {
        detector.matchWithProfile().then((matches) => {
          sendResponse({ matches, total: detector.fields.length, matched: matches.length });
        });
        return true; // async response
      }

      case 'FILL_FORM': {
        const filled = detector.fill();
        sendResponse({ filled });
        break;
      }

      case 'FILL_SELECTED': {
        const selectedMatches = message.matches as FieldMatch[];
        const filled = detector.fill(selectedMatches);
        sendResponse({ filled });
        break;
      }

      case 'GET_STATUS': {
        sendResponse({
          fieldsDetected: detector.fields.length,
          matchesFound: detector.matches.length,
          hasScanned,
          url: window.location.href,
        });
        break;
      }

      case 'CLEAR_HIGHLIGHTS': {
        detector.clearHighlights();
        sendResponse({ ok: true });
        break;
      }
    }
  });
}
