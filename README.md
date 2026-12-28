# Bounce Mallow

An endless procedural auto-runner platformer built with HTML5 Canvas and vanilla JavaScript.

## Overview

In Bounce Mallow, you guide an animated marshmallow across an endlessly generated alpine landscape filled with gaps, forged steel spikes, patrolling armored spike bugs, and two tiers of floating one-way rock platforms. Running happens automatically, so timing your jumps—climbing from mossy lower rocks onto higher frost-dusted alpine rocks and saving collectible Chocolate Bars for mid-air double jumps—is everything as the pace accelerates with distance.

The game renders on a full-viewport, HiDPI-aware HTML5 Canvas using the 31 color palette that adapts smoothly to desktop, mobile portrait, and mobile landscape screens. All sound effects are synthesized locally with the Web Audio API (no external audio files or runtime dependencies), and personal best distances persist in your browser's `localStorage`.

### Key Features

- **Procedural chunk generation**: Safe opening terrain followed by dynamically generated gaps, spikes, patrolling spike bugs (kept clear of gap takeoff and landing zones), and jump-reachable two-tier floating rock platforms (mossy Tier 1 rocks and frost-dusted Tier 2 alpine rocks with occasional 2-platform high chains).
- **Dynamic vertical camera**: Stays anchored at ground level during normal play and smoothly pans upward with alpine backdrop parallax when climbing or jumping from the upper rock layer.
- **Scaling challenge**: Base run speed ramps from 260 to 420 px/s with distance, accompanied by wider gaps and tougher hazard patterns.
- **Speed powerups**: Non-stackable 6-second **Espresso Cup** (`2×` speed) and **Chamomile Flower** (`0.5×` speed) pickups with dedicated animations and audio cues.
- **Chocolate Bar double jump**: Collectible **Chocolate Bars** spawn on platforms and safe ground spans. Store up to **3** bars in the HUD at once (independent of active speed powerups) and press jump again while airborne to spend 1 bar for a mid-air double jump with custom air-bounce visuals.
- **Responsive controls & physics**: Fixed sub-stepped collision detection (including bug patrol movement), coyote time, jump buffering, and automatic pause when switching browser tabs.
- **Self-contained Web Audio SFX**: Synthesized marshmallow jump (pitch-shifted by active powerup), surface-aware turf/rock landings, countdown ticks and go fanfare, powerup pickup and wear-off cues, Chocolate Bar pickup and double-jump chimes, pause/resume/quit chimes, 100 m milestone bells, cause-specific death sounds, and a new-best fanfare, with a persisted mute toggle.
- **Zero external dependencies**: Pure HTML5, CSS, and vanilla JavaScript with an inline SVG favicon.

## File Structure

```text
bounce-mallow/
├── index.html   # Full-viewport HTML5 shell, inline SVG favicon, and styles
├── game.js      # Procedural world generator, physics, rendering, input, and Web Audio SFX
├── .gitignore   # Git ignore rules for local tooling and test artifacts
└── README.md    # Project documentation
```

## How to Play

1. Open `index.html` in any modern web browser (or serve the directory locally via HTTP).
2. Press **Enter**, **Space**, or **tap / click** on the title screen to begin the 3-2-1 countdown.
3. Jump over gaps, forged steel spikes, and patrolling armored spike bugs, hop onto mossy floating rock platforms, and climb onto higher frost-dusted alpine rock platforms when they appear for a safe, rewarding high route.
4. Collect rare **Espresso Cups** for a temporary speed boost, **Chamomile Flowers** to briefly slow down the run, and **Chocolate Bars** (store up to 3)—press jump again while mid-air to spend 1 Chocolate Bar for a double jump.
5. Travel as far as possible to set a new personal best (saved locally in meters).
6. Pause at any time with **Esc** or the top-right pause button to resume or quit back to the title screen, and toggle audio with **M** or the mute button.

### Controls

| Action | Keyboard | Mouse / Touch |
| --- | --- | --- |
| Start / Jump / Double Jump (mid-air with Chocolate) / Play again | `Enter` or `Space` | Tap / Click |
| Pause / Resume | `Esc` (`Enter` also resumes when paused) | Top-right Pause / `RESUME` button |
| Quit to title (when paused) | `Q` | `QUIT` button |
| Mute / Unmute SFX | `M` | Top-right Mute button |

## Color Palette

This game strictly uses the **31** palette (31 colors) from [Lospec](https://lospec.com/palette-list/31):

`#636663`, `#87857c`, `#bcad9f`, `#f2b888`, `#eb9661`, `#b55945`, `#734c44`, `#3d3333`, `#593e47`, `#7a5859`, `#a57855`, `#de9f47`, `#fdd179`, `#fee1b8`, `#d4c692`, `#a6b04f`, `#819447`, `#44702d`, `#2f4d2f`, `#546756`, `#89a477`, `#a4c5af`, `#cae6d9`, `#f1f6f0`, `#d5d6db`, `#bbc3d0`, `#96a9c1`, `#6c81a1`, `#405273`, `#303843`, `#14233a`
