# Guitar Studio — Interactive Harmony, Kinematics, Rhythm, Spider Gym & CAGED Scale Lab

[![Live Demo](https://img.shields.io/badge/Live%20Demo-guitar.f0rb1t.com-10b981?style=flat-square)](https://guitar.f0rb1t.com)
[![React 19](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react&logoColor=111827)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Web Audio API](https://img.shields.io/badge/Audio-Web%20Audio%20API-f59e0b?style=flat-square)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
[![PWA Ready](https://img.shields.io/badge/PWA-Offline%20Ready-8b5cf6?style=flat-square)](./public/manifest.webmanifest)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](./LICENSE)

[English](#english) · [简体中文](#中文) · [Contributors](#contributors) · [License](#license)

---

## English

**Guitar Studio** is an all-in-one interactive web studio for guitar practice, fretboard visualization, and ear/rhythm training—uniting **Diatonic Harmony Arranging**, **Chord Transition Kinematics**, a **Right-Hand Rhythm & A/B Comparison Lab**, a **Light-Touch Anchor Spider Walk Gym**, a **CAGED Five-Shape Scale Lab with Live Chord-Tone Targeting**, and a built-in **YIN Chromatic Microphone Tuner**. All guitar tones, percussive mutes, clicks, and ambient pads are synthesized in real time via the browser's native Web Audio API with zero external audio assets and offline PWA support.

- **Live Demo**: https://guitar.f0rb1t.com

### Five Workspaces at a Glance

| Workspace | Focus | Key Capabilities |
| :--- | :--- | :--- |
| **Diatonic Harmony** | Progression arranging & Capo transposition | 9 common guitar keys, 24 progression templates, half-bar split chords (`½ Bar`), 3-strategy cyclic DP voicing solver, 12-fret reverse chord builder, 24-key smart Capo transposer, URL sharing & A4 printable lead sheets |
| **Chord Transitions** | Two-chord transition kinematics | 65+ chords / 106+ voicings + custom chords, luthier SVG fretboard with click-to-pluck strings, anchor / slide / jump / barre visualization, 0.5x slow motion & per-finger breakdown |
| **Rhythm Lab** | Right-hand strumming & arpeggio lab | Single-pattern mode (16 built-in + custom patterns), A/B compare mode (12 curated studies), 6-string live pick/PIMA canvas, editable TAB grid, 4-beat count-in, Tap Tempo, Swing groove & two-way chord/pair sync |
| **Spider Gym** | Light-touch anchor finger independence | Customizable focus finger (Pinky default), 3-stage auto-chained routine (4-finger anchor / scissor pair / solo crawl), customizable per-stage durations, 5 fret positions (including 1–4 nut), permutations & synced clickable TAB |
| **CAGED Scales** | Five-shape transposition & live soloing | Mi / Sol / La / Si-Do / Re shapes × 12 keys, Major / Pentatonic / Blues, thirds with finger-roll alerts, blind quiz, **live backing progressions with real-time chord-tone targeting**, optional **mic wait-for-note drills**, drone Pad & 4-phase practice timer |

### Core Features

- **Zero-Asset Physical Modeling Audio Engine & Studio Mixer**
  - **Phase-Calibrated Karplus-Strong Synthesis**: Compensates for integer period rounding and lowpass filter phase delay so every fret stays within `< 0.1 cents` across the entire neck.
  - **3 Guitar Tones & Global Detune**: Switch live between **Steel Acoustic**, **Nylon Classical**, and **Clean Electric**, plus global detune offsets (**Standard EADGBE / Eb Half-Step Down / D Standard**).
  - **Realistic String Voice Stealing & Palm Choke**: Re-plucking a string smoothly damps the ringing voice, and percussive mutes (`×`) choke all ringing strings immediately, paired with subtle 6-string stereo spread, algorithmic wooden room reverb, and a persistent 4-bus mixer (Master / Guitar / Metronome / Pad).
  - **Unified Drift-Free Lookahead Clock**: Precision Web Audio `currentTime` scheduling across all workspaces.
- **Built-In YIN Chromatic Tuner & Practice Ergonomics**
  - **Real-Time Microphone Pitch Detection**: Pure-TypeScript YIN (CMNDF + parabolic interpolation) tuner with `-50..+50¢` needle gauge, `±3¢` lock-in indicator, `A4 = 432–446 Hz` calibration, **6 tuning presets** (`Standard / Eb / Drop D / DADGAD / Open G / Open D`), and clickable 6-string reference tones.
  - **Hands-Free Practice Cockpit**: **4-beat Count-in**, **Tap Tempo**, **Swing Groove (`50% / 58% / 66%`)**, **Focus Stage Mode (`F`)** for music stands, automatic **Screen Wake Lock**, conflict-free **global keyboard shortcuts (`Space`, `←/→`, `[/]`, `M`, `C`, `F`, `T`, `?`, `Esc`)**, and a dedicated mobile bottom navigation dock.
- **Diatonic Harmony, Half-Bar Split Chords & 3-Strategy Cyclic DP**
  - Diatonic and borrowed chord matrices with Arabic scale degrees across 9 fingered keys (6 major `C/G/D/A/E/F` + 3 minor `Am/Em/Dm`), 24 classic progression templates, quick text-paste parser, and `localStorage` playlists.
  - **Half-Bar Split Chords (`½ Bar`) & Slot Controls**: Toggle any chord between 1 full bar and ½ bar (e.g., `| C G/B | Am Am/G |`), reorder slots left/right, or duplicate slots in one click.
  - **3-Strategy Circular DP Optimizer**: Optimize full looping progressions for **Smooth Flow** (lowest finger travel), **No-Barre Easy** (avoids full barres for beginners), or **Voice Leading** (smoothest top-note melody line).
  - **Interactive 12-Fret Chord Builder & Reverse Identifier**: Click any frets to identify 20 chord qualities and slash inversions in real time, infer ergonomic fingerings/barres, audition, and save custom chords directly into progressions or transition pairs.
- **Smart 24-Key Capo Transposer & Two-Chord Kinematics**
  - Transposes across all 24 major and minor concert keys with one-click shortcuts for 7 challenging keys (`Bb / Eb / Ab / B / Cm / Fm / Gm`), synced end-to-end with Web Audio playback and an amber metallic Capo overlay.
  - Luthier-styled SVG fretboard with micro wood grain, specular metallic fret wires, click-to-pluck individual strings, engraved chord typography (`♯ / ♭`), 0.5x slow motion, anchor rings, slide rails, Bézier cross-string arcs, barre morphing, and 4 annotation modes (Finger / Note / Solfège / Interval).
- **Right-Hand Rhythm & A/B Comparison Lab**
  - **Single Pattern & A/B Compare Modes**: 16 built-in patterns (8 strumming + 8 arpeggio) + persistent custom patterns, or 12 curated A/B comparison studies with Track A / B / A-B alternating playback, highlighted step diffs, and track swap/copy.
  - **Live 6-String Canvas & Editable Standard TAB**: Pick trajectories, ghost air-swings, fingerstyle `P / i / m / a` strikes, beat-slice looping, layered vs. full-sweep string zones, Swing, Count-in, Tap Tempo, and two-way sync with Custom/Playlists (including half-bar splits), Diatonic Templates, and Chord Transition Pairs.
- **Light-Touch Anchor Spider Walk Gym**
  - Customizable target finger (`1 / 2 / 3 / 4`, Pinky default) with 3 auto-chained progressive stages (**4-Finger Light Anchor → Coupled Scissor Drill → Solo Crawl**), 5 fret positions (`1–4` nut through `9–12`), clickable auto-scrolling TAB, and customizable per-stage durations.
- **CAGED Five-Shape Scale Lab × Live Chord-Tone Targeting**
  - Mi / Sol / La / Si-Do / Re shapes across all 12 keys (Major / Pentatonic / Blues), single-box & 0–15 fret panoramic views, diatonic thirds with finger-roll alerts, blind transposition drills, and customizable 4-phase practice timer.
  - **Live Harmony Backing & Real-Time Chord-Tone Targeting**: Sync your active Harmony progression or pick 4 built-in grooves (`I–V–vi–IV`, `ii–V–I`, `I–IV–V–IV`, `vi–IV–I–V`); as chords change, the fretboard dynamically highlights the active chord's `R / 3 / 5 / 7` target tones in real time.
  - **Interactive Mic Wait-for-Note Drills**: Enable optional microphone listening in Scale Run, Thirds, or Blind Quiz to advance automatically when you play the target note on your real guitar.
- **Share Links, Printable A4 Lead Sheets, Practice Heatmap & Offline PWA**
  - **One-Click URL Sharing (`#gs=...`)**: Encodes progressions, half-bar timings, Capo, BPM, and inline custom chords into a shareable hash URL.
  - **A4 Printable Lead Sheets**: High-contrast `@media print` layout with measure grid, chord diagrams, and rhythm pattern.
  - **Practice Archive & JSON Backup**: Tracks daily active practice minutes, streaks, 12-week heatmap, and peak BPM per workspace, with one-click JSON export/import and offline PWA installability.
  - Full 5-language localization (`en`, `zh-CN`, `zh-TW`, `ja`, `ko`) and persistent System / Light (warm maple) / Dark (rosewood) themes.

### Tech Stack & Project Layout

- **Frontend**: React 19 + TypeScript 5.8 + Vite 6 (code-split chunks) + Tailwind CSS 4 + Lucide Icons
- **Audio & DSP**: Native Web Audio API (Karplus-Strong physical modeling + YIN pitch detection, zero external audio assets)
- **Testing & Hosting**: Node native test runner (`node:test`) + Offline PWA + Cloudflare Workers Static Assets (`wrangler.jsonc`)

```text
public/                # PWA manifest.webmanifest & offline Service Worker (sw.js)
src/
├── components/        # 5 workspaces, dynamic SVG fretboard, Rhythm Lab, Tuner, Chord Builder, Print Sheet
├── data/              # 65+ chords/106+ voicings, keys/templates, 16 rhythms, 12 A/B presets, CAGED scales
├── engine/            # Web Audio physical synth, YIN pitch detector, chord identifier, 3-mode DP, share codec, stats
└── i18n/              # 5-language UI, studio tools, music-theory, and voicing translations
tests/                 # Zero-dependency Node unit test suite for core DSP & music-theory algorithms
```

### Local Development & Deployment

```bash
npm install
npm run dev        # Start local Vite dev server
npm test           # Run core algorithm & DSP unit tests
npm run typecheck  # Run TypeScript type check
npm run build      # Production build (code-split chunks emitted to dist/)
npm run preview    # Preview production build locally
```

Production static assets are emitted to `dist/`. The repository includes `wrangler.jsonc` (configured with SPA fallback and the `guitar.f0rb1t.com` custom domain) for automated deployments via Cloudflare Workers Builds (`npm run build` → `npx wrangler deploy`).

---

## 中文

**Guitar Studio** 是一站式网页版吉他交互式可视化练习工作台，集**调式和声编排**、**和弦转换运动学**、**右手节奏律动与 A/B 对比实验室**、**轻搭版保留指左手蜘蛛爬跟练**、**五大 CAGED 指型音阶与和弦内音追踪实验室**以及**内置 YIN 半音阶麦克风调音器**于一体。所有音色均通过浏览器原生 Web Audio API 物理建模实时合成，零外部音频依赖，支持离线 PWA 安装。

- **在线体验**：https://guitar.f0rb1t.com

### 五大工作区一览

| 工作区 | 核心定位 | 关键能力 |
| :--- | :--- | :--- |
| **调式和声** | 顺阶和声编排与变调夹换调 | 9 大常用调式矩阵、24 套经典走向模板、半小节快换（`½小节`）、三策略环形 DP 最优指法、12 品指板反查/自定义和弦、24 大小调 Capo 推荐、URL 分享与 A4 打印谱面 |
| **和弦转换** | 双和弦运动学轨迹精析 | 65+ 和弦 / 106+ 指型 + 自定义和弦、制琴级动态 SVG 指板（支持单弦点击试听）、锚点 / 滑轨 / 跨弦 / 横按可视化、0.5x 慢镜与逐指动作拆解 |
| **节奏律动** | 右手扫弦与分解交互实验室 | 单轨 16 种内置 + 自定义节奏、A/B 对比 12 组内置课题、6 弦实时扫拨画布、可编辑六线谱（TAB）、4 拍预备拍、Tap Tempo、Swing 摇摆度与双向和弦联动 |
| **左手爬格** | 轻搭版保留指独立性跟练 | 4 指自定义强化目标（默认小指）、三阶段渐进式连播（四指虚留 / 双指剪刀 / 目标指单爬）、自定义各阶段时长、5 档把位（含 1–4 品琴枕）、指序变体与同步可点击 TAB |
| **CAGED 音阶** | 五大指型移调与即兴跟练 | Mi / Sol / La / Si-Do / Re 五大指型 × 12 大调、大调 / 五声 / 布鲁斯、三度模进滚指预警、盲找抽题、**和声伴奏 × 实时和弦内音追踪**、**麦克风听音闯关**、垫音 Pad 与四阶段倒计时 |

### 核心功能详解

- **物理建模音频引擎与顶栏混音控制台**
  - **全指板音准相位补偿**：针对 Karplus-Strong 整数周期取整与低通滤波相位延迟做精确校准，全把位音准误差 `< 0.1` 音分。
  - **三套物理音色与全局降弦**：支持 **钢弦民谣 / 古典尼龙 / 清音电琴** 实时切换，以及 **标准 EADGBE / 降半音 Eb / 降全音 D** 全局降弦移调。
  - **真实琴弦止音（Choke）与空间混响**：同弦重拨自动平滑止音，切音（`×`）瞬时闷断所有余音弦；内置 6 弦微立体声声像、木质房间混响与可持久化 4 路混音台（总音量 / 吉他 / 节拍器 / Pad），全站统一采用 Web Audio Lookahead 零抖动时钟。
- **内置 YIN 半音阶调音器与抱琴人体工学**
  - 内置纯前端 YIN 麦克风基频调音器（`-50..+50¢` 仪表盘、`±3¢` 绿灯锁定、`A4` 基准微调、6 套常用调弦预设与 6 弦点击参考音）。
  - 全链路支持 **4 拍预备拍（Count-in）**、**Tap Tempo 点按测速**、**Swing 摇摆度（`50% / 58% / 66%`）**、**谱架专注模式（`F`）**、自动 **防息屏（Wake Lock）**、全局无冲突键盘快捷键（`Space`、`←/→`、`[/]`、`M`、`C`、`F`、`T`、`?`、`Esc`）与移动端底部固定导航栏。
- **调式和声编排、半小节快换、三策略环形 DP 与自定义和弦**
  - 9 大常用吉他指法调顺阶与借用和弦矩阵、24 套经典走向模板、文本粘贴解析与本地歌单收藏。
  - 支持单槽位切换 **1 小节 / ½ 小节快换**、左右移位与一键复制；环形 DP 新增 **顺滑均衡 / 新手避横按 / 旋律声部** 三种优化策略。
  - 内置 **交互式 12 品指板反查 & 自定义和弦编辑器**，点选品格即可实时识别 20 种和弦性质与斜杠低音并自动推导指法，保存后无缝融入和声链与运动学分析。
- **和声伴奏 × CAGED 实时和弦内音追踪与麦克风听音闯关**
  - 模块 4 支持同步「调式和声」当前走向或 4 套自动移调经典伴奏（`I–V–vi–IV`、`ii–V–I`、`I–IV–V–IV`、`vi–IV–I–V`），伴奏播放时指板实时高亮当前发声和弦的 `R / 3 / 5 / 7` 内音目标。
  - 基础音阶、三度模进与盲找抽题均支持开启 **麦克风听音闯关（Wait-for-Note）**，真琴弹对目标音自动前进。
- **一键分享、A4 打印谱面、练琴热力图与离线 PWA**
  - 支持 URL Hash 一键分享（`#gs=...`，含自定义和弦内联还原）、`@media print` A4 可打印练习谱、12 周练琴热力图与最高 BPM 里程碑统计、全站数据 JSON 导出/导入备份，以及离线 PWA 安装与 5 语言（`en` / `zh-CN` / `zh-TW` / `ja` / `ko`）本地化。

### 本地开发与部署

```bash
npm install
npm run dev        # 启动本地开发服务器
npm test           # 运行核心算法与音频校准单元测试
npm run typecheck  # TypeScript 类型检查
npm run build      # 生产构建（按需分包输出至 dist/）
npm run preview    # 本地预览构建产物
```

已内置 `wrangler.jsonc`（配置了 SPA 路由回退与 `guitar.f0rb1t.com` 自定义域名），可直接通过 GitHub 接入 Cloudflare Workers Builds 自动部署（构建命令 `npm run build`，部署命令 `npx wrangler deploy`）。

---

## Contributors

- **[@F0RB1T](https://github.com/F0RB1T)** — Creator & Maintainer / 项目作者与维护者
- **Gemini** (Google DeepMind) — AI Co-author & Engineering Assistant / AI 协作开发与架构助手

---

## License

This project is licensed under the [MIT License](./LICENSE) — Copyright (c) 2026 F0RB1T.
