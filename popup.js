// ============================================
// FILE: popup.js (COMPLETE MULTI-FIELD VERSION)
// ============================================

let fieldConfigs = [];

// Load saved settings when popup opens
document.addEventListener('DOMContentLoaded', () => {
  loadSettings();

  // Event listeners
  document.getElementById('translateBtn').addEventListener('click', startTranslation);
  document.getElementById('saveBtn').addEventListener('click', saveSettings);
  document.getElementById('advancedToggle').addEventListener('click', toggleAdvanced);
  document.getElementById('addFieldBtn').addEventListener('click', addFieldConfig);
});

// Load settings from Chrome storage
function loadSettings() {
  chrome.storage.sync.get({
    sourceLang: 'en',
    targetLang: 'ar',
    delay: 300,
    skipFilled: true,
    trimSpaces: true,
    fieldConfigs: [
      {
        id: 1,
        name: 'Default Config',
        sourceSelector: 'input[disabled].form-control',
        targetSelector: 'textarea[name^="values"]',
        rowSelector: '.row.mb-2'
      }
    ]
  }, (settings) => {
    document.getElementById('sourceLang').value = settings.sourceLang;
    document.getElementById('targetLang').value = settings.targetLang;
    document.getElementById('delay').value = settings.delay;
    document.getElementById('skipFilled').checked = settings.skipFilled;
    document.getElementById('trimSpaces').checked = settings.trimSpaces;

    fieldConfigs = settings.fieldConfigs;
    renderFieldConfigs();
  });
}

// Render field configurations in the UI
function renderFieldConfigs() {
  const container = document.getElementById('fieldConfigsContainer');
  container.innerHTML = '';

  fieldConfigs.forEach((config, index) => {
    const configDiv = document.createElement('div');
    configDiv.className = 'field-config';

    // Create elements programmatically to avoid inline event handlers
    const configHeader = document.createElement('div');
    configHeader.className = 'config-header';

    const configNameInput = document.createElement('input');
    configNameInput.type = 'text';
    configNameInput.className = 'config-name';
    configNameInput.value = config.name;
    configNameInput.placeholder = 'Config Name';
    configNameInput.addEventListener('change', (e) => {
      fieldConfigs[index].name = e.target.value;
    });

    const configActions = document.createElement('div');
    configActions.className = 'config-actions';

    // Toggle button
    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'btn-icon';
    toggleBtn.title = 'Toggle';
    toggleBtn.innerHTML = '<span id="toggle-icon-' + index + '">▶</span>';
    toggleBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const body = document.getElementById('config-body-' + index);
      const icon = document.getElementById('toggle-icon-' + index);
      if (body.style.display === 'none') {
        body.style.display = 'block';
        icon.textContent = '▼';
      } else {
        body.style.display = 'none';
        icon.textContent = '▶';
      }
    });

    // Delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn-icon delete-btn';
    deleteBtn.title = 'Delete';
    deleteBtn.textContent = '✕';
    deleteBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (fieldConfigs.length === 1) {
        showStatus('⚠️ You must keep at least one configuration', 'error');
        return;
      }
      if (confirm('Delete this configuration?')) {
        fieldConfigs.splice(index, 1);
        renderFieldConfigs();
      }
    });

    configActions.appendChild(toggleBtn);
    configActions.appendChild(deleteBtn);
    configHeader.appendChild(configNameInput);
    configHeader.appendChild(configActions);

    // Config body (collapsed by default for new configs)
    const configBody = document.createElement('div');
    configBody.className = 'config-body';
    configBody.id = 'config-body-' + index;
    configBody.style.display = 'none'; // Collapsed by default

    // Source selector
    const sourceGroup = document.createElement('div');
    sourceGroup.className = 'input-group';
    sourceGroup.innerHTML = `
            <label>Source Selector (read from):</label>
            <textarea class="form-control-sm" placeholder="input[disabled]">${config.sourceSelector}</textarea>
            <div class="help-text">CSS selector for elements containing text to translate</div>
        `;
    sourceGroup.querySelector('textarea').addEventListener('change', (e) => {
      fieldConfigs[index].sourceSelector = e.target.value;
    });

    // Target selector
    const targetGroup = document.createElement('div');
    targetGroup.className = 'input-group';
    targetGroup.innerHTML = `
            <label>Target Selector (write to):</label>
            <textarea class="form-control-sm" placeholder="textarea">${config.targetSelector}</textarea>
            <div class="help-text">CSS selector for fields to fill with translations</div>
        `;
    targetGroup.querySelector('textarea').addEventListener('change', (e) => {
      fieldConfigs[index].targetSelector = e.target.value;
    });

    // Row selector
    const rowGroup = document.createElement('div');
    rowGroup.className = 'input-group';
    rowGroup.innerHTML = `
            <label>Row Container (optional):</label>
            <input type="text" class="form-control-sm" value="${config.rowSelector || ''}" placeholder=".row">
            <div class="help-text">Parent element containing both source and target</div>
        `;
    rowGroup.querySelector('input').addEventListener('change', (e) => {
      fieldConfigs[index].rowSelector = e.target.value;
    });

    configBody.appendChild(sourceGroup);
    configBody.appendChild(targetGroup);
    configBody.appendChild(rowGroup);

    configDiv.appendChild(configHeader);
    configDiv.appendChild(configBody);
    container.appendChild(configDiv);
  });
}

// Add new field configuration
function addFieldConfig() {
  const newConfig = {
    id: Date.now(),
    name: `Config ${fieldConfigs.length + 1}`,
    sourceSelector: '',
    targetSelector: '',
    rowSelector: ''
  };
  fieldConfigs.push(newConfig);
  renderFieldConfigs();
}

// Save settings to Chrome storage
function saveSettings() {
  const settings = {
    sourceLang: document.getElementById('sourceLang').value,
    targetLang: document.getElementById('targetLang').value,
    delay: parseInt(document.getElementById('delay').value),
    skipFilled: document.getElementById('skipFilled').checked,
    trimSpaces: document.getElementById('trimSpaces').checked,
    fieldConfigs: fieldConfigs
  };

  chrome.storage.sync.set(settings, () => {
    showStatus('✅ Settings saved successfully!', 'success');
  });
}

// Toggle advanced settings
function toggleAdvanced() {
  const section = document.getElementById('advancedSection');
  section.classList.toggle('active');
}

// Start translation process
async function startTranslation() {
  const btn = document.getElementById('translateBtn');
  btn.disabled = true;
  btn.textContent = '⏳ Translating...';

  try {
    // Get current settings
    const settings = {
      sourceLang: document.getElementById('sourceLang').value,
      targetLang: document.getElementById('targetLang').value,
      delay: parseInt(document.getElementById('delay').value),
      skipFilled: document.getElementById('skipFilled').checked,
      trimSpaces: document.getElementById('trimSpaces').checked,
      fieldConfigs: fieldConfigs
    };

    // Validate configurations
    const validConfigs = settings.fieldConfigs.filter(c => c.sourceSelector && c.targetSelector);
    if (validConfigs.length === 0) {
      showStatus('⚠️ Please configure at least one valid field pair', 'error');
      btn.disabled = false;
      btn.textContent = '🌐 Translate Page';
      return;
    }

    // Get active tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    // Execute translation script
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: translatePage,
      args: [settings]
    });

    showStatus('🎉 Translation completed!', 'success');
  } catch (error) {
    showStatus('❌ Error: ' + error.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = '🌐 Translate Page';
  }
}

// Show status message
function showStatus(message, type) {
  const status = document.getElementById('status');
  status.textContent = message;
  status.className = 'status ' + type;
  status.style.display = 'block';

  setTimeout(() => {
    status.style.display = 'none';
  }, 3000);
}

// This function will be injected into the page
async function translatePage(settings) {
  // Translation function
  async function translateText(text, sourceLang, targetLang) {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;

    try {
      const response = await fetch(url);
      const data = await response.json();
      return data[0][0][0];
    } catch (error) {
      console.error('Translation error:', error);
      return text;
    }
  }

  // Delay function
  function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Show overlay with progress
  const overlay = document.createElement('div');
  overlay.id = 'translation-overlay';
  overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 999999;
        font-family: Arial, sans-serif;
    `;

  const statusBox = document.createElement('div');
  statusBox.style.cssText = `
        background: white;
        padding: 30px 40px;
        border-radius: 12px;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
        text-align: center;
        min-width: 300px;
    `;

  const statusText = document.createElement('div');
  statusText.style.cssText = `
        font-size: 18px;
        color: #333;
        margin-bottom: 15px;
    `;
  statusText.innerHTML = '🔄 Translating...';

  const progressText = document.createElement('div');
  progressText.style.cssText = `
        font-size: 24px;
        font-weight: bold;
        color: #667eea;
    `;
  progressText.textContent = '0 / 0';

  const configText = document.createElement('div');
  configText.style.cssText = `
        font-size: 12px;
        color: #999;
        margin-top: 10px;
    `;

  statusBox.appendChild(statusText);
  statusBox.appendChild(progressText);
  statusBox.appendChild(configText);
  overlay.appendChild(statusBox);
  document.body.appendChild(overlay);

  try {
    let totalTranslated = 0;

    // Process each field configuration
    for (let configIndex = 0; configIndex < settings.fieldConfigs.length; configIndex++) {
      const config = settings.fieldConfigs[configIndex];

      if (!config.sourceSelector || !config.targetSelector) {
        continue;
      }

      configText.textContent = `Processing: ${config.name}`;
      let translatedCount = 0;
      let totalCount = 0;

      // Find elements based on settings
      if (config.rowSelector) {
        // Use row-based approach
        const rows = document.querySelectorAll(config.rowSelector);
        totalCount = rows.length;

        for (const row of rows) {
          const sourceElement = row.querySelector(config.sourceSelector);
          const targetElement = row.querySelector(config.targetSelector);

          if (sourceElement && targetElement) {
            const sourceText = sourceElement.value || sourceElement.textContent || '';
            const trimmedText = settings.trimSpaces ? sourceText.trim() : sourceText;

            if (trimmedText && (!settings.skipFilled || !targetElement.value)) {
              const translated = await translateText(
                trimmedText,
                settings.sourceLang,
                settings.targetLang
              );

              targetElement.value = translated;
              targetElement.dispatchEvent(new Event('input', { bubbles: true }));
              targetElement.dispatchEvent(new Event('change', { bubbles: true }));

              translatedCount++;
              totalTranslated++;
              progressText.textContent = `${totalTranslated} total (${translatedCount}/${totalCount})`;

              await delay(settings.delay);
            }
          }
        }
      } else {
        // Direct selector approach
        const sourceElements = document.querySelectorAll(config.sourceSelector);
        const targetElements = document.querySelectorAll(config.targetSelector);
        totalCount = Math.min(sourceElements.length, targetElements.length);

        for (let i = 0; i < totalCount; i++) {
          const sourceText = sourceElements[i].value || sourceElements[i].textContent || '';
          const trimmedText = settings.trimSpaces ? sourceText.trim() : sourceText;

          if (trimmedText && (!settings.skipFilled || !targetElements[i].value)) {
            const translated = await translateText(
              trimmedText,
              settings.sourceLang,
              settings.targetLang
            );

            targetElements[i].value = translated;
            targetElements[i].dispatchEvent(new Event('input', { bubbles: true }));
            targetElements[i].dispatchEvent(new Event('change', { bubbles: true }));

            translatedCount++;
            totalTranslated++;
            progressText.textContent = `${totalTranslated} total (${translatedCount}/${totalCount})`;

            await delay(settings.delay);
          }
        }
      }
    }

    // Success message
    statusText.innerHTML = '✅ Translation Complete!';
    statusText.style.color = '#4CAF50';
    progressText.textContent = `${totalTranslated} fields translated`;
    configText.textContent = 'All configurations processed';

  } catch (error) {
    statusText.innerHTML = '❌ Error: ' + error.message;
    statusText.style.color = '#f44336';
  }

  // Remove overlay after 2 seconds
  setTimeout(() => {
    overlay.remove();
  }, 2000);
}