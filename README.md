# Guitar Studio · 和声转换、节奏律动与 CAGED 音阶实验室

[![Live Demo](https://img.shields.io/badge/Live%20Demo-guitar.f0rb1t.com-10b981?style=flat-square)](https://guitar.f0rb1t.com)
[![React 19](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react&logoColor=111827)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Web Audio API](https://img.shields.io/badge/Audio-Web%20Audio%20API-f59e0b?style=flat-square)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](./LICENSE)

[中文](#中文) · [English](#english) · [Contributors](#contributors) · [License](#license)

---

## 中文

**Guitar Studio** 是一站式网页版吉他交互式可视化练习工作台，集**调式和声编排**、**和弦转换运动学**、**右手节奏律动与 A/B 对比实验室**、**轻搭版保留指左手蜘蛛爬跟练**以及**五大 CAGED 指型音阶实验室**于一体。所有音色均通过浏览器原生 Web Audio API 实时合成，零外部音频依赖，开箱即用。

- **在线体验**：https://guitar.f0rb1t.com

### 五大工作区一览

| 工作区 | 核心定位 | 关键能力 |
| :--- | :--- | :--- |
| **调式和声** | 顺阶和声编排与变调夹换调 | 9 大常用调式矩阵、24 套经典走向模板、环形 DP 最优指法、24 大小调智能 Capo 推荐、整段连贯演示与歌单收藏 |
| **和弦转换** | 双和弦运动学轨迹精析 | 65 个和弦 / 106 种指型、高精度动态 SVG 指板、锚点 / 滑轨 / 跨弦 / 横按可视化、0.5x 慢镜与逐指动作拆解 |
| **节奏律动** | 右手扫弦与分解交互实验室 | 单轨练习手选 16 种节奏型、A/B 对比 12 组内置课题、6 弦实时扫拨动画、可编辑六线谱（TAB）、双向联动和声走向与和弦转换 |
| **左手爬格** | 轻搭版保留指独立性跟练 | 4 指自定义强化目标（默认小指）、三阶段渐进式连播（四指虚留 / 双指剪刀 / 目标指单爬）、自定义各阶段时长、5 档把位（含 1–4 品琴枕）、指序变体与同步可点击 TAB |
| **CAGED 音阶** | 五大指型移调与系统化训练 | Mi / Sol / La / Si-Do / Re 五大指型 × 12 大调、自然大调 / 五声 / 布鲁斯、三度模进滚指预警、盲找抽题、垫音 Pad 与多档位练琴倒计时 |

### 核心功能详解

- **调式和声与环形 DP 编排**
  - 内置 9 大常用吉他指法调（6 大调 `C/G/D/A/E/F` + 3 小调 `Am/Em/Dm`）顺阶与借用和弦矩阵，采用直观的阿拉伯数字级数标注。
  - 提供 24 套调内经典和弦走向模板（14 大调 + 10 小调，涵盖斜杠低音阶梯下行、卡农进行、安达卢西亚进行等），支持整段连贯示范播放、快捷文本粘贴解析和弦序列，以及基于 `localStorage` 的自定义歌单收藏。
  - 内置环形动态规划（Circular DP）算法，自动为整段循环进行求解全局换指成本最低的连环指型组合。
- **24 大小调 Capo 智能换调推荐器**
  - 覆盖全部 24 个大小调原调换算，提供 7 大难按调（`Bb / Eb / Ab / B / Cm / Fm / Gm`）一键推荐方案。
  - 全链路联动 Web Audio 实音移调、指板琥珀金属 Capo 夹渲染及实音和弦标注。
- **双和弦运动学可视化与内嵌节奏训练器**
  - 内置 65 个常用和弦、106 种开放/横按/高把位指型及 8 组典型转换预设；支持指法 / 音名 / 唱名 / 音程 4 种指板标注模式切换。
  - SVG 动态指板支持逐帧拖动与 0.5x 慢速演示，直观呈现保留锚点呼吸环、同弦滑轨、跨弦贝塞尔弧线、横按胶囊形变、逐指动作拆解与竖向迷你和弦图。
  - 调式和声与和弦转换页均内嵌 16 种节奏型循环伴奏与变速爬坡（Speed Trainer），支持顺势/交替拨弦规则、标准六线谱/手部扫弦箭头切换与换指前闪烁预警，并可一键携带当前节奏型与和弦跳转至节奏实验室。
- **右手节奏律动与 A/B 对比实验室**
  - **单轨练习 & A/B 对比双模式**：单轨模式支持按「全部 / 扫弦 / 分解 / 自定义」手动点选 16 种内置节奏型（8 种扫弦 + 8 种分解，含十六分音符前八后十六、第 2 拍前附点、切音律动、强拍抓弦、3/4 华尔兹与 6/8 蓝调分解）及自定义节奏；对比模式保留 12 组精选课题（扫弦 5 组、分解 5 组、分解⇄扫弦主副歌衔接 2 组），支持仅播 A / 仅播 B / A-B 自动交替、红框差异标注与轨道互换。
  - **实时 6 弦舞台与可编辑六线谱（TAB）**：主题适配的 Canvas 6 弦舞台实时呈现拨片上下挥动、虚挥（空扫）提示、指弹 `P / i / m / a` 拨弦定位与琴弦震动反馈；下方同步渲染标准六线谱（`↑` 下扫 / `↓` 上扫 / `×` 切音）与步进网格，支持点按单步试听、空格播放/暂停，以及切换「手动编辑」模式自由修改扫弦动作、重音、多弦抓弦、拍号网格（`4/4·16` / `4/4·8` / `3/4·6` / `6/8·6`）并持久化保存至 `localStorage`。
  - **精细化练习工具与跨模块双向联动**：支持单拍切片循环（循环第 1–4 拍）、分层弦区 / 全弦均扫切换、节拍器与细分滴答、实时高亮的可点击节奏口诀，并支持在**「自定/歌单」**、**「调内走向」**与**「和弦转换」**之间一键切换——完整联动调式和声页中的临时自定义走向（不限常规长度，播放自动滚动跟随）、练习歌单以及和弦转换页的双和弦精确指型，同时联动全局 Capo 移调。
- **轻搭版保留指左手蜘蛛爬跟练（Spider Gym）**
  - **自定义强化手指 & 三阶段渐进连播**：默认聚焦左手小指（4 指），同时支持一键切换任意目标指（1 食指 / 2 中指 / 3 无名指 / 4 小指）；三阶段自动联动适配为「① 四指虚留（随目标指自动切换 4 套专属领衔/跨指/返程指序）→ ② 耦合双指剪刀（`1-2` / `2-3` / `3-4`）→ ③ 目标指全弦单爬」，严格保持每步仅移动 1 根手指、其余手指泄力轻搭。
  - **双主题动态指板、同步 TAB 与自定义练习时长**：暖枫木/玫瑰木双主题指板实时呈现声呐发声环、琴弦震动、单指跨弦贝塞尔轨迹与拇指支点，支持 `1–4`（含琴枕）至 `9–12` 五档把位与右手交替拨弦提示；内置 `1.5m / 3m / 5m / 6m` 快捷时长、各阶段独立 `±15s / ±1m` 自定义（支持跳过单阶段）、练习中 `+30s` 加时与 Web Audio 高精度 Lookahead 节拍调度。
- **五大 CAGED 指型音阶实验室**
  - 覆盖 Mi / Sol / La / Si-Do / Re 五大指型与 12 大调实时移调（同步标示关系自然小调），支持自然大调（7 音）/ 五声音阶（5 音）/ 布鲁斯（+b3/b5）切换、单指型特写与 0–15 品全景视图、CAGED 和弦轮廓虚线圈与 1·3·5 三和弦内音高亮。
  - 内置 4 大日常训练模块（基础音阶上下行、三度模进与同品滚指预警、全指板移调盲找抽题、环境垫音 Pad 与五声乐句示范）、实时交替拨弦大屏与四阶段练琴倒计时（支持 `10 / 15 / 20 / 30` 分钟预设、各阶段自定义时长、自动推进与 `+1 分钟` 延时并持久化保存）。
- **多语言、多主题与零依赖音频引擎**
  - 完整支持 5 种界面与乐理数据语言（简体中文 / 繁體中文 / English / 日本語 / 한국어），支持跟随系统 / 浅色（暖枫木指板）/ 深色（玫瑰木指板）主题并自动持久化。
  - 内置纯 Web Audio API 实时音频合成器，覆盖拨弦、分层扫弦、闷音切音、强弱节拍器、细分滴答与和声垫音 Pad。

### 技术栈与目录结构

- **前端框架**：React 19 + TypeScript 5.8 + Vite 6 + Tailwind CSS 4 + Lucide Icons
- **音频引擎**：原生 Web Audio API（零外部采样文件）
- **部署托管**：Cloudflare Workers Static Assets（`wrangler.jsonc`）

```text
src/
├── components/        # 四大工作区视图、动态 SVG 指板、节奏实验室与六线谱组件
├── data/              # 65 和弦/106 指型、调式模板、16 节奏型、12 对比课题、CAGED 音阶
├── engine/            # Web Audio 实时合成器、环形 DP 运动学分析、Capo 换调优化器
└── i18n/              # 5 语言界面与乐理/指型翻译体系
```

### 本地开发与部署

```bash
npm install
npm run dev        # 启动本地开发服务器
npm run typecheck  # TypeScript 类型检查
npm run build      # 生产构建（输出至 dist/）
npm run preview    # 本地预览构建产物
```

已内置 `wrangler.jsonc`（配置了 SPA 路由回退与 `guitar.f0rb1t.com` 自定义域名），可直接通过 GitHub 接入 Cloudflare Workers Builds 自动部署（构建命令 `npm run build`，部署命令 `npx wrangler deploy`）。

---

## English

**Guitar Studio** is an all-in-one interactive web studio for guitar practice and fretboard visualization, uniting **Diatonic Harmony Arranging**, **Chord Transition Kinematics**, a **Right-Hand Rhythm & A/B Comparison Lab**, a **Light-Touch Anchor Spider Walk Gym**, and a **CAGED Five-Shape Scale Lab**. All guitar tones, percussive mutes, clicks, and ambient pads are synthesized in real time via the browser's native Web Audio API with zero external audio assets.

- **Live Demo**: https://guitar.f0rb1t.com

### Five Workspaces at a Glance

| Workspace | Focus | Key Capabilities |
| :--- | :--- | :--- |
| **Diatonic Harmony** | Progression arranging & Capo transposition | 9 common guitar keys, 24 progression templates, cyclic DP voicing-chain solver, 24-key smart Capo transposer, full-sequence demo, saved playlists |
| **Chord Transitions** | Two-chord transition kinematics | 65 chords / 106 voicings, interactive SVG fretboard, anchor / slide / jump / barre visualization, 0.5x slow motion, per-finger breakdown |
| **Rhythm Lab** | Right-hand strumming & arpeggio lab | Single-pattern mode (16 built-in + custom patterns), A/B compare mode (12 curated studies), 6-string live pick/PIMA animation, editable TAB grid, two-way chord & pair sync |
| **Spider Gym** | Light-touch anchor finger independence | Customizable focus finger (Pinky default), 3-stage auto-chained routine (4-finger anchor / scissor pair / solo crawl), customizable per-stage durations, 5 fret positions (including 1–4 nut), permutations & synced clickable TAB |
| **CAGED Scales** | Five-shape transposition & daily drills | Mi / Sol / La / Si-Do / Re shapes × 12 keys, Major / Pentatonic / Blues, thirds with finger-roll alerts, blind quiz, ambient drone Pad, customizable 4-phase practice timer |

### Core Features

- **Diatonic Harmony & Cyclic DP Arranger**
  - Diatonic and borrowed chord matrices with Arabic scale degrees across 9 common fingered keys (6 major `C/G/D/A/E/F` + 3 minor `Am/Em/Dm`).
  - 24 classic progression templates (14 major + 10 minor, including descending slash-bass lines, Canon, and Andalusian cadences), full-sequence demo playback, quick text-paste chord parser, and `localStorage` playlists.
  - Built-in Cyclic Dynamic Programming (DP) solver that finds the globally lowest-cost voicing chain across an entire looping progression.
- **Smart 24-Key Capo Transposer**
  - Transposes across all 24 major and minor concert keys with one-click shortcuts for 7 challenging keys (`Bb / Eb / Ab / B / Cm / Fm / Gm`).
  - Synced end-to-end with transposed Web Audio playback, an amber metallic Capo overlay on the fretboard, and concert-pitch chord labels.
- **Two-Chord Kinematics Visualizer & Inline Rhythm Trainer**
  - 65 chords, 106 voicings (open, barre, and upper-neck shapes), 8 curated transition presets, and 4 fretboard annotation modes (Finger / Note / Solfège / Interval).
  - Frame-scrubbing SVG fretboard with 0.5x slow motion, pulsing anchor-finger rings, same-string slide rails, cross-string Bézier arcs, barre capsule morphing, per-finger action breakdowns, and vertical mini chord diagrams.
  - Embedded 16-pattern loop accompaniment and Tempo Ramp (Speed Trainer) inside Harmony and Transition tabs, with economy/alternate picking rules, TAB vs. Hand arrow notation toggle, pre-change flash alerts, and one-click handoff into the Rhythm Lab.
- **Right-Hand Rhythm & A/B Comparison Lab**
  - **Single Pattern & A/B Compare Modes**: Practice any of 16 built-in patterns (8 strumming + 8 arpeggio, including 16th-note grooves, Beat-2 dotted-8th syncopation, muted chucks, thumb-pinch arpeggios, 3/4 waltz, and 6/8 blues) plus custom patterns filtered by All / Strum / Arpeggio / Custom, or switch to **A/B Compare** with 12 curated studies (5 strumming, 5 arpeggio, 2 pluck⇄strum transitions), Track A / Track B / A-B alternating playback, highlighted step diffs, and track swap/copy.
  - **Live 6-String Stage & Editable Standard TAB**: Theme-matched Canvas stage animates pick trajectories, ghost air-swings, fingerstyle `P / i / m / a` strikes, and string vibrations in sync with standard TAB arrows (`↑` down / `↓` up / `×` mute) and clickable step cells. Toggle **Edit Pattern** mode to customize strums, accents, multi-string pinches, and meters (`4/4·16`, `4/4·8`, `3/4·6`, `6/8·6`), and save custom rhythms persistently to `localStorage`.
  - **Focused Practice Tools & Two-Way Sync**: Beat-slice looping (loop any single beat), layered vs. full-sweep string-zone dynamics, metronome & subdivision ticks, clickable live vocalization mnemonics, Spacebar transport, and one-click switching across **Custom / Playlists**, **Diatonic Progressions**, and **Chord Transition Pairs**—preserving exact voicings from live custom progressions (with auto-scrolling playback), saved playlists, and the Chord Transitions tab alongside global Capo sync.
- **Light-Touch Anchor Spider Walk Gym**
  - **Customizable Focus Finger & 3-Stage Auto-Chained Routine**: Defaults to left-hand Pinky (Finger 4) strengthening while letting you target any finger (`1 / 2 / 3 / 4`). All three stages dynamically adapt—**① 4-Finger Light Anchor** (automatically switching to 4 finger-tailored lead/cross/return permutations per target finger), **② Coupled Scissor Drill** (`1-2`, `2-3`, `3-4`), and **③ Target-Finger Solo Crawl**—strictly preserving the one-finger-move-per-beat invariant.
  - **Dual-Theme SVG Fretboard, Synced TAB & Custom Durations**: Warm maple / rosewood fretboard renders sonar hit pulses, string vibrations, curved single-finger motion trails, and a dynamic thumb-pivot anchor across 5 fret positions (`1–4` with nut through `9–12`), paired with alternate-picking hints, clickable auto-scrolling TAB, `1.5m / 3m / 5m / 6m` presets, per-stage `±15s / ±1m` custom durations (with skip & `+30s` live extension), and a drift-free Web Audio lookahead scheduler.
- **Five CAGED Scale Shapes Studio**
  - Mi / Sol / La / Si-Do / Re shapes transposed live across all 12 keys (with relative natural minors), Major / Pentatonic / Blues modes, single-box and 0–15 fret panoramic views, CAGED chord-outline overlays, and 1·3·5 triad highlights.
  - 4 structured practice modules (scale runs, diatonic thirds with same-fret finger-roll warnings, blind transposition drills, ambient drone pad & pentatonic lick demos), an alternate-picking monitor, and a 4-phase practice timer (`10 / 15 / 20 / 30`-minute presets, custom per-phase durations, auto-advance, `+1 min` extension, and `localStorage` persistence).
- **Multi-Language, Studio Themes & Zero-Dependency Audio**
  - Full localization across 5 languages (`zh-CN`, `zh-TW`, `en`, `ja`, `ko`) and persistent System / Light (warm spruce) / Dark (rosewood) studio themes.
  - Pure Web Audio API synthesis engine for plucked notes, layered strums, muted chucks, metronome/subdivision clicks, and ambient drone pads.

### Tech Stack & Project Layout

- **Frontend**: React 19 + TypeScript 5.8 + Vite 6 + Tailwind CSS 4 + Lucide Icons
- **Audio Engine**: Native Web Audio API (no external audio sample files)
- **Hosting**: Cloudflare Workers Static Assets (`wrangler.jsonc`)

```text
src/
├── components/        # 4 workspaces, dynamic SVG fretboard, Rhythm Lab & TAB renderer
├── data/              # 65 chords/106 voicings, keys/templates, 16 rhythms, 12 A/B presets, CAGED scales
├── engine/            # Web Audio synth, cyclic DP kinematics analyzer, Capo optimizer
└── i18n/              # 5-language UI, music-theory, and voicing translations
```

### Local Development & Deployment

```bash
npm install
npm run dev        # Start local Vite dev server
npm run typecheck  # Run TypeScript type check
npm run build      # Build production assets to dist/
npm run preview    # Preview production build locally
```

Production static assets are emitted to `dist/`. The repository includes `wrangler.jsonc` (configured with SPA fallback and the `guitar.f0rb1t.com` custom domain) for automated deployments via Cloudflare Workers Builds (`npm run build` → `npx wrangler deploy`).

---

## Contributors

- **[@F0RB1T](https://github.com/F0RB1T)** — Creator & Maintainer / 项目作者与维护者
- **Gemini** (Google DeepMind) — AI Co-author & Engineering Assistant / AI 协作开发与架构助手

---

## License

This project is licensed under the [MIT License](./LICENSE) — Copyright (c) 2026 F0RB1T.
