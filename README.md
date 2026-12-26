# JARVIS React — Unified command wheel

A three-theme personal dashboard built with React, Vite, Three.js and bundled Font Awesome icons.

## Run locally

Requires Node.js 18+ (Node 22 recommended).

```sh
npm install
npm run dev
```

For production: `npm run build`, then `npm run preview`.

## Navigation

All three themes share the same expandable circular launcher, with the original Superior Iron Man inspired faceted 3D holographic globe at its center. The globe uses Three.js perspective, orbital rings, a raised octagonal projector and a glowing core, recolored to match the selected theme.

- Daily, Develop and Social open their respective shortcuts on the wheel.
- Click the central globe in the category view, or the All filter, to view all 17 shortcuts together on two orbital rings; there is no pagination.
- Click the central globe in an expanded view to return to the categories. Search and category filters remain available.
- The dense 17-application view can scroll horizontally on narrow phones. The category and filtered views adapt to the available width.
- If WebGL is unavailable, a CSS globe fallback preserves the navigation.

## Themes and transitions

- Iron Man: crimson and gold, warm metallic background, top-to-bottom nanotech reveal.
- Doctor Doom: emerald and black, arcane stone and sigil background, expanding green portal.
- Superior Iron Man: silver and blue, circuit-board background, left-to-right laser reveal.

Theme switching uses the same full-viewport opaque mask, committing the destination theme before revealing it progressively. Reduced-motion preferences skip the cinematic effects and continuous globe animation. Click the hero centerpiece to cycle themes.

The six character images, theme color palettes, links, search, voice search, notes and tasks remain included. Preferences, notes and tasks are stored in localStorage per origin. Google Fonts remains external, Font Awesome is bundled.

## Main sources

- `src/App.jsx`: dashboard, settings, theme switching, notes and tasks
- `src/components/Launchpad.jsx`: shared command wheel
- `src/components/HolographicGlobe.jsx`: Three.js central globe
- `src/components/WheelBackdrop.jsx` and `environment3d.js`: themed backgrounds
- `src/transitions.js`: synchronized reveal masks
- `src/links.js`: application shortcuts
