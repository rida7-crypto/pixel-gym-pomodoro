<div align="center">

<!--
Add zen-panda-corner.svg alongside cherry-blossom-banner.svg (repo root or
assets/). The align="right" below floats it into the top-right corner next
to the title, matching the corner-mascot placement style. Swap the src for
the raw.githubusercontent.com URL once pushed if you want it to render
reliably outside the repo page too.
-->
<img src="./zen-panda-corner.svg" width="72" align="right" alt="zen panda corner mascot">

# Pixel Gym Pomodoro

<!--
Add cherry-blossom-banner.svg to the repo root (or an "assets/" folder), then
either keep the relative path below, or swap in the raw.githubusercontent.com
URL once it's pushed — same pattern as the animated banner on your profile
repo (rida7-crypto/rida7-crypto), which loads assets/network.svg the same way.
Using the raw URL instead of a relative path guarantees it renders correctly
everywhere the README is embedded, not just on the repo page itself:
  https://raw.githubusercontent.com/rida7-crypto/pixel-gym-pomodoro/main/cherry-blossom-banner.svg
-->

[![cherry blossom banner](./cherry-blossom-banner.svg)](./cherry-blossom-banner.svg)

### A Kung Fu Panda-themed desktop Pomodoro widget built with Electron

[![Platform](https://img.shields.io/badge/platform-Windows-blue?style=flat-square)](#)
[![Built with Electron](https://img.shields.io/badge/built%20with-Electron-47848F?style=flat-square&logo=electron&logoColor=white)](https://www.electronjs.org/)
[![License: MIT](https://img.shields.io/badge/license-MIT-green?style=flat-square)](LICENSE)
[![Status](https://img.shields.io/badge/status-active-brightgreen?style=flat-square)](#)

Train alongside a pixel-art panda while you focus, and unwind during your breaks — Pixel Gym Pomodoro doesn't sit in a window, it floats on your desktop like a companion, always visible, never in the way.

</div>

---

## Overview

Pixel Gym Pomodoro is a desktop productivity widget that reimagines the classic Pomodoro technique as a pixel-art training dojo. Instead of a plain countdown, you watch your panda companion train hard during work sprints and recover during rest periods, giving every session a bit of visual motivation.

Built entirely with Electron, it runs as a transparent, borderless, always-on-top widget that stays out of your way while keeping your focus sessions on track.

This is what sets it apart from a typical timer app: there is no window chrome, no taskbar-anchored box, nothing pinning it to a fixed spot on your screen. It hovers directly on your desktop above everything else, drag it anywhere, and it stays there through every session, quietly present rather than demanding a dedicated window of its own.

---

## Features

- **A true floating desktop companion** — transparent, borderless, always-on-top, and fully draggable anywhere on screen; it never feels like a normal app window, more like a presence that stays with you through the session
- **Pixel-art training theme** — a custom-drawn interface styled around a dojo/gym aesthetic
- **Dynamic character animations**
  - Work mode: an animated panda actively training
  - Break mode: a resting/recovery animation with a calmer visual tone
  - Home screen: an idle sanctuary scene as the app's landing view
- **State-aware motion** — animations pause and freeze exactly where they left off, and resume smoothly when the timer resumes
- **Audio and visual cues** — built-in chime alerts and on-screen banners signal transitions between work and break, generated natively without external audio files
- **Configurable session lengths** — set custom work and break durations with sensible min/max limits
- **Full timer controls** — start work, start break, pause/resume, and a context-aware reset that restores the current mode's default duration

---

## Tech Stack

| Layer | Technology |
|---|---|
| Application shell | Electron |
| Logic | JavaScript (ES6+) |
| Interface & graphics | HTML, CSS3 animations, pixel-art assets |
| Audio | Web Audio API |
| Packaging | electron-builder / electron-forge |

---

## Project Structure

```
pixel-gym-pomodoro/
├── main.js              Electron main process — window management, IPC
├── index.html            App layout, pixel-art graphics, CSS animations
├── renderer.js            Timer state machine, audio cues, UI logic
├── package.json           Project metadata, scripts, build configuration
├── icon.ico               Application icon
└── .gitignore
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v14 or later
- npm (bundled with Node.js)

### Installation

```bash
git clone https://github.com/rida7-crypto/pixel-gym-pomodoro.git
cd pixel-gym-pomodoro
npm install
```

### Run the app

```bash
npm start
```

### Build a distributable

```bash
npm run make
```

or

```bash
npm run build
```

---

## Usage

1. Launch the app to land on the home screen.
2. Choose **Start Work** to begin a focus session, or **Start Break** to begin a rest session.
3. Optionally enter a custom duration before starting a session.
4. Use **Pause** and **Resume** to control the timer without losing progress.
5. When a session ends, a chime plays and a banner prompts you to move to the next session.
6. Use the home icon at any time to return to the landing screen.

---

## Preview


A full walkthrough of the app — Home Screen, Work Mode, and Rest Mode — is available below.

[![Watch the demo]


https://github.com/user-attachments/assets/ba755933-b872-4896-a995-b6851005093d


The demo covers:
- **Home Screen** — the landing sanctuary view
- **Work Mode** — the panda's active training animation during focus sessions
- **Rest Mode** — the recovery animation during breaks

---

## Roadmap

- [ ] macOS and Linux builds
- [ ] Session history / statistics
- [ ] Custom themes beyond the panda dojo
- [ ] System tray support

---

## License

Distributed under the MIT License. See `LICENSE` for details.

---

## Author

**Rida**
[GitHub](https://github.com/rida7-crypto)

</div>
