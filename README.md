# Gan Rui En — Interactive Rust Profile CV & Portfolio

Built with **Rust (`Axum` + `Askama`)**, **Tailwind CSS v4**, and lightweight modular Vanilla JS/SVG (`pull-switch.js`, `mascot.js`, `scroll-engine.js`).

## Quick Start (Local Development)

```powershell
# 1. Build Tailwind CSS (or use css:watch in a second terminal)
npm.cmd run css:build

# 2. Run live Axum server on http://127.0.0.1:3000
cargo run
```

## Zero-Cost Static Export (`dist/`)

```powershell
cargo run -- --export-static
```

Exports all rendered Askama pages (`/`, `/cv`, `/blog`, `/projects/*`) plus `static/` and `resume.pdf` into `dist/` for **\$0, 0ms cold-start** hosting on GitHub Pages or Cloudflare Pages.

## Updating Content (No Code Required)

- **Profile & Internship Status:** Edit `content/profile.toml`
- **Career & Education Timeline:** Edit `content/career.toml`
- **Projects & Photos:** Edit `content/projects.toml` and drop images into `static/images/projects/`
- **Blog Posts:** Add Markdown files to `content/posts/`
