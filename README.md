# Final Life Spoiler Blocker

A tiny Chrome extension that hides video lengths on YouTube for **Final Life** episodes, so you can't guess when someone's about to die from how much of the video is left.

## What it hides (only on videos with "Final Life" in the title)

- The duration badge on thumbnails (home, search, subscriptions, sidebar, playlists)
- The red "watched" progress bar on thumbnails
- The time and progress bar on hover previews
- The time display (both elapsed and remaining) and the progress bar in the video player

Every other video works normally.

## Install

1. Download and unzip this folder.
2. Go to `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and select the unzipped folder.

Also works in Edge, Brave, and other Chromium browsers.

## Notes

- With the progress bar hidden you can't click to seek. Use the arrow keys (±5s) or `J`/`L` (±10s).
- Want it for a different series? Edit the `LIFE_RE` line at the top of `content.js`, e.g. `/\b(final|secret)\s*life\b/i`.
- Doesn't hide timestamps in descriptions, comments, or chapter lists.
- YouTube changes its layout often, so a badge might slip through after an update.

No data is collected; the extension has no permissions beyond running on youtube.com.
