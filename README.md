<div align="center">

# 🛑 Instagram No Autoplay

**Scroll in peace. Videos stay paused until *you* press play.**

A tiny, zero-dependency Chrome extension that stops Instagram from autoplaying videos as you scroll your feed.

[![Manifest V3](https://img.shields.io/badge/Manifest-V3-EA4335?style=for-the-badge&logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/develop/migrate)
[![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](content.js)
[![No Dependencies](https://img.shields.io/badge/Dependencies-0-2ea44f?style=for-the-badge&logo=npm&logoColor=white)](#)
[![Size](https://img.shields.io/badge/Size-2%20KB%20of%20JS-6e40c9?style=for-the-badge)](#)

</div>

---

## 😩 The Problem

You open Instagram to check on your friends. You scroll one inch. Suddenly:

- 🔊 Three videos are screaming at you at once
- 🔋 Your battery is melting
- 📱 Your mobile data is disappearing
- 🤯 You lost the video you actually wanted to watch

## ✨ The Fix

**Instagram No Autoplay** intercepts the browser's video playback under the hood and silently hits the brakes on any video you didn't ask for. No feed changes, no layout hacks, no bloat.

| | Without this extension | With this extension |
|---|---|---|
| Scroll past a video | 🔥 Plays automatically | 🧊 Stays paused |
| Click the play button | ▶️ Plays | ▶️ Plays |
| Press `Space` / `K` / `Enter` | ▶️ Plays | ▶️ Plays |
| Data & battery | Drain while browsing | Saved |

---

## 🎬 Demo

> Scroll all you want — every video waits for your click. Press play, tap the video, or hit `Space` / `K` / `Enter` and it plays exactly like normal.

---

## 🚀 Installation

Since this is a local, zero-build extension, installing it takes about 30 seconds:

1. **Clone the repository**
   ```bash
   git clone https://github.com/<your-username>/ig-no-autoplay-chrome-extension.git
   ```
2. Open Chrome and go to `chrome://extensions`
3. Toggle **Developer mode** on (top-right corner)
4. Click **Load unpacked**
5. Select the cloned project folder
6. Open [instagram.com](https://www.instagram.com) and scroll away 🎉

> 💡 Works in any Chromium-based browser (Chrome, Edge, Brave, Arc, Opera).

---

## ⚙️ How It Works

Instagram doesn't ask permission before calling `video.play()` on videos that scroll into view. This extension runs in the page's **MAIN world** at `document_start` — before Instagram's own scripts — and lays down three layers of defense:

```text
┌────────────────────────────────────────────────────────────┐
│  1. 🎯 Intent tracking                                     │
│     Real pointerdown / Space / K / Enter events open a     │
│     600ms window where playback is allowed.                │
├────────────────────────────────────────────────────────────┤
│  2. 🚧 .play() interceptor                                 │
│     HTMLMediaElement.prototype.play is wrapped. Calls      │
│     without recent user intent are paused and ignored.    │
├────────────────────────────────────────────────────────────┤
│  3. 👀 Autoplay attribute + MutationObserver               │
│     Video elements injected with `autoplay` have the       │
│     attribute stripped and are paused immediately.         │
└────────────────────────────────────────────────────────────┘
```

Once a video has been legitimately started by you, it's remembered in a `WeakSet` so it keeps behaving normally (e.g., a video you already clicked plays through its whole feed session).

### Why 600ms?

That window covers the few frames between your tap/click and Instagram's handler calling `.play()`, while still being short enough that a scroll moments later won't accidentally count as intent.

---

## 📂 Project Structure

```text
ig-no-autoplay-chrome-extension/
├── manifest.json   # Extension config (Manifest V3, MAIN world, document_start)
└── content.js      # All the autoplay-blocking logic (~70 lines)
```

That's it. No bundler, no framework, no `node_modules`.

---

## 🧠 Details & Edge Cases

- **Trusted events only** — synthetic `dispatchEvent` calls from page scripts can't spoof a user gesture.
- **Keyboard-friendly** — `Space`, `K`, and `Enter` are treated as play intent, matching Instagram's own shortcuts.
- **Already-playing videos** — if a video somehow starts without `.play()` (e.g. the `autoplay` attribute), a capture-phase `play` listener pauses it immediately.
- **Lightweight observers** — a single `MutationObserver` only inspects newly added nodes for `<video>` tags.

---

## 🛠 Customization

Want a different gesture window? Edit the threshold in `content.js`:

```js
const isRecentGesture = Date.now() - lastUserGesture < 600; // ← change 600 (ms)
```

---

## 🤝 Contributing

Issues and pull requests are welcome! If Instagram changes how it plays videos and something slips through, open an issue with the steps to reproduce.

---

<div align="center">

**Made for a calmer, quieter, less battery-hungry feed.** 🧘

</div>
