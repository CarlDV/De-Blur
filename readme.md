# De-Blur Chrome Extension

De-Blur is a lightweight Chrome extension initially designed to remove all `backdrop-filter` (blur) effects globally. It has since evolved to include a powerful **Performance Mode** specifically built to make browsing smooth on low-end hardware (e.g., older iGPUs on Linux).

## Features

- **No Blur Mode**: Instantly removes all `backdrop-filter` and `-webkit-backdrop-filter` CSS properties across the light DOM and all shadow DOMs. 
- **Performance Mode**: Strips heavy rendering elements to save CPU/GPU cycles:
  - Disables CSS transitions, keyframe animations, text-shadows, and box-shadows.
  - **YouTube Optimization**: 
    - Forces H.264 video codec decoding (often hardware accelerated on older iGPUs, whereas VP9/AV1 are not).
    - Caps video playback resolution to 720p maximum to prevent software-decoding slowdowns.
    - Completely disables YouTube's heavy "Ambient Mode" background glow and cinematic effects.

## Installation (GitHub / Local)

This extension is not published to the Chrome Web Store. To install it locally:

1. Clone or download this repository to your local machine.
2. Open Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** in the top right corner.
4. Click **Load unpacked** in the top left corner.
5. Select the `chromeextensions` folder containing this project.

## Usage

Click the extension icon in your toolbar to open the dashboard. You can independently toggle:
- **De-Blur** (disables backdrop blurs)
- **Performance Mode** (disables animations, shadows, and applies YouTube optimizations)

Changes take effect immediately on new pages, and may require a quick refresh for currently open tabs.

## Privacy

De-Blur operates entirely locally. It does not collect, store, or transmit any user data or browsing history.
