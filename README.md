# minecraft_hud

A browser-based tool for generating Minecraft-style HUD screenshots — hotbar, health/armor/hunger bars, XP bar — as transparent-background PNGs ready for video overlays. Includes a nickname generator with the authentic MC bitmap font.

**[Live demo →](https://vlad_sinica.github.io/minecraft_hud/)**

---

## Features

### HUD Generator
- **Hotbar** — 9 slots with item picker, stack count, and durability bar
- **Health / Armor / Hunger** — per-icon control (0–20), toggleable rows
- **XP bar** — fill level + level number
- **Scale** — ×2 / ×3 / ×4
- **Export** — transparent PNG, pixel-perfect

### Nickname Generator
- Minecraft bitmap font rendering
- 8 preset colors + custom color picker
- Adjustable scale, padding, background opacity
- Shadow with authentic MC darkening
- Export as PNG

### Texture Pack support
- Drop in any vanilla or custom Java resource pack ZIP
- Textures load automatically: items, blocks (isometric cube render), font
- Ships with vanilla 1.21 textures out of the box

---

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS 4
- JSZip (resource pack parsing)
- HTML Canvas 2D (all rendering)

---

## Local development

```bash
npm install
npm run dev
```

Build:

```bash
npm run build
```

---

## Deployment

Pushes to `main` auto-deploy to GitHub Pages via the included Actions workflow (`.github/workflows/deploy.yml`).
