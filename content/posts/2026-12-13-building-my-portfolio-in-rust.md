---
title: Building My Interactive Profile CV in Rust
date: 2026-12-13
summary: Why I chose Axum, Askama, TOML-driven content, and a 30-line static exporter for my personal CV and blog.
tags: Rust, Axum, Askama, Architecture
---

# Why Build a Personal CV Website in Rust?

Most personal portfolios are built with heavy JavaScript frameworks even when 95% of the content is structured CV data and essays.

With **Rust (`Axum` + `Askama`)**, I get:

- **Compile-time checked templates:** Typos in template variables fail at `cargo build`, not in production.
- **Zero-code content updates:** Profile info, career milestones, and winning projects live in clean `content/*.toml` files.
- **Zero-cost, zero-cold-start deployment:** Running `cargo run -- --export-static` renders the exact same Askama pages into `dist/` for instant CDN hosting.

More build logs coming soon as I add the interactive pull-switch and vectorized mascot!
