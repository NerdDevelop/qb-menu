# qb-menu (NERD Theme)

> Minimal & Clean menu UI for **QBCore** · v3.0.0
> Author: **NERD Dev Service · Sultan**

A drop-in replacement for the default `qb-menu` with a modern, minimal look — smooth animations, keyboard navigation, and a flexible position/branding config.

---

## Preview

<p align="center">
  <img src="https://i.ibb.co/ymKj20wz/image.png" alt="qb-menu preview 1" width="320" />
  <img src="https://i.ibb.co/tPW2LnLQ/image.png" alt="qb-menu preview 2" width="320" />
</p>

<p align="center">
  <img src="https://i.ibb.co/B5fdyVwD/image.png" alt="qb-menu preview 3" width="320" />
  <img src="https://i.ibb.co/LdgGgnYP/image.png" alt="qb-menu preview 4" width="320" />
</p>

<p align="center">
  <img src="https://i.ibb.co/SXvjGtQC/image.png" alt="qb-menu preview 5" width="320" />
  <img src="https://i.ibb.co/Q7tXtyTP/image.png" alt="qb-menu preview 6" width="320" />
</p>

<p align="center">
  <img src="https://i.ibb.co/9mQrgtmb/image.png" alt="qb-menu preview 7" width="280" />
  <img src="https://i.ibb.co/4g5MBdBy/image.png" alt="qb-menu preview 8" width="280" />
</p>

---

## Features

- Minimal, clean NERD-themed UI
- Three positions: `right`, `left`, `center`
- Smooth open/close animations
- Full keyboard navigation (arrow keys + Enter)
- ESC / Backspace to close
- Custom header brand text & footer tagline
- 100% compatible with the standard `qb-menu` exports

---

## Installation

1. Drop the resource into your server's `resources/[QodaScripts-Scripts]/[QodaScripts-Interface]/qb-menu` folder.
2. Make sure no other `qb-menu` is started (this replaces it).
3. Add to `server.cfg`:

   ```cfg
   ensure qb-menu
   ```

4. Restart your server.

---

## Configuration

Edit `config.lua`:

```lua
Config.Position    = 'right'   -- 'right' | 'left' | 'center'
Config.CloseOnEsc  = true      -- close with ESC / Backspace
Config.Animations  = true      -- smooth open/close
Config.KeyboardNav = true      -- arrow keys + Enter
Config.BrandText   = 'MENU'    -- header brand text
Config.FooterText  = 'NERD'    -- footer tagline
```

---

## Credits

- **NERD Dev Service · Sultan** — design & implementation
- Built for the **QBCore** framework
