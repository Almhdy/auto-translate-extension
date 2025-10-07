# Auto Translate & Fill Chrome Extension

A Chrome extension that automatically translates and fills form fields using custom CSS selectors. This extension helps streamline the process of filling out forms in different languages by automatically translating text between your chosen languages.

## Features

- Automatic translation of form fields from source to target language
- Multiple field configuration support with custom CSS selectors
- Advanced settings for fine-tuning translation behavior:
  - Configurable delay between translations
  - Option to skip already filled fields
  - Space trimming control
- Beautiful gradient UI with intuitive controls
- Save and load your translation configurations
- Works on any website with proper permissions

## Installation

1. Download or clone this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right corner
4. Click "Load unpacked" and select the extension directory

## Usage

1. Click on the extension icon in your Chrome toolbar
2. Configure your translation settings:
   - Set source and target languages
   - Add field configurations with custom CSS selectors
   - Adjust advanced settings (optional)
3. Navigate to the form you want to fill
4. Click "Translate" to start the automatic translation process
5. Your configurations are automatically saved for future use

## Permissions

This extension requires the following permissions:

- `activeTab`: To interact with the current webpage
- `storage`: To save your settings
- `scripting`: To inject scripts for form filling functionality

## Technical Details

- Built with Manifest V3 for modern Chrome extension compatibility
- Uses Chrome Extension APIs for:
  - Storage sync for saving configurations
  - Active tab manipulation
  - Content script injection
- Features a responsive, modern UI with gradient design
- Implements configurable delays to prevent rate limiting
- Supports multiple field configurations for complex forms

## Files

- `manifest.json`: Extension configuration
- `popup.html`: User interface
- `popup.js`: Popup functionality
- `background.js`: Background scripts
- `icon16.png`: Extension icon

## Contributing

Feel free to submit issues and pull requests to help improve this extension.

## License

This project is licensed under the MIT License - see the LICENSE file for details.
