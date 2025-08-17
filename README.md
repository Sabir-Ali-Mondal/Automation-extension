# JSON Automation Runner Chrome Extension

A Chrome Extension that executes automation steps defined in JSON format with visual cursor feedback. Perfect for testing, demonstrations, or automated interactions with web pages.

## Features

- **Visual Cursor Feedback**: See exactly where the automation is clicking, swiping, and typing with a red circular cursor overlay
- **Three Action Types**:
  - `tap`: Simulates mouse clicks at specific coordinates
  - `swipe`: Simulates drag operations with smooth cursor animation
  - `type`: Inserts text into active input fields
- **Configurable Delays**: Add delays between steps for realistic timing
- **JSON-Based Configuration**: Easy to modify and share automation sequences
- **Modern UI**: Clean, responsive popup interface with validation and error handling

## Installation

### Method 1: Load Unpacked Extension (Recommended for Development)

1. Download or clone this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right corner
4. Click "Load unpacked" and select the extension folder
5. The extension icon should appear in your Chrome toolbar

### Method 2: Install from Chrome Web Store

*Coming soon...*

## Usage

### Basic Steps

1. Click the extension icon in your Chrome toolbar
2. Paste your JSON automation steps into the text area
3. Click "Run Automation" to start execution
4. Watch the red cursor overlay move around the page as it executes your steps

### JSON Format

```json
{
  "steps": [
    { "action": "swipe", "startX": 360, "startY": 1520, "endX": 360, "endY": 760, "delay": 4000 },
    { "action": "tap", "x": 360, "y": 1480, "delay": 4000 },
    { "action": "type", "text": "OpenAI", "delay": 5000 }
  ]
}
```

### Action Types

#### Tap Action
```json
{ "action": "tap", "x": 360, "y": 1480, "delay": 4000 }
```
- `x`, `y`: Screen coordinates for the tap location
- `delay`: Optional delay in milliseconds after the tap

#### Swipe Action
```json
{ "action": "swipe", "startX": 360, "startY": 1520, "endX": 360, "endY": 760, "delay": 4000 }
```
- `startX`, `startY`: Starting coordinates for the swipe
- `endX`, `endY`: Ending coordinates for the swipe
- `delay`: Optional delay in milliseconds after the swipe

#### Type Action
```json
{ "action": "type", "text": "OpenAI", "delay": 5000 }
```
- `text`: The text to type into the active input field
- `delay`: Optional delay in milliseconds after typing

### Keyboard Shortcuts

- **Ctrl+Enter**: Run automation
- **Ctrl+Shift+C**: Clear the JSON input

## File Structure

```
├── manifest.json          # Extension manifest
├── background.js          # Service worker (background script)
├── content.js            # Content script for page interaction
├── content.css           # Styles for cursor overlay
├── popup.html            # Extension popup interface
├── popup.js              # Popup functionality
└── README.md             # This file
```

## How It Works

1. **Popup Interface**: The user pastes JSON steps and clicks "Run"
2. **Background Script**: Receives the request and injects the execution function
3. **Content Script**: Runs in the active tab and executes the automation steps
4. **Visual Feedback**: A red circular cursor shows exactly where actions are happening
5. **Event Simulation**: Uses native DOM events to simulate real user interactions

## Technical Details

- **Manifest V3**: Uses the latest Chrome extension manifest format
- **Service Worker**: Background script runs as a service worker
- **Content Script Injection**: Safely injects automation code into web pages
- **Event Dispatching**: Simulates realistic mouse and keyboard events
- **Coordinate System**: Uses screen coordinates for precise positioning

## Browser Compatibility

- Chrome 88+ (Manifest V3 support)
- Edge 88+ (Chromium-based)
- Other Chromium-based browsers

## Troubleshooting

### Common Issues

1. **Extension not working**: Make sure you're on a supported website (not chrome:// URLs)
2. **Coordinates seem off**: The extension uses screen coordinates, not page coordinates
3. **Actions not executing**: Check the browser console for error messages
4. **Permission denied**: Ensure the extension has permission to access the current tab

### Debug Mode

Open the browser console (F12) to see detailed logging of automation steps and any errors.

## Development

### Building from Source

1. Clone the repository
2. Make your changes
3. Load the extension in Chrome using "Load unpacked"
4. Test your changes

### Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is open source and available under the MIT License.

## Support

If you encounter any issues or have questions:

1. Check the troubleshooting section above
2. Look for similar issues in the GitHub repository
3. Create a new issue with detailed information about your problem

## Changelog

### Version 1.0.0
- Initial release
- Support for tap, swipe, and type actions
- Visual cursor feedback
- JSON-based configuration
- Modern popup interface
