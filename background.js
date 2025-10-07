// ============================================
// FILE: background.js
// ============================================

// Listen for extension installation
chrome.runtime.onInstalled.addListener(() => {
  console.log('Auto Translate Extension installed successfully!');

  // Set default settings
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
    chrome.storage.sync.set(settings);
  });
});