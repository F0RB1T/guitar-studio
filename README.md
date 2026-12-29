# Guitar Studio · 和声转换、节奏律动与 CAGED 音阶实验室

[![Live Demo](https://img.shields.io/badge/Live%20Demo-guitar.f0rb1t.com-10b981?style=flat-square)](https://guitar.f0rb1t.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](./LICENSE)

[中文](#中文) · [English](#english) · [Contributors](#contributors) · [License](#license)

---

## 中文

一站式网页版吉他互动可视化练习工作台，覆盖调式和声走向与环形动态规划编排、24 大小调智能 Capo 换调、和弦转换运动学轨迹、右手节奏律动（单轨练习 / A/B 对比 / 六线谱手动编辑），以及五大 CAGED 指型音阶 15 分钟驾驶舱。

- **在线体验**：https://guitar.f0rb1t.com

### 核心功能

- **调式和声编排**：9 大常用调式（6 大调 + 3 小调）顺阶与借用和弦矩阵（阿拉伯数字级数标注）、24 套调内经典走向模板（14 大调 + 10 小调，含全调斜杠低音阶梯下行）、整段连贯演示、环形 DP 全局最优连环指法算法、快捷文本粘贴解析、本地 `localStorage` 歌单收藏。
- **Capo 智能换调推荐器**：24 大小调原调换算与 7 大难按调快捷入口，全链路联动音频移调、指板琥珀金属 Capo 夹与实音标签。
- **双和弦运动学精析**：高精度 SVG 动态指板、逐帧进度拖动与 0.5x 慢镜、锚点呼吸环 / 同弦滑轨 / 跨弦贝塞尔弧线 / 横按胶囊形变、逐指动作拆解与竖向迷你和弦图速查。
- **右手节奏律动与对比实验室**：内置 16 种扫弦与分解节奏型（含十六分音符前八后十六 / 前附点、切音律动、强拍抓弦、华尔兹 3/4 与 6/8 蓝调分解），支持「单轨练习」手动选型与「A/B 对比」12 组内置对比课题（覆盖扫弦、分解与主副歌衔接）；配备 6 弦动态扫拨动画、标准六线谱（TAB）同步步进网格、手动点击编辑并持久化自定义节奏、单拍切片循环、弦区层次切换、实时节奏口诀，以及与「调式和声」/「和弦转换」双和弦指型及 Capo 的双向联动。
- **和弦练习器与变速爬坡**：在调式和声与和弦转换页内嵌 16 种节奏型循环伴奏、顺势/交替拨弦切换、标准六线谱扫弦箭头与换指前闪烁预警。
- **五大 CAGED 指型音阶实验室**：Mi / Sol / La / Si-Do / Re 五大指型与 12 大调移调、自然大调 / 五声 / 布鲁斯切换、单指型与 0–15 品全景视图、三度模进同品滚指预警、移调盲找抽题、Web Audio 环境垫音 Pad 与 15 分钟四阶段倒计时驾驶舱。
- **多语言与主题适配**：内置 5 种界面语言（简体中文 / 繁體中文 / English / 日本語 / 한국어），支持跟随系统 / 白天 / 夜晚主题并自动持久化至浏览器。
- **零外部音频依赖**：全部拨弦、扫弦、节拍器与垫音均由浏览器原生 Web Audio API 实时合成。

### 本地开发

```bash
npm install
npm run dev
```

### 生产构建与 Cloudflare 部署

```bash
npm run build
```

静态输出目录为 `dist/`，已内置 `wrangler.jsonc`（含 SPA 回退与 `guitar.f0rb1t.com` 自定义域名配置），可通过 GitHub 仓库接入 Cloudflare Workers Builds 自动部署（构建命令 `npm run build`，部署命令 `npx wrangler deploy`）。

---

## English

An all-in-one interactive web studio for guitar practice and fretboard visualization—combining diatonic harmony arranging with cyclic dynamic programming, smart Capo transposition across all 24 major/minor keys, chord transition kinematics, a dedicated Right-Hand Rhythm Lab (single-pattern practice, A/B comparison, and live TAB rhythm editing), and a 15-minute CAGED five-shape scale cockpit.

- **Live Demo**: https://guitar.f0rb1t.com

### Core Features

- **Diatonic Harmony Arranger**: Diatonic and borrowed chord matrices with Arabic scale degrees across 9 common keys (6 major + 3 minor), 24 classic progression templates (14 major + 10 minor, including descending slash-bass lines), full-sequence demo playback, cyclic DP globally optimal voicing-chain solver, quick text-paste chord parser, and persistent `localStorage` playlists.
- **Smart Capo Transposer**: Key conversion across all 24 major and minor keys with quick presets for 7 challenging keys, synced end-to-end with transposed Web Audio playback, an amber metallic Capo overlay on the fretboard, and concert-pitch labels.
- **Two-Chord Kinematics Visualizer**: High-precision interactive SVG fretboard with frame scrubbing and 0.5x slow motion, pulsing anchor-finger rings, same-string slide rails, cross-string Bézier arcs, barre capsule morphing, per-finger action breakdowns, and compact vertical chord diagrams.
- **Right-Hand Rhythm & A/B Comparison Lab**: 16 built-in strumming and fingerpicking patterns (including 16th-note grooves, dotted-8th syncopation, muted chucks, thumb-pinch arpeggios, 3/4 waltz, and 6/8 blues), supporting both **Single Pattern** practice and **A/B Compare** across 12 curated studies. Includes a real-time 6-string fretboard & pick/PIMA animation stage, synced standard TAB + clickable step grid, manual pattern editor with `localStorage` custom rhythm saving, beat-slice looping, layered string-zone dynamics, live vocalization mnemonics, and two-way sync with Diatonic Progressions, Chord Transition pairs (exact voicings), and Capo.
- **Inline Rhythm & Tempo Ramp Trainer**: Embedded 16-pattern loop accompaniment inside Harmony and Transition tabs with economy/alternate picking rules, standard TAB strumming arrows, synced string-illumination playback, and pre-change flash alerts.
- **Five CAGED Scale Shapes Studio**: Mi / Sol / La / Si-Do / Re shapes transposed across all 12 keys, major / pentatonic / blues modes, single-shape and 0–15 fret panoramic views, diatonic-thirds same-fret finger-roll warnings, blind transposition drills, Web Audio ambient drone pads, and a 15-minute 4-phase practice cockpit.
- **Multi-Language & Theme Support**: Built-in localization for 5 languages (`zh-CN`, `zh-TW`, `en`, `ja`, `ko`) and persistent System / Light / Dark studio themes.
- **Zero External Audio Dependencies**: All plucked notes, strums, metronome clicks, and ambient pads are synthesized in real time via the browser's native Web Audio API.

### Local Development

```bash
npm install
npm run dev
```

### Production Build & Cloudflare Deployment

```bash
npm run build
```

Production static assets are emitted to `dist/`. The repository includes `wrangler.jsonc` (configured with SPA fallback and the `guitar.f0rb1t.com` custom domain) for automated deployments via Cloudflare Workers Builds (`npm run build` → `npx wrangler deploy`).

---

## Contributors

- **[@F0RB1T](https://github.com/F0RB1T)** — Creator & Maintainer / 项目作者与维护者
- **Gemini** (Google DeepMind) — AI Co-author & Engineering Assistant / AI 协作开发与架构助手

---

## License

This project is licensed under the [MIT License](./LICENSE) — Copyright (c) 2026 F0RB1T.
