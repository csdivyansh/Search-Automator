# Random Word Search Automator - Edge Extension

A modern browser extension for Microsoft Edge that automatically searches trending random words and phrases with intelligent delays.

## Features

- 🎨 **Modern Dark UI**: Sleek, professional dark theme interface
- 🔍 **Trending Words**: Searches from a curated list of 70+ trending topics
- ⚙️ **Customizable**: Set the number of searches (1-50)
- 🤖 **Smart Delays**: Random 10-15 second delays between searches to appear natural
- 📊 **Progress Tracking**: Real-time progress bar and search counter
- 📝 **Search Log**: View recent searches with a clean log display
- ⏹️ **Stop Anytime**: Cancel the automation at any time

## Installation

1. Open Microsoft Edge
2. Navigate to `edge://extensions/`
3. Enable "Developer mode" (toggle in the left sidebar)
4. Click "Load unpacked"
5. Select the folder containing this extension
6. The extension will appear in your toolbar

## Usage

1. Click the extension icon in your Edge toolbar
2. Enter the number of searches you want to perform (1-50)
3. Click "Start Searching"
4. Watch as the extension automatically searches random trending topics
5. Click "Stop" at any time to cancel

## Technical Details

- **Manifest Version**: 3 (latest Chrome/Edge standard)
- **Permissions**: tabs, storage
- **Search Engine**: Bing (Microsoft's default)
- **Delay Range**: 10-15 seconds (randomized)
- **Topics**: 70+ trending words and phrases across multiple categories

## Categories Included

- Technology (AI, Blockchain, Cloud Computing)
- Business (Entrepreneurship, Investing, Startup Culture)
- Lifestyle (Wellness, Sustainable Living, Travel)
- Education (Online Learning, Skill Development)
- Entertainment (Gaming, Streaming, Content Creation)
- And many more!

## Files Structure

```
RW Automator/
├── manifest.json       # Extension configuration
├── popup.html          # Extension popup UI
├── popup.css           # Modern dark theme styles
├── popup.js            # Main automation logic
├── background.js       # Background service worker
└── README.md           # This file
```

## Notes

- Searches open in background tabs to avoid disruption
- The extension uses randomized delays to appear more natural
- All searches are logged in the recent searches panel
- Progress is tracked in real-time

## Future Enhancements

- Custom word list import
- Different search engines support
- Configurable delay ranges
- Search history export
- Scheduled automation

## License

Free to use and modify.
