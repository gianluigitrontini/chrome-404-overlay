# Chrome 404 Overlay Extension

A Chrome extension that displays a custom 404-style overlay when your mouse leaves the browser window. Features include toggle controls and advanced site filtering with inclusion/exclusion lists.

## Features

### 🦖 Custom 404 Overlay
- Shows a Chrome-style "This site can't be reached" error page
- Triggers when mouse leaves the browser window
- Hides when mouse re-enters
- Clean, modern design matching Chrome's aesthetic

### 🔄 Toggle Control
- Enable/disable the overlay with a single click
- Status badge shows ON/OFF state
- Settings persist across browser sessions
- Context menu integration

### 🎯 Site Filtering (v1.2.0)

#### **Inclusion List**
- Specify sites where the overlay should ONLY appear
- When the inclusion list has entries, the overlay will **only** show on those sites
- Leave empty to allow overlay on all sites (default behavior)
- Example: Add `github.com` to only show overlay on GitHub

#### **Exclusion List**
- Specify sites where the overlay should NEVER appear
- Works when inclusion list is empty
- Useful for blocking overlay on specific sites you use frequently
- Example: Add `google.com` to prevent overlay on Google

#### **Priority Logic**
1. **Inclusion list takes priority**: If you have sites in the inclusion list, ONLY those sites will show the overlay
2. **Exclusion list is secondary**: If inclusion list is empty, all sites show overlay EXCEPT those in the exclusion list
3. **Default behavior**: If both lists are empty, overlay is active on all websites

## Installation

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked"
5. Select the extension directory

## Usage

### Basic Toggle
1. Click the extension icon in your toolbar
2. Use the toggle switch to enable/disable the overlay
3. The badge will show "ON" or "OFF"

### Managing Site Lists

#### Adding Sites
1. Click the extension icon
2. Switch between "Inclusion List" and "Exclusion List" tabs
3. Enter a domain (e.g., `example.com`)
4. Click "Add" or press Enter
5. Use the "+ Add" button next to "Current:" to quickly add the current site

#### Removing Sites
1. Find the site in the list
2. Click the "Remove" button next to it

#### Domain Format
- Enter just the domain: `example.com`
- No need for `http://` or `https://`
- `www.` is automatically stripped
- Subdomains are matched (e.g., `github.com` matches `gist.github.com`)

## Examples

### Example 1: Only Show on Work Sites
**Inclusion List:**
- `company.com`
- `jira.company.com`
- `confluence.company.com`

**Result:** Overlay only appears on your company's websites

### Example 2: Block on Social Media
**Inclusion List:** (empty)

**Exclusion List:**
- `facebook.com`
- `twitter.com`
- `instagram.com`

**Result:** Overlay appears on all sites except social media

### Example 3: Default Behavior
**Inclusion List:** (empty)

**Exclusion List:** (empty)

**Result:** Overlay appears on all websites

## Files

- `manifest.json` - Extension configuration
- `content.js` - Content script that creates and manages the overlay
- `background.js` - Background service worker for context menu
- `hello.html` - Popup interface
- `popup.js` - Popup logic and list management

## Permissions

- `storage` - Save user preferences and lists
- `tabs` - Access current tab information
- `activeTab` - Get current site domain
- `contextMenus` - Add right-click menu option
- `scripting` - Inject content script
- `<all_urls>` - Run on all websites

## Version History

### v1.2.0 (Current)
- ✨ Added inclusion list functionality
- ✨ Added exclusion list functionality
- ✨ Added current site quick-add button
- ✨ Added tabbed interface for list management
- 🎨 Expanded popup width for better UX
- 🐛 Fixed background.js logic errors

### v1.1.0
- ✨ Added toggle functionality
- ✨ Added popup interface
- ✨ Added status badge
- 🎨 Modern gradient design with animations

### v1.0.0
- 🎉 Initial release
- Basic 404 overlay on mouse leave

## Technical Details

### How It Works

1. **Content Script Injection**: `content.js` is injected into all pages via `manifest.json`
2. **Overlay Creation**: Creates a full-screen overlay div with 404 error styling
3. **Event Listeners**: Monitors `mouseleave` and `mouseenter` events
4. **Site Checking**: Before showing overlay, checks if current domain matches inclusion/exclusion rules
5. **Storage Sync**: All settings and lists are saved to Chrome's sync storage
6. **Message Passing**: Popup communicates with content scripts via Chrome messaging API

### Domain Matching

The extension uses substring matching for domains:
```javascript
currentDomain.includes(domain)
```

This means:
- `github.com` matches `github.com`, `gist.github.com`, `api.github.com`
- `example.com` matches `example.com`, `www.example.com`, `sub.example.com`

## Troubleshooting

**Overlay not showing:**
- Check that the extension is enabled (badge shows "ON")
- Verify the current site isn't in your exclusion list
- If using inclusion list, verify the current site is in it

**Lists not saving:**
- Make sure you clicked "Add" after typing the domain
- Check Chrome's sync is enabled in settings

**Current site not detected:**
- Some Chrome internal pages (chrome://) cannot be accessed
- Extension pages won't show current site

## License

MIT License - Feel free to modify and distribute

## Contributing

Contributions are welcome! Feel free to submit issues or pull requests.
